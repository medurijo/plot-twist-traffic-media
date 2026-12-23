# Plot Twist Traffic – daily production runbook

Owner: Joshua (medurijo, joshua.meduri@gmail.com). He speaks German; videos are English.
Standing instruction (2 Nov 2026): **every day 2 videos, posted at 15:30 and 18:00 Europe/Berlin,
fully automatic, no confirmation needed.** He checks occasionally and will take a video down
or complain if it is bad. Quality and creativity matter more than speed.

## 0. Restore the pipeline (fresh container)
```bash
cd /home/claude && git clone https://github.com/medurijo/plot-twist-traffic-media && \
  bash plot-twist-traffic-media/pipeline/setup.sh
```
Everything runs in `/home/claude/fahrschule` (paths are hardcoded). Episode folders `epNN/`
(episode folder number = Q number + 5, e.g. Q33 = ep38). `ep36`–`ep38` are full reference
episodes – copy the structure of the closest one.

## 1. Decide what to make
1. Read `STATE.md` (last Q number, the episode announced in the last outro, history).
2. Check Metricool (blogId **7402363**) with `getScheduledPosts` for the target day: if a
   15:30 or 18:00 slot is already filled, skip that slot (never double-post).
3. Look at performance: `getAnalyticsDataByMetrics` for youtube/tiktok/facebook over the last
   ~14 days (views, likes, comments, avg watch time). Note in `STATE.md` which topics/hook
   styles do best and lean toward them. Don't copy – find new situations in that spirit.
4. The first video of the day is ALWAYS the one announced in the previous outro.
   The second comes from `IDEAS.md` (bottom list, in order), skipping anything that would give
   two of the same category in a row (e.g. never two parking episodes back to back).
   If the list runs out, invent new ones in the same style and append them to IDEAS.md.

## 2. Creative direction (user feedback, binding)
- Format: 9:16 1080×1920, ~60–70 s, Kokoro voice **bm_george**, English.
- Structure: hook → WRONG way → rewind → RIGHT WAY → "Exam passed" → outro announcing next episode.
- **STYLE SWITCH (user, 3 Nov 2026): from Q34 on, back to the OLD opening style** (like Q29
  treadmill ep32, Q28 fashion photographer ep31, Q30 dominoes ep33 and everything before).
  The opening must NOT look like a driving-school lesson / driving-tip video: no "DRIVING TIP: …"
  pill, no junction/rule diagram cards, no explaining the rule in hook1. Instead: one short,
  punchy everyday line, then straight into the twist. Examples:
  ep32 hook1 "You're driving to work. Foot on the gas. But somehow, you're not moving." /
  hook2 "The road is a giant treadmill. What do you do?"; ep31 "There's a speed camera ahead.
  But this one is a little different." / "It's a fashion photographer. What do you do?".
  Mystery/reveal hooks welcome. HUD pills only for the gag (like ep32: "ROAD: GIANT TREADMILL").
- Keep using the NEW ideas list (everyday situations with ONE crazy element: knight in blind
  spot, crocodile kerb, parrot STOP/GO man, …) – only the presentation goes back to old style.
  Q32 (ep37) / Q33 (ep38) are references for creativity of the wrong/right ways, NOT for the opening;
  use pipeline/ep32 + pipeline/ep31 openings as the opening reference.
- Wrong AND right way: very fantastical and creative, with escalation that makes sense in the
  story (rocket car into the circus tent; police tortoise chasing you for 7 years while a tree
  grows through your car). The right way is also absurd and charming (handstand on the pump to
  cure hiccups, strawberry on a fishing rod = turbo tortoise). No dry rule lessons.
- User praised Q32 fire-breather and Q33 tortoise as the quality bar. Q31 bears was "not
  creative enough" – avoid plain/predictable solutions.
- Characters with personality, payoff gags, a clear funny final image.
- **GRAPHICS (3 Nov 2026, user wants beautiful light & ambience):** every new episode sets
  `"gfx": true` in script.json `meta` (enables GFX mode in common.js: 2D gradient sky that keeps the
  per-scene background colour, low warm golden sun with long shadows, half-res GTAO ambient occlusion,
  colour grading + vignette). Tune per scene with `meta.gfxopt` (e.g. `{"sunDir":[110,60,80],
  "sunCol":"#ffd9a8","contrast":1.13,"vignette":0.26}`); night/indoor scenes can pick a different
  sunDir/colour. Choose a lighting mood that fits the story (golden afternoon, sunset, blue hour…).
  Bloom is OFF on purpose (it breaks the transparent sky). Renders take ~2x longer (~90 min/episode),
  so queue both episodes early. Check stills: shadows must not hide faces/gags.
  **User (3 Nov): "nachher ist besser, aber achte darauf, dass dadurch nicht wichtige Details untergehen."**
  In EVERY stills round explicitly check: faces/eyes, props of the gag (ticket, strawberry, nozzle…),
  HUD-relevant objects and the hero car are clearly lit and readable – not swallowed by house/tortoise
  shadows, AO darkening or the vignette. Fixes: raise fill (`gfxopt.hemi` 0.7–0.9), rotate `sunDir` so
  the key subject faces the sun, lower `vignette`, add a small local PointLight on the subject, or
  move the camera. Readability beats mood.
- **LOOK2 (user, 15 Dec 2026: "realistischer", option: more out of the current pipeline):** every new episode sets
  `"look2": true` in `meta.gfxopt` (next to the other gfxopt values). It turns on: painted cumulus clouds in the 2D sky,
  fog tinted to the horizon colour, richer grass/asphalt textures, large-scale ground colour patches + distant hazy hills
  (makeLandscape), lumpy round tree crowns, clear-coat car paint, door seams/side skirt/chrome strip/number plates on makeCar.
  Switch parts off per scene with `"clouds": false` (night, space, indoor, scenes with their own clouds), `"hills": false`,
  `"fogSky": false` (scenes that set their own fog colour). Check stills: clouds must not sit behind HUD/headline text.
- SFX must NEVER cover the narrator. Camera smooth and wide, subject always readable; no
  flicker, no objects blocking shots (check pillars/hedges/houses in stills).

- **CONTENT SWITCH (user, 18 Nov 2026): too many animals lately.** Go back to the spirit of the early episodes
  (black hole in the roundabout, the other lane full of tanks, tsunami on the on-ramp, meteorite over the jam, UFO beams up
  the car ahead, lava on the road): crazy EVENTS that happen on the road, absurd but with a touch of realism.
  Default = event/object/weather/vehicle twist, NOT an animal. An animal episode is allowed only occasionally
  (at most ~1 in 4), never two in a row. Old-style one-line twist opening (see above) stays.

## 2b. CLASSIC FORMAT + BETTER GRAPHICS (user, 16 Dec 2026, binding; replaces the withdrawn "FORMAT 3")
User: "Du solltest nichts an der Art Video aendern, nur die Grafik. Also nicht diese Abstimmung am Anfang zum Beispiel."
- The KIND of video stays exactly as it was up to Q110 (reference for structure/pacing: pipeline/ep115, ep114, ep108): hook1 everyday line -> hook2 twist + "What do you do?" -> wrong1-4 -> rewind -> right1-7 -> outro "Next exam question: ... Follow, so you don't miss it.", ~55-70 s, same voice.
- Do NOT use: `meta.fmt = 3`, `meta.quiz` / a quiz segment / A-B-C cards / "COMMENT A, B OR C", countdown, examiner mascot, brand jingle, loop ending, shortened 35-45 s scripts, "The answer is C.". Post text: "Would you have passed? Comment your answer" (no A/B/C); thumbnail without "A, B OR C?".
- ONLY the graphics get better, in every episode: `meta.gfxopt.look2 = true` (+ `"dof": true` for close-ups), the LOOK2 car model, detailed sets and characters (ep117 crowd/train), and these common.js helpers where they fit: `punch(t, t0)`, `shakeAt(t, t0)`, `speedLines(t, a, b)`, `makeBursts([...])`, `setFocus(dist, k)`, `edgeTufts(xL, xR, z0, z1)`, `blinkLid(t, seed)`; squash & stretch and changing faces on reactions.
- REFERENCE for this mix: pipeline/ep117 (Q112, rebuilt: classic script/HUD + new graphics, 54 s). ep116 was FORMAT 3; use it only for graphics/helpers, not for structure, HUD or script. Any later mention of FORMAT 3 in the lessons/IDEAS/STATE is history.
- Do not change the kind of video again without the user asking for it.

