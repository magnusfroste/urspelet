# Urspelet

Det kungliga spelet från Ur är 4 500 år gammalt. Kasta fyra tärningar, kör dina pjäser runt brädet, landa på rosetterna och slå ut Kotten. Lär dig steg för steg. Svenska, för åk 1–9, fungerar offline.

![Urspelet](https://www.skolappar.org/images/a84b9c6b8b5494ace8603700a66dddb8.png)

**Spela:** https://urspelet.skolappar.org · **På Skolappar:** [skolappar.org/app/urspelet](https://www.skolappar.org/app/urspelet) · öppen källkod (MIT)

## Läroplanen

Urspelet är gjord efter svensk läroplan (Lgr22) men är ännu inte kopplad till ett visst centralt innehåll på Skolappar.

## Om Skolappar

Urspelet är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lgr22), är gratis att använda och är öppen källkod. Urspelet körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Regler (så som appen spelar dem)

Irving Finkels rekonstruktion. Banan per spelare: start → 4 rutor på egen rad → 8 i den gemensamma mittraden →
2 tillbaka på egen rad → mål (exakt kast). Fyra tärningar med tre hörn: antalet vita spetsar, 0–4 (0 = stå över).
Man får inte landa på egen pjäs. Landar man på motståndaren i mittraden får den börja om. Rosetterna (två i
varje hörnblock och en i mitten, där de sitter på brädena från Ur – banrutorna 4, 8 och 13) ger ett kast till;
mittrosetten är säker. Går inget drag går turen över. Först med alla pjäser i mål vinner.

Kotten: Snäll = slumpvis tillåtet drag. Klurig = mest framsteg, slå ut, rosett. Mästare = dessutom risken att
bli utslagen, räknad med sannolikheten 1-4-6-4-1 av 16 för motståndarens kast.

## Testkrok

```js
__ur.start(lage, niva, pjaser)   // lage 'lar' | 'kotten' | 'tva', niva 0–2, pjaser 7 | 3
__ur.state()                     // pos (0 = start, 1–14 bana, 15 = mål), tur, kast, fas, lagliga drag, slut, vinnare
__ur.kasta(n)                    // kasta (n = 0–4 tvingar resultatet; utelämna för slump)
__ur.valj(fran)                  // flytta pjäsen som står på banruta fran (0 = en från start)
__ur.snabb(true)                 // utan animation
__ur.motor                       // nytt, drag, gor, kottensVal, kastSlump, pass
```

## Filerna

- `index.html` — enda sidan (startskärm, spelskärm, kortet "Var kommer spelet ifrån?", slutkortet).
- `app.js` — motor, Kotten, brädet (SVG), övningen "Lär dig" och testkroken.
- `info.js` — seriens fakta för just det här spelet (karta, tidslinje, "Visste du?", ordet, släktträdet).
- `ram.js`, `bas.css` — seriens gemensamma ram (*Världens spel*), samma filer i alla spelen.
- `kotten.js`, `kotten/hej-utan.svg`, `sma-ljud.js`, `Dockerfile`, `deploy/nginx.conf` — som i de andra apparna.
- `larare.html` — lärarsidan: regler, vad eleverna tränar, Lgr22, historien med källor, AI.
- `sw.js`, `manifest.webmanifest`, `icon-180.png`, `icon-512.png`, `delningsbild.png` — offline, hemskärm och delning.

Inga beroenden, inget byggsteg, inga anrop utanför appen när den körs. Inga röstfiler: små ljud kommer från
`sma-ljud.js` (`__sma('plock' | 'plats' | 'stjarna' | 'knapp')`), ingen talsyntes.

## AI

Texten, reglerna och koden skrevs med AI när spelet byggdes och ligger färdiga i appen. Kotten är vanlig
programkod i webbläsaren, inte en AI-tjänst. Inget skickas till någon AI när barnet spelar, inget barns data
lämnar enheten och barnet kan därför aldrig få ett oväntat svar.

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).
