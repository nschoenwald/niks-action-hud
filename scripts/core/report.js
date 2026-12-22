/** Error reports for work that is repeated on every refresh: each distinct problem reaches the console once. */

const reported = new Set();

/** Log `error` once per `where` and message. */
export function reportOnce(where, error) {
	const key = `${where}|${error?.message ?? error}`;
	if (reported.has(key)) return;
	reported.add(key);
	console.error(`Nik's Action HUD | ${where}:`, error);
}