## 2c. NEW SECOND FORMAT: CHAIN REACTION (user, 21 Dec 2026, binding)
User: the driving-test niche is getting tired; wants something new in the same dumb/funny direction, SAME look (LOOK2 3D cartoon, characters with big eyes). He picked the chain-reaction idea and said yes to testing it.
- Slots: **15:30 stays a driving-test episode** (classic, RUNBOOK 2b, announced in the previous Q outro). **18:00 = CHAIN REACTION** for every posting day from **2026-12-23** on (so from the Dec 22 run). Posting day 2026-12-22 still gets two driving-test episodes. After ~a week compare the numbers in STATE.md and tell the user.
- Idea: one tiny everyday mishap starts a chain; every step causes the next and the scale grows (table -> street -> town -> country -> sky/space). It ends in one absurd final image and LOOPS back to the very first frame (the last step causes the first one again).
- Script: ~40-55 s, Kokoro bm_george, 10-14 short lines. hook1 = the trigger in one line ("It all started with one little spoon."), then steps step1..stepN, each "Which ..."/"So ..."/"And ..." style, last line leads straight into the loop. NO "What do you do?", no wrong/right, no rewind, no exam, no spoken outro (the loop is the ending; a small HUD "FOLLOW FOR THE NEXT CHAIN" in the last 2 s is fine).
- Visuals: camera follows the chain with cuts/whip pans; every new character reacts with big eyes (shock face, squash & stretch); HUD: pill "CHAIN REACTION #N" + a step counter ("STEP 7") that ticks up with a pop; punch/shake/speedLines at the big steps. At least one step goes past a road/car so it still fits the channel name.
- Tech: mix_ep.py and common.js assume hook/wrong/right/rewind segments (tRew0 = S("wrong4"), "WRONG"/"RIGHT WAY" pills). The first chain run must add a `meta.fmt = "chain"` branch (mix: no rewind sweep/exam sounds, music builds in steps, big final sting; common.js: no wrong/right pills, step counter) and document it here. Check stills of the loop: frame at TOTAL-0.03 must match frame 0.
- Folders: keep using the next free epNN (the Q = folder-5 rule no longer holds); STATE history marks chain episodes as "CR#".
- Publishing: YT title like `One Spoon DESTROYED the Moon?! 🥄 Chain Reaction #1`; TikTok title similar; text: `Chain reaction #N: <trigger> ... and then it got out of hand.\n\nWhich step was the dumbest? Comment 👇\n\n#plottwisttraffic #chainreaction #plottwist #funny #animation #shorts`; thumbnail = the trigger small + the absurd end big, caption like "ONE SPOON / -> THE MOON?!".
- Ideas: IDEAS.md "Chain reaction list (Dec 21)", in order.
- **Tech (built Dec 22 with CR1 = ep131, reference episode pipeline/ep131):** script.json `meta.fmt = "chain"`, `meta.cr = N`, `meta.steps = [[seg, word, k?], ...]` (one entry per step, the STEP counter pops at WT(seg, word)); segment ids are free (ep131: hook1, s1..s12), `cues`/`beds` work as usual. No q/next.
  - common.js (all guarded by `CHAIN = META.fmt === "chain"`): tRew0/tRew1 = 1e9 (no rewind), `STEP_T` (step times) + `chainStep(t)` exported, `chainHud`: pill "CHAIN REACTION #N" at y 250, "STEP N" pill at y 352 (yellow, last step red), "FOLLOW FOR THE NEXT CHAIN" red pill at y 1420 in the last 2 s, no fade to/from black, captions as usual.
  - mix_ep.py (guarded by `CHAIN`): no hook2/wrong/right/outro stings; whoosh + rising plink on every step, 5-note sting on the last step; chain music (120 bpm) adds layers with the step fraction (pluck -> bass -> kick -> snare/hats -> stabs -> 16th hats) and thins out in the last 1.6 s so the loop restart fits; 0.08 s end fade. New LIB cues (all formats): bark, flutter, coo, glass, rockets, crackle.
  - Loop in the scene: `LT(t) = t >= tM0 - 1 ? t - TOTAL : t` for everything visible in the first/last shot (spoon, crumb, dog); the last shot uses the exact camera of the first, the camera drift is periodic in TOTAL (no applyCam: its drift is not periodic); ambient motion as sin(2*pi*k*t/TOTAL). Check stills at 0 and TOTAL-0.03.
  - ep131 helpers: kf() time-keyed Catmull-Rom, own shot list SH (one camera function per shot incl. fov/near/far/sunDir/AO radius/DOF per shot: close-ups near 0.04, AO radius 0.12), 500 instanced pigeons with per-part matrices, custom point-sprite ShaderMaterial (size in metres, alpha blend) for rocket trails/firework bursts, moon = sphere with planar-UV canvas (crust with punched holes over cheese; fill the whole canvas or the back shows a ring), 3D MeshBasic face, sky/light mood(k dusk, sunset) per shot, scene.fog pushed out for high-altitude shots.
- Lessons CR1: 9:16 + a 1 m table: chairs/other guests block close-ups - pick chair angles away from the camera; a dog under a table must not jump through the table top (bonk = small hop); the cake on the pigeon must sit back on the head or it hides the eyes; a camera at the plaza edge sat right behind the parked van (check all parked props); rocket trails need ~40 samples/rocket and size 2+ m near the launch or they vanish in the wide shot.

## 3. Build an episode (commands from /home/claude/fahrschule)
1. `mkdir epNN && cp ep38/scene.html epNN/` ; write `epNN/script.json`
   (meta q + next[2 lines], segments hook1,hook2,wrong1-4,right1-7,outro; cues
   `[seg, word, lib, gain, offset]`; beds `[kind, from, to, gain]`). Copy format from ep37/ep38.
   wrong4 = "Exam failed.", right1 = "Here's how you do it properly.", right7 = "Exam passed.",
   outro = "Next exam question: <next>. Follow, so you don't miss it."
2. `python3 tts.py epNN && python3 timeline2.py epNN && python3 mix_ep.py epNN`
3. Write `epNN/scene.js` (Three.js r160 + common.js helpers: WT, S, TOTAL, tRew0, makeCar,
   placeCar, applyCam, pill, floatText, project, canvasTex, makeLandscape, roundedPath, pathAt,
   hemi, sun, SKY; camera keys with `cut(t0,f)` so cameras hold before cuts). Start from the
   most similar reference scene.
4. Stills check (MANDATORY, several rounds): `bash sheet.sh epNN /tmp/a.jpg 1,3,6,...` and look
   at every frame with Read. Fix framing, blocking objects, clipping, HUD overlaps, legibility.
5. Render: put 13 jobs in jobs.txt: `epNN pNN t0 t1` splitting [0,TOTAL] into 13 equal parts
   (`flock jobs.lock -c 'cat >> jobs.txt'`), `rm -f STOP`, then run `bash waitrun.sh` in the
   background (2 runners; ~45–60 min per episode). Both episodes can be queued together.
6. `bash finalize4.sh epNN PlotTwistTraffic_QNN_Name.mp4 p00.ts … p12.ts`, then a contact sheet
   (`ffmpeg -i out.mp4 -vf "fps=1/3,scale=180:-1,tile=8x3" -frames:v 1 sheet.jpg`) and Read it.
7. Thumbnail: still with `CLEAN=1` (no HUD), then from `thumbs/`:
   `python3 -c "import make_thumb as m; m.make(src, out, ['TOP LINE','LINE 2'], [], (cx,cy,r), 'TAG', '#e33')"`
   (see existing calls in git history / thumbnails for style: big 2-line caption + red ring).

## 4. Publish (no confirmation needed)
1. Copy video to `plot-twist-traffic-media/videos/`, thumbnail to `thumbs/`; commit as
   `medurijo <joshua.meduri@gmail.com>` with trailers
   `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` (+ the session line) and push.
2. Metricool `createScheduledPost`, blogId 7402363, date `YYYY-MM-DDT15:30:00+01:00`
   (+02:00 in summer), publicationDate `{dateTime, timezone:"Europe/Berlin"}`, autoPublish true,
   media `https://raw.githubusercontent.com/medurijo/plot-twist-traffic-media/<SHA>/videos/<file>.mp4`,
   videoThumbnailUrl same pattern for thumbs/<file>.jpg,
   providers youtube + tiktok + facebook:
   - youtubeData {title, type:"short", privacy:"public", category:"COMEDY", madeForKids:false, isAiGeneratedContent:false}
   - tiktokData {title, privacyOption:"PUBLIC_TO_EVERYONE", isAigc:true}
   - facebookData {type:"REEL"}
   - text: `Driving test question #N: <situation>. What do you do?\n\nWould you have passed? Comment your answer 👇\n\n#plottwisttraffic #drivingtest #drivingschool #<topic> #funny #animation #shorts`
   - YT title style: `Fire-Breather With HICCUPS?! 🔥 Driving Test Question #32`
   (curl of raw.githubusercontent from the container gives 403 via proxy – Metricool fetches fine.)
3. Update `STATE.md` (history line per episode, next announced, perf notes) and IDEAS.md; push.
4. Send the user a short German message (video + thumbnail via SendUserFile, one line each:
   what it is and when it posts). Never wait for an answer.

## 5. If something goes wrong
- Only one episode finished in time → schedule it, report the other.
- Never post a broken video (black frames, missing audio, wrong length). Check with ffprobe + sheet.

## 6. Lessons (Nov 3 run)
- `WT(seg, word)` matches by prefix: "you" hits "your" first -> use `WT(seg, 'you', 1)`.
- TTS word timings can be badly off after a comma (ep40 right3); check `audio/timings.json` vs the wav envelope and fix by hand, then rerun timeline2 + mix.
- 9:16 frame is narrow (horizontal half-FOV ~11.6°): put the camera roughly in line with subject pairs (behind/above), not beside them.
- Static props near camera paths (oncoming cars, parked cars at the gap ends) block shots – leave room for the camera.
- mix_ep.py now has `fanfare`, `clang`, `chomp`, `burp` cues and a `gallop` bed.

## 7. Lessons (Nov 5 run)
- Per-shot FOV: return `[pos, look, fov]` from camera keys and set `camera.fov` in update (ep41 telephoto "digger POV" shot uses fov 6–9).
- InstancedMesh whose instances move far from the origin must have `frustumCulled = false` (flying melons were invisible).
- Slopes: build the world in a tilted `hill` group (ep42) and convert camera keys with `hill.localToWorld`; vertical props go in an `upright()` sub-group.
- Emissive traffic-light lamps: pure colours, intensity 1.0, `toneMapped:false` – higher values clip to orange/white.
- Two renders + stills on 2 CPUs: ~10–12 min per pair of 5 s parts; waitrun.sh stops after ~115 min, relaunch it if jobs remain.

## 8. Lessons (Nov 6 run, ep43/ep44)
- World state that is a pure function of t (ep43 duck ring) jumps at the rewind end (state(REW_TARGET) -> state(right1.start)): hide it with a camera `cut(tRew1, …)`.
- Never put the camera inside a car: the roof's underside is visible (dark band). Shoot close-ups from outside, 3/4 front.
- `bubble()` in ep43/ep44 clamps its x so long texts don't leave the frame – copy that version.
- mix_ep.py has a new `jingle` cue (ice-cream-van tune). ep44 has a monotone-cubic `mono()` helper for smooth keyed motion and a vertex-animated flood plane.
- Telephoto shots (fov 13–18) are great for following one small character (hat duckling) or showing something far away.

