---
title: Delta Engine demos
---

# Delta Engine demos

## [Play Terrayn - First Light](https://codemushroom.github.io/Delta-Demo/first-light/)

Explore a river valley in Thornplate armor. Choose **Explore**, move with **WASD**, hold **Shift** to run, look with the mouse and click to dig. Press **V** to switch views, **T** to change the light and **B** to benchmark. On phones, tap **Explore**, move with the left stick, drag to look, tap nearby soil to dig and pinch to zoom. Tap **Sprint** to toggle running. Requires WebGL 2 and WebAssembly. The first load is about 38 MB.

## [Play Cascade](https://codemushroom.github.io/Delta-Demo/cascade/)

Walk through a mountain valley as Terrayn's forager. Choose **Explore**, then use **WASD**, **Shift** to run and the mouse to look around. Aim down at nearby soil and **left-click** to dig. Scroll to zoom, **M** toggles audio and **Esc** releases the mouse. Desktop WebGL 2 and WebAssembly required. Refresh to reset the terrain.

## [Play Ridge](https://codemushroom.github.io/Delta-Demo/ridge/)

Jump across five platforms to reach the gold goal. Use WASD or the arrow keys and Space, or try touch controls. Choose **Watch run** for a guided replay and **Sound off** to enable spatial effects. The Blood simulation runs locally in WebAssembly.

## [Explore Strata](https://codemushroom.github.io/Delta-Demo/strata/)

Rotate three mineral sculptures, zoom in and try **Tile grid** and **Cut camera**. Watch 184 GPU slots serve two procedural 4K materials. This WebGL 2 demo generates tiles on demand. FPS measures the browser on your device.

## [Fly through Basin](https://codemushroom.github.io/Delta-Demo/basin/)

Explore one million trees on 25 km² of hills. Change the wind, fly over the canopy or choose **Next view**. The WebGL 2 demo uses 3D branch meshes nearby and simplified crowns farther away. **Offline render** opens the separate Cycles reference.

## [Inspect a part in Parallax](https://codemushroom.github.io/Delta-Demo/parallax/)

Orbit a 3D plate alongside its dimensioned top view. Change the bore, undo an edit and click either view to locate the same point in both. Requires WebGL 2 and WebAssembly.

## [Fly through Relay Live](https://codemushroom.github.io/Delta-Demo/live/)

Compare three ways to stream terrain in real time. Drag to look around. Turn on **Highlight fallback**, try **One per frame**, then **Load ahead** to see what changes. Requires WebGL 2 and WebAssembly.

## [Compare Relay under load](https://codemushroom.github.io/Delta-Demo/relay/)

Switch between standard and stress runs. Inspect native Windows frame times, input delay and terrain streaming while physics runs independently. The browser displays recorded traces.

## [Inspect Travel frame times](https://codemushroom.github.io/Delta-Demo/travel/)

Compare normal and prioritized frame delivery during native Vulkan streaming. Choose **Reverse order** and **Jump to slowest** to inspect individual frames. This viewer uses recorded Windows data.

## [Open Vale · Live 3D editor](https://codemushroom.github.io/Delta-Demo/vale/)

Select **Agents** and **Run both** to let Weather and Forestry edit one world. Try **Undo run**, then **Try conflict** to see two local workers compete over snow. No API keys required.

Change the tree count or river width in **World source**. Select **Frost** to see the landscape change, then **Undo** to restore it. Try **Day cycle** and **Orbit** together.

The editor runs in your browser with WebGL 2. Your edits stay in the tab and reset on reload.

## Meridian 03.3

**Static preview** · Meridian testing is paused while we investigate a security alert on an earlier download. Leave previous downloads blocked.

![A machined plate with six colored geometry clusters around its central bore](meridian.jpg)

Each color marks a cluster selected by the GPU. At this camera position, the plate uses **288 triangles** out of 1,536 at full detail. The calculated deviation at the bore is under 0.20 pixels.
