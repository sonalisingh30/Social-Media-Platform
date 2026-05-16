import { createHash } from "node:crypto";
import bcrypt from "bcryptjs";

const BCRYPT_ROUNDS = 12;

/** Legacy SHA-256 + static salt — fast, no per-user salt; kept only for verification during migration. */
function hashPasswordLegacy(password: string): string {
	return createHash("sha256").update(`${password}salt`).digest("hex");
}

export function isLegacyPasswordHash(hashedPassword: string): boolean {
	return !hashedPassword.startsWith("$2");
}

export async function hashPassword(password: string): Promise<string> {
	return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
	if (isLegacyPasswordHash(hashedPassword)) {
		return hashPasswordLegacy(password) === hashedPassword;
	}
	return bcrypt.compare(password, hashedPassword);
}
