const DATA_URL = "data/risk-places.csv";
const MAP_URL = "data/world-map.json?v=20261007-prince-edward-split-1";
const SAVE_KEY = "risk-variant-moderator-v1";
const SOLO_SAVE_KEY = "risk-variant-single-player";
const ONLINE_GAME_ID_KEY = "risk-variant-online-game-id";
const SESSION_ROLE_KEY = "risk-variant-session-role";
const SESSION_PLAYER_KEY = "risk-variant-session-player-id";
const RECRUIT_DRAFT_KEY_PREFIX = "risk-variant-recruit-draft";
const MAP_SELECTION_KEY_PREFIX = "risk-variant-map-selection";

const REGION_BONUSES = {
  "Eastern Europe": 11,
  "Northern Africa": 10,
  "Northern Middle East": 7,
  "East Asia": 6,
  "Central Africa": 6,
  "Southern Europe": 5,
  "Southeastern Africa": 5,
  "Southern Middle East": 5,
  "Western Europe": 4,
  "South America": 4,
  "Northern Europe": 4,
  "Western Africa": 3,
  "Southern Caribbean": 3,
  "Central Asia": 3,
  "North America": 3,
  "Southeast Asia": 3,
  "Northern Caribbean": 2,
  "Southern Africa": 2,
  "Western Oceania": 2,
  "Eastern Oceania": 1
};

const MAP_FEATURE_ALIASES = {
  "United States of America": "United States",
  "Czech Republic": "Czechia",
  "Guinea": "Rep. Guinea",
  "U.K. of Great Britain and Northern Ireland": "United Kingdom",
  "Russian Federation": "Russia",
  "Republic of Korea": "South Korea",
  "Democratic People's Republic of Korea": "North Korea",
  "Iran (Islamic Republic of)": "Iran",
  "Brunei Darussalam": "Brunei",
  "Côte d'Ivoire": "Cote d'Ivoire",
  "Libyan Arab Jamahiriya": "Libya",
  "The former Yugoslav Republic of Macedonia": "North Macedonia",
  "Democratic Republic of the Congo": "DR Congo",
  "Swaziland": "Eswatini",
  "Lao People's Democratic Republic": "Laos",
  "Moldova, Republic of": "Moldova",
  "Sudan": "The Sudan",
  "Syrian Arab Republic": "Syria",
  "United Republic of Tanzania": "Tanzania",
  "Cape Verde": "Cabo Verde",
  "Timor-Leste": "East Timor",
  "Niger": "The Niger",
  "Holy See": "Vatican City",
  "Micronesia (Federated States of)": "Micronesia",
  "Puerto Rico": "Puerto Rico & US Virgin Islands",
  "United States Virgin Islands": "Puerto Rico & US Virgin Islands",
  "Guam": "Mariana Islands",
  "Northern Mariana Islands": "Mariana Islands",
  "British Virgin Islands": "Anguilla & British Virgin Islands",
  "Anguilla": "Anguilla & British Virgin Islands",
  "Falkland Islands (Malvinas)": "Falkland Islands",
  "Pitcairn Island": "Pitcairn Islands",
  "Azores Islands": "Azores",
  "Madeira Islands": "Madeira",
  "Cook Islands": "Cook Islands, Niue, & Tokelau",
  "Niue": "Cook Islands, Niue, & Tokelau",
  "Tokelau": "Cook Islands, Niue, & Tokelau",
  "Guadeloupe": "Guadeloupe & Martinique",
  "Martinique": "Guadeloupe & Martinique",
  "Glorioso Islands": "Glorioso Islands & Mayotte",
  "Mayotte": "Glorioso Islands & Mayotte",
  "Reunion": "Reunion & Tromelin Island",
  "Heard Island and McDonald Islands": "Heard and McDonald Islands",
  "Cocos (Keeling) Islands": "Cocos Islands",
  "South Georgia & the South Sandwich Islands": "South Georgia and the South Sandwich Islands",
  "Antigua and Barb.": "Antigua and Barbuda",
  "Bosnia and Herz.": "Bosnia and Herzegovina",
  "Br. Indian Ocean Ter.": "British Indian Ocean Territory",
  "Cayman Is.": "Cayman Islands",
  "Central African Rep.": "Central African Republic",
  "Dem. Rep. Congo": "DR Congo",
  "Dominican Rep.": "Dominican Republic",
  "Eq. Guinea": "Equatorial Guinea",
  "Faeroe Is.": "Faroe Islands",
  "Falkland Is.": "Falkland Islands",
  "Fr. Polynesia": "French Polynesia",
  "Heard I. and McDonald Is.": "Heard and McDonald Islands",
  "Marshall Is.": "Marshall Islands",
  "Pitcairn Is.": "Pitcairn Islands",
  "S. Geo. and the Is.": "South Georgia and the South Sandwich Islands",
  "S. Sudan": "South Sudan",
  "Solomon Is.": "Solomon Islands",
  "St. Kitts and Nevis": "Saint Kitts and Nevis",
  "St. Vin. and Gren.": "Saint Vincent and the Grenadines",
  "São Tomé and Principe": "Sao Tome and Principe",
  "Turks and Caicos Is.": "Turks and Caicos Islands",
  "Vatican": "Vatican City"
};

let countries = [];
let countryByName = new Map();
let countryByNormalizedName = new Map();
let mapFeatures = [];
let mapFeaturesByRiskName = new Map();
let game = null;
let mapView = { x: 0, y: 0, width: 1000, height: 500 };
let globeView = { lon: 0, lat: 18, scale: 225 };
let moderatorGlobeView = { lon: 0, lat: 18, scale: 225 };
let mapDrag = null;
let moderatorMapDrag = null;
let selectedTimelineCountry = null;
let timelinePlaybackTimer = null;
let contextAttackDraft = null;
let contextClaimDraft = null;
let suppressMapClick = false;
let suppressModeratorMapClick = false;
const localMapSelections = new Map();
let selectedModeratorMapCountry = null;
let onlineClient = null;
let onlineGameId = localStorage.getItem(ONLINE_GAME_ID_KEY) || "";
let onlineSaveTimer = null;
let onlineSaveInFlight = false;
let onlineSaveQueued = false;
let onlineRefreshTimer = null;
let onlineRefreshInFlight = false;
let lastOnlineStateText = "";
let pendingOnlineStateText = "";
let setupMode = false;
let sessionRole = localStorage.getItem(SESSION_ROLE_KEY) || "player";
let sessionPlayerId = localStorage.getItem(SESSION_PLAYER_KEY) || "";
let lastRenderedTurnPlayerId = "";
let promptedNuclearDecisionIds = new Set();
let manualLoadPromise = null;

const MAP_MIN_SCALE = 145;
const PLAYER_MAP_MAX_SCALE = 7200;
const MODERATOR_MAP_MAX_SCALE = 7200;
const MAP_ZOOM_STEP = 1.12;
const MAP_KEYBOARD_PAN_DEGREES = 12;

const NUCLEAR_POWERS = new Set([
  "United States",
  "China",
  "North Korea",
  "Pakistan",
  "India",
  "Israel",
  "United Kingdom",
  "France",
  "Russia"
]);

const GLOBAL_VISIBILITY_COUNTRIES = new Set(["United States", "China", "Russia", "India", "Japan"]);
const GLOBAL_VISIBILITY_COMBO = ["Germany", "Italy", "Czechia"];
const STRATEGIC_NUCLEAR_RETALIATORS = new Set(["United States", "Russia", "China", "United Kingdom", "France", "India", "Israel", "North Korea"]);

const CONDITIONAL_NUCLEAR_POWERS = {
  Belarus: "Russia",
  Germany: "United States",
  Turkey: "United States",
  Italy: "United States",
  Belgium: "United States",
  Netherlands: "United States"
};

const MAP_LABEL_POINTS = {
  Alaska: [-152, 64],
  France: [2.2, 46.4],
  Netherlands: [5.3, 52.2],
  Portugal: [-8.1, 39.6],
  Russia: [37.6, 55.8],
  "Russian Federation": [37.6, 55.8],
  "Saint Helena": [-5.72, -15.95],
  "South Africa": [21.4, -30.3]
};

const PLAYER_COLORS = [
  "#d6a23f",
  "#df6b57",
  "#4f9f7f",
  "#6d8fd7",
  "#c47ac0",
  "#d4874a",
  "#68a9c7",
  "#9aa152",
  "#bd526d", "#8f73d4", "#76bf60", "#b17b9e", "#e4be82", "#437ba9",
  "#dc8eb1", "#ad6438", "#c3c85b", "#4e91a1", "#a7a3e7", "#9c4045",
  "#31805d", "#e6a3cb", "#b18266", "#898ad0", "#5bb6aa", "#e0a551",
  "#ae526a", "#7dadcb", "#b6a166", "#79b985"
];

const ANTARCTICA_NAME = "Antarctica";
const ANTARCTICA_CONNECTIONS = new Set([
  "Argentina", "Australia", "Brazil", "Chile", "China", "Czechia", "France", "Germany", "India", "Italy",
  "Japan", "New Zealand", "Norway", "Poland", "Russia", "South Africa", "South Korea", "Ukraine",
  "United Kingdom", "United States", "Uruguay"
]);
const BIR_TAWIL_NAME = "Bir Tawil";
const BIR_TAWIL_CONNECTIONS = new Set(["The Sudan", "Egypt"]);
const SHARED_STAGING_CONFIG = {
  [ANTARCTICA_NAME]: {
    id: "antarctica",
    troopsKey: "antarcticaTroops",
    unclaimedKey: "antarcticaUnclaimed",
    connections: ANTARCTICA_CONNECTIONS
  },
  [BIR_TAWIL_NAME]: {
    id: "bir-tawil",
    troopsKey: "birTawilTroops",
    unclaimedKey: "birTawilUnclaimed",
    connections: BIR_TAWIL_CONNECTIONS
  }
};
const SHARED_STAGING_PLACES = Object.entries(SHARED_STAGING_CONFIG).map(([name, config]) => ({
  id: config.id,
  name,
  magnitude: "",
  region: "",
  network: "",
  land: [],
  maritime: []
}));

const $ = (id) => document.getElementById(id);

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];
    if (quoted) {
      if (ch === "\"" && next === "\"") {
        cell += "\"";
        i += 1;
      } else if (ch === "\"") {
        quoted = false;
      } else {
        cell += ch;
      }
    } else if (ch === "\"") {
      quoted = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n") {
      row.push(cell.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  const headers = rows.shift();
  return rows.filter((r) => r.length === headers.length).map((r) => Object.fromEntries(headers.map((h, i) => [h, r[i]])));
}

function splitList(value) {
  return (value || "").split(";").map((v) => v.trim()).filter(Boolean);
}

function normalizedName(value) {
  return value.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, " ").trim();
}

function circleFeature(name, lon, lat, radius = 0.35, points = 24) {
  const ring = [];
  for (let i = 0; i < points; i += 1) {
    const angle = (Math.PI * 2 * i) / points;
    ring.push([
      Number((lon + Math.cos(angle) * radius).toFixed(3)),
      Number((lat + Math.sin(angle) * radius).toFixed(3))
    ]);
  }
  ring.push(ring[0]);
  return {
    name,
    iso3: "",
    continent: "Africa",
    bbox: [lon - radius, lat - radius, lon + radius, lat + radius],
    parts: [ring]
  };
}

async function loadCountries() {
  const response = await fetch(DATA_URL);
  const csv = await response.text();
  countries = parseCsv(csv).map((row) => ({
    id: row.Object_ID,
    name: row.Name.trim(),
    magnitude: Number(row.Magnitude),
    region: row.Region.trim(),
    network: row.Network.trim(),
    land: splitList(row["Land Borders"]),
    maritime: splitList(row["Maritime Borders"])
  }));
  countryByName = new Map(countries.map((country) => [country.name, country]));
  countryByNormalizedName = new Map(countries.map((country) => [normalizedName(country.name), country]));
}

async function loadWorldMap() {
  const response = await fetch(MAP_URL);
  const data = await response.json();
  const features = [...data.features, circleFeature(BIR_TAWIL_NAME, 33.55, 21.87, 0.28)];
  mapFeatures = features.map((feature) => ({
    ...feature,
    riskName: riskNameForMapFeature(feature.name)
  }));
  mapFeaturesByRiskName = new Map();
  for (const feature of mapFeatures) {
    if (!feature.riskName) continue;
    if (!mapFeaturesByRiskName.has(feature.riskName)) mapFeaturesByRiskName.set(feature.riskName, []);
    mapFeaturesByRiskName.get(feature.riskName).push(feature);
  }
}

function riskNameForMapFeature(mapName) {
  if (mapName === ANTARCTICA_NAME) return ANTARCTICA_NAME;
  if (mapName === BIR_TAWIL_NAME) return BIR_TAWIL_NAME;
  const alias = MAP_FEATURE_ALIASES[mapName];
  if (alias && countryByName.has(alias)) return alias;
  return countryByNormalizedName.get(normalizedName(mapName))?.name || null;
}

function blankState() {
  return {
    players: [],
    ownership: {},
    troops: {},
    antarcticaTroops: {},
    antarcticaUnclaimed: 0,
    birTawilTroops: {},
    birTawilUnclaimed: 0,
    ownershipSince: {},
    round: 1,
    turnPointer: 0,
    snakeDirection: 1,
    phase: "setup",
    pendingTransfers: [],
    pendingNuclearRetaliations: [],
    log: [],
    nextId: 1,
    ownershipTick: 1,
    incomeCalculatedRound: 0,
    planningPlayerId: null,
    winnerId: null,
    turnStage: "attack",
    turnHadAction: false,
    consecutivePasses: [],
    regionControlAnnouncements: {},
    recruitPlans: {},
    turnHistory: [],
    timelineIndex: 0
  };
}

function activePlayers() {
  if (!game) return [];
  return game.players.filter((player) => !player.eliminated);
}

function winner() {
  if (!game?.winnerId) return null;
  return game.players.find((player) => player.id === game.winnerId) || null;
}

function recordTurnSnapshot(label, playerId = null) {
  if (!game) return;
  game.turnHistory ||= [];
  const ownership = {};
  const troops = {};
  for (const country of countries) {
    if (game.ownership[country.name]) ownership[country.name] = game.ownership[country.name];
    const count = countryTroops(country.name);
    if (count > 0) troops[country.name] = count;
  }
  game.turnHistory.push({
    label,
    capitals: Object.fromEntries(game.players.map(({ id }) => [id, capitalCountryFor(id)?.name || null])),
    playerId,
    round: game.round,
    ownership,
    troops,
    antarcticaTroops: { ...(game.antarcticaTroops || {}) },
    antarcticaUnclaimed: Number(game.antarcticaUnclaimed || 0),
    birTawilTroops: { ...(game.birTawilTroops || {}) },
    birTawilUnclaimed: Number(game.birTawilUnclaimed || 0)
  });
  game.timelineIndex = game.turnHistory.length - 1;
}

function ownedCountries(playerId) {
  return countries
    .filter((country) => game.ownership[country.name] === playerId)
    .sort((a, b) => a.name.localeCompare(b.name));
}

function playerName(playerId) {
  return game.players.find((player) => player.id === playerId)?.name || "Unowned";
}

function playerColor(playerId) {
  const index = game.players.findIndex((player) => player.id === playerId);
  return index >= 0 ? PLAYER_COLORS[index % PLAYER_COLORS.length] : "";
}

function countryTroops(name) {
  return Number(game.troops[name] || 0);
}

function longestHeldCountryFor(playerId) {
  if (!playerId) return null;
  return ownedCountries(playerId)
    .map((country) => ({ country, since: game.ownershipSince?.[country.name] || Infinity }))
    .sort((a, b) => a.since - b.since || a.country.name.localeCompare(b.country.name))[0]?.country || null;
}

function capitalCountryFor(playerId) {
  const name = game?.players.find(({ id }) => id === playerId)?.capitalName;
  return name && game.ownership[name] === playerId ? countryByName.get(name) || null : null;
}

function isCapitalCountry(countryName, playerId = game?.ownership?.[countryName]) {
  return Boolean(countryName && playerId && capitalCountryFor(playerId)?.name === countryName);
}

function attackDiceLimitFor(fromName, baseLimit) {
  return Math.max(1, Number(baseLimit || 0));
}

function attackKeptDiceMaxFor(fromName, baseLimit) {
  const troopLimited = Math.min(attackDiceLimitFor(fromName, baseLimit), countryTroops(fromName) - 1);
  return Math.max(0, troopLimited);
}

function defenderDiceFor(countryName) {
  const troopLimited = Math.min(2, countryTroops(countryName));
  return Math.max(0, troopLimited);
}

function rollCapitalAwareDice(countryName, keptDice) {
  const capital = isCapitalCountry(countryName);
  const raw = rollDice(Math.max(0, Number(keptDice || 0)) + (capital ? 1 : 0));
  const kept = capital ? raw.slice(0, Math.max(0, raw.length - 1)) : raw;
  const dropped = capital ? raw.slice(Math.max(0, raw.length - 1)) : [];
  return { raw, kept, dropped, capital };
}

function diceLogText(label, roll) {
  if (!roll.capital) return `${label} rolls ${roll.kept.join(", ")}.`;
  return `${label} rolls ${roll.raw.join(", ")}. The capital discards ${roll.dropped.join(", ")} and keeps ${roll.kept.join(", ")}.`;
}

function troopCount(count) {
  return `${count} troop${count === 1 ? "" : "s"}`;
}

function isNuclearPower(countryName, ownerId = game?.ownership?.[countryName]) {
  if (NUCLEAR_POWERS.has(countryName)) return true;
  const requiredCountry = CONDITIONAL_NUCLEAR_POWERS[countryName];
  return Boolean(requiredCountry && ownerId && game.ownership[requiredCountry] === ownerId);
}

function visibleNuclearMarkerFor(countryName, playerId, visibility) {
  if (!countryName || !visibility || visibility === "Same region" || isSharedStaging(countryName)) return false;
  if (NUCLEAR_POWERS.has(countryName)) return true;
  const requiredCountry = CONDITIONAL_NUCLEAR_POWERS[countryName];
  if (!requiredCountry) return false;
  const ownerId = game.ownership[countryName];
  if (!ownerId) return false;
  if (ownerId === playerId) return game.ownership[requiredCountry] === playerId;
  return hasCompleteInfoAbout(playerId, requiredCountry)
    && game.ownership[requiredCountry] === ownerId;
}

function visibleSatelliteMarkerFor(countryName, playerId, visibility) {
  if (!countryName || !visibility || visibility === "Same region" || isSharedStaging(countryName)) return false;
  if (GLOBAL_VISIBILITY_COUNTRIES.has(countryName)) return true;
  if (!GLOBAL_VISIBILITY_COMBO.includes(countryName)) return false;
  const ownership = GLOBAL_VISIBILITY_COMBO.map((name) => ({ name, ownerId: game.ownership[name] || null }));
  const viewerOwned = ownership.filter((item) => item.ownerId === playerId);
  const unowned = ownership.filter((item) => !item.ownerId);
  if (viewerOwned.length === GLOBAL_VISIBILITY_COMBO.length) return true;
  if (viewerOwned.length === GLOBAL_VISIBILITY_COMBO.length - 1 && unowned.length === 1) {
    return countryName === unowned[0].name;
  }
  const ownerId = game.ownership[countryName];
  if (!ownerId || ownerId === playerId) return false;
  return GLOBAL_VISIBILITY_COMBO.every((name) => hasCompleteInfoAbout(playerId, name) && game.ownership[name] === ownerId);
}

function visibleIcbmMarkerFor(countryName, visibility) {
  return Boolean(countryName && visibility && visibility !== "Same region" && STRATEGIC_NUCLEAR_RETALIATORS.has(countryName));
}

function visibleCapitalMarkerFor(countryName, playerId, visibility) {
  if (!countryName || !visibility || isSharedStaging(countryName)) return false;
  const ownerId = game.ownership[countryName];
  if (!ownerId || !isCapitalCountry(countryName, ownerId)) return false;
  if (ownerId === playerId) return true;
  return visibility !== "Same region";
}

function visibleCapabilityMarkers(country, visibility, playerId) {
  const markers = [];
  if (visibleCapitalMarkerFor(country.name, playerId, visibility)) markers.push("capital");
  if (visibleNuclearMarkerFor(country.name, playerId, visibility)) markers.push("nuclear");
  if (visibleSatelliteMarkerFor(country.name, playerId, visibility)) markers.push("satellite");
  if (visibleIcbmMarkerFor(country.name, visibility)) markers.push("missile");
  return markers;
}

function isSharedStaging(name) {
  return Boolean(SHARED_STAGING_CONFIG[name]);
}

function isAntarctica(name) {
  return name === ANTARCTICA_NAME;
}

function placeByName(name) {
  return SHARED_STAGING_PLACES.find((place) => place.name === name) || countryByName.get(name);
}

function sharedStagingConfig(name) {
  return SHARED_STAGING_CONFIG[name] || null;
}

function sharedStagingTroops(name, playerId) {
  const config = sharedStagingConfig(name);
  return config ? Number(game[config.troopsKey]?.[playerId] || 0) : 0;
}

function totalSharedStagingTroops(name) {
  const config = sharedStagingConfig(name);
  if (!config) return 0;
  return Object.values(game[config.troopsKey] || {}).reduce((sum, value) => sum + Number(value || 0), Number(game[config.unclaimedKey] || 0));
}

function playerCanAccessSharedStaging(playerId, stagingName) {
  const config = sharedStagingConfig(stagingName);
  if (!config) return false;
  return ownedCountries(playerId).some((country) => config.connections.has(country.name));
}

function sharedStagingPlacesForPlayer(playerId) {
  return SHARED_STAGING_PLACES.filter((place) => playerCanAccessSharedStaging(playerId, place.name));
}

function antarcticaTroops(playerId) {
  return sharedStagingTroops(ANTARCTICA_NAME, playerId);
}

function totalAntarcticaTroops() {
  return totalSharedStagingTroops(ANTARCTICA_NAME);
}

function clearLostCapital(name) {
  const ownerId = game.ownership[name];
  const player = ownerId && game.players.find(({ id }) => id === ownerId);
  if (player?.capitalName === name) player.capitalName = null;
}

function setCountryOwner(name, playerId) {
  if (game.ownership[name] !== playerId) {
    clearLostCapital(name);
    game.ownershipSince ||= {};
    game.ownershipTick ||= 1;
    game.ownershipSince[name] = game.ownershipTick++;
  }
  game.ownership[name] = playerId;
}

function removeCountryOwner(name) {
  clearLostCapital(name);
  delete game.ownership[name];
  game.troops[name] = 0;
}

function queuedOutgoingTroops(name) {
  return 0;
}

function movableTroops(name) {
  if (isSharedStaging(name)) return sharedStagingTroops(name, currentPlayer()?.id);
  return Math.max(0, countryTroops(name) - queuedOutgoingTroops(name) - 1);
}

function addLog(message) {
  const stamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  game.log.push({
    time: stamp,
    message,
    visibleTo: null
  });
}

function addPrivateLog(message, playerIds) {
  const stamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const visibleTo = [...new Set((playerIds || []).filter(Boolean))];
  game.log.push({
    time: stamp,
    message,
    visibleTo
  });
}

function logText(entry) {
  const message = logMessage(entry);
  if (!message || message === "Round 1 begins." || typeof entry === "string") return message;
  return `${entry.time} - ${message}`;
}

