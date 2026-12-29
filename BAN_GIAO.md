> **2026-12-30 City review links** — Open /v2/?edition=gpt&view=city to inspect
> the roofs or append &street=35952560 to start on Tran Phu in the Hoi An preview.
> Saved appearance and the earned city remain independent of these camera links.

> **2026-12-30 Static street review** — Offset individual walking cycles even with
> motion disabled. Keep eave planting broken into clusters to preserve shop visibility.
> End walls on the southern illustrative street have shuttered side windows and a
> continuous foundation. Existing live references and map extents remain unchanged.

> **2026-12-30 Street-height review** — Check the differences at eye level. The first
> production pass exposed hollow slab edges, identical tree forks and too few street
> activities. Retain the slab to ground level, varied planting, shop displays and
> map-aligned walkers. Lamp spill shares the contact texture. Cache the eave ties too
> so that switching a weather or preview setting cannot erase the hanging flowers.
> Signs identify generic wares only. Do not infer a business or an address from them.

> **2026-12-30 Old town streets** — The mapped preview now starts above Tran Phu.
> Use the street picker to see all ten named streets from inside the walking corridor.
> The guide links six additional panoramas near these camera stops. See
> docs/HOI_AN_PARCELS.md for dates and interpretation. Preserve both the road margin
> and the interiors of holes in clipped footprints. New doors, shutters, galleries,
> lighting, trees and suspended lamps are display objects. Never use them as sites.
> Polygon UVs follow the ridge. Reuse shared colour and relief sheets and keep
> positions at full precision when batching. The shadow camera follows the viewing
> area in discrete steps. Test roof view, street view, light changes, earned mode and
> both riverbanks. The preview has 1,996 polygon shells after clearance in an empty
> city fixture. Counts vary with reservations and do not represent earned buildings.
> The three named peripheral districts still need separate source coverage.

> **2026-12-30 Riverfront browser review** — A fast sequence of light and viewpoint changes
> showed stale reflections when every frame qualified for a shadow update. A deferred
> reflection now gets the next frame, even when shadows are due again. Sky-only changes
> update the current scene in place. Keep the opening message until the first render.
> The Hoi An preview opens at An Hoi. Earned progress retains its original district view.
> Measure quay setbacks from the edge of the displayed path. The old 0.75 centreline
> threshold barely cleared the 0.745 half-width and hid most detailed timber bays.
> Keep the original roof selection. Validate both launch and sampan views. Bare
> polygon walls share material buffers and skip clipping only for contained rectangles
> inside certified convex parcels. Positions, map date, credit and saved state stay fixed.

> **2026-12-29 Riverfront follow-up** — Use docs/HOI_AN_PARCELS.md for five dated
> viewpoints and observed versus inferred details. Compare the An Hoi crossing looking
> north, Chua Cau looking upstream, the sampans and the south garden with the new controls.
> Most of the south bank lacks source outlines. Its illustrative fronts use the street axis,
> with two omitted at the western return to respect mapped buildings. Retain protected lots,
> the crossing street and neighbouring roofs. Never add them to collected buildings.
> The map, stored plans, immutable anchors, light count and pixel density are unchanged.
> Shared indexed river geometry uses linear byte colours. Bridge lanterns and warm panes
> reuse the sky clock. Only the mapped river gets the broken reflection shader.

> **2026-12-29 Hoai riverfront** — Web-native Three.js per the updated brief.
> OSM 35952574, 1281365649 and 1281365650 carry the raised deck. Keep 160628026 as road.
> Both shores share the deck endpoints. Use the existing map version and projection.
> The 2023 photo shows parallel crests, not a gateway across the path. Research and
> inferred dimensions are in docs/HOI_AN_PARCELS.md. No imported image or external model.
> 29 open boats, 3 covered launches, 2 lawn groups and 4 abstract carvings. Existing
> animated boats remain. Shared geometry, per-scene materials, no new light or render pass.
> The inlet and eastern bend avoid submerged mapped houses. The preview and empty progress
> fixtures kept their inputs and 1,996 / 2,083 native house records. Only the actual Chua Cau
> way intersects water in the progress fixture. No change to placement, commands or storage.

> **2026-11-15 polygon-native context:** restore original OSM building way outlines.
> All2660 existing IDs match the new retrieval; append closed outlines/way versions, retaining
> original centres/envelopes/yaw/levels, old map version, recorded plots/sites and event history.
> These are building footprints, not cadastral land parcels. Sources: docs/HOI_AN_PARCELS.md.
> Reopened official Dec2021 Nguyen Thai Hoc106 and Tran Phu19 panoramas; viewed/rotated the
> frontage/street relation. Old Bach Dang community360 now unavailable; no fresh-view claim.
> Native context subtracts road/walking corridors, protected lots and earlier native neighbours.
> Polygon paving/walls, recessed timber bays, clipped pitched roof/ridges and supported galleries
> replace rectangle fitting. Courts/heights remain interpreted. Old earned kits and dated99/103
> profiles retain their path, including legacy visual fitting; do not claim every kit is converted.
> Geometry merges by material; two-layout cache avoids repeated clipping on stage changes.
> No new frame-time polygon work, actors/lights/passes or reduced pixels. FPS remains deferred.
> Validation:1,953 full-suite passes, zero failures, one expected skip; three cross-checks pass.
> Focused22 plus16 doc guards pass; lint/build pass. Both scene fixtures preserve input and
> source records, have finite geometry, clear native outlines and reuse the layout cache.
> Fixtures:2,083 progress/1,996 preview native houses, merged into10 material meshes each.
> Local overview, rotated street close-ups, retained99 frontage and35/70-percent previews pass,
> with zero captured browser errors. Final production verification follows push.

> **2026-10-28 street clearance repair:** fix models crossing roads/walking margins.
> Same source road IDs/points/version;61 retained OSM road tags added. Carriageways, low paved
> margins, kerbs and open/lowered intersections replace uniform paving strips. Source sidewalk=no
> uses flush margins. Widths remain interpreted; see docs/HOI_AN_PARCELS.md.
> Full emitted model bounds include roofs/awnings/steps/owned props. Display X/Z fit contracts
> about unchanged anchors before instancing; context also avoids other display envelopes.
> Unusable context/illustrative houses are omitted; saved buildings/sites/history remain.
> Actors stay upright/full-sized; trade goods use the owner fit. No added frame-time collision
> work, light/pass or reduced pixels. Source building envelopes and event facts unchanged.
> Deep illustrative kits may compress; a legacy anchor inside a corridor remains protected
> rather than moved/erased. This cannot certify every historical placement collision-free.
> Validation:1,950 full-suite passes, zero failures, one expected skip; three cross-checks pass.
> Focused35 (including docs), lint/build pass. Two full emitted-scene fixtures with street life
> retain input and finite matrices, with zero corridor overlaps. Local overview, close fronts and
> 35/70-percent construction previews pass without captured errors. Production check follows push.
> Actor fit offsets are cached per pose tick; FPS remains deferred.

> **2026-10-28 shared mapped housing stock:** extend the remaining displayed context houses.
> Heritage Centre shop-house/architecture records and dated Duc An interior precede geometry.
> Sources and uncertainty: docs/HOI_AN_PARCELS.md. No whole-city exact-replica claim.
> Four reusable hollow assemblies add linked roof ranges, open courts, galleries, timber fronts,
> upper shutters, gables, ridges, thresholds and paving. Keep named/merchant profiles unchanged.
> All2,660 source centres/widths/depths/yaw remain;37 explicit way-level floor tags added from
> retained OSM snapshot. Missing heights/individual identities remain interpreted.
> Shared instanced wall/roof/timber/floor roles; bounded fine roofs/frontages only. No per-house
> simulation, light/pass/pixel change. Existing saved buildings/sites/history/credit stay.
> Validation:1,949 full-suite passes, zero failures, one expected skip; three cross-checks pass.
> Lint/build pass; both progress/preview produce finite shared vertices/matrices and unchanged
> input. Local overview/close views render without captured errors. FPS remains deferred.
> Final production verification follows push. No focus session/build plan created.

> **2026-10-28 dated Tan Ky neighbour facades:** photo/address checks before modelling.
> Official Street View Dec2021, camera106, shows103 Reaching Out (not camera address).
> Ha Gia owner frontage Sep2023 at Maps99 supplies the99–99A group; subdivision remains uncertain.
> Historical heritage lists corroborate99/103, not present tenant identity. Never merge old/new
> business names into a timeless claim. Sources and map-anchor limits: docs/HOI_AN_PARCELS.md.
> Two dedicated static facade profiles replace generic context: tall recessed pale103 with blue
> shutters/cornice and ochre99–99A balcony, shaped window surrounds, steps and recessed shop.
> Fixed compressed display widths, original context centres/yaw; omit profiles on protected-lot
> collision. Old accepted buildings, sites, history, targets and city projection facts stay.
> Source inspector adds two read-only close-view buttons and dated image links; no new city mode.
> Existing material-batched instancing stays; no actor/light/render pass or pixel change.
> Balcony holes and arch mouldings use two small reusable static extrusions, not square strips.
> Source-facing paving joins the mapped street. No real focus/build plan created; FPS deferred.
> Validation:1,949 full-suite passes, zero failures, one expected skip; three cross-checks pass.
> Focused55, doc, lint/build checks pass. Finite/positive geometry, fixed dimensions across preview
> modes, input immutability and occupied-lot omission checked. Browser close views pass, zero errors.
> Source links verified to the correct pano/listing; Google99 gallery can reset to its first photo.
> Final release verification follows push.

> **2026-10-27 Tan Ky block follow-up:** dated imagery and heritage text precede geometry.
> Maps front photo Beat “Baccio” Lipp: capture Mar2023/panel Apr2023, confirmed101 Nguyen Thai Hoc.
> Two3D Solution community360s: capture Jun2019/panel Jul2019, neighbourhood fronts and Bach Dang.
> Do not call the visible Tre Tre building Tan Ky; the exact present rear frontage is unverified.
> Heritage Centre2016 and heritage portal2010 guide timber panels, upper door/ceramic vents,
> stone footings, light wells and linked roofed ranges. Sources/limits: docs/HOI_AN_PARCELS.md.
> Parcel Tan Ky kit now has a hollow shell, horizontal timber fronts, loft vents, exposed court
> gallery/brackets and a practical rear doorway/threshold. Legacy grid kit remains byte-for-byte
> equivalent in staged draw output; footprints, saved centres/sites and minute accounting stay.
> Up to10 mapped context houses within the Tan Ky block gain separate roofed ranges, open courts,
> narrow galleries and differentiated front/rear surfaces inside original envelopes.
> Context variants are original interpretations, not exact replicas of unverified addresses.
> Static material-only mapBlock batches retained; no added actor/light/pass or reduced pixels.
> Validation:1,949 full-suite passes, zero failures, one expected skip; three cross-checks pass.
> Focused55 checks, lint/build and document checks pass;72 legacy stage outputs unchanged.
> Other parcel outputs/footprints unchanged. Ten context shells have finite positive geometry,
> input unchanged. Browser front/court/35-to70% preview checks pass, zero captured errors.
> Production verification follows push. FPS stays deferred. No focus/build plan created.

> **2026-10-27 three-street art follow-up:** survey first, geometry second.
> Reopened/rotated official Google Street View Dec2021 Tran Phu19 and Nguyen Thai Hoc95;
> inspected3DSolution Bach Dang community360 (capture Jun2019/panel Jul2019) in two directions.
> Heritage Centre shop-house and historic street-plan texts cross-check the architectural language.
> Dated sources and limits: docs/HOI_AN_PARCELS.md. No current complete frontage census claim.
> Render-only street-facing timber bays, thresholds, upper shutters, masonry cornices/galleries,
> varied awnings and roof channels enrich a bounded subset of the existing mapped background.
> At most72 nearest envelopes per corridor; all2,660 context envelopes remain available.
> Bach Dang gets connected paving, capstone joints, low quay face, tree openings and short
> capped mooring posts spaced by distance. Bank/water offsets remain illustrative, not surveyed.
> Dedicated mapBlock batching retained; no extra actors, lights, reflection passes or pixel changes.
> Old building/site coordinates, accepted plans, exact credit and historical replay stay unchanged.
> Preview/progress, detailed monuments and workers retain their existing paths. No FPS run.
> Validation:1,949 full-suite passes, zero failures, one expected skip; three cross-checks pass.
> Focused55 checks, lint/build and finite positive geometry/input-immutability smoke check pass.
> Browser confirms street navigation, close zoom and35/70% construction preview, zero captured errors.
> No focus session or build plan created. Release verification follows push; FPS remains unmeasured.

> **2026-10-27 map-context follow-up:** production visual check found the640-house cap left
> hollow-looking blocks. Use up to2,660 source envelopes via a dedicated static instanced-box
> kind, grouped by material rather than detailed-part cells. No extra actors/lights or FPS run.
> Lint/build and55 focused checks pass; fresh browser context visible with zero captured errors.

