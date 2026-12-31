<p align="center"><img src="icons/logo-256.png" alt="Wormstr" width="160"></p>

# Wormstr

Turn-based artillery between 15 bugs (worm, ant, snail, beetle, ostrich, ladybug, bee, fly, mosquito, grasshopper, mantis, spider, scorpion, caterpillar and butterfly) in three.js, with online games over Nostr.

**Play:** https://wormstr.vercel.app · **Android:** [Zapstore](https://zapstore.dev/apps/app.wormstr) or the APK from [GitHub releases](https://github.com/Negr087/worms/releases)

It is a single static `index.html`: three.js and nostr-tools load from a CDN.

*[Leer en español](README.es.md)*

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

## Android app

The `app/` folder wraps the same `index.html` into an Android app with [Capacitor](https://capacitorjs.com). There is no second copy of the game: `scripts/build-www.mjs` copies `index.html`, swaps the CDNs (three.js, nostr-tools, Google Fonts) for local copies and adds `assets/app.js`, which only runs inside the app:
- Android's back button closes whatever is open, pauses during a game and sends the app to the background from the menu.
- The NIP-07 button is hidden (there are no extensions on Android); log in with a remote signer (Amber, Primal…) or as a guest.
- External links (njump, `nostrconnect://`) open outside the app.
- **Update notice:** on start (and when coming back after a while) it asks `wss://relay.zapstore.dev` for `app.wormstr` releases (kind 30063) signed by the developer's npub. If one is newer than the installed versionCode, the menu shows "A new version is out!". Never during a game. "Update" downloads the APK right there (URL and SHA-256 come from the release's file event, kind 3063, also signed by the developer), checks the hash and that it is signed with the same key as the installed app, and opens the Android installer, the same prompt Zapstore shows. The first time, Android asks to allow Wormstr to install apps; after granting it the install continues by itself. If anything fails, it offers to open Zapstore.

Inside the app the "newer version" notice says to update the app instead of reloading. App and web players can play together as long as they share the protocol version.

**Building** needs JDK 21, Node 24 and the Android SDK (platform 37, build-tools 37). Then, inside `app/`:

```bash
npm install
npm run apk:debug   # test APK (debug key)
npm run apk         # signed release APK in app/dist/wormstr-<version>.apk
```

The version comes from `app/package.json` (`1.2.3` → versionCode `10203`) and is shown at the bottom of the menu (`Wormstr v1.2.3` in `index.html`; the build fails if they differ). The signing key is never in the repo: Gradle reads `~/Android/wormstr-firma/keystore.properties` (or the path in `WORMSTR_KEYSTORE_PROPS`) and refuses to build a release without it. Losing that key means no more updates for the same app. `npm run icons` regenerates the icon and splash from `logo.png`.