function logMessage(entry) {
  const message = (typeof entry === "string" ? entry : entry?.message) || "";
  if (message === "Round 1 begins with action turns. Initial planning is skipped.") return "Round 1 begins.";
  if (/^(?:Round-end roll: \d+\/\d+\. The round continues\.|The round continues\. The roll was \d+ out of \d+\.)$/.test(message)) return "";
  // Older saves contain finished sentences rather than structured events.
  const formatted = message
    .replace(/^(.+)'s recruit plan resolves: (.+)\.$/, "$1 placed recruits ($2).")
    .replace(/^(.+) submits a recruit plan\.$/, "$1 finished choosing where to place recruits.")
    .replace(/^Round (\d+) action turns begin\.$/, "Recruit placement is complete. Turns resume in round $1.")
    .replace(/^(.+) probes (.+) from (.+)\. No visible result\.$/, "$1 attacked $2 from $3. No outcome was visible.")
    .replace(/^(.+) probes (.+) from (.+), finds it unowned, and claims it with (.+)\.$/, "$1 claimed unowned $2 from $3 with $4.")
    .replace(/^(.+) probes (.+) from (.+), conquers it, and moves (.+) in\.$/, "$1 conquered $2 from $3 and moved in $4.")
    .replace(/^(.+) probes (.+) from (.+)\. (.+)\.$/, "$1 attacked $2 from $3. $4.")
    .replace(/^(.+)'s retaliation from (.+) is skipped because there are no attacking options\.$/, "$1 could not retaliate from $2 because there were no eligible targets.")
    .replace(/\(capital raw ([\d, ]+); dropped ([\d, ]+)\)/g, "(capital rolled $1 and discarded $2)")
    .replace(/\. Losses: (\d+) attacker, (\d+) defender\./g, (_, attack, defense) =>
      `. The attacker lost ${troopCount(Number(attack))}. The defender lost ${troopCount(Number(defense))}.`)
    .replace(/^(.+) receives (\d+) recruits from magnitude, (\d+)\/(\d+) from regions, and carries ([\d.]+?)\.(?= |$)/,
      "$1 earned $2 recruits from country magnitude and $3 from region bonuses. The fraction carried to the next round is $5.")
    .replace(/^Round-end roll: 1\/\d+\. The round ends; round (\d+) begins\.$/, "Round $1 begins.")
    .replace(/^(Round \d+ begins\.) (?:The round ended on a roll of 1 out of \d+\.|All remaining players passed in succession\.)$/, "$1");
  if (!isSoloGame()) return formatted;
  return formatted
    .replace(/(^|\. )You (now controls|wins|is|targets|claims|attacks|conquers)\b/g, (_, prefix, verb) =>
      `${prefix}You ${verb === "is" ? "are" : verb.slice(0, -1)}`)
    .replace(/\b(now control all of [^.]+) and earns\b/, "$1 and earn")
    .replace(/\bafter You's attack\b/g, "after your attack")
    .replace(/\b(from|against) You\b/g, "$1 you")
    .replace(/^(You started with nuclear country .+?) they earn\b/, "$1 you earn")
    .replace(/^(You forfeited and gave up) their countries\. Their troops\b/, "$1 your countries. Your troops");
}

function canSeeLogEntry(entry) {
  if (typeof entry === "string") return true;
  if (!entry.visibleTo) return true;
  return entry.visibleTo.includes(sessionPlayerId);
}

function canPlayerSeeLogEntry(entry, playerId) {
  if (typeof entry === "string") return true;
  if (!entry.visibleTo) return true;
  return entry.visibleTo.includes(playerId);
}

function latestVisibleLogMessageFor(playerId) {
  if (!playerId) return "";
  const entries = game.log || [];
  for (let i = entries.length - 1; i >= 0; i -= 1) {
    if (!canPlayerSeeLogEntry(entries[i], playerId)) continue;
    const message = logMessage(entries[i]);
    if (message) return message;
  }
  return "";
}

function shuffled(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function isSoloGame() {
  return Boolean(game?.computerPlayerIds?.length && !game.computerHostId);
}

function isComputerPlayer(playerId) {
  return game?.computerPlayerIds?.includes(playerId) ?? false;
}

function isSoloHuman(player) {
  return Boolean(player && isSoloGame() && !isComputerPlayer(player.id));
}

function victoryText(player) {
  return isSoloHuman(player) ? "You win" : `${player.name} wins`;
}

function startGame(names, computerPlayerIds = [], computerHostId = null) {
  localMapSelections.clear();
  contextAttackDraft = null;
  contextClaimDraft = null;
  game = blankState();
  if (computerPlayerIds.length) {
    game.computerPlayerIds = computerPlayerIds;
    if (computerHostId) game.computerHostId = computerHostId;
    else game.soloSaveId = `solo-${Date.now()}`;
  }
  game.players = shuffled(names.map((name, index) => ({
    id: `p${index + 1}`,
    name,
    carry: 0,
    nuclearRecruitPenaltyRemaining: 0,
    nuclearRecruitPenaltySource: "",
    reserve: 0,
    eliminated: false
  })));
  const starts = shuffled(countries).slice(0, game.players.length);
  game.players.forEach((player, index) => {
    const country = starts[index];
    setCountryOwner(country.name, player.id);
    player.capitalName = country.name;
    game.troops[country.name] = 10;
    if (isNuclearPower(country.name, player.id)) {
      player.nuclearRecruitPenaltyRemaining = Math.max(0, country.magnitude || 0);
      player.nuclearRecruitPenaltySource = country.name;
    }
    addPrivateLog(`${player.name} started with 10 troops in ${country.name}.`, [player.id]);
    if (player.nuclearRecruitPenaltyRemaining > 0) {
      addPrivateLog(`${player.name} started with nuclear country ${country.name}. The first ${player.nuclearRecruitPenaltyRemaining} region bonus recruit${player.nuclearRecruitPenaltyRemaining === 1 ? "" : "s"} they earn will be withheld.`, [player.id]);
    }
  });
  game.phase = "turn";
  game.incomeCalculatedRound = 1;
  game.turnStage = "attack";
  game.turnHadAction = false;
  game.consecutivePasses = [];
  addLog("Round 1 begins.");
  recordTurnSnapshot("Initial setup");
  resetMapView(false);
  saveGame();
  showTab("turn");
  render();
}

function saveGame() {
  saveLocalGame();
  queueOnlineSave();
}

function encodeLocalSave(state) {
  return "LZ1:" + LZString.compressToUTF16(JSON.stringify(state));
}

function decodeLocalSave(saved) {
  if (!saved) return null;
  return JSON.parse(saved.startsWith("LZ1:") ? LZString.decompressFromUTF16(saved.slice(4)) : saved);
}

function saveLocalGame() {
  if (game) localStorage.setItem(isSoloGame() ? SOLO_SAVE_KEY : SAVE_KEY, encodeLocalSave(game));
}

function recruitDraftKey(playerId = sessionPlayerId) {
  const mode = game?.soloSaveId || onlineGameId || "local";
  return `${RECRUIT_DRAFT_KEY_PREFIX}-${mode}-${game?.round || 0}-${playerId || "unknown"}`;
}

function loadRecruitDraft(playerId = sessionPlayerId) {
  try {
    return JSON.parse(localStorage.getItem(recruitDraftKey(playerId)) || "{}");
  } catch {
    return {};
  }
}

function saveRecruitDraft(draft, playerId = sessionPlayerId) {
  localStorage.setItem(recruitDraftKey(playerId), JSON.stringify(draft || {}));
}

function clearRecruitDraft(playerId = sessionPlayerId) {
  localStorage.removeItem(recruitDraftKey(playerId));
}

function recruitDraftTotal(draft) {
  return Object.values(draft || {}).reduce((sum, value) => sum + Number(value || 0), 0);
}

function normalizeLoadedGame() {
  if (!game) return;
  if (game.computerPlayerId) {
    game.computerPlayerIds ||= [game.computerPlayerId];
    delete game.computerPlayerId;
  }
  game.turnStage ||= "attack";
  game.turnHadAction = Boolean(game.turnHadAction);
  game.consecutivePasses ||= [];
  game.regionControlAnnouncements ||= {};
  game.recruitPlans ||= {};
  game.pendingTransfers ||= [];
  game.pendingNuclearRetaliations ||= [];
  for (const pending of game.pendingNuclearRetaliations) {
    pending.remaining = Number(pending.remaining ?? countryByName.get(pending.targetName)?.magnitude ?? 0);
    pending.losses ||= [];
    pending.nuclearSources ||= [];
  }
  game.antarcticaTroops ||= {};
  game.antarcticaUnclaimed ||= 0;
  game.birTawilTroops ||= {};
  game.birTawilUnclaimed ||= 0;
  game.ownershipSince ||= {};
  game.ownershipTick ||= 1;
  game.planningPlayerId ||= null;
  game.turnHistory ||= [];
  game.timelineIndex = Number(game.timelineIndex || 0);
  for (const player of game.players || []) {
    if (!("capitalName" in player)) player.capitalName = longestHeldCountryFor(player.id)?.name ?? null;
    player.nuclearRecruitPenaltyRemaining = Number(player.nuclearRecruitPenaltyRemaining || 0);
    player.nuclearRecruitPenaltySource ||= "";
  }
  for (const country of countries) {
    if (game.ownership[country.name] && !game.ownershipSince[country.name]) {
      game.ownershipSince[country.name] = game.ownershipTick++;
    }
  }
}

function loadSavedGame() {
  const saved = localStorage.getItem(SAVE_KEY);
  if (!saved) return;
  try {
    game = decodeLocalSave(saved);
    normalizeLoadedGame();
  } catch {
    game = null;
  }
}

function onlineTableName() {
  return window.SUPABASE_CONFIG?.tableName || "games";
}

function onlineStateColumn() {
  return window.SUPABASE_CONFIG?.stateColumn || "state";
}

function onlineShortIdColumn() {
  return window.SUPABASE_CONFIG?.shortIdColumn || "short_id";
}

function onlineConfigured() {
  return Boolean(window.SUPABASE_CONFIG?.url && window.SUPABASE_CONFIG?.anonKey && window.supabase);
}

function supabaseBaseUrl(url) {
  try {
    const parsed = new URL(url);
    parsed.pathname = "";
    parsed.search = "";
    parsed.hash = "";
    return parsed.toString().replace(/\/$/, "");
  } catch {
    return url;
  }
}

function setOnlineStatus(message) {
  const status = $("onlineStatus");
  if (status) status.textContent = message;
}

function onlineTimestamp() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function initOnlineClient() {
  if (!onlineConfigured()) {
    setOnlineStatus("Paste your Supabase URL and anon key into supabase-config.js to connect online saving.");
    return;
  }
  onlineClient = window.supabase.createClient(supabaseBaseUrl(window.SUPABASE_CONFIG.url), window.SUPABASE_CONFIG.anonKey);
  if ($("onlineGameId")) $("onlineGameId").value = onlineGameId;
  setOnlineStatus(onlineGameId ? `Connected to Supabase. Current online game: ${onlineGameId}` : "Connected to Supabase. Create or load an online game.");
}

function rememberOnlineGameId(id) {
  onlineGameId = id || "";
  if (onlineGameId) localStorage.setItem(ONLINE_GAME_ID_KEY, onlineGameId);
  else localStorage.removeItem(ONLINE_GAME_ID_KEY);
  if ($("onlineGameId")) $("onlineGameId").value = onlineGameId;
  if ($("activeOnlineGameId")) $("activeOnlineGameId").textContent = onlineGameId;
}

function gameStateText(state = game) {
  try {
    return JSON.stringify(state || null);
  } catch {
    return "";
  }
}

function isEditingGameControl() {
  const active = document.activeElement;
  return Boolean(active && active.closest("#gameView") && active.matches("input, select, textarea"));
}

function generateShortGameId() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let value = "";
  for (let index = 0; index < 6; index += 1) {
    value += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return value;
}

function updateJoinRoleFields() {
  $("joinPlayerNameLabel")?.classList.remove("hidden");
}

function queueOnlineSave() {
  if (!onlineClient || !onlineGameId || !game) return;
  clearTimeout(onlineSaveTimer);
  setOnlineStatus(`Unsaved online changes for ${onlineGameId}. Saving soon...`);
  onlineSaveTimer = setTimeout(() => {
    onlineSaveTimer = null;
    saveOnlineGame({ quiet: true });
  }, 500);
}

async function createOnlineGame() {
  if (!onlineClient) {
    alert("Supabase is not connected yet. Paste your project URL and anon key into supabase-config.js first.");
    return;
  }
  if (!game) {
    alert("Start a game first, then create an online save for it.");
    return;
  }
  const stateColumn = onlineStateColumn();
  const shortIdColumn = onlineShortIdColumn();
  const gameName = `Risk game - ${new Date().toLocaleString()}`;
  const shortId = generateShortGameId();
  const { data, error } = await onlineClient
    .from(onlineTableName())
    .insert({ name: gameName, [stateColumn]: game, [shortIdColumn]: shortId })
    .select(`id, ${shortIdColumn}`)
    .single();
  if (error) {
    alert(`Supabase could not create the online game: ${error.message}`);
    setOnlineStatus("Online save failed.");
    return;
  }
  rememberOnlineGameId(data[shortIdColumn] || data.id);
  lastOnlineStateText = gameStateText();
  startOnlineRefresh();
  setOnlineStatus(`Online game created. Share this ID: ${onlineGameId}`);
}

async function loadOnlineGame(id) {
  if (!onlineClient) {
    alert("Supabase is not connected yet. Paste your project URL and anon key into supabase-config.js first.");
    return;
  }
  const requestedId = (id || $("onlineGameId")?.value || "").trim();
  if (!requestedId) {
    alert("Paste an online game ID first.");
    return;
  }
  const stateColumn = onlineStateColumn();
  const shortIdColumn = onlineShortIdColumn();
  let { data, error } = await onlineClient
    .from(onlineTableName())
    .select(`${stateColumn}, id, ${shortIdColumn}`)
    .eq(shortIdColumn, requestedId.toUpperCase())
    .maybeSingle();
  if (error || !data) {
    const fallback = await onlineClient
      .from(onlineTableName())
      .select(`${stateColumn}, id, ${shortIdColumn}`)
      .eq("id", requestedId)
      .single();
    data = fallback.data;
    error = fallback.error;
  }
  if (error) {
    alert(`Supabase could not load that game: ${error.message}`);
    setOnlineStatus("Online load failed.");
    return;
  }
  game = data[stateColumn];
  normalizeLoadedGame();
  const requestedName = ($("joinPlayerName")?.value || "").trim().toLowerCase();
  const player = game.players.find((candidate) => !isComputerPlayer(candidate.id) && candidate.name.toLowerCase() === requestedName);
  if (!player) {
    const names = game.players.filter(({ id }) => !isComputerPlayer(id)).map((candidate) => candidate.name).join(", ");
    game = null;
    alert(`That player name was not found. Available players: ${names}`);
    render();
    return;
  }
  setSession("player", player.id);
  setupMode = false;
  rememberOnlineGameId(data[shortIdColumn] || requestedId);
  resetMapView(false);
  saveLocalGame();
  lastOnlineStateText = gameStateText();
  startOnlineRefresh();
  setOnlineStatus(`Loaded latest online game ${requestedId} at ${onlineTimestamp()}.`);
  render();
}

async function refreshOnlineGame({ forceRender = false } = {}) {
  if (!onlineClient || !onlineGameId || !game || onlineSaveInFlight || onlineRefreshInFlight) return;
  const startingState = game.computerHostId ? gameStateText() : null;
  if (startingState && onlineSaveTimer) return;
  onlineRefreshInFlight = true;
  const stateColumn = onlineStateColumn();
  const shortIdColumn = onlineShortIdColumn();
  let { data, error } = await onlineClient
    .from(onlineTableName())
    .select(`${stateColumn}, id, ${shortIdColumn}`)
    .eq(shortIdColumn, onlineGameId.toUpperCase())
    .maybeSingle();
  if (error || !data) {
    const fallback = await onlineClient
      .from(onlineTableName())
      .select(`${stateColumn}, id, ${shortIdColumn}`)
      .eq("id", onlineGameId)
      .single();
    data = fallback.data;
    error = fallback.error;
  }
  onlineRefreshInFlight = false;
  if (error || !data?.[stateColumn]) return;
  if (startingState && (onlineSaveTimer || onlineSaveInFlight || startingState !== gameStateText())) return;
  const nextStateText = gameStateText(data[stateColumn]);
  if (nextStateText === lastOnlineStateText || nextStateText === gameStateText()) {
    lastOnlineStateText = nextStateText;
    return;
  }
  if (!forceRender && isEditingGameControl()) {
    pendingOnlineStateText = nextStateText;
    setOnlineStatus("Online updates are available. Press Refresh when you are ready.");
    return;
  }
  game = data[stateColumn];
  normalizeLoadedGame();
  lastOnlineStateText = gameStateText();
  pendingOnlineStateText = "";
  if (game) localStorage.setItem(SAVE_KEY, encodeLocalSave(game));
  render();
}

async function loadLatestOnlineStateForMerge() {
  if (!onlineClient || !onlineGameId) return false;
  const stateColumn = onlineStateColumn();
  const shortIdColumn = onlineShortIdColumn();
  let { data, error } = await onlineClient
    .from(onlineTableName())
    .select(`${stateColumn}, id, ${shortIdColumn}`)
    .eq(shortIdColumn, onlineGameId.toUpperCase())
    .maybeSingle();
  if (error || !data) {
    const fallback = await onlineClient
      .from(onlineTableName())
      .select(`${stateColumn}, id, ${shortIdColumn}`)
      .eq("id", onlineGameId)
      .single();
    data = fallback.data;
    error = fallback.error;
  }
  if (error || !data?.[stateColumn]) return false;
  game = data[stateColumn];
  normalizeLoadedGame();
  lastOnlineStateText = gameStateText();
  saveLocalGame();
  return true;
}

function startOnlineRefresh() {
  if (onlineRefreshTimer) return;
  onlineRefreshTimer = setInterval(refreshOnlineGame, 20000);
}

function stopOnlineRefresh() {
  if (!onlineRefreshTimer) return;
  clearInterval(onlineRefreshTimer);
  onlineRefreshTimer = null;
}

async function saveOnlineGame(options = {}) {
  if (!onlineClient || !onlineGameId || !game) return;
  if (onlineSaveInFlight) {
    onlineSaveQueued = true;
    return;
  }
  onlineSaveInFlight = true;
  const savingGame = game;
  const savingId = onlineGameId;
  setOnlineStatus(`Saving online game ${onlineGameId}...`);
  const stateColumn = onlineStateColumn();
  const shortIdColumn = onlineShortIdColumn();
  let { error } = await onlineClient
    .from(onlineTableName())
    .update({ [stateColumn]: game })
    .eq(shortIdColumn, onlineGameId.toUpperCase());
  if (error) {
    const fallback = await onlineClient
      .from(onlineTableName())
      .update({ [stateColumn]: game })
      .eq("id", onlineGameId);
    error = fallback.error;
  }
  onlineSaveInFlight = false;
  if (savingGame.computerHostId && (game !== savingGame || onlineGameId !== savingId)) return;
  if (error) {
    if (!options.quiet) alert(`Supabase could not save the online game: ${error.message}`);
    setOnlineStatus("Online save failed.");
    return;
  }
  lastOnlineStateText = gameStateText();
  setOnlineStatus(`Saved online game ${onlineGameId} at ${onlineTimestamp()}.`);
  if (onlineSaveQueued) {
    onlineSaveQueued = false;
    queueOnlineSave();
  } else if (game?.computerHostId) {
    scheduleComputerMove();
  }
}

function connectedNeighbors(country, includeType = "all") {
  const links = [];
  if (includeType === "all" || includeType === "land") {
    country.land.forEach((name) => links.push({ name, type: "land" }));
  }
  if (includeType === "all" || includeType === "maritime") {
    country.maritime.forEach((name) => links.push({ name, type: "maritime" }));
  }
  if (includeType === "all" && country.network) {
    countries
      .filter((other) => other.name !== country.name && other.network === country.network)
      .forEach((other) => links.push({ name: other.name, type: "network" }));
  }
  return links;
}

function hasOwnedTransferPath(playerId, fromName, toName) {
  if (isSharedStaging(fromName)) {
    return Boolean(sharedStagingConfig(fromName)?.connections.has(toName) && game.ownership[toName] === playerId);
  }
  if (isSharedStaging(toName)) {
    return Boolean(sharedStagingConfig(toName)?.connections.has(fromName) && game.ownership[fromName] === playerId);
  }
  if (fromName === toName) return true;
  const seen = new Set([fromName]);
  const queue = [fromName];
  while (queue.length) {
    const name = queue.shift();
    const country = countryByName.get(name);
    for (const link of connectedNeighbors(country, "all")) {
      if (seen.has(link.name)) continue;
      if (game.ownership[link.name] !== playerId) continue;
      if (link.name === toName) return true;
      seen.add(link.name);
      queue.push(link.name);
    }
  }
  return false;
}

function attackOptionsFor(fromName) {
  const from = countryByName.get(fromName);
  const owner = game.ownership[fromName];
  if (!from || !owner) return [];
  const options = new Map();
  const visibleLinks = new Map(connectedNeighbors(from, "all").map((link) => [link.name, link.type]));
  for (const border of from.land) {
    if (game.ownership[border] && game.ownership[border] !== owner) {
      options.set(border, { target: border, type: "land", maxDice: attackDiceLimitFor(fromName, 3) });
    }
  }
  for (const border of from.maritime) {
    if (game.ownership[border] && game.ownership[border] !== owner) {
      const existing = options.get(border);
      const maxDice = attackDiceLimitFor(fromName, 2);
      if (!existing || existing.maxDice > maxDice) options.set(border, { target: border, type: "maritime", maxDice });
    }
  }
  for (const country of countries) {
    if (country.name !== from.name && country.region === from.region && game.ownership[country.name] !== owner) {
      const linkType = visibleLinks.get(country.name);
      if (linkType && linkType !== "network") continue;
      if (linkType === "network" && game.ownership[country.name]) {
        options.set(country.name, { target: country.name, type: "network region", maxDice: attackDiceLimitFor(fromName, 1) });
        continue;
      }
      if (!options.has(country.name)) {
        options.set(country.name, { target: country.name, type: "limited region", maxDice: attackDiceLimitFor(fromName, 1), limited: true });
      }
    }
  }
  return [...options.values()].sort((a, b) => a.target.localeCompare(b.target));
}

function hasCompleteInfoAbout(playerId, countryName) {
  return visibleCountriesFor(playerId).some(({ country, visibility }) => country.name === countryName && visibility !== "Same region");
}

function viableAttackOptionsFor(fromName) {
  const playerId = game.ownership[fromName];
  if (countryTroops(fromName) <= 1) return [];
  return attackOptionsFor(fromName).filter((option) => {
    const targetOwner = game.ownership[option.target];
    if (targetOwner) return true;
    if (!hasCompleteInfoAbout(playerId, option.target)) return true;
    const minimumMove = Math.max(1, countryByName.get(option.target)?.magnitude || 0);
    return countryTroops(fromName) - 1 >= minimumMove;
  });
}

function claimOptionsFor(fromName) {
  const from = countryByName.get(fromName);
  if (!from) return [];
  return [...new Set([...from.land, ...from.maritime])]
    .filter((name) => !game.ownership[name])
    .filter((name) => movableTroops(fromName) >= Math.max(1, countryByName.get(name)?.magnitude || 0))
    .sort((a, b) => a.localeCompare(b));
}

function controlledRegions(playerId) {
  const regions = [...new Set(countries.map((country) => country.region))];
  return regions.filter((region) => {
    const members = countries.filter((country) => country.region === region);
    return members.every((country) => game.ownership[country.name] === playerId);
  });
}

function refreshRegionControlAnnouncements() {
  game.regionControlAnnouncements ||= {};
  const current = new Set();
  for (const player of activePlayers()) {
    for (const region of controlledRegions(player.id)) {
      current.add(`${player.id}|${region}`);
    }
  }
  for (const key of Object.keys(game.regionControlAnnouncements)) {
    if (!current.has(key)) {
      const [playerId, region] = key.split("|");
      const player = game.players.find((candidate) => candidate.id === playerId);
      if (player && region) {
        addPrivateLog(`${player.name} lost control of ${region} and its recruit bonus.`, [player.id]);
      }
      delete game.regionControlAnnouncements[key];
    }
  }
}

function announceNewRegionControls(playerId) {
  game.regionControlAnnouncements ||= {};
  refreshRegionControlAnnouncements();
  const player = game.players.find((candidate) => candidate.id === playerId);
  for (const region of controlledRegions(playerId)) {
    const key = `${playerId}|${region}`;
    if (game.regionControlAnnouncements[key]) continue;
    game.regionControlAnnouncements[key] = true;
    addPrivateLog(`${player.name} now controls all of ${region} and earns its recruit bonus.`, [player.id]);
  }
}

function calculateRecruits() {
  if (game.phase === "gameover" || game.incomeCalculatedRound === game.round) return 0;
  const completedRound = game.round - 1;
  const turnsByPlayer = new Map();
  const legacyTurnLabels = new Map(game.players.map(({ id, name }) => [`After ${name}'s turn in round ${completedRound}`, id]));
  let totalTurns = 0;
  for (const snapshot of game.turnHistory) {
    if (snapshot.round !== completedRound) continue;
    const playerId = snapshot.playerId || legacyTurnLabels.get(snapshot.label);
    if (!playerId) continue;
    turnsByPlayer.set(playerId, (turnsByPlayer.get(playerId) || 0) + 1);
    totalTurns += 1;
  }

  let totalAwarded = 0;
  for (const player of activePlayers()) {
    const magnitudeSum = ownedCountries(player.id).reduce((sum, country) => sum + country.magnitude, 0);
    const regions = controlledRegions(player.id);
    const bonus = regions.reduce((sum, region) => sum + (REGION_BONUSES[region] || 0), 0);
    const penaltyBefore = Math.max(0, Number(player.nuclearRecruitPenaltyRemaining || 0));
    const withheld = Math.min(bonus, penaltyBefore);
    const awardedBonus = bonus - withheld;
    player.nuclearRecruitPenaltyRemaining = penaltyBefore - withheld;
    // Recruit value is stored in 1/25 units here to avoid flooring a rounded-down decimal.
    const subtotal = magnitudeSum + Math.round(player.carry * 25) + awardedBonus * 25;
    const playerTurns = turnsByPlayer.get(player.id) || 0;
    const recruits = totalTurns
      ? Math.floor(subtotal * (totalTurns - playerTurns) / (25 * totalTurns))
      : Math.floor(subtotal / 25);
    player.carry = (subtotal - recruits * 25) / 25;
    player.reserve += recruits;
    totalAwarded += recruits;
    const penaltyText = withheld > 0
      ? ` The nuclear start penalty withheld ${withheld} from the region bonus. ${player.nuclearRecruitPenaltyRemaining} of the penalty remains.`
      : "";
    addPrivateLog(`${player.name} earned ${recruits} recruits. Of the ${(subtotal / 25).toFixed(2)} recruit subtotal, ${player.carry.toFixed(2)} carries over to the next round.${penaltyText}`, [player.id]);
  }
  game.incomeCalculatedRound = game.round;
  return totalAwarded;
}

function startNewRound() {
  game.round += 1;
  game.pendingTransfers = [];
  resetTurnActionTracking();
  game.consecutivePasses = [];
  const totalAwarded = calculateRecruits();
  addLog(`Round ${game.round} begins.`);
  if (totalAwarded > 0) {
    game.phase = "planning";
    game.planningPlayerId = null;
    game.recruitPlans = {};
    if (game.computerHostId) {
      for (const player of playersAwaitingRecruitPlans().filter(({ id }) => isComputerPlayer(id))) {
        planComputerRecruits(player);
      }
      if (allRecruitsPlaced()) {
        resolvePlanning();
        return;
      }
    }
    showTab(preferredOpenTab());
  } else {
    game.phase = "turn";
    game.planningPlayerId = null;
    game.turnStage = "attack";
    appointCapitalAtTurnStart();
    showTab("turn");
  }
}

function turnBoardSignature() {
  const territories = countries.flatMap(({ name }) => {
    const owner = game.ownership[name] ?? null;
    const troops = countryTroops(name);
    return owner || troops ? [[name, owner, troops]] : [];
  });
  const staging = SHARED_STAGING_PLACES.map(({ name }) => [
    Number(game[sharedStagingConfig(name).unclaimedKey] || 0),
    ...game.players.map(({ id }) => sharedStagingTroops(name, id))
  ]);
  return JSON.stringify([territories, staging]);
}

function markTurnAction() {
  // A turn loaded from an older save may already contain actions without a baseline.
  if (!game.turnHadAction) game.turnStartBoard = turnBoardSignature();
  game.turnHadAction = true;
}

function resetTurnActionTracking() {
  game.turnHadAction = false;
  delete game.turnStartBoard;
}

function turnPassTriggersNewRound(playerId) {
  const activeIds = new Set(activePlayers().map((player) => player.id));
  game.consecutivePasses = (game.consecutivePasses || []).filter((id) => activeIds.has(id));
  const boardChanged = game.turnStartBoard === undefined
    ? game.turnHadAction
    : game.turnStartBoard !== turnBoardSignature();
  if (boardChanged) {
    game.consecutivePasses = [];
    return false;
  }
  game.consecutivePasses = game.consecutivePasses.filter((id) => id !== playerId);
  game.consecutivePasses.push(playerId);
  return game.consecutivePasses.length >= activeIds.size;
}

function currentPlayer() {
  if (!game) return null;
  if (game.phase === "gameover") return null;
  const players = activePlayers();
  if (!players.length) return null;
  game.turnPointer = Math.min(game.turnPointer, players.length - 1);
  return players[game.turnPointer];
}

function sessionPlayer() {
  if (!game || sessionRole !== "player") return null;
  return game.players.find((player) => player.id === sessionPlayerId) || null;
}

function visibleSessionPlayer() {
  return sessionPlayer() || currentPlayer();
}

function planningMapPlayer() {
  return sessionPlayer() || currentPlanningPlayer() || currentPlayer();
}

function isPlayerSession() {
  return sessionRole === "player";
}

function playerSessionCanAct() {
  if (!isPlayerSession()) return true;
  return game?.phase === "turn" && !pendingNuclearDecision() && currentPlayer()?.id === sessionPlayerId;
}

function setSession(role, playerId = "") {
  sessionRole = "player";
  sessionPlayerId = playerId;
  localStorage.setItem(SESSION_ROLE_KEY, sessionRole);
  if (sessionPlayerId) localStorage.setItem(SESSION_PLAYER_KEY, sessionPlayerId);
  else localStorage.removeItem(SESSION_PLAYER_KEY);
}

function setTurnPointerToPlayer(playerId) {
  const players = activePlayers();
  const index = players.findIndex((player) => player.id === playerId);
  if (index >= 0) game.turnPointer = index;
}

function appointCapitalAtTurnStart() {
  if (pendingNuclearDecision()) {
    game.capitalAppointmentPending = true;
    return;
  }
  delete game.capitalAppointmentPending;
  const player = currentPlayer();
  if (player && !capitalCountryFor(player.id)) {
    player.capitalName = longestHeldCountryFor(player.id)?.name ?? null;
  }
}

function advanceTurn() {
  const players = activePlayers();
  if (players.length <= 1) return;
  if (game.snakeDirection === 1) {
    if (game.turnPointer >= players.length - 1) {
      game.snakeDirection = -1;
      game.turnPointer = players.length - 1;
    } else {
      game.turnPointer += 1;
    }
  } else if (game.turnPointer <= 0) {
    game.snakeDirection = 1;
    game.turnPointer = 0;
  } else {
    game.turnPointer -= 1;
  }
}

function nextTurnAfterForfeit(playerId) {
  const players = activePlayers();
  const index = players.findIndex((player) => player.id === playerId);
  if (index < 0 || players.length <= 1) return null;
  let nextIndex = index;
  let nextDirection = game.snakeDirection;
  if (game.snakeDirection === 1) {
    if (index >= players.length - 1) {
      nextDirection = -1;
      nextIndex = index - 1;
    } else {
      nextIndex = index + 1;
    }
  } else if (index <= 0) {
    nextDirection = 1;
    nextIndex = index + 1;
  } else {
    nextIndex = index - 1;
  }
  const nextPlayer = players[nextIndex] || null;
  return nextPlayer ? { playerId: nextPlayer.id, direction: nextDirection } : null;
}

function rollDie() {
  return Math.floor(Math.random() * 6) + 1;
}

function rollDice(count) {
  return Array.from({ length: count }, rollDie).sort((a, b) => b - a);
}

function checkEliminations() {
  const turnPlayerId = currentPlayer()?.id;
  for (const player of game.players) {
    if (player.eliminated) continue;
    const owned = ownedCountries(player.id);
    const troops = owned.reduce((sum, country) => sum + countryTroops(country.name), 0);
    if (owned.length === 0 || troops === 0) {
      for (const place of SHARED_STAGING_PLACES) {
        const config = sharedStagingConfig(place.name);
        const stranded = sharedStagingTroops(place.name, player.id);
        if (stranded > 0) {
          game[config.unclaimedKey] = Number(game[config.unclaimedKey] || 0) + stranded;
          game[config.troopsKey][player.id] = 0;
        }
      }
      player.eliminated = true;
  player.eliminationOrder = (game.eliminationSequence = (game.eliminationSequence || 0) + 1);
      player.reserve = 0;
      game.pendingNuclearRetaliations = (game.pendingNuclearRetaliations || []).filter((pending) => pending.actorId !== player.id);
      addPrivateLog(`${player.name} is eliminated.`, [player.id]);
    }
  }
  resolveSharedStagingUnclaimedTroops();
  const gameEnded = concludeGameIfWon();
  if (!gameEnded && turnPlayerId && activePlayers().some((player) => player.id === turnPlayerId)) {
    setTurnPointerToPlayer(turnPlayerId);
  }
  if (!gameEnded && game.phase === "turn") {
    const changedTurn = currentPlayer()?.id !== turnPlayerId;
    if (changedTurn) {
      resetTurnActionTracking();
      game.consecutivePasses = [];
    }
    if (changedTurn || game.capitalAppointmentPending) appointCapitalAtTurnStart();
  }
}

function forfeitCurrentSessionPlayer() {
  const player = sessionPlayer();
  if (!game || !player || player.eliminated) {
    alert("There is no active player to forfeit.");
    return;
  }
  if (!confirm(`${player.name}, forfeit this game? Your troops outside shared staging territories will be removed.`)) return;

  const currentTurnPlayerId = currentPlayer()?.id || null;
  const nextTurn = currentTurnPlayerId === player.id ? nextTurnAfterForfeit(player.id) : null;
  for (const country of ownedCountries(player.id)) {
    removeCountryOwner(country.name);
  }
  player.eliminated = true;
  player.eliminationOrder = (game.eliminationSequence = (game.eliminationSequence || 0) + 1);
  player.reserve = 0;
  game.pendingTransfers = (game.pendingTransfers || []).filter((transfer) => transfer.playerId !== player.id);
  game.pendingNuclearRetaliations = (game.pendingNuclearRetaliations || []).filter((pending) => pending.defenderId !== player.id && pending.actorId !== player.id);
  game.consecutivePasses = [];
  addPrivateLog(`${player.name} forfeited and gave up their countries. Their troops in shared staging areas stayed there.`, [player.id]);
  refreshRegionControlAnnouncements();

  if (!concludeGameIfWon()) {
    if (game.phase === "planning" && allRecruitsPlaced()) {
      resolvePlanning();
      return;
    }
    if (game.phase === "turn") {
      game.turnStage = "attack";
      if (nextTurn) {
        resetTurnActionTracking();
        game.snakeDirection = nextTurn.direction;
        setTurnPointerToPlayer(nextTurn.playerId);
        appointCapitalAtTurnStart();
      } else if (currentTurnPlayerId && activePlayers().some((active) => active.id === currentTurnPlayerId)) {
        setTurnPointerToPlayer(currentTurnPlayerId);
      } else {
        game.turnPointer = Math.min(game.turnPointer, Math.max(0, activePlayers().length - 1));
      }
    }
  }

  saveGame();
  render();
}

function nuclearRetaliationGeographyRank(country, sourceCountry) {
  if (!sourceCountry) return 3;
  const landLinked = sourceCountry.land.includes(country.name) || country.land.includes(sourceCountry.name);
  if (landLinked) return 0;
  const maritimeLinked = sourceCountry.maritime.includes(country.name) || country.maritime.includes(sourceCountry.name);
  if (maritimeLinked) return 1;
  if (sourceCountry.region && country.region === sourceCountry.region) return 2;
  return 3;
}

function isNormallyStrikeableFrom(sourceCountry, targetCountry) {
  if (!sourceCountry || !targetCountry) return false;
  const landLinked = sourceCountry.land.includes(targetCountry.name) || targetCountry.land.includes(sourceCountry.name);
  const maritimeLinked = sourceCountry.maritime.includes(targetCountry.name) || targetCountry.maritime.includes(sourceCountry.name);
  const sameRegion = sourceCountry.region && sourceCountry.region === targetCountry.region;
  return landLinked || maritimeLinked || sameRegion;
}

function sourceCountryVisibilityNames(sourceCountry) {
  if (!sourceCountry) return new Set();
  const names = new Set([sourceCountry.name]);
  for (const link of connectedNeighbors(sourceCountry, "all")) names.add(link.name);
  for (const country of countries) {
    if (country.region === sourceCountry.region) names.add(country.name);
  }
  return names;
}

function strikeableNuclearTargets({ sourceName, targetPlayerId, retaliatorPlayerId = null, excludeCountry = null }) {
  const sourceCountry = countryByName.get(sourceName);
  if (!sourceCountry || !targetPlayerId) return [];
  let allowedNames = null;
  if (STRATEGIC_NUCLEAR_RETALIATORS.has(sourceName)) {
    allowedNames = retaliatorPlayerId
      ? new Set(visibleCountriesFor(retaliatorPlayerId).map(({ country }) => country.name))
      : sourceCountryVisibilityNames(sourceCountry);
    for (const name of sourceCountryVisibilityNames(sourceCountry)) allowedNames.add(name);
    if (GLOBAL_VISIBILITY_COUNTRIES.has(sourceName)) {
      for (const country of countries) allowedNames.add(country.name);
    }
  }
  return ownedCountries(targetPlayerId)
    .filter((country) => country.name !== excludeCountry && countryTroops(country.name) > 0)
    .filter((country) => allowedNames ? allowedNames.has(country.name) : isNormallyStrikeableFrom(sourceCountry, country))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function nuclearCounterSourceSnapshot(sourceName, fromPlayerId, targetPlayerId, excludeCountry = null) {
  return {
    name: sourceName,
    strikeableTargets: strikeableNuclearTargets({
      sourceName,
      targetPlayerId,
      retaliatorPlayerId: fromPlayerId,
      excludeCountry
    }).map((country) => country.name)
  };
}

function nuclearLossOrder(playerId, excludeCountry = null, sourceCountryName = null) {
  const sourceCountry = sourceCountryName ? countryByName.get(sourceCountryName) : null;
  const strikeable = new Set(strikeableNuclearTargets({ sourceName: sourceCountryName, targetPlayerId: playerId, excludeCountry }).map((country) => country.name));
  return ownedCountries(playerId)
    .filter((country) => country.name !== excludeCountry && countryTroops(country.name) > 0)
    .filter((country) => !sourceCountryName || strikeable.has(country.name))
    .map((country) => ({
      country,
      nuclear: isNuclearPower(country.name, playerId),
      troops: countryTroops(country.name),
      since: game.ownershipSince?.[country.name] || Infinity,
      geographyRank: nuclearRetaliationGeographyRank(country, sourceCountry)
    }))
    .sort((a, b) => {
      if (a.geographyRank !== b.geographyRank) return a.geographyRank - b.geographyRank;
      if (a.nuclear !== b.nuclear) return a.nuclear ? 1 : -1;
      const magnitudeDifference = b.country.magnitude - a.country.magnitude;
      if (magnitudeDifference) return magnitudeDifference;
      const troopDifference = a.troops - b.troops;
      if (troopDifference) return troopDifference;
      return a.since - b.since;
    });
}

function applyOrderedTroopLoss(playerId, amount, excludeCountry = null, sourceCountryName = null, counterTargetPlayerId = null) {
  let remaining = Math.max(0, amount);
  const losses = [];
  const nuclearSources = [];
  for (const { country, nuclear } of nuclearLossOrder(playerId, excludeCountry, sourceCountryName)) {
    if (remaining <= 0) break;
    const available = countryTroops(country.name);
    const loss = Math.min(available, remaining);
    const counterSource = nuclear && loss > 0 && counterTargetPlayerId
      ? nuclearCounterSourceSnapshot(country.name, playerId, counterTargetPlayerId)
      : null;
    game.troops[country.name] = available - loss;
    remaining -= loss;
    losses.push(`${loss} from ${country.name}`);
    if (counterSource) nuclearSources.push(counterSource);
    if (countryTroops(country.name) <= 0) {
      removeCountryOwner(country.name);
      losses[losses.length - 1] += " (lost)";
    }
  }
  return { prescribed: amount, lost: amount - remaining, remaining, losses, nuclearSources };
}

function describeLossResult(result) {
  if (!result.lost) return "No troops were lost.";
  return `Troops lost by country: ${result.losses.join(", ")}.`;
}

function applySpecificCountryTroopLoss(countryName, amount) {
  const country = countryByName.get(countryName);
  if (!country || amount <= 0 || countryTroops(countryName) <= 0) {
    return { prescribed: amount, lost: 0, remaining: amount, losses: [] };
  }
  const available = countryTroops(countryName);
  const loss = Math.min(available, amount);
  game.troops[countryName] = available - loss;
  const losses = [`${loss} from ${countryName}`];
  if (countryTroops(countryName) <= 0) {
    removeCountryOwner(countryName);
    losses[0] += " (lost)";
  }
  return { prescribed: amount, lost: loss, remaining: amount - loss, losses };
}

function applyNuclearStrike({ sourceName, fromPlayerId, targetPlayerId, strikeableTargets = null, automatic = false, optionalPlayerId = null, depth = 0 }) {
  if (depth > 30 || !fromPlayerId || !targetPlayerId || fromPlayerId === targetPlayerId) return;
  const sourceCountry = countryByName.get(sourceName);
  const sourcePlayer = game.players.find((player) => player.id === fromPlayerId);
  const targetPlayer = game.players.find((player) => player.id === targetPlayerId);
  if (!sourceCountry || !sourcePlayer || !targetPlayer || targetPlayer.eliminated) return;
  if (automatic) {
    executeNuclearRetaliation({
      targetName: sourceName,
      actorId: targetPlayerId,
      defenderId: fromPlayerId,
      action: "is counter-retaliated against by"
    });
    return;
  }
  queueNuclearRetaliationDecision({
    targetName: sourceName,
    actorId: targetPlayerId,
    defenderId: fromPlayerId,
    action: "is counter-retaliated against by",
    strikeableTargets
  });
}

function applyNuclearRetaliation({ targetName, actorId, defenderId = null, excludeCountry = null, action = "targets" }) {
  const targetCountry = countryByName.get(targetName);
  if (!targetCountry || !isNuclearPower(targetName, defenderId || game.ownership[targetName])) return;
  const actor = game.players.find((player) => player.id === actorId);
  const defender = game.players.find((player) => player.id === defenderId);
  if (!actor) return;
  if (defenderId && defenderId !== actorId && defender) {
    queueNuclearRetaliationDecision({ targetName, actorId, defenderId, excludeCountry, action });
    return;
  }
  executeNuclearRetaliation({ targetName, actorId, defenderId, excludeCountry, action });
}

function queueNuclearRetaliationDecision({ targetName, actorId, defenderId, excludeCountry = null, action = "targets", strikeableTargets = null }) {
  game.pendingNuclearRetaliations ||= [];
  const duplicate = game.pendingNuclearRetaliations.some((pending) => (
    pending.targetName === targetName
    && pending.actorId === actorId
    && pending.defenderId === defenderId
    && pending.round === game.round
  ));
  if (duplicate) return;
  const actor = game.players.find((player) => player.id === actorId);
  const defender = game.players.find((player) => player.id === defenderId);
  const targetNames = strikeableTargets || strikeableNuclearTargets({ sourceName: targetName, targetPlayerId: actorId, retaliatorPlayerId: defenderId, excludeCountry }).map((country) => country.name);
  if (!targetNames.length) {
    addPrivateLog(`${defender?.name || "Defender"} could not retaliate from ${targetName} because there were no eligible targets.`, [defenderId, actorId]);
    return;
  }
  game.pendingNuclearRetaliations.push({
    id: `nuke-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    targetName,
    actorId,
    defenderId,
    excludeCountry,
    action,
    strikeableTargets: targetNames,
    remaining: Math.max(0, countryByName.get(targetName)?.magnitude || 0),
    losses: [],
    nuclearSources: [],
    round: game.round
  });
  addPrivateLog(`${defender?.name || "Defender"} can choose whether to retaliate from ${targetName} against ${actor?.name || "the attacker"}.`, [defenderId, actorId]);
}

function executeNuclearRetaliation({ targetName, actorId, defenderId = null, excludeCountry = null, action = "targets" }) {
  const targetCountry = countryByName.get(targetName);
  if (!targetCountry || !isNuclearPower(targetName, defenderId || game.ownership[targetName])) return;
  const actor = game.players.find((player) => player.id === actorId);
  if (!actor) return;
  const amount = Math.max(0, targetCountry.magnitude || 0);
  const result = applyOrderedTroopLoss(actorId, amount, excludeCountry, targetName, defenderId);
  addPrivateLog(`${actor.name} ${action} ${targetName}. Nuclear retaliation removed ${troopCount(result.lost)} from ${actor.name} out of a possible ${amount}. ${describeLossResult(result)}`, [actorId, defenderId]);

  if (!defenderId || defenderId === actorId) return;
  for (const nuclearCountry of result.nuclearSources) {
    applyNuclearStrike({
      sourceName: nuclearCountry.name,
      fromPlayerId: actorId,
      targetPlayerId: defenderId,
      strikeableTargets: nuclearCountry.strikeableTargets,
      automatic: false,
      optionalPlayerId: actorId
    });
  }
}

function pendingNuclearDecisionForSession() {
  const player = sessionPlayer();
  if (!player) return null;
  return (game.pendingNuclearRetaliations || []).find((pending) => pending.defenderId === player.id) || null;
}

function pendingNuclearDecision() {
  return (game.pendingNuclearRetaliations || [])[0] || null;
}

function currentNuclearRetaliationOptions(pending) {
  return (pending?.strikeableTargets || [])
    .map((name) => countryByName.get(name))
    .filter((country) => (
      country
      && game.ownership[country.name] === pending.actorId
      && country.name !== pending.excludeCountry
      && countryTroops(country.name) > 0
    ))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function nuclearRetaliationPanelHtml(pending) {
  if (!pending) return "";
  const defender = game.players.find((player) => player.id === pending.defenderId);
  const actor = game.players.find((player) => player.id === pending.actorId);
  const options = currentNuclearRetaliationOptions(pending);
  const remaining = Number(pending.remaining ?? countryByName.get(pending.targetName)?.magnitude ?? 0);
  return `
    <section class="nuclear-retaliation-panel" data-nuclear-retaliation-id="${pending.id}">
      <strong>Nuclear Retaliation</strong>
      <p>${defender?.name || "You"} may retaliate from ${pending.targetName} against ${actor?.name || "the attacker"}.</p>
      <p>${remaining} troop loss${remaining === 1 ? "" : "es"} remaining.</p>
      ${options.length ? `
        <label>Target country
          <select data-nuclear-target size="${Math.min(14, Math.max(4, options.length))}">
            ${options.map((country) => `<option value="${country.name}">${country.name} (${countryTroops(country.name)} troops)</option>`).join("")}
          </select>
        </label>
        <div class="nuclear-retaliation-actions">
          <button type="button" class="primary" data-nuclear-action="strike">Retaliate</button>
          <button type="button" class="primary" data-nuclear-action="decline">Do Not Retaliate</button>
        </div>
      ` : `
        <p>No legal retaliation targets remain.</p>
        <button type="button" class="primary" data-nuclear-action="decline">Continue</button>
      `}
    </section>
  `;
}

function completePendingNuclearDecision(pending, declined = false) {
  const sourceCountry = countryByName.get(pending.targetName);
  const defender = game.players.find((player) => player.id === pending.defenderId);
  const actor = game.players.find((player) => player.id === pending.actorId);
  const prescribed = Math.max(0, sourceCountry?.magnitude || 0);
  const remaining = Math.max(0, Number(pending.remaining || 0));
  const lost = prescribed - remaining;
  game.pendingNuclearRetaliations = (game.pendingNuclearRetaliations || []).filter((item) => item.id !== pending.id);
  promptedNuclearDecisionIds.delete(pending.id);
  if (declined && lost <= 0 && !currentNuclearRetaliationOptions(pending).length) {
    addPrivateLog(`${defender?.name || "Defender"} could not retaliate from ${pending.targetName} because there were no eligible targets.`, [pending.defenderId, pending.actorId]);
  } else if (declined && lost <= 0) {
    addPrivateLog(`${defender?.name || "Defender"} chose not to retaliate from ${pending.targetName}.`, [pending.defenderId, pending.actorId]);
  } else {
    const stopped = declined ? " Retaliation ended early." : "";
    addPrivateLog(`${defender?.name || "Defender"} retaliated from ${pending.targetName}. ${actor?.name || "The attacker"} lost ${troopCount(lost)} out of a possible ${prescribed}.${stopped} ${describeLossResult({ lost, losses: pending.losses || [] })}`, [pending.defenderId, pending.actorId]);
  }
  for (const nuclearCountry of pending.nuclearSources || []) {
    applyNuclearStrike({
      sourceName: nuclearCountry.name,
      fromPlayerId: pending.actorId,
      targetPlayerId: pending.defenderId,
      strikeableTargets: nuclearCountry.strikeableTargets,
      automatic: false,
      optionalPlayerId: pending.actorId
    });
  }
  checkEliminations();
  refreshRegionControlAnnouncements();
  saveGame();
  render();
}

function applyNuclearRetaliationChoice(id, targetName, playerId = sessionPlayerId) {
  const pending = (game.pendingNuclearRetaliations || []).find((item) => item.id === id);
  if (!pending) return;
  if (pending.defenderId !== playerId) return;
  const chosen = currentNuclearRetaliationOptions(pending).find((country) => country.name === targetName);
  if (!chosen) {
    alert("That retaliation target is no longer available.");
    render();
    return;
  }
  const counterSource = isNuclearPower(chosen.name, pending.actorId)
    ? nuclearCounterSourceSnapshot(chosen.name, pending.actorId, pending.defenderId)
    : null;
  const result = applySpecificCountryTroopLoss(chosen.name, Math.max(0, Number(pending.remaining || 0)));
  pending.remaining = Math.max(0, Number(pending.remaining || 0) - result.lost);
  pending.losses = [...(pending.losses || []), ...result.losses];
  if (counterSource && result.lost > 0) pending.nuclearSources = [...(pending.nuclearSources || []), counterSource];
  if (pending.remaining <= 0) {
    completePendingNuclearDecision(pending, false);
    return;
  }
  if (!currentNuclearRetaliationOptions(pending).length) {
    addPrivateLog(`${game.players.find((player) => player.id === pending.defenderId)?.name || "Defender"} could not retaliate from ${pending.targetName} because there were no eligible targets.`, [pending.defenderId, pending.actorId]);
    completePendingNuclearDecision(pending, false);
    return;
  }
  saveGame();
  render();
}

function declinePendingNuclearDecision(id, playerId = sessionPlayerId) {
  const pending = (game.pendingNuclearRetaliations || []).find((item) => item.id === id);
  if (!pending) return;
  if (pending.defenderId !== playerId) return;
  completePendingNuclearDecision(pending, true);
}

function resolveSharedStagingUnclaimedTroops() {
  for (const place of SHARED_STAGING_PLACES) {
    const config = sharedStagingConfig(place.name);
    const unclaimed = Number(game[config.unclaimedKey] || 0);
    if (unclaimed <= 0) continue;
    const candidates = activePlayers().map((player) => ({ player, troops: sharedStagingTroops(place.name, player.id) }));
    if (!candidates.length) continue;
    const most = Math.max(...candidates.map((item) => item.troops));
    const leaders = candidates.filter((item) => item.troops === most);
    if (leaders.length !== 1) continue;
    const leader = leaders[0].player;
    game[config.troopsKey][leader.id] = sharedStagingTroops(place.name, leader.id) + unclaimed;
    game[config.unclaimedKey] = 0;
    addPrivateLog(`${leader.name} gained ${troopCount(unclaimed)} left behind in ${place.name}.`, [leader.id]);
  }
}

function concludeGameIfWon() {
  if (game.phase === "gameover") return true;
  const remaining = activePlayers();
  if (game.computerPlayerIds?.length && pendingNuclearDecision()) return false;
  if (game.computerPlayerIds?.length && !remaining.length) {
    recordTurnSnapshot("Game over: draw");
    game.phase = "gameover";
    addLog("The game ends in a draw. No player has any countries left.");
    return true;
  }
  if (remaining.length === 1) {
    const result = victoryText(remaining[0]);
    recordTurnSnapshot(`Game over: ${result}`);
    game.phase = "gameover";
    game.winnerId = remaining[0].id;
    game.pendingTransfers = [];
    addLog(`${result} the game.`);
    return true;
  }
  if (isSoloGame() && !remaining.some(isSoloHuman)) {
    recordTurnSnapshot("Game over: You were eliminated");
    game.phase = "gameover";
    game.pendingTransfers = [];
    return true;
  }
  return false;
}

function visibleCountriesFor(playerId) {
  const owned = ownedCountries(playerId);
  if (playerHasGlobalVisibility(playerId)) {
    const visible = new Map();
    for (const country of countries) visible.set(country.name, game.ownership[country.name] === playerId ? "Owned" : "Global");
    for (const place of sharedStagingPlacesForPlayer(playerId)) visible.set(place.name, place.name);
    return [...visible.entries()]
      .map(([name, visibility]) => ({ country: placeByName(name), visibility }))
      .sort((a, b) => a.country.name.localeCompare(b.country.name));
  }
  const visible = new Map();
  for (const country of owned) {
    visible.set(country.name, "Owned");
    for (const link of connectedNeighbors(country, "all")) {
      if (!visible.has(link.name)) visible.set(link.name, "Border or network");
    }
  }
  for (const ownedCountry of owned) {
    for (const country of countries) {
      if (country.region === ownedCountry.region && !visible.has(country.name)) {
        visible.set(country.name, "Same region");
      }
    }
  }
  for (const place of sharedStagingPlacesForPlayer(playerId)) visible.set(place.name, place.name);
  return [...visible.entries()]
    .map(([name, visibility]) => ({ country: placeByName(name), visibility }))
    .sort((a, b) => a.country.name.localeCompare(b.country.name));
}

function playerHasGlobalVisibility(playerId) {
  const ownedNames = new Set(ownedCountries(playerId).map((country) => country.name));
  return [...GLOBAL_VISIBILITY_COUNTRIES].some((name) => ownedNames.has(name))
    || GLOBAL_VISIBILITY_COMBO.every((name) => ownedNames.has(name));
}

function setOptions(select, items, getLabel = (x) => x, getValue = (x) => x) {
  const previous = select.value;
  select.innerHTML = "";
  const options = items
    .map((item) => ({ item, label: String(getLabel(item)), value: String(getValue(item)) }))
    .sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true, sensitivity: "base" }));
  for (const { label, value } of options) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    select.appendChild(option);
  }
  if ([...select.options].some((option) => option.value === previous)) {
    select.value = previous;
  }
}

function playersWithRecruits() {
  return activePlayers()
    .filter((player) => player.reserve > 0);
}

function playerRecruitPlan(playerId) {
  return game?.recruitPlans?.[playerId] || null;
}

function playerHasSubmittedRecruitPlan(playerId) {
  const player = game?.players?.find((candidate) => candidate.id === playerId);
  if (!player || player.reserve <= 0) return true;
  return Boolean(playerRecruitPlan(playerId)?.submitted);
}

function playersAwaitingRecruitPlans() {
  return playersWithRecruits().filter((player) => !playerHasSubmittedRecruitPlan(player.id));
}

function currentPlanningPlayer() {
  const player = sessionPlayer();
  if (player && player.reserve > 0 && !player.eliminated && !playerHasSubmittedRecruitPlan(player.id)) return player;
  return null;
}

function allRecruitsPlaced() {
  return activePlayers().every((player) => player.reserve <= 0 || playerHasSubmittedRecruitPlan(player.id));
}

function renderSetupNames() {
  const countInput = $("playerCount");
  if (!countInput.checkValidity()) return;
  const count = countInput.valueAsNumber;
  const region = $("playerNames");
  const previousNames = Array.from(region.querySelectorAll(".player-name"), (input) => input.value);
  region.innerHTML = "";
  for (let i = 0; i < count; i += 1) {
    const label = document.createElement("label");
    label.textContent = `Player ${i + 1}`;
    const input = document.createElement("input");
    input.className = "player-name";
    input.value = previousNames[i] ?? `Player ${i + 1}`;
    label.appendChild(input);
    region.appendChild(label);
  }
  if ($("setupPlayerName") && !$("setupPlayerName").value.trim()) $("setupPlayerName").value = "Player 1";
}

function renderSummary() {
  const active = activePlayers();
  const self = sessionPlayer();
  const winningPlayer = winner();
  const pendingNuclear = pendingNuclearDecision();
  const pendingNuclearDefender = pendingNuclear ? game.players.find((candidate) => candidate.id === pendingNuclear.defenderId) : null;
  const recruitsLeft = game.phase === "planning" && self
    ? Math.max(0, self.reserve - recruitDraftTotal(loadRecruitDraft(self.id)))
    : 0;
  $("statusLine").classList.toggle("recruit-alert", Boolean(game && game.phase === "planning" && self?.reserve > 0 && !playerHasSubmittedRecruitPlan(self.id)));
  $("statusLine").textContent = game
    ? winningPlayer
      ? `Game over · ${victoryText(winningPlayer)}`
      : pendingNuclear && pendingNuclear.defenderId === self?.id
      ? `Nuclear retaliation decision pending for ${pendingNuclear.targetName}`
      : pendingNuclear
      ? `Waiting on nuclear retaliation from ${pendingNuclearDefender?.name || "another player"}`
      : game.phase === "planning" && self?.reserve > 0 && !playerHasSubmittedRecruitPlan(self.id)
      ? recruitsLeft > 0
        ? `Select one of your countries to place recruits. ${recruitsLeft} left.`
        : "Waiting for recruit placement to finish."
      : game.phase === "planning"
      ? `Recruit placement is underway · ${playersAwaitingRecruitPlans().length} player${playersAwaitingRecruitPlans().length === 1 ? "" : "s"} still placing`
      : ""
    : `${countries.length} countries loaded`;
  $("summaryGrid").innerHTML = active.map((p) => {
    const owned = ownedCountries(p.id);
    const stagingSummary = SHARED_STAGING_PLACES
      .map((place) => `${sharedStagingTroops(place.name, p.id)} in ${place.name}`)
      .join(" · ");
    const stagingTroops = SHARED_STAGING_PLACES.reduce((sum, place) => sum + sharedStagingTroops(place.name, p.id), 0);
    const troopCount = owned.reduce((sum, country) => sum + countryTroops(country.name), 0) + stagingTroops;
    const nuclearPenalty = Number(p.nuclearRecruitPenaltyRemaining || 0);
    const penaltyText = nuclearPenalty > 0 ? ` · ${nuclearPenalty} nuclear start penalty left` : "";
    return `<div class="summary-card"><strong>${p.name}</strong><span>${owned.length} countries · ${troopCount} troops · ${stagingSummary} · ${p.reserve} unplaced recruits · ${p.carry.toFixed(2)} carry${penaltyText}</span></div>`;
  }).join("");
}

function boardPlaces() {
  return [...countries, ...SHARED_STAGING_PLACES];
}

function renderBoard() {
  const query = $("boardSearch").value.trim().toLowerCase();
  const filters = {
    country: $("filterCountry").value.trim().toLowerCase(),
    region: $("filterRegion").value.trim().toLowerCase(),
    network: $("filterNetwork").value.trim().toLowerCase(),
    magnitude: $("filterMagnitude").value.trim().toLowerCase(),
    owner: $("filterOwner").value.trim().toLowerCase(),
    troops: $("filterTroops").value.trim().toLowerCase()
  };
  $("boardRows").innerHTML = boardPlaces()
    .filter((country) => !query || country.name.toLowerCase().includes(query) || country.region.toLowerCase().includes(query))
    .filter((country) => {
      const row = {
        country: country.name.toLowerCase(),
        region: country.region.toLowerCase(),
        network: (country.network || "").toLowerCase(),
        magnitude: String(country.magnitude),
        owner: isSharedStaging(country.name) ? "shared" : playerName(game.ownership[country.name]).toLowerCase(),
        troops: isSharedStaging(country.name) ? String(totalSharedStagingTroops(country.name)) : String(countryTroops(country.name) || "")
      };
      return Object.entries(filters).every(([key, value]) => !value || row[key].includes(value));
    })
    .map((country) => `<tr>
      <td>${country.name}</td>
      <td>${country.region}</td>
      <td>${country.network || ""}</td>
      <td>${country.magnitude}</td>
      <td>${isSharedStaging(country.name) ? "Shared staging" : playerName(game.ownership[country.name])}</td>
      <td>${isSharedStaging(country.name) ? totalSharedStagingTroops(country.name) : countryTroops(country.name) || ""}</td>
    </tr>`).join("");
}

function renderPlanning() {
  const planningPlayer = currentPlanningPlayer();
  const self = sessionPlayer();
  setOptions($("placePlayer"), planningPlayer ? [planningPlayer] : [], (p) => `${p.name} (${p.reserve} recruits)`, (p) => p.id);
  $("placeForm").classList.toggle("hidden", !(self?.reserve > 0 || planningPlayer));
  renderRecruitDraftStatus(planningPlayer);
  updatePlaceCountries();
  renderPlanningVisible();
}

function renderRecruitDraftStatus(player) {
  const status = $("planningSubmitStatus");
  const list = $("planningDraftList");
  const submitButton = $("submitRecruitPlanButton");
  if (!status || !list || !submitButton) return;
  if (!player) {
    const self = sessionPlayer();
    status.textContent = self && playerHasSubmittedRecruitPlan(self.id)
      ? "Your recruit plan has been submitted. Recruits will appear on the board once every active player has submitted."
      : "No recruits to place right now.";
    list.textContent = "";
    submitButton.disabled = true;
    return;
  }
  const draft = loadRecruitDraft(player.id);
  const total = recruitDraftTotal(draft);
  const remaining = Math.max(0, player.reserve - total);
  const entries = Object.entries(draft).filter(([, amount]) => Number(amount) > 0).sort(([a], [b]) => a.localeCompare(b));
  status.textContent = remaining > 0
    ? `${remaining} recruit${remaining === 1 ? "" : "s"} still need${remaining === 1 ? "s" : ""} to be placed.`
    : "All recruits placed. Submitting now...";
  list.textContent = entries.length
    ? `Placed this round: ${entries.map(([country, amount]) => `${amount} to ${country}`).join("; ")}`
    : "Click one of your countries on the map or use the form above.";
  submitButton.classList.add("hidden");
  submitButton.disabled = player.reserve <= 0 || remaining !== 0;
}

function validRecruitDestinations(playerId) {
  const owned = ownedCountries(playerId);
  const destinations = new Set(owned.map((country) => country.name));
  for (const place of sharedStagingPlacesForPlayer(playerId)) destinations.add(place.name);
  return destinations;
}

function validateRecruitDraft(playerId, draft) {
  const player = game.players.find((candidate) => candidate.id === playerId);
  if (!player || player.eliminated || game.phase !== "planning") return { ok: false, message: "Recruit placement is not open." };
  if (player.reserve <= 0) return { ok: false, message: "You do not have recruits to place." };
  const destinations = validRecruitDestinations(playerId);
  const clean = {};
  let total = 0;
  for (const [country, rawAmount] of Object.entries(draft || {})) {
    const amount = Number(rawAmount || 0);
    if (!Number.isInteger(amount) || amount < 0) return { ok: false, message: "Recruit amounts must be whole numbers." };
    if (amount === 0) continue;
    if (!destinations.has(country)) return { ok: false, message: `${country} is no longer available for recruit placement.` };
    clean[country] = (clean[country] || 0) + amount;
    total += amount;
  }
  if (total !== player.reserve) return { ok: false, message: `Your plan must assign exactly ${player.reserve} recruits.` };
  return { ok: true, placements: clean };
}

function placementsEqual(a = {}, b = {}) {
  const left = Object.entries(a).filter(([, amount]) => Number(amount) > 0).sort(([x], [y]) => x.localeCompare(y));
  const right = Object.entries(b).filter(([, amount]) => Number(amount) > 0).sort(([x], [y]) => x.localeCompare(y));
  return JSON.stringify(left) === JSON.stringify(right);
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function applyRecruitPlanToBoard(playerId, placements) {
  const player = game.players.find((candidate) => candidate.id === playerId);
  if (!player || player.reserve <= 0) return false;
  game.recruitPlans ||= {};
  const existingPlan = game.recruitPlans[playerId];
  if (existingPlan?.applied) return false;
  let placed = 0;
  for (const [country, rawAmount] of Object.entries(placements || {})) {
    const amount = Math.max(0, Number(rawAmount || 0));
    if (amount <= 0) continue;
    if (isSharedStaging(country)) {
      const config = sharedStagingConfig(country);
      game[config.troopsKey][player.id] = sharedStagingTroops(country, player.id) + amount;
      placed += amount;
    } else if (game.ownership[country] === player.id) {
      game.troops[country] = countryTroops(country) + amount;
      placed += amount;
    }
  }
  player.reserve = Math.max(0, player.reserve - placed);
  game.recruitPlans[player.id] = {
    submitted: true,
    applied: true,
    placements,
    round: game.round,
    submittedAt: existingPlan?.submittedAt || new Date().toISOString()
  };
  addPrivateLog(`${player.name} placed recruits (${Object.entries(placements || {}).filter(([, amount]) => Number(amount) > 0).sort(([a], [b]) => a.localeCompare(b)).map(([country, amount]) => `${amount} to ${country}`).join(", ")}).`, [player.id]);
  return true;
}

async function preserveOnlineRecruitPlan(playerId, placements, attempts = 4) {
  if (!onlineClient || !onlineGameId) return;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    await wait(attempt === 0 ? 350 : 900);
    const loaded = await loadLatestOnlineStateForMerge();
    if (!loaded || game.phase !== "planning") return;
    const plan = playerRecruitPlan(playerId);
    if (plan?.applied && placementsEqual(plan.placements, placements)) {
      if (allRecruitsPlaced()) {
        resolvePlanning();
        await saveOnlineGame({ quiet: true });
      }
      return;
    }
    applyRecruitPlanToBoard(playerId, placements);
    if (allRecruitsPlaced()) {
      resolvePlanning();
    } else {
      saveGame();
    }
    await saveOnlineGame({ quiet: true });
  }
}

async function submitRecruitPlan() {
  const player = currentPlanningPlayer();
  if (!player) {
    alert("You do not have a recruit plan to submit right now.");
    return;
  }
  const localDraft = loadRecruitDraft(player.id);
  if (onlineClient && onlineGameId) {
    setOnlineStatus("Checking the latest online game before submitting recruits...");
    await loadLatestOnlineStateForMerge();
  }
  const latestPlayer = currentPlanningPlayer();
  if (!latestPlayer || latestPlayer.id !== player.id) {
    alert("Recruit placement changed while you were submitting. Please review the latest game state.");
    render();
    return;
  }
  const validation = validateRecruitDraft(player.id, localDraft);
  if (!validation.ok) {
    alert(validation.message);
    render();
    return;
  }
  if (isSoloGame()) {
    game.recruitPlans[player.id] = { submitted: true, placements: validation.placements, round: game.round };
  } else {
    applyRecruitPlanToBoard(player.id, validation.placements);
  }
  clearRecruitDraft(player.id);
  addPrivateLog(`${player.name} finished choosing where to place recruits.`, [player.id]);
  if (allRecruitsPlaced()) {
    resolvePlanning();
    if (onlineClient && onlineGameId) await saveOnlineGame({ quiet: true });
    return;
  }
  saveGame();
  if (onlineClient && onlineGameId) {
    await saveOnlineGame({ quiet: true });
    await preserveOnlineRecruitPlan(player.id, validation.placements);
  }
  render();
}

function updatePlaceCountries() {
  const playerId = $("placePlayer").value;
  if (!playerId) {
    setOptions($("placeCountry"), []);
    $("placeAmount").disabled = true;
    return;
  }
  const owned = ownedCountries(playerId);
  const destinations = [...owned, ...sharedStagingPlacesForPlayer(playerId)];
  setOptions(
    $("placeCountry"),
    destinations,
    (country) => `${country.name} (${isSharedStaging(country.name) ? sharedStagingTroops(country.name, playerId) : countryTroops(country.name)})`,
    (country) => country.name
  );
  const player = game.players.find((candidate) => candidate.id === playerId);
  const draft = loadRecruitDraft(playerId);
  const remaining = Math.max(0, (player?.reserve || 0) - recruitDraftTotal(draft));
  const max = remaining;
  $("placeAmount").max = max;
  $("placeAmount").disabled = max < 1;
  $("placeAmount").value = Math.min(Math.max(1, Number($("placeAmount").value || 1)), Math.max(1, max));
}

function transferDestinationsFor(playerId, from) {
  if (!from) return [];
  return [...ownedCountries(playerId), ...SHARED_STAGING_PLACES]
    .filter(({ name }) => name !== from && hasOwnedTransferPath(playerId, from, name))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function updateTransferCountries() {
  const player = visibleSessionPlayer();
  const playerId = player?.id;
  if (!playerId) {
    setOptions($("transferFrom"), []);
    setOptions($("transferTo"), []);
    $("transferAmount").disabled = true;
    return;
  }
  const allOwned = ownedCountries(playerId);
  const origins = allOwned.filter((country) => movableTroops(country.name) > 0);
  for (const place of SHARED_STAGING_PLACES) {
    if (sharedStagingTroops(place.name, playerId) > 0) origins.push(place);
  }
  setOptions($("transferFrom"), origins, (country) => `${country.name} (${isSharedStaging(country.name) ? sharedStagingTroops(country.name, playerId) : movableTroops(country.name)} movable)`, (country) => country.name);
  const from = $("transferFrom").value;
  const destinations = transferDestinationsFor(playerId, from);
  setOptions($("transferTo"), destinations, (country) => country.name, (country) => country.name);
  const to = $("transferTo").value;
  const max = from ? (isSharedStaging(from) ? sharedStagingTroops(from, playerId) : movableTroops(from)) : 0;
  $("transferAmount").max = max;
  const transferKey = `${from || ""}|${to || ""}|${max}`;
  if ($("transferAmount").dataset.transferKey !== transferKey || $("transferAmount").dataset.userEdited !== "true") {
    $("transferAmount").value = Math.max(1, max);
    $("transferAmount").dataset.userEdited = "false";
  } else {
    $("transferAmount").value = Math.min(Math.max(1, Number($("transferAmount").value || 1)), Math.max(1, max));
  }
  $("transferAmount").dataset.transferKey = transferKey;
  $("transferAmount").disabled = max < 1 || destinations.length === 0;
}

function renderTransferQueue() {
  $("transferQueue").innerHTML = `<p class="note">Transfers apply immediately when submitted.</p>`;
}

function renderMapTurnFlowButton() {
  const button = $("mapTurnFlowButton");
  if (!button) return;
  const show = game?.phase === "turn" && !pendingNuclearDecision() && playerSessionCanAct() && !winner();
  button.classList.toggle("hidden", !show);
  if (!show) return;
  button.textContent = game.turnStage === "transfer" ? "End Turn" : "Done Attacking This Turn";
}

function regionProgressFor(playerId) {
  const owned = ownedCountries(playerId);
  const regions = [...new Set(owned.map((country) => country.region).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b));
  return regions.map((region) => {
    const members = countries.filter((country) => country.region === region);
    const ownedCount = members.filter((country) => game.ownership[country.name] === playerId).length;
    return {
      region,
      ownedCount,
      remainingCount: members.length - ownedCount,
      totalCount: members.length,
      bonus: REGION_BONUSES[region] || 0
    };
  });
}

function renderRegionProgress(player, elementId) {
  const element = $(elementId);
  if (!element) return;
  if (!player) {
    element.innerHTML = "";
    return;
  }
  const rows = regionProgressFor(player.id);
  if (!rows.length) {
    element.innerHTML = `<h3>Region Progress</h3><p class="note">This player does not own any countries in a region yet.</p>`;
    return;
  }
  element.innerHTML = `
    <h3>Region Progress</h3>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Region</th>
            <th>Owned</th>
            <th>Remaining</th>
            <th>Bonus</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map((row) => `
            <tr>
              <td>${row.region}</td>
              <td>${row.ownedCount} / ${row.totalCount}</td>
              <td>${row.remainingCount}</td>
              <td>${row.bonus}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderOwnedCountryList(player) {
  const owned = player ? ownedCountries(player.id) : [];
  const rows = owned.map(({ name }) => {
    const row = document.createElement("tr");
    row.insertCell().textContent = name;
    row.insertCell().textContent = countryTroops(name);
    return row;
  });
  if (!rows.length) {
    const row = document.createElement("tr");
    const cell = row.insertCell();
    cell.colSpan = 2;
    cell.textContent = "No countries owned.";
    rows.push(row);
  }
  $("ownedCountryRows").replaceChildren(...rows);
}

function renderMapHeadlineFor(player, elementId) {
  const element = $(elementId);
  if (!element) return;
  let message = latestVisibleLogMessageFor(player?.id);
  const active = game.phase === "turn" ? currentPlayer() : null;
  if (active && player && !pendingNuclearDecision()) {
    if (active.id !== player.id) {
      message = `Waiting for ${active.name}`;
    } else if (game.turnStage === "transfer") {
      message = "You can now transfer troops. Select one of your countries, or choose End Turn when done.";
    } else if (message === "Round 1 begins.") {
      message = "Select one of your countries to claim nearby land or attack. Open Manual for the rules.";
    }
  }
  element.classList.toggle("hidden", !message);
  element.textContent = message;
}

function renderTurn() {
  const player = currentPlayer();
  const playersStillPlacing = playersWithRecruits();
  const winningPlayer = winner();
  const transferStage = game.turnStage === "transfer";
  const pendingNuclear = pendingNuclearDecision();
  const pendingNuclearDefender = pendingNuclear ? game.players.find((candidate) => candidate.id === pendingNuclear.defenderId) : null;
  const canAct = playerSessionCanAct();
  const viewingPlayer = visibleSessionPlayer();
  $("turnTitle").textContent = winningPlayer
    ? victoryText(winningPlayer)
    : pendingNuclear && pendingNuclear.defenderId === sessionPlayerId
    ? (isSoloHuman(pendingNuclearDefender) ? "Your Nuclear Retaliation" : `${pendingNuclearDefender?.name || "Player"}'s Nuclear Retaliation`)
    : pendingNuclear
    ? "Waiting on Nuclear Retaliation"
    : game.phase === "planning" || (isPlayerSession() && !canAct)
    ? (isSoloHuman(viewingPlayer) ? "Your Map" : `${viewingPlayer?.name || "Player"}'s Map`)
    : player
    ? (isSoloHuman(player) ? "Your Turn" : `${player.name}'s Turn`)
    : "Game Over";
  const roundEndNote = `After this turn, there is a 1 in ${activePlayers().length} chance of a new round.`;
  $("turnNote").textContent = winningPlayer
    ? "Only one player remains. The game is complete."
    : pendingNuclear && pendingNuclear.defenderId === sessionPlayerId
    ? `Choose whether to retaliate from ${pendingNuclear.targetName}. You can pick targets one at a time or decline.`
    : pendingNuclear
    ? `${pendingNuclearDefender?.name || "Another player"} needs to resolve nuclear retaliation before the turn can continue. Your map remains usable.`
    : game.phase === "planning"
    ? `${playersStillPlacing.length} player${playersStillPlacing.length === 1 ? "" : "s"} still placing recruits. Your map remains visible here.`
    : isPlayerSession() && !canAct
    ? `It is currently ${player?.name || "another player"}'s turn. Your map remains visible here.`
    : player
    ? transferStage
      ? `Click one of your countries on the map to move troops. ${roundEndNote}`
      : `Attack or claim until finished, then open end-of-turn transfers. ${roundEndNote}`
    : "Only one player remains.";
  $("attackSection").classList.toggle("hidden", Boolean(winningPlayer) || Boolean(pendingNuclear) || transferStage || !canAct);
  $("transferSection").classList.toggle("hidden", Boolean(winningPlayer) || Boolean(pendingNuclear) || !transferStage || !canAct);
  $("finishAttackButton").disabled = Boolean(winningPlayer) || Boolean(pendingNuclear) || transferStage || !canAct;
  $("endTurnButton").disabled = Boolean(winningPlayer) || Boolean(pendingNuclear) || !canAct;
  const owned = player ? ownedCountries(player.id).filter((country) => countryTroops(country.name) > 1) : [];
  setOptions($("claimFrom"), owned, (country) => `${country.name} (${countryTroops(country.name)})`, (country) => country.name);
  setOptions($("attackFrom"), owned, (country) => `${country.name} (${countryTroops(country.name)})`, (country) => country.name);
  updateClaimTargets();
  updateAttackTargets();
  updateTransferCountries();
  renderTransferQueue();
  renderMapTurnFlowButton();
}

function updateClaimTargets() {
  const from = $("claimFrom").value;
  const options = from ? claimOptionsFor(from) : [];
  setOptions($("claimTo"), options, (name) => {
    const country = countryByName.get(name);
    return `${name} (magnitude ${country?.magnitude ?? "?"})`;
  });
  const target = countryByName.get($("claimTo").value);
  const max = from ? Math.max(0, countryTroops(from) - 1) : 0;
  $("claimAmount").min = target ? Math.max(1, target.magnitude) : 1;
  $("claimAmount").max = max || 1;
  $("claimAmount").value = target ? Math.max(1, max) : 1;
}

function updateAttackTargets() {
  const from = $("attackFrom").value;
  const options = from ? viableAttackOptionsFor(from) : [];
  const select = $("attackTo");
  setOptions(select, options, (o) => `${o.target} (${o.type}, max ${o.maxDice})`, (o) => o.target);
  selectPreferredAttackTarget(select, from);
  updateAttackDice();
}

function updateAttackDice() {
  const from = $("attackFrom").value;
  const target = $("attackTo").value;
  const option = viableAttackOptionsFor(from).find((item) => item.target === target);
  const max = option ? attackKeptDiceMaxFor(from, option.maxDice) : 0;
  setOptions($("attackDice"), Array.from({ length: Math.max(0, max) }, (_, i) => i + 1), String, String);
  if (max > 0) $("attackDice").value = String(max);
  $("conquestMove").min = 1;
  $("conquestMove").max = from ? Math.max(1, countryTroops(from) - 1) : 1;
  $("conquestMove").value = from ? Math.max(1, countryTroops(from) - 1) : 1;
}

function applyMapView() {
  const aspect = $("gameView").clientWidth / $("gameView").clientHeight;
  if (!Number.isFinite(aspect) || aspect <= 0) return;
  const width = Math.max(500, 500 * aspect);
  const height = Math.max(500, 500 / aspect);
  const viewBox = `${500 - width / 2} ${250 - height / 2} ${width} ${height}`;
  $("playerMap").setAttribute("viewBox", viewBox);
  $("planningPlayerMap").setAttribute("viewBox", viewBox);
  $("timelineMap").setAttribute("viewBox", viewBox);
}

function appendOceanLayer(svg, view) {
  const id = `${svg.id}-ocean`;
  const textureX = ((((view.lon * -4.2) % 104) + 104) % 104).toFixed(2);
  const textureY = ((((view.lat * 3.1) % 90) + 90) % 90).toFixed(2);
  const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
  defs.innerHTML = `
    <radialGradient id="${id}-gradient" cx="42%" cy="37%" r="82%">
      <stop offset="0%" stop-color="#176d86"></stop>
      <stop offset="30%" stop-color="#0d5575"></stop>
      <stop offset="68%" stop-color="#0b496c"></stop>
      <stop offset="100%" stop-color="#052640"></stop>
    </radialGradient>
    <filter id="${id}-texture" x="-8%" y="-8%" width="116%" height="116%">
      <feTurbulence type="fractalNoise" baseFrequency="0.009 0.015" numOctaves="3" seed="26" result="noise">
        <animate attributeName="baseFrequency" dur="28s" values="0.009 0.015;0.012 0.012;0.009 0.015" repeatCount="indefinite"></animate>
      </feTurbulence>
      <feColorMatrix in="noise" type="matrix" values="
        0 0 0 0 0.12
        0 0 0 0 0.48
        0 0 0 0 0.60
        0 0 0 .24 0" result="paintNoise"></feColorMatrix>
      <feBlend in="SourceGraphic" in2="paintNoise" mode="soft-light"></feBlend>
    </filter>
    <pattern id="${id}-grain" x="${textureX}" y="${textureY}" width="126" height="108" patternUnits="userSpaceOnUse" patternTransform="rotate(-11)">
      <rect width="126" height="108" fill="rgba(4, 38, 64, 0.14)"></rect>
      <path d="M-20 24 C 10 2, 38 48, 68 25 S 108 4, 146 28" class="ocean-current"></path>
      <path d="M-16 70 C 14 48, 45 95, 76 70 S 112 47, 146 74" class="ocean-current muted"></path>
      <path d="M5 44 C 20 35, 34 54, 50 43 S 78 33, 96 44" class="ocean-current fine"></path>
      <path d="M62 10 C 80 0, 95 20, 114 9" class="ocean-foam"></path>
      <path d="M22 92 C 39 80, 58 103, 77 91" class="ocean-foam muted"></path>
      <circle cx="21" cy="19" r="1.1" class="ocean-mottle"></circle>
      <circle cx="105" cy="52" r="1.4" class="ocean-mottle muted"></circle>
      <circle cx="58" cy="78" r="0.9" class="ocean-mottle"></circle>
    </pattern>
    <clipPath id="${id}-clip">
      <circle cx="500" cy="250" r="${view.scale}"></circle>
    </clipPath>
  `;
  svg.appendChild(defs);

  const ocean = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  ocean.setAttribute("cx", "500");
  ocean.setAttribute("cy", "250");
  ocean.setAttribute("r", view.scale);
  ocean.setAttribute("class", "globe-ocean");
  ocean.setAttribute("fill", `url(#${id}-gradient)`);
  ocean.setAttribute("filter", `url(#${id}-texture)`);
  svg.appendChild(ocean);

  const grain = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  grain.setAttribute("cx", "500");
  grain.setAttribute("cy", "250");
  grain.setAttribute("r", view.scale);
  grain.setAttribute("class", "ocean-grain");
  grain.setAttribute("fill", `url(#${id}-grain)`);
  svg.appendChild(grain);
}

function resetMapView(renderNow = true, player = visibleSessionPlayer()) {
  mapView = { x: 0, y: 0, width: 1000, height: 500 };
  const strongest = player
    ? ownedCountries(player.id)
        .slice()
        .sort((a, b) => {
          const troopDifference = countryTroops(b.name) - countryTroops(a.name);
          if (troopDifference) return troopDifference;
          return (game.ownershipSince[a.name] || Infinity) - (game.ownershipSince[b.name] || Infinity);
        })[0]
    : null;
  const center = strongest ? centerForRiskCountry(strongest.name) : null;
  globeView = center
    ? { lon: center.lon, lat: Math.max(-80, Math.min(80, center.lat)), scale: 700 }
    : { lon: 0, lat: 18, scale: 225 };
  applyMapView();
  if (renderNow && game) renderVisible();
}

function resetModeratorMapView() {
  selectedModeratorMapCountry = null;
  moderatorGlobeView = { lon: 0, lat: 18, scale: 245 };
  applyMapView();
  if (game) renderModeratorMap();
}

function clampMapView() {
  mapView.width = Math.min(1000, Math.max(80, mapView.width));
  mapView.height = Math.min(500, Math.max(40, mapView.height));
  mapView.x = Math.min(1000 - mapView.width, Math.max(0, mapView.x));
  mapView.y = Math.min(500 - mapView.height, Math.max(0, mapView.y));
}

function mapPointFromEvent(event) {
  const svg = $("playerMap");
  const rect = svg.getBoundingClientRect();
  return {
    x: mapView.x + ((event.clientX - rect.left) / rect.width) * mapView.width,
    y: mapView.y + ((event.clientY - rect.top) / rect.height) * mapView.height
  };
}

function degreesToRadians(value) {
  return (value * Math.PI) / 180;
}

function projectPointForView([lon, lat], view) {
  const lambda = degreesToRadians(lon - view.lon);
  const phi = degreesToRadians(lat);
  const phi0 = degreesToRadians(view.lat);
  const cosPhi = Math.cos(phi);
  const visibility = Math.sin(phi0) * Math.sin(phi) + Math.cos(phi0) * cosPhi * Math.cos(lambda);
  if (visibility <= 0) return null;
  const east = cosPhi * Math.sin(lambda);
  const north = Math.cos(phi0) * Math.sin(phi) - Math.sin(phi0) * cosPhi * Math.cos(lambda);
  const roll = view.roll || 0;
  const cosRoll = Math.cos(roll);
  const sinRoll = Math.sin(roll);
  return {
    x: 500 + view.scale * (east * cosRoll + north * sinRoll),
    y: 250 - view.scale * (north * cosRoll - east * sinRoll),
    visibility
  };
}

function normalizeLongitude(lon) {
  return (((lon + 180) % 360) + 360) % 360 - 180;
}

function mapCursorPoint(event, svg) {
  return new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
}

function globeSurfacePoint(point, scale) {
  const x = (point.x - 500) / scale;
  const y = (250 - point.y) / scale;
  const radius = Math.hypot(x, y);
  if (radius >= 1) return [x / radius, y / radius, 0];
  return [x, y, Math.sqrt(1 - radius * radius)];
}

function crossProduct([ax, ay, az], [bx, by, bz]) {
  return [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
}

function dotProduct(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function rotateGlobeSurface(view, from, to) {
  const axis = crossProduct(to, from);
  const cosine = dotProduct(from, to);
  if (cosine < -1 + 1e-9) return view;

  const lon = degreesToRadians(view.lon);
  const lat = degreesToRadians(view.lat);
  const roll = view.roll || 0;
  const east = [-Math.sin(lon), Math.cos(lon), 0];
  const north = [-Math.sin(lat) * Math.cos(lon), -Math.sin(lat) * Math.sin(lon), Math.cos(lat)];
  const center = crossProduct(east, north);
  const right = east.map((value, i) => value * Math.cos(roll) + north[i] * Math.sin(roll));
  const up = crossProduct(center, right);

  // Rotate the camera basis by the inverse of the surface point's screen rotation.
  const rotateBasis = (direction) => {
    const first = crossProduct(axis, direction);
    const second = crossProduct(axis, first);
    const [x, y, z] = direction.map((value, i) => value + first[i] + second[i] / (1 + cosine));
    return right.map((value, i) => x * value + y * up[i] + z * center[i]);
  };
  const newCenter = rotateBasis([0, 0, 1]);
  const newRight = rotateBasis([1, 0, 0]);
  const newLon = Math.atan2(newCenter[1], newCenter[0]);
  const newLat = Math.atan2(newCenter[2], Math.hypot(newCenter[0], newCenter[1]));
  const newEast = [-Math.sin(newLon), Math.cos(newLon), 0];
  return {
    ...view,
    lon: newLon * 180 / Math.PI,
    lat: newLat * 180 / Math.PI,
    roll: Math.atan2(dotProduct(newRight, crossProduct(newCenter, newEast)), dotProduct(newRight, newEast))
  };
}

function unprojectPointForView(point, view) {
  const x = (point.x - 500) / view.scale;
  const y = (250 - point.y) / view.scale;
  const rho = Math.hypot(x, y);
  if (rho > 1) return null;
  if (rho < 1e-9) return { lon: view.lon, lat: view.lat };

  const c = Math.asin(Math.min(1, rho));
  const phi0 = degreesToRadians(view.lat);
  const lat = Math.asin(Math.cos(c) * Math.sin(phi0) + (y * Math.sin(c) * Math.cos(phi0)) / rho);
  const lon = degreesToRadians(view.lon) + Math.atan2(
    x * Math.sin(c),
    rho * Math.cos(phi0) * Math.cos(c) - y * Math.sin(phi0) * Math.sin(c)
  );
  return { lon: normalizeLongitude((lon * 180) / Math.PI), lat: (lat * 180) / Math.PI };
}

function nudgeViewToCursor(view, geoPoint, cursorPoint) {
  if (!geoPoint) return;
  for (let index = 0; index < 5; index += 1) {
    const projected = projectPointForView([geoPoint.lon, geoPoint.lat], view);
    if (!projected) return;
    const dx = projected.x - cursorPoint.x;
    const dy = projected.y - cursorPoint.y;
    if (Math.hypot(dx, dy) < 0.5) return;
    view.lon = normalizeLongitude(view.lon + (dx / view.scale) * 58);
    view.lat = Math.max(-80, Math.min(80, view.lat - (dy / view.scale) * 58));
  }
}

function projectPoint(point) {
  return projectPointForView(point, globeView);
}

function pathForFeatureWithView(feature, view) {
  const segments = [];
  for (const ring of feature.parts) {
    let segment = [];
    for (const point of ring) {
      const projected = projectPointForView(point, view);
      if (!projected) {
        if (segment.length > 1) segments.push(segment);
        segment = [];
        continue;
      }
      segment.push(projected);
    }
    if (segment.length > 1) segments.push(segment);
  }
  return segments.map((segment) => segment.map((point, index) => {
    return `${index === 0 ? "M" : "L"}${point.x.toFixed(2)} ${point.y.toFixed(2)}`;
  }).join(" ")).join(" ");
}

function pathForFeature(feature) {
  return pathForFeatureWithView(feature, globeView);
}

function ringArea(ring) {
  let area = 0;
  for (let i = 0; i < ring.length; i += 1) {
    const [x1, y1] = ring[i];
    const [x2, y2] = ring[(i + 1) % ring.length];
    area += x1 * y2 - x2 * y1;
  }
  return Math.abs(area) / 2;
}

function pointInRing(point, ring) {
  const [x, y] = point;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const intersects = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi || 1e-9) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

function ringCenter(ring) {
  const total = ring.reduce((sum, point) => ({ lon: sum.lon + point[0], lat: sum.lat + point[1] }), { lon: 0, lat: 0 });
  return [total.lon / ring.length, total.lat / ring.length];
}

function labelCandidatePointsForFeature(feature, view = globeView) {
  const candidates = [];
  const override = MAP_LABEL_POINTS[feature.riskName] || MAP_LABEL_POINTS[feature.name];
  if (override) {
    const projected = projectPointForView(override, view);
    const minimumVisibility = feature.riskName === "France" || feature.name === "France" ? 0.65 : 0.25;
    if (projected && projected.visibility > minimumVisibility) candidates.push({ ...projected, priority: 0 });
    return candidates.filter((point) => point.visibility > 0.25);
  }

  const rings = feature.parts
    .filter((ring) => ring.length > 2)
    .map((ring) => ({ ring, area: ringArea(ring) }))
    .sort((a, b) => b.area - a.area);

  for (const { ring } of rings.slice(0, 4)) {
    const lons = ring.map((point) => point[0]);
    const lats = ring.map((point) => point[1]);
    const minLon = Math.min(...lons);
    const maxLon = Math.max(...lons);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const center = ringCenter(ring);
    const centerProjected = pointInRing(center, ring) ? projectPointForView(center, view) : null;
    if (centerProjected) candidates.push({ ...centerProjected, priority: 1 });

    for (const xStep of [0.5, 0.35, 0.65, 0.2, 0.8]) {
      for (const yStep of [0.5, 0.35, 0.65, 0.2, 0.8]) {
        const point = [minLon + (maxLon - minLon) * xStep, minLat + (maxLat - minLat) * yStep];
        if (!pointInRing(point, ring)) continue;
        const projected = projectPointForView(point, view);
        if (projected) candidates.push({ ...projected, priority: 2 });
      }
    }
  }

  return candidates.filter((point) => point.visibility > 0.25);
}

function labelPointForFeature(feature, view = globeView) {
  return labelCandidatePointsForFeature(feature, view)[0] || null;
}

function centerForRiskCountry(countryName) {
  const features = mapFeaturesByRiskName.get(countryName) || [];
  if (!features.length) return null;
  const bounds = features.reduce((acc, feature) => {
    acc.minLon = Math.min(acc.minLon, feature.bbox[0]);
    acc.minLat = Math.min(acc.minLat, feature.bbox[1]);
    acc.maxLon = Math.max(acc.maxLon, feature.bbox[2]);
    acc.maxLat = Math.max(acc.maxLat, feature.bbox[3]);
    return acc;
  }, { minLon: Infinity, minLat: Infinity, maxLon: -Infinity, maxLat: -Infinity });
  let lon = (bounds.minLon + bounds.maxLon) / 2;
  if (bounds.maxLon - bounds.minLon > 180) {
    const shiftedMin = bounds.minLon < 0 ? bounds.minLon + 360 : bounds.minLon;
    const shiftedMax = bounds.maxLon < 0 ? bounds.maxLon + 360 : bounds.maxLon;
    lon = ((shiftedMin + shiftedMax) / 2 + 540) % 360 - 180;
  }
  return { lon, lat: (bounds.minLat + bounds.maxLat) / 2 };
}

function visibilityClass(visibility, country, playerId) {
  if (visibility === "Same region") return "map-region";
  if (visibility === "Owned") return "map-owned";
  const owner = game.ownership[country.name];
  if (!owner) return "map-unowned";
  return owner === playerId ? "map-owned" : "map-known";
}

function visibleLabelLines(country, visibility, playerId) {
  if (isSharedStaging(country.name)) return [country.name, `${sharedStagingTroops(country.name, playerId)} troops`];
  if (visibility === "Same region") return [country.name];
  const owner = game.ownership[country.name];
  if (!owner) return [country.name, `Mag ${country.magnitude}`];
  if (visibility === "Owned" || owner !== playerId) return [country.name, `${countryTroops(country.name)} troops`];
  return [country.name];
}

function visibleDetailHtml(country, visibility, playerId) {
  if (isSharedStaging(country.name)) {
    return `
      <strong>${country.name}</strong>
      <p><span class="badge">Shared staging</span></p>
      <p>Your troops: ${sharedStagingTroops(country.name, playerId)}</p>
      <p>Total troops: ${totalSharedStagingTroops(country.name)}</p>
    `;
  }
  const full = visibility !== "Same region";
  const owner = game.ownership[country.name];
  const enemyTroopsVisible = full && owner && owner !== playerId;
  const troopText = full && !owner ? "0" : visibility === "Owned" || enemyTroopsVisible ? `${countryTroops(country.name)}` : "Hidden";
  const capitalText = full && owner ? `<p>Capital: ${isCapitalCountry(country.name, owner) ? "Yes" : "No"}</p>` : "";
  return `
    <strong>${country.name}</strong>
    <p><span class="badge ${visibility === "Owned" ? "gold" : ""}">${visibility}</span></p>
    <p>Region: ${country.region}</p>
    ${full ? `<p>Network: ${country.network || "None"}</p>` : ""}
    ${full ? `<p>Magnitude: ${country.magnitude}</p>` : ""}
    ${full ? `<p>Owner: ${playerName(owner)}</p>` : ""}
    ${full ? `<p>Troops: ${troopText}</p>` : ""}
    ${capitalText}
  `;
}

function contextualActionHtml(country, playerId, detailsId) {
  if (!country || !playerId) return "";
  const sharedStaging = isSharedStaging(country.name);
  const owner = game.ownership[country.name];
  const current = currentPlayer();
  const isOwnCountry = owner === playerId;
  if (game.phase === "planning") {
    const player = sessionPlayer();
    if (!player || player.id !== playerId || !isOwnCountry || playerHasSubmittedRecruitPlan(playerId)) return "";
    const remaining = Math.max(0, player.reserve - recruitDraftTotal(loadRecruitDraft(player.id)));
    if (remaining <= 0) return "";
    return `
      <form class="map-action-panel" data-context-action="place-recruits" data-country="${country.name}">
        <label>Recruits
          <input name="amount" type="number" min="1" max="${remaining}" value="1">
        </label>
        <button type="submit" class="primary">Place Recruits</button>
      </form>
    `;
  }
  if (game.phase !== "turn" || !playerSessionCanAct() || !current || current.id !== playerId) return "";
  if (game.turnStage === "transfer") {
    if (!isOwnCountry && !sharedStaging) return "";
    const max = movableTroops(country.name);
    if (max < 1) return "";
    const destinations = transferDestinationsFor(playerId, country.name);
    if (!destinations.length) return "";
    return `
      <form class="map-action-panel" data-context-action="transfer" data-from="${country.name}">
        <label>Transfer to
          <select name="target">
            ${destinations.map((target) => `<option value="${target.name}">${target.name}</option>`).join("")}
          </select>
        </label>
        <label>Troops
          <input name="amount" type="number" min="1" max="${max}" value="${max}">
        </label>
        <button type="submit" class="primary">Transfer</button>
      </form>
    `;
  }
  if (!isOwnCountry || sharedStaging) return "";
  const claims = claimOptionsFor(country.name);
  const attacks = viableAttackOptionsFor(country.name);
  return `
    <div class="map-action-panel">
      ${claims.length ? `
        <form data-context-action="claim" data-from="${country.name}">
          <label>Claim
            <select name="target">
              ${claims.map((name) => `<option value="${name}">${name} (magnitude ${countryByName.get(name)?.magnitude ?? "?"})</option>`).join("")}
            </select>
          </label>
          <label>Troops
            <input name="amount" type="number" min="1" value="1">
          </label>
          <button type="submit" class="primary">Claim</button>
        </form>
      ` : ""}
      ${attacks.length ? `
        <form data-context-action="attack" data-from="${country.name}">
          <label>Attack
            <select name="target" class="context-attack-target">
              ${attacks.map((option) => `<option value="${option.target}">${option.target} (${option.type})</option>`).join("")}
            </select>
          </label>
          <label>Attack dice
            <select name="dice" class="context-attack-dice"></select>
          </label>
          <label>Move on conquest
            <input name="move" type="number" min="1" value="1" required>
          </label>
          <button type="submit" class="primary">Attack</button>
          <button type="button" class="primary" data-context-button="attack-end-state">Attack to End State</button>
        </form>
      ` : ""}
    </div>
  `;
}

function moderatorLabelLines(country) {
  if (isSharedStaging(country.name)) return [country.name, `${totalSharedStagingTroops(country.name)} troops`];
  const owner = game.ownership[country.name];
  if (!owner) return [country.name, `Mag ${country.magnitude}`];
  return [country.name, `${countryTroops(country.name)} troops`, `Mag ${country.magnitude}`];
}

function snapshotLabelLines(country, snapshot) {
  if (isSharedStaging(country.name)) {
    const config = sharedStagingConfig(country.name);
    const total = Object.values(snapshot[config.troopsKey] || {}).reduce((sum, value) => sum + Number(value || 0), Number(snapshot[config.unclaimedKey] || 0));
    return [country.name, `${total} troops`];
  }
  const owner = snapshot.ownership?.[country.name];
  if (!owner) return [country.name, `Mag ${country.magnitude}`];
  return [country.name, `${Number(snapshot.troops?.[country.name] || 0)} troops`, `Mag ${country.magnitude}`];
}

function regionLabelClass(country) {
  if (!country?.region) return "region-label-0";
  const regions = Object.keys(REGION_BONUSES);
  const index = Math.max(0, regions.indexOf(country.region));
  return `region-label-${index % 8}`;
}

function labelBox(point, lines) {
  const longestLine = lines.reduce((max, line) => Math.max(max, line.length), 0);
  const width = Math.max(34, longestLine * 7.5);
  const height = lines.length * 15;
  return {
    left: point.x - width / 2,
    right: point.x + width / 2,
    top: point.y - 12,
    bottom: point.y - 12 + height
  };
}

function boxesOverlap(a, b, padding = 9) {
  return !(a.right + padding < b.left || b.right + padding < a.left || a.bottom + padding < b.top || b.bottom + padding < a.top);
}

function chooseMapLabels(labelEntries, bounds = { x: 0, y: 0, width: 1000, height: 500 }) {
  const placed = [];
  const sorted = labelEntries
    .map((entry) => ({ ...entry, candidates: entry.candidates.sort((a, b) => a.priority - b.priority || b.visibility - a.visibility) }))
    .sort((a, b) => {
      const aBest = a.candidates[0]?.visibility || 0;
      const bBest = b.candidates[0]?.visibility || 0;
      return bBest - aBest || b.lines.join("").length - a.lines.join("").length;
    });

  for (const entry of sorted) {
    let selected = null;
    const lineCounts = Array.from({ length: entry.lines.length }, (_, index) => entry.lines.length - index);
    for (const count of lineCounts) {
      const lines = entry.lines.slice(0, count);
      for (const point of entry.candidates) {
        const box = labelBox(point, lines);
        if (box.left < bounds.x + 2 || box.right > bounds.x + bounds.width - 2
          || box.top < bounds.y + 2 || box.bottom > bounds.y + bounds.height - 2) continue;
        if (placed.every((item) => !boxesOverlap(box, item.box))) {
          selected = { ...entry, point, lines, box };
          break;
        }
      }
      if (selected) break;
    }
    if (selected) placed.push(selected);
  }

  return placed;
}

function appendMapLabel(svg, entry, onSelect) {
  const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
  text.setAttribute("x", entry.point.x.toFixed(2));
  text.setAttribute("y", entry.point.y.toFixed(2));
  text.setAttribute("class", `map-label ${regionLabelClass(entry.country)}`);
  if (entry.ownerId) text.style.fill = playerColor(entry.ownerId);
  text.dataset.country = entry.country.name;
  entry.lines.forEach((line, index) => {
    const tspan = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
    tspan.setAttribute("x", entry.point.x.toFixed(2));
    tspan.setAttribute("dy", index === 0 ? "0" : "1.1em");
    tspan.textContent = line;
    text.appendChild(tspan);
  });
  text.addEventListener("click", (event) => {
    event.stopPropagation();
    if (suppressMapClick) {
      suppressMapClick = false;
      return;
    }
    onSelect(entry.country.name);
  });
  svg.appendChild(text);
}

function appendSvgElement(parent, tag, attrs = {}) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attrs)) {
    element.setAttribute(key, String(value));
  }
  parent.appendChild(element);
  return element;
}

function wedgePath(innerRadius, outerRadius, startDeg, endDeg) {
  const point = (radius, deg) => {
    const radians = (deg - 90) * Math.PI / 180;
    return [Math.cos(radians) * radius, Math.sin(radians) * radius];
  };
  const [outerStartX, outerStartY] = point(outerRadius, startDeg);
  const [outerEndX, outerEndY] = point(outerRadius, endDeg);
  const [innerEndX, innerEndY] = point(innerRadius, endDeg);
  const [innerStartX, innerStartY] = point(innerRadius, startDeg);
  return [
    `M ${outerStartX.toFixed(2)} ${outerStartY.toFixed(2)}`,
    `A ${outerRadius} ${outerRadius} 0 0 1 ${outerEndX.toFixed(2)} ${outerEndY.toFixed(2)}`,
    `L ${innerEndX.toFixed(2)} ${innerEndY.toFixed(2)}`,
    `A ${innerRadius} ${innerRadius} 0 0 0 ${innerStartX.toFixed(2)} ${innerStartY.toFixed(2)}`,
    "Z"
  ].join(" ");
}

function appendNuclearSymbol(parent) {
  appendSvgElement(parent, "circle", { cx: 0, cy: 0, r: 2.1 });
  for (const rotation of [0, 120, 240]) {
    appendSvgElement(parent, "path", {
      d: wedgePath(4.2, 11, -24 + rotation, 24 + rotation)
    });
  }
}

function appendSatelliteSymbol(parent) {
  appendSvgElement(parent, "image", {
    href: "assets/satellite-symbol.png",
    filter: "url(#satellite-symbol-transparency)",
    x: -15.8,
    y: -16.5,
    width: 31.6,
    height: 33.1,
    preserveAspectRatio: "xMidYMid meet"
  });
}

function appendCapitalSymbol(parent) {
  appendSvgElement(parent, "image", {
    href: "assets/capital-symbol.png",
    x: -13,
    y: -13,
    width: 26,
    height: 26,
    preserveAspectRatio: "xMidYMid meet"
  });
}

function appendMissileSymbol(parent) {
  const angled = appendSvgElement(parent, "g", { transform: "rotate(45)" });
  appendSvgElement(angled, "path", { d: "M -3 -13 Q 0 -18 3 -13 L 3 9 Q 0 12 -3 9 Z" });
  appendSvgElement(angled, "path", { d: "M -3 3 L -8 11 L -3 9 Z" });
  appendSvgElement(angled, "path", { d: "M 3 3 L 8 11 L 3 9 Z" });
  appendSvgElement(angled, "path", { d: "M -2 9 L 0 17 L 2 9 Z" });
}

const MAP_SYMBOL_RENDERERS = new Map([
  ["capital", appendCapitalSymbol],
  ["nuclear", appendNuclearSymbol],
  ["satellite", appendSatelliteSymbol],
  ["missile", appendMissileSymbol]
]);

function appendCapabilityMarker(svg, entry) {
  const point = entry.point;
  if (!point || !entry.markers?.length) return;
  const spacing = 20;
  const startX = -((entry.markers.length - 1) * spacing) / 2;
  const yOffset = 12 + Math.max(0, entry.lines.length - 1) * 12;
  const group = appendSvgElement(svg, "g", {
    class: "capability-marker",
    "data-country": entry.country.name,
    transform: `translate(${point.x.toFixed(2)} ${(point.y + yOffset).toFixed(2)})`
  });
  entry.markers.forEach((marker, index) => {
    const icon = appendSvgElement(group, "g", {
      class: `capability-marker-icon capability-marker-${marker}`,
      transform: `translate(${(startX + index * spacing).toFixed(2)} 0) scale(0.72)`
    });
    MAP_SYMBOL_RENDERERS.get(marker)(icon);
  });
}

function moderatorDetailHtml(country) {
  if (isSharedStaging(country.name)) {
    const config = sharedStagingConfig(country.name);
    const rows = game.players.map((player) => `<p>${player.name}: ${sharedStagingTroops(country.name, player.id)}</p>`).join("");
    return `
      <strong>${country.name}</strong>
      <p>Shared staging area</p>
      <p>Unclaimed tied troops: ${Number(game[config.unclaimedKey] || 0)}</p>
      ${rows}
    `;
  }
  const owner = game.ownership[country.name];
  return `
    <strong>${country.name}</strong>
    <p>Region: ${country.region}</p>
    <p>Network: ${country.network || "None"}</p>
    <p>Magnitude: ${country.magnitude}</p>
    <p>Owner: ${playerName(owner)}</p>
    <p>Troops: ${countryTroops(country.name) || 0}</p>
    ${owner ? `<p>Capital: ${isCapitalCountry(country.name, owner) ? "Yes" : "No"}</p>` : ""}
  `;
}

function mapSelectionKey(playerId) {
  return `${MAP_SELECTION_KEY_PREFIX}-${game.soloSaveId || onlineGameId.toUpperCase()}-${playerId}`;
}

function selectedVisibleMapEntry(playerId, visible) {
  const lastSelected = onlineGameId || game.soloSaveId
    ? localStorage.getItem(mapSelectionKey(playerId))
    : localMapSelections.get(playerId);
  return visible.get(lastSelected)
    || visible.get(capitalCountryFor(playerId)?.name)
    || visible.values().next().value;
}

function renderSelectedMapEntry(entry, playerId, svgId, detailsId) {
  const selectedName = entry?.country.name;
  $(svgId).querySelectorAll(".map-country").forEach((node) => {
    node.classList.toggle("active", node.dataset.country === selectedName);
  });
  const details = entry
    ? visibleDetailHtml(entry.country, entry.visibility, playerId) + contextualActionHtml(entry.country, playerId, detailsId)
    : "<strong>No countries visible</strong>";
  const pending = pendingNuclearDecisionForSession();
  $(detailsId).innerHTML = pending ? nuclearRetaliationPanelHtml(pending) + details : details;
  updateContextAttackDice(detailsId);
  updateContextClaimAmount(detailsId);
}

function selectVisibleMapCountry(countryName, visible, playerId, svgId = "playerMap", detailsId = "mapDetails") {
  const entry = visible.get(countryName);
  if (!entry) return;
  if (onlineGameId || game.soloSaveId) localStorage.setItem(mapSelectionKey(playerId), countryName);
  else localMapSelections.set(playerId, countryName);
  renderSelectedMapEntry(entry, playerId, svgId, detailsId);
}

function applyKnownOwnerColor(path, country) {
  if (isSharedStaging(country.name)) return;
  const owner = game.ownership[country.name];
  path.style.fill = owner ? playerColor(owner) : "";
}

function selectModeratorMapCountry(countryName) {
  const country = placeByName(countryName);
  if (!country) return;
  selectedModeratorMapCountry = countryName;
  $("moderatorMap").querySelectorAll(".map-country").forEach((node) => {
    node.classList.toggle("active", node.dataset.country === countryName);
  });
  $("moderatorMapDetails").innerHTML = moderatorDetailHtml(country);
}

function countryFromMapEvent(event, svg) {
  const node = event.target.closest?.("[data-country]");
  if (!node || !svg.contains(node)) return null;
  return node.dataset.country || null;
}

function selectCurrentVisibleCountry(countryName, player = currentPlayer(), svgId = "playerMap", detailsId = "mapDetails") {
  const playerId = player?.id;
  if (!countryName || !playerId) return;
  const visible = new Map(visibleCountriesFor(playerId).map(({ country, visibility }) => [country.name, { country, visibility }]));
  selectVisibleMapCountry(countryName, visible, playerId, svgId, detailsId);
}

function renderMapLegend(elementId, shaped, visible, viewerId) {
  const legend = $(elementId);
  const list = legend.querySelector("ul");
  list.replaceChildren();
  const owners = new Set();
  let partial = false;
  let unowned = false;
  let staging = false;

  for (const name of shaped) {
    const { visibility } = visible.get(name);
    if (isSharedStaging(name)) {
      staging = true;
    } else if (visibility === "Same region") {
      partial = true;
    } else {
      const owner = game.ownership[name];
      if (owner) owners.add(owner);
      else unowned = true;
    }
  }

  const addRow = (label, mapClass, color) => {
    const row = document.createElement("li");
    const swatch = appendSvgElement(row, "svg", { viewBox: "0 0 16 16", "aria-hidden": "true" });
    const square = appendSvgElement(swatch, "rect", { width: 16, height: 16, class: mapClass });
    if (color) square.style.fill = color;
    row.appendChild(document.createTextNode(label));
    list.appendChild(row);
  };

  if (partial) addRow("Partially visible", "map-region");
  if (unowned || staging) {
    const label = unowned && staging ? "Fully visible, unowned or shared staging"
      : unowned ? "Fully visible, unowned" : "Shared staging";
    addRow(label, "map-unowned");
  }
  for (const owner of owners) {
    const isViewer = owner === viewerId;
    addRow(`${playerName(owner)}${isViewer ? " (you)" : ""}`, isViewer ? "map-owned" : "map-known", playerColor(owner));
  }
  legend.hidden = list.childElementCount === 0;
}

function renderPlayerMapFor(player, { svgId, detailsId, unmappedId, labelId, legendId }) {
  if (labelId) $(labelId).textContent = player ? player.name : "No active player";
  const playerId = player?.id;
  if (!playerId) {
    $(svgId).innerHTML = "";
    $(unmappedId).innerHTML = "";
    $(detailsId).innerHTML = "<strong>No active player</strong>";
    $(legendId).hidden = true;
    return;
  }
  const visible = new Map(visibleCountriesFor(playerId).map(({ country, visibility }) => [country.name, { country, visibility }]));
  const shaped = new Set(mapFeatures.filter((feature) => feature.riskName && visible.has(feature.riskName)).map((feature) => feature.riskName));
  const labels = new Map();
  const svg = $(svgId);
  applyMapView();
  svg.innerHTML = "";
  appendOceanLayer(svg, globeView);
  for (const feature of mapFeatures) {
    if (!feature.riskName || !visible.has(feature.riskName)) continue;
    const { country, visibility } = visible.get(feature.riskName);
    const pathData = pathForFeature(feature);
    if (!pathData) continue;
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", pathData);
    path.setAttribute("class", `map-country ${visibilityClass(visibility, country, playerId)}`);
    if (visibility !== "Same region") applyKnownOwnerColor(path, country);
    path.dataset.country = country.name;
    const title = document.createElementNS("http://www.w3.org/2000/svg", "title");
    title.textContent = country.name;
    path.appendChild(title);
    path.addEventListener("click", (event) => {
      event.stopPropagation();
      if (suppressMapClick) {
        suppressMapClick = false;
        return;
      }
      selectVisibleMapCountry(country.name, visible, playerId, svgId, detailsId);
    });
    svg.appendChild(path);
    const candidates = labelCandidatePointsForFeature(feature);
    const markers = visibleCapabilityMarkers(country, visibility, playerId);
    if (candidates.length) {
      const existing = labels.get(country.name);
      if (existing) {
        existing.candidates.push(...candidates);
        if (markers.length) existing.markers = markers;
      } else {
        const ownerId = visibility === "Same region" ? null : game.ownership[country.name];
        labels.set(country.name, { country, visibility, ownerId, markers, lines: visibleLabelLines(country, visibility, playerId), candidates });
      }
    }
  }
  renderMapLegend(legendId, shaped, visible, playerId);
  for (const entry of chooseMapLabels([...labels.values()], svg.viewBox.baseVal)) {
    appendCapabilityMarker(svg, entry);
    appendMapLabel(svg, entry, (countryName) => selectVisibleMapCountry(countryName, visible, playerId, svgId, detailsId));
  }

  const unmapped = [...visible.values()]
    .filter(({ country }) => !shaped.has(country.name))
    .sort((a, b) => a.country.name.localeCompare(b.country.name));
  $(unmappedId).innerHTML = unmapped.length
    ? `<p class="note">Visible places without a map shape:</p>${unmapped.map(({ country, visibility }) => `<button type="button" class="badge visibility-chip ${visibilityClass(visibility, country, playerId)}" data-unmapped-country="${country.name}">${country.name} · ${visibility}</button>`).join("")}`
    : "";
  $(unmappedId).querySelectorAll("[data-unmapped-country]").forEach((button) => {
    button.addEventListener("click", () => {
      selectVisibleMapCountry(button.dataset.unmappedCountry, visible, playerId, svgId, detailsId);
    });
  });

  renderSelectedMapEntry(selectedVisibleMapEntry(playerId, visible), playerId, svgId, detailsId);
}

function renderVisible() {
  const player = visibleSessionPlayer();
  setOptions($("visiblePlayer"), player ? [player] : [], (p) => p.name, (p) => p.id);
  if (player) $("visiblePlayer").value = player.id;
  renderPlayerMapFor(player, {
    svgId: "playerMap",
    detailsId: "mapDetails",
    unmappedId: "unmappedVisible",
    labelId: "visiblePlayerLabel",
    legendId: "mapLegend"
  });
  renderMapHeadlineFor(player, "mapHeadline");
  renderRegionProgress(player, "regionProgress");
}

function renderPlanningVisible() {
  const player = planningMapPlayer();
  renderPlayerMapFor(player, {
    svgId: "planningPlayerMap",
    detailsId: "planningMapDetails",
    unmappedId: "planningUnmappedVisible",
    labelId: "planningVisiblePlayerLabel",
    legendId: "planningMapLegend"
  });
  renderMapHeadlineFor(player, "planningMapHeadline");
  renderRegionProgress(player, "planningRegionProgress");
}

function renderModeratorMap() {
  const svg = $("moderatorMap");
  if (!svg) return;
  applyMapView();
  svg.innerHTML = "";
  appendOceanLayer(svg, moderatorGlobeView);

  const labels = new Map();
  for (const feature of mapFeatures) {
    if (!feature.riskName) continue;
    const country = placeByName(feature.riskName);
    if (!country) continue;
    const pathData = pathForFeatureWithView(feature, moderatorGlobeView);
    if (!pathData) continue;
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", pathData);
    path.setAttribute("class", `map-country ${isSharedStaging(country.name) ? "map-region" : game.ownership[country.name] ? "map-known" : "map-unowned"}`);
    applyKnownOwnerColor(path, country);
    path.dataset.country = country.name;
    const title = document.createElementNS("http://www.w3.org/2000/svg", "title");
    title.textContent = country.name;
    path.appendChild(title);
    path.addEventListener("click", () => selectModeratorMapCountry(country.name));
    svg.appendChild(path);
    const candidates = labelCandidatePointsForFeature(feature, moderatorGlobeView);
    if (candidates.length) {
      const existing = labels.get(country.name);
      if (existing) {
        existing.candidates.push(...candidates);
      } else {
        labels.set(country.name, { country, ownerId: game.ownership[country.name], lines: moderatorLabelLines(country), candidates });
      }
    }
  }
  for (const entry of chooseMapLabels([...labels.values()])) {
    appendMapLabel(svg, entry, selectModeratorMapCountry);
  }

  const selected = selectedModeratorMapCountry ? placeByName(selectedModeratorMapCountry) : null;
  if (selected) {
    svg.querySelectorAll(".map-country").forEach((node) => {
      node.classList.toggle("active", node.dataset.country === selectedModeratorMapCountry);
    });
  }
  $("moderatorMapDetails").innerHTML = selected
    ? moderatorDetailHtml(selected)
    : "<strong>World Map</strong><p>Select a country on the map to see its full information.</p>";
}

function selectTimelineCountry(countryName) {
  selectedTimelineCountry = countryName;
  renderTimelineDetails(game.turnHistory[game.timelineIndex]);
}

function renderTimelineDetails(snapshot) {
  const details = $("timelineDetails");
  const country = placeByName(selectedTimelineCountry);
  details.hidden = !country;
  details.replaceChildren();
  $("timelineMap").querySelectorAll(".map-country").forEach((path) => {
    path.classList.toggle("active", path.dataset.country === selectedTimelineCountry);
  });
  if (!country) return;
  const title = document.createElement("strong");
  title.textContent = country.name;
  details.append(title);
  const row = (text) => {
    const item = document.createElement("p");
    item.textContent = text;
    details.append(item);
  };
  if (isSharedStaging(country.name)) {
    const config = sharedStagingConfig(country.name);
    const troops = snapshot[config.troopsKey] || {};
    for (const [id, count] of Object.entries(troops)) {
      if (count > 0) row(`${playerName(id)}: ${troopCount(count)}`);
    }
    if (snapshot[config.unclaimedKey] > 0) row(`Unclaimed: ${troopCount(snapshot[config.unclaimedKey])}`);
    if (!details.querySelector("p")) row("No troops stationed here.");
  } else {
    row(`Owner: ${playerName(snapshot.ownership?.[country.name])}`);
    row(`Troops: ${snapshot.troops?.[country.name] || 0} | Magnitude: ${country.magnitude}`);
    if (country.region) row(`Region: ${country.region}`);
    if (country.network) row(`Network: ${country.network}`);
  }
}

function renderTimelineMap() {
  const snapshots = game.turnHistory;
  const slider = $("timelineSlider");
  slider.max = String(snapshots.length - 1);
  game.timelineIndex = Math.max(0, Math.min(game.timelineIndex, snapshots.length - 1));
  slider.disabled = snapshots.length < 2;
  $("timelinePlayButton").disabled = slider.disabled;
  slider.value = String(game.timelineIndex);
  const snapshot = snapshots[game.timelineIndex];
  const label = snapshot.label === "Game over: You wins" ? "Game over: You win" : snapshot.label;
  $("timelineLabel").textContent = label || `Snapshot ${game.timelineIndex + 1}`;
  slider.setAttribute("aria-valuetext", $("timelineLabel").textContent);

  const svg = $("timelineMap");
  applyMapView();
  svg.innerHTML = "";
  appendOceanLayer(svg, globeView);

  const labels = new Map();
  for (const feature of mapFeatures) {
    if (!feature.riskName) continue;
    const country = placeByName(feature.riskName);
    if (!country) continue;
    const pathData = pathForFeatureWithView(feature, globeView);
    if (!pathData) continue;
    const ownerId = snapshot.ownership?.[country.name];
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", pathData);
    path.setAttribute("class", `map-country ${isSharedStaging(country.name) ? "map-region" : ownerId ? "map-known" : "map-unowned"}`);
    if (ownerId && !isSharedStaging(country.name)) path.style.fill = playerColor(ownerId);
    path.dataset.country = country.name;
    svg.appendChild(path);
    const candidates = labelCandidatePointsForFeature(feature, globeView);
    if (candidates.length) {
      const existing = labels.get(country.name);
      if (existing) {
        existing.candidates.push(...candidates);
      } else {
        labels.set(country.name, { country, ownerId, lines: snapshotLabelLines(country, snapshot), candidates });
      }
    }
  }
  for (const entry of chooseMapLabels([...labels.values()], svg.viewBox.baseVal)) {
    appendMapLabel(svg, entry, selectTimelineCountry);
  }
  renderTimelineDetails(snapshot);
}

function pauseTimelinePlayback() {
  if (timelinePlaybackTimer === null) return;
  clearInterval(timelinePlaybackTimer);
  timelinePlaybackTimer = null;
  $("timelinePlayButton").textContent = "Play";
}

function toggleTimelinePlayback() {
  if (timelinePlaybackTimer !== null) {
    pauseTimelinePlayback();
    return;
  }
  if (!canOpenTab("timeline") || $("timelineTab").classList.contains("hidden") || game.turnHistory.length < 2) return;
  if (game.timelineIndex >= game.turnHistory.length - 1) {
    game.timelineIndex = 0;
    renderTimelineMap();
  }
  $("timelinePlayButton").textContent = "Pause";
  timelinePlaybackTimer = setInterval(() => {
    if (!canOpenTab("timeline") || $("timelineTab").classList.contains("hidden")) {
      pauseTimelinePlayback();
      return;
    }
    game.timelineIndex += 1;
    renderTimelineMap();
    if (game.timelineIndex === game.turnHistory.length - 1) pauseTimelinePlayback();
  }, 800);
}

function snapshotPlayerCounts(snapshot) {
  const counts = new Map(game.players.map(({ id }) => [id, { countries: 0, troops: 0 }]));
  for (const [country, owner] of Object.entries(snapshot.ownership || {})) {
    const player = counts.get(owner);
    if (!player || isSharedStaging(country)) continue;
    player.countries += 1;
    player.troops += Number(snapshot.troops?.[country] || 0);
  }
  for (const place of SHARED_STAGING_PLACES) {
    const config = sharedStagingConfig(place.name);
    for (const [owner, troops] of Object.entries(snapshot[config.troopsKey] || {})) {
      const player = counts.get(owner);
      if (player) player.troops += Number(troops || 0);
    }
  }
  return counts;
}

const STATS_CHART = { left: 48, right: 463, top: 12, bottom: 192 };

function statsChartX(index, length) {
  const { left, right } = STATS_CHART;
  return length === 1 ? (left + right) / 2 : left + index / (length - 1) * (right - left);
}

function renderStatsChart(svg, history, metric) {
  svg.replaceChildren();
  svg.setAttribute("viewBox", "0 0 480 220");
  const { left, right, top, bottom } = STATS_CHART;
  let max = 0;
  for (const counts of history) {
    for (const value of counts.values()) max = Math.max(max, value[metric]);
  }
  const step = Math.max(1, Math.ceil(max / 4));
  const chartY = (value) => bottom - value / (step * 4) * (bottom - top);
  for (let value = 0; value <= step * 4; value += step) {
    const y = chartY(value);
    appendSvgElement(svg, "line", { x1: left, x2: right, y1: y, y2: y, class: "stats-gridline" });
    appendSvgElement(svg, "text", { x: left - 6, y: y + 4, "text-anchor": "end" }).textContent = value;
  }
  const tickCount = Math.min(5, history.length);
  for (let tick = 0; tick < tickCount; tick += 1) {
    const index = tickCount === 1 ? 0 : Math.round(tick * (history.length - 1) / (tickCount - 1));
    appendSvgElement(svg, "text", {
      x: statsChartX(index, history.length), y: bottom + 18, "text-anchor": "middle"
    }).textContent = index + 1;
  }
  for (const { id, name } of game.players) {
    const color = playerColor(id);
    const points = history.map((counts, index) => `${statsChartX(index, history.length).toFixed(2)},${chartY(counts.get(id)[metric]).toFixed(2)}`);
    const trace = points.length === 1
      ? appendSvgElement(svg, "circle", { cx: statsChartX(0, 1), cy: chartY(history[0].get(id)[metric]), r: 4, fill: color })
      : appendSvgElement(svg, "polyline", { points: points.join(" "), fill: "none", stroke: color, "stroke-width": 2 });
    appendSvgElement(trace, "title").textContent = name;
  }
  appendSvgElement(svg, "line", { y1: top, y2: bottom, class: "stats-cursor", "pointer-events": "none" });
}

function endgameSnapshots() {
  return game.turnHistory.length ? game.turnHistory : [{ ...game, label: "Final board" }];
}

function renderStatsMoment(snapshots) {
  const index = game.timelineIndex = Math.max(0, Math.min(game.timelineIndex, snapshots.length - 1));
  const snapshot = snapshots[index];
  const label = snapshot.label === "Game over: You wins" ? "Game over: You win" : snapshot.label;
  const moment = `Board update ${index + 1} of ${snapshots.length}${label ? `: ${label}` : ""}`;
  $("statsMoment").textContent = moment;
  $("statsSlider").value = String(index);
  $("statsSlider").setAttribute("aria-valuetext", moment);
  const x = statsChartX(index, snapshots.length);
  for (const id of ["countriesChart", "troopsChart"]) {
    const cursor = $(id).querySelector(".stats-cursor");
    cursor.setAttribute("x1", x);
    cursor.setAttribute("x2", x);
  }
  const counts = snapshotPlayerCounts(snapshot);
  $("statsRows").replaceChildren(...game.players.map(({ id, name }) => {
    const row = document.createElement("tr");
    const player = document.createElement("th");
    player.scope = "row";
    const swatch = document.createElement("span");
    swatch.className = "stats-swatch";
    swatch.style.backgroundColor = playerColor(id);
    player.append(swatch, name);
    row.appendChild(player);
    for (const value of [counts.get(id).countries, counts.get(id).troops]) {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    }
    return row;
  }));
}

function endgameResultText() {
  const winningPlayer = winner();
  if (winningPlayer) return victoryText(winningPlayer);
  return isSoloGame() && activePlayers().length ? "You were eliminated" : "Draw";
}


function renderOwnershipTimelines(snapshots) {
  const first = Math.min(...snapshots.map(s => s.round || 1));
  const last = Math.max(...snapshots.map(s => s.round || 1));
  const times = snapshots.map((s, i) => {
    const round = s.round || 1;
    const start = snapshots.findIndex(t => (t.round || 1) === round);
    const count = snapshots.filter(t => (t.round || 1) === round).length;
    return round + (i - start) / count;
  });
  const x = t => 240 + (t - first) / (last + 1 - first) * 1000;
  function chart(id, rows, value, fill) {
    const svg = $(id); svg.replaceChildren();
    svg.setAttribute('viewBox', `0 0 1260 ${55 + rows.length * 25}`);
    svg.style.minWidth = '1000px';
    for (let round = first; round <= last; round += Math.max(1, Math.ceil((last-first)/12))) {
      appendSvgElement(svg, 'text', {x:x(round), y:20, fill:'currentColor', 'font-size':12}).textContent = `Round ${round}`;
    }
    rows.forEach((row, r) => {
      const y = 35 + r * 25;
      appendSvgElement(svg, 'text', {x:230, y:y+14, 'text-anchor':'end', fill:'currentColor', 'font-size':12}).textContent = row.name;
      let start = 0;
      while (start < snapshots.length) {
        const v = value(snapshots[start], row);
        let end = start + 1;
        while (end < snapshots.length && value(snapshots[end], row) === v) end++;
        const right = end < times.length ? times[end] : last+1;
        const rect = appendSvgElement(svg, 'rect', {x:x(times[start]), y, width:Math.max(.3,x(right)-x(times[start])), height:19, fill:fill(v,row)});
        const description = `${row.name}: ${game.players.find(p=>p.id===v)?.name || v || 'None'} · ${snapshots[start].label || 'Round '+snapshots[start].round} → ${end < snapshots.length ? snapshots[end].label : 'End of game'}`;
        appendSvgElement(rect,'title',{}).textContent=description;
        if(id==='playerCapitalTimeline' && x(right)-x(times[start])>65){appendSvgElement(svg,'text',{x:x(times[start])+4,y:y+14,fill:'#111827','font-size':11}).textContent=String(v || 'None').slice(0,Math.floor((x(right)-x(times[start]))/7));}
        rect.setAttribute('tabindex','0');rect.setAttribute('aria-label',description);
        rect.addEventListener('mouseenter',()=> $('ownershipTimelineReadout').textContent=description);
        rect.addEventListener('focus',()=> $('ownershipTimelineReadout').textContent=description);
        start=end;
      }
    });
  }
  chart('countryOwnershipTimeline',[...countries].sort((a,b)=>a.name.localeCompare(b.name)),(s,r)=>s.ownership?.[r.name] || null,v=>v?playerColor(v):'#cbd5e1');
  chart('playerCapitalTimeline',game.players,(s,r)=>s.capitals ? (s.capitals[r.id] || null) : 'Not recorded', (v,r)=>v==='Not recorded'?'#cbd5e1':v?`hsl(${countries.findIndex(c=>c.name===v)*137.508%360} 65% 55%)`:'#e2e8f0');
}

function finalStandings() {
  const eliminated = game.players.filter(p=>p.eliminated).map(player=>{
    const logIndex = game.log.findIndex(entry=>{
      const m = typeof entry === 'string' ? entry : entry.message;
      return m === `${player.name} is eliminated.` || m?.startsWith(`${player.name} forfeited and gave up their countries.`);
    });
    return {player, order:player.eliminationOrder, logIndex};
  }).sort((a,b)=>{
    if(a.order != null && b.order != null) return b.order-a.order;
    if(a.order != null) return -1;
    if(b.order != null) return 1;
    return b.logIndex-a.logIndex;
  });
  const survivors=game.players.filter(p=>!p.eliminated);
  return [...survivors.map(player=>({player,status:player.id===game.winnerId?'Winner':'Still in play'})),...eliminated.map(e=>({player:e.player,status:'Eliminated',unknown:e.logIndex<0&&e.order==null}))];
}

function renderFinalStandings() {
  const entries=finalStandings();
  $('finalStandingsRows').replaceChildren(...entries.map(({player,status,unknown},i)=>{
    const tr=document.createElement('tr');
    const rank=unknown?'—':status==='Still in play'?'—':i+1;
    for(const text of [rank,player.name,status]){const td=document.createElement('td');td.textContent=text;tr.append(td);}
    const swatch=document.createElement('span');swatch.className='stats-swatch';swatch.style.backgroundColor=playerColor(player.id);tr.children[1].prepend(swatch);
    return tr;
  }));
}

function renderEndgameStats() {
  const snapshots = endgameSnapshots();
  const history = snapshots.map(snapshotPlayerCounts);
  $("statsResult").textContent = endgameResultText();
  $("statsSlider").max = String(snapshots.length - 1);
  $("statsSlider").disabled = snapshots.length < 2;
  renderStatsChart($("countriesChart"), history, "countries");
  renderStatsChart($("troopsChart"), history, "troops");
  renderStatsMoment(snapshots);
  renderOwnershipTimelines(snapshots);
  renderFinalStandings();
}

function renderLog() {
  const items = game.log.filter(canSeeLogEntry).map(logText).filter(Boolean).map((message) => {
    const item = document.createElement("li");
    item.textContent = message;
    return item;
  });
  $("logList").replaceChildren(...items);
}

async function loadManualContent() {
  const target = $("manualContent");
  if (!target || target.dataset.loaded === "true") return;
  if (!manualLoadPromise) {
    manualLoadPromise = fetch("PLAYER_MANUAL.html?v=net-pass-rule-1").then((response) => {
      if (!response.ok) throw new Error("Manual could not be loaded.");
      return response.text();
    });
  }
  try {
    target.innerHTML = await manualLoadPromise;
    for (const symbol of target.querySelectorAll("svg[data-map-symbol]")) {
      MAP_SYMBOL_RENDERERS.get(symbol.dataset.mapSymbol)?.(symbol);
    }
    target.dataset.loaded = "true";
  } catch {
    manualLoadPromise = null;
    target.textContent = "The player guide could not be loaded.";
  }
}

function canOpenTab(name) {
  if (!game) return false;
  if (name === "moderator") return false;
  if (name === "timeline") return isSoloGame() && game.phase === "gameover" && game.turnHistory.length > 0;
  if (name === "stats") return game.phase === "gameover";
  if (name === "planning") return game.phase === "planning";
  if (name === "turn") return true;
  if (name === "manual") return true;
  return name === "log";
}

function renderTabs() {
  document.querySelectorAll(".tab").forEach((button) => {
    button.disabled = !canOpenTab(button.dataset.tab);
  });
}

function preferredOpenTab() {
  if (canOpenTab("stats")) {
    return canOpenTab("timeline") && $("statsTab").classList.contains("hidden") ? "timeline" : "stats";
  }
  if (canOpenTab("planning")) return "planning";
  if (canOpenTab("turn")) return "turn";
  return "log";
}

function render() {
  document.body.classList.toggle("playing-game", Boolean(game));
  const header = document.querySelector(".topbar");
  if (game && header.parentElement !== $("gameToolbarHeader")) {
    $("gameToolbarHeader").appendChild(header);
  } else if (!game && header.parentElement !== document.body) {
    document.body.insertBefore(header, document.querySelector("main"));
  }
  $("entryView").classList.toggle("hidden", Boolean(game) || setupMode);
  $("singlePlayerEntry").classList.toggle("hidden", Boolean(game) || setupMode);
  $("setupView").classList.toggle("hidden", Boolean(game) || !setupMode);
  $("gameView").classList.toggle("hidden", !game);
  $("resumeSinglePlayerButton").classList.toggle("hidden", !localStorage.getItem(SOLO_SAVE_KEY));
  $("refreshGameButton").classList.toggle("hidden", isSoloGame());
  $("endgameViewButton").classList.toggle("hidden", !canOpenTab("timeline"));
  const gameIdBox = $("headerGameIdBox");
  gameIdBox.classList.toggle("hidden", !game || !onlineGameId);
  if (!game || !onlineGameId) gameIdBox.open = false;
  $("forfeitButton").classList.toggle("hidden", !game || !sessionPlayer() || sessionPlayer()?.eliminated || game.phase === "gameover");
  rememberOnlineGameId(onlineGameId);
  if (!game) {
    clearTimeout(computerMoveTimer);
    pauseTimelinePlayback();
    $("logTab").classList.add("hidden");
    $("manualTab").classList.add("hidden");
    $("statusLine").textContent = setupMode ? "Set up a new online game" : "Create or load an online game";
    return;
  }
  if (game.phase === "planning" && allRecruitsPlaced()) {
    resolvePlanning();
    return;
  }
  if (game.phase === "turn") {
    const turnPlayerId = currentPlayer()?.id || "";
    if (turnPlayerId && lastRenderedTurnPlayerId && turnPlayerId !== lastRenderedTurnPlayerId) {
      game.turnStage = "attack";
    }
    lastRenderedTurnPlayerId = turnPlayerId;
  } else if (game.phase !== "planning") {
    lastRenderedTurnPlayerId = "";
  }
  renderTabs();
  renderSummary();
  renderBoard();
  renderModeratorMap();
  renderPlanning();
  renderTurn();
  renderVisible();
  renderOwnedCountryList(visibleSessionPlayer());
  renderLog();
  const openOverlays = ["logTab", "manualTab"].filter((id) => !$(id).classList.contains("hidden"));
  showTab(preferredOpenTab());
  for (const id of openOverlays) $(id).classList.remove("hidden");
  scheduleComputerMove();
}

function showTab(name) {
  if (!canOpenTab(name)) {
    if (name === "planning" && game?.phase === "turn") {
      alert("Round planning has already been resolved. It will reopen when a new round begins.");
    }
    return;
  }
  if (name !== "timeline") pauseTimelinePlayback();
  document.querySelectorAll(".tab").forEach((button) => button.classList.toggle("active", button.dataset.tab === name));
  if (name === "timeline" && $("timelineTab").classList.contains("hidden")) {
    globeView = { lon: 0, lat: 18, scale: 205 };
    selectedTimelineCountry = null;
  }
  document.querySelectorAll(".tab-view").forEach((view) => view.classList.add("hidden"));
  $(`${name}Tab`).classList.remove("hidden");
  $("planningToolbar").classList.toggle("hidden", name !== "planning");
  $("turnToolbar").classList.toggle("hidden", name !== "turn");
  if (name === "turn") {
    $("visiblePlayer").dataset.followTurn = "true";
    renderVisible();
  }
  if (name === "timeline") {
    $("endgameViewButton").textContent = "Statistics";
    $("timelineResult").textContent = endgameResultText();
    renderTimelineMap();
  }
  if (name === "stats") {
    $("endgameViewButton").textContent = "Replay Map";
    renderEndgameStats();
  }
}

function zoomPlayerMap(factor, cursorPoint = null) {
  const scale = Math.min(PLAYER_MAP_MAX_SCALE, Math.max(MAP_MIN_SCALE, globeView.scale * factor));
  if (scale === globeView.scale) return false;
  const anchor = cursorPoint && globeSurfacePoint(cursorPoint, globeView.scale);
  globeView = { ...globeView, scale };
  if (anchor && anchor[2] > 0) {
    globeView = rotateGlobeSurface(globeView, anchor, globeSurfacePoint(cursorPoint, scale));
  }
  return true;
}

function bindInteractivePlayerMap({ svgId, renderMap, selectCountry }) {
  const svg = $(svgId);
  if (!svg) return;
  svg.addEventListener("click", (event) => {
    if (suppressMapClick) {
      suppressMapClick = false;
      return;
    }
    const countryName = countryFromMapEvent(event, svg);
    selectCountry(countryName);
  });

  svg.addEventListener("wheel", (event) => {
    event.preventDefault();
    if (!event.deltaY || mapDrag) return;
    const cursorPoint = mapCursorPoint(event, svg);
    const zoomFactor = event.deltaY < 0 ? MAP_ZOOM_STEP : 1 / MAP_ZOOM_STEP;
    if (zoomPlayerMap(zoomFactor, cursorPoint)) renderMap();
  }, { passive: false });

  svg.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || mapDrag) return;
    event.preventDefault();
    suppressMapClick = false;
    const countryName = countryFromMapEvent(event, svg);
    mapDrag = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      countryName,
      moved: false,
      anchor: globeSurfacePoint(mapCursorPoint(event, svg), globeView.scale),
      view: { ...globeView }
    };
    svg.classList.add("panning");
    svg.setPointerCapture(event.pointerId);
  });

  svg.addEventListener("pointermove", (event) => {
    if (!mapDrag || mapDrag.id !== event.pointerId) return;
    const pixelDx = event.clientX - mapDrag.startX;
    const pixelDy = event.clientY - mapDrag.startY;
    if (!mapDrag.moved && Math.hypot(pixelDx, pixelDy) <= 4) return;
    mapDrag.moved = true;
    const surface = globeSurfacePoint(mapCursorPoint(event, svg), mapDrag.view.scale);
    globeView = rotateGlobeSurface(mapDrag.view, mapDrag.anchor, surface);
    renderMap();
  });

  function endDrag(event) {
    if (!mapDrag || mapDrag.id !== event.pointerId) return;
    if (event.type === "pointerup" && mapDrag.countryName && !mapDrag.moved) {
      selectCountry(mapDrag.countryName);
    }
    suppressMapClick = mapDrag.moved;
    mapDrag = null;
    svg.classList.remove("panning");
  }

  svg.addEventListener("pointerup", endDrag);
  svg.addEventListener("pointercancel", endDrag);
  svg.addEventListener("lostpointercapture", endDrag);
  svg.addEventListener("dragstart", (event) => event.preventDefault());
}

function bindMapControls() {
  $("turnToolbar").append($("mapDetails"), $("unmappedVisible"), $("mapTurnFlowButton"), $("regionProgress"));
  $("planningToolbar").append($("planningMapDetails"), $("planningUnmappedVisible"), $("planningRegionProgress"));
  $("toggleGameToolbar").addEventListener("click", (event) => {
    const collapsed = $("gameToolbarContents").classList.toggle("hidden");
    event.currentTarget.setAttribute("aria-expanded", String(!collapsed));
    event.currentTarget.textContent = collapsed ? "Expand toolbar" : "Minimize toolbar";
  });
  $("resetMapButton").addEventListener("click", () => {
    if (!$("timelineTab").classList.contains("hidden")) {
      globeView = { lon: 0, lat: 18, scale: 205 };
      renderTimelineMap();
      return;
    }
    const planning = !$("planningTab").classList.contains("hidden");
    resetMapView(false, planning ? planningMapPlayer() : visibleSessionPlayer());
    if (planning) renderPlanningVisible();
    else renderVisible();
  });
  const renderOpenMap = () => {
    if (!game) return;
    if (!$("timelineTab").classList.contains("hidden")) renderTimelineMap();
    else if (!$("planningTab").classList.contains("hidden")) renderPlanningVisible();
    else if (!$("turnTab").classList.contains("hidden")) renderVisible();
  };
  $("mapNavigation").addEventListener("click", (event) => {
    const action = event.target.closest("button")?.dataset.mapAction;
    if (!game || mapDrag || !action) return;
    if (action === "north") {
      if (!globeView.roll) return;
      globeView.roll = 0;
    } else if (!zoomPlayerMap(action === "zoom-in" ? MAP_ZOOM_STEP : 1 / MAP_ZOOM_STEP)) {
      return;
    }
    renderOpenMap();
  });
  new ResizeObserver(renderOpenMap).observe($("gameView"));
  bindInteractivePlayerMap({
    svgId: "playerMap",
    renderMap: renderVisible,
    selectCountry: (name) => selectCurrentVisibleCountry(name, visibleSessionPlayer())
  });
  bindInteractivePlayerMap({
    svgId: "planningPlayerMap",
    renderMap: renderPlanningVisible,
    selectCountry: (name) => selectCurrentVisibleCountry(name, planningMapPlayer(), "planningPlayerMap", "planningMapDetails")
  });
  bindInteractivePlayerMap({
    svgId: "timelineMap",
    renderMap: renderTimelineMap,
    selectCountry: selectTimelineCountry
  });
}

function shouldIgnoreMapKeyboardEvent(event) {
  const target = event.target;
  return Boolean(target && target.closest?.("input, textarea, select, button, [contenteditable='true']"));
}

function panVisiblePlayerMap(direction) {
  if (!game) return false;
  const timelineOpen = !$("timelineTab").classList.contains("hidden");
  const planningOpen = !$("planningTab").classList.contains("hidden");
  const turnOpen = !$("turnTab").classList.contains("hidden");
  if (!timelineOpen && !planningOpen && !turnOpen) return false;
  globeView.lon = ((((globeView.lon + direction * MAP_KEYBOARD_PAN_DEGREES) + 180) % 360) + 360) % 360 - 180;
  if (timelineOpen) {
    renderTimelineMap();
  } else if (planningOpen) {
    renderPlanningVisible();
  } else {
    renderVisible();
  }
  return true;
}

function bindMapKeyboardControls() {
  document.addEventListener("keydown", (event) => {
    if (shouldIgnoreMapKeyboardEvent(event)) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const direction = event.key === "ArrowLeft" ? -1 : 1;
    if (panVisiblePlayerMap(direction)) event.preventDefault();
  });
}

function bindModeratorMapControls() {
  const svg = $("moderatorMap");
  svg.addEventListener("click", (event) => {
    if (suppressModeratorMapClick) {
      suppressModeratorMapClick = false;
      return;
    }
    const countryName = countryFromMapEvent(event, svg);
    if (!countryName) return;
    selectModeratorMapCountry(countryName);
  });

  svg.addEventListener("wheel", (event) => {
    event.preventDefault();
    const cursorPoint = mapCursorPoint(event, svg);
    const cursorGeo = unprojectPointForView(cursorPoint, moderatorGlobeView);
    const zoomFactor = event.deltaY < 0 ? MAP_ZOOM_STEP : 1 / MAP_ZOOM_STEP;
    moderatorGlobeView.scale = Math.min(MODERATOR_MAP_MAX_SCALE, Math.max(MAP_MIN_SCALE, moderatorGlobeView.scale * zoomFactor));
    nudgeViewToCursor(moderatorGlobeView, cursorGeo, cursorPoint);
    renderModeratorMap();
  }, { passive: false });

  svg.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    const countryName = countryFromMapEvent(event, svg);
    moderatorMapDrag = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      countryName,
      moved: false,
      view: { ...moderatorGlobeView }
    };
    svg.classList.add("panning");
    svg.setPointerCapture(event.pointerId);
  });

  svg.addEventListener("pointermove", (event) => {
    if (!moderatorMapDrag || moderatorMapDrag.id !== event.pointerId) return;
    const rect = svg.getBoundingClientRect();
    const pixelDx = event.clientX - moderatorMapDrag.startX;
    const pixelDy = event.clientY - moderatorMapDrag.startY;
    if (Math.hypot(pixelDx, pixelDy) > 4) moderatorMapDrag.moved = true;
    const dx = pixelDx / rect.width;
    const dy = pixelDy / rect.height;
    moderatorGlobeView.lon = ((((moderatorMapDrag.view.lon - dx * 105) + 180) % 360) + 360) % 360 - 180;
    moderatorGlobeView.lat = Math.max(-80, Math.min(80, moderatorMapDrag.view.lat + dy * 52));
    moderatorGlobeView.scale = moderatorMapDrag.view.scale;
    renderModeratorMap();
  });

  function endDrag(event) {
    if (!moderatorMapDrag || moderatorMapDrag.id !== event.pointerId) return;
    if (moderatorMapDrag.countryName && !moderatorMapDrag.moved) {
      selectModeratorMapCountry(moderatorMapDrag.countryName);
    }
    suppressModeratorMapClick = moderatorMapDrag.moved;
    moderatorMapDrag = null;
    svg.classList.remove("panning");
  }

  svg.addEventListener("pointerup", endDrag);
  svg.addEventListener("pointercancel", endDrag);
  $("resetModeratorMapButton").addEventListener("click", resetModeratorMapView);
}

