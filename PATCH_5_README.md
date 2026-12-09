# Stacks — patch_update_5 (cumulative: includes patches 1-4 and every fix)

## Apply
1. git add -A && git commit -m "before patch 5"
2. Extract this zip INTO academic-repo (Replace when asked)
3. cd frontend && npm install        (no new packages; refreshes the lock file only)
4. git add -A && git commit -m "new landing, appreciation, smart search, profile links, chat" && git push
No new environment variables and no new backend packages. New MongoDB collections
(workvectors, appreciations, profilelinks, messages, ...) are created automatically.

## After it is live (2 minutes)
- Admin -> Overview -> "Rebuild smart search"  (indexes existing works once; needs GEMINI_API_KEY)
- Admin -> Appreciations: approve the notes people send; approved ones appear on the home page

## New
- Landing page redesigned (floating pill nav, node-network hero, floating cards, bento, tools fan,
  appreciation envelope, giant wordmark footer); calm light/dark palette; purple replaced by emerald/slate/coral
- Words of Appreciation (write -> admin approves -> shown on home page)
- Smart (semantic) search on Discover; falls back to keywords if the AI is off or busy
- Profile cover photo + photo upload + 4 link buttons (Facebook, GitHub, LinkedIn, Codeforces) in Dashboard -> Settings
- Study chat between people who follow each other (Messages)
- Follow system + notifications (from patch 4)
