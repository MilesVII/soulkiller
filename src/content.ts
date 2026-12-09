import { mudcrack, sirocco } from "rampike";
import { character, scrapPage } from "./api";
import { FORM_CACHE_KEY, INDEX_KEY, sleep, STASH_KEY, storageUpdate } from "./utils";
import { toCard, type Card } from "./convert";

start();

type FieldOptions = Partial<{
	multiline: boolean,
	short: boolean,
	tip: [string, string]
}>;

function field(id: string, caption: string | null, ph: string, options: FieldOptions = {}) {
	const iStyle = {
		minWidth: "0",
		width: options.short ? "30%" : "100%",
		marginTop: "4px"
	};
	const dv = JSON.parse(window.localStorage.getItem(FORM_CACHE_KEY) ?? "{}")[id] ?? "";
	const iAttrs = {
		placeholder: ph,
		value: dv
	};
	const updateCache = (v: string) => {
		storageUpdate<any>(FORM_CACHE_KEY, old => {
			old[id] = v;
			return old;
		}, "{}");
	}
	const i = mudcrack({
				tagName: options.multiline ? "textarea" : "input",
		attributes: iAttrs,
		style: iStyle,
		events: {
			// @ts-ignore
			input: e => updateCache(e.target!.value!)
		}
	});
	if (!options.multiline) i.setAttribute("type", "text");
	const c = caption ? mudcrack({ contents: caption }) : null;
	if (caption && options.tip) {
		c!.append(mudcrack({
			tagName: "abbr",
			attributes: {
				title: options.tip[1],
				alt: options.tip[1]
			},
			contents: options.tip[0]
		}))
	}
	const f = mudcrack({
		tagName: "label",
		contents: [
			c, i
		]
	});
	return sirocco(
		f,
		{
			get: () => i.value.trim(),
			set: (v: string) => {
				i.value = v;
				updateCache(v);
			}
		},
		"controls"
	);
}

async function start() {
	const progress = mudcrack({
		tagName: "progress",
		// style: {}
	});
	const fBearer = field("ber", "Bearer", "Bearer eyJhbGciOiJFUzI1...");
	const fPersona = field("per", "Persona", "07650bab-ff34-417e-b016-b9214915d191");
	const fUser = field("uid", "User ID", "a1968c9c-987e-4734-8fc5-e60c9082a035");
	const fTargets = field("tgt", "Targets", "cc410412-8b91-4af2-9f7c-b7ecff4e24a2\n...", { multiline: true });
	const fScrapTarget = field("sct", null, "97048214-6734-4671-2ee4-eb018151281c");
	const fScrapPages = field("scp",null, "1", { short: true });
	const scrap = mudcrack({
		tagName: "button",
		contents: "scrap",
		events: {
			click: async () => {
				const uid = fScrapTarget.controls.get();
				const pageCount = parseInt(fScrapPages.controls.get(), 10);
				progress.max = pageCount;
				progress.value = 0;
				for (let i = 0; i < pageCount; ++i) {
					const data = await scrapPage(uid, i + 1);
					storageUpdate<any>(
						"sk-meta",
						map => {
							data.forEach(e => map[e.id] = e);
							return map;
						}, "{}"
					);
					const t = `${fTargets.controls.get()}\n${data.map(e => e.id).join("\n")}`
					fTargets.controls.set(t);
					progress.value = i + 1;
				}
			}
		}
	});
	const extract = mudcrack({
		tagName: "button",
		contents: "run",
		events: {
			click: async () => {
				const targets = fTargets.controls.get()
					.split("\n")
					.filter(l => l.trim());
				progress.max = targets.length;
				progress.value = 0;
				for (const t of targets) {
					await sleep(1700);
					const raw = await character(
						fBearer.controls.get(),
						fPersona.controls.get(),
						fUser.controls.get(),
						t
					);
					const card = toCard(raw);
					window.localStorage.setItem(STASH_KEY(raw.chat.id), JSON.stringify(card));
					storageUpdate<string[]>(INDEX_KEY, index => {
						index.push(raw.chat.id);
						return Array.from(new Set(index).values());
					}, "[]");
					++progress.value;
				}
			}
		}
	});
	const download = mudcrack({
		tagName: "button",
		contents: "download",
		events: {
			click: () => {
				storageUpdate<string[]>(INDEX_KEY, index => {
					for (const i of index) {
						const k = STASH_KEY(i);
						dl(JSON.parse(window.localStorage.getItem(k)!));
						window.localStorage.removeItem(k);
					}
					return [];
				}, "[]")
			}
		}
	});
	document.body.append(mudcrack({
		style: {
			position: "fixed",
			left: "0",
			bottom: "0",
			zIndex: "99999999",
			backgroundColor: "black",
			color: "white",
			width: "420px",
			maxWidth: "90vw",
			minHeight: "20px",
			display: "flex",
			flexFlow: "column nowrap",
			padding: "8px",
			gap: "8px"
		},
		contents: [
			progress,
			fBearer,
			fPersona,
			fUser,
			fTargets,
			mudcrack({ tagName: "hr" }),
			mudcrack({
				style: {
					display: "flex",
					flexFlow: "row nowrap",
					gap: "16px"
				},
				contents: [
					fScrapTarget, fScrapPages, scrap
				]
			}),
			extract,
			download
		]
	}));
}

function dl(content: Card) {
	const blob = new Blob([JSON.stringify(content)], { type: 'text/plain' });
	const url = URL.createObjectURL(blob);

	const link = mudcrack({
		tagName: "a",
		attributes: {
			href: url,
			download: `${content.metadata.janitor_character_id}.json`
		}
	});
	link.click();
	URL.revokeObjectURL(url);
}