function resolvePlanning() {
  if (game.phase === "gameover") {
    alert("The game is over.");
    return;
  }
  const stillUnsubmitted = playersAwaitingRecruitPlans();
  if (stillUnsubmitted.length) {
    alert(`Recruit plans are still needed from: ${stillUnsubmitted.map((player) => player.name).join(", ")}.`);
    return;
  }
  applySubmittedRecruitPlans();
  game.phase = "turn";
  appointCapitalAtTurnStart();
  game.turnStage = "attack";
  resetTurnActionTracking();
  game.consecutivePasses = [];
  game.recruitPlans = {};
  addLog(`Recruit placement is complete. Turns resume in round ${game.round}.`);
  recordTurnSnapshot(`Round ${game.round}: Recruits placed`);
  saveGame();
  showTab("turn");
  render();
}

function applySubmittedRecruitPlans() {
  for (const player of activePlayers()) {
    const plan = playerRecruitPlan(player.id);
    if (!plan?.submitted || player.reserve <= 0) continue;
    const placements = plan.placements || {};
    let placed = 0;
    for (const [country, rawAmount] of Object.entries(placements)) {
      const amount = Math.max(0, Number(rawAmount || 0));
      if (amount <= 0) continue;
      placed += amount;
      if (isSharedStaging(country)) {
        const config = sharedStagingConfig(country);
        game[config.troopsKey][player.id] = sharedStagingTroops(country, player.id) + amount;
      } else if (game.ownership[country] === player.id) {
        game.troops[country] = countryTroops(country) + amount;
      }
    }
    player.reserve = Math.max(0, player.reserve - placed);
    addPrivateLog(`${player.name} placed recruits (${Object.entries(placements).filter(([, amount]) => Number(amount) > 0).sort(([a], [b]) => a.localeCompare(b)).map(([country, amount]) => `${amount} to ${country}`).join(", ")}).`, [player.id]);
  }
}

