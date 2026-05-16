import * as stylex from "@stylexjs/stylex";
import { Flag } from "lucide-react";
import { useState } from "react";
import { submitReport } from "../../server/functions/reports";
import { colors, radii, semanticColors, spacing } from "../../tokens.stylex";

const styles = stylex.create({
	button: {
		display: "flex",
		alignItems: "center",
		gap: spacing.xs,
		padding: spacing.sm,
		borderRadius: radii.full,
		backgroundColor: "transparent",
		border: "none",
		cursor: "pointer",
		color: semanticColors.textTertiary,
		fontSize: "0.8125rem",
		transition: "all 0.2s",
		":hover": {
			color: colors.orange500,
			backgroundColor: colors.gray100,
		},
	},
	overlay: {
		position: "fixed",
		inset: 0,
		backgroundColor: "rgba(0, 0, 0, 0.4)",
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		zIndex: 50,
		padding: spacing.lg,
	},
	dialog: {
		backgroundColor: semanticColors.surfaceCard,
		borderRadius: radii.xl,
		padding: spacing.xl,
		width: "100%",
		maxWidth: "24rem",
		boxShadow: "0 20px 40px rgba(0,0,0,0.15)",
	},
	title: {
		fontSize: "1.125rem",
		fontWeight: 700,
		color: semanticColors.textPrimary,
		marginBottom: spacing.md,
	},
	field: {
		marginBottom: spacing.md,
	},
	label: {
		display: "block",
		fontSize: "0.8125rem",
		fontWeight: 600,
		marginBottom: spacing.xs,
		color: semanticColors.textSecondary,
	},
	select: {
		width: "100%",
		padding: spacing.sm,
		borderRadius: radii.md,
		border: `1px solid ${semanticColors.borderSubtle}`,
	},
	textarea: {
		width: "100%",
		padding: spacing.sm,
		borderRadius: radii.md,
		border: `1px solid ${semanticColors.borderSubtle}`,
		minHeight: "4rem",
		resize: "vertical",
	},
	actions: {
		display: "flex",
		justifyContent: "flex-end",
		gap: spacing.sm,
		marginTop: spacing.lg,
	},
	actionButton: {
		paddingLeft: spacing.lg,
		paddingRight: spacing.lg,
		paddingTop: spacing.sm,
		paddingBottom: spacing.sm,
		borderRadius: radii.full,
		fontWeight: 600,
		fontSize: "0.875rem",
		border: "none",
		cursor: "pointer",
	},
	cancel: {
		backgroundColor: semanticColors.bgSecondary,
		color: semanticColors.textSecondary,
	},
	submit: {
		backgroundColor: colors.orange500,
		color: colors.white,
		":disabled": {
			opacity: 0.5,
			cursor: "not-allowed",
		},
	},
	error: {
		color: semanticColors.error,
		fontSize: "0.8125rem",
		marginBottom: spacing.sm,
	},
});

const REASONS = [
	{ value: "spam", label: "Spam" },
	{ value: "harassment", label: "Harassment" },
	{ value: "inappropriate", label: "Inappropriate content" },
	{ value: "misinformation", label: "Misinformation" },
	{ value: "other", label: "Other" },
] as const;

interface ReportButtonProps {
	targetType: "post" | "comment" | "user";
	targetId: string;
}

export function ReportButton({ targetType, targetId }: ReportButtonProps) {
	const [open, setOpen] = useState(false);
	const [reason, setReason] = useState<string>("spam");
	const [description, setDescription] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	const handleSubmit = async () => {
		setLoading(true);
		setError("");
		try {
			await submitReport({
				data: {
					targetType,
					targetId,
					reason,
					description: description.trim() || undefined,
				},
			});
			setOpen(false);
			setDescription("");
			alert("Report submitted. Thank you for helping keep Chirp safe.");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to submit report");
		} finally {
			setLoading(false);
		}
	};

	return (
		<>
			<button
				type="button"
				onClick={() => setOpen(true)}
				{...stylex.props(styles.button)}
				title="Report"
			>
				<Flag size={16} />
			</button>
			{open && (
				<div {...stylex.props(styles.overlay)} role="dialog" aria-modal="true">
					<div {...stylex.props(styles.dialog)}>
						<h3 {...stylex.props(styles.title)}>Report content</h3>
						{error && <p {...stylex.props(styles.error)}>{error}</p>}
						<div {...stylex.props(styles.field)}>
							<label {...stylex.props(styles.label)} htmlFor="report-reason">
								Reason
							</label>
							<select
								id="report-reason"
								value={reason}
								onChange={(e) => setReason(e.target.value)}
								{...stylex.props(styles.select)}
							>
								{REASONS.map((r) => (
									<option key={r.value} value={r.value}>
										{r.label}
									</option>
								))}
							</select>
						</div>
						<div {...stylex.props(styles.field)}>
							<label {...stylex.props(styles.label)} htmlFor="report-details">
								Additional details (optional)
							</label>
							<textarea
								id="report-details"
								value={description}
								onChange={(e) => setDescription(e.target.value)}
								{...stylex.props(styles.textarea)}
							/>
						</div>
						<div {...stylex.props(styles.actions)}>
							<button
								type="button"
								onClick={() => setOpen(false)}
								{...stylex.props(styles.actionButton, styles.cancel)}
							>
								Cancel
							</button>
							<button
								type="button"
								onClick={handleSubmit}
								disabled={loading}
								{...stylex.props(styles.actionButton, styles.submit)}
							>
								{loading ? "Submitting..." : "Submit report"}
							</button>
						</div>
					</div>
				</div>
			)}
		</>
	);
}