## 9. Lessons (Nov 9 run, ep45/ep46)
- Tentacles / giraffe neck: tube along a cubic Bezier rebuilt every frame (`makeTent`/`buildTent` in ep45, `buildNeck` in ep46) + per-arm pose schedule `[t0, pose, blend]` blending control points. Very flexible for arms reaching into windows, scrubbing, lifting a car.
- Hide a reveal behind a prop: ep45 "SUPER SHINE 3000" housing with portholes (canvas texture with destination-out holes + alphaTest) for the eyes, flies off at the reveal.
- Hero-car glass is nearly black: anything dark on it (window gap) is invisible -> lighten `bodyG.children[1].material` for that car and add a HUD arrow.
- Decals on the windscreen: offset >= 0.085 along the normal (glass bevel), and check orientation (setFromUnitVectors may flip the image -> rotateZ(PI)).
- Sign boxes/posts at portal frames sit right in camera lines: check every cut for posts/signs between camera and subject (ep45 front/back signs, ep46 deck edges).
- Stills while two renders run take ~3x longer (sheet.sh can exceed the 2 min tool timeout -> pass a longer timeout).

## 10. Lessons (Nov 10 run, ep47/ep48)
- `WT()` prefix traps again: 'drive' hits 'drivers', "It's" hits "it's" earlier in the line, 'And' hits ', and' mid-sentence -> grep every WT word against timeline.json and pass k.
- Fixing word timings in audio/timings.json by word text also hits repeated words ('the') – fix by index.
- Instanced crowd with per-part local matrices (ep47 `PARTS`: body/head/leg groups, head pitch via neck pivot, legs swing + tuck) works well for 100 animals; sleeping = eye-white y-scale + pupils 0.
- Co-rotating ring layout with a hole lets the car squeeze into a moving flock (ep47 `A_CAR`).
- Chain body on a spiral (ep48 `SPIR`, Archimedean spiral by arc length) = a creature curling into a rolling wheel; car as axle, roll = -dist/R.
- Under-belly camera along the track axis (ep48 x=13, z=0) gives a great "tunnel of legs" shot.
- Rainbow car: swap body material to a gradient canvas map (+ emissiveMap) and scroll `offset.x`.
- Thumbnail with the subject high in frame: shift the still down (stretch top sky rows) before make_thumb so the headline does not cover the face.

## 11. Lessons (Nov 11 run, ep49/ep50)
- GTAO renders sprites (fire/smoke) as full quads -> dark blocky squares. Fix per scene: `import { aoPass }` and override `aoPass.overrideVisibility` to also hide `o.isSprite` / `o.userData.noAO` objects (see ep49/ep50 top).
- Additive fire sprites wash out to white on the transparent-sky GFX render: use normal blending.
- Shape with a hole that touches the outer edge fails to triangulate: build arches/portals as one outline (ep49 facade).
- Eyelid hemispheres: iris/pupil/highlight must stay inside the lid radius or they poke through closed lids.
- Wipers on the windscreen: group oriented with setFromUnitVectors(z, glassNormal); local +y then points into the bonnet, so sweep with negative rotation.z. Hero glass lightened (`bodyG.children[1]`) so light-grey wipers read.
- WT word timings were off again for long multi-sentence lines; `python3 align_timings.py epNN seg1,seg2` re-aligns words to silence gaps by syllable rate (skips if fewer gaps than phrases -> fix by hand) – check every segment with commas against the wav envelope.
- Renders ~6-8 s/frame with stills running in parallel: ~2 h per episode. A watchdog loop that relaunches waitrun.sh while jobs remain avoids stalls.

## 12. Lessons (Nov 12 run, ep51/ep52)
- Big character heads need room: 9:16 close-ups at < 6 m crop everything. Scale the head (`hd.scale` 0.82 in ep51) and keep the head 7–9 m from the camera; check the gag prop (paper hat, cone) is fully in frame.
- Eyes that scale up must move the pupil/highlight with them (`E.p.position = c0 + (p0 - c0) * scale`), otherwise the white swallows the pupil.
- Hiding a character before the reveal: push the whole body group back behind a wall (ep51 `emerge`) or behind a billboard (ep52 elephant only has head/ears/trunk, body never modelled).
- Canvas text on an extruded/box side reads mirrored from the other side: keep text only on a plane you orient to the camera (ep51 TO GO flag rotation.y = 2.5 for a +x/-z camera).
- Thin CircleGeometry nostrils/decals: always set their scale (unscaled radius-1 discs showed up as huge black shapes).
- Low cameras + a billboard in front of a character hide the eyes: put the camera above the occluder's top edge.
- `TubeGeometry` drawRange grows a ketchup squiggle; custom bezier tube with per-u radius function (ep52 `buildTrunk`) gives squeeze pinch, travelling gulps and a trumpet flare.
- Render speed this run: ~5.7 s/frame with 2 runners (~13 min per 4.6 s part each) -> ~2 h per episode; schedule the first finished episode right away.

## 13. Lessons (Nov 13 run, ep53/ep54)
- Winter scene without makeLandscape (ep53): own snow plane, snowy pine cones (3 stacked instanced cones, white top), snow mounds, `hemi.groundColor` bluish, `scene.fog` pale; falling snow = THREE.Points around the camera, positions a pure function of t (hidden from AO automatically).
- Character that falls apart: build parts as separate top-level groups (ep53 LB/LM/LH) and compute their world positions per frame -> easy to separate, roll (axis = up x dir, angle = dist / r) and reassemble on something else.
- River without terrain cuts (ep54): opaque water plane at ground level + rock lines on the banks; a giant can stand "in" it (everything below the water plane is hidden) and rise up for the reveal (root y from -7.6 to -1.3).
- makeLandscape trees get very close behind the set: pass a generous `avoid` box.
- Distant/static props cast long thin shadows when they "sink" under the water: hide them (ep54 club).
- Render with stills running in parallel is ~3x slower (first ep53 parts took ~40 min each); do stills before queueing or accept the delay.

## 14. Lessons (Nov 14 run, ep55/ep56)
- `mkdir -p epNN/out` BEFORE queueing jobs – without it every job fails instantly and is still marked done.
- `watchdog.sh` (in pipeline/) relaunches waitrun.sh while jobs.txt has content: `nohup bash watchdog.sh &` once after queueing.
- Removing files with a glob after `cd` is blocked by the safety check – just let re-renders overwrite `out/pNN.ts`.
- Body as one vertex-coloured tube along a posed spine (ep55 walrus `buildBody`: lying <-> upright bezier blend, belly colour from the cross-section angle, roll by rotating the parent group about the spine axis) – head kept as a separate world group.
- Half-sphere eyelids: Rx(+a) turns the +y cap towards +z (closed), negative = open. Pupils must stay inside the lid radius.
- Car paint pattern: replace the body/roof geometry UVs with a planar projection (ep56 `uv = (x+1)/12`) and swap the body material (striped car).
- Kids/band/elephant walking over the car: walker y = car height profile across x; squash = hero.scale.
- mix_ep.py: new `notes` (piano run) and `gallop1` cues.

## 15. Lessons (Nov 16 run, ep58/ep59)
- Previous run lost its Q53 sources (only the thumbnail was committed) -> ALWAYS commit epNN sources to pipeline/ right after the stills are approved, before rendering.
- The checkout can be a detached HEAD: `git checkout main && git pull` before committing.
- Goat (ep58): character inside a box = body hidden in the machine, head pokes out of a dark hatch decal (neck intersects the solid face, reads as a hole); roll-up shutter = flap scale.y -> 0; jump out through a hinged lid.
- "Eaten" car parts: hide the original mesh and fly a clone (copy matrixWorld) into the mouth while shrinking -> no need to walk the character to every part.
- Driver visible through windows: make the hero glass transparent (opacity ~0.42, depthWrite false, noAO).
- Head pose: NECK.rotation.z tilts the neck forward (negative), HEAD.rotation.z positive = nose UP; for "nose on the button" use a negative head pitch.
- Penguins (ep59): 202 instanced penguins, per-part local matrices (incl. animated flippers/feet), base matrix Euler 'YZX' (roll, yaw, -pitch) -> pitch PI/2 = belly slide; per-instance colour via setColorAt (grey baby).
- Column of walkers moving through a static camera: check the camera is never inside the column at ANY time of the shot (the "very slowly" camera ended up inside the parade).
- Marching to the beat: drive the waddle phase from the march bed tempo (60/132 s per step) so picture and sound match.

## 16. Lessons (Nov 17 run, ep60/ep61)
- Kokoro sometimes runs a comma phrase together ("You glide in, sideways") or stretches "Whee!" – align_timings.py then mis-assigns words. Always print the 50 ms envelope (`#`/`.` string) of segments with exclamations and fix by hand by index.
- WT prefix trap again: 'drive' matched "drivers" (ep61) – also check mix cues in script.json, they use the same prefix match.
- Snail (ep60): body = vertex-coloured tube along a fixed bezier spine with y clamped to 0 (flat foot); shell = logarithmic-spiral tube (R = R0·e^(-kθ), tube radius 0.45R) in the local YZ plane; "lay flat" = rotate the shell 90° about the forward axis.
- Slime trail: ribbon mesh along a Catmull-Rom path, revealed with setDrawRange; must be DoubleSide (winding faced down -> culled, invisible).
- Night scene (ep61): dark-blue scene.background + gfx sky, emissive window textures (emissiveMap), a few PointLights only near the action, moon = MeshBasic circle with fog:false, stars = Points. Glowing eyes = MeshBasic iris (toneMapped false) + small PointLight in front – keep it weak (~7) or it tints the whole face.
- Eyelid hemisphere (cap along +y) for eyes looking -z: open = rotation.x +0.62π (cap folds back into the head), closed = -0.5π.
- "Reveal by light": darken the creature materials (lerp colour to near-black) until the reveal word, then flicker a street lamp on.
- Gantry posts / lamp poles / sign poles keep ending up in the foreground: for every camera key check the line camera->subject against all vertical props.