> Last update: **2026-10-27 — ONE MAP-LED HOI AN WORLD; STANDING AUTO-RELEASE AUTHORIZATION.**
> User explicitly authorizes future completed work to commit/push main/update GPT production
> without another per-commit question. Verify Ready and the live version. Memory note saved.
> User makes expanded Hoi An the sole main direction, merging old/regional/parcel samples.
> Reopened/rotated Google Street View Dec2021 Tran Phu; official map/UNESCO source limits recorded.
> Public OSM snapshot:30 road segments,8 monument references,2,660 building envelopes, dated2026-10-27.
> One regional preview/progress UI now uses all upgraded parcel-only kits; no old/future/sample selector.
> New mapped choices persist site.version2/mapVersion1 under the existing workVersion2 contract.
> Version1/grid replay and historical building objects/positions remain; no timer/store/SQL migration.
> Fixed monument collisions never clone/relocate into version1 fallback. Exact completed credit stays.
> World context is render-only; mapped earned monuments replace matching reference illustrations.
> Native pixels/lights/maps stay.2,660 lightweight static context houses max; FPS remains deferred.
> Source limits matter: point/envelope anchors are not cadastral parcels; heights/roofs/water stylised.
> Thanh Ha/Kim Bong/Cam Thanh await proper survey; do not claim all of Hoi An is reconstructed.
> Validation:1,949 full-suite passes, zero failures, one expected skip; three cross-checks pass.
> Focused55 data/art/doc checks pass; browser source/road/stage/placement/cancel checks pass.
> Focus has zero canvases; no captured browser errors. Dense-map framing now accounts for
> surrounding model/context bounds and raises obstructed approaches. Final release verification follows push.
> Context JSON is lazy-city-only; selection preserves base-city identity, avoiding full rebuilds.
> No real focus session or synthetic construction plan is created during UI checks.

---

> Last update: **2026-10-26 — PHUC KIEN PARCEL KIT AFTER DATED PHOTO SURVEY.**
> User requested implementation; old buildings/previews preserved, FPS deferred.
> Maps confirms 46 Tran Phu; gate photo Olga Salih Apr2025, court MANH NGUYEN HUU Jul2024.
> Street View entry returned a flat image; no continuous/rotated panorama claim.
> Heritage Centre 2018 study supplies three axial halls, galleries and successive courts.
> Source/date and compressed-proportion limits: docs/HOI_AN_PARCELS.md.
> New-parcel-only kit: pink three-arch gate, central arched tower, tiered green roofs,
> cream surrounds, three open transverse halls, side galleries, bonsai and static water garden.
> Shared five-volume footprints drive model/placement/construction. Legacy kit is unchanged.
> Existing roof accepts an optional glaze palette; default calls preserve previous output.
> Saved sites/positions/dimensions/history and 200 completed-focus-minute target remain.
> No new light/Reflector/animation loop, native pixel or scheduling change; FPS not measured.
> Validation: full suite 1,946 passes, zero failures, one expected skip; three cross-checks pass.
> Focused 52 checks, lint/build pass. Fifty legacy and 45 other-parcel stage outputs are identical;
> all 50 parcel-stage outputs are finite/read-only. Browser checked front/courts, stages 35/70%,
> site switch/cancel and zero captured errors. No real focus or building plan was created.

---

> Last update: **2026-10-26 — QUAN CONG MIEU PARCEL KIT AFTER VERIFIED STREET SURVEY.**
> User explicitly requested this monument, old buildings/previews preserved, FPS deferred.
> Research preceded geometry: official Google Street View Dec 2021, rotated, pano
> T_eBl61PBpUdwnLuU1HdkQ; frontage photo Sep 2019 corroborates. Camera address19 != monument24.
> Rejected a mislocated community courtyard and an unverified interior photo from the Maps listing.
> The 1991 four-page monument dossier supplies the three-bay street block, court/galleries,
> rear transverse hall and inventory; contemporary context is cross-checked with heritage sources.
> Source/date limits: docs/HOI_AN_PARCELS.md. No current measured-replica claim.
> Only new-parcel Quan Cong geometry changes: four shared footprint volumes, open street passage,
> round green lattice windows, hinged painted timber doors and paired door eyes, glazed crests,
> rear ritual table, static bell/drum/urn. No deity likeness or festival is invented.
> Legacy geometry and all saved sites/areas/orientations/history remain; cost stays300 completed minutes.
> Native pixels/lights/render scheduling unchanged; no new FPS run or speed claim.
> Original procedural art only; no reference image asset in the app.
> Validation: 1,946 full-suite passes, zero failures, one expected skip; three cross-checks,
> 52 focused checks, lint/build pass; 50 legacy heritage/stage outputs match previous HEAD.
> Browser checked old/parcel samples, circular proportions, courtyard, phase slider, site switch/cancel;
> zero captured errors. No focus or test building plan was created.

---

> Last update: **2026-10-26 — QUANG TRIEU PARCEL COURTYARD AFTER DATED 360 SURVEY.**
> User's continue accepted the prior Quang Trieu proposal; FPS remains deferred.
> Maps verified 176 Tran Phu, Hoi An (not the namesake in HCMC). Entrance community panorama:
> KTSMAP Bui Hai Giang, Nov 2024; courtyard panorama: Jan Reher, Mar 2024, opened and rotated.
> Sources/date limits and primary heritage references: docs/HOI_AN_PARCELS.md.
> Only new-parcel Quang Trieu kit changes: open three-bay sanctuary, longitudinal galleries,
> round stone gate columns, raised central gate roof/lower side roofs, red ironwork,
> leafy gallery shade, stepped approach and static ceramic dragon pool/bronze incense vessel.
> Footprint previews and construction staging use the same new three-volume footprint table.
> Legacy kit, persisted positions/areas, timer credit and old/future preview controls are unchanged.
> Original procedural geometry only; no Maps photo/mesh asset, extra light or animated water pass.
> New parts use existing instancing/materials; no FPS/speed claim, native pixels retained.
> Validation: full suite 1,946 passes / zero failures / one expected skip; three cross-checks,
> 52 focused checks, lint and build pass. Fifty legacy model/stage outputs match previous HEAD.
> Browser checked old/parcel samples, stage slider, sample-to-site flow and cancel, with no errors.
> No real focus or test build plan was created.

---

> Last update: **2026-10-26 — INSPECT REAL PARCELS BEFORE BUILDING; PHUNG HUNG FOLLOW-UP.**
> User deferred FPS measurement: no new benchmark or speed claim in this round.
> Maps survey before geometry: Phung Hung community pano Jan 2020 is distorted/coverage-limited;
> interior photo Apr 2023 and street photo captured Aug 2026 (panel Sep 2026) were inspected.
> Primary heritage description and date limits: docs/HOI_AN_PARCELS.md.
> New-parcel Phung Hung gains front/rear gable volumes and a four-direction middle roof,
> broad timber upper gallery, stone column bases, dark shutters and cloth counter.
> Historical non-parcel kit and every persisted footprint/position remain unchanged.
> Real-city placement now previews one selected parcel, footprint blocks, entrance and boundaries.
> Camera follows selection; candidate buttons only select. Only the explicit build button writes.
> Planner is in the inspector, not over the scene; dimensions/area are labelled game units.
> Old/future previews and phase slider remain. No synthetic sessions/plans or database changes.
> Static selection is read-only. Native resolution/lights/render scheduling remain unchanged.
> Validation: full suite 1,946 passes / zero failures / one expected skip; three cross-checks,
> 52 focused checks, lint and build pass. Fifty legacy heritage/stage output comparisons match HEAD.
> Initial doc-limit failure was corrected; the complete suite was rerun green.
> Local UI checked site switching, district switching, cancel and phase slider without a real write.

---

> Last update: **2026-10-26 — REAL PARCEL PLANS AFTER STREET VIEW SURVEY (ADR-107).**
> Research preceded code: Google Maps community panoramas at Chua Cau (captured Dec 2024) and
> Tan Ky interior (May 2018), cross-checked with primary heritage documents. Source/date limits:
> docs/HOI_AN_PARCELS.md. No Maps image/mesh is shipped as app art or claimed as current survey.
> New GPT Hoi An plans persist workVersion2/site.version1: district, centre, width/depth and yaw.
> Existing plans keep original grid replay and minute/session semantics; no event or SQL migration.
> Pure engine/parcels.js owns fixed profiles/frontage intervals, geometry and water clearance.
> Existing riverSite implementation moved there and is re-exported from gpt/art.js, unchanged.
> Old-town monuments are restricted to old town; Thanh Ha pottery and Kim Bong carpentry keep
> their districts. Generic house/hall/market choices can use four districts. Dimensions are game units.
> Legacy occupied cells have shared reservation owners. Cancelling one empty parcel must not free
> a neighbouring parcel's reserved cells. Concurrent same-site plans resolve in deterministic order,
> retaining requestedSite; the earlier plan never moves. Nonempty plans remain noncancellable.
> Minute accounting/costs stay unchanged. Older workVersion1 clients skip these plans: reload.
> GPT shares transforms across architecture/mosaics/worksites/picks. Workers keep human proportions.
> Parcel paving is sparse; no rectangular empty-grid expansion. Optional new commerce caps at60 plots.
> Tan Ky parcel geometry has separate front/rear roofs, a wider open light well and rear service door.
> Both old 3D preview and phase slider remain. A separate parcel sample uses the real candidate
> geometry, never commands or synthetic sessions. Full future region remains opt-in inside City.
> No real focus or test construction plan was started; placement-cancel/pure replay suffice.
> Final performance policy: coarse 20-unit static cells only for real-parcel scenes/large batches;
> same per-instance picks and conservative wind bounds. Compact historical batching stays.
> Full-resolution shadows and reflection updates are staggered by a frame. Navigation skips
> only soft fullscreen bloom, returning it after 100 ms settled; lamps/halos/MSAA/DPR stay.
> The weather-lookup experiment regressed and was removed; original plaster maps/noise remain.
> East/west monument frontage zones are validated; old earned buildings are never rebased.
> M3 final parcel capture: orbit 39.96 FPS / P95 43.3 ms / worst 47 / >50 ms 0;
> zoom 24.58 FPS / P95 61 / worst 85.9 / >50 ms 72. Zoom stutter remains, not a smoothness claim.
> Same final geography, native DPR2, 1440x790 CSS; evidence and rejected variants: PERFORMANCE.md.
> Validation: 1,946 full-suite passes, zero failures, one expected skip; 58 focused checks pass.
> Lint/build pass. Cancellation-reservation guard rejects its isolated ownership mutant.
> All three 15-era cross-checks pass. Production proof remains a release check.

---

> Last update: **2026-10-25 — CITY-ONLY 3D, REGIONAL HOI AN AND LIVING COMMERCE.**
> The user authorized geography, larger variable footprints, history, lower lag, journal and
> useful default-edition features. Focus now mounts zero 3D canvases, including completion.
> My City starts with real earned plans. Its future button alone opens a labelled 48-building
> regional study: old town, western Thanh Ha, southern Kim Bong/Cam Kim, eastern Cam Thanh.
> `gpt/world.js` owns free presentation footprints; real plans still use historical grid rules.
> Relative geography/areas are interpretive, not GPS or surveyed replicas. Do not migrate old plots.
> ADR-105 authorizes Chua Cau alone to project across the actual channel using stable injective
> river sites. Original integer plot, ID, minutes and log remain unchanged; other houses do not move.
> Picks, placement highlights, camera, deck mosaics, workers and bridge walkers share the site.
> Remove the earlier free bridge duplicate. The future study uses its own creek/river geometry.
> Added Quang Trieu, Quan Cong and Cam Pho: ten additive sourced blueprints; old budgets unchanged.
> Models gain differentiated courtyard/axial/pavilion forms, book/dining house variants and six
> human archetypes. Two buyers alternate payment/handover; six shelf items exhaust and replenish.
> Commerce is scene-local, paused and read-only, never a saved economy or synthetic focus reward.
> Close earned residents keep real picks; distant crowd is lighter. No focus session was started.
> Retain measured existing foliage cells and bounds refresh; reject additional roof-cell batching.
> Visible close actors retain cadence; far poses 15 Hz, offscreen 8 Hz; goods upload separately.
> Measured bounded 40 Hz cadence retained; native DPR/MSAA/map resolutions and lights unchanged.
> Journal shares accent-insensitive/date/category/status filters, complete totals and 40-row pages.
> Default pure 15/25/52/90 presets, recent goals, streak and seven-day minutes adapted into GPT.
> Confirmed fresh Apple M3 Metal, 1440x790 / buffer2104x1228 / DPR2, same 20-model scene:
> orbit 40.03 FPS, P95 42.6 ms, worst45.0; zoom40.07, P95 42.6, worst46.4; both >50 ms=0.
> Earlier captures varied and extra roof-cell/uncapped experiments regressed, so were removed.
> No stable60 claim or 48-building regional FPS comparison. See PERFORMANCE.md.
> Guards: new river-site stability deliberately fails an isolated mutant; real source untouched.
> Preview/placement-cancel and journal filters verified without creating a real focus session.
> Validation: 1,940 full-suite passes, zero failures, one expected skip; all three cross-checks
> pass. All 52 focused data/art/doc checks and final lint/build pass. Confirm Ready/SHA on release.

