# Stacks — patch_update_3 (cumulative: includes patches 1, 2, fix2)

## Apply
1. git add -A && git commit -m "before patch 3"
2. Extract this zip INTO academic-repo (Replace when asked)
3. cd frontend && npm install        (no new packages, just refreshes the lock)
4. git add -A && git commit -m "speed pack + intro" && git push

## What is new
SPEED: server answers list pages from a 30 s cache (emptied after any write), Server-Timing header, DB indexes,
       comments load in parallel with the work, pages show instantly when revisited (cache + hover prefetch),
       logged-in pages no longer wait for the profile request, the browser connects to the API during page load.
INTRO: a short logo animation on the first home visit of a session (click / Esc / Skip ends it).
       To switch it off: delete the <Intro /> line in frontend/src/App.jsx

## Not changed here (biggest remaining speed lever): move the Render service to the Singapore region.
