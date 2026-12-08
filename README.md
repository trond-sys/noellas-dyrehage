# Noella og den tullete dyrehagen

Et norsk lærespill for Noella (5 år) med bokstavlyder, skriving, korte ord og tall opp til 20. Det er en nettapp som kan legges på hjemskjermen på et Android-nettbrett (eller iPad) og brukes uten nett etter første innlasting. Det er én lokal spillerprofil, ingen konto, og ingenting sendes noe sted.

## Kjøre appen

Krever Node 20 eller nyere (laget med Node 24).

```
npm install
npm run dev        # utvikling på http://localhost:5180
npm test           # 24 automatiske tester
npm run typecheck
npm run build      # produksjonsutgave i dist/
npm run preview    # serverer dist/ på http://localhost:4173
```

### På nettbrettet (Android)

1. Kjør `npm run build` og legg mappen `dist/` på en webserver med HTTPS. Service worker, hjemskjerm-installasjon og mikrofon krever HTTPS (eller localhost).
2. Åpne adressen i Chrome på nettbrettet. Chrome tilbyr «Installer app» (eller meny → «Legg til på startskjermen»).
3. Åpne appen én gang med nett. Etter det virker den uten nett.

### Utrulling

Appen ligger på **https://trond-sys.github.io/noellas-dyrehage/**. Hver push til `main` bygger og legger ut en ny versjon automatisk (`.github/workflows/pages.yml`). På nettbrettet: åpne adressen i Chrome, trykk de tre prikkene → «Installer app». Appen oppdaterer seg selv neste gang den åpnes med nett.

## Illustrasjoner

Utseendet bæres av malte bilder i billedbokstil. Originalene (fra bildeverktøyet) ligger i `illustrasjoner/original/`, og nettutgavene appen bruker ligger i `src/illustrasjoner/` (11,6 MB: figurer og ting som PNG med gjennomsiktighet, kart og bakgrunner som JPEG).

- Bestillingen med filnavn og prompter: [illustrasjoner/BESTILLING.md](illustrasjoner/BESTILLING.md).
- Nye eller endrede originaler: legg dem i `illustrasjoner/original/` og kjør `powershell -ExecutionPolicy Bypass -File scripts/optimaliser.ps1`. Skriptet skalerer ned, lager JPEG av kart og bakgrunner og deler klistremerkearkene `ting-1..4` i 36 enkeltbilder (`ting-*.png` og `ord-*.png`).
- `src/illustrasjoner/kart.json` sier hvor stedene, steinene og skiltene ligger på kartet, i prosent av bildet.
- Mangler et bilde, bruker appen tegningen den har i kode (SVG). `node scripts/plassholdere.mjs` lager plassholdere for å prøve det.

## Innhold

- `src/content/Noellas_dyrehage_spillinnhold.json` er grunnpakken: 6 områder, 36 nivåer, 110 oppgaver og 20 oppgavetyper. ID-ene er uendret fra oppdraget.
- `public/eksempelpakker/ekstra-lydjakt.json` er en gyldig utvidelse med ett nytt nivå (HX1) og én ny variant til H1.
- `public/eksempelpakker/ugyldig-pakke.json` viser feilmeldingene ved import.

Pakker importeres under **For voksne → Innhold**, med forhåndsvisning før de aktiveres. Valideringen (`src/content/validate.ts`) sjekker skjemaversjon, oppgavetype, svarfelt, unike ID-er, referanser, krav til tidligere nivåer, ringkrav, lydfiler og at endret fasit får ny ID. En ugyldig pakke endrer ingenting.

## Hvordan det er bygget

| Mappe | Innhold |
|---|---|
| `src/content` | Typer, validering, sammenslåing av pakker, fasitnøkler |
| `src/engine` | Datamodell med versjon og migrering, låser, premier, varianter (rene funksjoner med tester) |
| `src/storage` | IndexedDB: fremdrift, pakker, egne opptak og sikkerhetskopi |
| `src/audio` | Lydregister, avspilling og regler for talesyntese |
| `src/writing` | Skrivebaner for alle 29 bokstaver (stor og liten) og 0–9, skrivefelt for finger og penn |
| `src/tasks` | Én visning per oppgavetype, delte valg, brikker, hjelp og demonstrasjon |
| `src/screens` | Kart, nivå, premieskap, park, frilek, voksendel |
| `src/art` | Figurer, ting, bilder, scener og kart som SVG |
| `src/sw-mal.js` | Service worker. Filisten fylles inn ved bygging |

Voksendelen åpnes ved å **holde inne** tannhjulet nederst til høyre på kartet i to sekunder.

## Lyd

Appen spiller lyd i denne rekkefølgen: eget opptak fra voksendelen → innebygd lydfil i `src/lyd/` → enhetens talesyntese (bare der det er lov).

