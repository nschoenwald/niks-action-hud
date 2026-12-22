import { resolveIconSource } from "../../../core/icon-source.js";
import { collatorFor } from "../../../core/text.js";

const TABS = Object.freeze([
	{ value: "fontAwesome", labelKey: "Tab.FontAwesome" },
	{ value: "rpgAwesome", labelKey: "Tab.RpgAwesome" },
	{ value: "emoji", labelKey: "Tab.Emoji" },
	{ value: "image", labelKey: "Tab.Image" },
]);

const FAMILIES = Object.freeze([
	{ value: "fa-solid", labelKey: "Family.Solid" },
	{ value: "fa-regular", labelKey: "Family.Regular" },
	{ value: "fa-brands", labelKey: "Family.Brands" },
]);

const FAMILY_VALUES = FAMILIES.map((family) => family.value);

const SINGLE_FAMILY_LABEL_KEY = Object.freeze({ rpgAwesome: "Family.Solid", emoji: "Family.Color", image: "Family.File" });

const LIMIT = 300;

const FALLBACK_FA_NAMES = Object.freeze([
	"star", "heart", "fire", "bolt", "coins", "sack-dollar", "money-bill", "gem", "crown", "shield", "shield-halved",
	"hammer", "flask", "scroll", "book", "map", "compass", "key", "lock", "lock-open", "bag-shopping", "cart-shopping",
	"store", "tag", "tags", "scale-balanced", "handshake", "user", "users", "skull", "ghost", "dragon", "hat-wizard",
	"wand-magic-sparkles", "dice-d20", "dice", "bell", "clock", "feather", "leaf", "tree", "mountain", "anchor",
	"gear", "wrench", "box", "eye", "magnifying-glass", "circle-info", "triangle-exclamation", "check", "xmark",
]);

