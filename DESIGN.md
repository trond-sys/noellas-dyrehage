# Design: Noella og den tullete dyrehagen

Moderne nordisk billedbok: flate former med mørkebrun kontur, varm kremgrunn, grønt og blått som bærende farger, rustrødt som aksent. Figurene har tydelig silhuett og tørre, halvlukkede øyne.

## Farger

| Token | Verdi | Bruk |
|---|---|---|
| `--paper` | `#FBE5BB` | Bakgrunn (samme krem som i de malte bakgrunnene) |
| `--cream` | `#FFF6E2` | Kort, knapper, felt |
| `--ink` | `#3A2A1E` | Kontur og tekst |
| `--green` | `#4F8A4B` | «Ferdig», Bokstaver-sporet |
| `--green-light` | `#A9CB8B` | Skrivefelt, steiner for språk |
| `--blue` / `--blue-light` | `#3F6E9E` / `#A9CCE3` | Modellbokstaver, Tall-sporet |
| `--rust` | `#B5532F` | Ikoner, tak, titteldel |
| `--coral` | `#E8735A` | Barnets strek, startprikk |
| `--gold` | `#F2C53D` | Pokaler, hint og valgt element |

## Skrift

- **Baloo 2** (700/800) til titler og knapper.
- **Andika** til voksentekst.
- Bokstaver barnet skal lese og skrive, tegnes med appens egne skrivebaner (`src/writing/glyphs.ts`), så det er samme form overalt. I har tverrstreker, l har hale og 1 har flagg.

## Former

- Runde knapper (60–80 px) med 3 px kontur. Hjem øverst til venstre, høyttaler øverst til høyre, hjelp nederst til venstre.
- Pilleknapper på minst 76 px for hovedhandlinger.
- Myk skygge med forskyvning, ingen harde blokkskygger.
- Bevegelse: én tydelig reaksjon per hendelse. Med redusert bevegelse står alt stille.
- Ingenting klippes fra 375 til 1920 px. Over 1600 px skaleres hele appen opp.

## Illustrasjoner

Malte bilder (billedbokstil) bærer utseendet: kart, figurer og bakgrunner. Koden tegner bare det som må være levende eller skarpt: knapper, bokstaver, tall, brikker, ting som telles og flyttes. Bestillingen står i `illustrasjoner/BESTILLING.md`.

## Figurer

Luther (trefarget corgi med ett hengende øre, grønt skjerf og altfor stor nøkkel), musa Mina, apen Bongo, selen Selma, ugla Ulla og slangen.
