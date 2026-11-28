export class Optional<T> {
	private readonly delegate: OptionalDelegate<T>;

	private constructor(delegate: OptionalDelegate<T>) {
		this.delegate = delegate;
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

	static from<T>(serialized: SerializedOptional<T>): Optional<T> {
		if (serialized.isPresent) {
			if (serialized.value === undefined) {
				throw "SerializedOptional with isPresent = true has an undefined value.";
			} else {
				return Optional.of(serialized.value);
			}
		} else {
			return Optional.empty();
		}
	}

	// Core functions
	get(): T {
		return this.delegate.get();
	}

	isPresent(): boolean {
		return this.delegate.isPresent();
	}

	serialize(): SerializedOptional<T> {
		return this.delegate.serialize();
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
	serialize: () => SerializedOptional<T>;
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

	serialize() {
		return {
			isPresent: true,
			value: this.value
		};
	}
}

const EMPTY_OPTIONAL: OptionalDelegate<never> = {
	get: () => {
		throw "Trying to get value on empty optional";
	},
	isPresent: () => false,
	serialize: () => {
		return {
			isPresent: false,
			value: undefined
		};
	}
};

export interface SerializedOptional<T> {
	isPresent: boolean;
	value: undefined | T;
}
