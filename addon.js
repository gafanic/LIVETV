builder.defineStreamHandler(async ({ type, id }) => {
  console.log("Richiesta stream:", { type, id });
  if (type === "tv" && id.startsWith("m3u:")) {
    const found = channels.find((ch) => ch.id === id);
    if (found) {
      return {
        streams: [
          {
            name: "Proxy",
            title: found.name,
            url: buildProxyStreamUrl(found.url),
            behaviorHints: {
              notWebReady: true
            }
          },
          {
            name: "Diretto (VLC UA)",
            title: `${found.name} (Diretto)`,
            url: found.url,
            behaviorHints: {
              notWebReady: true,
              proxyHeaders: {
                request: {
                  "User-Agent": "VLC/3.0.20 LibVLC/3.0.20"
                }
              }
            }
          }
        ]
      };
    }
  }
  return { streams: [] };
});
