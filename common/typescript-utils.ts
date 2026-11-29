export type UnpackTuple<T> = T extends readonly (infer Element)[] ? Element : never;

// Getting into some truly black magic here, and need the `any`
export type Newable<T> = { new (...args: any[]): T };

export function objectKeys<K extends PropertyKey, V>(obj: Record<K, V>): K[] {
	const result = Object.keys(obj) as K[];
	return result;
}

export function objectEntries<K extends PropertyKey, V>(obj: Record<K, V>): [K, V][] {
	const result = Object.entries(obj) as [K, V][];
	return result;
}

export function objectFromEntries<K extends PropertyKey, V>(entries: [K, V][]): Record<K, V> {
	const result = Object.fromEntries(entries) as Record<K, V>;
	return result;
}

export function objectMap<K extends PropertyKey, V1, V2>(
	obj: Record<K, V1>,
	mapper: (key: K, value: V1, index: number) => V2
): Record<K, V2> {
	const entries = objectEntries(obj);
	const mapped = entries.map(([key, value], index) => [key, mapper(key, value, index)] as [K, V2]);
	const result = objectFromEntries(mapped);

	return result;
}

export function arrayFill<T, U extends T>(arr: T[], val: U): U[] {
	const res = arr.fill(val) as U[];
	return res;
}

export function range(length: number): number[] {
	const result = new Array(length);
	for (let i = 0; i < length; i++) {
		result[i] = i;
	}
	return result;
}

export function removeNulls<T>(arr: (T | null)[]): T[] {
	return arr.filter((element) => element !== null);
}
