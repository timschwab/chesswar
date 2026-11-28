export interface SerDePlugin {
	replacer: (key: string, value: unknown) => unknown;
	reviver: (key: string, value: unknown) => unknown;
}