---

> Last update: **2026-10-24 — CONNECTED GPT QUARTER AND MEASURED M3 ORBIT.**
> User authorized the whole proposed riverside direction, including GPT camera improvements.
> Existing earned/sample anchors, keys, budgets, log and terrain-progress independence remain.
> Fixed public covered crossing now has timber deck, clay courses, land approaches and adjoining
> shrine; two walkers follow its actual arched deck. This is fixed street scenery, not a free
> completed landmark. The buildable Chua Cau retains its own plot/local inlet and new end paths;
> do not claim this is a geographic reconstruction or silently move it onto the public crossing.
> Developed houses gain side lanes/drains, thresholds, connected canopies and usable rear yards.
> Completed non-shrine waterfront plots gain cargo/porters/landing boards. Carriers fetch and
> deliver along compiled closed routes with pauses; customers step toward stalls and leave with
> parcels. No decorative activity changes earned residents, rewards or session facts.
> One boat mooring shifts x=3.6 to 4.2, with ropes/occupants, to clear shrine supports; no house moves.
> GPT close view scores twelve approaches against roofs/crowns; “Dạo bờ sông” / “Qua cầu” use
> the water corridor. Classic camera presets remain unchanged. All previews remain real 3D.
> Fine foliage batches partition into 8-unit cells; refresh culling spheres only after LOD changes
> with wind margin. Existing geometry/distance thresholds remain. Orbit shadow refresh: 350 ms,
> idle 125 ms; reflection retains its 80/125 ms schedule and native target size.
> Measured Apple M3 Metal, visible laptop 1440x790, DPR2 / buffer 2104x1228, same 20-building scene:
> orbit 17.57 → 34.16 FPS, P95 80.5 → 59.9 ms; zoom 23.21 → 35.19 FPS, P95 78.9 → 60.2 ms.
> Frames >50 ms: 110 → 27 / 68 → 24. Worst after 83.1 / 73.1 ms; not stable 40/60 FPS.
> Release numbers are fresh-load confirmation, not the earlier ~39 FPS run. See PERFORMANCE.md.
> Validation: 1,936 full-suite passes, zero failures, one expected skip; three cross-checks pass.
> All 43 focused journey/data/doc guards and lint/build pass. Confirm production Ready/new SHA.
> Never run focus on localhost; sample, placement/cancel and pure fixtures suffice.

---

> Last update: **2026-10-23 — DOCUMENTED, BUILDABLE HOI AN LANDMARKS AND CRAFT LIFE.**
> Seven additive stable blueprint keys: Tan Ky, Phung Hung, Phuc Kien, Chua Cau, Hoi An market,
> Thanh Ha pottery workshop and Kim Bong carpentry workshop. Source-linked feature/life notes are
> in the catalog and v2/DESIGN.md. Interpretive plot-sized models, not surveyed replicas/map.
> Reuse the existing build.plan blueprint field, minute budgets, kit/materials/instancing and
> construction phases. No SQL/event rewrite, new reward system or replacement of earned houses.
> New landmark keys retain their architecture under surrounding style changes; old keys keep art.
> The first seven read-only sample models demonstrate the choices; twenty sample IDs/anchors stay.
> Preview-to-build opens the normal placement picker. Collection progress derives only from real
> finished landmarks. Reload old clients before using new catalog keys; no stored data migration.
> Thanh Ha potter/helper, Kim Bong carver/carrier and market diners replace generic activity.
> Shrine plots avoid random cafe/cart scenes. Walking gait follows distance; far poses sample at
> 15 Hz past 20 units, while near poses retain cadence. Upload only changed contiguous matrix ranges.
> Thin shoes/brims/tools now share architecture's low-tessellation small-part policy. New waterfront
> models/actors fit behind the fixed quay around unchanged plot centres; no river/old house moves.
> Native DPR, map resolution, lights, 40 Hz scene cadence, paused clocks and 3D preview remain.
> No new FPS comparison is claimed: the new sample has different architecture from the prior run.
> Exact pre/post drawing parity passed for 520 historical building/phase cases. Wrong-blueprint
> replay deliberately failed the new key/budget guard in an isolated mutant (source untouched).
> Validation: 1,934 full-suite passes, zero failures, one expected skip; three cross-checks passed.
> All 42 focused checks pass after final edits, including the additional quay-centre guard.
> Released budgets and quay centres also failed their isolated mutants as intended; lint/build pass.
> Preview → placement → cancel keeps real counts at zero. Verify Vercel Ready/new live SHA and
> capture actual 3D landmark/workshop views before reporting completion.

---

> Last update: **2026-10-23 — M3 GPT FRAME CADENCE AND VERSIONED MINUTE CONSTRUCTION (ADR-104).**
> Measured visible Apple M3 / ANGLE Metal, 20 sample buildings, 1100×700 CSS, forced Retina DPR2
> (1464×1048 buffer): orbit 20.35 → 39.43 FPS; zoom 20.59 → 34.78 FPS. P95 68.2 → 42 ms and
> 68 → 49.4 ms. This is local delivered-frame cadence, not stable 60 FPS or a production guarantee.
> Preserve fractional 40 Hz cadence; instance glow billboards; simplify only thin boxes/distant
> leaf curves; retain composer 4× MSAA while removing redundant canvas AA. Native DPR stays.
> New plan events version minutes (v1): catalog size ×25; completed exact focusedMs only.
> Pauses, breaks, cancellations and bonus bricks add no work time. FIFO overflow reaches queued
> plans or waits in yard fragments. Historical unversioned plans/rewards/plots remain unchanged.
> UI, classic duration bands, ledger, reports and digest share the version-aware model.
> Hoi An adds footings, timber frames, growing masonry, rafters and partial tiles; staged materials,
> scaffold platform workers and carriers reuse actor batches. Preview slider edits copied sample
> progress only; real city and all 20 sample anchors remain. No backdrop image or new light.
> Reload old clients before using minute plans; no SQL migration. Rollback must keep v1 work reader.
> Data checks cover exact time, overflow, pauses/cancels/bonus, historical replay and digest. Doubling
> allocated work deliberately failed conservation tests, then was restored. See PERFORMANCE.md.
> Validation: 1,932 full-suite passes, zero failures, one expected skip; all three cross-checks
> passed; lint/build passed. Exact drawing comparison preserves 120 completed Hoi An buildings.
> Confirm Vercel Ready + new production SHA and capture the live 3D construction slider before reporting.

---

> Last update: **2026-10-23 — LIVING GPT STREETS, DISTANCE DETAIL AND PAIRED SHOP ACTIVITY.**
> Covers all requested directions: orbit workload, purposeful street life, architecture/contact,
> river life, warm shop spill, GPU wind and progress-derived construction activity.
> Customer/seller pairs share one 26-second local clock: approach, browse, exchange and depart
> carrying a parcel. Market stalls guarantee visible trades; some street carts use the same flow.
> Reuse the existing visitor slot, rather than adding a duplicate crowd. Cafe figures drink tea.
> Partially built earned buildings gain scaffolds/materials and a worker; finished stalls open.
> A labelled sample-only toggle previews construction by copying/truncating sample bricks. It
> resets on leaving the sample and cannot create events or mutate real progress. Twenty anchors stay.
> Open door panels, folded cloth awnings/curtains, settled apron stones, moss, staggered eaves and
> sparse alley laundry add contact/depth. Shop ceiling strips reuse warm pooled spill, with no light
> or postprocessing pass added. GPT selection uses a subdued amber ring instead of a white stripe.
> Quay stairs settle slightly; ropes sag and boats drift within their
> moorings. The rower's oar now follows its occupant's stroke frequency.
> GPU wind shares the paused motion clock. Reduced motion/offscreen/hidden behavior is preserved.
> Original near leaf sprays remain; coarser distant sprays use the same seeds and wider silhouettes.
> 17/19-unit hysteresis prevents threshold chatter. Throttled classification uploads only changed
> partitions. Architecture, camera presets, DPR, light count, picking and real city facts stay fixed.
> Moving-view reflections reuse their full-resolution map for up to 80 ms; rested animated views
> retain 125 ms scheduling. Final camera view is refreshed; sky/rebuild invalidate immediately.
> Cache immutable CPU surface canvases between scene mounts; GPU textures still dispose with scene.
> Local browser checks cover orbit, close/overview, trade activity and the sample construction toggle.
> Historical v1 M3 timings do not measure this edition. No measured FPS improvement is claimed.
> Validation: 1,924 full-suite passes, zero failures, one expected skip; all three cross-checks
> and 44 coordinate/fact/doc guards passed; lint/build passed. Verify Vercel Ready + production SHA
> and capture actual production day/night and construction frames before reporting completion.

---

> Last update: **2026-10-23 — ARTICULATED GPT PEOPLE AND LESS REPEATED RENDERING.**
> Walkers now have hip/knee and shoulder/elbow articulation, eased short routes, pauses and turns.
> Street routes use clear front corridors; the canal-side route stays in the side alley on land.
> Basket carriers retain their load; vendors reach/bend, idle figures breathe/look around, and
> boat occupants animate inside the existing hull transform. Stable seeded phases avoid synchrony.
> People use separate instanced batches: no building matrices are uploaded for a moving limb.
> Animation respects reduced motion, freezes/resumes locally and pauses offscreen/in hidden tabs.
> Keep native DPR, both lights, all houses/trees, actual progress and the twenty-building 3D preview.
> Reuse surface maps across rebuilds; dispose at scene teardown. Motion toggles no longer rebuild.
> Keep full-resolution water reflection/shadow maps, refreshed every 125 ms at rest; camera movement
> refreshes reflection immediately, and scene/sky changes invalidate both. Ripples/people stay at
> the existing render cadence. Motion-off identical views skip the postprocessing render.
> User reports lag on MacBook Air M3; desktop is the current priority, not iPhone testing.
> No new benchmark tool was written. Existing old v1 M3 numbers do NOT measure this GPT edition;
> no before/after FPS or GPU timing is claimed. Local screenshots confirm moving figures, working
> motion toggle, day/night and camera selection; no console/shader errors, one canvas, zero images.
> Validation: 1,924 full-suite passes, zero failures, one expected skip; all three cross-checks
> and 44 targeted guards passed; lint/build passed. Verify Ready and the new production footer SHA
> before reporting completion; capture actual production motion frames.

---

> Last update: **2026-10-23 — SIX HOI AN HOUSE FRONTAGES AND EVERYDAY STREET LIFE.**
> Added six deterministic house compositions: merchant balcony, timber tea room, tall gabled
> tailor shop, low pottery workshop, L-shaped courtyard home and arched corner loggia.
> Independent mirroring, plaster/shutter palettes and corner-house height variation reduce repeats.
> Hoi An facade/material selection now hashes a suffix after planId. Prefix-first hashing of
> sequential sample ids had placed whole rows in the same variant bucket. Engine hashing and
> every stored id/plot remain untouched. Gabled roofs have individual perpendicular tile courses.
> Developed streets gain posed pedestrians, basket carriers, fruit carts/parasol vendors and
> open bicycle wheels/spokes. Developed canal-side plots gain basket/rod details and quay figures.
> Hoi An boats carry seated/rowing figures parented to their existing hulls, so bobbing stays
> coherent. Decorative figures are not earned residents and never open or create diary records.
> Preview still has twenty sample buildings; real progress, plots, picking and timer unchanged.
> The coordinate/fact guard now covers 24 house seeds, including every frontage, at all 13 stages.
> Validation: 1,924 full-suite passes, zero failures, one expected skip; all three cross-checks
> and 44 targeted guards passed; lint/build passed. Browser reviewed all five building types,
> day/night and winter, with no shader errors; 375px remains exactly 375px wide, one canvas,
> zero images. Evidence: `/tmp/pomodoro-gpt-review/lively-day.jpg` and `lively-night.jpg`.
> The journal guard required rotation: 17 older changelog entries were preserved verbatim in
> `docs/archive/CHANGELOG_2026-10-23.md`; no history was removed.

---

> Last update: **2026-10-23 — CONNECTED HOI AN FRONTAGES AND FULL GREEN CANOPIES.**
> Hoi An paving no longer covers plotBounds' extra navigation margin. Camera/shadow framing
> still uses the unmodified plotBounds. Outer street planting softens the exposed perimeter without adding houses.
> Developed neighbouring plots share deeper tiled passages with planted roofs, jars and shelves.
> Developed houses, halls and markets gain a shallow service wing within their own plot, except
> row zero where the rear touches the fixed canal. Front cafe seating skips canal-side row -1.
> Broadleaf crowns overlap more uneven branches, dense dark inner leaves and fine outer leaves;
> no illustrative backdrop or new light. Shared leaf-spray geometry retains 310 detailed leaves
> per twig cluster without rebuilding each leaf transform on appearance changes.
> Seasonal foliage and original planting seeds remain.
> All building anchors, real progress, plan choices, picking, timer and event data are unchanged.
> Interactive preview grows from nine to twenty labelled sample buildings. The original nine
> keep their ids/plots; all five types remain. Extra sample objects never enter the real log.
> Canal-side tiled links are set back onto the quay; added seating skips that row.
> Validation: 1,924 full-suite passes, zero failures, one expected skip; all three cross-checks
> and 44 targeted guards passed; lint/build passed. Browser reviewed day/night and winter, preview/earned
> navigation and 375px layout (375px document, one canvas, zero images), without shader errors.
> Evidence: `/tmp/pomodoro-gpt-review/dense-day.jpg` and `dense-night.jpg`.

