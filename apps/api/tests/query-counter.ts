let queryCount = 0;

export function getQueryCount(): number {
	return queryCount;
}

export function resetQueryCount(): void {
	queryCount = 0;
}

export function installQueryCounter(client: {
	execute: (...args: unknown[]) => Promise<unknown>;
}): void {
	const originalExecute = client.execute.bind(client);
	client.execute = async (...args: unknown[]) => {
		queryCount++;
		return originalExecute(...args);
	};
}
