import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";

export interface TraceContext {
	traceId: string;
	service: string;
	method: string;
}

const traceStorage = new AsyncLocalStorage<TraceContext>();

export function getTraceContext(): TraceContext | undefined {
	return traceStorage.getStore();
}

export function getTraceId(): string {
	return traceStorage.getStore()?.traceId ?? "no-trace";
}

export function runWithTrace<T>(
	context: Omit<TraceContext, "traceId"> & { traceId?: string },
	fn: () => T,
): T {
	const traceId = context.traceId ?? randomUUID();
	return traceStorage.run({ ...context, traceId }, fn);
}

export function logStructured(
	level: "info" | "warn" | "error",
	message: string,
	fields: Record<string, unknown> = {},
): void {
	const trace = getTraceContext();
	const payload = {
		level,
		message,
		timestamp: new Date().toISOString(),
		traceId: trace?.traceId ?? fields.traceId ?? "no-trace",
		service: trace?.service,
		method: trace?.method,
		...fields,
	};
	const line = JSON.stringify(payload);
	if (level === "error") {
		console.error(line);
	} else if (level === "warn") {
		console.warn(line);
	} else {
		console.log(line);
	}
}