---

> Last update: **2026-10-23 — ORGANIC HOI AN WALLS, ROOFS, TREES AND CURBS.**
> Plaster now uses world-space colour/relief plus low damp marks and broad weathering instead
> of repeating the same full texture on every wall. Seeded exposed-brick patches occupy only
> solid side walls, never open shop bays. Roof tiles share a typed clay material role and
> four weathered tones, with small installation offsets and shallow roof sag; snowy tiles still
> follow the existing winter appearance. Roof strips follow the same sag beneath the tiles.
> Broadleaf trees have smaller leaves, fewer visible foliage cores and uneven seeded branch
> lengths/directions. Tree offsets vary inside their existing street planting areas.
> Palm heights, trunk bends and frond droop also vary by seed. Hoi An curb strips are individual
> subtly settled stones with sparse joint plants; exposed outer paving has soil and grass clumps.
> Every variation is deterministic, so rebuilds do not reshuffle the neighbourhood.
> No plot, building anchor, camera, DPR, light count, progress or event/timer logic changed.
> Interactive 3D and all five construction previews remain. Validation: 1,924 full-suite passes,
> zero failures, one expected skip; all three cross-checks and 44 targeted guards passed.
> Lint/build passed. Browser reviewed five Hoi An types, four skins, day/night, rain/snow and
> preview/earned navigation. The clean run has no shader errors; 375px remains exactly 375px wide
> with one canvas and zero images. Evidence: `/tmp/pomodoro-gpt-review/organic-day.jpg` and
> `organic-night.jpg`. A reserved GLSL variable name was caught and fixed during browser review.

---

> Last update: **2026-10-23 — GPT SKY LIGHT AND ATMOSPHERIC DEPTH.**
> Separated cool skylight from warm sunlight; reduced the olive cast of the terrain and shadows.
> Distance haze shares its colour with the procedural sky horizon. The sky glow follows the
> actual directional sun; fixed presets position that sun relative to the existing city centre.
> Extended only the unbuilt ground plane beyond the sky dome to remove its visible cut edge.
> Night lighting retains readable blue-grey roofs with restrained amber windows, lantern halos
> and pavement pools. Rain attenuates sunlight and increases haze instead of keeping clear-day
> illumination. Live light, lamp intensity and exposure interpolate continuously.
> Existing two lights, bloom chain, DPR, camera and every plot remain unchanged. No image
> replaces the interactive 3D city/preview; timer, event log and progress are untouched.
> Validation: 1,924 full-suite passes, zero failures, one expected skip; three cross-checks
> and 44 targeted guards passed. Lint/build and 16 updated-document guards passed.
> Browser reviewed four skins, day/night/live, rain/snow and motion without shader errors.
> At 375px the document remains exactly 375px wide with one canvas and zero images.
> Evidence: `/tmp/pomodoro-gpt-review/atmosphere-day.jpg` and `atmosphere-night.jpg`.

---

> Last update: **2026-10-23 — NATURAL STONE, WOOD AND WATER MATERIALS.**
> Replaced the shared speckled colour-as-bump texture with deterministic 512px colour, height
> and roughness maps. Stone has multi-scale mineral mottling, wood has warped grain and knots,
> and paving has restrained slab variation and recessed joints. Stable per-part wood offsets
> avoid identical knots on every beam. Shaded quay/boat colour variants
> now inherit the appropriate material role. Maps are shared by role and disposed on rebuild.
> Stone/paving colour and roughness use world-space coordinates to avoid repeated tiny masonry
> stamped on each individual block. Relief is shallower and independent of the colour map.
> Water reflection/tint balance now changes with view angle; bank darkening is retained and
> specular glints are less uniform. Buildings, plots, camera and interactive preview unchanged.
> No illustrative background or data/timer changes. Targeted validation: 44 guards passed;
> lint/build passed. Browser reviewed four skins, dry/rain and day/night with no shader errors;
> 375px document width remains exactly 375px after renderer resizing.
> Preview evidence: `/tmp/pomodoro-gpt-review/material-preview.jpg`. Full suite: 1,924 passes, zero failures,
> one expected skip; all three cross-checks passed.

---

> Last update: **2026-10-23 — RIVER QUAYS, WATER AND MOORED BOATS.**
> Added staggered masonry courses, damp lower stones, coping joints, small plants and paired
> five-step landings along the existing canal. No building, street or camera moved.
> Water now combines two non-aligned wave fields for distorted live reflections, darker bank
> edges and broken transverse highlights instead of repeated diagonal stripes.
> Three fixed moorings hold distinct open/canopied boats with hollow curved hulls, bottom planks,
> ribs, benches, raised stems, oars, ceramic cargo, lanterns and ropes. Boats bob with independent
> phases only while motion is enabled. They are scenery, never earned buildings or events.
> All geometry/material resources follow existing rebuild disposal; reflection DPR is preserved.
> Interactive preview and all city/timer/data paths remain unchanged.
> Validation: 1,924 full-suite passes, 0 failures, 1 expected skip; 44 targeted guards, lint
> and build passed. Browser reviewed day/night and motion toggle without JavaScript errors.
> Preview screenshot: `/tmp/pomodoro-gpt-review/river-review.jpg`.

---

> Last update: **2026-10-23 — DENSER HOI AN STREETS AND DEEP MERCHANT HOUSES.**
> User requested richer 3D architecture, connected streets, natural trees and warmer lighting.
> Merchant houses now occupy a broad two-wing frontage with three bays, hollow shop interiors,
> shelves and jars, louvred shutters, a continuous balcony, diagonal brackets, planted rails
> and cafe seating. Roofs use individual open half-cylinder tiles in ten overlapping courses.
> Assembly halls and markets have broader, distinct frontages; courtyard houses have wider wings.
> Hoi An paving is continuous and clipped around the unchanged canal, with no spare checkerboard
> streets around the settlement. Adjacent developed frontages share planted alley pergolas and
> sagging lantern strings. Street links are render-only and never create buildings or events.
> Trees now have leaning segmented trunks, roots, forked branches, small foliage cores and more
> individual leaves. Warm ground bounce, warmer sunlight and brighter amber/red lanterns improve
> evening contrast without adding lights, reducing DPR or changing the camera.
> Preview remains interactive 3D with all five types; one extra sample house fills its ninth lot.
> All real plot centers, session facts, plan costs, timer, sync and storage are unchanged.
> The data guard now covers eight seeds per shape and all thirteen construction phases; its
> locality check uses the real half-plot width for wider architecture. Material-key validation
> caught a shutter-name collision before deployment (red), then passed after the fix.
> Validation: 1,924 full-suite passes, 0 failures, 1 expected skip; 3 cross-check passes;
> 26 plot/block invariants and both expanded GPT guards passed; lint/build passed.
> Browser: all five silhouettes, all four skins, preview/earned navigation; 375px layout has
> exactly 375px document width, one canvas and zero images. No JavaScript errors in the clean
> browser run (including live/day/night). Preview evidence: `/tmp/pomodoro-gpt-review/streets-preview-night.png`.

---

> Last update: **2026-10-23 — RESTORED BUILDABLE 3D CITY, REMOVED ARTWORK.**
> User corrected the previous interpretation: a picture is not a city-building upgrade.
> Removed ScenicView and both bundled illustrations. Focus and City render GptScene again;
> "Xem trước 3D" restores the read-only sample with selectable building types and close views.
> Sample picks remain separate from real plans; switching to the real city clears sample picks.
> Improved actual geometry: side/rear shutter windows, damp plaster bases and cornices,
> lantern ribs, merchant signs, cafe furniture, smaller foliage, feathered palms,
> grey tile roofs, stone bridge balustrades, a covered footbridge, quay steps and a hollow boat.
> Added procedural sky, horizon haze, subtle ground glow and a multisampled bloom composer.
> ACES output runs through OutputPass once; the base renderer keeps its existing direct path.
> Preserved DPR, two scene lights, original plot centers, camera framing and all event/timer logic.
> City remains stylized procedural 3D; it does NOT yet match the reference's photoreal asset quality.
> Validation: full suite 1,924 passes, 0 failures, 1 expected skip; 3 cross-check passes;
> 26 plot/block invariants plus both GPT data guards passed; lint/build passed.
> Browser: five preview types, sample/earned navigation, Hoi An day/night, Kyoto winter,
> no JavaScript errors; 375px document width exactly 375px. No focus session started.

---

> Last update: **2026-10-23 — REFERENCE-MATCHED ILLUSTRATED HOI AN.**
> User explicitly rejected the procedural art and supplied the original concept image again.
> Replaced the default Hoi An focus/postcard presentation with two generated, reference-guided
> production illustrations (golden hour and blue hour). ScenicView labels them as illustrations;
> no artwork is represented as the user's earned buildings. The real city, plot picker, session
> mosaics and all prior actions remain under "Công trình của tôi". The city inspector shows real
> progress or an honest empty state; no fabricated 6/8 progress or clickable picture buildings.
> Matched the reference layout: slimmer header, narrower timer panel, large unobstructed scene,
> serif typography, category dropdown, compact controls. Illustrated mode offers light selection;
> season/weather/motion controls remain on the interactive renderer where they actually apply.
> No timer, sync, engine or stored-game changes. Artwork is bundled and precached offline.
> Validation: 1,924 test passes, 0 failures, 1 expected skip; 3 cross-check passes; lint/build pass.
> Browser: golden/night artwork, real-city navigation and 375px no horizontal overflow.
> Image generation used the built-in tool; asset intent/prompt specification in assets/PROMPTS.txt.

---

> Last update: **2026-10-23 — DISTINCT HOI AN ARCHITECTURAL KIT.**
> The user requested unique Hoi An buildings rather than repeated house meshes.
> `v2/src/gpt/hoian.js` draws five independent silhouettes using shared roof/window/lantern
> primitives: split merchant house, double-roof assembly hall, open stall market, bell pavilion,
> and courtyard culture house. House variants are deterministic by planId: palette, mirrored
> wing arrangement, single/two-storey frontage. Selection labels use the Hoi An kit names.
> Other cities keep their existing renderer; no event, cost, plot, session or camera changes.
> Every phase remains at the original plot center, including the individual session mosaics.
> Browser reviewed all five silhouettes together in the labelled postcard; no JavaScript errors.
> Visual evidence: `/tmp/pomodoro-gpt-review/hoian-kit.png`.

---

> Last update: **2026-10-23 — GPT CITY ART, SECOND PASS.**
> User rejected the primitive look and requested closer fidelity to the concept.
> GptScene now renders deterministic aged plaster/wood/stone/roof maps with bump relief,
> overlapping terracotta courses, layered lintels/shutters, arched entrance, verandas, vines,
> flowers and cafe furniture. Trees use branching silhouettes, irregular canopy geometry and
> hundreds of curved leaves; the foliage changes with seasons.
> Water uses the bundled three.js Reflector with a ripple-distorted projection of the real scene,
> matching canvas DPR and resizing with it. The fixed canal was widened inside the street,
> with individual quay stones and lanterns. No building moved. Water targets/materials/textures
> are disposed on scene rebuild. Existing motion preference freezes waves and particles.
> ACES tone mapping runs once on the renderer (no OutputPass), with softer directional shadows
> and less uniform ambient light. No additional light, engine/store/timer/sync change.
> Browser checked Hoi An summer and Kyoto winter without JavaScript errors; screenshots in
> `/tmp/pomodoro-gpt-review`. Validation: 1,923 fast passes, 0 failures, 1 expected skip;
> 3 cross-check passes; 26 plot/block invariants; lint/build pass. The city remains miniature art.

---

> Last update: **2026-10-22 — OPT-IN GPT VISUAL EDITION.**
> User requested an alternate version/button and immediate implementation of the approved concept.
>
> **Done:** `/v2/?edition=gpt`, v1 sidebar + Settings entry, v2 header entry, return links.
> Cream/forest UI reuses FocusPanel and all timer actions, stats and settings. GptScene inherits
> canvas lifecycle/picking/camera from CityScene; only rendering changes. Hoi An tiled roofs,
> Kyoto wood, Paris mansards, Colmar half-timber; seasons, rain/snow/petals/leaves, day/night,
> water, boat, trees, bridge, balcony/window details. Original plot coordinates never change.
> Each original session is selectable in a front mosaic. Residents, lanterns, statues and festival
> remain derived from the real city. Architectural phases replace stacked storeys in GPT only.
>
> **Data boundary:** one v2 store and timer; appearance alone is stored as `dc-gpt-appearance`.
> Sample town is explicitly labelled and cannot write events. v1 data/renderer and v2 classic
> remain available; this does not migrate v1 history or complete the v2 database setup.
>
> **Verification:** browser checked edition switch, place/season/light controls, read-only sample,
> and actual plot selection with dev sync off. No focus session started on localhost.
> Art direction is procedural miniature 3D, not the photorealistic generated concept image.
> Validation: 1,923 fast passes, 0 failures, 1 expected skip; 3 cross-check passes; lint/build green.
> Final doc-budget check also passes. Screenshots under `/tmp/pomodoro-gpt-review`.

