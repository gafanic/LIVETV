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
    "arab", "arabic",
    "canada", "ca",
    "mexico", "mx",
    "colombia", "co",
    "chile", "cl",
    "peru", "pe"
  ];

  const hasExplicitItalianTag =
    /\b(it|ita|italia|italy|italian)\b/.test(group) ||
    /^(it|ita|italia|italy)\b/.test(name) ||
    /\b(it|ita|italia|italy)\b/.test(name) ||
    raw.includes('tvg-country="it"') ||
    raw.includes('tvg-country="italy"') ||
    raw.includes('tvg-language="it"') ||
    raw.includes('tvg-language="italian"') ||
    /\b(zona dazn|dazn it|dazn italia|dazn italy)\b/.test(fullText);

  const hasForeignTagInNameOrGroup =
    /\b(de|ger|germany|uk|gb|usa|us|es|esp|spain|fr|fra|france|pt|por|portugal|ar|arg|br|bra|tr|tur|nl|ned|pl|pol|al|alb|gr|gre|ca|can|mx|mex|co|col|cl|pe)\b/.test(
      group
    ) ||
    /\b(de|uk|gb|usa|us|es|fr|pt|ar|br|tr|nl|pl|al|gr|ca|mx|co|cl|pe)\b/.test(name);

  const isForeignGroup = foreignGroups.some(
    (fg) => group === fg || group.startsWith(`${fg} `) || group.endsWith(` ${fg}`)
  );

  if ((isForeignGroup || hasForeignTagInNameOrGroup) && !hasExplicitItalianTag) {
    return false;
  }

  // Se è DAZN, lo teniamo solo se ha un riferimento esplicito all'Italia (es. Zona DAZN, DAZN IT/Italia o gruppo/tag italiano)
  const isDazn = /\bdazn\b/.test(fullText);
  if (isDazn) {
    return hasExplicitItalianTag;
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
