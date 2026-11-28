# Bygg «Noella og den tullete dyrehagen»

Du skal bygge den første komplette, spillbare utgaven av et originalt norsk læringsspill for Noella, 5 år. Hun kan skrive navn hun har øvd på, men leser ennå ikke. Målet er at hun får leke med bokstavlyder, lære å skrive bokstaver og tall, trekke lyder sammen til korte ord og forstå mengder og tall opp til 20. Dyrehagen, vennene og de små tullete avslutningene skal gi henne lyst til å komme tilbake.

**Lever en spillbar app med alle 6 områder, 36 nivåer og 110 ferdigskrevne oppgaver fra JSON-blokken nederst.** Bygg og verifiser i trinn, men gjør alle områdene spillbare før du avslutter oppgaven. Begynn med å lese arbeidsområdet og følg eventuelle prosjektinstrukser. Gjenbruk eksisterende stack og komponenter når de passer. I et tomt prosjekt, bygg en berøringsvennlig nettapp som kan installeres på hjemskjermen på iPad og brukes uten nett etter første komplette innlasting. Bruk en enkel, vedlikeholdbar stack du kan kjøre og teste i arbeidsområdet. Utgangspunktet er én lokal spillerprofil uten konto. Lever kildekode, kjøreinstruks og testresultat. La eventuell publisering være en egen beslutning.

## Visuell retning

Disse to illustrasjonene er designreferanser. Bruk dem hvis de er vedlagt eller tilgjengelige i arbeidsområdet. Filen kan brukes uten vedlegg.