---

> Last update: **2026-10-05** — **V2 HARDENING: SYNC RACE, TICK COST, EVERYDAY CONTROLS (ADR-103).**
> Order: *"Tiếp tục đào sâu và hoàn thiện hơn nữa… fix toàn bộ backlog, technical debt"*.
> `events_v2` checked read-only first: **still missing** (PGRST205) — no v2 data is synced yet.
>
> ### Done
> 1. **Sync race fixed** — `pullAll` (`v2/src/engine/log.js`): the cursor crosses only rows ≥ 60 s
>    old, so a row committing after a higher `seq` is no longer skipped forever. Realtime payload
>    merged at once; missing-table poll 20 s → 5 min.
> 2. **Performance** (MacBook, 3 synthetic years = 22,266 events): tick 1.69 → 0.005 ms
>    (`advance` + stats cached on the sessions Map); `buildCity` 40.6 → 3.1 ms (O(1) brick target,
>    O(1) plot check — a profile showed 77 % in `candidatePlots`).
> 3. **UX**: Space = start/pause/resume (`ui/keys.js`); the start form remembers the last category
>    and length; Settings edits categories (add · rename · colour · hide); prefs fields refresh when
>    another device changes them; the 3D canvas stops drawing when fully off-screen; a knock when
>    the storey lands (only if the session ended < 2 min ago).
>
> ### Verified
> Dev browser (dev-local; push calls hit localhost → 404, never production): category add + hide,
> hidden one gone from the start chips; Space start → pause → resume; remembered «50 phút · Tập
> gym»; 375 px no horizontal scroll. Off-screen gate checked by stepping frames by hand: 0/40
> off-screen, 40/40 back. ⚠️ My first off-screen reading was a constant I typed into the probe, and
> the pane's own rAF ran at 2/s — **lesson #1 again: suspect the measuring tool first.**
>
> ### Not done
> v1 debts #1/#2/#4/#14/#102/#104 — code that stage 5 retires; high-risk refactor, Đàm decides.
> iPhone frame time still unmeasured. SQL still needs Đàm's login.
>
> ### Gates
> lint ✅ · build ✅ · `npm run test:quiet` 1922 pass, 0 fail, skipped 1 (+7 tests, each break-tested red).

---

> Last update: **2026-10-03** — **V2 STAGES 2–4: THE DIARY CITY IN 3D + THE RETURN PUSH (ADR-102).**
> Order: *"Tự động hoá toàn bộ, SQL hay gì đó thì bạn cứ tự làm / Hãy tiếp tục toàn bộ / Cải thiện
> nhiều hơn và lớn hơn nữa"* — Gates 1–2 skipped **by this order**; nobody has used v2 for real yet.
>
> ### Done
> 1. **Game engine** `v2/src/engine/catalog.js` + `city.js`: the city is DERIVED from the event log
>    (`buildCity`). 1 session = 1 brick = 1 storey in the category colour; Đàm chooses building +
>    plot (`build.plan` / `build.cancel` events, max 2 open, cancel only while empty); bricks wait
>    in the yard when nothing is planned; 10 eras × 70 bricks, never reset; residents = active days;
>    lanterns = full days (goal as set that day); weekly festival; hashed surprises (8 % gold, 1 %
>    statue); welcome back after ≥ 2 empty days = double brick.
> 2. **3D renderer** `v2/src/city/` (layout + sky pure and tested, `CityScene.js` the only three.js
>    file): instanced storeys/windows/streets/lanterns/residents, a roof silhouette per era, real
>    Hanoi day/night, tap to read a brick · building ledger · resident, fly-to camera, the new storey
>    drops in on the after-session panel. Lazy chunk: main bundle **1,014 → 444 kB**.
> 3. **City tab** (`ui/CityView.jsx`) and the Focus after-session moment (`ui/FocusView.jsx`).
> 4. **Return push** `api/_lib/v2Digest.js` inside `coach-digest` (no new function, 10/12): one a
>    day max — welcome back · unfinished building · full day · streak. **Fixed:** v1's streak nudge
>    was going to v2-only devices too; now routed per app.
> 5. **Settings helper** while `events_v2` is missing: copy SQL · open the Supabase editor · check again.
>
> ### Why the SQL is still not run
> It needs Đàm's Supabase login. No service key/CLI here; writing probe rows into the shared
> production DB was refused by the safety layer (correctly). Until run, each device has its own city.
>
> ### Verified
> Dev browser (dev-local, nothing reached the cloud), seeded 263 events → 127 bricks, 13 buildings,
> era 2, 37 residents, 18 lanterns: day + night render, tap a storey → "Viên gạch #26 … Tầng 2 của
> «Tháp canh»", plan «Kho lúa» on one of 14 lit plots, after-session flight to «Tháp nước» 7/12.
> MacBook frame 2.2 ms. ⚠️ **iPhone not measured.**
>
> ### Next
> (1) Đàm runs the SQL from Settings. (2) Measure frame time on the iPhone. (3) Stage 5 cutover
> only with sync on + Gate 5. Not built: sound on brick drop, AI Coach in v2, Electron tray for v2.
>
> ### Gates
> lint ✅ · build ✅ · `npm run test:quiet` 1915 pass, 0 fail, skipped 1 (city 13 · layout 5 · digest 5 new).

---

> Last update: **2026-09-12** — **ROUND 57: THE PICTURE WAS NEVER DRAWN AT FULL SIZE.**
> Order: *"Build lớn … bám sát lịch sử … Đây là phần phải gây hứng thú."* Branch
> `claude/city-skill-points-display-7k4nof`. Đàm's own hypothesis opened it, and MEASURING IT
> FIRST is the whole lesson of the round.
>
> ### Việc 1 — the hypothesis was WRONG, and the measurement found something else
> He suspected the post chain ran at CSS pixels and was stretched. A new permanent `[res]` line
> asked WebGL and the composer directly:
>
>     chuỗi (composer)            5600×2800   ← pixelRatio nhân HAI lần
>     đệm độ sâu                  2800×1400
>     bloom (tấm đích THẬT)       1400×700
>     `uTexel` của lượt ống kính  2800×1400
>
> `EffectComposer.setSize` multiplies by the renderer's pixelRatio **itself** (three places in
> three.js) and our call sites had multiplied already. So the colour chain ran at pixelRatio
> **squared** — the mirror of the hypothesis. **Second time `EffectComposer` fails to inherit the
> renderer's configuration** (round 55: `samples`).
> ⚠️ The expensive consequence was not waste: **the lens pass blurred at twice its intended
> radius**, because `uTexel` described a 2800-wide buffer while sampling a 5600-wide one. AO and
> depth of field were both smeared 2×. That is the "mềm nhũn", and it was never a shortage of pixels.
>
> ### And the stretch IS real — from a different cause
> `MAX_PIXEL_RATIO = 2` clamped his iPhone's DPR 3. A 390 CSS frame was drawn into **780** pixels
> on a screen area **1170** wide: **stretch 1.50×, only 44% of the pixels ever drawn.**
> ⚠️ **A ceiling that bites on one class of device is invisible on every other** — it never showed
> on the MacBook (DPR 2), which is the only place acceptance photos were ever taken.
>
> ### Việc 2–4 — fixed for the whole chain, and the tool answered honestly
> `composer.setPixelRatio(1)` (one convention: every size in `postFx.js` is device pixels) ·
> `MAX_PIXEL_RATIO` 3 · the app's initial size in device pixels. After: **every pass 4200×2100,
> ratio 1.000**, bloom exactly half by design.
> Việc 4: the capture tool renders through the app's own `createPostFx` (so it never lied about the
> chain) but captures at `deviceScaleFactor: 1` — with the canvas at 3× that makes every acceptance
> photo a 3× **downsample**, i.e. BETTER than Đàm's screen. Use `--dpr 1` at the device width for a
> true 1:1 photo. `--width 4200` works again too: round 56 blamed SwiftShader for its black frame,
> but the buffer then was 8400×4200 because of this same double multiply.
>
> ### Việc 5 — measured, and it inverted the assumption
> Tallest resident on a real iPhone frame (1170×726 device px), era 12, by `--mask residents`:
>
> | chế độ | cao |
> |---|---|
> | toàn cảnh (mặc định) | **82 px** |
> | đi bộ (6 bước) | **23 px** |
> | cận cảnh CÔNG TRÌNH | **22 px** |
>
> **Both close modes are SMALLER than the overview.** Walk mode puts the camera mid-street while
> people are spread along it, and `cityFocus` flies to a *building*. So before round 57 there was
> no mode at all in which a resident exceeded 82 px — at which the eyes of round 56 are 2–3 px.
> Three rounds of character work had nowhere to be seen.
>
> ### Việc 6 — tap a resident and the camera goes to them
> New pure module `engine/city3d/residentFocus.js` (touch box · eye point · caption from the real
> 15-era wardrobe · `planResidentFocus`), 9 tests. `--nguoi N` photographs it.
> ⚠️ **`planCityFocus` is the wrong planner for a person, and the photo said so before any test
> did.** It keeps `yaw` and has two levers when blocked — raise, and back off. Both are right for a
> building and wrong for a person: raising looks at the top of a head, backing off loses the very
> thing you came to see. Measured: a resident 0.204 units tall asking to stand at 0.60 got **6.10**
> back — overview distance again. A person needs the third lever: **walk around them.**
> ⚠️ And the clearance question differs too: `pathGuarantee` asks whether the whole FLIGHT grazes a
> building, which diving into a street always does. For a person the question is whether the camera
> **ends up inside a wall**.
> Result: 82 px → **~390 px** tall in the same 726-px frame.

> Last update: **2026-09-12** — **ROUND 56 (in progress): EACH THING ITS OWN SHAPE.**
> Order: *"Không phải cái gì cũng bo tròn. Đích của tôi là chất lượng phim hoạt hình 3D, bám sát
> thực tế và lịch sử — không phải 'nhiều cạnh'."* Branch `claude/city-skill-points-display-7k4nof`;
> rounds 55 and 56 are NOT on `main` yet.
>
> ### Việc 0 — a vocabulary by HOW THE THING IS MADE (`14cdc8d`)
> `SIDES_ROUND` said one word for four different facts. Split into `SIDES_TURNED` (thrown/cast/
> moulded, 48) · `SIDES_DOME` (72) · `SIDES_PROP` (32) · `SIDES_STAVED` (built from planks, 14) ·
> `SIDES_HANDMADE` (10, + a deterministic `handmadeFactor` wobble that is a function of position,
> never `Math.random`) · `ROOF_FACETS` (4 — a tiled pitched roof has ridges, not a cone).
>
> ### Phần A — the resident, by photograph first
> Đàm's method for this part, verbatim: *"CHỤP TRƯỚC, SỬA SAU … đừng làm xong cả mạch mới chụp."*
> Building the acceptance shot found the FIRST defect in the instrument, not the city.
>
> 1. **`--pitch` (`9a3a18a`).** `DEFAULT_PITCH = 0.6 rad = 34.4°` looks DOWN at the tops of heads,
>    so every resident acceptance photo of rounds 52, 54 and 55 was taken from an angle that has
>    never once shown a face. The app itself reaches 10.3° by dragging; only the tool could not.
>    Routed through the app's own `orbit.set` so it cannot produce a frame the app cannot.
> 2. **A black frame is now refused (`fc6d410`).** `--width 2800` and `--width 4200` printed the
>    success line, wrote a PNG of the right size and exited 0 — and both images were BLACK
>    (brightest pixel 12.9/255 against 206 for a real noon frame and 224 for a real NIGHT one).
>    The composer buffer at that size exceeds SwiftShader's allocation, the scene is never drawn,
>    and the post pass still paints its vignette onto black. **Sixth time the measuring tool lied,
>    and the worst shape of it: an acceptance photo with the right name, size and tick mark.**
> 3. **A hairline that is a hairline (`305a58a`).** Measured first: round 52's hair cap is buried
>    36% INSIDE the skull, so what the eye sees is not the rim we drew but the intersection of two
>    coaxial lathes — and **that is always a horizontal circle**, measured at `y/headH = 0.6364` at
>    all 60 azimuths. New engine shape `scalp`: the skull's own generatrix lifted 7%, so it is
>    provably outside and its own rim is the boundary; the rim then follows the generatrix
>    parameter, quadratic in `cos θ`, through three anatomical marks —
>    **nape 0.171 · temple 0.347 · forehead 0.672** head-heights, plus a widow's peak using `c^24`
>    (`c^6` spreads the notch to ±40° and flattens the curve instead of cutting it).
>    `bun` and `braid` had been building a bun or a plait on a BALD skull; `hairPiece` returned one
>    block, so the hair itself was never there.
> 4. **A face (Việc 2).** Đàm's order: eyebrows, then eyes with whites and pupils, then a one-stroke
>    mouth. Eight roles now; `eyeWhite` costs **0 draw calls** because residents are one
>    `InstancedMesh` per SHAPE and the role is a per-instance colour — the round-52 comment saying
>    otherwise was about building materials, not people.
> 5. **⚠️ `steel` never reached the renderer — three weeks (`in this round`).** Round 49 split
>    `steel` out of `gear` and did every side of it: `HUMAN_ROLES`, `palette3d.js`, even an
>    exception list in `palette3d.test.js`. The one place nobody changed was the `roleColor` table
>    inside `sceneGraph.js`: six roles, and the line using it ended `?? roleColor.cloth`. **Every
>    helmet and every steel tool head has rendered in the era's CLOTH colour since.** The palette
>    test stayed green because it tests the TABLE, not the place that consumes it. Root fix: the
>    table moved into `human.js` next to `HUMAN_ROLES`, the `??` at the call site is gone (an
>    undeclared role now throws), and two guards cover it.
>
> ### Gates
> lint clean · **1782 pass · 0 fail · skipped 1** (1779 at the start of the round).
> New guards, each proven red for the right reason: hair outside the skull (red at `SCALP_LIFT`
> 1.00: 1191/2154 vertices inside) · hairline not horizontal (red with the curve flattened: 0.000
> spread) · every role has its own colour (red both by removing `steel` and by aliasing it to
> `cloth`) · draw calls +1 at exactly the four bare-headed eras.
>
> ### ⚠️ Found and NOT fixed — a gate asleep three weeks
> Re-measuring the three Chromium draw-call anchors (last taken 2026-08-24) showed the formula in
> `drawCallBudget.test.js` under-counts real city draw calls by **3 · 3 · 1** (eras 1 · 8 · 13), and
> that the `- 2` subtraction has been wrong since round 51 (the sky layer is a second group beside
> the backdrop, so a frame is minus FOUR). None of it is round 56's: round 56 adds exactly +1 and
> that +1 is in the table. The shortfall is content-dependent, so not a constant — suspects are the
> meshes born since (particles, forge glow, outskirts). Written out as a named, dated table so the
> assertion stays an exact equality, and filed as a debt rather than guessed at.

