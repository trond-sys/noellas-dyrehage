# Bestilling av illustrasjoner

Lagre hvert bilde som **PNG** med nøyaktig filnavnet under i mappen
`C:\dev\noellas-dyrehage\src\illustrasjoner\`.
Appen plukker dem opp av seg selv (også mens den kjører). Mangler et bilde, bruker appen tegningen den har fra før, så du kan levere litt og litt.

## Slik får du lik stil på alle bildene

1. **Lag Luther først** (bilde 2). Når han ser riktig ut, bruk det bildet som vedlegg i alle de andre bestillingene og skriv «Samme Luther og samme stil som på det vedlagte bildet».
2. Lim inn **STIL-blokken** nederst i hver eneste prompt.
3. Figurer og ting skal ha **gjennomsiktig bakgrunn** (PNG med alfa). Hvis verktøyet ikke klarer det: be om «helt ensfarget knallgrønn bakgrunn (#00FF00), ingen skygge på bakken», så fjerner jeg den.
4. Ingen tekst, bokstaver, tall, knapper eller logoer i noe bilde. Det legger appen på selv.

### STIL (lim inn i alle prompter)

> Stil: moderne nordisk billedbok for barn. Flate former med myk, malerisk skyggelegging og litt papirtekstur. Tynn, mørkebrun kontur. Fargene er varm krem, friske grønntoner, himmelblått og litt rustrødt. Tydelige silhuetter. Tørre, morsomme ansiktsuttrykk med halvlukkede øyelokk. Rene, store former uten små detaljer. Ingen tekst, ingen bokstaver, ingen tall, ingen knapper, ingen logo.

### LUTHER (lim inn der Luther er med)

> Luther er en trefarget corgi: hvit snute, bryst og poter, brunt hode og rygg, sorte felt på ryggen og rundt øynene. Korte bein, stor bak. Det ene øret står rett opp, det andre henger. Grønt skjerf knyttet rundt halsen.

---

## Runde 1: dette trenger appen først (14 bilder)

### 1. `kart.png` – hele dyrehagen (liggende, 3:2)

> Liggende bilde, 3:2. Oversiktsbilde av en liten, tullete dyrehage sett litt ovenfra, som et kart i en billedbok. En slynget, lys sandsti binder seks steder sammen i denne rekkefølgen: nede til venstre en treport med rødt buet tak og et rundt skilt med et potetrykk; litt til høyre små dyrehus med røde tak og et rundt vindu; i midten en matbod med oransje-stripete markise og kasser med bananer og epler; til høyre et lite hvitt dyresykehus med blått tak og et plaster som flagg; bak til høyre en skog med en stor eik med et uglehull og lanterner i grenene; øverst til høyre et rødt-og-hvitt stripete telt med gjerde rundt, som en liten park. God åpen plen langs hele stien, så det er plass til spillbrikker. Alle seks stedene og stien ligger i den midterste delen av bildet: øverste 15 % er bare himmel med små skyer, nederste 12 % er bare plen (brede skjermer beskjærer litt oppe og nede). Ingen dyr og ingen mennesker (de legges på etterpå). Ingen tekst.
> + STIL

### 2. `luther-noekkel.png` – Luther tar imot (kvadrat, gjennomsiktig)

> Kvadratisk bilde, gjennomsiktig bakgrunn. Hele Luther, stående på bakbeina, stolt og litt viktig, holder en altfor stor gyllen nøkkel i forpotene. Ser rett mot betrakteren. Hele figuren synlig, ingenting avkuttet, ingen skygge på bakken.
> + LUTHER + STIL

### 3. `luther-sitter.png` – Luther sitter og ser på (kvadrat, gjennomsiktig)

> Kvadratisk bilde, gjennomsiktig bakgrunn. Hele Luther sitter rolig på bakken og ser opp mot venstre, som om han følger med på noe barnet gjør. Lett smil. Hele figuren synlig, ingen skygge på bakken. Samme Luther som på vedlagt bilde.
> + LUTHER + STIL

### 4. `mina.png` – Musa Mina (kvadrat, gjennomsiktig)

> Kvadratisk bilde, gjennomsiktig bakgrunn. En liten grå mus med store runde rosa ører, rød sløyfe under haken og lang tynn hale. Sitter på bakbeina og ser rett mot betrakteren med tørt, litt oppgitt uttrykk. Hele figuren synlig.
> + STIL

### 5. `bongo.png` – Apen Bongo (kvadrat, gjennomsiktig)

> Kvadratisk bilde, gjennomsiktig bakgrunn. En brun ape med lys snute og lys mage, lang krøllet hale, tre hårtuster på hodet. Står og holder en banan i den ene hånden, den andre hånden løftet som et hei. Skjelmsk, halvlukkede øyne. Hele figuren synlig.
> + STIL

### 6. `selma.png` – Selen Selma (kvadrat, gjennomsiktig)

> Kvadratisk bilde, gjennomsiktig bakgrunn. En blågrå sel med kremfarget mage sitter oppreist på sveivene. Hun har en liten hvit sykepleierlue med et lite plaster på. Vennlig, rolig blikk. Hele figuren synlig.
> + STIL

### 7. `ulla.png` – Ugla Ulla (kvadrat, gjennomsiktig)

> Kvadratisk bilde, gjennomsiktig bakgrunn. En brun ugle med kremfarget bryst, store runde øyne og to små fjærtopper. Sitter på en kort grein som er en del av figuren. Ser rett mot betrakteren med et klokt, litt tørt uttrykk. Hele figuren synlig.
> + STIL

### 8. `slange.png` – Slangen (liggende, gjennomsiktig)

> Liggende bilde, gjennomsiktig bakgrunn. En liten, snill grønn slange med lys mage, sett fra siden, hodet til høyre. Kroppen bukter seg i to myke svinger. Store runde øyne, liten rød tunge, blid. Hele slangen synlig.
> + STIL

### 9–14. Bakgrunner til oppgavesidene (liggende, 3:2, seks stykker)

Disse legges nederst på oppgaveskjermen bak figuren. Derfor må **øverste to tredjedeler være rolig, nesten ensfarget varm krem** (som bildet «Tegn en S»), og alt det fine ligger i nederste tredjedel.

Felles start på alle seks:

> Liggende bilde, 3:2. Bakgrunn til en oppgaveside for barn. Øverste to tredjedeler av bildet er nesten ensfarget varm kremfarge uten detaljer, som papir, slik at det er plass til tekst og knapper der. I nederste tredjedel: …

| Fil | … i nederste tredjedel |
|---|---|
| `bakgrunn-hage.png` | en grønn gresskant med små blomster, og til høyre en bit av treporten med rødt tak og potetrykk-skiltet |
| `bakgrunn-hus.png` | en grønn gresskant og til høyre et lite dyrehus med rødt tak og rundt vindu, en liten velkomstmatte foran døra |
| `bakgrunn-mat.png` | et lyst trebord nederst og til høyre matboden med oransje-stripete markise og kasser med frukt |
| `bakgrunn-klinikk.png` | et lyst gulv og til høyre resepsjonsdisken på et lite dyresykehus med et plaster-flagg og en liten hylle med puter |
| `bakgrunn-skog.png` | skogbunn med blader, til høyre stammen av en stor eik med en lanterne hengende fra en grein |
| `bakgrunn-park.png` | en plen med et lavt gjerde og til høyre et rødt-og-hvitt stripete telt med et flagg, små vimpler |

Avslutt hver med: «Ingen dyr. Ingen tekst.» + STIL

---

## Runde 2: gjør det enda finere (når runde 1 sitter)

Alle kvadratiske med gjennomsiktig bakgrunn hvis ikke annet står.

| Fil | Innhold |
|---|---|
| `pokal.png` | Gyllen pokal med to hanker på rustrød sokkel, sett rett forfra |
| `medalje.png` | Rund gullmedalje med en stjerne i midten og rødt bånd, sett rett forfra |
| `klistremerke-ramme.png` | Rund hvit klistremerkelapp med lett skyggekant, tom i midten |
| `luther-glad.png` | Luther hopper av glede, begge forpotene opp |
| `luther-tenker.png` | Luther sitter med hodet litt på skakke, ett øre løftet |
| `bongo-sjonglerer.png` | Bongo sjonglerer tre boller, én er på vei ned mot hodet hans |
| `mina-vindu.png` | Mina som kikker ut av et rundt vindu med rød karm |
| `ting-1.png` | **Klistremerkeark**: 3×3 rutenett med like store ruter, én ting midt i hver rute, i denne rekkefølgen rad for rad: kjeks, rødt eple, grå stein, brunt frø, hvitt brev, blå konvolutt, gul pute, banan, bolle |
| `ting-2.png` | Samme oppsett: blått teppe, plaster, kopp, rød kloss, kongle, tent stearinlys, trestol, lilla ballong, hvitt fat |
| `ting-3.png` | Samme oppsett: lykt, iskrem i kjeks, mus, lam, sel, sol, kjøkkensil, limflaske, skål med ris |
| `ting-4.png` | Samme oppsett: bål, rød bil, pil, ål, måne, tre røde bær, grønt blad, synål, hengelås |

Til arkene: «Hver ting står alene midt i sin rute, like store, sett rett forfra, ingen ruter tegnet opp, ingen tekst.» Jeg deler arkene opp i appen.

---

## Sjekkliste før du lagrer

- Riktig filnavn, små bokstaver, PNG.
- Figurer: hele figuren synlig, gjennomsiktig (eller knallgrønn) bakgrunn, ingen bakkeskygge.
- Ingen tekst eller tall i bildet.
- Kartet og bakgrunnene i liggende 3:2.