function resolveEndOfTurnTransfers() {
  game.pendingTransfers = [];
  return true;
}

function moveConqueringTroops(from, target, attackerId, requestedMove) {
  const move = Math.min(requestedMove, movableTroops(from));
  setCountryOwner(target, attackerId);
  game.troops[target] = move;
  game.troops[from] -= move;
  return move;
}

function logPreRetaliationGarrison(from, target, attackerId) {
  addPrivateLog(`After moving ${troopCount(countryTroops(target))} into ${target}, ${troopCount(countryTroops(from))} remained in ${from} before retaliation.`, [attackerId]);
}

function attackCountry(from, target, attackDice, requestedMove) {
  if (game?.phase !== "turn" || pendingNuclearDecision() || game.turnStage !== "attack") return;
  const attacker = currentPlayer();
  if (!attacker || game.ownership[from] !== attacker.id || !target || !attackDice) return;
  const option = viableAttackOptionsFor(from).find((item) => item.target === target);
  const maxAttackDice = option ? attackKeptDiceMaxFor(from, option.maxDice) : 0;
  if (!option || attackDice < 1 || attackDice > maxAttackDice) {
    alert("That attack dice choice is not available.");
    return;
  }
  if (!Number.isInteger(requestedMove) || requestedMove < 1) {
    if (!isComputerPlayer(attacker.id)) alert("Enter a whole number of troops to move on conquest.");
    return;
  }
  attacker.lastAttackTarget = target;
  if (contextAttackDraft?.key !== contextActionDraftKey(from) || contextAttackDraft.target !== target) {
    contextAttackDraft = null;
  }
  if (option?.limited) {
    return handleLimitedAttack(attacker, from, target, option, requestedMove);
  }
  markTurnAction();
  const defenderId = game.ownership[target];
  const targetIsNuclear = isNuclearPower(target, defenderId);
  const defenderDice = defenderDiceFor(target);
  const attackRoll = rollCapitalAwareDice(from, attackDice);
  const defendRoll = rollCapitalAwareDice(target, defenderDice);
  let attackerLoss = 0;
  let defenderLoss = 0;
  for (let i = 0; i < Math.min(attackRoll.kept.length, defendRoll.kept.length); i += 1) {
    if (attackRoll.kept[i] > defendRoll.kept[i]) defenderLoss += 1;
    else attackerLoss += 1;
  }
  game.troops[from] -= attackerLoss;
  game.troops[target] -= defenderLoss;
  if (countryTroops(from) <= 0) removeCountryOwner(from);
  const rolls = `${diceLogText("The attacker", attackRoll)} ${diceLogText("The defender", defendRoll)}`;
  const losses = `The attacker lost ${troopCount(attackerLoss)}. The defender lost ${troopCount(defenderLoss)}.`;
  addPrivateLog(`${attacker.name} attacked ${target} from ${from}. ${rolls} ${losses}`, [attacker.id, defenderId]);
  let conquered = false;
  if (countryTroops(target) <= 0 && game.ownership[from] === attacker.id && countryTroops(from) > 1) {
    const move = moveConqueringTroops(from, target, attacker.id, requestedMove);
    conquered = true;
    addPrivateLog(`${attacker.name} conquered ${target}, taking it from ${playerName(defenderId)}, and moved in ${troopCount(move)}.`, [attacker.id, defenderId]);
    announceNewRegionControls(attacker.id);
  } else if (countryTroops(target) <= 0) {
    removeCountryOwner(target);
    addPrivateLog(`${target} became unowned after ${attacker.name}'s attack from ${from}.`, [attacker.id, defenderId]);
  }
  if (targetIsNuclear) {
    if (conquered) logPreRetaliationGarrison(from, target, attacker.id);
    applyNuclearRetaliation({
      targetName: target,
      actorId: attacker.id,
      defenderId,
      excludeCountry: conquered ? target : null,
      action: conquered ? "conquers" : "attacks"
    });
  }
  checkEliminations();
  refreshRegionControlAnnouncements();
  saveGame();
  render();
}

