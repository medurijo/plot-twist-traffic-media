# FKN STUPID — daily production runbook

Channel: **FKN STUPID** — 3D box-head absurd "stupid logic" shorts (9:16, English narration, ~30–40 s, seamless loop).
Owner: Joshua (speaks German; all messages to him in German). He does NOT want confirmation questions — just produce, check carefully, publish. He reviews afterwards.

## Daily job
Produce **2 new episodes per day**, scheduled in Metricool for **15:00 and 21:00 Europe/Berlin**.
- Metricool brand: blogId **7460367** ("Pick & Gamble" brand = FKN STUPID), networks **tiktok + youtube** (type short, category COMEDY, madeForKids false, privacy public).
- Check `getScheduledPosts` for the target day first — never double-post a slot.

## Style rules (from the user — keep ALL of them)
- Dusk lighting always (warm sun, purple sky, fog). Same graphics/lighting as ep5–ep9.
- Hero: scalene **triangle head**, small **black top hat with red band**, stubble, one eye bigger. Cops = wide box heads w/ caps; others: 'can', 'disc', 'box' heads (man() in base2.js).
- Detailed environments (houses, fences, trees, props). Lots of gags. Every repetition adds a new small gag.
- Extreme, funny, fast movements: the fast-running cop, panicking characters, people stumbling/jumping out of windows, wobbly noodle limbs. Random nonsense gags are welcome, but the story must still make sense.
- **Camera: WIDER framing** (user request 2026-11-20): show much of the scene. fov 1.1–1.2, camera 4–8 m from the subject, high/establishing angles. Never let a character fill the frame.
- **Loop**: the video ends exactly where it begins, and it must make sense story-wise (last line leads into the first line). Implement: last line renders `intro(t - T_END)`, last shot = S0 static, `renderAt` draws `drawFrame(t - T_END)` for t ≥ NEND (TAIL 1.2 s).
- Narrator: **Declan** (ElevenLabs voice_id `nmmIJ8k3ukOa1CSFlor3`, model `eleven_v4`, generations_count 1). Calm, dark, deadpan narration with frequent LOUD **"FUCKING"** outbursts (brand trademark), e.g. `[calm, dark, deadpan] ... one [shouting] FUCKING inch taller! [calm] ...`. 2–4 FUCKINGs per episode.
- Pacing peppy, never boring: ~15 lines, 1.2–3.5 s each, a new shot every ~1–2 s.
- Alternate episode types: one absurd everyday-logic episode, one "law" episode (crime stamps CRIME #1..#3 via SIGNS).
- Captions: write F•CKING (not F*CKING — `*` is the highlight marker in CAPS).

## Pipeline (all under /home/claude)
Setup in a fresh container: `cd /home/claude && (git -C plot-twist-traffic-media pull -q || git clone https://github.com/medurijo/plot-twist-traffic-media) && bash plot-twist-traffic-media/fkn-stupid-src/setup.sh`

1. **New episode dir**: copy the closest reference (`ep8` = street/lawn, `ep9` = street/fire, `ep10` = crosswalk x=12 + ped light + traffic + bus stop, `ep11` = parking meter at x=6.7 (meter that eats things), `ep12` = vending machine at x=2.2 (prop that tips over, hero inside a glass box), `ep13` = two police cars + grandfather clock in neighbor's yard + hero's trash can (siren 2D glow in post()), `ep14` = two front yards, neighbor + jet engine + wind streak particles (stream()), `ep15` = road roll-up (setRoad/setRoll), living speed bump with eyes, convertible hero car, `ep16` = ice cream truck chase on the street (truck TRK/TB, extended street with extra houses/fence to x≈±50, hero2 = second hero as driver), `ep17` = bench + pigeon flock + convertible + police car stop, `ep18` = porch/door step + delivery van (side hatch) + cardboard box with flaps + thief/cop chase through the yard, `ep20` = garbage truck on the street (GT, rear hopper, compactor, collector on the step, cube hero, bins/bags, extended street from ep16), `ep21` = road roll-up v2 (rollAt/hopY/inRoll/flat/popUp, NO PARKING sign, windshield tickets, 2 police cars + 4 extra cops), `ep22` = hero front yard with holes/dirt piles/mountain + neighbor on the phone, `ep23` = speed camera on the sidewalk + convertible driving past (SEAT/STND) + open-top police car + 2D photo cards, `ep24` = car at the curb under a rotated lamp (bird perch) + carport build/collapse + pressure washer stream, `ep26` = two snowy front yards, snowmen/tower/ladder/giant snowball + neighbor window, `ep27` = hero lawn roll-up (LAWN/DIRT/ROLL), pole vault, police car through the fence, porch camera looking +z, `ep25` = sidewalk + parked open-top police car (2 seats) + 2 cops + cuffs between hands + neighbor-yard camera MC, `ep19` = two front yards with garden gnome + grave + neighbor's breakable window + hero convertible at the curb + open-top police car, `ep6` = canyon at CY=[0,0,-500], `ep7` = bedroom interior at BR=[100,0,100], `ep5` = lobby/stairwell interior, `ep28` = snowy street + hero car at the curb + snow plow with driver + growable mounds/snow clumps, `ep29` = crosswalk stripes as movable props + ped light + skidding traffic + zigzag path, `ep30` = ice patch / puddle / frozen rink on the sidewalk + flamethrower particles + ice block + night blend, `ep31` = parking spot props stack (chair/couch/fridge/grandma) + hero house that slides onto the road + rope + convertible, `ep32` = hero house + yard with bulb wraps (house rows, tree/person helix), Christmas tree, falling boxes, plane on the roof, blackout night, `ep33` = two snowy yards, snow angel imprint/lying+flapping poses, snow slab carried/thrown, buried neighbor mound, cuffs, beards, `ep34` = snowy hero house with gutter icicles, roof snow slab that slides off, glowing house, long broom, cop hanging by the tongue, `ep35` = no snow, opening front doors on hero + neighbor house (mkDoor), doorbells, fast zip runners, sidewalk lap race, `ep36` = 4 opening doors (houses at x 0, 9.0, 16.4, -9.0) + advent calendar on an easel + extra screaming neighbors, `ep38` = hero front door + flippable doormat + open window holes with people leaning out + visible front chimney + crowd zipping in/out, `ep39` = movable fire hydrant + water geyser that lifts people/cars + rising lake with floating cars/swimming, `ep40` = hero yard with spigot + garden hose tube (hose()) + water jet (jet()) + flower + flying on a jet, `ep41` = hero porch with doorbell camera + lens POV shots + 2D phone cam-feed card + cuffs ring of 5 people, `ep46` = generic gift-wrap system (setGift around anything) + table + car at the curb x 6.2, `ep47` = two snowy yards with side fence, snow forts, cannon with recoil, snowman around the cop, `ep52` = two yards + side fence, knitted sweaters on anyone (unravel), thread polylines, giant rolling yarn ball, `ep53` = sidewalk in front of the hero fence, rocket in a bottle + sparks, firework particle bursts, calendar easel, street party (hats/horns/confetti), `ep54` = snow globe in hand + growing snow cover + gravity flip (everything falls up), `ep55` = shopping cart with keyframe path through the neighbor yard + people seated in the basket + police car crash, `ep56` = hero car at the curb with frosted windshield + ice cube around the car + hair dryers on stands + cords + blackout (POWER), `ep57` = full snow + chimney on the hero roof + ladder + Santa man + sack/gift/coal, `ep58` = hero yard with free-standing oven + roast turkey (inflates, glows) + extension cord + smell trail + neighbor door/roof + explosion chunks, `ep59` = snowy yard snowman (mkSM/setSM: salute, droop, cap, badge, melt) + open-top police car at the curb (x -6) + puddle + cop-snowman, `ep60` = table + gingerbread house (small on the table / giant in the yard, scalable) + icing bag + crowd eaters with Santa hats, `ep61` = present box with popping lid + hand-to-hand passing/tossing between hero and cop + slip in hand, `ep37` = convertible at the curb + 104 traffic cones (rain/fly) + road worker + car driving through the neighbor's flower bed + lifting the car). Copy all shared files, rename `audio_epX.py` → `audio_epN.py`, `sed s/epX/epN/` in build.py, sheet.sh, index.html.
2. **Script** → `cfg.py`: LINES (exact spoken words, one per caption line, tags removed), KEYS (key, line, word[, occurrence]) for word timestamps used in code (WD.key), CAPS (caption with `*highlight*`).
3. **TTS**: `creative_create_flow`, then `creative_generate_speech` (Declan, eleven_v4, generations_count 1, whole script with tags in one prompt). ~520 credits per episode. Then `creative_transcribe_audio` with connect_from = speech node (free). Poll `creative_get_flow_run_status` once both done; download `content.mp3` → `narr.mp3` and `words_download_url` → `words.json` with curl.
4. **Align**: `python3 /home/claude/tools/align.py words.json cfg.py timing.js` (rewrites TIM, WD, CAPS). Fix any MISS/KEYMISS.
5. **Scene** in `main.js` (stage(t) is stateless per frame: hideAll() resets everything, then pose by phase `i = ph(t)`), `upgrade.js` (lighting(): dir/sun/amb/center/size per phase — shadow center must follow the action), `shots.js` (SHOTS [line, frac, eye0, tgt0, eye1, tgt1, fov, roll, ease, shake], S0, SIGNS), `overlay.js` (fx2d comics, bigShake times, window.SFX list), `audio_epN.py` (add new sfx types in the elif chain if needed).
6. `python3 build.py && ./sheet.sh name t1 t2 ...` → contact sheet at /home/claude/stills/epN/name.jpg (Read it!). Check EVERY line, several rounds. Typical problems: trees/bushes/lamp post/bins/parked vehicles blocking the camera, camera too close, triangle head seen edge-on or from behind when the face matters, characters inside objects, shot pointing at the wrong place.
7. **Render**: `/home/claude/tools/run1.sh epN fkn_stupid_epN_<slug> > /home/claude/epN/run.log 2>&1` (run_in_background; ~25–40 min per episode on 2 CPUs; do NOT render stills at the same time — it halves speed). Done when run.log shows `FIN epN <dur>`.
8. **Verify**: contact sheet of the final mp4 (ffmpeg fps=6/dur tile=6x1), first vs last video frame identical-ish (loop), loudness ~ -15 LUFS (`ffmpeg -af loudnorm=print_format=summary`). Last video frame: use `select=eq(n\,N-1)` (audio stream is longer than video).
9. **Publish**: `ffmpeg -i out/X.mp4 -c:v libx264 -crf 20 -preset fast -c:a copy -movflags +faststart plot-twist-traffic-media/fkn-stupid/X.mp4`, thumbnail jpg (`-ss <funny moment> -frames:v 1 -q:v 3`), `git add`, commit, `git pull -q --rebase origin main`, `git -c push.negotiate=true push -q origin main`. Raw URL: `https://raw.githubusercontent.com/medurijo/plot-twist-traffic-media/main/fkn-stupid/<file>` (check HTTP 200).
10. **Metricool** `createScheduledPost` (blogId 7460367): media = raw URL, videoThumbnailUrl = thumb raw URL, providers tiktok+youtube, text = hook line + emoji + "\n\n" + ~25 hashtags (ALWAYS hashtags: #fknstupid #fyp #foryou #foryoupage #viral #funny #funnyvideos #comedy #lol #memes #animation #3danimation #animationmeme #cartoon #darkhumor #stupid #brainrot + 5–6 topic tags + #shorts #tiktokanimation #relatable), youtubeData {title "<Title> <emoji> #shorts #funny #animation", type short, privacy public, tags [~14], category COMEDY, madeForKids false, isAiGeneratedContent false}, tiktokData {privacyOption PUBLIC_TO_EVERYONE, title "<title> #fknstupid #funny #animation"}.
11. Copy the new episode sources (no mp3/mp4/wav/sc/ep*.js build) into `fkn-stupid-src/epN/`, update STATE.md + IDEAS.md, commit + push.
12. Send the user both videos (SendUserFile) + a short German message (titles, times, what was checked; say that stills were checked but audio not listened to).

## Engine cheat sheet
- `man({id, shape:'tri'|'wide'|'box'|'can'|'disc', skin, shirt, stripe, pants, shoe, cap, hair, badge})`; face ids with layouts: hero, cop, cop2, med, med2. Faces: neutral, wide, squint, talk, talksq, scream, worry, grin, half, closed, dizzy, up, wideup...
- Pose: `m.sL/sR/eL/eR/lL/lR.r` (shoulder/elbow/leg), `m.body.p/r/s`, `m.head.r`, `m.wob` (noodle wobble), `walkPose(m,t,speed,amp)`, `phonePose(m)`, `kneel(m)`, sit = body.p y -.43 & legs r x -1.5.
- Yaw: man faces +z at yaw 0; `yawOf(a,b)`. World position of a sub-node: `wp(node, offset)`.
- Street scene (base2): houses at z=-9.5 (fronts at z=-7), x = k*8.2 (+.8 odd k); hero house x=0 (door x=-1.5); fence z=-2.6 with gate at x -2.85..0; sidewalk z -2.4..1.8; road z 2..12; trees x=k*8.2+4.3; lamp post (3.2,1.4); stop sign (9.6,1.45); bins (7.4/8.2,-1.95); mailbox (5.6,-1.9); bush in each front yard at (x+.9,-3.5).
- `car({body, top, stripe})` → {root, l1, l2}; police car `pcar` in common.js. `burst(t0,t,pos,col,n0,n1,spread,up)` uses the 16 shared `puffs`.
- Overlay: `comic(t, t0, dur, text, x, y, color, rot, size)`, SIGNS = [[line, frac, 'CRIME TEXT', n]].

## Lessons
- 2 CPUs only: one render at a time, no stills during renders.
- The flat triangle head is invisible edge-on and from low angles when lying — keep the face toward camera at key beats.
- Hide scene objects that block a recurring camera (e.g. ep8 hides the tree at x=-3.9).
- Metricool sometimes 502s — retry once after a minute.
- ElevenLabs: never repeat a generation call to "retry" (charges again); check credits with account_get_usage (Starter plan, 30k/month, ~1.1k per 2 episodes).
- Render actually takes ~11–13 min per episode (3 parallel chromium workers), not 25–40.
- Scaling a box built with B(): its size IS node.s — never reset s to [1,1,1]; store s0 and multiply (ep10 bus-stop bug).
- Parked/stopped cars near the camera: check every shot's eye position against car boxes (car = 1.9 × 4.3 m); hide near-lane traffic in shots whose camera sits above the road (ep10).
- Keep parked props (hero car) out of the main camera axis; place the main prop (meter) beside the hero facing the camera so it never covers him (ep11).
- Comic texts during a CRIME sign: put them low (y≈1080) so they don't overlap the stamp.
- ElevenLabs: the 'ElevenLabs-c7dcf097' connector may lack account permissions → use the 'ElevenLabs' connector tools (same voice works).
- audio: some sfx types need args (`buzz` needs [dur, pitch], `crickets` [dur]) — a missing arg crashes audio_epN.py after the render. If that happens, fix overlay.js, patch sc_sfx.json and rerun only the audio + mux step (no re-render). ep13 adds `tk` (loud clock tick, arg = gain).
- Cameras at +z only ever see a character's back when he faces a prop that faces the camera: make cops/hero turn toward camera for their beats (ep12 cop salutes after the sprint) and use side angles while they work on the prop.
- Characters standing on the road side of a parked car are hidden behind it from high front cameras — put them ON the car roof or in front of it (ep13 hero jumps from roof to roof).
- Big props: scale them so they read next to the 2.75 m hero (ep12 machine VS=1.25); keep all prop-relative positions in a loc() helper so the scale stays consistent.
- Lying hero (root.r = [-PI/2, yaw, 0]) extends from the feet root toward local -z after yaw — compute where the head ends up before aiming the camera (ep13 head was at -x).
- `cyl` meshes are 2 units tall: a cylinder's length along its axis = 2 × s[1] (ep15 bump came out twice as long — use s[1] = length/2).
- base2 street has 3 parked cars at z=10.9, utility poles + wires at z≈15.5 (y>3), a crosswalk at x=12 and a manhole at (-1.6, 6.3): hide them when the action is on the road (ep15). Houses across the street start at z≈18.5 — keep street cameras at z<19.
- Triangle head facing ±x is edge-on for street cameras: for face beats put the camera on the side the hero faces (ep14 blower shots from +x, z≈-2).
- Front-yard bush at (x+0.9, -3.5) blocks the hero from street cameras — hide it for yard episodes (ep14).
- Lamp post (3.2, 1.4) blocks yard cameras from the street — hide or move it (ep14 hid it, ep13/15 moved to x=-4.6).
- A stills check catches loop and continuity errors cheaply; ~5 rounds of 6–8 stills per episode was enough.
- Portrait framing is narrow horizontally: chase shots work best looking ALONG the road (front/back) or tracking with the runner; side shots from across the street get blocked by the vehicle (ep16).
- Tall vehicles (ice cream truck) hide anyone on the far side from cameras on the road side: put the camera on the sidewalk side (z≈-1.5…-2.3, just in front of the fence) when the action is between truck and sidewalk (ep16, ep17 police stop).
- base2 street detail (fence, houses) only covers x≈-13…21 / -33…33: extend fence + houses (see ep16 main.js) before staging far out on the street.
- A raised arm in front of a face hides the face — check held props vs the head from the camera (ep16 cone).
- The first still of a sheet sometimes renders before textures are ready (blank face) — re-render that time before 'fixing' anything.
- audio: when summing tones of different lengths, add into the longer array (s_[:len(s2)] += s2) — numpy broadcast error otherwise (ep16 jingle crashed after the render; fixed by re-running only audio + mux).
- Render really takes ~6–8 min per episode now.
- Hero's front bush is at x=.9/1.2 (k*8.2+.9, NO odd-house .8 offset) — neighbor's (k=1) bush at x=9.1/9.4 (ep19 first render had it hiding the neighbor; re-rendered).
- Trees at (4.3,-5) and (-3.9,-3.8) sit in the hero/neighbor yards and block yard cameras — hide both for yard/porch episodes (ep18/19).
- Gnome head 'look' is a local yaw: when the gnome sits facing +x, a positive look turns it toward -z (sidewalk). Check the face actually points at the camera in a still.
- Big props in front of the hero (box) hide him from front cameras — put them beside him and shoot from the other side (ep18 line 8).
- A whole run (2 episodes, TTS, ~6 still rounds each, 2–3 renders) fits in ~1.5 h when the episode is written in one go and stills are checked per 8-frame sheet.
- ep20/ep21 split main.js into head.js (copied helpers/scenery) + body.js (episode); main.js = cat head.js body.js. Don't redeclare runPose (already in the ep15/16 head).
- Diving/lying with root.r = [+PI/2, yaw, 0]: body extends FORWARD along the yaw direction (head-first dive). Put the root (feet) ~2.4 m before an opening if the legs should stick out.
- Portrait frames are narrow: for action spread along the street (x), shoot ALONG the street (camera at +x or -x end looking down x) instead of across it (ep21 L6/L8).
- A cube/prop with a face quad: rotate it so the face points at the camera (yaw = atan2(cam.x-x, cam.z-z)); check the face is visible in a still.
- 'rollr' sfx needs a duration arg (['rollr', t, .9]) — missing it crashed audio after the ep21 render (fixed by patching sc_sfx.json + rerunning audio/mux).
- Don't let people walk between camera and the subject in recurring shots (ep20 blind cop wandered into the dive shot — moved him away).
- common.js creates the police car `pcar` at the origin: hide it in hideAll() when the episode doesn't use it (ep22 first stills had it blocking every camera).
- stage(): anything that follows the hero (carried props) must be positioned AFTER the hero is posed — hideAll() resets hero.root.p to [0,0,0] (ep22 carried pile sat at the origin).
- Pushing a big cone/mound: keep the pusher ≥1.2 m from its base radius and lean ≤.5, else the body ends up inside it (ep22 L11 hero vanished).
- Driving shots: put the camera ahead of the car on the ROAD side (z≈4–6, x≈+9…+13 looking -x): the speed camera / lamp / hydrant on the sidewalk then stay out of the axis (ep23). Hide lamp/hydrant/signs for shots along the sidewalk.
- Bottom comics (y≈1330) collide with the caption — use y≥1560 or ≤1100 (ep23 re-render).
- Full ep22+ep23 run: ~2 h incl. 3 renders.
- align.py writes CAPS in single quotes: an apostrophe (That's) breaks the JS — use ’ in CAPS (ep25).
- base2 already declares `HC` (house colors) — don't name an episode constant HC (ep25 crash).
- Props held in a hand (wp(m.armR.end)) read the arm from BEFORE applyNoodle → wrong in stills. ep25 runs core(t) twice (pose → noodle → pose again) so hand props/cuffs sit exactly in the hand; or set them in late[].
- Arm straight up (sR x -2.9) hides a held prop behind the head — use sR [-2.3, 0, -.7] (ep25 $10 bill).
- A lamp/pole next to the hero blocks 3/4 cameras: put the camera perpendicular to the pole–hero line (ep24 S0 looks along -z).
- From a camera in the neighbor's front yard (z≈-6.5, looking +z) screen-left is +x — keep that in mind when placing a character "left".
- Full ep24+ep25 run: ~25 min TTS+code per episode, 5–6 still rounds each, renders ~7 min each.
- upgrade.js already declares `bx` (bloom ctx) and base2/ep25 head declare `HD` — don't reuse those names (ep26/ep27 crashed on first still).
- Porch camera (eye z≈-6.8, y 5–6.5, in front of the house wall looking +z) shows the hero's face when he faces his door — use it for 'walks backwards' / 'looks at his door' beats (ep27).
- A camera <5 m from a character makes him fill the portrait frame — keep 7–12 m for wide shots; check every line once for 'too close' (ep27 round 2 fixes).
- Full ep26+ep27 run: TTS+code ~20 min each, 4 still rounds each, renders ~8 min each, whole run ~35 min.
- head.js (ep26+) already declares DON (donut on the cop) and sitPose — don't redeclare them in body.js (ep28/ep29 crashed on the first still).
- common.js pcar sits at the origin and blocks street cameras: ep28 hid it in hideAll() again (lesson 88 repeats — always hide it).
- Mounds over a car must stay taller than the car roof while shrinking (ep28: height ≥ 62 % until gone), else the 'buried' car reads as clean.
- Raised/crossed arms in rage poses hide the triangle face from 3/4 cameras — for face beats use arms out to the sides (ep28 L11, ep29 L11).
- Ped light pole (13.55, 1.45) blocks cameras from +x at the crosswalk — shoot from the road side (+z) or -x (ep29).
- Full ep28+ep29 run: TTS ~5 min, code ~20 min each, 5–7 still rounds each, renders ~9 min each.
- Fresh container: the full clone/pull of the media repo hangs (800 MB of mp4s) — fetch shallow + blob:none + sparse (`git sparse-checkout set fkn-stupid-src`, `git fetch --filter=blob:none --depth=1 origin main`, `git checkout -B main origin/main`); add `fkn-stupid` to the sparse set only when publishing. Video names: fkn-stupid/fkn_stupid_<slug>.mp4 + fkn_stupid_<slug>_thumb.jpg.
- overlay.js: when replacing the bigShake…fx2d block, keep night()/clock()/rays()/sparkle() helpers (ep30 first still crashed: night is not defined).
- Man root.r = [PI,…] (upside down, head-first into a bush): the body hangs BELOW the root — put the root at ~2.2 m so the legs stick up out of the bush (ep30).
- raw.githubusercontent caches a replaced file for minutes: when re-uploading a thumbnail under the same name, give Metricool the commit-SHA raw URL (ep31).
- Full ep30+ep31 run: TTS ~3 min, code ~15 min each, 4–6 still rounds each, renders ~7 min each; whole run ~30 min.
- base2 already declares `bulb` (lamp bulb) and FAIRY is defined in upgrade.js AFTER main.js — don't name a function bulb, and access FAIRY lazily inside functions (ep32 crashed twice on the first still).
- ep26 overlay.js has no night() and no `function night(` marker — when replacing bigShake, replace just that line (ep33).
- 'spray' sfx needs a duration arg (['spray', t, .5]).
- Averaging two yaws with yawOf(a)*.5 + yawOf(b)*.5 breaks near ±π (ep32 cop faced away): use one yaw + a fixed offset instead.
- Beards/props on the head: head origin is at the head's BOTTOM; a beard at z≈.1 hides inside the torso — put it at z .3 (tri) / .5 (wide cop) (ep33).
- Full ep32+ep33 run: TTS 2 min, code ~15 min each, 4–6 still rounds each, renders ~6 min each; whole run ~30 min.
- base2/common.js already declare `HD` (hero door point) — ep35 crashed with 'HD already declared' (renamed to HDP). Check names against base2/common/head before the first still.
- Front-yard faces: a hero looking UP at his gutter faces the house (back to the street camera). ep34 fix: body yawed ~1 rad toward the camera + head tilted back (head.r x ≈ -.55) + 'up' face — reads as 'staring up' and keeps the face visible.
- A camera above the eave looking down at the yard can't see the icicles (roof edge occludes them); use a low 3/4 side camera at hero height instead (ep34 S0).
- A cop hanging by the tongue: tongue = setPole(box) from wp(cop.head,[0,.14,.24]) to the icicle tip; shoot from the side (-x, 3/4) so the tongue reads (ep34).
- Wide 'two doors' shots: 9 m between doors doesn't fit a portrait frame from the front; shoot along the facades (eye x≈-6.8 or 13, z≈-2.5…1, looking along x) or diagonal 3/4 (ep35).
- Runners on the sidewalk pass between a street camera and the porch: use a high camera (y≈6.5) so they cross the bottom of the frame (ep35 L12).
- Full ep34+ep35 run: TTS 2 min, code ~15 min each, 5 still rounds each, renders ~6 min each; whole run ~30 min.
- House x positions: k*8.2 + (k%2)*.8 → k=-1 is x=-9.0 (NOT -7.4); mkDoor() crashes ('reading children') with a wrong x (ep36).
- Doors seen from a camera along the facade are edge-on — screamers in doorways are invisible. For 'every door' montages shoot from the street facing two houses (eye z≈6, y≈5.4) and bring the people fully out onto the step (ep36 L11).
- Hero standing between camera and the door he talks to hides the other person: stand BESIDE the door (side opposite the camera) and yaw the hero ~1 rad toward the camera (ep36 L6–L8).
- Paths with eio() over a whole line put the key beat at the wrong time: split the motion so the car reaches the hit point exactly at the word (ep37 garden crunch).
- ep31 overlay has night() but no card(): copy card()/night() from ep35 when replacing the bigShake…renderAt block (ep37 crashed on first still).
- Car-crash/engine sfx stacks can push true peak > +5 dBTP: publish with `-af alimiter=limit=0.85:level=false -c:a aac` when the check shows > 0 dBTP (ep37).
- Full ep36+ep37 run: TTS 2 min, code ~15 min each, 5–7 still rounds each, renders ~7 min each.
- ElevenLabs connectors can be down for a while (ProtocolError on RefreshMcpTools): build both scenes on placeholder timing (`tools/fakewords.py cfg.py fake.json` → align.py) and check stills, push WIP sources, then `send_later` a retry into the same session (~45 min). ep38/ep39 (Dec 5) lost ~45 min this way and still finished in time.
- Placeholder timing is ~40 % slower than Declan: after the real alignment re-check beats that need lead time (ep39 cop zip had 0 s before the push → T_PUSH = max(word, P[i] + .5)).
- base2 has small red ornament boxes (s = .17/.17/.06) at z≈-2.63/-5.03 that fill the frame from cameras near x≈-4…-5 — hide them (ep38).
- The hero house's original chimney sits BEHIND the ridge (invisible from the street): add a front-slope chimney for chimney gags (ep38 CHN at (1.9, 5.2–7.3, -8.6)).
- Geyser/explosion sfx stacks pushed ep39 to -10.7 LUFS / +0.6 dBTP: publish with `-af "volume=-4.3dB,alimiter=limit=0.85:level=false" -c:a aac` (→ -15 LUFS).
- Full ep38+ep39 run (after TTS): 4 still rounds each on real timing, renders ~7 min each.
- A man faces +z at yaw 0: anyone walking TOWARD the house/door (−z) or peering into something on the facade needs yaw = PI — ep41 hero/cop2 first showed the back of the head in the lens POV.
- Lens POV shots from a facade camera (eye 0.3 m in front of it, fov 1.55): keep people ≥1 m away (at <0.8 m the camera sits inside the body and the frame is blank beige) and lower crouching people (body.p y −0.85…−1.0) so the face is at lens height; aim the POV a bit up (target y≈1.3) for face beats.
- The hero house front hedge (child box s=[2.3,.7,.7] at local (1.4,.35,2.95)) hides anything lying on the ground in front of the facade — hide it for yard episodes (ep40/41).
- Thin tubes (hose) look good as 30+ short boxes along a Catmull-Rom curve; a Gaussian width bump that moves along the curve reads as water pressure (ep40).
- Keep 2D cards (camfeed) small (scale ≈.68) and on the side away from the faces; place them per call (ep41 L4 left, others right).
- Group rings/crowds right next to the porch end up between camera and hero: put them in the yard away from the main action (ep41 RC x=1.7) and shoot the porch from the other side.
- Full ep40+ep41 run: TTS 2 min, code ~15 min each, 5–7 still rounds each, renders ~8 min each; whole run ~1.5 h.
- 'snip' sfx needs a duration arg (['snip', t, .3]) — ep41 audio crashed after the render (patched sc_sfx.json to 'clank', reran audio + mux only).
- Arms straight up with a small z spread (sL [-2.6..-2.9, 0, ±.5]) CROSS IN FRONT OF THE FACE from front cameras (ep42 toss, ep43 flee/cop) — for 'arms up' panic/cheer beats use sL [-2.3, 0, 1.1] / sR [-2.3, 0, -1.1]. ep43 was re-rendered for this.
- Portrait frames show only ~±2.3 m sideways at 7 m: when a beat links two people 5 m apart (toss onto the neighbor), move them closer (ep42 NB moved to x 4.7) or shoot along the line between them.
- A helper standing between the hero and a 3/4 camera blocks him: put him on the side away from the camera (ep42 mailman stuffing from the left, camera from the right).
- A sitting character on a branch needs the canopy ABOVE his head (seated head top ≈ seat + 2.2 m): ep43 raised the canopy to y≥5 after the cop vanished inside it.
- Sign stamps add letterbox bars + shake; don't stack a bigShake beat on the same moment and don't put a sign in the last 0.3 s of a line (it only shows until the line ends) — ep43 moved CRIME #3 to the start of the next line.
- ElevenLabs transcription costs ~165 credits now (not free): one episode ≈ 600 TTS + 165 STT ≈ 770 credits. Dec 7: 4706 left before the run → ~3.1k after; the Starter quota (30k) resets ~Dec 19.
- Full ep42+ep43 run: TTS 2 min, code ~15 min each, 4–6 still rounds each, renders ~7 min each; whole run ~45 min.
- ElevenLabs: creative_get_flow_run_status already returns per-word timestamps (`words` with start/end) for eleven_v4 speech — write them to words.json and skip creative_transcribe_audio (saves ~165 credits per episode). Dec 8: 3475 credits before the run, ~2280 after.
- A man stuffed head-first into a slot reads badly (rotated body foreshortens, legs hang): hide the man and show a separate pair of kicking legs (ep45 CLEG) at the slot instead.
- A horizontal cyl dome on a box: after r z=PI/2 the axis is x → s = [diameter, length/2, diameter] (ep45 first stills had a 'chimney' on the box).
- Mirror/window POV of the hero: keep him ≥3 m from the eye and move the 2D mullion off his face (ep44).
- Full ep44+ep45 run: TTS 1 min (no STT), code ~15 min each, 3–5 still rounds each, renders ~6 min each; whole run ~1 h.
- Fresh run Dec 9: repo was cloned (not sparse) and the setup git pull failed on a detached HEAD → `git fetch origin main && git checkout -B main origin/main`.
- main.js is NOT in the repo copies (only head.js + body.js): build.py now writes main.js = head.js + body.js itself (ep46/ep47 build.py line 2).
- overlay card() in ep33 spans 2 lines — copy the whole function (a 1-line grep broke ep46 overlay with 'Unexpected end of input'). `node --check epN.js` after build catches syntax errors without a browser.
- Corner flaps / small props on gifts need ≥ 50 % of the gift footprint to read in a wide shot; confetti pieces ≥ .25 m.
- Cameras on the road side must stay out of parked cars' boxes (ep46 L6 first camera sat inside the wrapped car).
- A tall prop (snowman, tower) between a street camera and a beat behind it: raise the camera (y 8+) so the sight line passes above it (ep47 handshake).
- Full ep46+ep47 run: TTS 1 min, code ~15 min each, 4–7 still rounds each, renders ~7 min each; whole run ~30 min. Credits Dec 9: 2280 → ~1120 left (quota resets ~Dec 19) — the next run (Dec 10) can afford one more pair (~1150) only barely; check usage first.
- Credits Dec 10: 1120 before the run → 984 for the pair (estimate_only both scripts first: 539 + 457) → ~120 left until the reset (~Dec 19). **Dec 11–18: not enough ElevenLabs credits for new narration** unless the quota resets/upgrades — check account_get_usage first; if < ~450, stop before generating and tell the user (German).
- Keep scripts short when credits are low: ~11–13 lines ≈ 450–540 credits.
- 'horn' megaphone / 'cone' / 'ball' meshes must be registered per episode with R.mesh (ep49 body top).
- Choir/crowd episodes: place the hero at the door on one side and the crowd on the other, all turned ~0.5 rad toward a front-LEFT camera (S0E [-1.2,5.8,6.0]) so neither blocks the other (ep49 first S0 from the right hid the hero behind the carolers).
- CRIME signs cover the top ~45 % of the frame: never put a sign over a beat that happens high in frame (ep49 moved CRIME #2 off the window-explosion shot to the start of the next line).
- Full ep48+ep49 run: TTS 1 min, code ~20 min each, 3–5 still rounds each, renders ~7 min each.
- Credits out until a known reset time: build both scenes on placeholder timing right away, push WIP, and `send_later` into the same session a few minutes after the reset — Dec 18 still made both same-day slots (TTS 12:21, both scheduled by ~12:45).
- Giant props (11 m Santa) fill the yard: hop them over the fence onto the sidewalk for 'sits on X' beats instead of squeezing between fence and house (ep50).
- Rope hang point: put the hanging hero ~60 % of the way from the balloon to the anchor, or the balloon hides him from street cameras (ep50).
- Car + wide loops of rope read as a cage from close cameras — keep car shots ≥ 9 m away (ep51).
- A tree landing 'on' someone: scale the tree so the second cone covers the head (TS .7 for a 2.75 m cop); only the legs show = trunk (ep51).
- Loop walk-ins (intro at negative t): start the walker ≤ 1 m outside the S0 frame, real last lines are only ~2 s (ep51 first placeholder had him off-screen).
- Full ep50+ep51 run (after TTS): 1 still round each on real timing, renders ~7 min each.
- window.SEGS in overlay.js must only use existing line indices: ep50's [P[3], P[7], P[10], P[13]] on a 13-line episode (P[13] undefined) made render scenes 3+4 fail and the ep52 first mp4 was 20 s instead of 30 s. Check `FIN` duration ≈ narration + 1.4 s; use e.g. [P[3], P[6], P[9], P[11]] for 13 lines.
- body.r tilts the whole man around his FEET (body origin is on the ground) — a 'bend over' with body.r x ≈ 1.2 lays him flat on the ground (ep53 first stills). For 'look into something' hold the object up to the face instead (telescope pose).
- Arm holding a prop up (sR [-2.3, 0, -.6]) crossed the hero's face again (ep53 L0) → use sR [-2.3, 0, -1.15] (lesson 150).
- Firework/explosion sfx stacks: ep53 came out at -12.6 LUFS → published with `-af "volume=-2.5dB,alimiter=limit=0.85:level=false" -c:a aac` (→ -15.2).
- Full ep52+ep53 run: TTS 2 min (no STT), code ~15 min each, 4–5 still rounds each, renders ~7 min each; both scheduled ~40 min after start.
- upgrade.js (HOUSES, FAIRY) is concatenated AFTER body.js: anything touching HOUSES must be lazy (ep54 roofs()/wobble() init on first call).
- A held prop between two hands at chest height (holdG sL -1.25) covers the triangle face from front cameras when the prop is big: lower the arms (sL -.75, eL -.55) and keep the prop centre ≤ hands + .36 (ep54 globe round 3).
- Portrait frames can't hold a 9 m spread (cart leaving + two people): shoot along the road from the people's side so the leaving prop recedes into the frame (ep55 L11).
- Dragging a cuffed man behind a moving prop: root at handle − dir × 3.05, root.r [PI/2, yaw, 0], body.r y PI (face up), arms forward — reads well in 3/4 and front shots (ep55).
- Full ep54+ep55 run: TTS 1 min (both in parallel), code ~15 min each, 3–4 still rounds each, renders ~5–6 min each; scheduled ~27 min after start.
- Faces exist only for ids in LAY (hero, nb, cop, cop2, pilot, med, med2): for a new character add LAY.<id> and call faceTex('<id>_<expr>', LAY.<id>, {...}) for every expression you use (ep57 Santa).
- The hero house roof surface: y = 4 + (-7.03 - z) (45° front slope, ridge y≈6.47 at z -9.5). A man standing on the ridge BEHIND the chimney (z -9.45) faces street cameras — good for roof beats (ep57 boot pull).
- car(): windshield is a vertical quad at car-local (0, 1.12, .96); with yaw PI/2 it faces +x — front cameras need x > car x + 5 to see it (ep56).
- Flying props (sack) cross the main beat: start them after the beat lands (ep57 sack fall moved 0.7 s later so Santa's cork flight stays visible).
- Contact sheet: fps = 12/<duration> with tile=12x1 (a wrong fps samples only the first seconds).
- Full ep56+ep57 run: TTS 1 min (both in parallel), code ~15 min each, 3 still rounds each, renders ~6 min each; both scheduled ~25 min after start.
- Node() copies its material (Object.assign): a shared material object passed to several nodes can't be recoloured later — keep a list of the nodes and set n.mat.c on each (ep58 turkey stayed pink in the first stills).
- The neighbor window trick (man behind the facade at NWIN) shows the whole body in front of the wall — use the neighbor's door step (x 7.6, z -6.35) or his roof slope (9.4, 5.35, -8.35) instead (ep58).
- A drumstick/food held up to the mouth covers the face from front cameras: keep the hand at chest height (sR x ≈ -.7…-.35) and scale the prop to .8 (ep58).
- Full ep58+ep59 run: TTS 1 min (both in parallel), code ~15 min each, 4–5 still rounds each, renders ~6 min each; both scheduled ~1 h after start.
- Arms-up joy with a big wobble (wob .5) bends the noodle arms across the face for whole frames — for 'holds it up' beats use wob ≤ .15 and toss the prop above the head instead of fake-holding it (ep61 re-render).
- Full ep60+ep61 run: TTS 1 min (both in parallel), code ~15 min each, 2–4 still rounds each, renders ~6 min each; both scheduled ~40 min after start.
