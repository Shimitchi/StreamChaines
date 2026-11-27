/**
 * Catalogue des chaînes TNT françaises pour StreamChaines.
 *
 * - mode "hls" : lecture directe dans le lecteur vidéo intégré (avec fallback webUrl si le flux échoue).
 * - mode "web" : ouverture du lecteur officiel dans le webview (avec overlay TizenBrew injecté par loader.js),
 *                nécessaire pour les chaînes protégées par DRM (TF1+, M6+, etc.).
 */
window.STREAM_CHANNELS = [
  {
    id: "tf1",
    number: 1,
    name: "TF1",
    category: "generaliste",
    mode: "web",
    webUrl: "https://www.tf1.fr/tf1/direct",
    streamUrl: "",
    color: "#0038A8",
    badge: "TF1"
  },
  {
    id: "france2",
    number: 2,
    name: "France 2",
    category: "generaliste",
    mode: "web",
    webUrl: "https://www.france.tv/france-2/direct.html",
    streamUrl: "",
    color: "#E30613",
    badge: "F2"
  },
  {
    id: "france3",
    number: 3,
    name: "France 3",
    category: "generaliste",
    mode: "web",
    webUrl: "https://www.france.tv/france-3/direct.html",
    streamUrl: "",
    color: "#0072CE",
    badge: "F3"
  },
  {
    id: "france4",
    number: 4,
    name: "France 4",
    category: "generaliste",
    mode: "web",
    webUrl: "https://www.france.tv/france-4/direct.html",
    streamUrl: "",
    color: "#7B2CBF",
    badge: "F4"
  },
  {
    id: "france5",
    number: 5,
    name: "France 5",
    category: "culture",
    mode: "web",
    webUrl: "https://www.france.tv/france-5/direct.html",
    streamUrl: "",
    color: "#00A651",
    badge: "F5"
  },
  {
    id: "m6",
    number: 6,
    name: "M6",
    category: "generaliste",
    mode: "web",
    webUrl: "https://www.m6.fr/m6/direct",
    streamUrl: "",
    color: "#D91A2A",
    badge: "M6"
  },
  {
    id: "arte",
    number: 7,
    name: "Arte",
    category: "culture",
    mode: "hls",
    streamUrl: "https://artesimulcast.akamaized.net/hls/live/2031003/artelive_fr/index.m3u8",
    webUrl: "https://www.arte.tv/fr/direct/",
    color: "#FA481C",
    badge: "arte"
  },
  {
    id: "lcp",
    number: 8,
    name: "LCP / Public Sénat",
    category: "info",
    mode: "hls",
    streamUrl: "https://stream.lcp.fr/out/v1/687b54a836414b1c9d3464b106d422d1/index.m3u8",
    webUrl: "https://lcp.fr/direct",
    color: "#1B365D",
    badge: "LCP"
  },
  {
    id: "w9",
    number: 9,
    name: "W9",
    category: "generaliste",
    mode: "web",
    webUrl: "https://www.m6.fr/w9/direct",
    streamUrl: "",
    color: "#E10098",
    badge: "W9"
  },
  {
    id: "tmc",
    number: 10,
    name: "TMC",
    category: "generaliste",
    mode: "web",
    webUrl: "https://www.tf1.fr/tmc/direct",
    streamUrl: "",
    color: "#C8102E",
    badge: "TMC"
  },
  {
    id: "tfx",
    number: 11,
    name: "TFX",
    category: "generaliste",
    mode: "web",
    webUrl: "https://www.tf1.fr/tfx/direct",
    streamUrl: "",
    color: "#FF0055",
    badge: "TFX"
  },
  {
    id: "gulli",
    number: 12,
    name: "Gulli",
    category: "jeunesse",
    mode: "web",
    webUrl: "https://www.m6.fr/gulli/direct",
    streamUrl: "",
    color: "#00B2A9",
    badge: "gulli"
  },
  {
    id: "bfmtv",
    number: 13,
    name: "BFM TV",
    category: "info",
    mode: "hls",
    streamUrl: "https://ncdn-live-bfm.pfd.sfr.net/shls/LIVE$BFM_TV/index.m3u8?end=END&start=LIVE",
    webUrl: "https://www.bfmtv.com/en-direct/",
    color: "#0055A4",
    badge: "BFM"
  },
  {
    id: "cnews",
    number: 14,
    name: "CNews",
    category: "info",
    mode: "web",
    webUrl: "https://www.cnews.fr/le-direct",
    streamUrl: "",
    color: "#D32F2F",
    badge: "CNEWS"
  },
  {
    id: "lci",
    number: 15,
    name: "LCI",
    category: "info",
    mode: "web",
    webUrl: "https://www.tf1info.fr/direct/",
    streamUrl: "",
    color: "#0D47A1",
    badge: "LCI"
  },
  {
    id: "franceinfo",
    number: 16,
    name: "franceinfo:",
    category: "info",
    mode: "hls",
    streamUrl: "https://live-franceinfo.akamaized.net/manifest.m3u8",
    webUrl: "https://www.francetvinfo.fr/en-direct/tv.html",
    color: "#FFC600",
    badge: "info:"
  },
  {
    id: "lequipe",
    number: 21,
    name: "L'Équipe",
    category: "sport",
    mode: "web",
    webUrl: "https://www.lequipe.fr/tv/",
    streamUrl: "",
    color: "#E30613",
    badge: "L'ÉQ"
  },
  {
    id: "tf1sf",
    number: 20,
    name: "TF1 Séries Films",
    category: "generaliste",
    mode: "web",
    webUrl: "https://www.tf1.fr/tf1-series-films/direct",
    streamUrl: "",
    color: "#6A1B9A",
    badge: "TF1SF"
  },
  {
    id: "6ter",
    number: 22,
    name: "6ter",
    category: "generaliste",
    mode: "web",
    webUrl: "https://www.m6.fr/6ter/direct",
    streamUrl: "",
    color: "#00897B",
    badge: "6ter"
  },
  {
    id: "rmcstory",
    number: 23,
    name: "RMC Story",
    category: "culture",
    mode: "web",
    webUrl: "https://www.rmcbfmplay.com/chaine/rmc-story",
    streamUrl: "",
    color: "#E65100",
    badge: "RMC S"
  },
  {
    id: "rmcdecouverte",
    number: 24,
    name: "RMC Découverte",
    category: "culture",
    mode: "web",
    webUrl: "https://www.rmcbfmplay.com/chaine/rmc-decouverte",
    streamUrl: "",
    color: "#F57C00",
    badge: "RMC D"
  }
];
