import { Optional } from "../data-structures/Optional.ts";
import { SerDePlugin } from "./SerDePlugin.ts";

const allPlugins: SerDePlugin[] = [
	Optional.serde()
];

export class SerDe {
	static serialize<T>(message: T): string {
		return JSON.stringify(message, SerDe.replacer);
	}

	static deserialize<T>(message: string): T {
		return JSON.parse(message, SerDe.reviver) as T;
	}

	private static replacer(key: string, value: unknown): unknown {
		let current = value;
		for (const plugin of allPlugins) {
			current = plugin.replacer(key, current);
		}
		return current;
	}

	private static reviver(key: string, value: unknown): unknown {
		let current = value;
		for (const plugin of allPlugins) {
			current = plugin.reviver(key, current);
		}
		return current;
	}
}
