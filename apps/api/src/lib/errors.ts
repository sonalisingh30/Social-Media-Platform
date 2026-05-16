import { status as GrpcStatus } from "@grpc/grpc-js";

export type AppErrorCode =
	| "UNAUTHENTICATED"
	| "PERMISSION_DENIED"
	| "NOT_FOUND"
	| "INVALID_ARGUMENT"
	| "CONFLICT"
	| "FAILED_PRECONDITION"
	| "INTERNAL";

const GRPC_STATUS_BY_CODE: Record<AppErrorCode, number> = {
	UNAUTHENTICATED: GrpcStatus.UNAUTHENTICATED,
	PERMISSION_DENIED: GrpcStatus.PERMISSION_DENIED,
	NOT_FOUND: GrpcStatus.NOT_FOUND,
	INVALID_ARGUMENT: GrpcStatus.INVALID_ARGUMENT,
	CONFLICT: GrpcStatus.ALREADY_EXISTS,
	FAILED_PRECONDITION: GrpcStatus.FAILED_PRECONDITION,
	INTERNAL: GrpcStatus.INTERNAL,
};

export class AppError extends Error {
	readonly code: AppErrorCode;
	readonly exposeMessage: boolean;

	constructor(code: AppErrorCode, message: string, exposeMessage = true) {
		super(message);
		this.name = "AppError";
		this.code = code;
		this.exposeMessage = exposeMessage;
	}
}

export function toGrpcStatus(error: unknown): { code: number; message: string } {
	if (error instanceof AppError) {
		return {
			code: GRPC_STATUS_BY_CODE[error.code],
			message: error.exposeMessage ? error.message : "Request failed",
		};
	}

	if (error instanceof Error) {
		const message = error.message.toLowerCase();
		if (message.includes("authentication") || message.includes("invalid or expired session")) {
			return { code: GrpcStatus.UNAUTHENTICATED, message: error.message };
		}
		if (message.includes("not found")) {
			return { code: GrpcStatus.NOT_FOUND, message: error.message };
		}
		if (message.includes("admin access") || message.includes("only delete your own")) {
			return { code: GrpcStatus.PERMISSION_DENIED, message: error.message };
		}
		if (message.includes("already exists") || message.includes("already taken")) {
			return { code: GrpcStatus.ALREADY_EXISTS, message: error.message };
		}
		return { code: GrpcStatus.INTERNAL, message: error.message };
	}

	return { code: GrpcStatus.INTERNAL, message: "Internal server error" };
}