- [Noella og den tullete dyrehagen.png](https://chatgpt.com/library?file_id=libfile_ab57d84f42148191b99ba31f4b3957f9&account_id=personal) viser kartet, Luther, stien, porten, Bongo ved matboden, Mina i vinduet og premieskapet.
- [Tegn en S med Luther.png](https://chatgpt.com/library?file_id=libfile_3af572998d58819185047c6540a5644d&account_id=personal) viser en rolig oppgaveskjerm med stor S, korallfarget strek og en liten grønn slange som våkner.

Bygg ekte knapper, figurer og bevegelige lag. Tegnestilen er en moderne nordisk billedbok med flate former, varme krem- og grønntoner, blå kontrast og litt rustrødt. Figurer med tydelige silhuetter og tørre, morsomme ansiktsuttrykk. Luther er en karamellbrun hund med ett hengende øre, kremfarget snuteparti og grønt skjerf. Han tar imot med en altfor stor nøkkel. Bruk lettleste bokstavformer med tydelig skille mellom I, l og 1. La oppgaven få plassen den trenger. Hold knapper og illustrasjoner store og navigasjonen enkel. Unngå visuell støy, konstant bevegelse og dekorativ tekst.

**Startsiden** viser et levende kart, to store innganger med «Bokstaver» og «Tall» og et pokalikon for premieskapet. Inngangene starter eller gjenopptar det aktuelle sporet. Det neste åpne stedet er lett å finne med et synlig, rolig signal fra Luther. Barnet kan også åpne tidligere steder fra selve kartet.

**Oppgavesiden** har én tydelig handling, fast kartknapp, høyttaler og enkel hjelp. Håndskrift vises i et stort og rolig felt. Når Noella tegner en S i alfabetverkstedet, våkner slangen og følger skrivebanen et stykke før den vrikker av gårde. Avslutninger er skippbare og kan spilles igjen. Følg innstillingen for redusert bevegelse. Bruk semantiske knapper, synlig tastaturfokus og store trykkflater. Et barn skal kunne velge brikke og plassere den med to trykk som alternativ til dra og slipp. Pass på at skrivefeltet bruker finger og Apple Pencil, og at vanlig scrolling virker utenfor feltet. Tilpass også stående visning og mindre skjermer.

## Nivåplan og flyt

| Område | Språk og skriving | Tall og mengde | Festoppdrag |
|---|---|---|---|
| Velkomsthagen | H1 lyd, H2 bokstavform og spor, H3 eget navn | H4 én til hver og 1–3, H5 mengder til 5 og sporing | HF Åpne porten |
| Dyrehusene | D1 førstelyd, D2 bokstavformer, D3 trekke sammen to lyder | D4 null og telling til 10, D5 rekkefølge og skrive 6 | DF Innflyttingsfest hos Mina |
| Matboden | M1 korte ord, M2 ordbygging, M3 nye lyder og kopiering | M4 flest, færrest og like mange, M5 bestilling med tallkort | MF Butikk for en dag |
| Dyresykehuset | K1 nye korte ord, K2 manglende lyd, K3 mindre skrivestøtte | K4 én mer og én mindre, K5 slå sammen og ta bort | KF Den store hikken |
| Eventyrskogen | S1 flere lyder, S2 korte beskjeder, S3 eget skilt | S4 tiere og enere til 20, S5 fylle opp til 5 og 10 | SF Lanterner langs stien |
| Egen dyrepark | P1 setninger, P2 hele alfabetet, P3 egen bok | P4 orden og skriving til 20, P5 enkel regning med synlige ting | PF Noellas store parkfest |

- Ved første åpning er H1 og H4 klare. Språk og tall har separate låsekjeder. Bruk feltene i dataene som kilde til avhengigheter. En fullført runde med hjelp åpner neste runde i samme spor.
- Et finaleoppdrag blir synlig etter første ordinære nivå i området. Pokalen krever at alle fem ordinære nivåene og finalen er fullført. Hvis finalen ble gjort tidlig, skal pokalen dukke opp når siste krav er oppfylt. Oppbevar og vis seremonien også om barnet avbryter rett etter utdelingen.
- Et nivå består normalt av tre oppgaver. Bruk innledningsreplikken fra nivådataene og avslutt med en konkret reaksjon fra dyret. La Noella velge kartet, frilek eller ett oppdrag til når hun er ferdig.
- Gi en beskjeden reaksjon på feil og tilby en ny sjanse. Gi hint og deretter en demonstrasjon ved behov. Når et oppdrag viser en løsning, registrer det som øving med støtte. Et eksempel bør bruke et annet ord eller antall enn selve oppgaven. Behold alle premier ved pauser.
- Lagre aktivt nivå, gjennomførte oppgaver og tegninger løpende. Behold valgrekkefølgen for aktiv oppgave ved gjenopptak. På gjensyn varier ord, tall, posisjoner og svaralternativer innenfor ferdighetene hun har møtt. Faste historieoppgaver skal fortsatt kunne spilles igjen. Fullført nivå eller utdelt premie skal aldri avhenge av tilfeldig repetisjon.

## Oppgaver, lyd og skriving

- Gjør alle 20 oppgavetyper i pakken spillbare. Bruk delte komponenter med klar oppdeling av oppgavevisning, vurdering, hjelp, belønning og lyd. Legg dataene i en egen fil og unngå oppgavespesifikke regler i visningskoden.
- Bokstavlyd og bokstavnavn skal ha egne roller. I «lyd», «førstelyd» og «ordbygging» spiller appen stimuluset fordi det er en del av oppgaven. I ord- og setningslesing ser barnet teksten først. Høyttaleren leser den generelle instruksjonen. Bilder eller handlingsvalg kommer når spilleren er klar, og ordet eller setningen leses først etter respons eller etter et uttrykkelig lydhint. Bruk like tydelige bilder og varier fasitens plass. Eventuelle tilgjengelighetstekster må beskrive alternativet uten å merke det som riktig.
- Lag et lydregister basert på referansene i dataene. Gi prioritet til korrekt, lokalt lydmateriale for bokstavlyder, ord og korte setninger. Bruk opplesningsmotor med verifisert norsk stemme til instruksjoner der det fungerer. Bruk aldri generisk talesyntese av bokstavnavn som erstatning for fonem. Hvis autentiske opptak mangler, lever en enkel lokal opptaks- eller importflyt i foreldredelen med eksempelord og tydelige filreferanser, og oppgi hvilke opptak som mangler. Før barnet møter en manglende lyd, tilby en merket voksenassistert variant som tester samme ferdighet uten at appen later som den har spilt en lyd. Bruk «mmm», «sss» og andre naturlige lyder uten å legge til en vokal. Hopp over autoplay i starten hvis nettleseren krever brukertrykk. En høyttalerknapp skal alltid kunne forsøke eller gjenta.
- Lag en alfabetvegg med alle 29 norske bokstaver i stor og liten form, samt tallhylle med 0–9. Bruk gjenbrukbare, normaliserte skrivebaner med startpunkt og tegneretning. Tosifrede tall bygges av enkeltsifre. Støtteformer er bred bane, eventuelt smalere bane, synlig modell og fri skriving med modell på forespørsel. C, Q, W, X og Z kan ha eksempler i hele ord og formøving.
- Skriv med finger eller penn. La handlingen «Ferdig» lagre de faktiske strekene. Fri skriving skal være trygg øving. Ikke krev automatisk gjenkjenning av håndskrift. Lagre streker i normaliserte koordinater, så skilt og bok kan vises i andre størrelser.
- Gjør telling fysisk. Én berøring per ting kan flytte den til telt sone. Mengdene varierer i plassering, også ved like mange. Bruk synlige grupper ved pluss og minus. I tieroppgaver må hun kunne se at én gruppe på ti består av ti ting. En tallbestilling i kortmodus viser sifferet. Dersom hun ber om å høre selve tallet, regnes det som hjelp i en oppgave som prøver tallgjenkjenning.
- Dersom eksisterende tekst og parametere virker tvetydige, kontroller læringsmålet, rett den konkrete oppgaven og noter endringen. I H4 er historien tre dyr. Vis tre skåler med én kjeks til hver. I D3 er «si» en frivillig les og si høyt-oppgave, uten automatisk vurdering eller krav om mikrofon.

## Premier, frilek og foreldredel

- Del ut ett klistremerke første gang et nivå er fullført, også med hjelp. De åtte medaljene gis når spilleren har tre ulike eksempler på selvstendig riktig førstesvar fra minst to nivåer i den aktuelle ferdighetsfamilien. En uendret fasit med bare ny plassering teller som samme eksempel. Spilleren kan gjenta instruksjonen. Fasit eller fasitnær hjelp utelukker det forsøket fra medaljebevis. Bruk stabil identitet for premier og registrer utdeling én gang.
- Lag et premieskap med åtte medaljer og seks pokaler, tidligere klistremerker og korte avspillbare feiringer. Bruk belønninger i verdenen. Oppdraget får en morsom reaksjon, en ferdig runde får en kort scene, og pokalen får en litt større seremoni. Eksempelvis sjonglerer Bongo bollene og får én på hodet. Den siste pokalen kan plasseres i parken.
- Lagre plasserte dyr og dekorasjoner, egne skilt og sider i «Noellas lille bok». Gi plasserbare gjenstander et hjem i samlingen, også om de byttes ut. Barnet kan få et lite oppdrag uten skjerm, som å tegne en S på papir eller finne tre ting til Luther. Det skal være valgfritt.
- Foreldredelen skal vise fremdrift for språk og tall hver for seg og skille øving med hjelp fra selvstendige førstesvar. Gi den innstillinger for lyd og redusert bevegelse, egne navneoppgaver, forhåndsvisning av områder, import av nye oppgaver og lokal sikkerhetskopi med gjenoppretting. Barnets egne navn, opptak og tegninger skal kunne bli på enheten.

## Oppdaterbart innhold og lokal lagring

Trekk ut JSON-blokken nederst som grunnpakken. Behold oppgave-ID-er og nivå-ID-er. Lagre fremdrift, opplåsninger, premier og egne tegninger i en egen datamodell. Gi lagringsformatet en versjon og test bevaring ved oppdatering. Pakker med utvidelser skal kunne bruke de samme komponentene, enten de legger til varianter av oppgaver, egne nivåer eller et nytt område. Tilby en lokal import fra foreldredelen, med forhåndsvisning og forståelig feilmelding ved feil.

Valider skjema og versjoner, oppgavetype, svarfelt, unike ID-er, referanser, krav til tidligere nivåer og eventuelle mediefiler før innholdet aktiveres. Bruk ID-er unike per pakke og versjonerte ressurser. Samme oppgave beholder ID ved rettskriving. Endret fasit eller læringsmål får ny ID. Ugyldig oppdatering lar eksisterende innhold, park og fremdrift være tilgjengelig. Vis at det virker ved å importere en konkret eksempelpakke med en ny oppgave, og test fortsatt spill uten nett etter oppdatering. Oppbevar grunnpakken og nødvendige lokale ressurser offline.

## Kjør og kontroller før du leverer

1. Bygg produksjonsutgaven og sjekk startsiden og minst én ferdig runde på nettbrettstørrelse. Test både trykk og skriving på skjerm, og rapporter om en fysisk iPad gjenstår.
2. Spill de første rundene via normal inngang. Verifiser at de to sporene åpnes og utvikler seg uavhengig. Kontroller dataene i alle de 36 nivåene og kjør minst én oppgave av hver av de 20 typene.
3. Verifiser hjelp og gjentakelse, lydskillet mellom instruksjon og fasit, eget skilt som fortsatt vises, samt gjenopptak etter omlasting midt i et nivå.
4. Verifiser klistremerke med hjelp, medalje med ulike selvstendige svar, pokal etter tidlig spilt finale, og at premier ikke blir duplisert.
5. Test nettutfall, gyldig og ugyldig pakkeimport og lokal sikkerhetskopi. Sjekk at relevante funksjoner fortsatt virker etter ny appversjon.
6. Avslutt med hvor appen ligger, hvordan den kjøres, hva som er testet og hvilke illustrasjoner, opptak eller enhetstester som eventuelt gjenstår. Ikke oppgi at en funksjon virker hvis den bare er tegnet eller ligger som plassholder.

## Grunnpakke med alle oppgavene

Kopier JSON-blokken nedenfor til prosjektets innholdsmappe som `Noellas_dyrehage_spillinnhold.json`. Den inneholder alt grunninnholdet som kreves for å starte byggingen, inkludert manusreplikker og animasjonsbeskrivelser. Ressursreferansene brukes til å koble til faktisk lyd og grafikk i appen.

```json
{
  "schemaVersion": 1,
  "packId": "noellas-dyrehage-grunnspill",
  "contentVersion": "1.0.0",
  "locale": "nb-NO",
  "title": "Noella og den tullete dyrehagen",
  "areas": [
    {"id":"hage","title":"Velkomsthagen","character":"Luther","story":"Luther har låst seg selv ute av dyrehagen. Heldigvis går det an å lage nye skilt og banke på porten sammen.","decoration":"Velkomstskilt","trophy":"Portpokalen","levelIds":["H1","H2","H3","H4","H5","HF"]},
    {"id":"hus","title":"Dyrehusene","character":"Musa Mina","story":"De små dyra har fått nye hus. Mina vil ha adresse på sitt, helst før apen flytter inn.","decoration":"Museskilt","trophy":"Musepokalen","levelIds":["D1","D2","D3","D4","D5","DF"]},
    {"id":"mat","title":"Matboden","character":"Apen Bongo","story":"Bongo har fått en butikk, men har tegnet bananer på absolutt alle skiltene. Butikken trenger ord og tall som gir mening.","decoration":"Stripete markise","trophy":"Bananpokalen","levelIds":["M1","M2","M3","M4","M5","MF"]},
    {"id":"klinikk","title":"Dyresykehuset","character":"Selen Selma","story":"Dyrene har fått hikke, klør i halen og bruker bananer som plaster. Selma trenger orden i resepsjonen.","decoration":"Plasterflagg","trophy":"Hikkepokalen","levelIds":["K1","K2","K3","K4","K5","KF"]},
    {"id":"skog","title":"Eventyrskogen","character":"Ugla Ulla","story":"Ulla har lagt igjen små beskjeder langs stien. Hun husker bare hvor de er når noen leser dem.","decoration":"Lanterne","trophy":"Skogpokalen","levelIds":["S1","S2","S3","S4","S5","SF"]},
    {"id":"park","title":"Noellas egen dyrepark","character":"Luther og hele gjengen","story":"Noella bestemmer hvor dyrene bor, hva det står på skiltene, og hvordan de skal feire at parken er ferdig.","decoration":"Egen parkport","trophy":"Noellas parkpokal","levelIds":["P1","P2","P3","P4","P5","PF"]}
  ],
  "levels": [
    {
      "id": "H1",
      "areaId": "hage",
      "track": "språk",
      "title": "Luthers lydjakt",
      "goal": "Høre og velge bokstavlydene s, m og i.",
      "intro": "Jeg heter Luther. Jeg bjeffer bare litt når jeg finner en lyd. Hør her!",
      "animation": "Luther lytter med det ene øret, så med halen. Halen svarer med et lite bjeff.",
      "sticker": "Luthers lydjakt",
      "tasks": [
        {"id":"h1-oppgave-01","type":"sound","skill":"lyd","prompt":"Trykk på bokstaven som lager denne lyden.","params":{"letter":"s","options":["s","m"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-h1-oppgave-01","stimulusCueId":"lyd-s"}},
        {"id":"h1-oppgave-02","type":"sound","skill":"lyd","prompt":"Hvilken bokstav lager denne lyden?","params":{"letter":"m","options":["m","i"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-h1-oppgave-02","stimulusCueId":"lyd-m"}},
        {"id":"h1-oppgave-03","type":"sound","skill":"lyd","prompt":"Hør godt. Hvilken bokstav passer?","params":{"letter":"i","options":["i","s","m"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-h1-oppgave-03","stimulusCueId":"lyd-i"}}
      ],
      "requiresCompleted": []
    },
    {
      "id": "H2",
      "areaId": "hage",
      "track": "språk",
      "title": "Skilt med bokstavspor",
      "goal": "Koble stor og liten form for tidlige bokstaver. Følge brede spor med fingeren.",
      "intro": "Skiltet trenger bokstaver. Jeg prøvde å male med halen. Det ble bare en flekk.",
      "animation": "Luther tråkker i malingen og etterlater ett lite potetrykk nederst på skiltet.",
      "sticker": "Skilt med bokstavspor",
      "tasks": [
        {"id":"h2-oppgave-01","type":"case","skill":"bokstavform","prompt":"Finn den lille utgaven av S.","params":{"model":"S","options":["s","m","i"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-h2-oppgave-01"}},
        {"id":"h2-oppgave-02","type":"case","skill":"bokstavform","prompt":"Finn den store utgaven av m.","params":{"model":"m","options":["M","S","I"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-h2-oppgave-02"}},
        {"id":"h2-oppgave-03","type":"trace","skill":"sporing_bokstav","prompt":"Start ved prikken og tegn langs sporet.","params":{"target":"I","guide":"wide","pathRef":"tegn-u0049"},"assessment":"completion_only","audio":{"promptCueId":"instruksjon-h2-oppgave-03"}}
      ],
      "requiresCompleted": ["H1"]
    },
    {
      "id": "H3",
      "areaId": "hage",
      "track": "språk",
      "title": "Post til Noella",
      "goal": "Kjenne igjen eget navn og utforske første bokstav i navnet.",
      "intro": "Se, det er post til deg! Navnet må på konvolutten, ellers gir jeg den til geita.",
      "animation": "Luther strekker tunga mot konvolutten. En fjær setter seg fast på snuten.",
      "sticker": "Post til Noella",
      "tasks": [
        {"id":"h3-oppgave-01","type":"choose","skill":"personlig_navn","prompt":"Finn navnet ditt.","params":{"answer":"Noella","options":["Noella","Luther","Mamma"]},"assessment":"completion_only","audio":{"promptCueId":"instruksjon-h3-oppgave-01"}},
        {"id":"h3-oppgave-02","type":"trace","skill":"sporing_bokstav","prompt":"Tegn N, den første bokstaven i Noella.","params":{"target":"N","guide":"wide","pathRef":"tegn-u004e"},"assessment":"completion_only","audio":{"promptCueId":"instruksjon-h3-oppgave-02"}},
        {"id":"h3-oppgave-03","type":"copy","skill":"kopiering_bokstav","prompt":"Prøv å lage en N ved siden av den jeg tegnet.","params":{"target":"N","guide":"visible_model"},"assessment":"completion_only","audio":{"promptCueId":"instruksjon-h3-oppgave-03"}}
      ],
      "requiresCompleted": ["H2"]
    },
    {
      "id": "H4",
      "areaId": "hage",
      "track": "tall",
      "title": "Én til hver",
      "goal": "Dele ut én ting per mottaker. Telle 1–3 og koble mengde til tall.",
      "intro": "Tre små dyr vil ha mat. Gi dem én hver, ellers spiser musa alt.",
      "animation": "Musa forsøker å sitte i matskålen og sklir en halv runde.",
      "sticker": "Én til hver",
      "tasks": [
        {"id":"h4-oppgave-01","type":"give","skill":"én_til_hver","prompt":"Legg én kjeks i hver skål.","params":{"targets":[1,1,1],"available":4,"object":"kjeks"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-h4-oppgave-01"}},
        {"id":"h4-oppgave-02","type":"count","skill":"telle","prompt":"Tell eplene. Hvor mange er det?","params":{"count":3,"options":[2,3,1],"object":"epler"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-h4-oppgave-02"}},
        {"id":"h4-oppgave-03","type":"count","skill":"telle","prompt":"Tell steinene. Hvor mange er det?","params":{"count":1,"options":[1,3,2],"object":"steiner"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-h4-oppgave-03"}}
      ],
      "requiresCompleted": []
    },
    {
      "id": "H5",
      "areaId": "hage",
      "track": "tall",
      "title": "Fem små frø",
      "goal": "Koble mengder 1–5 til tallsymboler. Øve på å skrive fem.",
      "intro": "Jeg plantet et frø i skoen min. Skal vi heller bruke blomsterpottene?",
      "animation": "De små plantene spretter opp. Den siste har en hatt laget av en sko.",
      "sticker": "Fem små frø",
      "tasks": [
        {"id":"h5-oppgave-01","type":"count","skill":"telle","prompt":"Tell frøene. Hvor mange er det?","params":{"count":4,"options":[2,4,5],"object":"frø"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-h5-oppgave-01"}},
        {"id":"h5-oppgave-02","type":"give","skill":"mengde_fra_tall","prompt":"Legg fem frø i potta.","params":{"targets":[5],"available":7,"object":"frø"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-h5-oppgave-02"}},
        {"id":"h5-oppgave-03","type":"trace","skill":"sporing_tall","prompt":"Følg sporet og tegn tallet 5.","params":{"target":"5","guide":"wide","pathRef":"tegn-u0035"},"assessment":"completion_only","audio":{"promptCueId":"instruksjon-h5-oppgave-03"}}
      ],
      "requiresCompleted": ["H4"]
    },
    {
      "id": "HF",
      "areaId": "hage",
      "track": "finale",
      "title": "Åpne porten",
      "goal": "Bruke kjent førstelyd eller bokstavform, og telle eller dele ut på nytt.",
      "intro": "Porten må ha et skilt og dyrene må ha mat. Så åpner vi!",
      "animation": "Porten åpner seg. Luther marsjerer inn baklengs med nøkkelen på hodet.",
      "sticker": "Åpne porten",
      "tasks": [
        {"id":"hf-oppgave-01","type":"sound","skill":"lyd","prompt":"Hvilken bokstav lager denne lyden?","params":{"letter":"s","options":["m","i","s"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-hf-oppgave-01","stimulusCueId":"lyd-s"}},
        {"id":"hf-oppgave-02","type":"case","skill":"bokstavform","prompt":"Finn den store utgaven av i.","params":{"model":"i","options":["M","I","S"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-hf-oppgave-02"}},
        {"id":"hf-oppgave-03","type":"give","skill":"mengde_fra_tall","prompt":"Legg tre kjeks i Luthers skål.","params":{"targets":[3],"available":5,"object":"kjeks"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-hf-oppgave-03"}}
      ],
      "showWhenAnyCompleted": ["H1","H2","H3","H4","H5"],
      "trophyRequiresAllCompleted": ["H1","H2","H3","H4","H5"],
      "trophyId": "pokal-hage"
    },
    {
      "id": "D1",
      "areaId": "hus",
      "track": "språk",
      "title": "Hvem banker på?",
      "goal": "Høre førstelyd og knytte den til s, m og l.",
      "intro": "Jeg heter Mina. Navnet mitt begynner med mmm. Hører du lyden først?",
      "animation": "Mina kikker ut av feil vindu tre ganger før hun finner døra.",
      "sticker": "Hvem banker på?",
      "tasks": [
        {"id":"d1-oppgave-01","type":"first","skill":"førstelyd","prompt":"Hør første lyden i «mus». Velg bokstaven.","params":{"word":"mus","letter":"m","options":["m","s","l"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-d1-oppgave-01","stimulusCueId":"ord-mus"}},
        {"id":"d1-oppgave-02","type":"first","skill":"førstelyd","prompt":"Hør første lyden i «sel». Velg bokstaven.","params":{"word":"sel","letter":"s","options":["l","m","s"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-d1-oppgave-02","stimulusCueId":"ord-sel"}},
        {"id":"d1-oppgave-03","type":"first","skill":"førstelyd","prompt":"Hør første lyden i «lam». Velg bokstaven.","params":{"word":"lam","letter":"l","options":["s","l","m"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-d1-oppgave-03","stimulusCueId":"ord-lam"}}
      ],
      "requiresCompleted": ["H3"]
    },
    {
      "id": "D2",
      "areaId": "hus",
      "track": "språk",
      "title": "Bokstaver i små hus",
      "goal": "Introdusere a, u og e. Gjenkjenne stor og liten form. Spore m.",
      "intro": "M er så stor at den nesten ikke får plass i huset til lille m.",
      "animation": "En stor M dukker, mens den lille m smetter forbi med et teppe.",
      "sticker": "Bokstaver i små hus",
      "tasks": [
        {"id":"d2-oppgave-01","type":"sound","skill":"lyd","prompt":"Finn bokstaven som lager denne lyden.","params":{"letter":"a","options":["a","u","e"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-d2-oppgave-01","stimulusCueId":"lyd-a"}},
        {"id":"d2-oppgave-02","type":"case","skill":"bokstavform","prompt":"Finn den lille utgaven av U.","params":{"model":"U","options":["a","u","e"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-d2-oppgave-02"}},
        {"id":"d2-oppgave-03","type":"trace","skill":"sporing_bokstav","prompt":"Følg streken og tegn en liten m.","params":{"target":"m","guide":"wide","pathRef":"tegn-u006d"},"assessment":"completion_only","audio":{"promptCueId":"instruksjon-d2-oppgave-03"}}
      ],
      "requiresCompleted": ["D1"]
    },
    {
      "id": "D3",
      "areaId": "hus",
      "track": "språk",
      "title": "Mina finner is",
      "goal": "Trekke to lyder sammen. Bygge kjente ord og prøve enkel overføring.",
      "intro": "Jeg fant to små bokstaver som kan bli til noe kaldt. Vil du prøve?",
      "animation": "Mina smaker på isen og får en bitte liten istapp på nesa.",
      "sticker": "Mina finner is",
      "tasks": [
        {"id":"d3-oppgave-01","type":"blend","skill":"ordlesing","prompt":"La fingeren gli over bokstavene. Hva blir ordet?","params":{"word":"is","options":["is","lam","mus"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-d3-oppgave-01","fullWordCueAfterResponse":"ord-is"}},
        {"id":"d3-oppgave-02","type":"assemble","skill":"ordbygging","prompt":"Hør ordet. Legg bokstavene i riktig rekkefølge.","params":{"word":"is","tiles":["s","i","m"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-d3-oppgave-02","stimulusCueId":"ord-is"}},
        {"id":"d3-oppgave-03","type":"blend","skill":"ordlesing","prompt":"Prøv et annet ord med to lyder.","params":{"word":"si","options":["si"],"responseMode":"repeat_to_adult"},"assessment":"completion_only","audio":{"promptCueId":"instruksjon-d3-oppgave-03","fullWordCueAfterResponse":"ord-si"}}
      ],
      "requiresCompleted": ["D2"]
    },
    {
      "id": "D4",
      "areaId": "hus",
      "track": "tall",
      "title": "Postkasser fra null til ti",
      "goal": "Koble null til tom mengde og telle større grupper med én berøring per ting.",
      "intro": "Se i postkassene. Denne har ingen brev. Null betyr at den er tom.",
      "animation": "En tom postkasse åpner seg og hoster ut én støvdott.",
      "sticker": "Postkasser fra null til ti",
      "tasks": [
        {"id":"d4-oppgave-01","type":"count","skill":"telle","prompt":"Hvor mange brev er det i den tomme postkassen?","params":{"count":0,"options":[1,0,2],"object":"brev"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-d4-oppgave-01"}},
        {"id":"d4-oppgave-02","type":"count","skill":"telle","prompt":"Tell alle konvoluttene. Hvor mange ble det?","params":{"count":7,"options":[6,8,7],"object":"konvolutter"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-d4-oppgave-02"}},
        {"id":"d4-oppgave-03","type":"count","skill":"telle","prompt":"Hvor mange frø ligger det på brettet?","params":{"count":10,"options":[9,8,10],"object":"frø"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-d4-oppgave-03"}}
      ],
      "requiresCompleted": ["H5"]
    },
    {
      "id": "D5",
      "areaId": "hus",
      "track": "tall",
      "title": "Husnummer på rekke",
      "goal": "Kjenne igjen tallene 0–10 og plassere eller skrive et manglende tall med støtte.",
      "intro": "Når husene står i riktig rekkefølge, vet jeg hvor jeg skal levere osten.",
      "animation": "En leketøypostbil stopper ved rett hus og tuter som en and.",
      "sticker": "Husnummer på rekke",
      "tasks": [
        {"id":"d5-oppgave-01","type":"order","skill":"tallrekkefølge","prompt":"Sett husnumrene i rekkefølge fra det minste.","params":{"answer":[2,3,4],"tiles":[4,2,3]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-d5-oppgave-01"}},
        {"id":"d5-oppgave-02","type":"order","skill":"tallrekkefølge","prompt":"Sett disse husnumrene i rekkefølge.","params":{"answer":[7,8,9],"tiles":[9,7,8]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-d5-oppgave-02"}},
        {"id":"d5-oppgave-03","type":"copy","skill":"kopiering_tall","prompt":"Se på 6 og skriv det ved siden av.","params":{"target":"6","guide":"visible_model"},"assessment":"completion_only","audio":{"promptCueId":"instruksjon-d5-oppgave-03"}}
      ],
      "requiresCompleted": ["D4"]
    },
    {
      "id": "DF",
      "areaId": "hus",
      "track": "finale",
      "title": "Innflyttingsfest hos Mina",
      "goal": "Lyde et kort ord eller høre førstelyd, og bruke tall til en adresse eller leveranse.",
      "intro": "Mina fryser på potene. Finn riktig skilt og send det til huset hennes.",
      "animation": "Mina ruller ut en altfor lang velkomstmatte og forsvinner bak den.",
      "sticker": "Innflyttingsfest hos Mina",
      "tasks": [
        {"id":"df-oppgave-01","type":"blend","skill":"ordlesing","prompt":"Les det korte ordet. Hva passer til det?","params":{"word":"is","options":["is","lam","mus"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-df-oppgave-01","fullWordCueAfterResponse":"ord-is"}},
        {"id":"df-oppgave-02","type":"count","skill":"telle","prompt":"Hvor mange puter er det til festen?","params":{"count":8,"options":[7,8,9],"object":"puter"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-df-oppgave-02"}},
        {"id":"df-oppgave-03","type":"order","skill":"tallrekkefølge","prompt":"Sett de siste husnumrene i rekkefølge.","params":{"answer":[8,9,10],"tiles":[10,8,9]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-df-oppgave-03"}}
      ],
      "showWhenAnyCompleted": ["D1","D2","D3","D4","D5"],
      "trophyRequiresAllCompleted": ["D1","D2","D3","D4","D5"],
      "trophyId": "pokal-hus"
    },
    {
      "id": "M1",
      "areaId": "mat",
      "track": "språk",
      "title": "Skilt på hyllene",
      "goal": "Trekke sammen kjente lyder i korte ord og koble dem til mening.",
      "intro": "Det står noe på skiltet. Klarer du å finne ut hva jeg skal legge på hylla?",
      "animation": "Bongo mumler ordet og henter riktig vare fra en altfor stor hatt.",
      "sticker": "Skilt på hyllene",
      "tasks": [
        {"id":"m1-oppgave-01","type":"blend","skill":"ordlesing","prompt":"Les ordet på skiltet. Pek på det som passer.","params":{"word":"mus","options":["mus","is","lam"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-m1-oppgave-01","fullWordCueAfterResponse":"ord-mus"}},
        {"id":"m1-oppgave-02","type":"blend","skill":"ordlesing","prompt":"Les det neste skiltet.","params":{"word":"lam","options":["sel","lam","mus"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-m1-oppgave-02","fullWordCueAfterResponse":"ord-lam"}},
        {"id":"m1-oppgave-03","type":"blend","skill":"ordlesing","prompt":"Prøv et nytt skilt.","params":{"word":"sel","options":["mus","sel","is"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-m1-oppgave-03","fullWordCueAfterResponse":"ord-sel"}}
      ],
      "requiresCompleted": ["D3"]
    },
    {
      "id": "M2",
      "areaId": "mat",
      "track": "språk",
      "title": "Bongos bestilling",
      "goal": "Lytte ut første eller siste lyd, finne manglende bokstav og sette sammen ord.",
      "intro": "Jeg har mistet en bokstav oppi grøten. Kan du hjelpe meg å fylle hullet?",
      "animation": "Bongo leter i grøten og fisker opp en skje som er større enn hodet hans.",
      "sticker": "Bongos bestilling",
      "tasks": [
        {"id":"m2-oppgave-01","type":"gap","skill":"ordbygging","prompt":"Hør ordet. Hvilken bokstav mangler først?","params":{"word":"mus","pattern":"_us","letter":"m","options":["m","l","s"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-m2-oppgave-01","stimulusCueId":"ord-mus"}},
        {"id":"m2-oppgave-02","type":"gap","skill":"ordbygging","prompt":"Hør ordet. Hva mangler bakerst?","params":{"word":"lam","pattern":"la_","letter":"m","options":["s","m","l"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-m2-oppgave-02","stimulusCueId":"ord-lam"}},
        {"id":"m2-oppgave-03","type":"assemble","skill":"ordbygging","prompt":"Bygg ordet du hører.","params":{"word":"sel","tiles":["l","s","m","e"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-m2-oppgave-03","stimulusCueId":"ord-sel"}}
      ],
      "requiresCompleted": ["M1"]
    },
    {
      "id": "M3",
      "areaId": "mat",
      "track": "språk",
      "title": "Kvittering til kjøkkenet",
      "goal": "Innføre o, t, n og å i lek. Kopiere kjent tall eller bokstav bare i rett aktivitet.",
      "intro": "Jeg skriver kvitteringer. Mine ligner litt på kruseduller med bananskall.",
      "animation": "Bongo leser kvitteringen med briller som sklir ned på munnen.",
      "sticker": "Kvittering til kjøkkenet",
      "tasks": [
        {"id":"m3-oppgave-01","type":"sound","skill":"lyd","prompt":"Hvilken bokstav lager denne lyden i «sol»?","params":{"letter":"o","options":["o","a","e"],"contextWord":"sol"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-m3-oppgave-01","stimulusCueId":"lyd-o-i-sol"}},
        {"id":"m3-oppgave-02","type":"first","skill":"førstelyd","prompt":"Hør første lyden i «tak». Hvilken bokstav passer?","params":{"word":"tak","letter":"t","options":["m","n","t"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-m3-oppgave-02","stimulusCueId":"ord-tak"}},
        {"id":"m3-oppgave-03","type":"copy","skill":"kopiering_bokstav","prompt":"Skriv N ved siden av eksempelet.","params":{"target":"N","guide":"visible_model"},"assessment":"completion_only","audio":{"promptCueId":"instruksjon-m3-oppgave-03"}}
      ],
      "requiresCompleted": ["M2"]
    },
    {
      "id": "M4",
      "areaId": "mat",
      "track": "tall",
      "title": "Hvem har flest?",
      "goal": "Sammenligne to mengder og oppdage like mange selv om tingene ligger spredt.",
      "intro": "Den lange rekka ser størst ut. Skal vi telle og se om Bongo blir lurt?",
      "animation": "Bongo måler bananene med en altfor lang linjal før han teller sammen med Noella.",
      "sticker": "Hvem har flest?",
      "tasks": [
        {"id":"m4-oppgave-01","type":"compare","skill":"sammenligne","prompt":"Hvilket brett har flest bananer?","params":{"groups":[4,6],"relation":"most","object":"bananer"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-m4-oppgave-01"}},
        {"id":"m4-oppgave-02","type":"compare","skill":"sammenligne","prompt":"Hvilket brett har færrest epler?","params":{"groups":[7,5],"relation":"fewest","object":"epler"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-m4-oppgave-02"}},
        {"id":"m4-oppgave-03","type":"compare","skill":"sammenligne","prompt":"Er det like mange på brettene?","params":{"groups":[5,5],"relation":"equal","object":"boller"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-m4-oppgave-03"}}
      ],
      "requiresCompleted": ["D5"]
    },
    {
      "id": "M5",
      "areaId": "mat",
      "track": "tall",
      "title": "Fyll bestillingen",
      "goal": "Lese og bruke tall 1–10 for å plukke riktig mengde. Kopiere et tallsymbol.",
      "intro": "Kundene bestiller med et tallkort. Kan du se hvor mye de vil ha?",
      "animation": "Bongo sjonglerer maten. En bolle lander pent på hodet hans.",
      "sticker": "Fyll bestillingen",
      "tasks": [
        {"id":"m5-oppgave-01","type":"give","skill":"mengde_fra_tall","prompt":"Se på tallkortet og fyll kurven.","params":{"targets":[6],"available":9,"object":"epler","numberDisplay":"card"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-m5-oppgave-01"}},
        {"id":"m5-oppgave-02","type":"give","skill":"mengde_fra_tall","prompt":"Se på neste tallkort og fyll den andre kurven.","params":{"targets":[9],"available":11,"object":"boller","numberDisplay":"card"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-m5-oppgave-02"}},
        {"id":"m5-oppgave-03","type":"copy","skill":"kopiering_tall","prompt":"Skriv tallet 9 på kvitteringen.","params":{"target":"9","guide":"visible_model"},"assessment":"completion_only","audio":{"promptCueId":"instruksjon-m5-oppgave-03"}}
      ],
      "requiresCompleted": ["M4"]
    },
    {
      "id": "MF",
      "areaId": "mat",
      "track": "finale",
      "title": "Butikk for en dag",
      "goal": "Lese en vare og bruke en mengde i en meningsfull bestilling.",
      "intro": "Jeg må på do. Kan du passe butikken i to minutter?",
      "animation": "Bongo skynder seg tilbake med en rull papir hengende etter foten og bukker for Noella.",
      "sticker": "Butikk for en dag",
      "tasks": [
        {"id":"mf-oppgave-01","type":"blend","skill":"ordlesing","prompt":"Les skiltet på fryseren.","params":{"word":"is","options":["banan","is","lam"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-mf-oppgave-01","fullWordCueAfterResponse":"ord-is"}},
        {"id":"mf-oppgave-02","type":"give","skill":"mengde_fra_tall","prompt":"Fyll bestillingen på tallkortet.","params":{"targets":[7],"available":10,"object":"epler","numberDisplay":"card"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-mf-oppgave-02"}},
        {"id":"mf-oppgave-03","type":"compare","skill":"sammenligne","prompt":"Hvilket brett har flest boller?","params":{"groups":[5,8],"relation":"most","object":"boller"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-mf-oppgave-03"}}
      ],
      "showWhenAnyCompleted": ["M1","M2","M3","M4","M5"],
      "trophyRequiresAllCompleted": ["M1","M2","M3","M4","M5"],
      "trophyId": "pokal-mat"
    },
    {
      "id": "K1",
      "areaId": "klinikk",
      "track": "språk",
      "title": "Brev til riktig dyr",
      "goal": "Lese korte ord med flere kjente lyder og prøve ett ord som ikke er øvd på i de foregående oppdragene.",
      "intro": "Jeg har tre brev til tre dyr. Hvilket brev skal hvor?",
      "animation": "Selma balanserer konvolutten på snuten, til en ertende liten hikke tar den.",
      "sticker": "Brev til riktig dyr",
      "tasks": [
        {"id":"k1-oppgave-01","type":"blend","skill":"ordlesing","prompt":"Les skiltet og finn det som passer.","params":{"word":"sol","options":["sol","sel","is"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-k1-oppgave-01","fullWordCueAfterResponse":"ord-sol"}},
        {"id":"k1-oppgave-02","type":"blend","skill":"ordlesing","prompt":"Se nøye på alle lydene. Hva står det?","params":{"word":"sil","options":["sil","sol","mus"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-k1-oppgave-02","fullWordCueAfterResponse":"ord-sil"}},
        {"id":"k1-oppgave-03","type":"blend","skill":"ordlesing","prompt":"Dette ordet har vi ikke brukt på skiltene. Prøv det.","params":{"word":"lim","options":["sel","lim","is"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-k1-oppgave-03","fullWordCueAfterResponse":"ord-lim"}}
      ],
      "requiresCompleted": ["M3"]
    },
    {
      "id": "K2",
      "areaId": "klinikk",
      "track": "språk",
      "title": "Bokstaver som har falt av",
      "goal": "Øve på n, å, f og r og velge riktig lyd når bare én bokstav mangler.",
      "intro": "Pasientskiltene har mistet bokstaver. Kanskje de ligger under bandasjen?",
      "animation": "Selma trekker fram en bokstav fra bandasjen, og så en liten gummiand.",
      "sticker": "Bokstaver som har falt av",
      "tasks": [
        {"id":"k2-oppgave-01","type":"sound","skill":"lyd","prompt":"Finn bokstaven som lager denne lyden.","params":{"letter":"n","options":["n","m","u"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-k2-oppgave-01","stimulusCueId":"lyd-n"}},
        {"id":"k2-oppgave-02","type":"sound","skill":"lyd","prompt":"Hvilken bokstav lager denne lyden?","params":{"letter":"å","options":["o","å","a"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-k2-oppgave-02","stimulusCueId":"lyd-å"}},
        {"id":"k2-oppgave-03","type":"first","skill":"førstelyd","prompt":"Hør begynnelsen av «ris». Hvilken bokstav passer?","params":{"word":"ris","letter":"r","options":["f","r","n"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-k2-oppgave-03","stimulusCueId":"ord-ris"}},
        {"id":"k2-oppgave-04","type":"gap","skill":"ordbygging","prompt":"Hør ordet på skiltet. Hva mangler først?","params":{"word":"fin","pattern":"_in","letter":"f","options":["f","s","m"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-k2-oppgave-04","stimulusCueId":"ord-fin"}}
      ],
      "requiresCompleted": ["K1"]
    },
    {
      "id": "K3",
      "areaId": "klinikk",
      "track": "språk",
      "title": "Melding fra resepsjonen",
      "goal": "Bygge ord fra lyd og skrive eller kopiere kjente bokstaver med mindre støtte.",
      "intro": "Kan du skrive på det blanke skiltet? Ellers skriver Bongo «banan» på det igjen.",
      "animation": "Selma stempler skiltet med halen. Stempelet blir til en sprettende fisk.",
      "sticker": "Melding fra resepsjonen",
      "tasks": [
        {"id":"k3-oppgave-01","type":"assemble","skill":"ordbygging","prompt":"Hør hele ordet. Sett sammen bokstavene.","params":{"word":"sol","tiles":["l","s","e","o"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-k3-oppgave-01","stimulusCueId":"ord-sol"}},
        {"id":"k3-oppgave-02","type":"copy","skill":"kopiering_bokstav","prompt":"Tegn en liten s ved siden av min.","params":{"target":"s","guide":"visible_model"},"assessment":"completion_only","audio":{"promptCueId":"instruksjon-k3-oppgave-02"}},
        {"id":"k3-oppgave-03","type":"freewrite","skill":"fri_skriving_bokstav","prompt":"Prøv å skrive en liten m selv. Trykk ferdig når du vil.","params":{"target":"m","guide":"optional_model"},"assessment":"completion_only","audio":{"promptCueId":"instruksjon-k3-oppgave-03"}}
      ],
      "requiresCompleted": ["K2"]
    },
    {
      "id": "K4",
      "areaId": "klinikk",
      "track": "tall",
      "title": "Én pute til",
      "goal": "Forstå én mer og én mindre gjennom synlige endringer.",
      "intro": "Mina trenger én pute til. Da kan hun se ut av vinduet.",
      "animation": "Mina blir så høy på putestabelen at hun må dukke for ei papirlampe.",
      "sticker": "Én pute til",
      "tasks": [
        {"id":"k4-oppgave-01","type":"change","skill":"regne_med_ting","prompt":"Det er tre puter. Legg til én. Hvor mange ligger det der nå?","params":{"initial":3,"delta":1,"answer":4,"object":"puter"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-k4-oppgave-01"}},
        {"id":"k4-oppgave-02","type":"change","skill":"regne_med_ting","prompt":"Det er fem tepper. Flytt bort ett. Hvor mange er igjen?","params":{"initial":5,"delta":-1,"answer":4,"object":"tepper"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-k4-oppgave-02"}},
        {"id":"k4-oppgave-03","type":"change","skill":"regne_med_ting","prompt":"Det er ett plaster igjen. Ta det bort. Hvor mange er det nå?","params":{"initial":1,"delta":-1,"answer":0,"object":"plastre"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-k4-oppgave-03"}}
      ],
      "requiresCompleted": ["M5"]
    },
    {
      "id": "K5",
      "areaId": "klinikk",
      "track": "tall",
      "title": "Samlingskassa",
      "goal": "Slå sammen og ta bort små mengder med ting før regnetegn kan vises.",
      "intro": "Jeg la plastrene i to esker, og så glemte jeg å telle alle.",
      "animation": "Eskene får hvert sitt øye. De gjesper samtidig og klapper sammen.",
      "sticker": "Samlingskassa",
      "tasks": [
        {"id":"k5-oppgave-01","type":"change","skill":"regne_med_ting","prompt":"Det ligger to plaster her. Legg til tre. Hvor mange har vi til sammen?","params":{"initial":2,"delta":3,"answer":5,"object":"plastre"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-k5-oppgave-01"}},
        {"id":"k5-oppgave-02","type":"change","skill":"regne_med_ting","prompt":"Det er åtte kopper. Ta bort tre. Hvor mange er igjen?","params":{"initial":8,"delta":-3,"answer":5,"object":"kopper"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-k5-oppgave-02"}},
        {"id":"k5-oppgave-03","type":"change","skill":"regne_med_ting","prompt":"Legg fire klosser til de tre vi har. Hvor mange ble det?","params":{"initial":3,"delta":4,"answer":7,"object":"klosser"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-k5-oppgave-03"}}
      ],
      "requiresCompleted": ["K4"]
    },
    {
      "id": "KF",
      "areaId": "klinikk",
      "track": "finale",
      "title": "Den store hikken",
      "goal": "Bruke en enkel beskjed og endre en synlig mengde.",
      "intro": "Hikk! Kan du lese skiltet og hjelpe meg å rydde putene?",
      "animation": "Selma hikker opp en såpeboble. Alle holder pusten til den sprekker lydløst, så fniser de.",
      "sticker": "Den store hikken",
      "tasks": [
        {"id":"kf-oppgave-01","type":"blend","skill":"ordlesing","prompt":"Se på ordet og velg riktig bilde.","params":{"word":"sol","options":["sil","sol","sel"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-kf-oppgave-01","fullWordCueAfterResponse":"ord-sol"}},
        {"id":"kf-oppgave-02","type":"change","skill":"regne_med_ting","prompt":"Vi har seks puter. Flytt to til Mina. Hvor mange blir igjen her?","params":{"initial":6,"delta":-2,"answer":4,"object":"puter"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-kf-oppgave-02"}},
        {"id":"kf-oppgave-03","type":"copy","skill":"kopiering_tall","prompt":"Skriv 4 på lappen ved hylla.","params":{"target":"4","guide":"visible_model"},"assessment":"completion_only","audio":{"promptCueId":"instruksjon-kf-oppgave-03"}}
      ],
      "showWhenAnyCompleted": ["K1","K2","K3","K4","K5"],
      "trophyRequiresAllCompleted": ["K1","K2","K3","K4","K5"],
      "trophyId": "pokal-klinikk"
    },
    {
      "id": "S1",
      "areaId": "skog",
      "track": "språk",
      "title": "Ord på stien",
      "goal": "Lese nye, korte ord med kjente lyder. Innføre b, y, ø og p i passende kontekst.",
      "intro": "Jeg har gjemt ord under bladene. Ett skilt prøvde å gjemme seg under meg.",
      "animation": "Ulla løfter den ene foten. Et sammenbrettet skilt spretter ut som en fjær.",
      "sticker": "Ord på stien",
      "tasks": [
        {"id":"s1-oppgave-01","type":"blend","skill":"ordlesing","prompt":"Les ordet. Hvilket bilde passer?","params":{"word":"ris","options":["ris","lim","sol"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-s1-oppgave-01","fullWordCueAfterResponse":"ord-ris"}},
        {"id":"s1-oppgave-02","type":"first","skill":"førstelyd","prompt":"Hør første lyden i «bål». Finn bokstaven.","params":{"word":"bål","letter":"b","options":["p","b","m"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-s1-oppgave-02","stimulusCueId":"ord-bål"}},
        {"id":"s1-oppgave-03","type":"first","skill":"førstelyd","prompt":"Hør første lyden i «pil». Finn bokstaven.","params":{"word":"pil","letter":"p","options":["b","p","s"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-s1-oppgave-03","stimulusCueId":"ord-pil"}},
        {"id":"s1-oppgave-04","type":"vis","skill":"bokstavform","prompt":"Finn bokstaven som ser lik ut.","params":{"letter":"ø","options":["o","ø","y"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-s1-oppgave-04"}}
      ],
      "requiresCompleted": ["K3"]
    },
    {
      "id": "S2",
      "areaId": "skog",
      "track": "språk",
      "title": "Lapper med handling",
      "goal": "Lese en svært kort setning og vise mening med en handling.",
      "intro": "På lappen står det hva du kan gjøre. Jeg skal holde nebbet igjen mens du prøver.",
      "animation": "Ulla gjør handlingen med altfor stor innlevelse så fjærene står til alle kanter.",
      "sticker": "Lapper med handling",
      "tasks": [
        {"id":"s2-oppgave-01","type":"sentence","skill":"setningslesing","prompt":"Les lappen. Velg handlingen som passer.","params":{"sentence":"Se en mus.","answer":"look_mus","options":["look_mus","feed_mus","look_sel"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-s2-oppgave-01","sentenceCueAfterResponse":"setning-s2-oppgave-01"}},
        {"id":"s2-oppgave-02","type":"sentence","skill":"setningslesing","prompt":"Les neste lapp. Hva ber den deg gjøre?","params":{"sentence":"Se en sel.","answer":"look_sel","options":["look_mus","feed_sel","look_sel"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-s2-oppgave-02","sentenceCueAfterResponse":"setning-s2-oppgave-02"}},
        {"id":"s2-oppgave-03","type":"sentence","skill":"setningslesing","prompt":"Hvilken handling passer til denne lappen?","params":{"sentence":"Se en sol.","answer":"look_sol","options":["look_rain","look_mus","look_sol"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-s2-oppgave-03","sentenceCueAfterResponse":"setning-s2-oppgave-03"}}
      ],
      "requiresCompleted": ["S1"]
    },
    {
      "id": "S3",
      "areaId": "skog",
      "track": "språk",
      "title": "Mitt skilt i skogen",
      "goal": "Bygge korte ord fra lyd og bruke egen håndskrift i verdenen.",
      "intro": "Kan du gi stien et skilt? Jeg lover å ikke henge det opp ned igjen.",
      "animation": "Ulla henger først skiltet opp ned, oppdager det og snur hele kvisten.",
      "sticker": "Mitt skilt i skogen",
      "tasks": [
        {"id":"s3-oppgave-01","type":"assemble","skill":"ordbygging","prompt":"Sett sammen ordet du hører.","params":{"word":"ris","tiles":["s","l","r","i"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-s3-oppgave-01","stimulusCueId":"ord-ris"}},
        {"id":"s3-oppgave-02","type":"gap","skill":"ordbygging","prompt":"Finn bokstaven som mangler i ordet.","params":{"word":"bål","pattern":"b_l","letter":"å","options":["o","å","a"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-s3-oppgave-02","stimulusCueId":"ord-bål"}},
        {"id":"s3-oppgave-03","type":"create","skill":"skape","prompt":"Lag et skilt med ordet du velger, eller finn på et selv.","params":{"artifact":"skilt","wordSuggestions":["sol","mus","is"]},"assessment":"completion_only","audio":{"promptCueId":"instruksjon-s3-oppgave-03"}}
      ],
      "requiresCompleted": ["S2"]
    },
    {
      "id": "S4",
      "areaId": "skog",
      "track": "tall",
      "title": "Ti og litt til",
      "goal": "Bygge tall 11–20 som en full tier og ekstra enere. Kjenne igjen tallene.",
      "intro": "Ti kongler får plass i kassa mi. Resten får ligge ved siden av.",
      "animation": "Ulla lukker kassa etter den tiende kongla. De løse ruller på rekke ved siden av.",
      "sticker": "Ti og litt til",
      "tasks": [
        {"id":"s4-oppgave-01","type":"group10","skill":"tier_og_enere","prompt":"Bygg elleve med én full tier og løse kongler.","params":{"tens":1,"ones":1,"answer":11,"object":"kongler"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-s4-oppgave-01"}},
        {"id":"s4-oppgave-02","type":"group10","skill":"tier_og_enere","prompt":"Bygg fjorten med en tier og løse kongler.","params":{"tens":1,"ones":4,"answer":14,"object":"kongler"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-s4-oppgave-02"}},
        {"id":"s4-oppgave-03","type":"group10","skill":"tier_og_enere","prompt":"Bygg tjue med fulle tiere.","params":{"tens":2,"ones":0,"answer":20,"object":"kongler"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-s4-oppgave-03"}}
      ],
      "requiresCompleted": ["K5"]
    },
    {
      "id": "S5",
      "areaId": "skog",
      "track": "tall",
      "title": "Skogens tiervenn",
      "goal": "Dele opp 5 og 10, eller finne den delen som mangler, med tydelig plass til hver ting.",
      "intro": "Jeg har plass til ti kongler i reiret. Se hvor mange plasser som er ledige.",
      "animation": "Ulla sitter på konglene som om de var egg. Hun hopper opp med et overrasket «ho!».",
      "sticker": "Skogens tiervenn",
      "tasks": [
        {"id":"s5-oppgave-01","type":"split","skill":"dele_mengde","prompt":"Det ligger to kongler her. Legg ut resten så vi får fem.","params":{"total":5,"initial":2,"answer":3,"object":"kongler"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-s5-oppgave-01"}},
        {"id":"s5-oppgave-02","type":"split","skill":"dele_mengde","prompt":"Det ligger seks kongler i ramma. Legg ut resten så vi får ti.","params":{"total":10,"initial":6,"answer":4,"object":"kongler"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-s5-oppgave-02"}},
        {"id":"s5-oppgave-03","type":"split","skill":"dele_mengde","prompt":"Det ligger sju kongler her. Legg ut resten så vi får ti.","params":{"total":10,"initial":7,"answer":3,"object":"kongler"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-s5-oppgave-03"}}
      ],
      "requiresCompleted": ["S4"]
    },
    {
      "id": "SF",
      "areaId": "skog",
      "track": "finale",
      "title": "Lanterner langs stien",
      "goal": "Omsette en kort lapp til handling og bygge eller dele en mengde.",
      "intro": "Vi skal tenne lys langs stien. Begynn med å se hva som står på lappen.",
      "animation": "Lysene tennes én etter én. Til slutt lyser Ulla ved et uhell opp sin egen bakende.",
      "sticker": "Lanterner langs stien",
      "tasks": [
        {"id":"sf-oppgave-01","type":"sentence","skill":"setningslesing","prompt":"Les lappen og velg handlingen som passer.","params":{"sentence":"Se en mus.","answer":"look_mus","options":["look_sel","look_mus","feed_mus"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-sf-oppgave-01","sentenceCueAfterResponse":"setning-sf-oppgave-01"}},
        {"id":"sf-oppgave-02","type":"group10","skill":"tier_og_enere","prompt":"Bygg tolv lys med en full tier og løse lys.","params":{"tens":1,"ones":2,"answer":12,"object":"lys"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-sf-oppgave-02"}},
        {"id":"sf-oppgave-03","type":"split","skill":"dele_mengde","prompt":"Fire lys er tent. Tenn resten så det blir ti.","params":{"total":10,"initial":4,"answer":6,"object":"lys"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-sf-oppgave-03"}}
      ],
      "showWhenAnyCompleted": ["S1","S2","S3","S4","S5"],
      "trophyRequiresAllCompleted": ["S1","S2","S3","S4","S5"],
      "trophyId": "pokal-skog"
    },
    {
      "id": "P1",
      "areaId": "park",
      "track": "språk",
      "title": "Post til hele parken",
      "goal": "Lese korte setninger og plukke ut hvem eller hva beskjeden handler om.",
      "intro": "Nå skal dyra få post fra deg. Vi må lese hvem hvert brev er til.",
      "animation": "Luther vifter med halen så brevet flyr som et lite papirfly helt fram til rett dyr.",
      "sticker": "Post til hele parken",
      "tasks": [
        {"id":"p1-oppgave-01","type":"sentence","skill":"setningslesing","prompt":"Les beskjeden. Hvilken handling passer?","params":{"sentence":"Gi is til en sel.","answer":"feed_is_sel","options":["feed_is_sel","feed_is_mus","look_sel"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-p1-oppgave-01","sentenceCueAfterResponse":"setning-p1-oppgave-01"}},
        {"id":"p1-oppgave-02","type":"sentence","skill":"setningslesing","prompt":"Les det som står på lappen.","params":{"sentence":"Gi is til en mus.","answer":"feed_is_mus","options":["feed_is_sel","look_mus","feed_is_mus"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-p1-oppgave-02","sentenceCueAfterResponse":"setning-p1-oppgave-02"}},
        {"id":"p1-oppgave-03","type":"sentence","skill":"setningslesing","prompt":"Les en ny lapp med kjente småord.","params":{"sentence":"Se en mus i en bil.","answer":"look_mus_car","options":["look_mus","look_mus_car","look_sel"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-p1-oppgave-03","sentenceCueAfterResponse":"setning-p1-oppgave-03"}}
      ],
      "requiresCompleted": ["S3"]
    },
    {
      "id": "P2",
      "areaId": "park",
      "track": "språk",
      "title": "Alfabetverkstedet",
      "goal": "Utforske hele alfabetet, koble store og små former og møte sjeldne bokstaver i ord med lydstøtte.",
      "intro": "Alle bokstavene får plass i parken. Æ står og vinker helt bakerst.",
      "animation": "Bokstavene stiller seg på rekke. Å finner ringen sin og setter den på som en krone.",
      "sticker": "Alfabetverkstedet",
      "tasks": [
        {"id":"p2-oppgave-01","type":"case","skill":"bokstavform","prompt":"Finn den lille utgaven av Æ.","params":{"model":"Æ","options":["æ","å","ø"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-p2-oppgave-01"}},
        {"id":"p2-oppgave-02","type":"case","skill":"bokstavform","prompt":"Finn den store utgaven av ø.","params":{"model":"ø","options":["Å","Æ","Ø"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-p2-oppgave-02"}},
        {"id":"p2-oppgave-03","type":"trace","skill":"sporing_bokstav","prompt":"Tegn Å på alfabetveggen.","params":{"target":"Å","guide":"wide","pathRef":"tegn-u00c5"},"assessment":"completion_only","audio":{"promptCueId":"instruksjon-p2-oppgave-03"}}
      ],
      "requiresCompleted": ["P1"]
    },
    {
      "id": "P3",
      "areaId": "park",
      "track": "språk",
      "title": "Noellas lille bok",
      "goal": "Sette ord til tegninger og komponere en side med modell, egen skrift eller bokstavbrikker.",
      "intro": "Fortell meg noe om parken din. Jeg kan høre på mens du lager boka.",
      "animation": "Figurene på forsiden spretter fram som en papirbok når siden åpnes.",
      "sticker": "Noellas lille bok",
      "tasks": [
        {"id":"p3-oppgave-01","type":"create","skill":"skape","prompt":"Velg et ord og lag forsiden.","params":{"artifact":"bokforside","wordSuggestions":["mus","sol","sel"]},"assessment":"completion_only","audio":{"promptCueId":"instruksjon-p3-oppgave-01"}},
        {"id":"p3-oppgave-02","type":"create","skill":"skape","prompt":"Lag en side til boka. Tegn, skriv eller legg bokstaver.","params":{"artifact":"bokside","wordSuggestions":["is","bål","bil"]},"assessment":"completion_only","audio":{"promptCueId":"instruksjon-p3-oppgave-02"}},
        {"id":"p3-oppgave-03","type":"freewrite","skill":"fri_skriving_bokstav","prompt":"Prøv å skrive et ord fra boka di.","params":{"target":"mus","guide":"optional_model"},"assessment":"completion_only","audio":{"promptCueId":"instruksjon-p3-oppgave-03"}}
      ],
      "requiresCompleted": ["P2"]
    },
    {
      "id": "P4",
      "areaId": "park",
      "track": "tall",
      "title": "Bygg billettluka",
      "goal": "Lese og ordne tall opp til 20. Skrive et tosifret tall med støtte.",
      "intro": "Vi må sette nummer på billettene, ellers stiller alle dyrene seg først.",
      "animation": "En billettremse ruller av sted rundt Luther, som plutselig ser ut som en mumie.",
      "sticker": "Bygg billettluka",
      "tasks": [
        {"id":"p4-oppgave-01","type":"order","skill":"tallrekkefølge","prompt":"Legg billettene i rekkefølge fra minst til størst.","params":{"answer":[11,12,13],"tiles":[13,11,12]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-p4-oppgave-01"}},
        {"id":"p4-oppgave-02","type":"order","skill":"tallrekkefølge","prompt":"Sett de siste billettene i rekkefølge.","params":{"answer":[18,19,20],"tiles":[20,18,19]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-p4-oppgave-02"}},
        {"id":"p4-oppgave-03","type":"copy","skill":"kopiering_tall","prompt":"Skriv 12 ved siden av billetten.","params":{"target":"12","guide":"visible_model"},"assessment":"completion_only","audio":{"promptCueId":"instruksjon-p4-oppgave-03"}}
      ],
      "requiresCompleted": ["S5"]
    },
    {
      "id": "P5",
      "areaId": "park",
      "track": "tall",
      "title": "Inviter til festen",
      "goal": "Legge sammen og ta bort innenfor oversiktlige mengder. Bruke pluss og minus som valgfri oppsummering.",
      "intro": "Jeg dekket bord til åtte. Så sa fire dyr at de også ville komme.",
      "animation": "Dyrene setter ut stoler. Bongo tar med et fuglebur og prøver å sitte i det.",
      "sticker": "Inviter til festen",
      "tasks": [
        {"id":"p5-oppgave-01","type":"change","skill":"regne_med_ting","prompt":"Åtte dyr har plass. Legg til fire stoler. Hvor mange stoler har vi nå?","params":{"initial":8,"delta":4,"answer":12,"object":"stoler"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-p5-oppgave-01"}},
        {"id":"p5-oppgave-02","type":"change","skill":"regne_med_ting","prompt":"Vi har tolv ballonger. Fire blåser vekk. Hvor mange blir igjen?","params":{"initial":12,"delta":-4,"answer":8,"object":"ballonger"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-p5-oppgave-02"}},
        {"id":"p5-oppgave-03","type":"split","skill":"dele_mengde","prompt":"Vi har fem fat på bordet. Fyll opp så det blir ti.","params":{"total":10,"initial":5,"answer":5,"object":"fat"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-p5-oppgave-03"}}
      ],
      "requiresCompleted": ["P4"]
    },
    {
      "id": "PF",
      "areaId": "park",
      "track": "finale",
      "title": "Noellas store parkfest",
      "goal": "Bruke en beskjed, planlegge en mengde og lage et skilt som blir stående i egen park.",
      "intro": "Alt er klart, bortsett fra skiltet, pynten og at Bongo har gjemt seg i kaka.",
      "animation": "Bongo spretter ut av kaka med en banan som mikrofon. Dyrene danser. Noella velger hvor pokalen skal stå.",
      "sticker": "Noellas store parkfest",
      "tasks": [
        {"id":"pf-oppgave-01","type":"sentence","skill":"setningslesing","prompt":"Les festlappen. Hvem får is?","params":{"sentence":"Gi is til en mus.","answer":"feed_is_mus","options":["feed_is_sel","feed_is_mus","look_mus"]},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-pf-oppgave-01","sentenceCueAfterResponse":"setning-pf-oppgave-01"}},
        {"id":"pf-oppgave-02","type":"split","skill":"dele_mengde","prompt":"Tre lykter lyser. Tenn resten så du får ti.","params":{"total":10,"initial":3,"answer":7,"object":"lykter"},"assessment":"independent_response","audio":{"promptCueId":"instruksjon-pf-oppgave-02"}},
        {"id":"pf-oppgave-03","type":"create","skill":"skape","prompt":"Lag et skilt til parkfesten.","params":{"artifact":"festskilt","wordSuggestions":["is","mus","Noella"]},"assessment":"completion_only","audio":{"promptCueId":"instruksjon-pf-oppgave-03"}}
      ],
      "showWhenAnyCompleted": ["P1","P2","P3","P4","P5"],
      "trophyRequiresAllCompleted": ["P1","P2","P3","P4","P5"],
      "trophyId": "pokal-park"
    }
  ],
  "medals": [
    {"id":"lydlytter","title":"Lydlytteren","eligibleSkills":["lyd"],"scene":"Luther holder medaljen mot øret."},
    {"id":"bokstavfinner","title":"Bokstavfinneren","eligibleSkills":["bokstavform","førstelyd"],"scene":"Mina pakker ut medaljen fra en enorm konvolutt."},
    {"id":"orddetektiv","title":"Orddetektiven","eligibleSkills":["ordlesing"],"scene":"Ulla kikker på medaljen gjennom et forstørrelsesglass."},
    {"id":"ordbygger","title":"Ordbyggeren","eligibleSkills":["ordbygging"],"scene":"Bongo stabler bokstavbrikker og legger medaljen på toppen."},
    {"id":"setningsleser","title":"Lappeleseren","eligibleSkills":["setningslesing"],"scene":"Ulla ruller ut et langt pergament med en bitte liten tegning av seg selv."},
    {"id":"tellemester","title":"Tellemesteren","eligibleSkills":["telle","mengde_fra_tall"],"scene":"Selma balanserer medaljen og to epler på snuten."},
    {"id":"tallfinner","title":"Tallfinneren","eligibleSkills":["tallrekkefølge","tier_og_enere"],"scene":"Mina leverer medaljen med postbilen."},
    {"id":"regnevenn","title":"Regnevennen","eligibleSkills":["regne_med_ting","dele_mengde"],"scene":"Bongo deler en kake i to og får krem på nesa."}
  ],
  "progressRules": {"sessionSuggestedTasks":3,"medalDistinctStimuli":3,"medalDistinctLevels":2,"requiresFirstResponseWithoutAnswerHint":true,"awardEachRewardOnlyOnce":true,"repetitionAffectsUnlocks":false,"trophyRequiresFinaleCompletion":true,"finishWithHelpPermitted":true},
  "supportText": {"tryAgain":"Prøv en gang til.","offerModel":"Vil du at jeg skal vise deg?","moveOn":"Vi kan gjøre denne sammen, eller ta den en annen gang.","guidedFinish":"Det fikk vi til sammen!","independentFinish":"Der satt den!","endOfVisit":"Dyra er her neste gang også."},
  "activityTypes": {"sound":"Spill isolert lyd eller lyd i kontekst. Vis skriftvalg.","first":"Spill ordet. Barnet velger skrifttegnet for første lyd.","vis":"Vis én referansebokstav. Barnet finner samme form.","case":"Vis en bokstav. Barnet finner den motsatte bokstavstørrelsen.","choose":"Vis tekstvalg. Egennavn brukes til trygg gjenkjenning.","trace":"Vis startpunkt og retningspil på en sporbane. Lagre resultat som fullføring.","copy":"Vis modell ved siden av et tomt skrivefelt. Lagre streker og fullføring.","freewrite":"Vis tomt felt og knapp for eksempel ved behov. Lagre streker og fullføring.","blend":"Vis ordet først. Etter klar-signal vises bildene. Les opp ordet først som tilbakemelding eller ved eksplisitt hjelp.","assemble":"Spill ordet. Bruk brikker med én bokstav og én tilgjengelig plass per tegn.","gap":"Spill ordet. Vis én tom plass i ordet og la barnet velge bokstav.","sentence":"Vis lappen. Etter klar-signal vises handlinger uten opplesing av løsningen.","give":"Barnet flytter ting. targets angir mengden i hver skål. I card-modus vises sifferet som bestilling.","count":"Vis en gruppe ting som kan berøres én gang hver. Barnet velger tallet for hele gruppen.","compare":"Vis to grupper og eventuelt valg for like mange. Vurder antallet, uavhengig av areal.","order":"Barnet sorterer alle brikkene fra minst til størst.","change":"Barnet legger til eller tar bort objekter, og angir sluttmengden.","group10":"Barnet lager hele grupper på ti og løse enere. Kontroller begge feltene.","split":"Barnet fyller ledige plasser opp til total og viser antall som manglet.","create":"Barnet lager et produkt av streker, bokstavbrikker eller tegning. Ferdig bekrefter."},
  "alphabet": [
    {"letter":"a","uppercase":"A","example":"ape","introOrder":5,"exampleCueId":"ord-ape","isolatedCueId":"lyd-a","fullWordOnly":false,"variants":["vis","case","trace","copy","sound"]},
    {"letter":"b","uppercase":"B","example":"bil","introOrder":14,"exampleCueId":"ord-bil","isolatedCueId":"lyd-b","fullWordOnly":false,"variants":["vis","case","trace","copy","sound"]},
    {"letter":"c","uppercase":"C","example":"cello","introOrder":25,"exampleCueId":"ord-cello","isolatedCueId":null,"fullWordOnly":true,"variants":["vis","case","trace","copy"]},
    {"letter":"d","uppercase":"D","example":"due","introOrder":18,"exampleCueId":"ord-due","isolatedCueId":"lyd-d","fullWordOnly":false,"variants":["vis","case","trace","copy","sound"]},
    {"letter":"e","uppercase":"E","example":"esel","introOrder":7,"exampleCueId":"ord-esel","isolatedCueId":"lyd-e","fullWordOnly":false,"variants":["vis","case","trace","copy","sound"]},
    {"letter":"f","uppercase":"F","example":"fisk","introOrder":12,"exampleCueId":"ord-fisk","isolatedCueId":"lyd-f","fullWordOnly":false,"variants":["vis","case","trace","copy","sound"]},
    {"letter":"g","uppercase":"G","example":"gås","introOrder":19,"exampleCueId":"ord-gås","isolatedCueId":"lyd-g","fullWordOnly":false,"variants":["vis","case","trace","copy","sound"]},
    {"letter":"h","uppercase":"H","example":"hus","introOrder":20,"exampleCueId":"ord-hus","isolatedCueId":"lyd-h","fullWordOnly":false,"variants":["vis","case","trace","copy","sound"]},
    {"letter":"i","uppercase":"I","example":"is","introOrder":3,"exampleCueId":"ord-is","isolatedCueId":"lyd-i","fullWordOnly":false,"variants":["vis","case","trace","copy","sound"]},
    {"letter":"j","uppercase":"J","example":"jakke","introOrder":21,"exampleCueId":"ord-jakke","isolatedCueId":"lyd-j","fullWordOnly":false,"variants":["vis","case","trace","copy","sound"]},
    {"letter":"k","uppercase":"K","example":"ku","introOrder":22,"exampleCueId":"ord-ku","isolatedCueId":"lyd-k","fullWordOnly":false,"variants":["vis","case","trace","copy","sound"]},
    {"letter":"l","uppercase":"L","example":"lam","introOrder":4,"exampleCueId":"ord-lam","isolatedCueId":"lyd-l","fullWordOnly":false,"variants":["vis","case","trace","copy","sound"]},
    {"letter":"m","uppercase":"M","example":"mus","introOrder":2,"exampleCueId":"ord-mus","isolatedCueId":"lyd-m","fullWordOnly":false,"variants":["vis","case","trace","copy","sound"]},
    {"letter":"n","uppercase":"N","example":"nese","introOrder":10,"exampleCueId":"ord-nese","isolatedCueId":"lyd-n","fullWordOnly":false,"variants":["vis","case","trace","copy","sound"]},
    {"letter":"o","uppercase":"O","example":"sol","introOrder":8,"exampleCueId":"ord-sol","isolatedCueId":"lyd-o","fullWordOnly":false,"variants":["vis","case","trace","copy","sound"]},
    {"letter":"p","uppercase":"P","example":"pil","introOrder":17,"exampleCueId":"ord-pil","isolatedCueId":"lyd-p","fullWordOnly":false,"variants":["vis","case","trace","copy","sound"]},
    {"letter":"q","uppercase":"Q","example":"quiz","introOrder":26,"exampleCueId":"ord-quiz","isolatedCueId":null,"fullWordOnly":true,"variants":["vis","case","trace","copy"]},
    {"letter":"r","uppercase":"R","example":"ris","introOrder":13,"exampleCueId":"ord-ris","isolatedCueId":"lyd-r","fullWordOnly":false,"variants":["vis","case","trace","copy","sound"]},
    {"letter":"s","uppercase":"S","example":"sel","introOrder":1,"exampleCueId":"ord-sel","isolatedCueId":"lyd-s","fullWordOnly":false,"variants":["vis","case","trace","copy","sound"]},
    {"letter":"t","uppercase":"T","example":"tak","introOrder":9,"exampleCueId":"ord-tak","isolatedCueId":"lyd-t","fullWordOnly":false,"variants":["vis","case","trace","copy","sound"]},
    {"letter":"u","uppercase":"U","example":"ull","introOrder":6,"exampleCueId":"ord-ull","isolatedCueId":"lyd-u","fullWordOnly":false,"variants":["vis","case","trace","copy","sound"]},
    {"letter":"v","uppercase":"V","example":"vase","introOrder":23,"exampleCueId":"ord-vase","isolatedCueId":"lyd-v","fullWordOnly":false,"variants":["vis","case","trace","copy","sound"]},
    {"letter":"w","uppercase":"W","example":"watt","introOrder":27,"exampleCueId":"ord-watt","isolatedCueId":null,"fullWordOnly":true,"variants":["vis","case","trace","copy"]},
    {"letter":"x","uppercase":"X","example":"xylofon","introOrder":28,"exampleCueId":"ord-xylofon","isolatedCueId":null,"fullWordOnly":true,"variants":["vis","case","trace","copy"]},
    {"letter":"y","uppercase":"Y","example":"yoghurt","introOrder":15,"exampleCueId":"ord-yoghurt","isolatedCueId":"lyd-y","fullWordOnly":false,"variants":["vis","case","trace","copy","sound"]},
    {"letter":"z","uppercase":"Z","example":"zoo","introOrder":29,"exampleCueId":"ord-zoo","isolatedCueId":null,"fullWordOnly":true,"variants":["vis","case","trace","copy"]},
    {"letter":"æ","uppercase":"Æ","example":"ærfugl","introOrder":24,"exampleCueId":"ord-ærfugl","isolatedCueId":"lyd-æ","fullWordOnly":false,"variants":["vis","case","trace","copy","sound"]},
    {"letter":"ø","uppercase":"Ø","example":"øye","introOrder":16,"exampleCueId":"ord-øye","isolatedCueId":"lyd-ø","fullWordOnly":false,"variants":["vis","case","trace","copy","sound"]},
    {"letter":"å","uppercase":"Å","example":"ål","introOrder":11,"exampleCueId":"ord-ål","isolatedCueId":"lyd-å","fullWordOnly":false,"variants":["vis","case","trace","copy","sound"]}
  ],
  "vocabularyGroups": {"to_bokstaver":["is","si","se","le"],"tre_med_kjente_lyder":["mus","lam","sel","sol","sil","lim","sal","mel"],"tre_med_flere_lyder":["ris","nål","lås","mat","mur","bål","bil","pil","lys","syl","mål"],"ekstra_med_støtte":["ål","løv","bær","måne","banan","fin"]},
  "wordPictures": {"is":"iskrem","mus":"mus","lam":"lam","sel":"sel","sol":"sol","sil":"kjøkkensil","lim":"limflaske","ris":"skål med ris","bål":"bål","bil":"bil","pil":"pil","ål":"ål","nål":"synål","lås":"hengelås","måne":"måne","sal":"ridesal","mål":"fotballmål","mel":"melpose","lys":"tent lys","syl":"syl","banan":"banan","mat":"matfat","mur":"mur","løv":"blad","bær":"bær","le":"noen ler","si":"noen sier noe","se":"noen som ser","fin":"noen som pyntet seg"},
  "actionScenes": {"look_mus":"Figuren tar opp kikkerten og ser på en mus.","feed_mus":"Figuren gir mat til en mus.","look_sel":"Figuren ser på en sel.","feed_sel":"Figuren gir mat til en sel.","look_sol":"Figuren ser på sola.","look_rain":"Figuren ser på regnet.","feed_is_sel":"Figuren gir en iskrem til selen.","feed_is_mus":"Figuren gir en iskrem til musa.","look_mus_car":"Figuren ser en mus som sitter i en bil."},
  "handwriting": {"digitTargets":[0,1,2,3,4,5,6,7,8,9],"guides":{"wide":1,"narrow":2,"visible_model":3,"optional_model":4}},
  "replay": {"numericBanks":[{"areaId":"hage","range":[1,5],"types":["count","give"]},{"areaId":"hus","range":[0,10],"types":["count","give","order"]},{"areaId":"mat","range":[1,10],"types":["count","give","compare"]},{"areaId":"klinikk","range":[0,10],"types":["change","count"]},{"areaId":"skog","range":[10,20],"types":["group10","order"]},{"areaId":"park","range":[0,20],"types":["order","change","group10","split"]}],"letterSelection":"Velg blant bokstavene åpnet i spill eller utforsket i alfabetverkstedet.","wordSelection":"Lesebanken bruker aktuelle lydgrupper som barnet har møtt. Ha en egen variant som ikke er vist i samme økt.","variation":"Bytt svarrekkefølge og plassering, og varier ord eller antall. Samme antall i nytt oppsett teller som samme stimulus."}
}
```