**Spille inn selv (på nettbrettet):** Voksendelen → **Spill inn**. Velg gruppe (bokstavlyder, ord, setninger, tall, instruksjoner, replikker), og ta én lyd om gangen: Spill inn → Stopp → hør → Behold (går til neste) eller På nytt. Egne opptak går foran de innebygde filene og kan slettes igjen. Mikrofon krever HTTPS (eller localhost):
- Under utvikling på Android-nettbrettet, enkleste vei: åpne `chrome://flags` i Chrome på nettbrettet, søk «Insecure origins treated as secure», skriv inn `http://<pc-ens-ip>:5180` i feltet, sett den til Enabled og start Chrome på nytt. Da virker mikrofonen mot den vanlige `npm run dev`-adressen.
- Alternativ: `npm run sertifikat` lager `dev.pfx`, så kjører `npm run dev` på https. Åpne `https://<pc-ens-ip>:5180` på nettbrettet, trykk «Avansert» → «Fortsett til …» på sertifikatadvarselen.
- **Rett inn i appen (enklest):** kjør `npm run dev` på PC-en og åpne studioet derfra, enten på PC-en (http://localhost:5180) eller på nettbrettet (http://<pc-ens-ip>:5180 med unntaket over). Hvert opptak du beholder legges da også rett i `src/lyd/` på PC-en og blir med i neste bygg og push. Knappen «Legg alle egne opptak på denne enheten i appen» sender det som alt ligger lagret på enheten.
- Opptak gjort i den installerte appen (github.io) ligger bare på enheten. For å få dem inn i appen: ta sikkerhetskopi i voksendelen, flytt filen til PC-en og kjør `node scripts/opptak-fra-kopi.mjs <kopi.json>`.
- Nye filer i `src/lyd/` tas i bruk ved neste `npm run dev`-start eller `npm run build`; utviklingsserveren laster ikke siden på nytt midt i en innspilling.

**Innebygde lydfiler lages med `scripts/lag-lyd.mjs`**, med ElevenLabs eller Azure som motor. Alle instruksjoner, ord, setninger, tall, Luthers replikker, scener, støttetekster, skryt og feiringer: 289 ulike tekster, rundt 11 200 tegn.

```
$env:ELEVENLABS_API_KEY = "nøkkelen"            # bare i dette PowerShell-vinduet, aldri i filer
node scripts/lag-lyd.mjs --tørr                   # viser hva som lages og hvor mange credits det koster
node scripts/lag-lyd.mjs --stemmer                # stemmene på kontoen
node scripts/lag-lyd.mjs --stemme <navn eller id> # lager filene som mangler
```

**Azure (innfødte norske stemmer: Pernille, Finn, Iselin).** Lag en gratis Azure-konto på portal.azure.com, opprett en ressurs av typen «Speech» (prisnivå Free F0, region West Europe), og hent «Key 1» og regionen under «Keys and Endpoint». Legg nøkkelen i `.azure-speech.key` og regionen (f.eks. `westeurope`) i `.azure-speech.region` i prosjektmappen (begge ignorert av git). Gratisnivået gir 500 000 tegn i måneden; hele appen er ca. 11 000.

```
node scripts/lag-lyd.mjs --motor azure --stemmer                       # de norske stemmene
node scripts/lag-lyd.mjs --motor azure --stemme Pernille --prøve "Hei!" # hør en prøve (lyd/prove-Pernille.mp3)
node scripts/lag-lyd.mjs --motor azure --stemme Pernille --overskriv   # bytt ut alle filene
node scripts/lag-lyd.mjs --motor azure --stemme Pernille --lyder --bare bokstavlyd   # bokstavlyder med IPA, til godkjenning
```

Azure kan uttale rene bokstavlyder via IPA (`<phoneme>` i SSML), så bokstavlydene har bedre sjanse der enn hos ElevenLabs. De må fortsatt godkjennes før de havner i appen.

**ElevenLabs.** Standardmodellen er `eleven_turbo_v2_5` med språkkode `no`: den eneste måten å tvinge norsk på. `eleven_multilingual_v2` gjetter språk og leser bokmål som dansk. Gratisplanen har 10 000 credits i måneden (turbo bruker 0,5 per tegn, så hele appen koster ca. 5 500) og kan bare bruke ElevenLabs' egne stemmer via API; de ekte norske stemmene i Voice Library (`--norsk` lister dem, `--legg-til` legger dem på kontoen) krever Starter-planen.

**Status:** alle 289 tekster er laget med Azure-stemmen **Harper** (`nb-NO-Harper:MAI-Voice-2.1`, 8. desember 2026) og ligger i `src/lyd/`. Kjør `node scripts/lag-lyd.mjs --motor azure --stemme "nb-NO-Harper:MAI-Voice-2.1"` etter nye tekster; det lager bare det som mangler. (Jessica fra ElevenLabs var i bruk 28. november til 8. desember.)

`--lyder` prøver også bokstavlydene og legger dem i `lyd/forsok-bokstavlyder/`. Åpne `lyd/bokstavlyder.html` i appens utviklingsserver (http://localhost:5180/lyd/bokstavlyder.html), hør gjennom, kryss av de som er rene lyder, og kjør kommandoen siden gir deg (`--godkjenn s,m,i`). Bare da havner de i appen.

- **Bokstavlyder spilles bare fra ekte opptak eller godkjente filer.** Talesyntese brukes aldri i stedet for et fonem.
- Mangler opptaket, får barnet en tydelig merket voksenvariant («Voksen hjelper: si lyden «sss»») før valgene vises.
- Ord og setninger spilles fra opptak når det finnes. Ellers brukes norsk talesyntese hvis enheten har en norsk stemme. Uten norsk stemme får også ordene voksenvarianten.
- Instruksjoner og replikker leses med norsk talesyntese. Høyttalerknappen kan alltid prøve igjen.
- Opptak gjøres eller importeres under **For voksne → Lyd og opptak**. Der står hvert lyd-ID, hva som skal sies og råd om uttalen («Lang s-lyd som en slange. Ikke «ess».»).

**Bokstavlyder i appen (godkjent 8. desember 2026, Harper via IPA):** e, h, l, m, n, o, o-i-sol, r, t, y, ø, å. **Mangler fortsatt:** a, b, d, f, g, i, j, k, p, s, u, v, æ. De spilles inn i voksendelen → Spill inn → Bokstavlyder; til da får barnet voksenvarianten på dem.

## Tolkninger av oppdraget

- **H3 navn:** navnet og de to andre navnene settes i voksendelen. Standard er Noella, Luther og Mamma.
- **H4:** tre skåler med ett dyr hver. Barnet velger skål og legger én kjeks i hver.
- **D3 «si»:** les og si høyt til en voksen. Ingen vurdering og ingen mikrofon.
- **Sammenligning:** «like mange» er alltid et valg, også når fasiten er flest eller færrest. Barnet trykker på selve brettet.
- **Tiere og enere:** tallet vises på et kort, og barnet bygger det med full kasse og løse kongler.
- **Pluss og minus:** regnestykket vises bare som oppsummering i parken (P5), etter at oppgaven er løst.
- **Gjensyn:** på et fullført nivå kan barnet velge «Historien» (samme oppgaver, ny plassering av svarene) eller «Ny runde» (nye ord og tall innenfor det barnet har møtt).
- **Hjelp:** første feil gir «Prøv en gang til», andre feil gir hint, tredje feil tilbyr demonstrasjon med et annet eksempel, fjerde feil gjør oppgaven sammen. Hint, demonstrasjon, lydhint og «hør tallet» i kortmodus utelukker forsøket fra medaljebevis.

## Testet

- 24 automatiske tester: grunnpakken (36 nivåer, 110 oppgaver, 20 typer), låser, uavhengige spor, finale og pokal etter tidlig finale, klistremerke med hjelp, medalje med ulike selvstendige svar, ingen dobbel utdeling, varianter, navneoppgave, migrering av lagret format, gyldig og ugyldig pakke, ny fasit krever ny ID, sikkerhetskopi med opptak og gjenoppretting.
- I nettleseren: H1 og H2 spilt via «Bokstaver», H4 via «Tall» i produksjonsutgaven, hjelpetrappen, gjenopptak etter omlasting midt i en oppgave, spill uten nett, ny appversjon med beholdt fremdrift, import av begge eksempelpakkene, eget skilt på kartet og i parken, slangen i alfabetverkstedet, pokalseremonien, og alle 20 oppgavetypene. Visning sjekket på 375, 820 (stående), 1180, 1366 og 1920 px.

## Gjenstår

- Test på det fysiske Android-nettbrettet: penn (stylus) og finger i skrivefeltet, håndflate på skjermen, lyd og opptak i Chrome, og «Installer app».
- Innspilling av bokstavlyder, ord og setninger.
- Opptak med mikrofon og import av lydfil er ikke prøvd i nettleser (testmiljøet har ingen mikrofon). Lagringen av opptak er testet automatisk.
- Nedlasting av sikkerhetskopi er ikke klikket i nettleser. Innholdet i kopien og gjenopprettingen er testet automatisk.
- De 36 avslutningsscenene er satt sammen av et felles sett bevegelser og rekvisitter (med de malte figurene), ikke 36 egne animasjoner.
- Beholderne (skåler, kurver, brett, postkasse) og tierkassene er fortsatt tegnet i kode.

## Kun i utviklingsmodus

`?niva=H4&oppgave=2` åpner en oppgave i forhåndsvisning. `&ekte=1` lagrer fremdriften. `?seremoni=pokal-mat` viser en seremoni. Dette finnes ikke i produksjonsutgaven.
