import type { IReportsService } from "@chirp/proto";
import { resolveAuthContext } from "../../middleware/auth";
import { createReport } from "../../services/reports.service";

export const reportsHandler: IReportsService = {
	async createReport(request) {
		try {
			const auth = await resolveAuthContext(request.sessionToken);
			const result = await createReport({
				reporterId: auth.userId,
				targetType: request.targetType as "post" | "comment" | "user",
				targetId: request.targetId,
				reason: request.reason,
				description: request.description,
			});

			return {
				success: true,
				reportId: result.reportId,
			};
		} catch (error) {
			return {
				success: false,
				reportId: "",
				error: error instanceof Error ? error.message : "Failed to submit report",
			};
		}
	},
};
