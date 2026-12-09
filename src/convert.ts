import { MACRO_0, MACRO_1, MACRO_2, MACRO_3, MACRO_4, MACRO_N, MACRO_P } from "./utils";

type RawEntry = {
	chat: {
		id: string;
		name: string;
		chat_name: string;
		avatar: string;
		description: string;
		first_message: string;
		first_messages: string[];
		allow_proxy: boolean;
		is_nsfw: boolean;
		is_image_nsfw: boolean;
		is_public: boolean;
		is_deleted: boolean;
		is_force_removed: boolean;
		soundcloud_track_id: string | null;
	};
	prompt: string;
};

const MACROS: [string, string][] = [
	[MACRO_N, "{{user}}"],
	[MACRO_P, "{{persona}}"],
	[MACRO_0, "{{sub}}"],
	[MACRO_1, "{{obj}}"],
	[MACRO_2, "{{poss}}"],
	[MACRO_3, "{{poss_p}}"],
	[MACRO_4, "{{ref}}"],
];

const unplaceholder = (s: string) =>
	MACROS.reduce((acc, [value, macro]) => acc.replaceAll(value, macro), s);

function section(prompt: string, tag: string): string {
	const open = `<${tag}>`;
	const close = `</${tag}>`;
	const start = prompt.indexOf(open);
	if (start < 0) return "";
	const end = prompt.lastIndexOf(close);
	if (end < start) return "";
	return prompt.slice(start + open.length, end).trim();
}

function parsePrompt(prompt: string) {
	const personaName = prompt.match(/<([^<>\n]+?)'s Persona>/)?.[1];
	return {
		description: personaName ? section(prompt, `${personaName}'s Persona`) : "",
		scenario: section(prompt, "Scenario"),
		mes_example: section(prompt, "example_dialogs"),
	};
}

export function toCard(raw: RawEntry) {
	const now = Date.now();
	const { chat } = raw;
	const p = parsePrompt(raw.prompt);
	const [first = chat.first_message ?? "", ...alternates] = chat.first_messages ?? [];

	return {
		spec: "chara_card_v2",
		spec_version: "2.0",
		data: {
			name: chat.chat_name,
			description: unplaceholder(p.description),
			personality: "",
			scenario: unplaceholder(p.scenario),
			first_mes: first,
			mes_example: unplaceholder(p.mes_example),
			creator_notes: chat.description ?? "",
			system_prompt: "",
			post_history_instructions: "",
			alternate_greetings: alternates,
			character_book: null,
			tags: [] as string[], // not present in the raw dump
			creator: "", // not present in the raw dump
			character_version: `https://janitorai.com/characters/${chat.id}`,
			avatar: chat.avatar ? `https://ella.janitorai.com/bot-avatars/${chat.avatar}` : "",
			extensions: {},
		},
		metadata: {
			version: "1.0.0",
			created: now,
			modified: now,
			tool: { name: "soulkiller", version: "0.0.0" },
			raw_description_html: chat.description ?? "",
			janitor_character_name: chat.name,
			janitor_character_chatname: chat.chat_name,
			janitor_character_id: chat.id,
			janitor_is_nsfw: chat.is_nsfw,
			janitor_is_image_nsfw: chat.is_image_nsfw,
			janitor_is_public: chat.is_public,
			janitor_allow_proxy: chat.allow_proxy,
			janitor_soundcloud_track_id: chat.soundcloud_track_id,
			extensions: {},
		},
	};
}
export type Card = ReturnType<typeof toCard>;