/** Emoji with their search words; the first word is the English name shown under the emoji. */
const EMOJI = Object.freeze([
	{ glyph: "🪙", keywords: ["coin", "moeda", "gold", "ouro", "dinheiro", "money"] },
	{ glyph: "💰", keywords: ["money", "saco", "bag", "dinheiro", "tesouro", "treasure"] },
	{ glyph: "💎", keywords: ["gem", "gema", "diamante", "diamond", "joia", "jewel"] },
	{ glyph: "👑", keywords: ["crown", "coroa", "rei", "king", "nobre"] },
	{ glyph: "🏆", keywords: ["trophy", "trofeu", "premio", "prize"] },
	{ glyph: "🎖️", keywords: ["medal", "medalha", "honra", "honor"] },
	{ glyph: "⚔️", keywords: ["swords", "espadas", "combate", "combat", "guerra", "war"] },
	{ glyph: "🗡️", keywords: ["dagger", "adaga", "espada", "sword", "lamina", "blade"] },
	{ glyph: "🛡️", keywords: ["shield", "escudo", "defesa", "defense", "protecao"] },
	{ glyph: "🏹", keywords: ["bow", "arco", "flecha", "arrow", "arqueiro", "archer"] },
	{ glyph: "🪓", keywords: ["axe", "machado", "lenhador"] },
	{ glyph: "🔨", keywords: ["hammer", "martelo", "forja", "forge"] },
	{ glyph: "⚒️", keywords: ["tools", "ferramentas", "ferraria", "smith"] },
	{ glyph: "🔧", keywords: ["wrench", "chave", "conserto", "repair"] },
	{ glyph: "⚙️", keywords: ["gear", "engrenagem", "config", "maquina", "machine"] },
	{ glyph: "🧪", keywords: ["potion", "pocao", "alquimia", "alchemy", "frasco", "flask"] },
	{ glyph: "⚗️", keywords: ["alembic", "alambique", "alquimia", "alchemy"] },
	{ glyph: "🧴", keywords: ["bottle", "frasco", "oleo", "oil"] },
	{ glyph: "🍷", keywords: ["wine", "vinho", "taverna", "tavern", "bebida", "drink"] },
	{ glyph: "🍺", keywords: ["beer", "cerveja", "taverna", "tavern"] },
	{ glyph: "🍞", keywords: ["bread", "pao", "comida", "food"] },
	{ glyph: "🥩", keywords: ["meat", "carne", "comida", "food"] },
	{ glyph: "🧀", keywords: ["cheese", "queijo", "comida", "food"] },
	{ glyph: "🍎", keywords: ["apple", "maca", "fruta", "fruit"] },
	{ glyph: "🥕", keywords: ["carrot", "cenoura", "legume", "vegetable"] },
	{ glyph: "🌿", keywords: ["herb", "erva", "planta", "plant"] },
	{ glyph: "🍄", keywords: ["mushroom", "cogumelo", "fungo"] },
	{ glyph: "🌾", keywords: ["wheat", "trigo", "colheita", "harvest"] },
	{ glyph: "🌳", keywords: ["tree", "arvore", "floresta", "forest"] },
	{ glyph: "⛰️", keywords: ["mountain", "montanha", "pedra", "rock"] },
	{ glyph: "🌊", keywords: ["wave", "onda", "mar", "sea", "agua", "water"] },
	{ glyph: "🔥", keywords: ["fire", "fogo", "chama", "flame", "quente", "hot"] },
	{ glyph: "❄️", keywords: ["ice", "gelo", "frio", "cold", "neve", "snow"] },
	{ glyph: "⚡", keywords: ["lightning", "raio", "energia", "energy", "rapido", "fast"] },
	{ glyph: "✨", keywords: ["sparkles", "brilho", "magia", "magic", "novo", "new"] },
	{ glyph: "🌟", keywords: ["star", "estrela", "destaque", "featured"] },
	{ glyph: "⭐", keywords: ["star", "estrela", "favorito", "favorite"] },
	{ glyph: "🌙", keywords: ["moon", "lua", "noite", "night"] },
	{ glyph: "☀️", keywords: ["sun", "sol", "dia", "day"] },
	{ glyph: "🌑", keywords: ["new moon", "lua nova", "escuro", "dark"] },
	{ glyph: "🐺", keywords: ["wolf", "lobo", "werewolf", "lobisomem"] },
	{ glyph: "🦇", keywords: ["bat", "morcego", "vampiro", "vampire"] },
	{ glyph: "🐉", keywords: ["dragon", "dragao", "monstro", "monster"] },
	{ glyph: "🐍", keywords: ["snake", "cobra", "veneno", "poison"] },
	{ glyph: "🕷️", keywords: ["spider", "aranha", "teia", "web"] },
	{ glyph: "🐀", keywords: ["rat", "rato", "esgoto", "sewer"] },
	{ glyph: "🐴", keywords: ["horse", "cavalo", "montaria", "mount"] },
	{ glyph: "🦅", keywords: ["eagle", "aguia", "ave", "bird"] },
	{ glyph: "🐦", keywords: ["bird", "passaro", "corvo", "crow"] },
	{ glyph: "💀", keywords: ["skull", "caveira", "morte", "death"] },
	{ glyph: "☠️", keywords: ["poison", "veneno", "perigo", "danger", "morte", "death"] },
	{ glyph: "👻", keywords: ["ghost", "fantasma", "espirito", "spirit"] },
	{ glyph: "🧙", keywords: ["wizard", "mago", "magia", "magic"] },
	{ glyph: "🧝", keywords: ["elf", "elfo"] },
	{ glyph: "🧟", keywords: ["zombie", "zumbi", "morto vivo", "undead"] },
	{ glyph: "🥷", keywords: ["ninja", "furtivo", "stealth", "shinobi"] },
	{ glyph: "🧛", keywords: ["vampire", "vampiro"] },
	{ glyph: "👤", keywords: ["person", "pessoa", "usuario", "user", "silhueta"] },
	{ glyph: "👥", keywords: ["people", "pessoas", "grupo", "group", "usuarios", "users"] },
	{ glyph: "🤝", keywords: ["deal", "acordo", "troca", "trade", "aperto de mao", "handshake"] },
	{ glyph: "🏪", keywords: ["store", "loja", "shop", "mercado", "market"] },
	{ glyph: "🏰", keywords: ["castle", "castelo", "fortaleza", "fortress"] },
	{ glyph: "⛺", keywords: ["tent", "tenda", "acampamento", "camp"] },
	{ glyph: "🏚️", keywords: ["ruin", "ruina", "casa", "house", "abandonada"] },
	{ glyph: "🚪", keywords: ["door", "porta", "entrada", "entrance"] },
	{ glyph: "🗝️", keywords: ["key", "chave", "segredo", "secret"] },
	{ glyph: "🔒", keywords: ["lock", "cadeado", "fechado", "closed", "trancado"] },
	{ glyph: "🔓", keywords: ["unlock", "aberto", "open", "destrancado"] },
	{ glyph: "📜", keywords: ["scroll", "pergaminho", "contrato", "contract", "texto"] },
	{ glyph: "📖", keywords: ["book", "livro", "grimorio", "tome", "leitura"] },
	{ glyph: "📕", keywords: ["book", "livro", "manual"] },
	{ glyph: "🗺️", keywords: ["map", "mapa", "viagem", "travel"] },
	{ glyph: "🧭", keywords: ["compass", "bussola", "direcao", "direction"] },
	{ glyph: "🪶", keywords: ["feather", "pena", "escrita", "quill"] },
	{ glyph: "✒️", keywords: ["pen", "caneta", "assinatura", "signature"] },
	{ glyph: "📝", keywords: ["note", "nota", "anotacao", "write"] },
	{ glyph: "📦", keywords: ["box", "caixa", "pacote", "package", "estoque", "stock"] },
	{ glyph: "🎒", keywords: ["backpack", "mochila", "inventario", "inventory"] },
	{ glyph: "🛒", keywords: ["cart", "carrinho", "compra", "buy"] },
	{ glyph: "🧺", keywords: ["basket", "cesta", "compras"] },
	{ glyph: "🏷️", keywords: ["tag", "etiqueta", "preco", "price", "promocao"] },
	{ glyph: "🧾", keywords: ["receipt", "recibo", "nota fiscal", "invoice"] },
	{ glyph: "💳", keywords: ["card", "cartao", "credito", "credit", "pagamento", "payment"] },
	{ glyph: "⚖️", keywords: ["scale", "balanca", "justica", "justice", "peso", "weight"] },
	{ glyph: "⏳", keywords: ["hourglass", "ampulheta", "tempo", "time", "espera"] },
	{ glyph: "⌛", keywords: ["time", "tempo", "acabou", "expired"] },
	{ glyph: "🕰️", keywords: ["clock", "relogio", "hora", "hour"] },
	{ glyph: "🔔", keywords: ["bell", "sino", "aviso", "alert", "notificacao"] },
	{ glyph: "📣", keywords: ["megaphone", "megafone", "anuncio", "announce", "aviso"] },
	{ glyph: "🎺", keywords: ["trumpet", "trombeta", "anuncio", "fanfarra"] },
	{ glyph: "🎲", keywords: ["dice", "dado", "sorte", "luck", "aleatorio", "random"] },
	{ glyph: "🃏", keywords: ["card", "carta", "coringa", "joker"] },
	{ glyph: "🎭", keywords: ["mask", "mascara", "teatro", "theater", "disfarce"] },
	{ glyph: "🎯", keywords: ["target", "alvo", "mira", "aim", "objetivo"] },
	{ glyph: "🧿", keywords: ["amulet", "amuleto", "protecao", "charm"] },
	{ glyph: "🔮", keywords: ["crystal ball", "bola de cristal", "adivinhacao", "fortune"] },
	{ glyph: "🪄", keywords: ["wand", "varinha", "magia", "magic"] },
	{ glyph: "🕯️", keywords: ["candle", "vela", "luz", "light", "ritual"] },
	{ glyph: "🏮", keywords: ["lantern", "lanterna", "luz", "light"] },
	{ glyph: "💡", keywords: ["idea", "ideia", "luz", "light", "dica", "hint"] },
	{ glyph: "❤️", keywords: ["heart", "coracao", "vida", "life", "amor", "love"] },
	{ glyph: "💔", keywords: ["broken heart", "coracao partido", "dano", "damage"] },
	{ glyph: "🩸", keywords: ["blood", "sangue", "ferimento", "wound"] },
	{ glyph: "☣️", keywords: ["biohazard", "biologico", "veneno", "toxic"] },
	{ glyph: "☢️", keywords: ["radiation", "radiacao", "perigo", "danger"] },
	{ glyph: "⚠️", keywords: ["warning", "aviso", "atencao", "caution"] },
	{ glyph: "✅", keywords: ["check", "certo", "ok", "aprovado", "done"] },
	{ glyph: "❌", keywords: ["wrong", "errado", "cancelar", "cancel", "fechado"] },
	{ glyph: "➕", keywords: ["plus", "mais", "adicionar", "add"] },
	{ glyph: "➖", keywords: ["minus", "menos", "remover", "remove"] },
	{ glyph: "🔺", keywords: ["up", "subiu", "alta", "increase"] },
	{ glyph: "🔻", keywords: ["down", "desceu", "baixa", "decrease"] },
	{ glyph: "🆕", keywords: ["new", "novo", "novidade"] },
	{ glyph: "🔥", keywords: ["sale", "promocao", "quente", "hot"] },
]);