**Publishing:** attach the APK to a GitHub release and publish it on [Zapstore](https://zapstore.dev) with `zsp`, which reads `zapstore.yaml`. It is listed at https://zapstore.dev/apps/app.wormstr.

## Modes

- **Same device:** 2 to 4 teams of 2 to 6 bugs pass the device around. Each team can be a person or the computer.
- **Campaigns:** missions against the computer, in order (see below).
- **Names:** player 1 starts with no name ("Me" if left empty). In each team, "Bug names" lets you name every bug (empty = random). They are saved in the browser and travel online in `open`/`join`. Team names are saved too.
- **Bitcoin mode 📈📉:** uses the live Bitcoin price (checked every minute on mempool.space, or Coinbase if that fails). If it drops 0.3% or more since the last event there is a disaster: an **earthquake** (three shakes that throw every bug around and crumble the ground in a few spots) or a **meteor shower**. If it rises 0.3% or more, every team still alive gets a **parachuting reinforcement** with 60 health (at most 2 per team). A banner shows how much the price moved, the screen flashes red or green and *Buy the dip!* or *To the moon!* plays. There is at most one event every 4 turns, and the live price shows at the top, under the wind. It is on by default; turn it off when setting up the game (online, the host picks). With no price connection nothing happens.
- **Health:** each bug starts with 100, 150 or 200 (picked when setting up the game, online too).
- **Turn and sudden death:** each turn lasts 30, 45, 60 or 90 s, and sudden death starts at turn 10, 20 or 30, or never. Both are picked when setting up the game, online too. Once you start charging a shot the clock stops, so a shot started with little time left always goes out.
- **Against the computer:** under "Player 2 is" (or in each extra team), pick *Easy CPU* or *Hard CPU*. The AI simulates hundreds of shots (bazooka, grenade, shotgun) with the turn's wind and picks the best one (also cluster, orange, banana and molotov when it has them); the easy one adds some error. Before shooting it walks and jumps to a nearby crate (the health one when it is low), and when it has no good shot it moves closer to its foe.
  - **Allied CPUs:** with two or more CPUs you can make them allies. They do not attack each other (they show 🤝 on the scoreboard) and win together.
  - **Aggro:** if you hit a CPU, it remembers and goes after you on its turn ("going after… 😠"). The grudge fades over the turns.
- **Online · Nostr:** one player creates the game for **2, 3 or 4 players** and shares the link (`?g=<id>`), or the others pick it from "Open games" (it shows how many have joined, e.g. 2/3). The game starts when it fills up. While you wait you can play on the same device (for example against the computer): that game stays local, and when the online game fills up it closes the local one and starts the online one. With more than two, anyone who surrenders, leaves or stops answering is out at the end of that turn and the rest keep playing. When it ends, **Rematch** offers everyone another game (private, with a new map); if several offer at once, the one with the lowest pubkey hosts.
- **Spectators:** "Live now" lists games being played. "Watch" downloads the history from the relays, re-simulates it and keeps following live.
- **Leaderboard:** when an online game ends, the loser publishes the signed result. The leaderboard (in the Online tab) only counts those, so nobody can claim wins the other side did not sign. Leaving counts as a loss. Tap a player to see their badges.
- **Badges 🏅:** 20 badges (medallions with a bug and its own scene, and a bronze, silver, gold or legend ring depending on how hard they are) derived from those same signed results, so anyone can recompute them: first win, 10 games, 10 and 50 wins, 3 and 5 win streaks, beating 5 different players, payback, winning without losing a bug, winning with a single bug left, winning in 8 turns or fewer, finishing with the banana bomb, winning on 5 maps, on the Bitcoin map, on the Nostr map, and winning a tournament. There are also 4 zap badges: zapping a player during a game, getting zapped during a game, zapping 5 different players and getting zapped by 5 different people. Only verifiable zaps of 21 sats or more count: the zap request is signed by the zapper and carries the game, the recipient played that game (they are in its signed result), and the receipt (kind 9735) is signed by the recipient's Lightning service. They are in the Online tab with progress bars, and you get an alert when you unlock a new one. Wins by surrender or leaving don't count for the gameplay ones (flawless, last one standing, lightning, banana), and more than 3 wins against the same player in one day don't count for any.
  - **On Nostr (NIP-58):** an official bot ([bot/](bot/)) runs on GitHub Actions every 15 minutes, computes the badges with the same rules as the game and awards them (kind 8) to accounts that have a Nostr profile. Awarded ones show "✓ on Nostr", and the "Show on my Nostr profile" button adds them to your profile badges list (kind 30008) without touching the ones you already had. The bot key lives only in the repo secret `BADGE_NSEC`. The images come from [tools/badges/](tools/badges/) (`node tools/badges/render.js`) and live in [badges/](badges/).
- **Clans 🛡️:** in the Online tab, "Clans" lets you create a clan with a name and a logo (scaled down to 64×64) or ask to join one; the captain accepts, rejects or removes members (up to 30). Each player is in a single clan. The logo shows next to the name in the leaderboard, in open games and on the health bar during the game, and the leaderboard has a clan view that adds up its members' wins and losses (games between clanmates do not count). You need to be signed in with your Nostr identity. Everything is published as kind 30078 events: the captain signs the clan (`d=wormstr-clan:<id>`, name and logo in the content, a `p` tag per accepted member and `b` for rejected requests) and each player signs which clan they belong to (`d=wormstr-myclan`, an `a` tag with the clan's address). Someone only counts as a member when both are there.
- **Tournaments 🏆:** in the Online tab, "Tournaments". Anyone with a Nostr identity can set up a **single-elimination** tournament of 4 or 8 players, optionally with a best-of-3 final and a prize in sats; it uses the online game settings chosen above. Others sign up and the organizer starts it: the bracket is drawn (if spots are missing, empty ones are byes). Each player sees "Play your match": both tap it and a private game between them is set up (the one with the lower key creates it and announces it on the match channel; the other joins automatically). The result signed by the loser moves the bracket forward, which updates live. If someone does not show up or the result never arrives, the organizer can award the match. When it ends the champion is shown, and if there is a prize the organizer can zap it from there. Events: the tournament is the organizer's kind 30078 (`d=wormstr-tour:<id>`: name, size, settings, prize, state, bracket order and corrections), each sign-up is the player's kind 30078 (`d=wormstr-tj:<id>`, an `a` tag with the tournament), and each match `result` carries `tr` (tournament, round, match) and the `t=wormstr-tres` tag.

