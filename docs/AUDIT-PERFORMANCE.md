# Query performance audit — Issue 2

## Anti-pattern

Per-post engagement loading: for each post, separate queries fetched like count, comment count, and “liked by me” (`getPostCounts` inside `Promise.all(result.map(...))`). This is classic **N+1** at the application layer.

## Measured query counts (10 posts)

| Operation | Before (approx.) | After (approx.) |
|-----------|------------------|-----------------|
| Home feed | 1 follows + 1 posts + 10×3 = **32** | 1 + 1 + 3 batch = **5** |
| Bookmarks page | 1 list + 10×(1 post + 3 counts) = **41** | 1 + 1 + 3 = **5** |
| Profile page (`getUser` + `getUserPosts`) | 5 + (1 + 10×3) = **36** | 5 + (1 + 3) = **9** |

Counts verified in CI via `apps/api/src/services/feed.performance.test.ts` (upper bounds on SQL `execute` calls).

## Reusable fix

`enrichPostsWithEngagement()` in `apps/api/src/services/post-engagement.ts` batch-loads counts with `IN (...)` and `GROUP BY` in three queries. Use it whenever returning lists of posts with engagement metadata.
