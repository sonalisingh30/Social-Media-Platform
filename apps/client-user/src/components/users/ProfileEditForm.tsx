import * as stylex from "@stylexjs/stylex";
import { useState } from "react";
import { updateProfile } from "../../server/functions/users";
import { colors, radii, semanticColors, spacing } from "../../tokens.stylex";

const styles = stylex.create({
	form: {
		marginTop: spacing.lg,
		padding: spacing.lg,
		backgroundColor: semanticColors.bgSecondary,
		borderRadius: radii.lg,
		border: `1px solid ${semanticColors.borderSubtle}`,
	},
	field: {
		marginBottom: spacing.md,
	},
	label: {
		display: "block",
		fontSize: "0.8125rem",
		fontWeight: 600,
		color: semanticColors.textSecondary,
		marginBottom: spacing.xs,
	},
	input: {
		width: "100%",
		padding: spacing.sm,
		borderRadius: radii.md,
		border: `1px solid ${semanticColors.borderSubtle}`,
		fontSize: "0.9375rem",
	},
	textarea: {
		width: "100%",
		padding: spacing.sm,
		borderRadius: radii.md,
		border: `1px solid ${semanticColors.borderSubtle}`,
		fontSize: "0.9375rem",
		minHeight: "4rem",
		resize: "vertical",
	},
	actions: {
		display: "flex",
		gap: spacing.sm,
		justifyContent: "flex-end",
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
		backgroundImage: `linear-gradient(135deg, ${colors.indigo500}, ${colors.purple500})`,
		color: colors.white,
		":disabled": {
			opacity: 0.5,
			cursor: "not-allowed",
		},
	},
	error: {
		fontSize: "0.8125rem",
		color: semanticColors.error,
		marginBottom: spacing.sm,
	},
});

interface ProfileEditFormProps {
	initialDisplayName: string;
	initialBio: string;
	initialAvatarUrl?: string | null;
	onSuccess: () => void;
	onCancel: () => void;
}

export function ProfileEditForm({
	initialDisplayName,
	initialBio,
	initialAvatarUrl,
	onSuccess,
	onCancel,
}: ProfileEditFormProps) {
	const [displayName, setDisplayName] = useState(initialDisplayName);
	const [bio, setBio] = useState(initialBio || "");
	const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl || "");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!displayName.trim()) return;

		setLoading(true);
		setError("");
		try {
			await updateProfile({
				data: {
					displayName: displayName.trim(),
					bio: bio.trim() || undefined,
					avatarUrl: avatarUrl.trim() || undefined,
				},
			});
			onSuccess();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to update profile");
		} finally {
			setLoading(false);
		}
	};

	return (
		<form onSubmit={handleSubmit} {...stylex.props(styles.form)}>
			{error && <p {...stylex.props(styles.error)}>{error}</p>}
			<div {...stylex.props(styles.field)}>
				<label {...stylex.props(styles.label)} htmlFor="profile-display-name">
					Display name
				</label>
				<input
					id="profile-display-name"
					value={displayName}
					onChange={(e) => setDisplayName(e.target.value)}
					{...stylex.props(styles.input)}
					maxLength={50}
				/>
			</div>
			<div {...stylex.props(styles.field)}>
				<label {...stylex.props(styles.label)} htmlFor="profile-bio">
					Bio
				</label>
				<textarea
					id="profile-bio"
					value={bio}
					onChange={(e) => setBio(e.target.value)}
					{...stylex.props(styles.textarea)}
					maxLength={160}
					placeholder="Tell people about yourself"
				/>
			</div>
			<div {...stylex.props(styles.field)}>
				<label {...stylex.props(styles.label)} htmlFor="profile-avatar">
					Avatar URL
				</label>
				<input
					id="profile-avatar"
					value={avatarUrl}
					onChange={(e) => setAvatarUrl(e.target.value)}
					{...stylex.props(styles.input)}
					placeholder="https://..."
				/>
			</div>
			<div {...stylex.props(styles.actions)}>
				<button type="button" onClick={onCancel} {...stylex.props(styles.button, styles.cancel)}>
					Cancel
				</button>
				<button
					type="submit"
					disabled={loading || !displayName.trim()}
					{...stylex.props(styles.button, styles.save)}
				>
					{loading ? "Saving..." : "Save profile"}
				</button>
			</div>
		</form>
	);
}
