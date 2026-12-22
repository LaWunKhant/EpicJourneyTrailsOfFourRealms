# Game audio — drop files here

The game plays whatever is in this folder. Missing files are skipped, so add them one by one.
Use **MP3**. Keep the exact file names below. To add a brand-new sound, add its name in
`src/game/audio.js` (MUSIC or SFX list).

## Music (loops)
| File | When it plays | Your song |
|------|---------------|-----------|
| `music-title.mp3` | start screen | Crown of Realms |
| `music-board.mp3` | general background (also used when a realm song is missing) | Untitled (Aztec) |
| `music-aztec.mp3` | current hero is in the Aztec Realm | Untitled (Aztec) |
| `music-egypt.mp3` | … in the Egypt Realm | Desert Shanty Theme |
| `music-atlantis.mp3` | … in the Atlantis Realm | (new goddess theme) |
| `music-rome.mp3` | … in the Rome Realm | Legion of Destiny |
| `music-finallap.mp3` | someone is on the final lap with the diamond | (to make) |
| `music-victory.mp3` | win screen (plays once) | (to make) |

Turn "Realm music" off in the 🔊 panel to hear only `music-board.mp3` during the game.

## Sound effects (short, 0.2–3 s)
| File | When |
|------|------|
| `sfx-click.mp3` | any button |
| `sfx-turn.mp3` | next player's turn |
| `sfx-dice.mp3` | dice roll |
| `sfx-step.mp3` | token moves one tile |
| `sfx-gate.mp3` | token reaches a realm gate |
| `sfx-card-draw.mp3` | a card is drawn |
| `sfx-card-play.mp3` | (reserved) a card is played |
| `sfx-trap-hide.mp3` | a trap is hidden on a tile |
| `sfx-trap.mp3` | a trap is triggered |
| `sfx-hit.mp3` | a hero loses a heart |
| `sfx-heal.mp3` | a hero heals |
| `sfx-block.mp3` | an attack is blocked or reflected |
| `sfx-dagger.mp3`, `sfx-bow.mp3`, `sfx-spear.mp3`, `sfx-hammer.mp3` | weapon attacks |
| `sfx-sandstorm.mp3`, `sfx-tsunami.mp3`, `sfx-volcano.mp3`, `sfx-collapse.mp3` | disasters |
| `sfx-diamond.mp3` | the diamond appears |
| `sfx-diamond-pickup.mp3` | someone takes the diamond |
| `sfx-duel.mp3` | a duel starts |
| `sfx-fall.mp3` | a hero falls |
| `sfx-win.mp3` | someone wins |

Tips: make music quieter than effects; trim silence at the start of effects (Audacity, free).
Use only music/sounds you have the rights to (Suno paid plan, CC0 sound packs).