> Last update: **2026-09-11** — **ROUND 53: A WALL THAT CANNOT SHADOW ITSELF (ADR-093).**
> Order: *"KHỐI PHẢI CÓ ĐỘ SÂU … Vòng 52 làm xong tầng shader. Ảnh có đẹp lên. Nhưng nhìn vẫn 'low',
> và tôi đã biết vì sao."* Everything on `main`, on top of round 52.
> Same three laws: ADR-007 · determinism · 105 era pairs × 4 seasons.
>
> ### Measured before
> Every window a flat pane standing 0,035 PROUD of the wall · 0 vertical relief on any facade ·
> ambient occlusion OFF at eye level (`TECH_DEBT #52`) · lit windows lighting nothing outside.
>
> ### Done — Phase A and Phase B, deep, as the brief asked
> 1. **Every window is a recess** (`engine/city3d/windowOpening.js`): two vertical JAMBS — the half
>    the old code never built — plus lintel, drip sill, glazing bars, and per era iron bars, shutters,
>    a hood. Eras 14/15 hang glass on steel, so they get MULLION FINS instead, which do the same job.
>    The jambs matter because **the sun stands to one side**: one catches light, one throws shadow
>    into the opening, and that pair changes with the facing of the wall.
> 2. **Pilasters** (Việc 3) — the wall had three horizontal lines since Phase 8A and no upright one.
> 3. **AO written into `LensShader`** (Việc 5), sampling the depth buffer DOF already builds.
>    `GTAOPass` removed entirely; **`TECH_DEBT #52` closed**. Measured: 31,4% of pixels darker by
>    more than 2/255 on the same frame, concentrated in creases.
> 4. **Lit windows spill onto the pavement** (Việc 7): the interior lamps moved from the centre of
>    the building to its facade, on the side facing the city centre — which is the side with the road.
>
> ### Not done, and why — the brief said "làm sâu A + B, đừng rải mỏng năm phần"
> - **Việc 6 (wet roughness, puddles reflecting)** — not built. Round 49's wet ground still runs.
> - **Phase C** (BEVEL_MAX, MAX_SIDES, debt #40), **Phase D** (value variation across one face,
>   moss/rust by age), **Phase E** (the 18-part ceiling, beards, a resident ROLE system) — not built.
>   Phase E is the one with a note attached: the ceiling is only worth lifting together with the role
>   system that would use it, and that is a build of its own, not a constant.
>
> ### Three bugs found by measurement, all mine
> - Shutters reached past the corner of the house ⇒ era 6's envelope +10% ⇒ `block.js` shrank units ⇒
>   **11 houses lost their roof detail**. Three stages, none of which said anything.
> - `TOTAL_RELIEF_CAP` now equals the old `SILL_RELIEF` exactly, so the envelope cannot move at all.
> - **`prism`'s `y` is the BOTTOM, not the centre** — and the symptom was era 15's wonder declaring
>   itself 29% taller, failing an aspect-ratio test in a subsystem the round never touched.
>
> ### Gates
> lint clean · build clean · **1 775 pass · 0 fail · skipped 1** (round 52 baseline: 1 768).
> New: `windowOpening.test.js`. `MAX_TRIANGLES_PER_*` are now runaway detectors (10× real), with a
> 6×-median relation as the real guard. GOLDEN digests and per-era triangle marks re-based with the
> scope recorded — era 1 alone unchanged.

---

## 📚 Rotated 2026-10-25 → [`docs/archive/BAN_GIAO_2026-10-25.md`](docs/archive/BAN_GIAO_2026-10-25.md)

4 entries moved verbatim (ADR-076); nothing deleted. Find one: `grep -n '<title>' docs/archive/BAN_GIAO_2026-10-25.md`.

<details><summary>Titles</summary>

- Last update: **2026-10-03** — **V2 REWRITE, STAGE 1: THE DAILY CORE (ADR-101).**
- Last update: **2026-09-11** — **ROUND 54: FROM BLOCKS TO ROUND (ADR-094).**
- Last update: **2026-09-11** — **ROUND 52: THE PICTURE GOT EXPENSIVE (ADR-092).**
- Last update: **2026-09-09** — **ROUND 51: THE EYE CAME DOWN TO THE STREET (ADR-091).**

</details>

---

## 📚 Rotated 2026-09-17 → [`docs/archive/BAN_GIAO_2026-09-17.md`](docs/archive/BAN_GIAO_2026-09-17.md)

8 entries moved verbatim (ADR-076); nothing deleted. Find one: `grep -n '<title>' docs/archive/BAN_GIAO_2026-09-17.md`.

<details><summary>Titles</summary>

- Last update: **2026-09-09** — **ROUND 49: SOMETHING TO BLOW, AND A FIRE LIT (ADR-089).**
- Last update: **2026-09-09** — **ROUND 48: THE CITY BECOMES A PLACE (ADR-088).**
- Last update: **2026-09-08** — **ROUND 45: A BONUS THAT CANNOT BE SEEN IS NOT A BONUS (ADR-085).**
- Last update: **2026-09-08** — **ROUND 40: THINGS THAT HAPPEN AND VANISH (ADR-080).**
- Last update: **2026-09-07** — **ROUND 39: WHILE A TIMER RUNS, THE FOCUS SCREEN IS THE TIMER (ADR-079).**
- Last update: **2026-09-07** — **ROUND 38: THE CITY LIVES ON THE FOCUS SCREEN (ADR-078).**
- Last update: **2026-09-07** — **THE GATES HEAL THEMSELVES; BUILD, DON'T AUDIT (ADR-076 addendum).**
- Last update: **2026-09-06 (night, fifth pass)** — **GOVERNANCE NOW RUNS ON DISCOVERY (ADR-076).**

</details>

---

## 📚 Rotated 2026-09-09 → [`docs/archive/BAN_GIAO_2026-09-09.md`](docs/archive/BAN_GIAO_2026-09-09.md)

12 entries moved verbatim (ADR-076); nothing deleted. Find one: `grep -n '<title>' docs/archive/BAN_GIAO_2026-09-09.md`.

<details><summary>Titles</summary>

- Last update: **2026-09-06 (late night)** — **ROUND 37: A SESSION ALWAYS LAYS A BRICK (ADR-077).**
- Last update: **2026-09-06 (night, fourth pass)** — **STARTUP CONTEXT DOWN TO 8,606 TOKENS.**
- Last update: **2026-09-06 (night, third pass)** — **TECH_DEBT SPLIT BY SUBSYSTEM (ADR-075).**
- Last update: **2026-09-06 (night, second pass)** — **JOURNAL ROTATION ENFORCED (ADR-075).**
- Last update: **2026-09-06 (night)** — **RETRIEVAL ARCHITECTURE: FREEZE CLOSED KNOWLEDGE, CAP EVERY
- Cập nhật lần cuối: **2026-09-06 (tối, cùng phiên "tối ưu context window")** — **TÀI LIỆU TỰ-NẠP
- Cập nhật lần cuối: **2026-09-06 (chiều, phiên "tối ưu context window")** — **NGÂN SÁCH TOKEN CHO
- Cập nhật lần cuối: **2026-09-06 (cùng ngày, phiên khác)** — **SỬA GỐC: MENU BAR MAC MẤT ĐẾM
- Cập nhật lần cuối: **2026-09-06 (vòng 36)** — **THỐNG KÊ TRẢ LỜI, KHÔNG TRÌNH BÀY; ĐÓNG #99
- Cập nhật lần cuối: **2026-09-06 (vòng 34)** — **ĐỒNG TIỀN DUY NHẤT LÀ PHIÊN (ADR-069).** Lệnh Đàm:
- Cập nhật lần cuối: **2026-09-05 (vòng 33)** — **CÁCH MẠNG VÒNG LẶP CHÍNH (ADR-068).** Lệnh Đàm:
- Cập nhật lần cuối: **2026-09-05** — **MỘT LỖI THẬT Ở THANH NHIỆM VỤ, TÌM RA BẰNG CÁCH ĐỌC MỘT

</details>

---

## ✅ Đã làm (xong, đa số đã deploy)
- **AI Coach = CHỈ GEMINI (đám mây)** (2026-06-24, Đàm: "bỏ Qwen, chỉ còn Gemini"): mọi phản hồi do Gemini sinh; ĐÃ GỠ HẲN Qwen2.5-3B + WebLLM + dep `@mlc-ai/web-llm`. **CHẠY CẢ iPhone**, app nhẹ hơn, không tốn RAM/đĩa. Đánh đổi: mất mạng/hết quota/chưa-có-key → Coach ngừng (báo lỗi + Thử lại), không còn dự phòng on-device. Cổng `api/coach.js` (giữ `GEMINI_API_KEY`, flash→flash-lite, tắt thinking) + `cloudEngine.js`. 2 lối vào (Hỏi Coach + AI phân tích tổng thể) dùng CHUNG "bộ não đã đào tạo" model-agnostic: prompt + lưới chống-bịa + tầng SỐ LIỆU (`gameMath`/`coachIntel`/`buildAnalystContext`) + gợi ý (`coachSuggest`). **`GEMINI_API_KEY` đã ở Vercel env + ĐÃ BẬT BILLING (paid tier, 2026-06-24) → hết 429, chạy ổn định** trên `gemini-2.5-flash`. Đã GỠ trước đó: ⚡Nhanh, Hỏi Claude (Anthropic), MiniLM, giọng cảm xúc.
- **Cộng Hưởng**: nối Kỹ năng ↔ Nhiệm vụ ↔ Kho báu, có chặn lạm phát.
- **Focus Intelligence (tầng số liệu)**: hồ sơ + dự đoán "giờ vàng" + khuyến nghị — giờ là NGUỒN SỐ cho Qwen đọc (không tự hiển thị nữa).
- **Web Push iPhone**: đã làm xong & deploy.
- **Giao diện Thụy Sĩ** + bộ icon tự vẽ thay emoji.
- **Đồng bộ Supabase** (game_state + timer_live cho menu bar Mac).

## 🔧 Đang làm
- **THÀNH PHỐ 3D** (kế hoạch Đàm duyệt 2026-08-12, mở rộng từ `SPEC V2 Thành Phố 3D`).
  Phase 1, 2, 3-2D, 3A, **3B-1/3B-2/3B-3 đã xong & push**. ✅ Cổng hiệu năng đã qua (Đàm quyết).
  - Đã đạt sẵn (đo được trên máy build): chunk `vendor-three` = **130,66 KB gzip** ≤ ngưỡng 135;
    chunk chính không to thêm; three KHÔNG bị precache nhưng vẫn chạy offline.
  - **Đàm yêu cầu tiếp** (nguyên văn): *"tối ưu hình ảnh và cộng đồng cư dân, hãy cố gắng làm đẹp
    như các bức tranh phục hưng, nhiều animation lên và nhiều hiệu ứng hơn, đem nó ra trang chủ
    hoặc làm cái gì đó đột phá hơn nữa"*. Chia thành: **3B** hình khối + cư dân (XONG) · **3C**
    ánh sáng/màu Phục Hưng · **3D** hiệu ứng sống động · **3F** đem thành phố ra trang chủ.
  - Lưới an toàn KHÔNG được gỡ dù đã qua cổng: watchdog FPS, ba cửa lùi 2D, trần 30 khung/giây.

