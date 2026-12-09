
export const STASH_KEY = (character: string) => `sk-${character}`;
export const INDEX_KEY = `sk-index`;
export const FORM_CACHE_KEY = "sk-form-cache";

export function storageUpdate<T>(key: string, upd: (old: T) => T, def: string) {
	const old = JSON.parse(window.localStorage.getItem(key) ?? def);
	window.localStorage.setItem(key, JSON.stringify(upd(old)));
}

export function sleep(ms: number) {
	return new Promise(r => setTimeout(r, ms));
}

export const MACRO_N = "2238c987-011f-48e2-a3bb-9f99ca86d1a3-n";
export const MACRO_P = "2238c987-011f-48e2-a3bb-9f99ca86d1a3-p";
export const MACRO_0 = "2238c987-011f-48e2-a3bb-9f99ca86d1a3-0";
export const MACRO_1 = "2238c987-011f-48e2-a3bb-9f99ca86d1a3-1";
export const MACRO_2 = "2238c987-011f-48e2-a3bb-9f99ca86d1a3-2";
export const MACRO_3 = "2238c987-011f-48e2-a3bb-9f99ca86d1a3-3";
export const MACRO_4 = "2238c987-011f-48e2-a3bb-9f99ca86d1a3-4";
