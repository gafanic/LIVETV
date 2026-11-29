const fs = require("fs");
const path = require("path");
const { addonBuilder, serveHTTP } = require("stremio-addon-sdk");
const parser = require("iptv-playlist-parser");

const M3U_FILE = process.env.M3U_FILE || "world.m3u";
const PROXY_URL = (process.env.PROXY_URL || "https://nekbestia-proxy-gafan.fly.dev").replace(/\/+$/, "");

function buildProxyStreamUrl(streamUrl) {
  if (!PROXY_URL) return streamUrl;
  return `${PROXY_URL}/proxy/stream?url=${encodeURIComponent(streamUrl)}`;
}

function makeId(url, index) {
  return "m3u:" + Buffer.from(`${index}:${url}`).toString("base64url").slice(0, 32);
}

function isItalianSport(item) {
  const group = (item.group && item.group.title ? item.group.title : "").toLowerCase().trim();
  const name = (item.name || "").toLowerCase().trim();
  const raw = (item.raw || "").toLowerCase();
  const fullText = `${group} ${name}`;

  // Se il gruppo indica chiaramente un altro paese e non contiene "italia"/"it", scartalo subito
  const foreignGroups = [
    "germany", "deutschland", "de",
    "uk", "united kingdom", "gb",
    "usa", "us", "united states",
    "spain", "espana", "es",
    "france", "fr",
    "portugal", "pt",
    "argentina", "ar",
    "brazil", "brasil", "br",
    "turkey", "tr",
    "netherlands", "nl",
    "poland", "pl",
    "albania", "al",
    "greece", "gr",
    "arab", "arabic"
  ];

  const hasExplicitItalianTag =
    /\b(it|ita|italia|italy|italian)\b/.test(group) ||
    /^(it|ita|italia|italy)\b/.test(name) ||
    raw.includes('tvg-country="it"') ||
    raw.includes('tvg-country="italy"') ||
    raw.includes('tvg-language="it"') ||
    raw.includes('tvg-language="italian"') ||
    /\b(zona dazn|dazn it|dazn italia)\b/.test(fullText);

  const isForeignGroup = foreignGroups.some((fg) => group === fg || group.startsWith(`${fg} `) || group.endsWith(` ${fg}`));
  if (isForeignGroup && !hasExplicitItalianTag) {
    return false;
  }

  // Canali/brand chiaramente italiani in ambito sportivo
  const isItalianSportBrand =
    /\b(rai sport|sky sport|sky calcio|sportitalia|solocalcio|supertennis|inter tv|milan tv|juventus tv|lazio style|torino channel|zona dazn|dazn it|dazn italia)\b/.test(
      fullText
    );

  const isItalian = hasExplicitItalianTag || isItalianSportBrand;

  const isSport =
    /\b(sport|sports|calcio|dazn|zona dazn|rai sport|sky sport|sky calcio|eurosport|sportitalia|solocalcio|supertennis|motogp|moto gp|formula 1|f1|nba|tennis|golf|serie a|serie b|champions|europa league)\b/.test(
      fullText
    );

  return isItalian && isSport;
}

function loadChannels() {
  const filePath = path.join(__dirname, M3U_FILE);
  const text = fs.readFileSync(filePath, "utf8");
  const parsed = parser.parse(text);

  return (parsed.items || [])
    .filter((item) => item.url && item.name)
    .filter((item) => isItalianSport(item))
    .map((item, idx) => ({
      id: makeId(item.url, idx),
      name: item.name.trim(),
      url: item.url.trim(),
      logo: item.tvg && item.tvg.logo ? item.tvg.logo.trim() : null,
      group: item.group && item.group.title ? item.group.title.trim() : "Sport Italia"
    }));
}

const channels = loadChannels();

const manifest = {
  id: "org.livetv.stremio",
  version: "1.0.5",
  name: "Live TV Sport Italia",
  description: `Canali sportivi italiani caricati da ${M3U_FILE}`,
  resources: ["catalog", "stream"],
  types: ["live_tv"],
  catalogs: [
    {
      type: "live_tv",
      id: "livetv-catalog",
      name: "Live TV Sport Italia"
    }
  ],
  idPrefixes: ["m3u:"]
};

const builder = new addonBuilder(manifest);

builder.defineCatalogHandler(async ({ type, id }) => {
  if (type === "live_tv" && id === "livetv-catalog") {
    return {
      metas: channels.map((ch) => ({
        id: ch.id,
        type: "live_tv",
        name: ch.name,
        poster: ch.logo || "https://via.placeholder.com/300x450.png?text=TV",
        posterShape: "square",
        genres: [ch.group]
      }))
    };
  }
  return { metas: [] };
});

builder.defineStreamHandler(async ({ type, id }) => {
  if (type === "live_tv" && id.startsWith("m3u:")) {
    const found = channels.find((ch) => ch.id === id);
    if (found) {
      return {
        streams: [
          {
            title: found.name,
            url: buildProxyStreamUrl(found.url)
          }
        ]
      };
    }
  }
  return { streams: [] };
});

const port = process.env.PORT || 8080;
serveHTTP(builder.getInterface(), { port });
});

const port = process.env.PORT || 8080;
serveHTTP(builder.getInterface(), { port });