function handleLimitedAttack(attacker, from, target, option, requestedMove) {
  const defenderId = game.ownership[target];
  const targetCountry = countryByName.get(target);
  const targetIsNuclear = isNuclearPower(target, defenderId);
  if (!defenderId) {
    const minimumMove = Math.max(1, targetCountry.magnitude);
    const movable = countryTroops(from) - 1;
    if (requestedMove > movable) {
      if (!isComputerPlayer(attacker.id)) alert("The starting country does not have enough movable troops.");
      addPrivateLog(`${attacker.name} attacked ${target} from ${from}. There were too few troops available to move.`, [attacker.id]);
    } else if (requestedMove < minimumMove) {
      if (!isComputerPlayer(attacker.id)) alert("Move on conquest is not high enough.");
      addPrivateLog(`${attacker.name} attacked ${target} from ${from}. The chosen troop move was too small.`, [attacker.id]);
    } else {
      markTurnAction();
      setCountryOwner(target, attacker.id);
      game.troops[target] = requestedMove;
      game.troops[from] -= requestedMove;
      addPrivateLog(`${attacker.name} claimed unowned ${target} from ${from} with ${troopCount(requestedMove)}.`, [attacker.id]);
      announceNewRegionControls(attacker.id);
      if (targetIsNuclear) {
        logPreRetaliationGarrison(from, target, attacker.id);
        applyNuclearRetaliation({
          targetName: target,
          actorId: attacker.id,
          excludeCountry: target,
          action: "claims"
        });
        checkEliminations();
        refreshRegionControlAnnouncements();
      }
    }
    saveGame();
    render();
    return requestedMove > movable || requestedMove < minimumMove ? "insufficient-claim-move" : undefined;
  }

  markTurnAction();
  const attackDice = attackKeptDiceMaxFor(from, option?.maxDice || attackDiceLimitFor(from, 1));
  const defenderDice = defenderDiceFor(target);
  const attackRoll = rollCapitalAwareDice(from, attackDice);
  const defendRoll = rollCapitalAwareDice(target, defenderDice);
  let attackerLoss = 0;
  let defenderLoss = 0;
  for (let i = 0; i < Math.min(attackRoll.kept.length, defendRoll.kept.length); i += 1) {
    if (attackRoll.kept[i] > defendRoll.kept[i]) defenderLoss += 1;
    else attackerLoss += 1;
  }
  let conquered = false;
  if (attackerLoss > 0) {
    game.troops[from] -= attackerLoss;
    if (countryTroops(from) <= 0) removeCountryOwner(from);
    addPrivateLog(`${attacker.name} attacked ${target} from ${from} and lost ${troopCount(attackerLoss)}.`, [attacker.id, defenderId]);
  }
  if (defenderLoss > 0) {
    game.troops[target] -= defenderLoss;
    if (countryTroops(target) <= 0 && game.ownership[from] === attacker.id && countryTroops(from) > 1) {
      const move = moveConqueringTroops(from, target, attacker.id, requestedMove);
      conquered = true;
      addPrivateLog(`${attacker.name} conquered ${target} from ${from} and moved in ${troopCount(move)}.`, [attacker.id, defenderId]);
      announceNewRegionControls(attacker.id);
    } else if (countryTroops(target) <= 0) {
      removeCountryOwner(target);
      addPrivateLog(`${target} became unowned after ${attacker.name}'s attack from ${from}.`, [attacker.id, defenderId]);
    } else if (attackerLoss <= 0) {
      addPrivateLog(`${attacker.name} attacked ${target} from ${from}. No outcome was visible.`, [attacker.id]);
    }
  } else if (attackerLoss <= 0) {
    addPrivateLog(`${attacker.name} attacked ${target} from ${from}. No outcome was visible.`, [attacker.id]);
  }
  if (targetIsNuclear) {
    if (conquered) logPreRetaliationGarrison(from, target, attacker.id);
    applyNuclearRetaliation({
      targetName: target,
      actorId: attacker.id,
      defenderId,
      excludeCountry: conquered ? target : null,
      action: conquered ? "conquers" : "attacks"
    });
  }
  checkEliminations();
  refreshRegionControlAnnouncements();
  saveGame();
  render();
}

