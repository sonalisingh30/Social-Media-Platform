import { and, eq } from "drizzle-orm";
import { db, schema } from "../db";
import { generateId } from "./utils";

const { reports, posts, comments, users } = schema;

export type ReportTargetType = "post" | "comment" | "user";

const VALID_REASONS = ["spam", "harassment", "inappropriate", "misinformation", "other"] as const;

export interface CreateReportInput {
	reporterId: string;
	targetType: ReportTargetType;
	targetId: string;
	reason: string;
	description?: string;
}

async function targetExists(targetType: ReportTargetType, targetId: string): Promise<boolean> {
	if (targetType === "post") {
		const post = await db.select({ id: posts.id }).from(posts).where(eq(posts.id, targetId)).get();
		return !!post;
	}
	if (targetType === "comment") {
		const comment = await db
			.select({ id: comments.id })
			.from(comments)
			.where(eq(comments.id, targetId))
			.get();
		return !!comment;
	}
	const user = await db.select({ id: users.id }).from(users).where(eq(users.id, targetId)).get();
	return !!user;
}

export async function createReport(input: CreateReportInput) {
	if (!VALID_REASONS.includes(input.reason as (typeof VALID_REASONS)[number])) {
		throw new Error("Invalid report reason");
	}

	if (!(await targetExists(input.targetType, input.targetId))) {
		throw new Error("Report target not found");
	}

	if (input.targetType === "user" && input.targetId === input.reporterId) {
		throw new Error("You cannot report yourself");
	}

	const existing = await db
		.select()
		.from(reports)
		.where(
			and(
				eq(reports.reporterId, input.reporterId),
				eq(reports.targetType, input.targetType),
				eq(reports.targetId, input.targetId),
				eq(reports.status, "pending"),
			),
		)
		.get();

	if (existing) {
		throw new Error("You have already reported this content");
	}

	const reportId = generateId();
	await db.insert(reports).values({
		id: reportId,
		reporterId: input.reporterId,
		targetType: input.targetType,
		targetId: input.targetId,
		reason: input.reason,
		description: input.description,
		status: "pending",
	});

	return { reportId };
}
