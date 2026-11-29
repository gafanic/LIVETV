function isItalianSport(item) {
  const group = (item.group && item.group.title ? item.group.title : "").toLowerCase().trim();
  const name = (item.name || "").toLowerCase().trim();
  const raw = (item.raw || "").toLowerCase();
  const fullText = `${group} ${name}`;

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
    /\b(it|ita|italia|italy|italian)\b/.test(name) ||
    raw.includes('tvg-country="it"') ||
    raw.includes('tvg-country="italy"') ||
    raw.includes('tvg-language="it"') ||
    raw.includes('tvg-language="italian"') ||
    /\b(zona dazn|dazn it|dazn italia|dazn italy)\b/.test(fullText);

  const isForeignGroup = foreignGroups.some(
    (fg) => group === fg || group.startsWith(`${fg} `) || group.endsWith(` ${fg}`)
  );

  if (isForeignGroup && !hasExplicitItalianTag) {
    return false;
  }

  // Per DAZN, includiamo solo se c'è un tag/riferimento esplicito all'Italia
  if (/\bdazn\b/.test(fullText)) {
    return hasExplicitItalianTag;
  }

  const isItalianSportBrand =
    /\b(rai sport|sky sport|sky calcio|sportitalia|solocalcio|supertennis|inter tv|milan tv|juventus tv|lazio style|torino channel|zona dazn|dazn it|dazn italia)\b/.test(
      fullText
    );

  const isSport =
    /\b(sport|sports|calcio|dazn|zona dazn|rai sport|sky sport|sky calcio|eurosport|sportitalia|solocalcio|supertennis|motogp|moto gp|formula 1|f1|nba|tennis|golf|serie a|serie b|champions|europa league)\b/.test(
      fullText
    );

  return (hasExplicitItalianTag || isItalianSportBrand) && isSport;
}
