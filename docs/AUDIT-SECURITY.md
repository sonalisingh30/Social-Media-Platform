# Security audit — Issue 1

## Credential storage vulnerability

**What:** Passwords were hashed with SHA-256 and a single static salt (`password + "salt"`).

**Severity:** Critical. SHA-256 is fast and unsuitable for passwords; the shared salt enables rainbow-table attacks. A database leak exposes crackable credentials at scale.

**Exploit:** Attacker exfiltrates `password_hash` values and cracks them offline with precomputed tables or GPU hashing.

**Fix:** New passwords use bcrypt (cost 12). Legacy SHA-256 hashes still verify at login; on success the hash is upgraded to bcrypt in place so seeded users keep working without plaintext.

## Client/API trust vulnerability

**What:** User and admin clients re-signed JWTs locally (`jsonwebtoken` on the server functions), choosing their own `role` claim. A user session could mint `role: "admin"` while the database still had `role: "user"`.

**Severity:** Critical. Privilege escalation to admin gRPC endpoints.

**Exploit:** Tamper with session handling or call `jwt.sign` with an elevated role using the known default `GRPC_JWT_SECRET`.

**Fix:**

1. Clients store only the API-issued `sessionToken` from login/register in the encrypted cookie session.
2. `resolveAuthContext` re-loads role from the database on privileged routes (admin handlers).

Tests: `apps/api/src/services/auth.security.test.ts`.
