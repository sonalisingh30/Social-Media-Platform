import { createHash } from "node:crypto";
import { eq } from "drizzle-orm";
import jwt from "jsonwebtoken";
import { describe, expect, it } from "vitest";
import { createTestUser } from "../../tests/helpers";
import { db, schema } from "../db";
import { createSessionToken, JWT_SECRET, resolveAuthContext } from "../middleware/auth";
import { loginUser, registerUser } from "./auth.service";
import { hashPassword, isLegacyPasswordHash, verifyPassword } from "./password";

const { users } = schema;

describe("Credential security", () => {
	it("stores new passwords with bcrypt, not legacy SHA-256", async () => {
		const hash = await hashPassword("password123");
		expect(hash.startsWith("$2")).toBe(true);
		expect(isLegacyPasswordHash(hash)).toBe(false);
	});

	it("verifies legacy SHA-256 hashes for backwards-compatible login", async () => {
		const legacyHash = createHash("sha256").update("password123salt").digest("hex");
		const valid = await verifyPassword("password123", legacyHash);
		expect(valid).toBe(true);
	});

	it("migrates legacy hash to bcrypt after successful login", async () => {
		const legacyHash = createHash("sha256").update("password123salt").digest("hex");
		await createTestUser({
			email: "legacy-migrate@example.com",
			password: "password123",
		});
		await db
			.update(users)
			.set({ passwordHash: legacyHash })
			.where(eq(users.email, "legacy-migrate@example.com"));

		await loginUser({ email: "legacy-migrate@example.com", password: "password123" });

		const user = await db
			.select({ passwordHash: users.passwordHash })
			.from(users)
			.where(eq(users.email, "legacy-migrate@example.com"))
			.get();

		expect(user?.passwordHash.startsWith("$2")).toBe(true);
	});

	it("registers users with bcrypt hashes", async () => {
		await registerUser({
			email: "bcrypt-new@example.com",
			username: "bcryptuser",
			displayName: "Bcrypt User",
			password: "password123",
		});

		const user = await db
			.select({ passwordHash: users.passwordHash })
			.from(users)
			.where(eq(users.email, "bcrypt-new@example.com"))
			.get();

		expect(user?.passwordHash.startsWith("$2")).toBe(true);
	});
});

describe("Client/API trust", () => {
	it("rejects privilege escalation via forged JWT role claims", async () => {
		const user = await createTestUser({ role: "user" });
		const forgedToken = jwt.sign(
			{ userId: user.id, username: user.username, role: "admin" },
			JWT_SECRET,
			{ expiresIn: 3600 },
		);

		const auth = await resolveAuthContext(forgedToken);
		expect(auth.role).toBe("user");
	});

	it("issues API tokens with the user's actual role from the database", async () => {
		const admin = await createTestUser({ role: "admin", email: "api-admin@example.com" });
		const token = createSessionToken({
			userId: admin.id,
			username: admin.username,
			role: "admin",
		});

		const auth = await resolveAuthContext(token);
		expect(auth.role).toBe("admin");
	});
});
