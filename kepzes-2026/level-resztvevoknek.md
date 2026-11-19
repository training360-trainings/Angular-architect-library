# Angular library-fejlesztés Nx monorepóban – előzetes kérdések

Tárgy: Angular képzés – pár kérdés, hogy a nap tényleg nektek szóljon

Kedves Leendő Résztvevők!

Cserkó József vagyok, én tartom az egynapos Angular képzést. A nap fő témája, hogy hogyan lehet **saját, újrahasznosítható Angular library-ket** készíteni, tesztelni és publikálni egy **Nx monorepóban**:

- monorepo és Nx alapok: workspace, projektek, függőségi gráf, `affected` parancsok
- library generálása (buildable, publishable), public API, import path-ok
- saját űrlapelem készítése (`ControlValueAccessor`), ami Reactive Forms-szal működik
- stílusok, assetek és peer dependency-k kezelése a library-ben
- build, verziózás, publikálás (privát) npm registrybe, használat egy másik alkalmazásban
- a library unit tesztelése és az alkalmazás E2E tesztelése

Hogy a gyakorlati részt a ti munkátokhoz tudjam igazítani, kérlek, válaszoljatok röviden az alábbi kérdésekre (elég pontokba szedve, akár csapatonként egy válasz is):

1. **Angular verzió:** Melyik Angular (és ha van, Nx) verziót használjátok most? Jó, ha a legfrissebb verzión dolgozunk, vagy a saját verziótokon érdemes maradni?
2. **Felhasználás:** Milyen projektekhez kell ez nektek? Például belső komponenskönyvtár / design system, több alkalmazás között megosztott kód (szolgáltatások, validátorok), ügyfélnek szállított csomag.
3. **Repo-szerkezet:** Most hogyan osztjátok meg a közös kódot? (Másolás, külön repók, Angular CLI workspace, Nx, egyéb.)
4. **Publikálás:** Hová kerülnének a csomagok? (Nyilvános npm, Nexus, Artifactory, Azure Artifacts, GitHub/GitLab Packages, egyéb.)
5. **UI és tesztelés:** Milyen UI-keretet használtok (Angular Material, PrimeNG, Bootstrap, Tailwind, saját)? Milyen teszteszközöket (Jest, Karma, Vitest, Playwright, Cypress)?
6. **Saját probléma:** Van olyan konkrét probléma vagy fájó pont, amit a képzésen együtt megoldhatnánk? Ha lehet, írjátok le néhány mondatban, vagy küldjetek egy (anonimizált) kódrészletet.
7. **Előismeret:** Nagyjából milyen szinten vagytok Angularban (kezdő / haladó / több éves tapasztalat)?
8. **Gépek:** Lesz telepítési jogotok a gépeken (Node.js, npm csomagok)? Proxyn vagy céges registryn keresztül éritek el az npm-et?

Kérlek, a válaszokat **[dátum]-ig** küldjétek vissza erre a címre. Ezek alapján véglegesítem a tematikát, és a képzés előtt elküldöm a telepítési útmutatót.

Köszönöm, és várom a közös munkát!

Üdvözlettel:
Cserkó József
Webacademia Kft.