**White flag:** 🏳️ (with a confirmation) surrenders. In local mode the team on turn surrenders, if a person plays it; online you surrender at any time and it counts as a loss on the leaderboard.

During a game, the 😀 button sends emotes and quick phrases (online, the opponent gets them in their own language) and ♪ turns the music on or off. In online games, 💬 (or the T key) opens the **chat**, shared by players and spectators. Players with a Nostr profile show their **avatar and name** (kind 0) in the scoreboard, open games, "Live now" and the chat.

Identity (the choice is remembered on reload):
- **NIP-07 extension** (Alby, nos2x…): the name and picture are read from kind 0.
- **NIP-46 remote signer**, meant for phones: the "Remote signer" button shows a `nostrconnect://` QR to scan with Amber, Primal, nsec.app or another signer, plus an "Open signer app" button when the signer is on the same phone. You can also paste a `bunker://…` or a NIP-05 `name@domain`. The signer is used only once: it signs a proof (kind 27172, `p` tag with a local session key) saying that key plays on behalf of your npub. Game events are signed by the session key, so the phone does not ask you to approve every shot. The opponent verifies the proof and sees your npub with ✓ in the lobby.
- **Guest:** otherwise a key is generated and kept in `localStorage`. "Log out" goes back to guest.
- **Account (no Nostr knowledge needed):** with "✨ Create account" a guest picks a name and a bug as their picture, and that same key becomes their Nostr account: their profile is published (kind 0, with the picture `https://…/sprites/game/<bug>.png`) and they can use everything (leaderboard with their name, clans, tournaments, zaps and posting). "🔑 Save account" shows the secret key (nsec) to copy it, download it as a file (on the web) or see it as a QR; the button stays highlighted until they tap "I saved it", and they are reminded after an online game and the first time they do something in clans or tournaments. "Already have an account?" recovers it on another device by pasting the nsec. Editing the name or picture keeps the rest of the profile. Logging out without having saved it asks for confirmation, because the key is deleted.

**Post on Nostr:** once you create a game you can post the invitation (with the link), and at the end the result. You can edit the text before posting. It is a public note (kind 1, tag `t=wormstr`) signed with your real identity (extension, remote signer or an account created in the game; not offered to guests). It goes to your write relays (kind 10002) and the game relays. Every other player in the game is mentioned (`nostr:npub…` + `p` tag, with their real npub if they joined with a remote signer) so they get the notification. Under the text, the mention box shows the people you follow (your kind 3 list) from the first letter, and also finds other people by name (NIP-50 search relays and profiles already loaded), `npub`/`nprofile` or NIP-05 `name@domain`; clicking one inserts `nostr:npub…` where the cursor is. The `p` tags come from the final text, so deleting a mention also removes its tag.

