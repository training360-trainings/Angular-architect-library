# assistant-lecturer – előadói AI segéd (terv)

> Állapot: **terv**. Fejlesztés: hétvége. Első éles használat: az Angular 22 képzés (Teams).

## 1. Cél

Az előadás alatt egy **második, nem megosztott böngészőablakban** mindig az a tananyagrész és kód legyen előttem, amiről éppen szó van, keresgélés nélkül. Ha egy résztvevő elakad, a segéd **hibakeresési javaslatot** ad a tananyag ismeretében.

| Funkció | MVP (hétvége) | Később |
|---|---|---|
| Beszéd → szöveg (magyar, élőben) | ✔ | beszélők szétválasztása |
| Téma felismerése → README-szakasz / kódrészlet megnyitása | ✔ | következő téma előre betöltése |
| Böngésző vezérlése (külön ablak) | ✔ | |
| Kézi vezérlés (rögzítés, előre/vissza) | ✔ | Stream Deck |
| Hibakeresés vágólapról (hibaüzenet → javaslat) | ✔ | képernyőkép a megosztott képernyőről (vision) |
| Napirend-követés (hol tartunk az időhöz képest) | ✔ | |
| Más kurzusok (pl. Python) | a konfiguráció kurzusfüggetlen | |

## 2. Működés

```
 Teams hang ──┐
              ├─► [1] hangrögzítés ─► [2] STT (helyi Whisper) ─► átirat (5–10 mp-es szeletek)
 mikrofon ────┘                                                       │
                                                                      ▼
 tananyag repó ─► [3] indexelő ─► course-index.json ─────────► [4] téma-felismerő
 (README-k, kód, step tagek, topics.yaml)                             │  helyi keresés → (bizonytalan esetben) LLM
                                                                      ▼
                                                              [5] vezérlő (Node)
                                                       ┌──────────────┼─────────────────┐
                                                       ▼              ▼                 ▼
                                             [6] Playwright      [7] nézegető UI    [8] hibakereső
                                             (Chrome ablak)      (localhost)        (Claude API)
```

