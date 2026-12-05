# Stacks — patch_update_4 (cumulative: includes patches 1, 2, 3 and all fixes)

## Apply
1. git add -A && git commit -m "before patch 4"
2. Extract this zip INTO academic-repo (Replace when asked)
3. cd frontend && npm install        (no new packages)
4. git add -A && git commit -m "follow system + notifications" && git push
No new environment variables, no new backend packages. Two new MongoDB collections (userfollows, notifications)
are created automatically the first time they are used.

## New: Follow + Notifications
- Follow / Unfollow on every profile; follower counts; "New from people you follow" on the home page
- Bell in the header (badge + dropdown; a link to /notifications on phones) — comment, reply, "agree", approved,
  rejected (with reason), new follower, new work from someone you follow. Staff always appear as "Stacks Admin".
- Old notifications delete themselves after 90 days.
