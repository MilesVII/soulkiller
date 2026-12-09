import { MACRO_0, MACRO_1, MACRO_2, MACRO_3, MACRO_4, MACRO_N, MACRO_P } from "./utils";
import { sleep } from "./utils";

export async function character(bearer: string, persona: string, userId: string, character: string) {
	const r = await fetch(
		"https://janitorai.com/hampter/chats",
		{
			method: "POST",
			credentials: "include",
			headers: {
				"Content-Type": "application/json",
				"Authorization": bearer
			},
			body: JSON.stringify({ character_id: character, persona_id: persona })
		}
	);
	const cid = (await r.json()).id;
	await sleep(Math.random() * 1000 + 1000);

	const r2 = await fetch(
		`https://janitorai.com/hampter/chats/${cid}`,
		{
			method: "GET",
			credentials: "include",
			headers: {
				"Content-Type": "application/json",
				"Authorization": bearer
			},
		}
	);

	await sleep(Math.random() * 1000 + 1000);

	
	const r3 = await fetch(
		"https://janitorai.com/generateAlpha",
		{
			method: "POST",
			credentials: "include",
			headers: {
				"Content-Type": "application/json",
				"Authorization": bearer
			},
			body: JSON.stringify(payload({
				character,
				persona: persona,
				chat: cid,
				user: userId
			}))
		}
	);
	const sys = (await r3.json()).messages[0].content;

	return {
		chat: (await r2.json()).character,
		prompt: sys
	};
}

type PayloadIDs = {
	character: string,
	persona: string,
	chat: string,
	user: string
};
function payload(id: PayloadIDs) {
	const time = new Date().toISOString();
	return {
		"chat": {
			"character_id": id.character,
			"conversation_locale": null,
			"id": id.chat,
			"persona_id": id.persona,
			"summary": "",
			"user_id": id.user
		},
		"chatMessages": [
			{
				"character_id": id.character,
				"chat_id": id.chat,
				"created_at": time,
				"id": 0,
				"is_bot": true,
				"is_main": true,
				"message": "opening"
			},
			{
				"chat_id": id.chat,
				"created_at": time,
				"id": 0,
				"is_bot": false,
				"is_main": true,
				"message": "bleh",
				"persona_id": id.persona
			}
		],
		"clientPlatform": "web",
		"forcedPromptGenerationCacheRefetch": {
			"character": false,
			"chat": false,
			"profile": false,
			"script": false
		},
		"generateMode": "NEW",
		"generateType": "CHAT",
		"personas": [
			{
				"appearance": MACRO_P,
				"id": id.persona,
				"name": MACRO_N,
				"pronouns": {
					"objective": MACRO_1,
					"reflexive": MACRO_4,
					"possessive": MACRO_2,
					"subjective": MACRO_0,
					"possessivePronoun": MACRO_3
				},
				"user_id": id.user
			}
		],
		"profile": {
			"id": id.user,
			"name": "-",
			"user_name": "-"
		},
		"profiles": [
			{
				"appearance": MACRO_P,
				"id": id.persona,
				"name": MACRO_N,
				"pronouns": {
					"objective": MACRO_1,
					"reflexive": MACRO_4,
					"possessive": MACRO_2,
					"subjective": MACRO_0,
					"possessivePronoun": MACRO_3
				},
				"type": "persona"
			}
		],
		"userConfig": {
			"allow_mobile_nsfw": false,
			"api": "openai",
			"bad_words": [],
			"claude_jailbreak_prompt": "",
			"claudeApiKey": null,
			"claudeModel": "",
			"generation_settings": {
				"context_length": 50000,
				"enable_reasoning": true,
				"enable_reasoning_chat": false,
				"enable_router_temperature": false,
				"enable_short_responses": false,
				"max_new_token": 0,
				"prefill_enabled": false,
				"prefill_text": "",
				"temperature": 1
			},
			"janitor_router_enabled": false,
			"llm_prompt": "",
			"open_ai_jailbreak_prompt": "",
			"open_ai_mode": "proxy",
			"open_ai_reverse_proxy": "https://acheron/",
			"openAIKey": null,
			"openAiModel": "fable-latest",
			"proxy_global_prompt": "",
			"reverseProxyKey": "nokey",
			"text_streaming": true
		}
	}
}

export async function scrapPage(target: string, page: number) {
	const url = `https://janitorai.com/hampter/characters?page=${page}&language=en&sort=latest&user_id%5B%5D=${target}&count_mode=bounded&include_top_custom_tags=false`;
	const r = await fetch(url, {
		credentials: "include"
	});

	const payload = await r.json() as { data: any[] };
	return payload.data.map((e: any) => ({
		icon: `https://ella.janitorai.com/bot-avatars/${e.avatar}`,
		name: e.name,
		id: e.id
	}));
}
