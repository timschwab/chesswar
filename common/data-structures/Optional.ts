import { SerDePlugin } from "../message-types/SerDePlugin.ts";

export class Optional<T> {
	private readonly delegate: OptionalDelegate<T>;

	private constructor(delegate: OptionalDelegate<T>) {
		this.delegate = delegate;
	}

	// Serialization and deserialization
	static serde(): SerDePlugin {
		// The goal is to have optionals serialize to something that looks like {__optional__: <value | null>}

		const jsonPrefix = "__optional__";
		const replacer = (_key: string, value: unknown) => {
			if (value instanceof Optional) {
				return {
					[jsonPrefix]: value.isPresent() ? value.get() : null
				};
			} else {
				return value;
			}
		};
		const reviver = (_key: string, value: unknown) => {
			if (
				typeof value === "object" && // It's an object
				value !== null && // `typeof null` === "object", lol
				jsonPrefix in value && // It's an optional object
				Object.keys(value).length === 1 // It's not _not_ an optional object
			) {
				return Optional.ofNullable(value[jsonPrefix]);
			} else {
				return value;
			}
		};

		return { replacer, reviver };
	}

	// Static constructors
	static of<T>(value: T): Optional<T> {
		const delegate = new PresentOptional(value);
		return new Optional<T>(delegate);
	}

	static empty<T>(): Optional<T> {
		return new Optional<T>(EMPTY_OPTIONAL);
	}

	static ofNullable<T>(value: T | null): Optional<T> {
		if (value === null) {
			return Optional.empty();
		} else {
			return Optional.of(value);
		}
	}

	// Core functions
	get(): T {
		return this.delegate.get();
	}

	isPresent(): boolean {
		return this.delegate.isPresent();
	}

	// Utility functions
	isEmpty(): boolean {
		return !this.delegate.isPresent();
	}

	map<NewType>(mapper: (value: T) => NewType): Optional<NewType> {
		if (this.delegate.isPresent()) {
			return Optional.of(mapper(this.delegate.get()));
		} else {
			return Optional.empty();
		}
	}

	ifPresent(callback: (value: T) => void): void {
		if (this.delegate.isPresent()) {
			callback(this.delegate.get());
		}
	}
}

interface OptionalDelegate<T> {
	get: () => T;
	isPresent: () => boolean;
}

class PresentOptional<T> implements OptionalDelegate<T> {
	private readonly value: T;

	constructor(value: T) {
		this.value = value;
	}

	get() {
		return this.value;
	}

	isPresent() {
		return true;
	}
}

const EMPTY_OPTIONAL: OptionalDelegate<never> = {
	get: () => {
		throw "Trying to get value on empty optional";
	},
	isPresent: () => false
};