const normalize = (text) => String(text ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

const queryTerms = (query) => normalize(query).split(/\s+/).filter(Boolean);

const matchesAll = (haystack, terms) => terms.every((term) => haystack.some((candidate) => candidate.includes(term)));

const rankOf = (haystack, terms) => {
	if (terms.length === 0) return 0;
	const query = terms.join(" ");
	if (haystack.some((candidate) => candidate === query)) return 0;
	return haystack.some((candidate) => candidate.startsWith(query)) ? 1 : 2;
};

const byRelevance = (options, terms) => {
	const ordered = terms.length === 0 ? [...options] : [...options].sort((a, b) => a.rank - b.rank || collatorFor().compare(a.label, b.label));
	return ordered.map(({ rank: _rank, ...option }) => option);
};

const classOptions = (names, prefix, terms, value) => {
	const out = [];
	for (const name of names) {
		const normalized = normalize(name);
		const haystack = [normalized, normalized.replace(/-/g, " ")];
		if (!matchesAll(haystack, terms)) continue;
		const optionValue = `${prefix}${name}`;
		out.push({ value: optionValue, label: name, className: optionValue, glyph: "", isGlyph: false, selected: optionValue === value, rank: rankOf(haystack, terms) });
	}
	return byRelevance(out, terms);
};

const emojiOptions = (terms, value) => {
	const out = [];
	for (const entry of EMOJI) {
		const haystack = entry.keywords.map(normalize);
		if (!matchesAll(haystack, terms)) continue;
		out.push({ value: entry.glyph, label: entry.keywords[0], className: "", glyph: entry.glyph, isGlyph: true, selected: entry.glyph === value, rank: rankOf(haystack, terms) });
	}
	return byRelevance(out, terms);
};

export const iconFamilyFromValue = (value, fallback = "fa-solid") => {
	const source = resolveIconSource(value);
	if (source.kind !== "icon") return fallback;
	return source.iconClass.split(/\s+/).find((part) => FAMILY_VALUES.includes(part)) ?? fallback;
};

export const iconTabFromValue = (value) => {
	const source = resolveIconSource(value);
	if (source.kind === "image") return "image";
	if (source.kind === "glyph") return "emoji";
	if (source.kind === "icon" && source.iconClass.split(/\s+/).includes("ra")) return "rpgAwesome";
	return "fontAwesome";
};

export const imagePickerTarget = (value) => (resolveIconSource(value).kind === "image" ? value.trim() : "");

export const buildIconPickerView = ({ faNames, raNames, query = "", tab = "fontAwesome", family = "fa-solid", value = "", t = (key) => key }) => {
	const trimmedValue = value.trim();
	const terms = queryTerms(query);
	const familyLabel = t(FAMILIES.find((candidate) => candidate.value === family)?.labelKey ?? "Family.Solid");

	let matches = [];
	if (tab === "fontAwesome") matches = classOptions(faNames.length > 0 ? faNames : FALLBACK_FA_NAMES, `${family} fa-`, terms, trimmedValue);
	else if (tab === "rpgAwesome") matches = classOptions(raNames, "ra ra-", terms, trimmedValue);
	else if (tab === "emoji") matches = emojiOptions(terms, trimmedValue);

	const preview = resolveIconSource(trimmedValue);
	const isImage = tab === "image";
	const isEmpty = !isImage && matches.length === 0;

	const count = String(matches.length);
	let countLabel = t("CountImage");
	if (tab === "fontAwesome") countLabel = t("Count", { family: familyLabel, count });
	else if (tab === "rpgAwesome") countLabel = t("CountRpgAwesome", { count });
	else if (tab === "emoji") countLabel = t("CountEmoji", { count });

	return {
		query,
		value: trimmedValue,
		isImage,
		isEmpty,
		showGrid: !isImage && !isEmpty,
		truncated: matches.length > LIMIT,
		options: matches.slice(0, LIMIT),
		countLabel,
		emptyLabel: query.trim() ? t("Empty", { query: query.trim() }) : t("EmptyAll"),
		tabs: TABS.map((candidate) => ({ value: candidate.value, label: t(candidate.labelKey), selected: candidate.value === tab })),
		families: tab === "fontAwesome"
			? FAMILIES.map((candidate) => ({ value: candidate.value, label: t(candidate.labelKey), selected: candidate.value === family, interactive: true }))
			: [{ value: tab, label: t(SINGLE_FAMILY_LABEL_KEY[tab]), selected: true, interactive: false }],
		previewClass: preview.iconClass,
		previewGlyph: preview.glyph,
		previewSrc: preview.imagePath,
		previewIsIcon: preview.kind === "icon",
		previewIsGlyph: preview.kind === "glyph",
		previewIsImage: preview.kind === "image",
		previewIsEmpty: preview.kind === "empty",
	};
};
