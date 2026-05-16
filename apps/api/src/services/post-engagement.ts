import { and, eq, inArray, sql } from "drizzle-orm";
import { db, schema } from "../db";

const { likes, comments } = schema;

export interface PostEngagement {
	likeCount: number;
	commentCount: number;
	isLiked: boolean;
}

type PostWithId = { id: string };

/**
 * Batch-load like/comment counts and like status for many posts in a fixed number of queries
 * instead of per-post round trips (N+1).
 */
export async function enrichPostsWithEngagement<T extends PostWithId>(
	posts: T[],
	userId?: string,
): Promise<Array<T & PostEngagement>> {
	if (posts.length === 0) {
		return [];
	}

	const postIds = posts.map((p) => p.id);

	const [likeCounts, commentCounts, userLikes] = await Promise.all([
		db
			.select({
				postId: likes.postId,
				count: sql<number>`count(*)`,
			})
			.from(likes)
			.where(inArray(likes.postId, postIds))
			.groupBy(likes.postId),
		db
			.select({
				postId: comments.postId,
				count: sql<number>`count(*)`,
			})
			.from(comments)
			.where(inArray(comments.postId, postIds))
			.groupBy(comments.postId),
		userId
			? db
					.select({ postId: likes.postId })
					.from(likes)
					.where(and(inArray(likes.postId, postIds), eq(likes.userId, userId)))
			: Promise.resolve([]),
	]);

	const likeCountByPost = new Map(likeCounts.map((r) => [r.postId, r.count]));
	const commentCountByPost = new Map(commentCounts.map((r) => [r.postId, r.count]));
	const likedPostIds = new Set(userLikes.map((r) => r.postId));

	return posts.map((post) => ({
		...post,
		likeCount: likeCountByPost.get(post.id) ?? 0,
		commentCount: commentCountByPost.get(post.id) ?? 0,
		isLiked: likedPostIds.has(post.id),
	}));
}
