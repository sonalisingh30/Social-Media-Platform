import { createServerFn } from "@tanstack/react-start";
import { getGrpcClient, requireGrpcSessionToken } from "../../lib/grpc.server";

export const submitReport = createServerFn({ method: "POST" })
	.inputValidator(
		(d: {
			targetType: "post" | "comment" | "user";
			targetId: string;
			reason: string;
			description?: string;
		}) => d,
	)
	.handler(async ({ data }) => {
		const sessionToken = await requireGrpcSessionToken();
		const client = getGrpcClient();

		const { response } = await client.reports.createReport({
			sessionToken,
			targetType: data.targetType,
			targetId: data.targetId,
			reason: data.reason,
			description: data.description,
		});

		if (!response.success) {
			throw new Error(response.error || "Failed to submit report");
		}

		return { success: true, reportId: response.reportId };
	});
