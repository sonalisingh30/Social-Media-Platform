import type { ServiceError } from "@grpc/grpc-js";
import { toGrpcStatus } from "../lib/errors";
import { getTraceId, logStructured, runWithTrace } from "../lib/tracing";

/**
 * Wraps a gRPC service implementation with request tracing, structured logs, and
 * consistent RpcError mapping without changing protobuf response shapes.
 */
export function wrapGrpcService<T extends object>(serviceName: string, handler: T): T {
	return new Proxy(handler, {
		get(target, prop, receiver) {
			const value = Reflect.get(target, prop, receiver);
			if (typeof value !== "function" || prop === "then") {
				return value;
			}

			const methodName = String(prop);

			return async (request: unknown) => {
				return runWithTrace({ service: serviceName, method: methodName }, async () => {
					const startedAt = Date.now();
					logStructured("info", "gRPC request started", {
						service: serviceName,
						method: methodName,
					});

					try {
						const result = await value.call(target, request);
						logStructured("info", "gRPC request completed", {
							service: serviceName,
							method: methodName,
							durationMs: Date.now() - startedAt,
						});
						return result;
					} catch (error) {
						const { code, message } = toGrpcStatus(error);
						logStructured("error", "gRPC request failed", {
							service: serviceName,
							method: methodName,
							durationMs: Date.now() - startedAt,
							grpcCode: code,
							error: message,
						});
						const grpcError = new Error(`[trace:${getTraceId()}] ${message}`) as ServiceError;
						grpcError.code = code;
						grpcError.details = message;
						throw grpcError;
					}
				});
			};
		},
	}) as T;
}