function contextActionDraftKey(from) {
  return JSON.stringify([game.soloSaveId || onlineGameId, currentPlayer()?.id, game.turnHistory.length, from]);
}

function rememberContextAttack(form, move) {
  const key = contextActionDraftKey(form.dataset.from);
  contextAttackDraft = {
    key,
    target: form.elements.target.value,
    move: move ?? (contextAttackDraft?.key === key ? contextAttackDraft.move : null)
  };
}

function enteredTroopAmount(input) {
  const value = input.valueAsNumber;
  return Number.isInteger(value) && value > 0 ? value : input.value;
}

function selectPreferredAttackTarget(select, from, draftTarget) {
  const owner = game.ownership[from];
  const lastTarget = game.players.find(({ id }) => id === owner)?.lastAttackTarget;
  for (const target of [draftTarget, lastTarget]) {
    if (target && Array.from(select.options).some((option) => option.value === target)) {
      select.value = target;
      return;
    }
  }
}

function updateContextAttackDice(rootId = "mapDetails") {
  const root = $(rootId);
  if (!root) return;
  root.querySelectorAll('[data-context-action="attack"]').forEach((form) => {
    const from = form.dataset.from;
    const draft = contextAttackDraft?.key === contextActionDraftKey(from) ? contextAttackDraft : null;
    const targetSelect = form.elements.target;
    selectPreferredAttackTarget(targetSelect, from, draft?.target);
    const target = form.querySelector('[name="target"]')?.value;
    const diceSelect = form.querySelector('[name="dice"]');
    const moveInput = form.querySelector('[name="move"]');
    const option = viableAttackOptionsFor(from).find((item) => item.target === target);
    const max = option ? attackKeptDiceMaxFor(from, option.maxDice) : 0;
    diceSelect.innerHTML = "";
    for (let value = 1; value <= max; value += 1) {
      const optionNode = document.createElement("option");
      optionNode.value = String(value);
      optionNode.textContent = String(value);
      diceSelect.appendChild(optionNode);
    }
    if (max > 0) diceSelect.value = String(max);
    if (moveInput) {
      const movable = Math.max(1, countryTroops(from) - 1);
      moveInput.max = String(movable);
      const move = draft?.move ?? movable;
      moveInput.value = String(typeof move === "number" ? Math.min(movable, move) : move);
    }
  });
}

