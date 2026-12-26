# Audio Asset Licenses (`sounds/`)

## 1. Gameplay effects, map ambience and soundboard effects

The effects in `sounds/sfx/`, `sounds/ambience/` and `sounds/soundboard/` were created for this game using OpenAI Sound, original synthesis and custom editing. They are distributed under the repository's [MIT license](../LICENSE).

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
