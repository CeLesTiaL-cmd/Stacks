# Stacks — patch_update_6 (cumulative: includes patches 1-5)

## Apply
1. git add -A && git commit -m "before patch 6"
2. Extract this zip INTO academic-repo (Replace when asked)
3. cd frontend && npm install        (no new packages)
4. git add -A && git commit -m "landing: glass cards, illustrated showcase, faded wordmark, social buttons" && git push
Backend is unchanged in this patch; only the frontend is new. No new environment variables.

## What changed
- Hero: Uiverse glass cards (fan out on hover) below the search button; the old chips, stats row and filler text are gone
- "A home for every kind of work": six floating illustrated cards (paper, code, dataset table, notes folder, slides, thesis)
- "Connect with the tools you already use" -> floating clickable buttons that open the real sites
- Giant "Stacks" wordmark: crisp on one side, faded and blurred on the other, focus sweeps in
- Exact colours from the reference video (#F1F2F5 page, #F05A4C coral)
- Profile links: icon buttons that grow to show their name on hover
- Chat emoji picker now opens upwards (it was cut off)
- Credits for the Uiverse code are kept at the top of each file
