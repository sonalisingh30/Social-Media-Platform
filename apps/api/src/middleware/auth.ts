import type { GrpcSessionPayload } from "@chirp/shared-types";
import { eq } from "drizzle-orm";
import jwt from "jsonwebtoken";
import { db, schema } from "../db";

const JWT_SECRET = process.env.GRPC_JWT_SECRET || "chirp-grpc-jwt-secret-key-at-least-32-chars";

export interface AuthContext {
	userId: string;
	username: string;
	role: "user" | "admin" | "moderator";
}

/**
 * Validates a session token and returns the auth context
 */
export function validateSessionToken(token: string): AuthContext {
	try {
		const decoded = jwt.verify(token, JWT_SECRET) as GrpcSessionPayload;
		return {
			userId: decoded.userId,
			username: decoded.username,
			role: decoded.role,
		};
	} catch (_error) {
		throw new Error("Invalid or expired session token");
	}
}

/**
 * Creates a session token from auth context
 */
export function createSessionToken(
	context: AuthContext,
	expiresInSeconds: number = 7 * 24 * 60 * 60,
): string {
	return jwt.sign(
		{
			userId: context.userId,
			username: context.username,
			role: context.role,
		},
		JWT_SECRET,
		{ expiresIn: expiresInSeconds },
	);
}

/**
 * Requires authentication - throws if token is invalid
 */
export function requireAuth(token: string | undefined): AuthContext {
	if (!token) {
		throw new Error("Authentication required");
	}
	return validateSessionToken(token);
}

/**
 * Validates JWT and re-resolves role from the database so clients cannot escalate
 * privileges by minting tokens with arbitrary role claims.
 */
export async function resolveAuthContext(token: string | undefined): Promise<AuthContext> {
	const jwtContext = requireAuth(token);
	const user = await db
		.select({
			role: schema.users.role,
			bannedAt: schema.users.bannedAt,
			bannedReason: schema.users.bannedReason,
		})
		.from(schema.users)
		.where(eq(schema.users.id, jwtContext.userId))
		.get();

	if (!user) {
		throw new Error("Invalid or expired session token");
	}

	if (user.bannedAt) {
		throw new Error(`Account banned: ${user.bannedReason || "No reason provided"}`);
	}

	return {
		userId: jwtContext.userId,
		username: jwtContext.username,
		role: user.role as AuthContext["role"],
	};
}

/**
 * Requires admin or moderator role
 */
export function requireAdmin(context: AuthContext): void {
	if (context.role !== "admin" && context.role !== "moderator") {
		throw new Error("Admin access required");
	}
}

/**
 * Requires admin role specifically
 */
export function requireSuperAdmin(context: AuthContext): void {
	if (context.role !== "admin") {
		throw new Error("Super admin access required");
	}
}

export { JWT_SECRET };