## 17. Lessons (Nov 18 run, ep62/ep63)
- Render cost: instanced wheat tufts (9000 bundles of 9 cones + 9 spheres) doubled the frame time (~20 s/frame under load). Keep instanced foliage low-poly (3-seg cones, 4x3 spheres, < ~1M tris total) and time one still per scene (`render.py stills`) before queueing: target <= 5 s/frame single.
- Tornado (ep62): 3 nested LatheGeometry funnels r(y)=2+0.11y+0.0062y^2 with alpha streak canvas textures, vertexColors brown->grey, transparent, depthWrite false, noAO; debris = Points (size scaled with the tornado scale), dust skirt = sprites; spin angle from an integrated rate table (spinTable) so it can slow down smoothly. Inside-the-tornado shot: switch the funnel materials to BackSide and put the camera outside, co-rotating with the passengers.
- Live crop circle: 2048 canvas field texture redrawn from t each frame (base copy + polyline up to the current path parameter).
- Object glued to a rotating part (car on the windmill sail): world matrix = part.matrixWorld * fixed local matrix, decompose into the car.
- Drawbridge (ep63): leaf = pivot group at the hinge, car placed with leaf.matrixWorld * translation; the deck top faces the hinge side when raised (camera must be on the hinge side to see the car, the other side shows the underside).
- Town quays with house rows: cameras over the water or above roof height, otherwise they end up inside houses. Ship cameras that move with the ship also need z inside the river.
- floatText helper argument order: (text, x, y, t, a, b, size, color, rot) – a wrapper with swapped size/colour silently draws nothing.
- Long tool sleeps can get the container's background jobs killed (exit 137): after any interruption check done.txt vs jobs and requeue the missing parts (half-written .ts files are simply overwritten).
- Metricool createScheduledPost can return 502: check getScheduledPosts for that slot before retrying, to never double-post.

## 18. Lessons (Nov 19 run, ep64/ep65)
- `git pull` failed on a detached HEAD in the fresh container: `git checkout main && git pull origin main` first, then setup.sh.
- mix_ep.py `meta.concert` now also takes a LIST of ranges (`[["hook2","Music","wrong4"],["right2","Hazard","right7"]]`) = funky 118 bpm band (disco) in several parts; drive visual beats from the same clock: beat = (t - (WT(seg,word) - 0.05)) / (60/118).
- Disco look (ep64): blue-hour background, lamp discs MeshBasic toneMapped:false + small additive halo (keep opacity <= 0.2 or they wash the lamp out), rotating coloured SpotLights from the head, mirror-ball dots = InstancedMesh of flat circles on the ground (polygonOffset, fog:false, frustumCulled=false).
- Hero headlights/indicators are hard to read in daylight or from behind: add additive blob sprites / small additive discs on the lamps when they flash (ep64 blHaloM, ep65 flares; keep them small, 0.2-0.75 m).
- roundedPath radius r rounds the corner r metres BEFORE the corner on each leg: a "straight" stretch ends r m earlier than the corner point (ep65 lorry was still on the curve) -> put the corner far enough away and keep stop positions on the true straight.
- Big box props (a 9 m house) block everything in 9:16: for flights/landings go wide and high (camera 35+ m away); for the inside of a building, hide roof + ceiling and shoot a top-down "dollhouse" view – very readable (ep65 drive-through).
- A cab/vehicle with a visible driver must be hollow (floor, roof, back, sides + transparent windscreen); a solid box hides the driver.
- Character facing: check which way the face points vs. the camera for every shot (grandma first showed her back); arm sideways reach = rotation.z on the shoulder pivot.

## 19. Lessons (Nov 20 run, ep66/ep67)
- Another routine (FKN STUPID channel) pushes to the same repo: always `git pull --rebase origin main` right before `git push`.
- Rolling road (ep67): one strip mesh (top/bottom/2 edges) rebuilt every frame from a contact parameter sc: s < sc flat, s > sc on an Archimedean spiral (core radius 3.2, thickness 0.3, r(phi) = r0 + th*phi/2pi, arc length solved with the quadratic); sc < 0 = rigid free roll (rotate about the centre by D/Yc, move +z). Top surface faces INWARD (like a real carpet roll), so a car can loop on the inner core surface (pitch = psi). Index winding (a, b, c, b, d, c) for an upward-facing top; underside with BackSide.
- Swapping the top material when the roll unrolls (asphalt -> red carpet) is invisible because the top faces inward while rolled.
- Town crossing (ep66): houses at x = +-14 swallowed several wide cameras (camera inside a house = flat orange/blank frame). Put wide cameras on the road axis or above roof height.
- Crowd lines along a road: the camera must look ALONG the line from beyond the subject (crowd at the frame sides), not from inside the crowd.
- sheet.sh fails with a single timestamp (hstack=1) – read the still file directly.

- Waiting for renders: identical tool commands can return a cached result (no real sleep) – vary the command text each time. `sleep` sometimes returned instantly; `python3 -c "import time; time.sleep(240)"` works. A wait of ~300 s got killed (exit 137) together with the runners and the watchdog: keep waits <= 240 s, then check done.txt and requeue the parts that were running.

## 20. Lessons (Nov 21 run, ep68/ep69)
- Real hole in the ground (ep68 sinkhole): STENCIL. `composer.reset(new WebGLRenderTarget(W,H,{type:HalfFloat,samples:4,stencilBuffer:true}))`; opening disc (colorWrite false, stencil Replace, renderOrder 1) -> interior walls + bottom (stencil Equal, depthTest false, depthWrite true, renderOrder 2) -> everything that can be inside the hole renderOrder 3. Objects below ground outside the opening stay hidden by the ground. Mark the stencil meshes noAO. Grow it by scaling the group in x/z (jagged unit outline).
- Separate far-away sets in the same scene work well for "teleport" gags: an underground shaft at x=900 (BackSide MeshBasic tube, strata -> lava texture, camera inside), Australia at x=2600 (own desert plane beyond the landscape, own sky colour per frame).
- Traffic light as a character: horizontal lamp housing on a mast arm reads like a face (red+yellow lamps = eyes): angry eyebrows / sunglasses on the lamps.
- Long curved motorway (ep69): ribbon mesh along roundedPath (DoubleSide, else culled), lateral offset frame(s,d) with right = (cos h, -sin h); landscape avoid = distance to path samples.
- Night/eclipse lighting: darken sun + hemi by E, background lerp to navy, a big soft PointLight above the hero (range 70, ~380) so the road reads; additive sprites for car lamps; a dark green strip appears where a small fill light hits the grass – keep fills wide.
- Sky objects "at infinity": position them relative to the hero (not the camera) so fall/landing animations stay deterministic. Telephoto fov 14 for a 4.7 deg moon.
- Moon face: closed eyes need a visible lid arc (torus) – a squashed eye alone is invisible.
- mix_ep.py cues take an optional 6th element = word index for repeated words (["wrong2","Red","crack",0.25,0,1]).
- Stills render ~2 s/frame without renders running; ep68/ep69 render ~3.5-4.5 s/frame with 2 runners.

## 21. Lessons (Nov 22 run, ep70/ep71)
- Kokoro crams a spoken countdown ("Three. Two. One.") into ~1 s. Fix: insert silence into audio/<seg>.wav at the word boundaries (20 ms envelope) and shift the word timings in audio/timings.json (small pad script: insert zeros at t, shift words with s >= t, dur += pad), then rerun timeline2 + mix.
- A far-away set (space at x=6000: earth sphere, black dome, stars with fog:false) is visible from the main set when the camera looks that way (black curve in the sky): toggle those objects' visible only while the camera is there.
- GFX 2D sky gradient turns the horizon brownish on a black background: for space use a BackSide MeshBasic black dome around the set.
- Smoke sprites near the camera wash the frame white: fade sprites by distance to the camera position (use the cam(t) position, the camera is only placed at the end of update).
- Contrail drawing: TubeGeometry along a sampled polyline (custom Curve with arc length) + setDrawRange(0, segments * radial * 6); a heart = 16sin^3 / 13cos-5cos2-2cos3-cos4 in a vertical plane facing the viewer.
- Suspension bridge (ep71): towers + parabola main cables + instanced hangers; cameras outside x = +-7.6 see hangers in front of the subject -> keep cameras inside the cable planes or drop a few hangers near the action.
- Gull side kick: from the front its flat wings read like aircraft wings through the car -> shoot 3/4 side so the head and eyes read; when eyes scale up, move the pupils outward with them.

## 22. Lessons (Nov 23 run, ep72/ep73)
- An explainer-style TEST of Q67 (ElevenLabs voice) was found in pipeline/ep72 – it was never adopted in this runbook, so the run made the standard version and moved the test to pipeline/ep72_test_explainer. Only switch style when RUNBOOK/STATE says so.
- Jet (ep72, from the test): fuselage livery windows don't read; add flat window strips (PlaneGeometry 24x0.62 at local x=±2.13, y=0.55, MeshBasic) and swap the strip texture (faces / clapping hands, toggled at 7 Hz) for an applause gag. Text on a cylinder texture is mirrored on one side – leave it out.
- Car riding on a moving vehicle: compute the roof point with the vehicle pose (Ry(h)·Rx(pitch) by hand, `pl2w`) and blend from the ground pose with a sin arc for the hop.
- Living crash barrier (ep73): ribbon of 64 points rebuilt per frame (width axis = up projected off the tangent, DoubleSide); states: rest on posts / quadratic Bezier lift across the road / V to the car nose (stretch) / damped spring after the snap / skipping rope (offset R·(−cos φ, sin φ) in y-z, φ from mono keys so the rope is at the bottom exactly when each car is mid-hop). Googly eyes = group.lookAt(camera), hemisphere lid rotation.x (−1.3 open, 0 bored).
- Spoken "Hop. Hop. Hop." came out 0.27 s apart; padded silence so they land on the 118 bpm beat (0.5 s) of the concert music.
- 9:16 framing: when a shot must show the car AND something far away, put the camera on the line from the far object through the car (behind the car) and look at the far object.

## 23. Lessons (Nov 24 run, ep74/ep75)
- Renders were fast this run (~1.2 s/frame per runner, 13 parts of ~157 frames ≈ 3.5 min each) – stills ~1-2 s.
- Fog wall (ep74): ~150 SpriteMaterial puffs (toneMapped false, colour graded grey at the bottom -> white at the top, renderOrder 2) in front of a soft-topped MeshBasic plane (depthWrite false) that hides whatever is behind it; things "emerge" by crossing the plane. A close-up of the fog is just a white frame – show the wall from behind the car instead. Fog "rolls away": fade opacity, scale up, push -z.
- makeCar({antenna:true}) puts a 1.4 m aerial with a red ball right in the middle of every chase shot – build a thin 1 m aerial yourself.
- Flat ShapeGeometry wings mirrored with scale(-1) render black (inverted normals): mirror by rotating the mesh rotation.y = PI instead. Wings must lie in the plane facing the camera (XY) to read from the front.
- Arm aiming helper (ep74 aimArm): shoulder world pos -> direction -> into the parent's local frame -> quaternion.setFromUnitVectors(down, d); sword as a child of the arm at the hand.
- Golf-ball car (ep75): clone body/roof geometry and set box-projected UVs (pick the projection by the dominant normal axis), MeshStandard with a dimple canvas as map + bumpMap (bumpScale 6), lerp colour red -> white.
- Wipers on the hero windscreen: base group with basis (x, up-the-glass, glass normal (0,0.645,-0.764)) at (x, 1.0, -1.13) + 0.09 along the normal; arm along local +x, sweep = rotation.z 0.06..1.5. Gloves on the tips read great.
- Falling instanced objects (hail): per-instance cycle (period P, phase from hash) re-randomised per cycle via hash(i, n); field centre follows the action; hide instances near the hero and handle hits with separate "special" meshes.
- Banner/plane text wider than the 9:16 frame gets cut: keep signs <= ~10 m at 25 m distance.

