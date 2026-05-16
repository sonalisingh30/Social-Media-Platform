import { describe, expect, it } from "vitest";
import {
	createTestFollow,
	createTestPost,
	createTestUser,
	getQueryCount,
	resetQueryCount,
} from "../../tests/helpers";
import { getBookmarkedPosts, toggleBookmark } from "./bookmarks.service";
import { getHomeFeed } from "./feed.service";
import { getUserPosts } from "./posts.service";
import { getUser } from "./users.service";

describe("Query performance (batch engagement loading)", () => {
	it("loads home feed for 10 posts with bounded query count", async () => {
		const viewer = await createTestUser();
		const author = await createTestUser();
		await createTestFollow(viewer.id, author.id);

		for (let i = 0; i < 10; i++) {
			await createTestPost(author.id, `Post ${i}`);
		}

		resetQueryCount();
		const feed = await getHomeFeed(viewer.id, { limit: 10, offset: 0 });
		const queries = getQueryCount();

		expect(feed).toHaveLength(10);
		// Before: ~1 follows + 1 posts + 10×3 counts ≈ 32. After: ~1 + 1 + 3 batch ≈ 5.
		expect(queries).toBeLessThanOrEqual(8);
	});

	it("loads bookmarks page for 10 posts with bounded query count", async () => {
		const user = await createTestUser();
		const author = await createTestUser();

		for (let i = 0; i < 10; i++) {
			const postId = await createTestPost(author.id, `Bookmarked ${i}`);
			await toggleBookmark(postId, user.id);
		}

		resetQueryCount();
		const bookmarks = await getBookmarkedPosts(user.id, user.id, 10, 0);
		const queries = getQueryCount();

		expect(bookmarks).toHaveLength(10);
		// Before: 1 list + 10×(post + 3 counts) ≈ 41. After: 1 + 1 + 3 ≈ 5.
		expect(queries).toBeLessThanOrEqual(8);
	});

	it("loads user profile page (user + posts) with bounded query count", async () => {
		const profileUser = await createTestUser({ username: "profileperf" });
		for (let i = 0; i < 10; i++) {
			await createTestPost(profileUser.id, `Profile post ${i}`);
		}

		resetQueryCount();
		await getUser("profileperf");
		await getUserPosts("profileperf");
		const queries = getQueryCount();

		// getUser: ~5 queries. getUserPosts (10): before ~31, after ~5.
		expect(queries).toBeLessThanOrEqual(15);
	});
});
