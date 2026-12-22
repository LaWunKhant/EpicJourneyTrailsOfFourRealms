# EPIC JOURNEY — Art prompts (Gemini)

The game already knows where to put the pictures. Make them with Gemini, then save them
with the exact file name below — the game uses them automatically (no code changes).

> Prototype art is AI-assisted. Before selling the game, replace or repaint it.
> Always ask for **no text, no letters, no logos, no watermark**, and crop out Gemini's ✦ mark.

## Shared style (paste at the start of every prompt)

```
Epic semi-realistic fantasy painting, anime-influenced, in the style of high-end MOBA
splash art (Dota 2 / League of Legends quality): painterly brushwork, dramatic cinematic
lighting, rich saturated colours, strong rim light, atmospheric depth, glowing magic,
highly detailed. No text, no letters, no logos, no watermark, no UI.
```

---

## 1. The round world: one painting per realm → `public/assets/realms/<realm>.jpg`

The board is a round world made of realm slices crashing together (see docs/GAME_DESIGN.md
§ "Round world"). Each slice shows a painting of its realm. Make **one square painting per
realm** (1:1, at least 1200 x 1200). The game cuts it into the slice shape, so keep the
important things **near the middle** and let the edges be plain ground, water or sky-glow.

Files: `aztec.jpg`, `egypt.jpg`, `atlantis.jpg`, `rome.jpg` (later: `dynasty.jpg`, `shogun.jpg`, …).
Until a file exists, the slice shows that realm's quarter of the old map.

Prompt pattern (one realm at a time, in the same Gemini chat so the style matches):

```
[shared style]
Square 1:1 bird's-eye view, looking straight down from high above at a fantasy anime
landscape — like a beautiful hand-painted game world (Genshin Impact / Makoto Shinkai light,
Zuma-like ancient mystical glow). Main landmark in the centre, rich detail, glowing magic
accents, warm dramatic light, soft atmospheric haze. The ground at the edges is cracked and
crumbling as if this world is breaking apart and being pulled into another world.
No path, no text, no letters, no UI. REALM: <REALM>
```

| File | REALM |
|------|-------|
| `aztec.jpg` | Dense emerald jungle seen from above: a great stepped jade pyramid with a glowing sun altar, carved stone serpent heads, waterfalls and rivers, mist between giant trees, golden fireflies |
| `egypt.jpg` | Golden desert seen from above: three pyramids and the Sphinx, obelisks, a turquoise Nile oasis with palm trees, glowing hieroglyph circles in the sand, sunset light |
| `atlantis.jpg` | Sunken city seen from above through clear turquoise water: a white marble dome temple, broken columns, coral gardens, glowing blue crystal spires, light rays and bubbles |
| `rome.jpg` | Roman empire seen from above at sunset: the Colosseum, marble temples, aqueducts, cypress trees, red roofs, legion banners, torches glowing |

Optional later: `core.jpg` — *"Top-down view of a swirling cosmic vortex of blue and gold
light inside an ancient golden compass ring, square, centred."*

> Older idea (one big flat map): `art/world-map-layout-guide.png` + a 1600 x 1000 map.
> Not used by the round board.

---

## 2. Card art (28 pictures) → `public/assets/cards/<file>.jpg`

Format: **4:3 landscape** (e.g. 800 x 600). The subject in the centre, dark-ish edges.
Prompt pattern:

```
[shared style]
Card illustration, 4:3, centred subject, dark vignette edges: <SUBJECT>
```