## 24. Lessons (Nov 25 run, ep76/ep77)
- Fresh container: the checkout was a detached HEAD again and `git pull` failed -> `git fetch && git checkout main && git pull` before setup.sh.
- Convoy frame (ep76): everything that drives together is placed relative to CZ(t) = Z0 - V*t; cameras `Cv` (convoy), `Ct` (transporter), `Ch` (hero). Keeps keyframing simple at 18 m/s; keep |z| < 750 (makeLandscape extent).
- Telescopic ramp (ep76): hinge group with rotation.x = theta (Rx maps +z to (0,-sin,cos)), 3 plates offset k*(L-plate)/2, L = 2.58/sin(theta) so the tip slides along the road like a tongue.
- Hollow cab + open side window: driver with an arm cylinder from shoulder to a hand target (wave, pinch nose, hold a spray can). Cab mirrors in front of the cab block the driver's face from front-left cameras -> drop that mirror.
- Text on a cylinder (spray can): use a 1024-wide canvas and keep the text in the middle ~40 % so it faces the camera; rotate the can (Ry(a) maps -z to (-sin a, 0, -cos a)).
- Heightfield world (ep77): one HG(x,z) function for terrain, road ribbon, canopy, vehicles (pitch from slopePitch). Wheat field = canopy mesh at HG+1.05 (2 m grid, holes for road/strip/barn) + a fine strip mesh (0.35 m) whose vertices drop to stubble behind the combine header -> a corridor cut in real time; skirt walls along the road edges.
- Objects rolling through the canopy sink into it: lift them over the wheat (bounce).
- Barn with cows: the lintel above the door hides the inside from high cameras -> tall door opening, camera ~3.4 m above the floor.

## 25. Lessons (Nov 26 run, ep78/ep79)
- Fresh container again: detached HEAD + missing fahrschule -> `git checkout main && git pull` then setup.sh (works).
- Crane carrying the car (ep78): crane state (slew a, trolley r, attach height) from mono keys; pendulum swing angle from the numerical slew rate (craneState(t±0.05)), car up-axis aligned with the cable; hook block group = car-local (follows the car while attached). For a straight carry over a queue: lerp a world point and convert to (angOf, radOf).
- Wide crane cameras above jib height see the lattice jib right through the frame: keep the camera below the jib (y < JY) or slew the jib away after the drop.
- Binocular POV: telephoto camera from just in front of the cab glass (fov ~4.5) + HUD mask (black rect with two circle holes, fill 'evenodd').
- Text on a canvas sign: pass maxWidth to fillText so long lines never get clipped.
- A traffic light seen from behind needs lamps on both faces (and the halo sprite on the camera side).
- Ferry (ep79): ferry group origin = stern centre at deck level, ramp = hinge group (rotation.x = -theta raises the +z tip); car placed with setFromParent(obj, parentGroup, x, y, z, h) (parent.matrixWorld * local). Turning ferry: integrate a heading table (PSI) along distance D so it sails along its bow; dolphins/splash as ferry children so "across the ramp" stays local.
- A table under an awning: the landing car would pass through the awning – keep the landing zone open from above.
- Renders this run: ~35 min per episode (13 parts, 2 runners, ~2 s/frame/runner); Q73 was scheduled as soon as it was finished.

## 26. Lessons (Nov 27 run, ep80/ep81)
- Fresh container again (detached HEAD): `git fetch && git checkout -q main && git pull` then setup.sh.
- `Math.exp(-(x) ** 2)` is a JS syntax error (unary minus before **) – the page dies and sheet.sh waits 2 min: write `-((x) ** 2)`.
- Stadium (ep80): stepped bowl = LatheGeometry profile (rows) scaled to an ellipse (mesh.scale RX,1,RZ), coloured seat stripes as thin lathes, outer wall = open cylinder scaled the same. Bowl/spectators castShadow false so the pitch stays lit. 2.8k instanced spectators (body/head/2 arms) with a Mexican wave = gaussian in (theta - phase), arms up; readable only in a CLOSE stand shot (wide shots show nothing).
- Roof canopy rings / stand rims hide things placed just above them (scoreboard bottom was cut): keep props clear above the rim, and check cameras near the bowl top are inside the roof opening (a camera under the roof = white frame).
- Small additive/white sprites (water fireworks, 0.7 m) are invisible on a bright crowd at 50 m: make particles 1.5-2 m and coloured.
- Car in a pivot group (heroP, hero.position.y = -0.8) makes flips/rolls about the car centre easy.
- Tunnel (ep81): mountain = Shape with a rectangular notch extruded along z (no holes needed); tiled wall planes + emissive wall lamps + 3 PointLights following the action. Camera just inside the exit portal with fov 58 gives a great close front shot of a wedged bus. Following traffic must be placed relative to the hero, not at fixed z (hero drove through them).
- Faces in bus windows = canvas texture with cartoon faces (cheap, reads well). Text on a plane lying on the windscreen: `lookAt(P + glassNormal)` keeps it readable from the front.
- Renders: ~1.1 s/frame per runner without stills (~3.4 min per 163-frame part).

## 27. Lessons (Nov 28 run, ep82/ep83)
- Fresh container again (detached HEAD) -> `git fetch && git checkout -q main && git pull` then setup.sh. ~1.1 s/frame per runner, stills ~1-3 s while rendering.
- camKeys MUST be in time order: a key placed after a later `cut()` silently skips the cut (ep82 hook kept the old shot). After editing keys, check the times are ascending.
- Shopping trolleys (ep82): one trolley = list of parts (wire panels with an alpha-tested grid canvas, rims, red handle, castors) -> InstancedMesh per part (matrix = trolley pose * scale * part local), specials (loco, lock trolley, tail with shopping) as normal groups at hidden instance slots. Spacing must leave a visible gap (SP 2.1 for 1.4-scaled trolleys) or the line reads as a fence.
- Wire alphaTest panels: mark noAO and don't cast shadows (AO/shadow passes ignore alpha -> solid blocks).
- A camera that looks along a passing line must not sit behind the hero car (ep82 telephoto had the car roof filling the frame) – follow the lead vehicle with a LocoW camera instead.
- Gashapon capsule (ep83): split plane must contain the roll axis (inner group rotated z=-PI/2) so the clear half always faces the side camera while it rolls; car inside via capsule.matrixWorld * local.
- Claw (ep83): hub + 3 prong pivots (upper arm rotation.z = open angle, lower arm -bend); state = mono keys for bridge z / trolley x / hub height / closed amount; grabbed objects = hub position minus a fixed offset. Headlight "flash" = big additive sprites + an additive open cone in front of the car.
- Spoken "Left. Left. A bit more. Now, down!" was crammed again -> padded silence at the phrase gaps (same pad script as §21).

## 28. Lessons (Nov 29 run, ep84/ep85)
- Fresh container again (detached HEAD) -> `git checkout -q main && git pull` then setup.sh. Stills ~1-2 s, fast.
- `WT()` is case-insensitive: 'You' matched "off you go" before "You sweep" (ep85) -> pass k.
- Inflatable character (ep84 gorilla): GOR (world pose/yaw) > GSQ (squash) group; arms = shoulder pivot quaternion from (0,-1,0) to the target + scale.y = dist/REACH (stretchy inflatable arms), fists as separate groups placed exactly at the target -> any hold/grab pose is just a target point (setArm). Bounce = parabola per period + squash near contact. Snapped ropes = short dangling cylinders that swing; tie-down ropes grow from the peg one by one.
- A world-space prop in a fist: fist.localToWorld(offset) each frame; car held by a character = hug point via GSQ.localToWorld, yaw = character yaw + PI/2.
- Scaling a whole vehicle group (ep85 sweeper SW.scale 1.3) breaks all hand-placed camera keys and catch points made for the unscaled size -> decide the size BEFORE placing cameras.
- Brush spin angle must be a pure function of t (sum rate(t) over 0.04 s steps), never accumulated across frames (parallel render parts start mid-video).
- Town street (ep85): cameras on the cross street at |x| < 10 or on the road axis; a camera at x = -15 sits inside a house row (grey frame).

