# Wormstr

Turn-based artillery between bugs (worm, ant, snail, beetle, frog) in three.js, with online games over Nostr.

It is a single static `index.html`: three.js and nostr-tools load from a CDN.

*[Leer en español](README.md)*

## Language

The game comes in English and Spanish. It picks the browser language, and the ES/EN switch in the menu changes it (the choice is remembered). You can force it with `?lang=en` or `?lang=es`, which is handy for sharing links.

## Deploy

Any static host works. With Vercel:

```bash
npx vercel --prod
```

or push it to a repo and connect it from the Vercel dashboard. To try it locally:

```bash
npx serve .
```

> Online mode does not work inside Claude: the viewer blocks WebSockets to other domains. It needs to be published on its own domain.

## Modes

- **Same device:** two players pass the device around.
- **Against the computer:** under "Player 2 is", pick *Easy CPU* or *Hard CPU*. The AI simulates hundreds of shots (bazooka, grenade, shotgun) with the turn's wind and picks the best one; the easy one adds some error.
- **Online · Nostr:** one player creates the game and shares the link (`?g=<id>`), or the other picks it from "Open games". The first one to join plays.

Identity: if there is a NIP-07 extension (Alby, nos2x…) it is used, and the name and picture are read from kind 0. Otherwise a guest key is generated and kept in `localStorage`.

## Weapons

Q (or the weapon button) opens the menu; 1-9 pick directly. Limited weapons show `×N`.

| Weapon | How it works |
|---|---|
| Bazooka | Charge with Space, affected by wind, explodes on contact. |
| Grenade | Charge it; it bounces and explodes after 3 s. |
| Shotgun | Direct shot, two shots per turn. |
| Cluster acorn | Like the grenade, but splits into 5 fragments. |
| Dynamite | Dropped at your feet; 4 s and a big blast. |
| Slap | Melee hit that sends bugs flying. |
| Air strike | Pick a spot (arrow keys or tap the map) and 5 bombs fall. Not available in the Cave. |
| Teleport | Pick a free spot and appear there. |
| Twig | Places a wooden beam where you aim. |

Each bug also has a **special weapon**: Tunnel (worm), Swarm of ants that walk to the enemy (ant), rolling Shell (snail), Charge (beetle) and Tongue that pulls the opponent toward you (frog).

From turn 3, **crates** may parachute in: health (+30) or ammo for a weapon. From turn 21 there is **sudden death** and the water rises every turn.

## Maps

Garden, Anthill (tunnels), Mountain, Cave (with a ceiling), Archipelago, Junkyard (cans and planks) or random. In local mode you can also upload an image: transparent areas (or light areas, if it has no transparency) are air and the rest is ground.

## Performance

- If the browser draws in software (no graphics card), the game detects it, shows a warning in the menu and starts at a lower resolution. `?soft=1` forces it.
- Resolution adjusts itself to the frame rate.
- The terrain is split into 500×500 tiles: an explosion only re-uploads the piece it touched to the GPU.
- Particles are a single `Points` object, and each bug, projectile or decoration is a single mesh.
- `?debug=1` exposes `wdbg()` in the console with the game state.

## Protocol

Every event carries JSON `content` and the tag `["g", <gameId>]`.

| Kind | `t` | Who | What it carries |
|---|---|---|---|
| 7171 + tag `t=wormstr-open` | `open` | host | `v` (protocol version, currently 2), name, bug, bugs per team, map |
| 7171 + tag `t=wormstr-open` | `close` | host | removes the game from the lobby |
| 7171 | `join` | guest | name, bug |
| 7171 | `start` | host | `cfg`: seed, map, players with pubkey, who goes first |
| 7171 | `shot` | player on turn | turn number, `k` (shot number within the turn), weapon, power, chosen point (`tx`,`ty`), snapshot |
| 7171 | `end` | player on turn | turn number, final snapshot (`u` bugs, `c` crates, `a` ammo) |
| 7171 | `quit` | either | forfeit |
| 27171 (ephemeral) | `mv` | player on turn | live position, aim, weapon and chosen point, 4 times per second |

**How it stays in sync:**
- Terrain, decorations, starting positions, names, wind and crates come from an RNG seeded with the `start` seed. Both clients generate the same thing. The RNG is not used during the simulation, only at the start of each turn.
- Physics runs at a fixed step (1/120 s). Given the same shot and the same starting state, the simulation gives the same result on both sides.
- The player on turn is the authority. When their turn ends they publish `end` with everyone's health and position, and the other side corrects itself before the next turn. That way, if a browser rounds differently, the error does not build up.
- Only events from the game's two pubkeys are accepted. nostr-tools verifies the signatures.
- If the opponent sends nothing 30 s after their time runs out (or never sends the `end`), they forfeit.
- The lobby only shows games with the same protocol version.
- Each player sees the interface and bug names in their own language; nothing language-dependent is sent over the network.

## To do

- Have both sides contribute to the seed (commit-reveal) so the host cannot choose the map.
- Reconnection: rebuild the game from the event history.
- Sats wagers with zaps or NWC, and a public leaderboard.
- More than two teams.
- Image maps in online mode (the mask would need to be sent compressed).