| File name | Subject |
|-----------|---------|
| `kings-decree.jpg` | A golden Roman laurel crown floating above a marble throne, sunbeams, red banners, an imperial scroll with a wax seal |
| `gamblers-fate.jpg` | A glowing golden die spinning in the air over desert sand, the Eye of Ra in the clouds, sparks of fate |
| `tide-of-rebirth.jpg` | A hero rising from a turquoise whirlpool, surrounded by light and bubbles, Poseidon's trident glowing above |
| `sun-blink.jpg` | A figure dissolving into golden sunlight and reappearing next to a shining diamond, Aztec sun stone behind |
| `obsidian-dagger.jpg` | A black obsidian Aztec dagger with a jade handle, glowing green runes, on carved stone |
| `hunters-bow.jpg` | An ornate hunter's bow drawn with a glowing arrow, jungle canopy, motion streaks |
| `legion-spear.jpg` | A Roman legion spear and red shield, sparks, battle dust, the Colosseum in the background |
| `war-hammer.jpg` | A huge bronze war hammer smashing the ground, cracks of orange light, flying rocks |
| `bronze-armour.jpg` | Ornate bronze chest armour on a stand, warm torchlight, engraved patterns |
| `mirror-shield.jpg` | A round silver mirror shield reflecting a blast of magic back, shards of light |
| `healing-herbs.jpg` | Glowing green healing herbs in a carved stone bowl, soft particles, jungle light |
| `elixir-of-life.jpg` | A crystal vial of shining turquoise elixir, swirling liquid light, ancient table |
| `shield-of-faith.jpg` | A translucent golden dome of holy light blocking incoming arrows |
| `swift-wind.jpg` | A hero dashing forward wrapped in swirling white wind, leaves and sand flying |
| `war-chariot.jpg` | A golden war chariot pulled by two horses at full speed, dust clouds, sunset |
| `fortune-coin.jpg` | An ancient gold coin flipping in the air, one side a sun, the other a moon, sparks |
| `trap-breaker.jpg` | A bronze tool prying open a spiked stone trap, sparks, broken chains |
| `shadow-swap.jpg` | Two silhouettes swapping places through a purple shadow portal |
| `ancient-insight.jpg` | An old glowing scroll unrolling, golden symbols floating up, candlelight |
| `spike-pit.jpg` | A hidden pit full of sharp stakes under broken branches, ominous light |
| `cursed-arrow.jpg` | A black arrow trailing purple curse smoke, flying out of darkness |
| `hunters-net.jpg` | A heavy rope net dropping from the trees, catching a startled shadowy figure |
| `rockslide.jpg` | Boulders crashing down a cliff path, dust and debris |
| `collapsing-floor.jpg` | Temple floor tiles crumbling into a dark abyss, falling stones |
| `sandstorm.jpg` | A gigantic sandstorm swallowing pyramids, lightning inside the dust wall |
| `tsunami.jpg` | A colossal turquoise wave crashing over sunken Atlantis columns |
| `volcano.jpg` | A jungle volcano erupting, lava rivers, Aztec temple silhouettes, ash sky |
| `colosseum-collapse.jpg` | The Colosseum walls cracking and collapsing, dust, falling arches, red sky |

Make them in **one Gemini chat** and start with: *"Keep the same art style for all images
in this chat."* — the cards will look like one set.

---

## 3. Heroes → `public/assets/<hero>.jpg` (square, 1:1)

Julius still uses placeholder art. Prompt:

```
[shared style]
Square character portrait, chest-up, of Julius "The Senator": a sharp, calculating Roman
senator-general in his 40s, short dark hair, white toga with a purple border over gold-trimmed
armour, a laurel wreath, holding an abacus-like golden counting device, confident half-smile.
Marble columns and a red sunset behind him.
```

To make the other three heroes match, re-make them in the same chat:
- **Shai, The Fate Walker** — young Egyptian traveller, silver hair, lapis and gold collar, a glowing golden die in his hand, desert and pyramids behind.
- **Thera, The Wave Bender** — Atlantean navigator with long sea-green hair, coral crown, trident, water swirling around her, underwater temple behind.
- **Xochitl, The Blood Priest** — Aztec priestess, flower crown, jade jewellery, red ritual markings, an obsidian blade, jungle temple and a red sun behind.

(Keep the costumes modest enough for all ages — it widens your audience.)

---

## 4. Card back (optional) → the game already uses the emblem
```
[shared style]
Ornate card back design, portrait 63:88, symmetrical, a golden compass emblem divided into
four quarters (green jungle, gold desert, blue sea, red empire) in the centre, dark leather
background with gold filigree borders.
```
