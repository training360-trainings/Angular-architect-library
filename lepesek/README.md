# Lépések – mit kell begépelni

Lépésenként: cél, mit mondj el, parancsok, a létrehozandó/módosítandó fájlok kóddal, ellenőrzés, tipikus hibák.
A kód a git tagekből generálódik (`kepzes-2026/lepesek_generalo.py`), így mindig egyezik a taggel.

| Lépés | Tag | Idő |
|---|---|---|
| [1. lépés – Workspace, library váz, Gyártósor portál](01-workspace.md) | `step-01-workspace` | 1. sáv (09:00–10:30), kb. 25 perc |
| [2. lépés – `@cherryapp/ds` csomag, belépési pontok, `DsButton`](02-library.md) | `step-02-library` | 1. sáv (09:00–10:30), kb. 25 perc |
| [3. lépés – Design system NG-Zorrón: `provideDs()`, téma, tokenek, `DsFormField`, `DsStatusBadge`](03-design-system.md) | `step-03-design-system` | 2. sáv (10:40–12:10), 90 perc |
| [4. lépés – Saját űrlapelemek Signal Formsszal (`FormValueControl`)](04-form-controls.md) | `step-04-form-controls` | 3. sáv (13:00–14:30), kb. 60 perc |
| [5. lépés – Közös validátorok: formátum, mezők közötti és feltételes szabály](05-validators.md) | `step-05-validators` | 3. sáv (13:00–14:30), kb. 30 perc |
| [6. lépés – Konfigurálható közös service és Andon tábla](06-service.md) | `step-06-service` | 4. sáv (14:40–16:10), kb. 15 perc |
| [7. lépés – Unit tesztek Vitesttel](07-tests.md) | `step-07-tests` | 4. sáv (14:40–16:10), kb. 35 perc |
| [8. lépés – Publikálás és a Raktári átvétel (fogyasztó app)](08-publish.md) | `step-08-publish` | 4. sáv (14:40–16:10), kb. 35 perc |
| [9. lépés (opcionális) – Mai rögzítések listája](09-scrap-list.md) | `step-09-scrap-list` | opcionális, kb. 15 perc – a 6. lépés után bármikor (a selejt oldal a 6–8. lépésben nem változik) |

Lépkedés a tagek között: `git stash`, majd `git checkout step-0N-…`; vissza: `git checkout review-2026`, `git stash pop`.
