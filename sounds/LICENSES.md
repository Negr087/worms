# Audio Asset Licenses (`sounds/`)

## 1. Gameplay & Combat SFX (`sounds/sfx/`)

All sound effects in `sounds/sfx/` are derived from **CC0 1.0 Universal (Public Domain)** audio packs, trimmed, normalized, and converted to mono MP3 with `ffmpeg`. No attribution is legally required, but all original packs and authors are documented here.

| Game SFX File(s) | Source File(s) | Pack / Author | License |
|---|---|---|---|
| `boom.mp3`, `boom2.mp3` | `bang_06.ogg`, `bang_09.ogg` + `cannon_02.ogg` | Snabisch (*25 CC0 bang / firework SFX*, OpenGameArt) | CC0 1.0 Universal |
| `quake.mp3` | `lowFrequency_explosion_000.ogg` | Kenney — *Sci-Fi Sounds* (kenney.nl) | CC0 1.0 Universal |
| `jet.mp3`, `fuse.mp3` | `thrusterFire_000.ogg` | Kenney — *Sci-Fi Sounds* (kenney.nl) | CC0 1.0 Universal |
| `tele.mp3` | `forceField_000.ogg` | Kenney — *Sci-Fi Sounds* (kenney.nl) | CC0 1.0 Universal |
| `zap.mp3` | `laserLarge_000.ogg` | Kenney — *Sci-Fi Sounds* (kenney.nl) | CC0 1.0 Universal |
| `splash.mp3`, `plop.mp3` | Generated water entry / splash foley | ElevenLabs Sound Effects (`sound-generation`) | ElevenLabs ToS |
| `glass.mp3` | `impactGlass_heavy_000.ogg` | Kenney — *Impact Sounds* (kenney.nl) | CC0 1.0 Universal |
| `hit.mp3` | `impactPunch_heavy_000.ogg` | Kenney — *Impact Sounds* (kenney.nl) | CC0 1.0 Universal |
| `dig.mp3` | `impactMining_000.ogg` | Kenney — *Impact Sounds* (kenney.nl) | CC0 1.0 Universal |
| `thud.mp3`, `tok.mp3` | `impactWood_heavy_000.ogg`, `impactWood_medium_000.ogg` | Kenney — *Impact Sounds* (kenney.nl) | CC0 1.0 Universal |
| `land.mp3`, `step.mp3` | `impactSoft_heavy_000.ogg`, `footstep_grass_000.ogg` | Kenney — *Impact Sounds* (kenney.nl) | CC0 1.0 Universal |
| `click.mp3`, `tick.mp3`, `pop.mp3`, `turn.mp3` | `click_005.ogg`, `tick_001.ogg`, `select_005.ogg`, `maximize_005.ogg` | Kenney — *Interface Sounds* (kenney.nl) | CC0 1.0 Universal |
| `shotgun.mp3` | `Black Powder.wav` | LarkPay (*Gunshots*, OpenGameArt) | CC0 1.0 Universal |
| `shoot.mp3` | `cannon_05.ogg` | Snabisch (*25 CC0 bang / firework SFX*, OpenGameArt) | CC0 1.0 Universal |
| `mg.mp3` | `22 Magnum.wav` | LarkPay (*Gunshots*, OpenGameArt) | CC0 1.0 Universal |
| `rope.mp3`, `throw.mp3`, `flip.mp3` | `Bow.wav`, `swish_2.wav`, `swish_3.wav` | OpenGameArt — *Battle Sound Effects* | CC0 1.0 Universal |
| `jump.mp3`, `chute.mp3`, `pick.mp3`, `clink.mp3` | `swing.wav`, `cloth-heavy.wav`, `coin.wav`, `metal-small2.wav` | Artisticdude — *RPG Sound Pack* (OpenGameArt) | CC0 1.0 Universal |
| `siren.mp3`, `win.mp3`, `lose.mp3`, `cheer.mp3` | `Alarm.wav`, `Upper01.wav`, `Downer01.wav`, `Rise02.wav` | OpenGameArt — *Level Up / Power Up SFX* | CC0 1.0 Universal |
| `start.mp3` | `jingles_PIZZI07.ogg` | Kenney — *Music Jingles* (kenney.nl) | CC0 1.0 Universal |
| `beep.mp3` | Original electronic mine beep (1950 Hz + harmonic) | Generated with `ffmpeg` | CC0 1.0 Universal |

---

## 2. Background Music (`sounds/music/`)

| File | Original Title | Maps / Usage | Source & License |
|---|---|---|---|
| `chill.mp3` | *Cartoon artillery game loop* | Menu, `huerta`, `islas` | Generated with [Suno](https://suno.com) (AI instrumental; normalized to -16 LUFS, 96 kbps stereo MP3). Note: Suno Terms of Service apply (Pro/Premier plan grants commercial ownership; Free plan is non-commercial with attribution to Suno). |
| `christmas.mp3` | *Snowball Sleigh Bells* | `navidad` | Generated with [Suno](https://suno.com) (AI instrumental; normalized to -16 LUFS, 96 kbps stereo MP3). Same Suno Terms of Service apply. |
| `battle.mp3` | *Tactical Cartoon Battle* | `puerto`, `nieve` | Generated with [Suno](https://suno.com) (AI instrumental; normalized to -16 LUFS, 96 kbps stereo MP3). Same Suno Terms of Service apply. |
| `rock.mp3` | *Arcade artillery* | `basural`, `desierto`, `volcan` | Generated with [Suno](https://suno.com) (AI instrumental; normalized to -16 LUFS, 96 kbps stereo MP3). Same Suno Terms of Service apply. |
| `chiptune.mp3` | *Pixel Tactics* | `bitcoin`, `nostr`, `cocina` | Generated with [Suno](https://suno.com) (AI instrumental; normalized to -16 LUFS, 96 kbps stereo MP3). Same Suno Terms of Service apply. |
| `dark.mp3` | *Volcanic Circuit* | `cueva`, `luna`, and Sudden Death | Generated with [Suno](https://suno.com) (AI instrumental; normalized to -16 LUFS, 96 kbps stereo MP3). Same Suno Terms of Service apply. |

---

## 3. Bug Voices (`sounds/voice/`)

- 69 Worms-style character exclamations, taunts & signature weapon lines (`ouch1–5`, `big1–5`, `fall1–2`, `yay1–3`, `bye1–3`, `hup1–2`, `hey1–5`, `uff1–2`, `miss1–6`, `fire1–5`, `burn1–3`, `heal1–3`, `hurry1–3`, `loot1–3`, `mine1–3`, `w_air1–2`, `w_dyn1–2`, `w_ban1–2`, `w_kami1–2`, `w_mol1–2`, `w_ice1–2`, `w_tele1`, `w_badger1`, `w_slap1`, `w_skip1`): generated with [ElevenLabs](https://elevenlabs.io) (`eleven_v3`, custom generated voice `worm`), trimmed and normalized with `ffmpeg`.
- **License note:** ElevenLabs Terms of Service apply (paid plans grant commercial rights to generated audio; free tier requires attribution to ElevenLabs).

## 4. Soundboard Phrases (`sounds/*.mp3`)

- Existing Bitcoin voice phrases (`21m.mp3`, `dip.mp3`, `few.mp3`, `fixes.mp3`, `hodl.mp3`, `keys.mp3`, `lambo.mp3`, `moon.mp3`, `ngu.mp3`, `poor.mp3`, `rekt.mp3`, `stack.mp3`, `tick.mp3`, `wagmi.mp3`): voiced with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) — **Apache 2.0 License** (upstream).
