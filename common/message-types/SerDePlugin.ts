import { Newable } from "../typescript-utils.ts";

export interface SerDePlugin {
	replacer: (key: string, value: unknown) => unknown;
	reviver: (key: string, value: unknown) => unknown;
}

// The goal is to have target objects serialize to something that looks like {<prefix>: <value>}
export function createSerDePlugin<TStructured, TSerialized>(
	prefix: string,
	targetClass: Newable<TStructured>,
	serializeFunc: (data: TStructured) => TSerialized,
	deserializeFunc: (data: TSerialized) => TStructured
): SerDePlugin {
	const replacer = (_key: string, value: unknown) => {
		if (value instanceof targetClass) {
			return {
				[prefix]: serializeFunc(value)
			};
		} else {
			return value;
		}
	};
	const reviver = (_key: string, value: unknown) => {
		if (
			typeof value === "object" && // It's an object
			value !== null && // `typeof null` === "object" apparently, lol
			prefix in value && // It's the type of object we are looking for
			Object.keys(value).length === 1 // It's got only one property, so we are def g2g
		) {
			const original = (value as Record<string, TSerialized>)[prefix];
			return deserializeFunc(original);
		} else {
			return value;
		}
	};

	return { replacer, reviver };
}