**Zaps:** during an online game, ⚡ sends sats to any other player, with an optional message. The amount is 21, 100, 500 or 1000 sats, or any other you type (up to 1,000,000). The **leaderboard** also shows ⚡ next to players whose profile has a Lightning address, so you can zap them outside a game (that zap is not announced in any game). Players and spectators can zap. It needs a real Nostr identity (extension or remote signer) and a wallet connected with **NWC** (NIP-47): the "⚙️ Wallet" button next to your identity opens the settings, where you paste your `nostr+walletconnect://…` URI. It is checked with `get_balance` and saved only in this browser (`localStorage`, per identity, unencrypted: it is best to create the connection in your wallet with a small budget). Requests to the wallet are encrypted with NIP-44 if the wallet announces it in its info event (kind 13194, `encryption` tag with `nip44_v2`), and with NIP-04 otherwise. The scripts the web loads from CDNs (three.js and nostr-tools) carry `integrity` (SRI), so the browser refuses to run them if the file changes; the remote signer module (NIP-46) is served from the site itself (`vendor/nip46.mjs`, generated by `npm run www` in `app/`). The zap is a normal NIP-57 zap: the zap request (kind 9734, with the game's `g` tag) is signed with your identity, the invoice is requested from the recipient's Lightning address (`lud16`/`lud06` in their kind 0) and paid with `pay_invoice`. Everyone in the game sees it in the chat, with a lightning bolt striking the recipient's bug.

### Campaigns

Third tab of the menu. There are 11 campaigns of 5 missions, each harder than the last: **Training** (Garden), **Treasure island** (Pirate port), **Underground** (Cave and Volcano), **Bitcoin and Nostr**, **Scrapyard** (Junkyard and Desert), **Deep freeze** (Mountain and Christmas), **Moon mission** (Moon and Archipelago), **Kitchen chaos** (Kitchen), **Operation Rescue** (Archipelago, Pirate port and Cave), **One weapon** (a single weapon per mission, with unlimited ammo) and **The siege** (waves, 20 s turns and an emperor with an army). From the fifth on the computer always plays on hard, with more bugs and more health; Kitchen chaos ends with two bosses at once. Each mission always uses the same map (theme + fixed seed) and is played with Player 1's bug and name from "Same device". Missions unlock in order, and each campaign once the previous one is done.

| Type | Goal |
|---|---|
| Flag 🚩 | Get a bug to the flag before you run out of turns. Only some weapons (rope, jetpack, parachute). |
| Targets 🎯 | Break every practice dummy (40 health, they never play) before you run out of turns. |
| Crates 📦 | Collect N crates; if few are left on the map, more fall. |
| Survive ⏳ | Last N of your turns without running out of bugs. |
| Battle ⚔️ | Defeat every computer bug (sometimes with less health or on hard). |
| Boss 👑 | A huge bug with lots of health (350 to 800), sometimes with helpers or a second boss. |
| Rescue 🆘 | Touch the trapped bugs with yours (they never play and the computer doesn't shoot them) before you run out of turns. If one dies, you lose. |
| Escort 👑 | Defeat the computer without losing your first bug, the king. |
| Hunt 🎯 | Take out the computer's wanted bug (bigger, with more health) before you run out of turns. |
| Waves 🪂 | Last N of your turns; enemy reinforcements parachute in every few turns, and if you wipe them all out another batch drops. |

Some missions add an **allied** computer team that plays on your side 🤝, and the last boss also gets reinforcements.

The skip rope is always available to pass the turn, and missions that limit your weapons always include the ninja rope, the jetpack (3) and the parachute, so you can reach any spot. **Stars:** one for winning, one for finishing within the turn goal and one for not losing any bug. Each campaign gives a medal: 🥉 finished, 🥈 2 stars in every mission and 🥇 3 stars. Progress stays on the device; "☁️ Save progress to Nostr" publishes it to your relays (kind 30078, `d=wormstr-camp`, with each mission's stars in `content`), and logging in with Nostr elsewhere merges it keeping the best. Medals are in-game only: they are not NIP-58 badges, because a game against the computer cannot be verified.

**Accidental reload or close:** the game in progress is saved (3 hours). When you come back, "Back to the game" shows up: the game downloads the game history from the relays and re-simulates every shot to rebuild the terrain. If you were waiting for an opponent, the same game is published again.

## Weapons

Q (or the weapon button) opens the menu. Every weapon shows its key: 1-9 and 0 pick directly, and the rest use letters (Z, X, C, V…) with the menu open. Limited weapons show `×N`. After firing you can keep walking or jumping until your shot explodes.

**Controls:** ← → or A D walk · ↑ ↓ or W S aim · Space fire (hold to charge) · Enter jump · Enter twice quickly: backflip (higher and almost vertical; Backspace also works) · Q weapons · R / Shift+R rotate the twig · Tab switch bug · Escape pause. **With a mouse:** moving aims (or moves the marker of point weapons), click fires and holding charges, right-drag moves the camera and the wheel zooms. On phones there are on-screen buttons; tapping "Jump" twice does a backflip.

**Getting away:** after your last shot you have 3 seconds (the clock shows 🏃) to walk or jump away, even if the shot already exploded; with fuse weapons such as dynamite you can also move until it goes off. If you dropped something while hanging from the ninja rope you keep control of the rope (climb, lower, swing) and let go with Fire or Jump; when the time runs out you let go automatically. A bug sent flying that hits another one knocks it along; that one can hit a third, but the same two bugs do not hit each other again until they separate.

**Switching bugs:** on your turn, before firing, Tab (or the ⇄ button) moves control to another bug on your team. Each team gets **2 switches** per game. Cycling to choose which bug is free; the switch is spent once the chosen bug does something (walks, jumps, uses the rope or the jetpack, or fires). Switching again after that spends another one, so you can't rearrange the whole team in one turn. The next turn continues from the bug you picked. If the bug whose turn it is dies before you do anything (say it finishes falling into the water), the next bug on your team plays and you don't lose the turn. When a team has no bugs left, a 💀 shows next to its bar.

**Falls:** if the bug on turn gets hurt by a fall, it loses the turn.

**Aim:** weapons you charge (bazooka, grenade, acorn, orange, spots) show the full trajectory up to where the shot would land, for the current charge (or the last one, if you are not charging). It ignores wind and bounces, so it is an approximation. Wind only pushes the bazooka.

**Off the map:** when a bug is blown off the map, an arrow on the edge of the screen points to it and shows how far it is, in meters or kilometers (10 px = 1 m).

**Obstacles:** every map has mines and oil barrels placed at random (4 mines and 3 barrels, or 6 and 4 on large maps). A mine arms when a bug comes close and goes off 1.6 s later (radius 40, up to 30 damage). A barrel explodes when an explosion reaches it and sets the ground on fire. An explosion near a mine or barrel sets it off right away, so they can chain. The hard CPU doesn't step on mines: it jumps over them or stops before them; the easy one doesn't notice them.

**Weapons panel on phones:** if it doesn't fit on the screen you can scroll it with your finger; on short screens (phone in landscape) the buttons are smaller and there are 5 columns.

| Weapon | How it works |
|---|---|
| Bazooka | Charge with Space, affected by wind, explodes on contact. |
| Grenade | Charge it; it bounces and explodes after 3 s. |
| Shotgun | Direct shot, two shots per turn. Each shot is 5 pellets in a fan: up close they all hit, far away they spread. They hit anywhere on the bug's body and push only a little; between the two shots you can walk or jump. |
| Machine gun | One per game (more from crates). A burst of 12 bullets in a row, straight and unaffected by gravity, spreading a little. Each bullet does little damage and barely pushes. |
| Cluster acorn | Like the grenade, but splits into 5 fragments. |
| Dynamite | Dropped at your feet; 4 s and a big blast. |
| Slap | Melee hit that sends bugs flying. For 0.1 s the two bugs don't collide, so the attacker doesn't fly off too. |
| Air strike | Pick a spot (arrow keys or tap the map) and 5 bombs fall. Not available on maps with a ceiling. |
| Mine drop | One per game (more from crates). Pick a spot and a plane flies over dropping 5 mines. They bounce, and where they come to rest they become regular mines: if they end up near a bug they arm. Not available on maps with a roof. |
| Teleport | Pick a free spot and appear there. |
| Twig | Places a wooden beam where you aim. R (or ⟳) rotates it 15° before placing it; Shift+R turns it the other way. |
| Molotov | Charged and thrown; it breaks on impact (radius 20, up to 12 damage) and spills flames that fall, stay on the ground for about 5 s and take 4 health every half second from any bug standing on them (yours too). Each burn makes the bug hop away from the fire, so near an edge you can knock it into the water. You get 1 per game and it also comes in crates. |
| Orange | Only from crates. It is charged and thrown like the grenade, bounces, and after 3 s blows up harder than a grenade (radius 64, up to 70 damage). It also throws 4 segments that explode on impact. |
| Banana bomb | Only from crates, stronger than the orange. It is charged and thrown, bounces, and after 3 s explodes (radius 76, up to 85 damage) releasing 5 little bananas that explode on contact (radius 42, up to 38 each). |
| Jetpack | Only from crates. Fire turns it on: ↑ or holding Fire (on the phone, ▲ or Fire) thrusts up, ← → sideways. Fuel (5 s) is only used while thrusting and is shown on the weapon button; when it runs out you fall, and a hard landing hurts and ends the turn. It does not use up your turn: you can fly, land and then shoot. |
| Ninja rope | Fire shoots it and it hooks on; ← → swing (push the way you're going to build momentum), ↑ ↓ shorten or lengthen it. It works like a pendulum: shortening it makes you spin faster, so by pumping and shortening as you pass the bottom you can go over the anchor and do full loops. Letting go keeps the speed you had. Fire again lets go, and in the air you can shoot it again. A green ring shows where it would hook. It does not use up your turn: once down you can pick another weapon. **While hanging** you can pick a grenade, dynamite or any other droppable weapon and Fire drops it with the swing's speed; you keep hanging. |
| Flying honey badger | One per game (more from crates). Launched like the bazooka, but flies on its own for 7 s: ← → steer it and Fire again blows it up in the air (radius 62, up to 60 damage). If it runs out of fuel it falls and explodes on impact. |
| Bouncing cow | Crates only. It hops on its own the way you face (it clears walls up to about 100 high and bounces off taller ones); ← → change its direction and Fire again makes it explode (radius 72, up to 66 damage). Otherwise it goes off by itself after 9 s. |
| Giant donkey | Crates only (not on maps without a sky). Pick the spot with the crosshair and a huge donkey falls from the sky; every time it touches ground or a bug it explodes and keeps sinking: 7 blasts (radius 56, up to 34 damage each; the last one bigger) that dig a deep shaft. |
| Homing missile | One per game (more from crates). Pick the point with the crosshair and Fire launches it upwards; after 0.35 s it turns towards the point on its own and flies straight, unaffected by gravity or wind (radius 50, up to 52 damage). |
| Parachute | Two per game. Fire in the air opens it at once; on the ground it arms it and it opens by itself when you start falling fast, so you can jump from high up without getting hurt. It does not use up your turn. |
| Freeze | One per game. Use the crosshair to pick one of your bugs (it starts on the one playing); it stays in a block of ice until your next turn: it takes no damage and is not knocked back (a melee hit takes 1 health). Ends the turn. |
| Kamikaze | One per game (more from crates). The bug flies straight where it is aiming and explodes when it hits the ground or another bug, or after 1.4 s (radius 80, up to 75 damage). The kamikaze dies in the explosion. |
| Skip (jump rope) | Unlimited. The bug skips rope for 3 seconds and the turn passes to the next player. |

Each bug also has a **special weapon**:

| Bug | Special |
|---|---|
| Worm | Tunnel: digs where you aim. |
| Ant | Swarm: 5 ants that walk to the enemy. |
| Snail | Shell that rolls and explodes. |
| Beetle | Charge: rushes forward and flings them. |
| Ostrich | Zap: a lightning bolt strikes where you pick. |
| Ladybug | Spots: like the acorn, but splits into 7. |
| Bee | Stinger: a long, strong direct shot. |
| Fly | Flies: 3 fast flies that walk and explode. |
| Mosquito | Bite: a hit that gives you back the health it takes. |
| Grasshopper | Kick: sends them flying very far. |
| Mantis | Scythe: the strongest melee hit. |
| Spider | Web: pulls the opponent toward you. |
| Scorpion | Pincers: steps forward and hits. |
| Caterpillar | Cocoon: a heavy bomb that does not bounce. |
| Butterfly | Flight: appear where you pick. |

The characters are transparent PNG sprites: the originals are in `sprites/` and the 40% versions the game uses are in `sprites/game/`. Each bug has an outline in its team color. On the Christmas map, and on every map from December 1 to January 6, the bugs wear a Santa hat on top of their helmet.

**Deaths on camera:** when a bug dies the camera stays with it. If it falls in the water you see it splash about and sink; if it runs out of health it shakes for a second before it blows up. Then the camera goes back to the shooter, who celebrates if they killed someone on the other team.

When an explosion or a hit sends a bug flying hard, it **slides** along the ground after landing until it stops (further downhill, less uphill) and may end up in the water.

From turn 3, **crates** may parachute in: health (+30, white with a cross), ammo for a weapon (wooden; the orange and the jetpack only come this way and drop more often) or tools (blue: +15 s of turn time or double damage on the next shot). If an explosion hits a wooden or blue crate, the crate blows up too. They only drop where there is ground, never straight into the water. From turn 21 (or whatever was set up) there is **sudden death** and the water rises at the end of every round, once all teams have played: the camera goes down to show it rising little by little and a big "The water is rising!" warning appears (or the lava, the soup or the void, depending on the map).

## Sound

All audio is generated with Web Audio, except the soundboard phrases (see below). Every game starts with a drum roll and a fanfare. Each map has its own music theme (bass, chords, melody and drums) that speeds up in sudden death, and its own ambience: wind that follows the turn's wind, birds, seagulls and waves, echoing drips in the cave or flies in the junkyard. Bugs have voices ("ouch!", "yay!", "bye!"), each species with its own pitch, and there are sounds for steps, rope, crates, fuses and the countdown in the last 5 seconds. Bugs also say "hey!" when their turn starts and "oof" when they drop to 30 health or less, and the winners cheer. A siren marks the start of sudden death, the water bubbles as it rises, a gust blows when the wind changes a lot, and menu buttons click. The menu has its own theme, and in the last 10 seconds of a turn the music speeds up and adds cymbals.

**Notifications:** in ⚙️ you can turn on alerts for when your online game starts or someone sets up a new game while you are in the lobby. They only fire while Wormstr is open in the background (there is no push server).

**Volume:** ⚙️ (next to the language, and in the pause menu) has Music and Effects sliders (0 = mute) and a switch to stop hearing other players' soundboard. Saved on the device.

**Soundboard:** from the emotes button (😀 → "Soundboard"). Everyone in the game hears it, with a label over your bug; one sound every 2.5 s. Laugh, applause, air horn, crickets, ba-dum-tss, sad trombone and "ooooh" are synthesized; the Bitcoin phrases (To the moon!, Buy the dip!, Stack sats!, HODL!, Number go up!, Few understand, Tick tock next block, Have fun staying poor!, Not your keys…, 21 million, Wen lambo?, Bitcoin fixes this, WAGMI, Rekt!) are short MP3s in `sounds/` (about 100 KB in total), voiced with [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0). "Upload sound" adds your own: up to 6, the first 2.5 s of any audio, saved on the device as mono 11025 Hz μ-law (~37 KB in base64), and sent along with the event when you play it.

## Maps

Every map is a theme plus a seed. The theme sets the ground, the objects, the background and the water; the seed sets the terrain, so the same theme looks different every time.

**Themes:** Garden (trees, ruins, a shooting stand, a log pile, ponds), Desert (many tunnels, cactus, ruins), Mountain (pines, cabin, frozen ponds), Cave (always with a ceiling; crystals and mine props), Archipelago, Junkyard (car wrecks, tires, drums, steel beams), Volcano (broken black basalt with glowing cracks, and the water is lava), Moon (low gravity, no wind, a lunar rover, and the void below), Pirate Cove (sandy beaches, lighthouse, stranded ship, cannon, a beached rowboat), Kitchen (cake ground with frosting, a giant coffee cup, mug, cupcakes, cheese, cutlery stuck in the cake, and soup instead of water), Christmas (decorated trees, presents, gingerbread house, candy canes, snowman, a sleigh, with Jingle Bells as its music), Bitcoin (₿ coins, gold bars, mining rigs, rocket, chained blocks, gold veins in the rock and a distant citadel), Nostr (relay towers, ostriches, lightning bolts, floating notes, all purple) or random. Each theme has three moods (for example day, dusk and night) that the seed picks.

**Shapes:** island, twin islands, valley, peaks, floating islands, archipelago, continent, cavern, arch, cliff, pillars and stacked floors. The seed picks one, or you choose it in the menu. The seed is shown there too: type it to play the same map again.

**Size:** Normal (2000×1000) or Large (3000×1300, more room for 3-4 teams or many bugs). It is chosen when setting up the game, online too. Image maps are always Normal.

**My maps:** an image map can be saved with a name ("Save to My maps" in the map editor) and shows up as one more map in the list. It is always kept on the device; when logged in with Nostr it is also published to your relays as a NIP-78 event (kind 30078, `d=wormstr-map:<id>`, tag `t=wormstr-map`, the mask in `content`), so it appears on any phone or browser where you log in with the same identity. Deleting it publishes the same event with empty content. Up to 20 maps.

Everything is drawn with code, with no image files: the ground is painted once per map by a shader (with a simpler canvas version as a fallback), objects and backgrounds are drawn on canvas, and the water is an animated shader that follows the wind. Above the buttons there is a **preview** of the chosen map: it is exactly the terrain you will get (the game uses that same seed), and 🎲 makes another one. You can also upload an image, in local and online mode. A preview opens where you pick what is ground (dark, light or non-transparent areas) and move a slider to set the cut-off; brown is ground and light blue is air. "Adjust" lets you change it again later.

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
| 7171 + tag `t=wormstr-open` | `open` | host | `v` (protocol version, currently 22), name, bug, bugs per team, health (`hp`), map, size (`sz`: 0 normal, 1 large), turn seconds (`tt`), sudden death turn (`sd`, 0 = never), players (`np`), joined so far (`k`, `pl`) |
| 7171 + tag `t=wormstr-open` | `close` | host | removes the game from the lobby |
| 7171 | `join` | guest | name, bug, `names` (their bug names), optional `proof` (also sent in `open`) |
| 7171 | `start` | host | `cfg`: seed, map, players with pubkey, who goes first, `btc` (Bitcoin mode, 1 or 0); with an image map, `img` (the mask at half size, as air/ground runs in base64) |
| 7171 | `shot` | player on turn | turn number, `k` (shot number within the turn), weapon, power, chosen point (`tx`,`ty`), snapshot. `ro` is the twig's rotation; `rp` (anchor, length, speed) restores the rope when dropping something from it |
| 27171 (ephemeral) | `gm` | player on turn | badger in flight: shot number, position and heading, ~12 per second |
| 7171 | `gx` | player on turn | where the badger exploded. The owner simulates the flight; the others show it and blow it up at that point, so steering does not have to be deterministic |
| 7171 | `end` | player on turn | turn number, final snapshot (`u` bugs, `c` crates, `a` ammo, `i` bug in play, `x` next bug per team, `s` bug switches left). With Bitcoin mode it may carry `ev`: the event that happens when the next turn starts (`k` = `quake`, `meteor` or `para`; price `p`, change `c` and seed `s` for the random part). The player ending the turn decides it with the price they see |
| 7171 | `quit` | either | forfeit (`n` = turn; with more than two players, that player is out at the end of turn `n`) |
| 27171 (ephemeral) | `roster` / `full` | host, before starting | who has joined so far / the game is already full |
| 7171 | `leave` | guest, before starting | leaves the waiting room |
| 7171 | `surr` | player | surrenders (white flag; `n` = turn when there are more than two players); the one who surrenders publishes the loss |
| 27171 (ephemeral) | `bye` | player, at the end | went back to the lobby: no rematch |
| 7171 | `back` | the one who resumed | turn number; the other side gives back time if it was their turn |
| 7171 | `rematch` | any player, at the end | id of the new game; the others join with `join` |
| 7171 + tag `t=wormstr-open` | `live` / `done` | host | the game is being played (players, map; repeated every 2 min) / it ended |
| 7171 + tag `t=wormstr-result` | `result` | the loser | winner and loser (pubkey, name, `proof`), turns, bugs per team (`per`), winner's bugs alive (`wb`), map, winner's last weapon (`lw`), `q=1` if it ended by surrender or leaving |
| 27171 (ephemeral) | `emo` | player | index of an emote or quick phrase |
| 27171 (ephemeral) | `sb` | player | soundboard: `s` = index of a built-in sound, or your own sound as `c` (id), `n` (name) and `d` (μ-law audio in base64) |
| 27171 (ephemeral) | `chat` | player or spectator | text (up to 140), name and optional `proof` |
| 27171 (ephemeral) | `zap` | player or spectator | a zap was paid: recipient (`to`), sats (`a`), message (`m`), name. Only a notice; the receipt is the NIP-57 one |
| 27171 (ephemeral) | `mv` | player on turn | live position, aim, weapon and chosen point, 4 times per second (also while escaping after firing; ~8 per second in the air or on the rope). `u` is the bug in play. On the rope it carries the anchor point (`rx`,`ry`), and `fl` marks a backflip. `c` = charging a shot: the others freeze the clock too (at most 4 s) |

**How it stays in sync:**
- Terrain, decorations, starting positions, names, wind and crates come from an RNG seeded with the `start` seed. Both clients generate the same thing. The RNG is not used during the simulation, only at the start of each turn.
- Physics runs at a fixed step (1/120 s). Given the same shot and the same starting state, the simulation gives the same result on both sides.
- The player on turn is the authority. When their turn ends they publish `end` with everyone's health and position, and the other side corrects itself before the next turn. That way, if a browser rounds differently, the error does not build up.
- The shooter applies to its own state the same rounded snapshot it publishes, so both sides simulate from exactly the same numbers.
- Only events from the game's player pubkeys are accepted, and shots, moves and turn ends only count if they come from the player on turn. nostr-tools verifies the signatures.
- With a remote signer, the game pubkey is the session key; `proof` is the event signed by the npub that authorizes it. Older clients ignore it and see the session key.
- If the opponent sends nothing 60 s after their time runs out (or never sends the `end`), they forfeit. That is enough time to reload and resume.
- The lobby only shows games with the same protocol version. The host re-publishes `open` every 60 s while waiting, and the lobby hides games not renewed in 2.5 min. An `open` newer than a `close` reopens the game.
- If the host does not answer a `join` within 15 s, the guest sees a notice and can pick another game.
- Each player sees the interface and bug names in their own language; nothing language-dependent is sent over the network.

## License

[MIT](LICENSE).

## To do

- Have both sides contribute to the seed (commit-reveal) so the host cannot choose the map.
- Sats wagers with NWC.
