# Stacks — patch_update_2_fix2  (replaces fix1; apply on top of patch 2)

Extract into academic-repo (Replace), commit, push. No npm install, no new environment variables.

AI reliability (Google's newest Gemini models are often overloaded):
- tries several models at once and uses whichever answers first; remembers the one that works
- if Google is fully busy, users get a basic answer from the file's own text (never a red error) + "Try AI again"
- "Summarize" and small files no longer need embeddings (fewer things that can fail)
- the model list now always includes the older stable models (e.g. gemini-2.5-flash)

Old uploads with no file extension (preview shows "can't be previewed yet") — run ONCE from the backend folder:
    node scripts/fix-file-extensions.js --dry
    node scripts/fix-file-extensions.js