1. **Hangrögzítés** – macOS: a mikrofon + a Teams kimenet egy [BlackHole](https://existential.audio/blackhole/) aggregált eszközön. A hang **nem kerül mentésre**, csak memóriában szeletelve megy az STT-be.
2. **STT** – helyi Whisper a Mac Studión (`mlx-whisper`, `large-v3-turbo`, nyelv: `hu`), hangaktivitás-felismeréssel (VAD) szeletelve. A szakkifejezésekhez *initial prompt* a tananyag szótárából („Signal Forms, FormValueControl, provideDs, NG-Zorro, lot-szám, Andon …”). Kimenet: JSON sorok `{ t, text }`.
3. **Indexelő** (`npm run index`) – a kurzus repójából építi:
   - README-szakaszok (címsor → horgony, szöveg, kulcsszavak)
   - kódfájlok (exportált osztályok, függvények, sorintervallumok)
   - step tagek (`step-04-form-controls` → mely fájlok változtak)
   - **`topics.yaml`** – kézi kiegészítés: témánként kimondott kifejezések (aliasok), mert az élőbeszéd mást mond, mint a README („az andonos tábla”, „a lotszámos mező”)
4. **Téma-felismerő**
   - utolsó ~30 mp átirat → helyi keresés (BM25 + többnyelvű embedding) → top 5 jelölt
   - ha a legjobb jelölt egyértelmű: váltás; ha nem: rövid LLM-döntés (gyors modell) a jelöltek közül, indoklással
   - **hiszterézis**: legalább 20 mp egy témán, és csak magas biztonságnál vált magától; egyébként csak *javasol* (kiemelés a UI-ban)
   - a napirend is súlyoz: a 3. sávban az űrlapos témák az esélyesebbek
5. **Vezérlő** – Node + TypeScript folyamat, WebSocket a UI felé, állapot: aktuális téma, előzmények, rögzítés.
6. **Böngésző** – Playwright egy saját Chrome profillal, külön ablakban (második monitor), amit **nem osztok meg** a Teamsben.
7. **Nézegető UI** (localhost) – a megnyitott oldal:
   - bal: README-szakasz vagy kód, kiemelt sorokkal (Markdown + Shiki)
   - jobb: téma-idővonal (visszakattintható), átirat vége, javasolt következő téma, napirend-jelző
   - felül: 📌 rögzítés (nem vált magától), ← → előző/következő téma
8. **Hibakereső** – gyorsbillentyű: a vágólap tartalma (hibaüzenet, stack trace) + az aktuális step tag releváns fájljai + a gyakori hibák táblázata → Claude → a UI-ban: valószínű ok, javítás, melyik fájl/sor. A javaslatot én mondom el, a segéd nem ír bele senki kódjába.

## 3. Technológia

| Rész | Választás | Indok |
|---|---|---|
| Vezérlő, indexelő, UI | Node 24 + TypeScript, Fastify, WebSocket, Vite | webes stack, gyors fejlesztés |
| Böngésző | Playwright (Chromium, saját profil) | stabil, egy ablak programból vezérelhető |
| STT | `mlx-whisper` Python folyamat, JSON sorok stdout-on | Apple Siliconon gyors, helyben marad a hang |
| Keresés | MiniSearch (BM25) + helyi embedding (`multilingual-e5`) | magyar + angol vegyes szöveg |
| LLM | Claude API (téma-döntéshez gyors modell, hibakereséshez erősebb); tartalék: helyi vLLM a szerveren (OpenAI-kompatibilis végpont) | ha nincs net vagy adatvédelmi okból |
| Vezérlés | globális gyorsbillentyűk | képernyőmegosztás közben is |

Helye: **külön repó** (`/Volumes/Work/Dev/assistant-lecturer`), a kurzus repójára konfigurációval mutat (`course.config.yaml`: repó útvonala, ág, napirend, topics.yaml), így más kurzushoz is használható.

## 4. Adatvédelem

A résztvevők egy autóipari beszállító munkatársai, a beszédük feldolgozása személyes adatkezelés (GDPR), és a beszélgetésben belső gyári információ is elhangozhat.

- A képzés elején **szólni kell**, hogy a hangot egy helyi átíró segéd figyeli, és mire használom. Ha bárki tiltakozik: csak a saját mikrofonomat figyelje (kapcsoló a UI-ban).
- A hang **nem kerül mentésre**; az átirat csak memóriában van, a nap végén törlődik (opcionálisan a saját mondataim exportálhatók a tananyag javításához).
- Az LLM-nek csak **szövegrészlet** megy (téma-döntéshez ~30 mp, hibakereséshez a hibaüzenet). Hibaüzenetben lehet céges adat → hibakeresésnél a küldés előtt megmutatja, mit küld.
- Teljesen helyi mód: STT + helyi LLM a szerveren, nincs külső hívás.

## 5. Hétvégi ütemterv

| Nap | Blokk | Eredmény |
|---|---|---|
| Szombat de. | repó, `course.config.yaml`, indexelő, `topics.yaml` az Angular kurzushoz | `course-index.json` |
| Szombat du. | nézegető UI + Playwright ablak, kézi navigáció (gyorsbillentyűk, idővonal) | **használható kézi módban** – ez a tartalék |
| Szombat este | STT folyamat (mlx-whisper + VAD), átirat a UI-ban | élő magyar átirat |
| Vasárnap de. | téma-felismerő (keresés + LLM + hiszterézis), napirend-súlyozás | automatikus váltás |
| Vasárnap du. | hibakereső (vágólap → Claude), adatvédelmi kapcsolók | |
| Vasárnap este | főpróba: felvett saját hanggal végigmenni a 8 lépésen, küszöbök hangolása | mérés: helyes váltások aránya, késleltetés |

Célértékek: váltás a téma elhangzása után **≤ 10 mp**; téves automatikus váltás **< 1 / sáv** (90 perc).

## 6. Kockázatok

| Kockázat | Kezelés |
|---|---|
| A magyar STT rosszul írja át az angol szakszavakat | initial prompt szótárral, `topics.yaml` aliasok, fonetikus változatok („szignál form”) |
| Túl gyakori vagy téves váltás elvonja a figyelmet | hiszterézis, magas küszöb, rögzítés gomb, alapból „javasol” mód |
| A Mac terhelése (Teams + megosztás + Whisper) | `large-v3-turbo` elég; ha kell, STT a szerveren |
| Teams hang rögzítése nem megy | csak a saját mikrofon (a téma úgyis főleg abból derül ki) |
| Hálózati hiba | helyi LLM, végső esetben kézi mód |

## 7. Ami a tananyagból kell hozzá

- Stabil README-horgonyok (a lépések címsorai ne változzanak gyakran) ✔
- Step tagek ✔ (`step-01` … `step-08`)
- „Gyakori hibák” táblázat a fő README-ben ✔ – a hibakereső elsőként ebben keres
- `topics.yaml` – a hétvégén készül, a fő README lépéseiből kiindulva
