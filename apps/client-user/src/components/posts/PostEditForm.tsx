import * as stylex from "@stylexjs/stylex";
import { useState } from "react";
import { updatePost } from "../../server/functions/posts";
import { colors, radii, semanticColors, spacing } from "../../tokens.stylex";
import { CharacterCount } from "../shared/CharacterCount";

const styles = stylex.create({
	container: {
		marginTop: spacing.md,
		padding: spacing.md,
		backgroundColor: semanticColors.bgSecondary,
		borderRadius: radii.lg,
		border: `1px solid ${semanticColors.borderSubtle}`,
	},
	label: {
		fontSize: "0.875rem",
		fontWeight: 600,
		color: semanticColors.textPrimary,
		marginBottom: spacing.sm,
		display: "block",
	},
	textarea: {
		width: "100%",
		padding: spacing.md,
		fontSize: "0.9375rem",
		borderRadius: radii.lg,
		border: `1px solid ${semanticColors.borderSubtle}`,
		resize: "vertical",
		minHeight: "5rem",
		outline: "none",
		lineHeight: 1.5,
	},
	actions: {
		display: "flex",
		justifyContent: "flex-end",
		gap: spacing.sm,
		marginTop: spacing.md,
	},
	button: {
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
		backgroundColor: "transparent",
		color: semanticColors.textSecondary,
	},
	save: {
		backgroundImage: `linear-gradient(135deg, ${colors.blue500}, ${colors.blue600})`,
		color: colors.white,
		":disabled": {
			opacity: 0.5,
			cursor: "not-allowed",
		},
	},
	error: {
		marginTop: spacing.sm,
		fontSize: "0.8125rem",
		color: semanticColors.error,
	},
});

interface PostEditFormProps {
	postId: string;
	initialContent: string;
	createdAt: Date;
	onSuccess: () => void;
	onCancel: () => void;
}

export function PostEditForm({
	postId,
	initialContent,
	createdAt,
	onSuccess,
	onCancel,
}: PostEditFormProps) {
	const [content, setContent] = useState(initialContent);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	const canEdit = Date.now() - createdAt.getTime() < 5 * 60 * 1000;

	const handleSave = async () => {
		if (!canEdit) {
			setError("Edit window has expired (5 minutes)");
			return;
		}
		if (content.trim().length === 0 || content.length > 280) return;

		setLoading(true);
		setError("");
		try {
			await updatePost({ data: { postId, content: content.trim() } });
			onSuccess();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to update post");
		} finally {
			setLoading(false);
		}
	};

	if (!canEdit) {
		return (
			<p {...stylex.props(styles.error)}>
				This post can no longer be edited (5-minute window expired).
			</p>
		);
	}

	return (
		<div {...stylex.props(styles.container)}>
			<label {...stylex.props(styles.label)} htmlFor={`edit-${postId}`}>
				Edit chirp
			</label>
			<textarea
				id={`edit-${postId}`}
				value={content}
				onChange={(e) => setContent(e.target.value)}
				{...stylex.props(styles.textarea)}
				rows={4}
			/>
			<CharacterCount count={content.length} max={280} />
			{error && <p {...stylex.props(styles.error)}>{error}</p>}
			<div {...stylex.props(styles.actions)}>
				<button type="button" onClick={onCancel} {...stylex.props(styles.button, styles.cancel)}>
					Cancel
				</button>
				<button
					type="button"
					onClick={handleSave}
					disabled={loading || content.trim().length === 0 || content.length > 280}
					{...stylex.props(styles.button, styles.save)}
				>
					{loading ? "Saving..." : "Save"}
				</button>
			</div>
		</div>
	);
}
