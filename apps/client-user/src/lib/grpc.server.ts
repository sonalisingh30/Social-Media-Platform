import { type ChirpClient, createChirpClient } from "@chirp/grpc-client";
import { getSessionData } from "./session.server";

const GRPC_HOST = process.env.GRPC_API_HOST || "localhost:50051";

let grpcClient: ChirpClient | null = null;

export function getGrpcClient(): ChirpClient {
	if (!grpcClient) {
		grpcClient = createChirpClient({
			host: GRPC_HOST,
			secure: process.env.NODE_ENV === "production",
		});
	}
	return grpcClient;
}

/**
 * Returns the API-issued session token stored at login time.
 * The client must never mint its own JWT — only the API signs auth tokens.
 */
export async function getGrpcSessionToken(): Promise<string | undefined> {
	const session = await getSessionData();
	return session?.sessionToken;
}

export async function requireGrpcSessionToken(): Promise<string> {
	const token = await getGrpcSessionToken();
	if (!token) {
		throw new Error("Authentication required");
	}
	return token;
}

export function fromProtoTimestamp(
	timestamp: { seconds: bigint; nanos: number } | undefined,
): Date {
	if (!timestamp) {
		return new Date();
	}
	return new Date(Number(timestamp.seconds) * 1000 + Math.floor(timestamp.nanos / 1000000));
}