function updateContextClaimAmount(rootId = "mapDetails") {
  const root = $(rootId);
  if (!root) return;
  root.querySelectorAll('[data-context-action="claim"]').forEach((form) => {
    const from = form.dataset.from;
    const draft = contextClaimDraft?.key === contextActionDraftKey(from) ? contextClaimDraft : null;
    const { target: select, amount: input } = form.elements;
    if (draft && Array.from(select.options).some((option) => option.value === draft.target)) {
      select.value = draft.target;
    }
    const target = countryByName.get(select.value);
    const min = Math.max(1, target?.magnitude || 0);
    const max = Math.max(1, movableTroops(from));
    input.min = String(min);
    input.max = String(max);
    const amount = draft?.target === select.value ? draft.amount : max;
    input.value = String(typeof amount === "number" ? Math.min(max, amount) : amount);
  });
}

function attackToEndState(from, target, requestedMove) {
  if (!playerSessionCanAct() || game.turnStage !== "attack") return;
  if (game.phase === "gameover") {
    alert("The game is over.");
    return;
  }
  const attacker = currentPlayer();
  if (!attacker || !from || !target || !Number.isInteger(requestedMove) || requestedMove < 1) return;
  let attacks = 0;
  while (attacks < 250) {
    if (pendingNuclearDecision() || game.phase === "gameover") break;
    if (game.ownership[from] !== attacker.id || countryTroops(from) <= 1 || game.ownership[target] === attacker.id) break;
    const option = viableAttackOptionsFor(from).find((item) => item.target === target);
    if (!option) break;
    const maxDice = attackKeptDiceMaxFor(from, option.maxDice);
    if (maxDice < 1) break;
    const status = attackCountry(from, target, maxDice, Math.min(requestedMove, movableTroops(from)));
    if (status === "insufficient-claim-move") break;
    attacks += 1;
  }
  if (attacks >= 250) addPrivateLog(`${attacker.name} reached the 250-attack limit for Attack to End State.`, [attacker.id, game.ownership[target]]);
  saveGame();
  render();
}