## 29. Lessons (Nov 30 run, ep86/ep87)
- Fresh container again (detached HEAD) -> `git checkout -q main && git pull -q origin main` then setup.sh. Renders ~4-5 min per pair of parts (~30 min/episode), stills ~1-2 s.
- Growing tower (ep86 car lift): 4 posts = unit cylinders scaled to the current top, ring beams + diagonals in one InstancedMesh with `count` = levels*4 (frustumCulled false), machine house rides on top = max(roof, platform + 8.5). The same LIFT group is moved to a far "Moon" set (x=6000, black BackSide dome, stars, earth with fog:false) and the platform rises out of the ground.
- Cloud layer the camera flies through: ~34 sprites (fog:false), opacity faded by distance to the camera (cam(t).p) so nothing washes the frame white; a camera above the layer looking at the platform (LookPlat) shows the "burst through the clouds" best.
- Two subjects moving fast together (lift + jet): put the camera relative to the platform (PlatW) and the jet relative to the platform too; keep HUD indicators away from where the gag passes (moved the floor counter to y=1700).
- Character that must touch a prop (attendant's elbow on the UP button): set the pose once at init, read the joint's world position and move the prop under it – far easier than tuning the arm.
- Drive-in film (ep87): 1024x512 canvas redrawn every frame as the screen texture (MeshBasic, toneMapped false): scrolling B&W street, 2D side/front cars, credits that scroll to a target line by a given word time, film grain. A 3D car "drives out of the screen" by starting behind the opaque screen plane (z<0); end the 2D version ~0.3 s before the 3D one crosses the plane (no duplicates) and aim the 2D car at the exact emergence point.
- B&W film cars: makeCar in grey/black + tail/indicator materials greyed; transparent glass (opacity ~0.3-0.4, depthWrite false) to show heads; heads lean out of the window (x offset) when they need to be seen.
- Credits/film close-ups: a 26 m screen needs the camera ~30 m away in 9:16 (fov 50) or the text is cut.
- Night lot: hemi 0.55, moon disc + stars, a SpotLight from the screen (flicker), 4 lamp PointLights (decay 1), a small PointLight over the action when faces must read.

## 30. Lessons (Dec 1 run, ep88/ep89)
- Fresh container had fahrschule missing but the repo present: `git pull` + setup.sh worked directly. Stills ~1-3 s, renders ~5 min per pair of parts.
- Painted line that grows behind a vehicle (ep88): sample the nozzle pose every 1/30 s per branch (hook+wrong, hook+right) into one ribbon with per-vertex alpha (4-component vertex colours + alphaTest) for dashes/gaps; show it with setDrawRange up to the current time (rewind works for free). Paint "on the car" = a ribbon along the car's roof profile, revealed by the nozzle's car-local z.
- A vertical nozzle arm on the car axis hides the car in every on-axis shot: shoot 3/4 from the side.
- Followers: hero/machine as arc-length functions (monotone keys) on shared polylines; machine s = hero s delayed in time (wrong) or in distance (right).
- Cable car (ep89): pivot group on the rope + swing group (rotation.x), car in gondola via GS.localToWorld; fly-out = ballistic from the gondola velocity (cartoon g = 30) blended to a landing point, then CatmullRom slide.
- 9:16 frames are narrow: a shot of a whole jump/flight works best from behind the take-off, looking along the flight line.
- DoubleSide banners read mirrored from behind: one-sided plane rotated to face the camera.

## 31. Lessons (Dec 2 run, ep90/ep91)
- Fresh container: repo present but detached HEAD and no fahrschule -> `git checkout -q main && git pull -q` then setup.sh. Stills ~1-3 s, renders ~5 min per pair of parts.
- Near-side traffic-light poles land in front of every front-facing camera (ep85 too): use a far-side mast-arm signal (ep90 `makeTL`: pole on the far corner, arm over the lanes, big lamps + halo) – visible from behind, out of the front shots.
- Inflatable squashing the car (ep90): clamp the castle's x-scale so its edge stays at the car side (+ tiny overlap, push the car 0.3 m, roll); in the "free" branch keep the natural scale and move the centre so it grows away from the car. Face = canvas texture on an extruded gable with planar UVs; swap textures for strain / happy / wink.
- Gift wrap over a car: sphere with vertex power 0.62 (superellipsoid) covers the corners; ribbons = tubes along the same superellipse; bow = two squashed tori + knot; tag = plane with lookAt(camera).
- Dance on the concert beat: beat = (t - (WT(seg,'Party') - 0.05)) / (60/118); squash/stretch + hop + sway, shrink with mono keys on the spoken "Boing / Pfff".
- Revolving door (ep91): door angle = precomputed integral table of a speed profile per branch (hook / wrong / right), each branch scaled so the car is exactly at the exit angle on the word it leaves (pure function of t, render parts stay consistent). Car in the quadrant: pos (RC sin a, RC cos a), heading a - PI/2.
- An opaque drum roof kills every top-down shot – use a ring roof + glass. A facade above the drum blocks the back half from above: put the facade BEHIND the drum (pavilion in front of the building).
- Co-rotating cameras outside a rotating drum pass through the building; a car-following top camera (fixed world offset straight above, inside the drum radius) works.

- Re-rendering one part after a fix: take the part name AND its range from done.txt (`grep 'epNN p05' done.txt`) – a guessed index overwrote the wrong part once. A camera inside a building that looks at something outside sees the wall: check that the line of sight passes through an opening for the whole shot.

## 32. Lessons (Dec 3 run, ep92/ep93)
- Fresh container: fahrschule missing, repo on a detached HEAD -> `git fetch -q && git checkout -q main && git pull -q origin main` then setup.sh.
- Long vehicle on a small roundabout (ep92): a real tractrix trailer barely swings on a 10 m ring. Fake a rear-steered module: lifter heading = trailer heading + keyed extra yaw `ex(t)`, axle = kingpin + LW*(sin hl, cos hl); solve ex so the blade line passes a chosen point (just in front of the hero) at the stop. Print key positions with console.warn (render.py shows them) instead of guessing.
- Object handed between frames (blade: lifter -> flight -> rotor slot): one pose function returning {p, q}; flight = cubic Bezier for p + slerp for q; rotor slot = makeBasis(X, Y=face normal, Z=radial). Things riding on it (car) = pose * fixed local offset.
- 9:16 vs. a 100 m rotor: the whole rotor at 150 m distance makes a car invisible -> car-following camera for the line, then the wide shot with a HUD ring around the car.
- Conveyor belt (ep93): belt position = integral of a speed profile per branch (precomputed table, pure function of t); texture offset.y = pos / tile; riders z = z0 - (B(t) - B(t0)). Far "teleport" set at x=6000 with its own background/fog switched when the hero is there.
- Cameras in a jam: every camera within ~8 m of the hero along the lane ends up inside the car in front/behind -> go above roof height (y >= 3.2) or over the belt.
- Sprites can't be oriented as speed lines (they always face the camera) -> thin MeshBasic boxes along z.

## 33. Lessons (Dec 4 run, ep94/ep95)
- Compute the camera AFTER placing the hero (HP) in update(): with `cam(t)` first, single stills used the stale HP (0,0,0) and the follow camera ended up inside the set.
- Giant appliance as a building (ep94 dishwasher): walls as slabs with a material array (inner face = tub steel), door = pivot group at the bottom edge (rotation.x 0 closed -> PI/2 lying flat = ramp; inner face becomes the top), rack = group that slides +z onto the open door. A fascia board + rubber strip curtain inside the opening hides the interior until the reveal.
- Dirt overlay: clone body/roof geometry with box-projected UVs, transparent mud texture (alpha blotches, no streaks - streaks read as wood grain), fade opacity to "clean".
- Shrunk car (scale 0.3) only reads as tiny when giant props (spoons/forks) are in the same frame - wide-ish telephoto, not a close-up.
- Round bore tunnel (ep95): mountain Shape with an absarc notch, lining = open CylinderGeometry with thetaStart/Length rotated X (theta -> (sin, -cos)), BackSide. A wall hole = cylinder patch with a transparent hole texture. Things on a rotating cutter head that must stay upright (hatch, driver) belong to the non-rotating parent.
- Car stuck on a rotating disc: hero matrix = HEAD.matrixWorld * basis(x, z, -y) offset, decomposed each frame.
- Renders ~5 min per pair of parts (~35 min/episode); stills ~1-4 s. Don't chain `cp` into /tmp with && before a commit (a failed cp silently skipped the runbook append).

## 34. Lessons (Dec 5 run, ep96/ep97)
- Real mirror road (ep96): `Reflector` from three/addons/objects/Reflector.js as a plane under a thin dark transparent glaze; wrap `onBeforeRender` to set scene.background to a sky colour during the reflection pass (GFX 2D sky leaves it null -> black) and hide the glaze/steam sprites there. Mark it noAO. Hide the makeLandscape ground (scene.children[before]) and build ground strips around the road so the mirror pit has nothing opaque at y=0 above it.
- Squash props under a drum: pure function of the drum z (scale.y = (R - sqrt(R^2 - dz^2))/h, flat once passed); the car flattens with smooth((carRear - drumZ)/2.2). A long roller body (9 m behind the drum) keeps covering a squashed car: speed it up after the squish before showing the pancake.
- applyCam's built-in drift (±0.6 m) shifts close follow shots noticeably: put close HC cameras ~10 m back or centre them with margin.
- A pill drawn after a bubble at the same height hides the bubble (OOPS bubble vanished) – end the pill first.
- Telescoping jet bridge (ep97): 9 nested boxes of length 13 spread evenly between the rotunda and the cab back (spacing (L-13)/8), yaw/pitch via Euler 'YXZ'; window strips with a scrolling canvas texture (offset.x = ±t*0.33 per side) = passengers walking. Cab pose {x, z, a, fl} blended between rest/search/car/plane poses; the car follows the cab while attached (centre = cab + n*(face offset + 0.93), heading = -(a - 2PI)).
- Object3D.lookAt then setting rotation.z can flip it upside down (Euler x/z = PI): use rotateZ() after lookAt.
- A car "inside" the fuselage: a dark cylinder-patch decal on the hull is enough – the hull wall hides the inner half of the car.
- Big props on top of a vehicle (the roller's chimney) can pass right in front of a close-up camera while it moves between keys. A still at the start of the shot looked fine, but the final video showed the chimney filling the frame. Check stills at the start, middle and end of every close-up and re-render only the parts affected (take the parts from done.txt).
- Metricool URLs: copy the SHA from `git rev-parse HEAD` output exactly; a mistyped SHA gives "not publicly accessible" (no post is created, check getScheduledPosts and retry).

## 35. Lessons (Dec 6 run, ep98/ep99)
- Fresh container: repo present on main but no fahrschule -> setup.sh directly. Stills ~1-4 s, renders ~5 min per pair of parts.
- Mountain pass (ep98): one heightfield HG(x,z) (wall at x<-5.5, flat road ledge, 27° slope down to a valley floor via smooth-max) as a vertex-coloured mesh (rock where the normal is steep); pines/ball/cameras all use HG. Snowball = lumpy sphere scaled from a mound ellipsoid (MOUND) to a ball (morph), roll angle = integrated dx/R table scaled so the final angle is a multiple of 2π (car ends upright); car = ROLL.matrixWorld * offset, nose poking out (offset R-1.2).
- Snow stream = ~100 puff sprites along a quadratic Bezier (outlet -> target), phase = (t*rate + i/n) % 1; reversed phase = the blower "slurp". A stream seen end-on reads as a column - shoot it from behind/beside the arc.
- "Blinking pile of snow": mound material emissive orange (0.3) + big additive orange sprites at the lamp positions - plain small sprites are invisible on white snow.
- Car parts poking through a snow mound (aerial) are a cheap way to show the car is under it; hide them in POV shots.
- Lying Christmas tree (ep99): stacked cones along local +y with env(y) radius, instanced baubles/bulbs + tinsel tube; tree group rotation.x = PI/2 + pitch (tip to +z, tip-down pitch rests the crown on the road). Car "in the tree" = TREE.matrixWorld * fixed local pose (basis: roof = tree -z), blended from the driving pose; at the top slerp to a nose-up pose. Seen end-on a lying tree reads as a green ball - shoot it from the side/3-4.
- Lorry cab side mirrors sit right between a front-left camera and the driver's face: check the line to the head (ep99 moved the camera more frontal).

## 36. Lessons (Dec 7 run, ep100/ep101)
- Fresh container: repo present on a detached HEAD, no fahrschule -> `git fetch -q && git checkout -q main && git pull -q origin main` then setup.sh.
- Built the two episodes in parallel: a forked sub-agent built ep101 (stills checked) while the main session built ep100; ep101 was queued for rendering as soon as it was approved. Saves ~1 h.
- Swing bridge (ep100): DECK group rotated about y (central pier); everything on the bridge (hut, keeper, cup, traffic light) is a DECK child, hero placed via DECK.localToWorld(lane, 0, z) with h = theta. Deck-frame cameras (DC/HD helpers) keep the shot stable while the world spins behind. At theta = 90° deck-local (x, z) -> world (z, -x).
- Cameras placed in deck-local coords can end up INSIDE a passing ship once the deck has turned (white frame): check the world position of deck cameras against the ship lane.
- Tall ship: square sails must be braced (~0.75 rad) or they read edge-on from the side; sails = PlaneGeometry with a bulge in z.
- Kokoro timing: "Click. Green light. And off you go, flag flying, tea in the cup holder." -> align_timings mis-assigned the last phrase; fixed by index from the 50 ms envelope.

## 37. Lessons (Dec 8 run, ep102/ep103)
- Fresh container again: repo on a detached HEAD, no fahrschule -> `git checkout -q main && git pull -q origin main` then setup.sh.
- A forked sub-agent built ep103 completely (stills + queue) while main waited; then main built ep102. Fork runs synchronously (~20 min), so start the fork first and plan the other episode meanwhile is not possible – budget ~20 min + own build.
- Chair lift (ep102): one loop coordinate q (up line, summit bullwheel, down line, valley bullwheel) -> linePos(q); all chairs at q0(t) + i*SP so a time jump in the right branch (cut to the summit) moves every chair consistently. Car on the chair = CH0.localToWorld(0, -HANG, -2.15); scoop = blend from the parked pose with a little hop.
- Seen from behind, a chair's backrest hides the riders: put the camera ABOVE the backrest top (line-of-sight check) or in front of the chair, high, looking down past the riders to the chair behind (selfie shot).
- Near the valley station both rope lines are at seat height: any camera within ~5 m of x = ±3 gets a chair in the foreground. Keep slope cameras on the far side (x < -10).
- A discontinuity between "attached to the chair" and the free path shows as a ghost (motion blur): start the free path exactly at the attached pose (computed at init from chairPose at the detach time).
- From ep103 (fork): WT prefix traps on one-letter words ("A" matches "across"/"And"); frozen states must be pure functions at a fixed time (parallel parts); a Gaussian bulge on a per-frame tube = car squeezed through a pipe; a full vertical loop must be centred exactly in 9:16.

## 38. Lessons (Dec 9 run, ep104/ep105)
- Fresh container again (detached HEAD) -> `git fetch -q && git checkout -q main && git pull -q origin main` then setup.sh.
- Both episodes were built by two forks launched in the SAME message (they run concurrently, ~20-25 min each); main only finalises/publishes. Brief them with the full story beats; both queue jobs, only start watchdog.sh if `pgrep -f watchdog.sh` is empty.
- render.py serves on a fixed PORT 8765: parallel stills need `PORT=87xx bash sheet.sh ...` or the servers clash.
- Transparent hero glass makes the roof look like a floating lid in wide shots: swap to clear glass only for driver close-ups.
- Driving over a vehicle (ep104 ramps/roof): dense 3D polyline + pose from points ±1.38 m along it (axles) -> height/pitch from the wheel contacts. Deck -> ramp flip: rotation.x 0 -> PI + asin(h/L) so it swings over, not through the body.
- Spinning prop that must hit a moving car exactly (ep105 barrier): integrate the rate table (DT 0.005), scale one segment's rate by f with the 2πk that keeps f closest to 1 so θ(tCatch) = target; same for release/stop angles. Car-to-tip attachment computed once at init.
- Small flying car over a wide town: camera key "look at the hero from a fixed point" (`HL = (p,fov) => t => [p, HP, fov]`) keeps it centred in 9:16.
- WT trap: 'The' matched "Leaving the car park" -> pass k.

## 39. Lessons (Dec 10 run, ep106/ep107)
- Two forks in one message again (ep106 ~26 min, ep107 ~18 min incl. stills, commit, queue, thumbnail); separate stills ports (PORT=8771/8772); the first fork to queue starts watchdog.sh, the second sees it running.
- mix_ep.py `meta.organ` now also takes a list of ranges (carousel organ music in several parts, ep106).
- A towel "sail" stretched between open doors cuts through the car body: hoist it on a mast through the sunroof instead (ep107).
- Keep scripts tighter: ep106 came out 76.5 s even after trimming – aim for ~6 short lines in wrong2/3 and right3-6.

## 40. Lessons (Dec 11 run, ep108/ep109)
- Two forks in one message again (ep109 ~18 min, ep108 ~23 min incl. stills, commit, queue, thumbnail); renders ~2 parts per 4 min with 2 runners -> both episodes done ~75 min after queueing. Schedule the first finished episode immediately.
- Keep STATE/IDEAS edits uncommitted while forks push: `git stash && git pull --rebase origin main && git push && git stash pop` around the media commits.
- Car train (ep108): a train that is faster than the hero makes the car slide BACKWARDS along the deck (wheels spin forward) – reads better than "racing ahead". Wagon-gap thuds timed by hand from the envelope.
- Canal lock (ep109): keeper close-ups from the lock edge get the stone wall in the bottom of the frame – acceptable, but raise the camera if it matters.

## 41. Lessons (Dec 12 run, ep110/ep111)
- Two forks in one message again (ep110 ~15 min, ep111 ~20 min); both episodes rendered ~55 min after queueing.
- Hero car colour must contrast with the big vehicles it rides on: ep111 fork picked a white car on white/grey decks and a blue wagon 2 -> main switched it to yellow before the ep111 parts started (only safe while none of that episode's parts is done/running). Check the hero colour vs. every vehicle/platform in the stills.
- The finalized mp4 lands in epNN/out/ (finalize4.sh cds there).

## 42. Lessons (Dec 13 run, ep112/ep113)
- Fresh container: repo on a detached HEAD, no fahrschule -> `git checkout -q main && git pull -q` then setup.sh. Two forks in one message again (~20 min each incl. stills, commit, queue, thumbnail).
- Analytics: TikTok per-video metrics = getAnalyticsDataByMetrics with TKPO01 (date), TKPO05 (caption), TKPO07 (views), TKPO08 (likes), TKPO09 (comments).
- espeak reads a lone "VIP." as "vip"; "VIP guest" gives V-I-P – test tricky words with espeak-ng before TTS.
- Sliding-puzzle shuffle (ep112): several holes, each round every hole takes one unused neighbouring tile; one planner hole steers the hero by searching outward from its target cell; geometric round lengths = speeds up.
- Robot rail/head between camera and car hides the car: shoot from above or a driver-seat POV (hide the hero, draw the windscreen frame in the HUD).
- Giant ball rolling at the car (ep113): camera at the lane side ~2.5 m off the car line, telephoto fov 26-28, 12-16 m in front -> car in front, ball beside/above it. Straight in front, the car hides the ball.
- Hill street: one smooth height function HG(z) = G*(softplus(z+130) - softplus(z-80)) for road, houses, stalls, cameras -> flat plaza at the bottom without seams.
- "EXAM PASSED" stamp can cover the final gag prop (hard hat on the roof): frame the car lower.
- mix_ep.py has no click/clank cues (use pop/ding). align_timings.py can make timings worse – keep its result only where it beats the envelope.

## 43. Lessons (Dec 14 run, ep114/ep115)
- Two forks in one message again (~18 min each incl. stills, commit, queue, thumbnail). ep114 fork kept its hand timing fixes in `ep114/fix_timings.py` (rerun it after any TTS re-run, before timeline2).
- mix_ep.py has new `toot`, `toot2`, `chuff` cues and a `chuff` bed (steam train, ep115).
- Picking from IDEAS: skip items that would repeat a recent gag (car-carrier wagon ramp ≈ Q96 cake float / Q103 car train) and take the next fitting one; note it in IDEAS.

## 44. Lessons (Dec 15, first FORMAT 3 episode ep116/Q111, built live with the user)
- Length: even trimmed, Q111 came out 47.7 s at Kokoro speed 1.12 (`SPEED=1.12 python3 tts.py epNN`). Write shorter (wrong2/wrong3 one line each, right2-6 two to six words) to hit 40-45 s.
- ep116 keeps its hand timing pads in `ep116/fix_timings.py` (run ONCE after tts, before timeline2 – running it twice doubles the pads).
- DoF (BokehPass) turned the transparent 2D sky black – fixed in common.js; mix_ep.py brand() buffer was too short for the sad motif – fixed; new `vacuum` bed.
- Examiner mascot reads well bottom-left; the red WRONG vignette + smoke can make the frame milky/pink – keep smoke light in wrong-part close-ups.

## 45. Lessons (Dec 15 evening run, ep117/Q112, second FORMAT 3 episode)
- ep117 has a reusable cartoon crowd: `makePerson({skin, shirt, pants, hair, hairStyle, chef, sunhat, beanie, glasses, tache, tie, bag, plant, ...})` + `pose(u, {pos, yaw, sit, walk, armL/armR [raise, forward], mood: happy|shock, roll, ticket, squash})`. People leaning out of a car window = whole person rolled ~55 deg about the hip (a head/arm alone looks detached).
- Reusable high-speed train: flat walls with a door notch + `loft()` roof/nose, sliding doors, LED sign, window texture swap for waving passengers. Train moves as one group; the countryside is just a camera cut further down the same track (x 200..600).
- "One neat line": give each person a merge time at one merge point and back-solve the start time (EX table) -> evenly spaced queue from any seat.
- Loop: the outro lands every actor in the state of t = 0 (loop time lt = t - TOTAL for the walkers) and the camera ends on CAM0; compare stills at TOTAL-0.01 and 0.
- EXAM PASSED stamp sits at y ~760, so the final gag prop must be at y >= 900 (raise the camera look target).
- `python3 timeline2.py ep | head` dies with BrokenPipe; harmless, the file is written first.

## 46. Lessons (Dec 16 run, ep118/ep119)
- Two forks in one message again (~14-20 min each). Give each fork its own temp folder (/tmp/epNN/): shared /tmp file names overwrote each other.
- Big vehicle with you on it (ep118): keep the vehicle fixed at the origin and move airport/sea/clouds/beach past it -> simple cameras. Into the hold: camera |x| <= 1.3, y <= 2.4 or the tail edge hides the loadmaster.
- Red car paint washes out to pink: envMapIntensity ~0.45, clearcoat 0.45, metalness 0.05.
- Cut render parts on whole frames (round(F*i/13)/30), else a few frames are lost.
- A wheel rolling at the camera is edge-on and hard to read (ep119): start face-on, curve into the lane, show the empty slot from the side. Slot angle = path length at the hero / R.
- Seaside sets: `"hills": false`, otherwise LOOK2 hills hide the sea horizon.

## 47. Lessons (Dec 17 run, ep120/ep121)
- `WT('hook2','The')` matches "Then," -> k=1. Print every WT word against timeline.json (regex over the scene source) before the first stills.
- Underwater scenes in GFX mode (ep120): switch per frame when camera y < 0: `GFXOPT.sky2d/clouds/fogSky = false`, gradient BackSide sphere around the camera, fog colour = its middle colour, aqua sun/hemi, additive light shafts, shimmering ceiling plane.
- Glass dome: half shells concentric with a round hull turn out of the hull (no hinge needed). Sea planes are cut inside the dome with a shader discard; from inside, a water shell just outside the glass hides the gap below the horizon. Keep glass opacity <= 0.06 and shine <= 0.17 or the car goes pale.
- Surface -> underwater: do it as cuts, not one long shot.
- Fish/bubbles near the camera: scale to 0 below ~9 m.
- A fin that waves at the camera must be rolled flat side to the camera (Euler order ZYX, roll first).
- Crane (ep121): one spreader key list in train-local coordinates (x, y, z, yaw), slew/boom/rope solved from it; car and props copy the spreader pose. Train = one group at X(t), cameras in train-local coordinates.
- Caption sits at y ~1185: aim the camera ~1 m higher so the car falls below it.
- sheet/stills output path must be absolute (the scripts cd into fahrschule).
- A far "parked" big creature leaves loose fins in the frame: hide it until its shot.
- makeLandscape farmhouse roofs were broken (upside-down red triangles); fixed in common.js (proper gable). ep121 was re-rendered with the fix.

## 48. Lessons (Dec 18 run, ep122/ep123)
- Two forks in one message again (~19-20 min each incl. stills, commit, queue, thumbnail). Renders ~1.7 s/frame per runner.
- Kokoro squashed "Then, a gust of wind" / "Easy. Brake hard" -> WT up to 1.8 s off; ep122/fix_timings.py (phrase spans, no pads) – run once after tts.py.
- Right branch as continuation: `EF(t) = REW_TARGET + (t - tRew1)` keeps everything relative to the hero consistent at the rewind.
- Kite tethered to the car: side-behind camera (hero + (11, 4.5, 15), look hero + (0, 6.5, 1.5), fov 56); moving shots of lifted car + kite look at their midpoint.
- Props sticking out of a tent door must sit fully outside the fabric. Hide oncoming traffic in side shots.
- If the scene changes after jobs have started, requeue the parts that were already running (a .ts only appears complete at the end of a job).
- 9:16 at ~35 m is only ~17 m wide: a 29 m crosswise deck + cranes needs a shot along the deck axis from 55 m+.
- Seesaw deck as exit ramp: rotation.z = θ, centre at DL·sin θ; slerp the car from deck-local to ground pose over ~2.6 m.
- "Every lane clears" reads only as one stagger wave starting on the word. Hide wrong-branch props (real bridge, gantry) in the other branch.
- Escort cars with additive blue halos near the camera tint the frame purple: park them behind the subject.
- make_thumb's ring is yellow (no colour parameter) – fine.

## 49. Lessons (Dec 19 run, ep124/ep125)
- Two forks in one message again (~23 min each incl. stills, commit, queue, thumbnail). Renders ~2.5 s/frame per runner.
- Garage-door gag (ep124 tram): stow the ramp inside the floor slab (extend first, then tilt) – a ramp folded up in front of the door hides the opening.
- Dollhouse interior shots of a vehicle (roof hidden) also need opaque bellows boxes and the overhead wire hidden. To see a car inside a vehicle through side windows, keep the camera low (3-4 m); glass opacity 0.07 (0.2 makes a red car pink).
- Props hit by a swinging object: place them at init from the object's pose at the hit time.
- ep124/fix_timings.py and ep125/fix_timings.py: run once after tts.py, before timeline2.
- Pointed ship bow (ep125): shift each hull cross-section point forward with its height (x += rk(x)*(y-1)); a rounded plan alone looks like a drum.
- WT trap: 'ice' matches "icebreaker" first -> pass k.
- Line-to-target camera (hero in front, far subject behind): keep the camera height relative to the hero small (back 36, up 12); up 22 dropped the hero out of 9:16.

## 50. Lessons (Dec 20 run, ep126/ep127)
- Two forks in one message again (~19-22 min each incl. stills, commit, queue, thumbnail).
- `WT()` drops hyphens before matching: "snow-plough" must be looked up as 'snowplough'.
- mix_ep.py has new `sleigh`, `trainhorn`, `trainhorn2` cues (ep127).
- ep126/fix_timings.py and ep127/fix_timings.py: run once after tts.py, before timeline2.

## 51. Lessons (Dec 21 run, ep128/ep129)
- Two forks in one message again (~25 min each incl. stills, commit, queue, thumbnail). Both scripts came out ~66.5 s – write shorter.
- Indoor hall (ep128): thick outer wall boxes + glass roof (noAO, no shadow) with steel beams = striped sunlight; keep cameras below roof height (y < 11.5) or the beam grid lies over the frame.
- Carousel/loop road (ep128): one `beltAt(q)` (stadium of straights + semicircles) drives belt ribbon (texture offset.x = -B/tile), kerb, luggage and car; solve the belt-speed gains so the car is at a chosen q on a chosen word.
- Cartoon arm stretch (ep128 `aimArm(u, i, target, maxS)`); `pose()` must reset arm scale every frame. Rubber flap curtains read better sliding apart than swinging out.
- A long vehicle doesn't fit a side view in 9:16: front, rear-3/4 or telephoto front shots (ep129 hovercraft).
- Inflating skirt (ep129): one tube along a rounded rectangle with a morph target (flat -> fat) + matching lift; same trick for a growing lifebuoy.
- Sea material: roughness ~0.75, envMapIntensity ~0.35 (ep120 values give white sun glare looking into the sun).
- Right branch travelling to a destination: more speed, and keep the destination beach just under the stop point. ep128/ep129 fix_timings.py: run once after tts.py.

## 52. Lessons (Dec 22 run, ep130/CR1 ep131)
- Two forks in one message again (ep130 ~22 min, ep131 chain ~33 min incl. the new fmt="chain" branch); renders ~2 parts per 4-5 min, both episodes done ~75 min after queueing.
- finalize4.sh takes >5 min (2-pass encode): run it with nohup in the background and poll, or the tool timeout kills pass 2 and leaves a truncated mp4 (Q125 came out 9 s once -> always ffprobe nb_frames before publishing).
- Camera near plane is 2.0 m: props closer than ~2.5 m to the camera are silently clipped.
- sheet.sh contact sheets squash close-ups; read the single still in epNN/stills/ before re-framing.
- A follower that must never overtake (train catching the car): key it as leader + shrinking gap (carX + GAPM(t)), not as a separate curve.
- ep130/fix_timings.py: run once after tts.py, before timeline2.

## 53. Lessons (Dec 23 run, ep132/Q126 + CR2 ep133)
- Two forks in one message again (ep132 ~31 min, ep133 ~26 min incl. stills, commit, queue, thumbnail).
- Glass ball (ep132 snow globe): ShaderMaterial with `clipping: true` + the three clipping includes and `renderer.localClippingEnabled = true`; fresnel rim (alpha ~0.9 at the edge, or the glass vanishes in front of white/red) + fixed view-space glints. A world clip plane at the base floor lets the ball grow out of / sink into the floor.
- Falling snow near the camera: custom points shader fading flakes within 4-10 m of the camera (PointsMaterial gives white blobs on the lens).
- Cameras below the base of a held prop only see its underside; market stall/house rows at |x| 7-20 swallow street cameras -> shoot from ~16-17 m above the path. Additive glow sprites > ~1 m wash a car white in close-ups.
- Final gag prop between EXAM PASSED stamp and captions: screen y 880-1100.
- `Object3D.lookAt` on a child of a just-moved parent needs `parent.updateMatrixWorld(true)` first. White cartoon eyes on snow need a dark rim (ep133 makeEye `rim`).
- A tiny object (8 cm flake) can't be followed closely: fixed tracking camera + additive glow + HUD ring "THIS ONE".
- Chain loop window LT: start it just before the last state change (ep133 tNose - 0.5), not earlier, or moving end props break.
- mix_ep.py new cues: horntune, hornchorus, bigbell, spray, bigsneeze, rumble. ep132/ep133 fix_timings.py: run once after tts.py.