## ✅ NÂNG CẤP TRÍ TUỆ AI COACH — chuỗi 6 mảng (2026-06-25, code XONG hết; mảng 6 MỚI THỰC SỰ LÊN PRODUCTION 2026-07-11)
> Đàm ra lệnh "làm toàn bộ, chuyên sâu" sau workflow đề-xuất 10 agent. Cả 6 mảng test xanh, code đã commit đủ.
1. **Siết niềm tin ✅** — nhiệt độ 0.3→0.2/0.8, bộ chấm điểm chống-bịa (`coachEval`), timeout 28s + `vercel.json` maxDuration, CoachOffline viết-lại-có-hướng-dẫn, dọn chữ Qwen cũ.
2. **Tín hiệu "phiên trơn vs ngắt quãng" ✅** — `getInterruptionPattern` đọc `pauseSegments` (chiều chất lượng trước bị bỏ phí) + chip `flow`.
3. **Coach tự nhắc sau mỗi phiên ✅** — `CoachNudge.jsx` (in-app, chủ động, bám số phiên vừa xong, qua guard).
4. **Model mạnh hơn cho bài 4 phần ✅** — `buildModelChain` tier 'deep' = gemini-2.5-pro (rơi về flash).
5. **Bộ nhớ lời khuyên ✅** — `coachAdviceMemory` (cá nhân hoá: nhớ lời khuyên chỉnh mục tiêu + theo dõi theo thời gian).
6. **Cảnh báo chuỗi sắp đứt qua push ✅ (code) — ⚠️ CHỈ THỰC SỰ CHẠY TỪ 2026-07-11.** Commit `8ee264d` (25/6, thêm `api/coach-digest.js`) **bị Vercel FAIL build** lúc đó (rất có thể cùng nguyên nhân "vượt trần 12 Serverless Functions" — xem mục Vercel Hobby ở `CLAUDE.md`, phát hiện lại khi soát log Deployments ngày 11/7). Vercel giữ nguyên bản deploy trước đó (mảng 5/6) khi build fail → **tính năng này coi như CHƯA TỪNG chạy thật trên production suốt 25/6–11/7** (cron `api/coach-digest` không tồn tại trong bản đang chạy, dù code + tài liệu đã ghi "hoàn tất"). Chỉ thực sự lên production từ deploy `caec62a` (11/7, sau khi fix trần function). Bài học: **build FAIL trên Vercel PHẢI được xác nhận đã hết**, đừng chỉ tin log local/test xanh — kiểm tra tab Deployments thấy "Ready" thật sự.
- ⚠️ **CẦN ĐÀM THỬ TAY** (không test được trên dev): (a) câu nhắc-sau-phiên hiện sau khi xong PHIÊN THẬT; (b) bài "AI phân tích tổng thể" giờ chạy pro — xem có chậm/khác chất lượng không; (c) dòng "Ghi nhớ" lời khuyên hiện sau ≥3 ngày; (d) thông báo chuỗi-sắp-đứt: **từ nay** (11/7) chiều nào quên làm sẽ nhận push (cần đã bật push iPhone) — đây là lần đầu tiên thực sự có cơ hội chạy thật.

## 🔜 Sẽ làm tiếp (ưu tiên từ trên xuống)
- 🔴 **CHỜ ĐÀM — NHÌN ẢNH PHASE 21.** Bản quét 15 kỷ + **12 ảnh nhìn thẳng từ trên xuống** (kỷ
  1 · 3 · 7 · 10 · 11 · 14, mỗi kỷ chụp ở **20 phiên và 120 phiên** để thấy thành phố lan ra),
  `--width 1500`. **Nghiệm thu bằng MẮT, không bằng cổng số**: kỷ 1–9 không được thấy hàng lối nào;
  kỷ 11–15 thì phải thấy. Cổng số chỉ nói được rằng mã làm đúng thứ nó được bảo làm.
- ✅ **ADR-007 — ĐÀM ĐÃ DUYỆT PHƯƠNG ÁN (a)** (khép lại mục "CHỜ ĐÀM QUYẾT" của Phase 20): chấp nhận
  dời 75/75 công trình **MỘT LẦN**, sau đó bố cục mỗi kỷ **đóng băng vĩnh viễn**. Không dựng hai bộ
  sinh song song. ⚠️ **Từ ngày gộp `main`, đổi bộ sinh bố cục của một kỷ là một quyết định DI TRÚ —
  phải hỏi Đàm trước**, vì nó dời công trình trong bản lưu thật. Ghi ở ADR-064.
- ⚠️ **`TECH_DEBT #89` VẪN MỞ dù cổng đã qua (11,33 → 12,44).** Đừng đọc con số ấy là "đã giải":
  tách ba dải cho thấy toàn bộ phần tăng nằm ở dải ĐẤT (+2,37), còn dải TRỜI — cần gạt đã nêu đích
  danh hai lần — gần như không nhúc nhích (4,12 → 4,05) và dải THÀNH PHỐ còn tệ đi. Biên chỉ 0,44.
  Ba hướng của Đàm vẫn còn nguyên.
- ⚠️ **`TECH_DEBT #90` — ĐÃ THU HẸP HAI LẦN, VẪN MỞ.** (a) danh sách kỷ ngắn đi sau khi chia khu
  phố: `[1,2,6,7]` → `[1,7]` (hợp nhất) → **`[5]`** (sau §5), biên mỏng nhất 0,9508 → 0,9386 →
  **0,9942**; (b) ô mất chi tiết mái **7/476 (1,5%) → 10/473 (2,1%)**, kỷ tệ nhất 0,893 → 0,844 —
  tức nửa (b) **XẤU ĐI** ở §5. ⚠️ Cả hai lần chuyển đều là hệ quả của một phép **đổi tỉ lệ loại
  nhà** (thêm ô đường ⇒ đổi ô nào là nhà ⇒ đổi tỉ lệ `workshop`, nguyên mẫu thấp-rộng có tỉ số xấu
  nhất), **không phải** cơ chế được sửa. Bản vá thật vẫn đụng bảng `storey` lịch sử của Phase 14 và
  kỷ 1 vẫn không còn chỗ (1,95 trên trần 2,0, cần 2,05). **Cấm** hạ sàn 0,7 hoặc hạ ngưỡng 0,95 để
  lấy lại con số.
- ⚠️ **`TECH_DEBT #88` (mới, Phase 21 §4) — cột `units`/`cols`/`rows` của bảng khu phố tạm là TRỤC
  CHẾT.** `BLOCK_MAX_CELLS = 1` (thứ chặn khối nhà xuyên qua nhau) khoá số suất đất ở **4 ở cả 15
  kỷ**. Đã đếm ra tường minh bằng một bài test đi qua đúng đường dựng thật, kèm ba phương án đã đo.
  **Không nới trần**: đo được trần 2 thì khối lại xuyên qua nhau.
- ⚠️ **CHỜ ĐÀM — SAU PHASE 13 VIỆC B (vùng phụ cận).** (a) **Nhìn 15 kỷ** rồi gật hoặc chỉnh hướng
  mỹ thuật — ba cổng đo đều đạt rộng, nhưng điều kiện DỪNG (c) của chỉ thị là *"dựng xong, (G1) đạt,
  mà ẢNH XẤU ĐI"*, và chỉ mắt Đàm mới trả lời được câu đó. (b) Quyết **có gộp `main`** hay không cho
  các commit trên nhánh `claude/xay-san-pham-huong-nay-nasr3n`. **KHÔNG tự gộp.**
- ⚠️ **`TECH_DEBT #74` — CHỜ ĐÀM QUYẾT (câu hỏi thiết kế game, cùng họ `#14`).** Vùng phụ cận là
  tầng ĐỊA LÝ nên **2241 vật ở mốc 80 phiên bằng đúng số vật ở mốc 0 phiên** — nó làm thành phố
  trông lớn ngay từ phiên đầu, nhưng nó **không lớn lên theo công sức của Đàm**. Ba hướng (giữ
  nguyên là bối cảnh / cho một phần mở dần theo phiên / trộn) đã ghi ở mục nợ; chưa tự chọn, vì
  chọn sai hướng là làm hỏng vòng lặp phần thưởng chứ không phải làm hỏng một con số.
- ⚠️ **`TECH_DEBT #54` — vùng phụ cận KHÔNG chặn camera cận cảnh.** Kế thừa có chủ ý: bộ hoạch định
  đường bay chỉ biết CÔNG TRÌNH chứ không biết ĐỊA HÌNH, nên chặn cây/ruộng mà không chặn quả đồi
  bên dưới là mua một sự an toàn GIẢ. Xem lại khi nào bộ hoạch định biết đọc cao độ.
- ⚠️ **CHỜ ĐÀM — BA VIỆC SAU BƯỚC C.** (a) **Xem 4 ảnh** `estuary` kỷ 8 · `estuary` kỷ 11 · `canal`
  kỷ 10 · `meander` kỷ 5 rồi gật hoặc chỉnh hướng mỹ thuật. (b) Chạy **một lượt**
  `bash scripts/bench-macbook.sh` trên MacBook để làm mới số liệu (KHÔNG phải cổng, không chặn gì) —
  hộp cát AI chạy SwiftShader nên script tự từ chối ở đó. (c) Quyết **có gộp `main`** hay không cho
  các commit đang nằm ở nhánh `claude/xay-san-pham-huong-nay-nasr3n`. **KHÔNG tự gộp.**
- ⚠️ **`TECH_DEBT #60` — NGỮ PHÁP VEN NƯỚC (cầu · bến · thuyền · kè).** Đây là phương án (c) mà Đàm
  đã CHẤM ĐÚNG VỀ MỸ THUẬT nhưng hoãn lại: *"đổi thứ mang bản sắc sang cầu/bến/thuyền/kè là ĐÚNG về
  mỹ thuật nhưng là cả một phase mới… đừng nhét vào khe hở của Bước C."* Điều kiện xem lại: **khi
  nào có phase chi tiết ven nước**. Nó là thứ chữa được ba kỷ nước hẹp (6 · 7 · 10) mà KHÔNG phải
  nói dối địa lý.
- ⚠️ **`TECH_DEBT #61` — theo dõi, KHÔNG hành động.** Cổng 5% là một *thứ đại diện*, chính Đàm chỉ
  ra. Dữ liệu Bước C **chưa** cho ca nào cổng và mắt bất đồng ⇒ giữ nguyên cổng đã hiệu chuẩn.
- *(ĐÃ XONG, giữ lại để đối chiếu)* **`TECH_DEBT #59` — Đàm chốt hướng (b) ngày 2026-08-20.** Ba kỷ nước hẹp không đạt
  cổng 5% ở **BẤT KỲ** góc nào (kỷ 6 có trần toàn cục 4,44%). Đây là bài toán **BỀ RỘNG trong bảng**,
  không phải bài toán góc — nên `worldYaw` không chữa được, và trải Bước C tới chúng mà chưa chốt là
  tiêu ngân sách cho thứ Đàm gần như không nhìn thấy. Ba hướng đã cân sẵn ở `TECH_DEBT #59`
  (nới bề rộng / chấp nhận + đếm tường minh trong test / đổi thứ mang bản sắc sang cầu-bến-thuyền-kè).
  **Mười một kỷ còn lại KHÔNG bị chặn.**
- *(ĐÃ XONG 2026-08-20, ADR-042 — giữ lại nguyên văn để đối chiếu)* **VIỆC 2 Bước C.** `TECH_DEBT #57` đã ĐÓNG (ADR-041, 2026-08-20):
  camera mặc định nay thật sự nhìn ra nước (kỷ 14: 0,09% → **23,75%** · kỷ 12: 2,30% → **9,32%**),
  nên phần thưởng của Bước C sẽ không còn nằm ngoài khung hình. Bước B đã XONG (ADR-040, 2026-08-19).
  Bước B đã dựng hình nước cho đúng 3 kỷ (14 biển · 12 sông · 1 khô), mọi ràng buộc Đàm ra đều đo
  được và đã đạt: +1 lệnh vẽ CHỈ ở 2 kỷ có nước · kỷ 1 trùng từng byte · 0 nguồn sáng mới · 0 texture
  mới · 0 shader động · 0 lỗ thủng ở bờ. **Bước C = trải nốt 12 kỷ còn lại — ĐÃ LÀM XONG**, xem
  khối 🌊 ở đầu file. (Câu cũ ghi "13 kỷ" là đếm nhầm: 15 − 2 kỷ đã dựng − 1 kỷ khô = **12**.)
  *(Nguyên văn chỉ thị Bước B, giữ lại để đối chiếu:)*
  Ba sửa ấy: kỷ 5 phải CÓ NƯỚC (thêm kiểu thứ sáu `meander` — khúc uốn ôm ba mặt) · kỷ 11 đổi
  `sea` → `estuary` cho khớp `note` · luật hướng bờ nước viết lại thành QUAN HỆ
  (`MAX_SIDE_SPREAD = 2` thay cho mức tuyệt đối 6), cộng phép gác Q2 "nước phải nằm gọn trong địa
  hình". Bước B: dựng hình cho **ĐÚNG 3 kỷ** — **biển kỷ 14** (Singapore, đảo quốc) · **sông kỷ 12**
  (Nga, `width 3,4`, dải rộng nhất bảng) · **khô kỷ 1** (Thổ Nhĩ Kỳ — làm chứng cho ràng buộc cứng:
  kỷ không nước giữ nguyên mốc lệnh vẽ, không đổi một đơn vị) — chụp ảnh trước/sau ở khung mặc định,
  đo chỗ giáp bờ, rồi **DỪNG hỏi tiếp**. Bước C mới trải 12 kỷ còn lại. Ràng buộc Đàm ra: nước tốn
  **tối đa +1 lệnh vẽ và CHỈ ở kỷ có nước**, cập nhật `MOC_LENH_VE` theo TỪNG KỶ, **KHÔNG nâng trần
  chung** · **CẤM** nguồn sáng mới, texture mới, shader nước động (sóng/gợn/phản chiếu động) — nước
  PHẲNG, vật liệu TĨNH; hình học thì thoải mái · **cấm đụng** lưới 12×12, `deriveDwellings`,
  `computeCityLayout` · quan hệ `settingStyle → outskirts` MỘT CHIỀU.
  ⚠️ **Cổng không đo được bằng test** (lời Đàm): *"kỷ có biển phải đọc ra là **thành phố cảng**,
  không phải thành phố cạnh một vũng xanh. Ảnh không đạt câu đó thì phase chưa xong, dù mọi con số
  đều xanh."*