function submitContextAttackToEndState(form) {
  if (!form || !form.reportValidity()) return;
  attackToEndState(form.dataset.from, form.elements.target.value, form.elements.move.valueAsNumber);
}

function submitContextAction(form) {
  const action = form.dataset.contextAction;
  if (action === "place-recruits") {
    $("placeCountry").value = form.dataset.country;
    $("placeAmount").value = form.elements.amount.value;
    $("placeForm").requestSubmit();
    return;
  }
  if (action === "claim") {
    if (!playerSessionCanAct()) return;
    claimCountry(form.dataset.from, form.elements.target.value, form.elements.amount.valueAsNumber);
    return;
  }
  if (action === "attack") {
    if (!playerSessionCanAct()) return;
    attackCountry(form.dataset.from, form.elements.target.value, Number(form.elements.dice.value), form.elements.move.valueAsNumber);
    return;
  }
  if (action === "transfer") {
    $("transferFrom").value = form.dataset.from;
    updateTransferCountries();
    $("transferTo").value = form.elements.target.value;
    $("transferAmount").value = form.elements.amount.value;
    $("transferForm").requestSubmit();
  }
}

function transferTroops(from, to, amount) {
  if (game?.phase !== "turn" || pendingNuclearDecision() || game.turnStage !== "transfer") return;
  const player = currentPlayer();
  const playerId = player?.id;
  const maxTransfer = isSharedStaging(from) ? sharedStagingTroops(from, playerId) : movableTroops(from);
  if (!playerId || !from || !to || from === to || (!isSharedStaging(from) && game.ownership[from] !== playerId) || !Number.isInteger(amount) || amount < 1 || amount > maxTransfer || !hasOwnedTransferPath(playerId, from, to)) {
    alert("That transfer is not available.");
    return;
  }
  markTurnAction();
  if (isSharedStaging(from)) {
    const config = sharedStagingConfig(from);
    game[config.troopsKey][playerId] = sharedStagingTroops(from, playerId) - amount;
    game.troops[to] = countryTroops(to) + amount;
  } else if (isSharedStaging(to)) {
    const config = sharedStagingConfig(to);
    game.troops[from] -= amount;
    game[config.troopsKey][playerId] = sharedStagingTroops(to, playerId) + amount;
  } else {
    game.troops[from] -= amount;
    game.troops[to] = countryTroops(to) + amount;
  }
  addPrivateLog(`${player.name} transferred ${troopCount(amount)} from ${from} to ${to}.`, [player.id]);
  resolveSharedStagingUnclaimedTroops();
  saveGame();
  render();
}

function claimCountry(from, target, amount) {
  if (game?.phase !== "turn" || pendingNuclearDecision() || game.turnStage !== "attack") return;
  const player = currentPlayer();
  const targetIsNuclear = isNuclearPower(target, game.ownership[target]);
  const min = Math.max(1, countryByName.get(target)?.magnitude || 0);
  if (!player || game.ownership[from] !== player.id || !claimOptionsFor(from).includes(target) || !Number.isInteger(amount) || amount < min || amount > movableTroops(from)) {
    alert(`Claim requires at least ${min} troops and must leave 1 behind.`);
    return;
  }
  markTurnAction();
  game.troops[from] -= amount;
  setCountryOwner(target, player.id);
  game.troops[target] = amount;
  addPrivateLog(`${player.name} claimed ${target} from ${from} with ${troopCount(amount)}.`, [player.id]);
  announceNewRegionControls(player.id);
  if (targetIsNuclear) {
    logPreRetaliationGarrison(from, target, player.id);
    applyNuclearRetaliation({
      targetName: target,
      actorId: player.id,
      excludeCountry: target,
      action: "claims"
    });
    checkEliminations();
  }
  refreshRegionControlAnnouncements();
  saveGame();
  render();
}

function finishTurn() {
  if (game?.phase !== "turn" || pendingNuclearDecision()) return;
  if (!resolveEndOfTurnTransfers()) return;
  const endingPlayer = currentPlayer();
  const automaticRound = endingPlayer ? turnPassTriggersNewRound(endingPlayer.id) : false;
  const remaining = activePlayers().length;
  if (remaining <= 1) {
    concludeGameIfWon();
    saveGame();
    render();
    return;
  }
  if (endingPlayer) recordTurnSnapshot(`After ${endingPlayer.name}'s turn in round ${game.round}`, endingPlayer.id);
  advanceTurn();
  game.turnStage = "attack";
  delete game.computerProbedOrigins;
  lastRenderedTurnPlayerId = currentPlayer()?.id || "";
  resetTurnActionTracking();
  if (automaticRound || Math.random() < 1 / remaining) {
    startNewRound();
  } else {
    appointCapitalAtTurnStart();
  }
  saveGame();
  render();
}

function nextComputerAction() {
  if (!game?.computerPlayerIds?.length || game.phase === "gameover") return null;
  if (game.computerHostId && (!onlineClient || !onlineGameId || sessionPlayerId !== game.computerHostId)) return null;
  const pending = pendingNuclearDecision();
  if (pending) {
    const defenderId = pending.defenderId;
    if (!isComputerPlayer(defenderId)) return null;
    return () => {
      const targets = currentNuclearRetaliationOptions(pending);
      const target = targets.sort((a, b) =>
        Math.min(countryTroops(b.name), pending.remaining) - Math.min(countryTroops(a.name), pending.remaining)
      )[0];
      if (target) applyNuclearRetaliationChoice(pending.id, target.name, defenderId);
      else declinePendingNuclearDecision(pending.id, defenderId);
    };
  }
  if (game.phase === "planning") {
    const player = playersAwaitingRecruitPlans().find(({ id }) => isComputerPlayer(id));
    return player ? () => playComputerStep(player) : null;
  }
  const player = game.phase === "turn" ? currentPlayer() : null;
  return player && isComputerPlayer(player.id) ? () => playComputerStep(player) : null;
}

let computerMoveTimer = null;

function scheduleComputerMove() {
  clearTimeout(computerMoveTimer);
  if (game?.computerHostId && (onlineSaveTimer || onlineSaveInFlight)) return;
  if (nextComputerAction()) {
    computerMoveTimer = setTimeout(() => {
      if (game?.computerHostId && (onlineSaveTimer || onlineSaveInFlight)) return;
      nextComputerAction()?.();
    }, 240);
  }
}

function computerFrontier(player) {
  const owned = ownedCountries(player.id);
  const intel = new Map(visibleCountriesFor(player.id).filter(({ visibility }) => visibility !== "Same region")
    .map(({ country }) => [country.name, {
      owner: game.ownership[country.name],
      troops: countryTroops(country.name),
      nuclear: visibleNuclearMarkerFor(country.name, player.id, "Border or network")
    }]));
  const frontierScore = (country) => [...new Set([...country.land, ...country.maritime])]
    .reduce((score, name) => {
      const info = intel.get(name);
      if (!info || info.owner === player.id) return score;
      return score + (info.owner ? 2 : 3) + Math.min(2, info.troops / 4);
    }, 0);
  const ranked = owned.map((country) => ({ country, frontier: frontierScore(country) }))
    .sort((a, b) => b.frontier - a.frontier || countryTroops(b.country.name) - countryTroops(a.country.name));

  return { ranked, intel };
}

function planComputerRecruits(player) {
  const destination = computerFrontier(player).ranked[0]?.country.name;
  if (!destination) return;
  game.recruitPlans[player.id] = {
    submitted: true,
    placements: { [destination]: player.reserve },
    round: game.round
  };
}

function playComputerStep(player) {
  if (game.phase === "planning") {
    planComputerRecruits(player);
    saveGame();
    render();
    return;
  }

  const { ranked, intel } = computerFrontier(player);
  if (game.turnStage === "transfer") {
    for (const { country: destination, frontier } of ranked) {
      if (!frontier) break;
      const origin = [...ranked].reverse().find(({ country, frontier: originFrontier }) =>
        originFrontier < frontier && movableTroops(country.name) > 0
        && hasOwnedTransferPath(player.id, country.name, destination.name));
      if (!origin) continue;
      const from = origin.country.name;
      transferTroops(from, destination.name, Math.max(1, movableTroops(from) - (origin.frontier > 0 ? 2 : 0)));
      break;
    }
    finishTurn();
    return;
  }

  const regionProgress = new Map(regionProgressFor(player.id).map((row) => [row.region, row]));
  const valueOf = (country) => {
    const region = regionProgress.get(country.region);
    return country.magnitude / 2 + (region ? region.bonus / Math.max(1, region.remainingCount) : 0);
  };
  let best = null;
  const consider = (score, run) => {
    if (!best || best.score < score) best = { score, run };
  };
  for (const { country } of ranked) {
    const from = country.name;
    const movable = movableTroops(from);
    if (!movable) continue;
    for (const target of claimOptionsFor(from)) {
      const place = countryByName.get(target);
      if (!place || !intel.has(target)) continue;
      const minimum = Math.max(1, place.magnitude);
      if (intel.get(target).nuclear && movable - minimum < place.magnitude + 2) continue;
      const amount = Math.min(movable, Math.max(minimum, Math.ceil(movable / 2)));
      consider(12 + valueOf(place) - minimum / 2, () => claimCountry(from, target, amount));
    }
    for (const option of viableAttackOptionsFor(from)) {
      const target = option.target;
      const info = intel.get(target);
      const place = countryByName.get(target);
      const dice = attackKeptDiceMaxFor(from, option.maxDice);
      if (!place || !dice) continue;
      if (!info) {
        // Regional attacks can test unknown territory without reading its owner or troops.
        if (movable >= 9 && !game.computerProbedOrigins?.includes(from)) {
          consider(1, () => {
            (game.computerProbedOrigins ||= []).push(from);
            attackCountry(from, target, dice, movable);
          });
        }
        continue;
      }
      if (!info.owner || (info.nuclear && movable < info.troops + place.magnitude + 4)) continue;
      const advantage = movable - info.troops * (dice === 1 ? 2.1 : dice === 2 ? 1.6 : 1.15);
      if (advantage < (info.troops === 1 ? 0 : 2)) continue;
      consider(8 + valueOf(place) + Math.min(advantage, 10) / 2 - (info.nuclear ? 5 : 0),
        () => attackCountry(from, target, dice, Math.max(1, Math.ceil(movable * 0.7))));
    }
  }
  if (best) {
    best.run();
  } else {
    game.turnStage = "transfer";
    saveGame();
    render();
  }
}

function bindEvents() {
  $("newSinglePlayerButton").addEventListener("click", () => {
    const countInput = $("computerOpponentCount");
    if (!countInput.reportValidity()) return;
    const count = countInput.valueAsNumber;
    if (localStorage.getItem(SOLO_SAVE_KEY) && !confirm("Replace your saved single-player game?")) return;
    stopOnlineRefresh();
    rememberOnlineGameId("");
    setSession("player", "p1");
    const opponents = Array.from({ length: count }, (_, i) => `Computer ${i + 1}`);
    startGame(["You", ...opponents], opponents.map((_, i) => `p${i + 2}`));
  });
  $("resumeSinglePlayerButton").addEventListener("click", () => {
    let saved;
    try {
      saved = decodeLocalSave(localStorage.getItem(SOLO_SAVE_KEY));
    } catch {
      alert("Your single-player save could not be opened.");
      return;
    }
    if (!saved?.computerPlayerId && !saved?.computerPlayerIds?.length) return;
    stopOnlineRefresh();
    rememberOnlineGameId("");
    setSession("player", "p1");
    game = saved;
    normalizeLoadedGame();
    if (game.phase !== "gameover" && concludeGameIfWon()) saveLocalGame();
    lastRenderedTurnPlayerId = currentPlayer()?.id || "";
    resetMapView(false);
    render();
  });
  $("makeNamesButton").addEventListener("click", renderSetupNames);
  $("playerCount").addEventListener("change", renderSetupNames);
  $("showNewGameButton").addEventListener("click", () => {
    rememberOnlineGameId("");
    setupMode = true;
    render();
  });
  $("startGameButton").addEventListener("click", async () => {
    const humanCount = $("playerCount");
    const computerCount = $("onlineComputerCount");
    if (!humanCount.reportValidity() || !computerCount.reportValidity()) return;
    renderSetupNames();
    const names = [...document.querySelectorAll(".player-name")].map((input) => input.value.trim());
    const normalizedNames = names.map((name) => name.toLowerCase());
    if (names.length + computerCount.valueAsNumber < 2) {
      alert("Choose at least two players in total.");
      return;
    }
    if (names.some((name) => !name) || new Set(normalizedNames).size !== names.length) {
      alert("Enter a unique name for each human player.");
      return;
    }
    const creatorName = $("setupPlayerName").value.trim().toLowerCase();
    const creatorIndex = normalizedNames.indexOf(creatorName);
    if (creatorIndex < 0) {
      alert("Your player name must exactly match one of the players in this game.");
      return;
    }
    const creatorId = `p${creatorIndex + 1}`;
    const opponents = [];
    for (let i = 1; opponents.length < computerCount.valueAsNumber; i += 1) {
      const name = `Computer ${i}`;
      if (!normalizedNames.includes(name.toLowerCase())) opponents.push(name);
    }
    const computerIds = opponents.map((_, i) => `p${names.length + i + 1}`);
    setSession("player", creatorId);
    startGame([...names, ...opponents], computerIds, creatorId);
    await createOnlineGame();
    render();
  });
  $("refreshGameButton").addEventListener("click", async () => {
    await refreshOnlineGame({ forceRender: true });
  });
  $("forfeitButton").addEventListener("click", forfeitCurrentSessionPlayer);
  $("loadOnlineGameButton").addEventListener("click", () => loadOnlineGame());
  $("mainMenuButton").addEventListener("click", () => {
    if (game && !confirm(isSoloGame()
      ? "Exit to the menu? You can resume this single-player game in this browser."
      : "Exit this game? You can rejoin an online game with its Game ID.")) return;
    stopOnlineRefresh();
    game = null;
    setupMode = false;
    resetMapView();
    resetModeratorMapView();
    render();
  });
  document.querySelectorAll(".tab").forEach((button) => button.addEventListener("click", () => showTab(button.dataset.tab)));
  ["mapDetails", "planningMapDetails"].forEach((id) => {
    $(id).addEventListener("input", (event) => {
      const input = event.target;
      const form = input.closest("[data-context-action]");
      if (form?.dataset.contextAction === "attack" && input === form.elements.move) {
        rememberContextAttack(form, enteredTroopAmount(input));
      }
      if (form?.dataset.contextAction === "claim" && input === form.elements.amount) {
        contextClaimDraft = {
          key: contextActionDraftKey(form.dataset.from),
          target: form.elements.target.value,
          amount: enteredTroopAmount(input)
        };
      }
    });
    $(id).addEventListener("change", (event) => {
      if (event.target.matches(".context-attack-target")) {
        rememberContextAttack(event.target.form);
        updateContextAttackDice(id);
      }
      if (event.target.matches('[data-context-action="claim"] select[name="target"]')) {
        contextClaimDraft = null;
        updateContextClaimAmount(id);
      }
    });
    $(id).addEventListener("submit", (event) => {
      const form = event.target.closest("[data-context-action]");
      if (!form) return;
      event.preventDefault();
      submitContextAction(form);
    });
    $(id).addEventListener("click", (event) => {
      const nuclearButton = event.target.closest("[data-nuclear-action]");
      if (nuclearButton) {
        const panel = nuclearButton.closest("[data-nuclear-retaliation-id]");
        const pendingId = panel?.dataset.nuclearRetaliationId;
        if (!pendingId) return;
        if (nuclearButton.dataset.nuclearAction === "decline") {
          declinePendingNuclearDecision(pendingId);
        } else if (nuclearButton.dataset.nuclearAction === "strike") {
          applyNuclearRetaliationChoice(pendingId, panel.querySelector("[data-nuclear-target]")?.value);
        }
        return;
      }
      const button = event.target.closest("[data-context-button]");
      if (!button) return;
      if (button.dataset.contextButton === "finish-attacking") $("finishAttackButton").click();
      if (button.dataset.contextButton === "end-turn") $("endTurnButton").click();
      if (button.dataset.contextButton === "attack-end-state") submitContextAttackToEndState(button.closest('[data-context-action="attack"]'));
    });
  });
  $("openLogButton").addEventListener("click", () => {
    renderLog();
    $("logTab").classList.remove("hidden");
  });
  $("closeLogButton").addEventListener("click", () => $("logTab").classList.add("hidden"));
  $("openManualButton").addEventListener("click", () => {
    loadManualContent();
    $("manualTab").classList.remove("hidden");
  });
  $("closeManualButton").addEventListener("click", () => $("manualTab").classList.add("hidden"));
  bindMapControls();
  bindMapKeyboardControls();
  bindModeratorMapControls();
  $("boardSearch").addEventListener("input", renderBoard);
  ["filterCountry", "filterRegion", "filterNetwork", "filterMagnitude", "filterOwner", "filterTroops"].forEach((id) => {
    $(id).addEventListener("input", renderBoard);
  });
  $("placePlayer").addEventListener("change", updatePlaceCountries);
  $("transferFrom").addEventListener("change", () => {
    $("transferAmount").dataset.userEdited = "false";
    updateTransferCountries();
  });
  $("transferTo").addEventListener("change", () => {
    $("transferAmount").dataset.userEdited = "false";
    updateTransferCountries();
  });
  $("transferAmount").addEventListener("input", () => {
    $("transferAmount").dataset.userEdited = "true";
    const max = Number($("transferAmount").max || 0);
    if (max > 0 && Number($("transferAmount").value) > max) $("transferAmount").value = max;
  });
  $("placeAmount").addEventListener("input", () => {
    const max = Number($("placeAmount").max || 0);
    if (max > 0 && Number($("placeAmount").value) > max) $("placeAmount").value = max;
  });
  $("claimFrom").addEventListener("change", updateClaimTargets);
  $("claimTo").addEventListener("change", updateClaimTargets);
  $("attackFrom").addEventListener("change", updateAttackTargets);
  $("attackTo").addEventListener("change", updateAttackDice);
  $("attackToEndStateButton").addEventListener("click", () => {
    if (!$("conquestMove").reportValidity()) return;
    attackToEndState($("attackFrom").value, $("attackTo").value, $("conquestMove").valueAsNumber);
  });
  $("placeForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const player = game.players.find((p) => p.id === $("placePlayer").value);
    const country = $("placeCountry").value;
    const amount = Number($("placeAmount").value);
    const draft = loadRecruitDraft(player?.id);
    const remaining = Math.max(0, (player?.reserve || 0) - recruitDraftTotal(draft));
    if (!player || !country || amount < 1 || amount > remaining) {
      alert("That recruit placement is not available for your current plan.");
      return;
    }
    draft[country] = Number(draft[country] || 0) + amount;
    saveRecruitDraft(draft, player.id);
    if (recruitDraftTotal(draft) === player.reserve) {
      await submitRecruitPlan();
      return;
    }
    render();
  });
  $("submitRecruitPlanButton").addEventListener("click", () => submitRecruitPlan());
  $("transferForm").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!playerSessionCanAct()) return;
    $("transferAmount").dataset.userEdited = "false";
    transferTroops($("transferFrom").value, $("transferTo").value, Number($("transferAmount").value));
  });
  if ($("resolvePlanningButton")) $("resolvePlanningButton").addEventListener("click", resolvePlanning);
  $("finishAttackButton").addEventListener("click", () => {
    if (!playerSessionCanAct()) return;
    game.turnStage = "transfer";
    render();
  });
  $("mapTurnFlowButton").addEventListener("click", () => {
    if (game.turnStage === "transfer") $("endTurnButton").click();
    else $("finishAttackButton").click();
  });
  $("claimForm").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!playerSessionCanAct()) return;
    claimCountry($("claimFrom").value, $("claimTo").value, Number($("claimAmount").value));
  });
  $("attackForm").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!playerSessionCanAct()) return;
    attackCountry($("attackFrom").value, $("attackTo").value, Number($("attackDice").value), Number($("conquestMove").value));
  });
  $("endTurnButton").addEventListener("click", () => {
    if (!playerSessionCanAct()) return;
    finishTurn();
  });
  $("timelineSlider").addEventListener("input", () => {
    if (!canOpenTab("timeline")) return;
    pauseTimelinePlayback();
    game.timelineIndex = Number($("timelineSlider").value || 0);
    renderTimelineMap();
  });
  $("timelinePlayButton").addEventListener("click", toggleTimelinePlayback);
  $("endgameViewButton").addEventListener("click", () => {
    if (!canOpenTab("timeline")) return;
    showTab($("statsTab").classList.contains("hidden") ? "stats" : "timeline");
  });
  $("statsSlider").addEventListener("input", () => {
    if (!canOpenTab("stats")) return;
    game.timelineIndex = $("statsSlider").valueAsNumber;
    renderStatsMoment(endgameSnapshots());
  });
}

async function init() {
  await loadCountries();
  await loadWorldMap();
  bindEvents();
  initOnlineClient();
  updateJoinRoleFields();
  renderSetupNames();
  render();
}

init().catch((error) => {
  console.error(error);
  $("statusLine").textContent = "Could not load map data.";
});