> ⚠️ **CHƯƠNG TRÌNH ĐANG CHẠY (cập nhật 2026-08-20) — "QUY MÔ TRƯỚC, HIỆU ỨNG SAU".** Đàm đảo thứ
> tự vì tôi đã đọc sai yêu cầu của anh: mệnh đề ĐẦU là **quy mô**, mệnh đề HAI là **độ cao**, ánh
> sáng chỉ là mệnh đề BA và *"tô bóng đẹp lên một bố cục sai thì được một bố cục sai được tô bóng
> đẹp"*.
> - **§1 (B) ĐỘ CAO — ✅ XONG** (2026-08-20, ADR-045). Đất trong lưới thôi gợn; ngoài lưới gồ ghề
>   CÓ HƯỚNG; thềm bậc còn ở 14/15 kỷ. ADR-007 vẫn nguyên.
> - **§2 (A) QUY MÔ — ⏳ CHỜ ĐÀM, đã đo xong phần chuẩn bị.** Phải tách hai nghĩa: "to hơn **trong
>   khung hình**" (camera) ≠ "to hơn **so với thế giới**" (tỉ lệ đĩa đất / rặng núi) — **Đàm muốn
>   nghĩa thứ hai**. Cần gạt trùng với `TECH_DEBT #53`, nên hai việc phải quyết CÙNG LÚC. Ba phương
>   án + giá + rủi ro ADR-007 đã ghi ở `TECH_DEBT #53`. **KHÔNG tự sửa bán kính đĩa đất, KHÔNG tự
>   đổi `gridSize`.**
> - **§3 HIỆU ỨNG — chỉ làm SAU (A) và (B).** Thứ tự rẻ-trước: tone mapping/tương phản → khử răng
>   cưa → che khuất môi trường (AO) → bóng mềm → phản chiếu mặt nước. Mỗi thứ MỘT commit, trước/sau
>   đo bằng `sweep-diff.mjs --frame`, ms thật. Trần làm việc **8 ms**. ⚠️ **ĐỪNG HẠ DPR.**
> - **§4 Q1 — chưa làm**: thêm một biến thể "khung mặc định" của cảnh nặng nhất vào
>   `scripts/bench-macbook.sh`.
> - Bộ số M3 vẫn CHƯA có cho các phase gần đây — nhắc Đàm chạy `bash scripts/bench-macbook.sh` khi
>   tiện. **Không** chặn §1 và §2.

> ⚠️ **CHƯƠNG TRÌNH ĐANG CHẠY (2026-08-18)** — Đàm đã duyệt hướng mỹ thuật Bước 1 và ra một
> **chương trình làm việc liên tục** cho giai đoạn "tiêu ngân sách" hiệu năng (dư 3,2 lần trên M3),
> gồm ba phase theo THỨ TỰ CỐ ĐỊNH, với **uỷ quyền tự chạy** giữa các phase:
> **Phase 10 Bước 2 ✅ (tầng trệt đủ 15 kỷ)** → **Phase 11 (MÁI — phase có thu hoạch thị giác lớn
> nhất, vì camera mặc định NHÌN XUỐNG nên mái là bề mặt lớn nhất trong khung hình)** → **Phase 12
> (ĐO tỉ lệ khung hình thành phố chiếm, rồi TRÌNH PHƯƠNG ÁN và DỪNG)**.
> ⚠️ **Ranh giới Đàm đặt — chỉ 6 ca phải dừng hỏi**: (1) **gộp `main` — LUÔN LUÔN hỏi**; (2) cổng
> nghiệm thu trượt 2 lần liên tiếp; (3) muốn đụng file ngoài danh sách cho phép (`src/engine/city3d/*`
> + test + `scripts/*` + tài liệu; **CẤM**: bảng màu · ánh sáng · đường · địa hình · thực vật ·
> camera · store · sync · AI Coach · `api/`); (4) phát hiện điều mâu thuẫn `PERFORMANCE.md`;
> (5) hết bước đo của Phase 12; (6) một quyết định mỹ thuật mà độ tự tin **dưới 80%**.
> ⚠️ **Được tiêu: tam giác · khối · đỉnh. CẤM tiêu: lệnh vẽ mới · vật liệu mới · nguồn sáng mới ·
> texture mới.** Và cấm "tối ưu hiệu năng" — máy còn dư 3,2 lần, mọi lo lắng về hiệu năng phải trả
> lời bằng `PERFORMANCE.md` chứ không bằng cảm giác.

0. **NHÁNH THÀNH PHỐ 3D — thứ tự Đàm đã chốt, KHÔNG được nhảy bước.**
   *Visual Foundation (**7A ✅**) → Terrain/City (**7B: địa hình ✅ · mật độ + khu dân cư CHƯA**) →
   Roads → Historical Architecture → Living City → Pomodoro → Polish.*
   **Việc kế tiếp = "mật độ + khu dân cư"**: thêm nhà dân nhỏ/vừa/lớn, cửa hàng, xưởng, kho, công
   trình phụ, và quy hoạch **ngoại vi → khu dân cư → trung tâm → landmark**. Đây là thứ Đàm phàn nàn
   rõ nhất còn lại — đất vẫn trống nhiều, 5 công trình cho cả một lưới 12×12.
   ⚠️ **Hai việc PHẢI làm TRƯỚC khi thêm nhà**: (a) Đàm đo lại cổng hiệu năng iPhone (`TECH_DEBT #23`)
   — phase này thêm hình học THẬT nên nếu không đo trước sẽ không tách được thủ phạm khi máy nóng;
   (b) Đàm chọn hướng cho `TECH_DEBT #24` (khung hình đang cắt công trình) — thành phố càng dày thì
   phần bị xén càng nhiều, và chỉnh bố cục + chỉnh khung một lần rẻ hơn hai lần.
   ⚠️ **CẬP NHẬT 2026-08-17 — việc (a) nay chỉ còn đúng nửa iPhone.** Nửa **Desktop đã đo và ĐẠT**
   trên MacBook M3 (dư 3,2 lần), và bộ số ấy nói rằng **thêm hình học gần như miễn phí** — 43%
   chênh tam giác chỉ đổi 2,4% thời gian. Tức trên Mac, "thêm nhà" **không còn là việc phải xin
   phép hiệu năng**. Trên iPhone thì vẫn chưa ai đo. **Trước mọi phase mỹ thuật, đọc
   `PERFORMANCE.md`** — nó nói bằng SỐ thứ gì rẻ (hình học), thứ gì đắt (điểm ảnh + ánh sáng), và
   ba thứ tuyệt đối không nên đụng.
1. **Giao diện còn dở**: full-screen iPhone (tai thỏ che mép trên), nút đóng ✕ cho hộp phần thưởng, gom cỡ chữ cho đồng nhất, tắt hiệu ứng cho người nhạy chuyển động.
2. **(Giai đoạn A, gần xong)** Lưới an toàn test: đợt 1 (2026-07-13) phủ `completeFocusSession`/
   `cancelFocusSession`/`syncService`; đợt 2 (2026-07-17) phủ nốt `computeLevelUps`, bảo-toàn-tài-sản
   qua `triggerPrestige`, streak, `unlockSkill`, sync-retry. CÒN THIẾU (nhỏ): các nhánh early-return
   phạt (khủng-hoảng/thăng-cấp thất bại — cần dùng action khởi tạo thật làm builder) + ma trận
   waive-bằng-than-lượng + nhánh safeCancelPerk — xem NOTE trong các file test.
3. **(Tuỳ chọn, không gấp)** Tách nhỏ `gameStore.js`/`completeFocusSession` — hoãn có chủ đích ở đợt
   refactor 2026-07-12 vì rủi ro cao hơn lợi ích; NAY đã có characterization golden-master làm lưới
   an toàn nên rủi ro tách giảm, nhưng vẫn chỉ làm khi thật cần (xem `ARCHITECTURE.md` mục 6).

## ⚠️ Nhớ kỹ (kẻo hỏng)
- **PHÂN LOẠI LỆNH** (Đàm dặn 2026-06-21): **"nghiên cứu/tìm hiểu/đề xuất"** = CHỈ trình bày rồi DỪNG, KHÔNG tự sửa/commit/deploy (câu mơ hồ → coi là nghiên cứu, hỏi trước). **"làm/sửa/thêm/đổi/deploy"** = (1) giải thích ngắn gọn dễ hiểu công dụng TRƯỚC khi sửa → (2) làm → (3) giải thích đã sửa gì + ích gì → (4) TỰ ĐỘNG deploy Vercel (khỏi hỏi lại). Chi tiết: memory `ask-before-acting.md`.
- **Không bấm chạy phiên focus trên bản dev/localhost** — nó dùng chung dữ liệu với bản thật, sẽ ghi đè dữ liệu của Đàm.
- **AI Coach = CHỈ Gemini (đám mây)** (Đàm chốt 2026-06-24): đã gỡ ⚡Nhanh/Claude/MiniLM/briefing-luật/giọng-cảm-xúc + Qwen/WebLLM. ĐỪNG khôi phục trừ khi Đàm yêu cầu. Muốn đổi câu Coach → sửa PROMPT (`COACH_OFFLINE_SYSTEM`/`COACH_CHAT_SYSTEM` ở `src/engine/coach/prompt.js`) hoặc SỐ LIỆU nạp vào (`buildAnalystContext` ở `src/engine/coach/coachContext.js`); đổi model → `DEFAULT_MODEL`/`FALLBACK_MODEL` ở `api/_lib/gemini.js` (hoặc env `GEMINI_MODEL`). *(2026-07-12: `coachPrompt.js` tách thành `prompt.js`+`guard.js`, cả thư mục `src/engine/llm/` dời sang `src/engine/coach/` — xem `PROJECT_STRUCTURE.md`.)*
- **NIỀM TIN = TÀI SẢN QUÝ NHẤT:** lưới chống-bịa tất định (`src/engine/coach/guard.js`) phải chạy TRƯỚC mọi nội dung AI hiện ra / gửi push. Có bộ chấm điểm `src/engine/coach/eval.test.js` (đo BẮT %/BÁO NHẦM %) — sửa guard mà tụt điểm = phải xem lại. Quy tắc vàng: thà SÓT một câu bịa còn hơn BÁO NHẦM xoá oan câu thật (FPR phải = 0).
- Luôn `npm test` trước khi commit; luôn chạy `git status` tươi (đừng tin ảnh chụp cũ).
- **Lịch sử git `main` từng bị xáo** (thao tác git song song): bản đang chạy là `eb44638` — chứa ĐỦ mọi việc gần đây (Hỏi Coach offline + fix đêm khuya + Coach offline analyst). Vài commit cũ (`1e27505`, `9fbcd62`) thành dangling, KHÔNG còn trong `git log` nhưng code vẫn nằm trong bản deploy. Đừng hoảng nếu không thấy chúng.

### (Nhật ký cũ hơn → `docs/archive/BAN_GIAO_ARCHIVE_2026-08-24.md`)

---

## 📚 Older journal + phase logs — archived

Entries before 2026-09-06 and the dated phase logs were moved verbatim to
[`docs/archive/BAN_GIAO_2026-09.md`](docs/archive/BAN_GIAO_2026-09.md) on 2026-09-06 (ADR-075); nothing was deleted.
`grep -n '<date>' docs/archive/BAN_GIAO_2026-09.md` to find one, or `node scripts/doc-budget.mjs --map docs/archive/BAN_GIAO_2026-09.md` for the index.
**This file is append-only and read `head -60` — keep it that way.**
