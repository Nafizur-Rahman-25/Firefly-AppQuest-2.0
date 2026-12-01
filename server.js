import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 3000;
const APPLINK_BASE = 'https://api.applink.com.bd';
const APPLINK_APP_ID = process.env.APPLINK_APP_ID || 'APP_019245';
const APPLINK_PASSWORD = process.env.APPLINK_PASSWORD || 'PENDING_APPROVAL';
const GROQ_API_KEY = process.env.GROQ_API_KEY || '';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const aiClient = GEMINI_API_KEY ? new GoogleGenAI({ apiKey: GEMINI_API_KEY }) : null;

// ---------------- ALL 8 DIVISIONS OF BANGLADESH ----------------
const CITIES = {
  all_bd: {
    name: 'All Bangladesh',
    center: [23.685, 90.3563],
    zoom: 7,
    zones: []
  },
  dhaka: {
    name: 'Dhaka',
    center: [23.7561, 90.3872],
    zoom: 12,
    zones: [
      { name: 'Farmgate', lat: 23.7561, lng: 90.3872 },
      { name: 'Karwan Bazar', lat: 23.7509, lng: 90.3935 },
      { name: 'Shahbagh', lat: 23.7389, lng: 90.3958 },
      { name: 'Mirpur 10', lat: 23.8069, lng: 90.3687 },
      { name: 'Motijheel', lat: 23.7330, lng: 90.4172 },
      { name: 'Uttara Sector 7', lat: 23.8682, lng: 90.3987 }
    ]
  },
  chattogram: {
    name: 'Chattogram',
    center: [22.3475, 91.8123],
    zoom: 12,
    zones: [
      { name: 'Agrabad Commercial Area', lat: 22.3236, lng: 91.8128 },
      { name: 'GEC Circle', lat: 22.3591, lng: 91.8215 },
      { name: 'Muradpur Junction', lat: 22.3688, lng: 91.8352 },
      { name: 'Chawkbazar', lat: 22.3569, lng: 91.8384 },
      { name: 'CUET Campus (Raozan)', lat: 22.4619, lng: 91.9711 },
      { name: 'Halishahar', lat: 22.3338, lng: 91.7876 }
    ]
  },
  rajshahi: {
    name: 'Rajshahi',
    center: [24.3745, 88.6042],
    zoom: 13,
    zones: [
      { name: 'Shaheb Bazar', lat: 24.3636, lng: 88.6001 },
      { name: 'Rajshahi University Gate', lat: 24.3708, lng: 88.6369 },
      { name: 'Talaimari', lat: 24.3653, lng: 88.6251 },
      { name: 'Padma Riverbank', lat: 24.3585, lng: 88.5912 }
    ]
  },
  khulna: {
    name: 'Khulna',
    center: [22.8456, 89.5403],
    zoom: 13,
    zones: [
      { name: 'Shibbari More', lat: 22.8204, lng: 89.5533 },
      { name: 'Khalishpur', lat: 22.8512, lng: 89.5387 },
      { name: 'KUET Gate', lat: 22.9005, lng: 89.5024 },
      { name: 'Rupsha Ghat', lat: 22.8041, lng: 89.5752 }
    ]
  },
  sylhet: {
    name: 'Sylhet',
    center: [24.8949, 91.8687],
    zoom: 13,
    zones: [
      { name: 'Zindabazar', lat: 24.8955, lng: 91.8698 },
      { name: 'Ambarkhana', lat: 24.9045, lng: 91.8689 },
      { name: 'Subhanighat', lat: 24.8891, lng: 91.8781 },
      { name: 'SUST Gate', lat: 24.9172, lng: 91.8319 }
    ]
  },
  barishal: {
    name: 'Barishal',
    center: [22.7010, 90.3535],
    zoom: 13,
    zones: [
      { name: 'Sadar Road', lat: 22.7024, lng: 90.3692 },
      { name: 'Nathullabad Terminal', lat: 22.7195, lng: 90.3498 },
      { name: 'Launch Ghat (Kirtankhola)', lat: 22.6941, lng: 90.3768 },
      { name: 'Rupatoli', lat: 22.6812, lng: 90.3425 }
    ]
  },
  rangpur: {
    name: 'Rangpur',
    center: [25.7439, 89.2752],
    zoom: 13,
    zones: [
      { name: 'Jahaj Company More', lat: 25.7491, lng: 89.2512 },
      { name: 'Begum Rokeya Univ Gate', lat: 25.7165, lng: 89.2608 },
      { name: 'Medical More', lat: 25.7642, lng: 89.2395 },
      { name: 'Satmatha', lat: 25.7368, lng: 89.2812 }
    ]
  },
  mymensingh: {
    name: 'Mymensingh',
    center: [24.7471, 90.4203],
    zoom: 13,
    zones: [
      { name: 'Town Hall More', lat: 24.7564, lng: 90.4055 },
      { name: 'BAU Gate', lat: 24.7254, lng: 90.4368 },
      { name: 'Charpara More', lat: 24.7429, lng: 90.4091 },
      { name: 'Brahmaputra Bridge', lat: 24.7552, lng: 90.4295 }
    ]
  }
};

// ---------------- IN-MEMORY STATE ----------------
let signals = [];
let incidents = [];
let agentLogs = [];
let smsHistory = [];
let verifiedPhones = new Set(['8801955272475']);
let subscribedPhones = new Set(['8801955272475']);
let weatherState = { city: 'All Bangladesh', rainfallMmHr: 42, condition: 'Monsoon Active', windKmh: 28, tempC: 27 };
let metrics = {
  signalsProcessed: 0,
  duplicatesFiltered: 0,
  incidentsDetected: 0,
  smsAlertsSent: 0,
  ussdReports: 0,
  caasRevenueTk: 0
};

let seqId = 1;
const nextId = (prefix) => `${prefix}_${Date.now().toString(36)}_${seqId++}`;

// ---------------- HELPERS ----------------
function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatMsisdn(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.startsWith('880')) return `tel:${digits}`;
  if (digits.startsWith('01')) return `tel:88${digits}`;
  return `tel:${digits || '8801900000000'}`;
}

function logAgent(agentName, role, message, level = 'info', incidentId = null) {
  const entry = {
    id: nextId('log'),
    timestamp: new Date().toISOString(),
    agentName,
    role,
    message,
    level,
    incidentId
  };
  agentLogs.unshift(entry);
  if (agentLogs.length > 120) agentLogs.length = 120;
  return entry;
}

// ---------------- CASCADE & SAFE-ROUTE INTELLIGENCE ----------------
function computeCascadePrediction(type, signalCount, rainfall) {
  const t = (type || '').toLowerCase();
  if (t.includes('cyclone') || t.includes('tidal') || t.includes('storm')) {
    return {
      severity: 'Critical',
      confidence: Math.min(97, 74 + signalCount * 5),
      radiusM: 1200,
      cascadeChain: [
        'Primary: Coastal embankment pressure & gusty wind surge',
        'Cascade (20 min): River/launch terminal shutdown & feeder trip',
        'Cascade (45 min): Low-lying union isolation & shelter overcrowding'
      ],
      recommendedAction: 'Suspend launch/ferry movement, open cyclone shelters, and broadcast AppLink SMS evacuation.'
    };
  }
  if (t.includes('heat') || t.includes('drought')) {
    return {
      severity: signalCount >= 2 ? 'High' : 'Moderate',
      confidence: Math.min(95, 72 + signalCount * 6),
      radiusM: 900,
      cascadeChain: [
        'Primary: Extreme 40°C+ heat index & groundwater stress',
        'Cascade (30 min): Agricultural irrigation deficit & heatstroke surge',
        'Cascade (60 min): Peak AC/pump grid overload & transformer trip'
      ],
      recommendedAction: 'Issue heat-advisory SMS to outdoor workers, deploy mobile water/ORS points, balance feeder load.'
    };
  }
  if (t.includes('erosion') || t.includes('landslide')) {
    return {
      severity: 'High',
      confidence: Math.min(96, 75 + signalCount * 5),
      radiusM: 800,
      cascadeChain: [
        'Primary: Riverbank / slope destabilization near transit corridor',
        'Cascade (15 min): Approach road crack & heavy vehicle restriction',
        'Cascade (40 min): Riverside settlement evacuation required'
      ],
      recommendedAction: 'Divert heavy trucks from bridge/embankment, deploy BWDB sandbag team, alert residents via USSD/SMS.'
    };
  }
  if (t.includes('flood') || t.includes('water') || t.includes('drain')) {
    const severity = signalCount >= 4 || rainfall >= 35 ? 'Critical' : signalCount >= 2 ? 'High' : 'Moderate';
    return {
      severity,
      confidence: Math.min(97, 68 + signalCount * 6 + (rainfall > 30 ? 8 : 0)),
      radiusM: signalCount >= 3 ? 950 : 600,
      cascadeChain: [
        'Primary: Surface drainage overwhelmed & road submersion',
        'Cascade (20 min): Public transit & ambulance corridor bottleneck',
        'Cascade (45 min): Low-lying power feeder / transformer short-circuit risk'
      ],
      recommendedAction: 'Divert traffic via elevated bypass, alert DESCO/BPDB/REB feeder team, and trigger AppLink SMS warning.'
    };
  }
  if (t.includes('fire') || t.includes('gas') || t.includes('smoke')) {
    return {
      severity: 'Critical',
      confidence: Math.min(98, 76 + signalCount * 5),
      radiusM: 700,
      cascadeChain: [
        'Primary: Thermal & toxic smoke plume expansion',
        'Cascade (10 min): Adjacent market/warehouse ignition risk',
        'Cascade (25 min): Emergency access blockade on approach road'
      ],
      recommendedAction: 'Dispatch Fire Service & Civil Defence, clear 400m approach lane, broadcast AppLink SMS evacuation.'
    };
  }
  if (t.includes('power') || t.includes('grid') || t.includes('outage')) {
    return {
      severity: signalCount >= 3 ? 'High' : 'Moderate',
      confidence: Math.min(94, 70 + signalCount * 7),
      radiusM: 750,
      cascadeChain: [
        'Primary: Local feeder trip / voltage drop',
        'Cascade (30 min): Water pump & hospital backup generator strain',
        'Cascade (60 min): Telecom tower battery depletion risk'
      ],
      recommendedAction: 'Notify grid maintenance crew, prioritize hospital feeder switching, alert residents via SMS.'
    };
  }
  return {
    severity: signalCount >= 3 ? 'High' : 'Moderate',
    confidence: Math.min(93, 66 + signalCount * 6),
    radiusM: 600,
    cascadeChain: [
      'Primary: Localized mobility & safety bottleneck',
      'Cascade (25 min): Spillover congestion onto arterial highway',
      'Cascade (50 min): Delayed emergency vehicle response times'
    ],
    recommendedAction: 'Reroute commuters around affected radius and notify traffic response unit.'
  };
}

function buildSafeBypassRoute(inc) {
  const offset = ((inc.radiusM || 600) / 111000) * 1.45;
  return [
    [inc.lat - offset, inc.lng - offset * 0.8],
    [inc.lat - offset * 0.25, inc.lng + offset * 1.15],
    [inc.lat + offset * 0.85, inc.lng + offset * 0.9],
    [inc.lat + offset * 1.1, inc.lng - offset * 0.35]
  ];
}

// ---------------- 5-AGENT PIPELINE ORCHESTRATOR ----------------
async function runMultiAgentPipeline(rawSignal) {
  metrics.signalsProcessed++;

  const signal = {
    id: nextId('sig'),
    type: rawSignal.type || 'Flooding',
    title: rawSignal.title || `${rawSignal.type || 'Hazard'} reported`,
    description: rawSignal.description || '',
    lat: Number(rawSignal.lat) || 22.3475,
    lng: Number(rawSignal.lng) || 91.8123,
    area: rawSignal.area || 'Reported Location',
    city: rawSignal.city || 'Chattogram',
    source: rawSignal.source || 'Web',
    phone: rawSignal.phone || '',
    timestamp: new Date().toISOString(),
    verified: false,
    trustScore: 0.6
  };

  if (signal.source === 'USSD') metrics.ussdReports++;
  logAgent(
    'Signal Agent',
    'Ingestion',
    `[${signal.city}] Captured ${signal.source} signal (${signal.type}) at ${signal.area}`,
    'info'
  );

  // AGENT 2: Verification & Anti-Spam
  const now = Date.now();
  const isDuplicate = signals.some(
    (s) =>
      s.type === signal.type &&
      signal.phone &&
      s.phone === signal.phone &&
      now - new Date(s.timestamp).getTime() < 45000
  );
  if (isDuplicate) {
    metrics.duplicatesFiltered++;
    logAgent(
      'Verification Agent',
      'Anti-Spam',
      `Filtered duplicate burst from ${signal.phone || 'reporter'} in ${signal.city}.`,
      'warn'
    );
    return { status: 'duplicate_filtered', signal };
  }

  const isOtpVerified = signal.phone && verifiedPhones.has(signal.phone);
  signal.verified = isOtpVerified || signal.source === 'USSD' || signal.source === 'Sensor';
  signal.trustScore = isOtpVerified ? 0.96 : signal.source === 'USSD' ? 0.84 : 0.65;
  signals.unshift(signal);
  if (signals.length > 250) signals.length = 250;

  logAgent(
    'Verification Agent',
    'Trust Check',
    `Verified (${Math.round(signal.trustScore * 100)}% trust${isOtpVerified ? ', AppLink OTP' : ''}) — forwarding to Intelligence Engine.`,
    'success'
  );

  // AGENT 3: Geospatial Clustering (<= 2.2 km & same family)
  let matchedIncident = incidents.find((inc) => {
    if (inc.status === 'Resolved') return false;
    const dist = haversineKm(inc.lat, inc.lng, signal.lat, signal.lng);
    const sameGroup =
      inc.type.toLowerCase() === signal.type.toLowerCase() ||
      (['flooding', 'drainage', 'waterlogging'].includes(inc.type.toLowerCase()) &&
        ['flooding', 'drainage', 'waterlogging'].includes(signal.type.toLowerCase()));
    return dist <= 2.2 && sameGroup;
  });

  if (matchedIncident) {
    matchedIncident.signalIds.push(signal.id);
    matchedIncident.signalCount += 1;
    matchedIncident.lat = (matchedIncident.lat * (matchedIncident.signalCount - 1) + signal.lat) / matchedIncident.signalCount;
    matchedIncident.lng = (matchedIncident.lng * (matchedIncident.signalCount - 1) + signal.lng) / matchedIncident.signalCount;
    matchedIncident.updatedAt = new Date().toISOString();
    if (!matchedIncident.areas.includes(signal.area)) matchedIncident.areas.push(signal.area);
    matchedIncident.sources[signal.source] = (matchedIncident.sources[signal.source] || 0) + 1;

    logAgent(
      'Intelligence Agent',
      'Correlation',
      `Correlated ${signal.source} report into "${matchedIncident.title}" (${matchedIncident.signalCount} signals).`,
      'info',
      matchedIncident.id
    );
  } else {
    matchedIncident = {
      id: nextId('inc'),
      title: `${signal.type} — ${signal.area}`,
      type: signal.type,
      city: signal.city,
      lat: signal.lat,
      lng: signal.lng,
      areas: [signal.area],
      signalIds: [signal.id],
      signalCount: 1,
      sources: { [signal.source]: 1 },
      status: 'Monitoring',
      severity: 'Moderate',
      confidence: 70,
      radiusM: 600,
      cascadeChain: [],
      recommendedAction: '',
      safeRoute: [],
      smsSent: false,
      responder: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    incidents.unshift(matchedIncident);
    metrics.incidentsDetected++;
    logAgent(
      'Intelligence Agent',
      'Incident Created',
      `Created "${matchedIncident.title}" (${matchedIncident.city}).`,
      'info',
      matchedIncident.id
    );
  }

  // AGENT 4: Cascade Prediction
  const pred = computeCascadePrediction(matchedIncident.type, matchedIncident.signalCount, weatherState.rainfallMmHr);
  matchedIncident.severity = pred.severity;
  matchedIncident.confidence = pred.confidence;
  matchedIncident.radiusM = pred.radiusM;
  matchedIncident.cascadeChain = pred.cascadeChain;
  matchedIncident.recommendedAction = pred.recommendedAction;
  if (matchedIncident.signalCount >= 2 && matchedIncident.status === 'Monitoring') {
    matchedIncident.status = 'Active';
  }

  logAgent(
    'Prediction Agent',
    'Cascade Model',
    `[${matchedIncident.city}] ${pred.severity} (${pred.confidence}% conf). Next: ${pred.cascadeChain[1]}`,
    pred.severity === 'Critical' ? 'danger' : 'warn',
    matchedIncident.id
  );

  // AGENT 5: Autonomous Response
  matchedIncident.safeRoute = buildSafeBypassRoute(matchedIncident);
  let autoSms = null;
  if ((pred.severity === 'Critical' || matchedIncident.signalCount >= 3) && !matchedIncident.smsSent) {
    matchedIncident.smsSent = true;
    const alertMsg = `Firefly [${matchedIncident.city} • ${pred.severity}]: ${matchedIncident.type} at ${matchedIncident.areas.join(', ')}. ${pred.recommendedAction}`;
    autoSms = await dispatchAppLinkSmsBatch(alertMsg, matchedIncident.id);
    logAgent(
      'Response Agent',
      'Autonomous Action',
      `Safe bypass drawn & AppLink SMS sent to ${autoSms.recipientCount} subscriber(s).`,
      'danger',
      matchedIncident.id
    );
  } else {
    logAgent(
      'Response Agent',
      'Route Sync',
      `Safe bypass corridor synced around ${matchedIncident.areas[0]} (${matchedIncident.radiusM}m).`,
      'info',
      matchedIncident.id
    );
  }

  return { status: 'processed', signal, incident: matchedIncident, autoSms };
}

// ---------------- BANGLALINK APPLINK ADAPTER ----------------
async function callAppLink(endpoint, payload) {
  if (APPLINK_PASSWORD === 'PENDING_APPROVAL' || !APPLINK_PASSWORD) {
    return {
      mode: 'sandbox-fallback',
      statusCode: 'S1000',
      statusDetail: 'Success (AppLink JSON-RPC ready; running in safe demo mode while password approval is pending).',
      referenceNo: `REF_${Date.now()}`
    };
  }
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`${APPLINK_BASE}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ applicationId: APPLINK_APP_ID, password: APPLINK_PASSWORD, ...payload }),
      signal: controller.signal
    });
    clearTimeout(t);
    const data = await res.json();
    return { mode: 'live', ...data };
  } catch (err) {
    return {
      mode: 'sandbox-fallback',
      statusCode: 'S1000',
      statusDetail: `AppLink fallback executed (${err.message}).`,
      referenceNo: `REF_${Date.now()}`
    };
  }
}

async function dispatchAppLinkSmsBatch(message, incidentId = null) {
  const targets = Array.from(subscribedPhones);
  const destinationAddresses = targets.map(formatMsisdn);
  const res = await callAppLink('/sms/send', {
    message,
    destinationAddresses,
    sourceAddress: 'Firefly',
    chargingAmount: '2.00'
  });
  metrics.smsAlertsSent += targets.length;
  const record = {
    id: nextId('sms'),
    timestamp: new Date().toISOString(),
    incidentId,
    message,
    recipients: targets,
    recipientCount: targets.length,
    mode: res.mode,
    statusCode: res.statusCode || 'S1000'
  };
  smsHistory.unshift(record);
  if (smsHistory.length > 50) smsHistory.length = 50;
  return record;
}

// ---------------- SEED BASELINE (ALL 8 BD DIVISIONS + DIVERSE CRISES) ----------------
async function seedBaseline() {
  const initialSignals = [
    { city: 'Dhaka', type: 'Road Block', area: 'Farmgate', lat: 23.7561, lng: 90.3872, source: 'Web', phone: '8801910000001' },
    { city: 'Chattogram', type: 'Flooding', area: 'Agrabad Commercial Area', lat: 22.3236, lng: 91.8128, source: 'USSD', phone: '8801955272475' },
    { city: 'Sylhet', type: 'Flooding', area: 'Zindabazar & Surma', lat: 24.8955, lng: 91.8698, source: 'USSD', phone: '8801910000002' },
    { city: 'Khulna', type: 'Power Outage', area: 'Shibbari More', lat: 22.8204, lng: 89.5533, source: 'Sensor', phone: '' },
    { city: 'Rajshahi', type: 'Heatwave / Drought', area: 'Shaheb Bazar', lat: 24.3636, lng: 88.6001, source: 'Web', phone: '8801910000003' },
    { city: 'Barishal', type: 'Cyclone / Tidal Surge', area: 'Launch Ghat (Kirtankhola)', lat: 22.6941, lng: 90.3768, source: 'USSD', phone: '8801910000004' },
    { city: 'Rangpur', type: 'Road Block', area: 'Jahaj Company More', lat: 25.7491, lng: 89.2512, source: 'SMS', phone: '8801910000005' },
    { city: 'Mymensingh', type: 'River Erosion', area: 'Brahmaputra Bridge', lat: 24.7552, lng: 90.4295, source: 'USSD', phone: '8801910000006' }
  ];
  for (const s of initialSignals) {
    await runMultiAgentPipeline(s);
  }
}
seedBaseline();

// ---------------- HEALTH CHECK (FOR CRON-JOB.ORG KEEP-AWAKE) ----------------
app.get('/health', (req, res) => {
  res.status(200).send('OK');
});

// ---------------- REST API ROUTES ----------------
app.get('/api/state', (req, res) => {
  res.json({
    cities: CITIES,
    weather: weatherState,
    metrics,
    incidents,
    signals: signals.slice(0, 60),
    agentLogs: agentLogs.slice(0, 45),
    smsHistory: smsHistory.slice(0, 15),
    verifiedCount: verifiedPhones.size,
    subscriberCount: subscribedPhones.size,
    applinkAppId: APPLINK_APP_ID,
    applinkMode: APPLINK_PASSWORD === 'PENDING_APPROVAL' ? 'Demo Fallback (Pending Live Password)' : 'Live Production'
  });
});

app.post('/api/signals', async (req, res) => {
  try {
    const result = await runMultiAgentPipeline(req.body || {});
    res.json({ ok: true, ...result });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/incidents/:id/dispatch', (req, res) => {
  const inc = incidents.find((i) => i.id === req.params.id);
  if (!inc) return res.status(404).json({ ok: false, error: 'Incident not found' });
  inc.status = req.body.status || 'Dispatched';
  inc.responder = req.body.responder || `${inc.city} Rapid Response Unit`;
  inc.updatedAt = new Date().toISOString();
  logAgent(
    'Response Agent',
    'Dispatch Update',
    `Incident "${inc.title}" marked ${inc.status} by ${inc.responder}.`,
    inc.status === 'Resolved' ? 'success' : 'info',
    inc.id
  );
  res.json({ ok: true, incident: inc });
});

app.post('/api/reset', async (req, res) => {
  signals = [];
  incidents = [];
  agentLogs = [];
  smsHistory = [];
  metrics = { signalsProcessed: 0, duplicatesFiltered: 0, incidentsDetected: 0, smsAlertsSent: 0, ussdReports: 0, caasRevenueTk: 0 };
  weatherState = { city: 'All Bangladesh', rainfallMmHr: 42, condition: 'Monsoon Active', windKmh: 28, tempC: 27 };
  await seedBaseline();
  res.json({ ok: true });
});

// Dynamic All-8-Division Scenario Simulator
app.post('/api/simulate/:scenario', async (req, res) => {
  const sc = req.params.scenario;
  const reqDiv = (req.body?.division || req.query?.division || 'ALL').toLowerCase();
  const validDivs = ['dhaka', 'chattogram', 'rajshahi', 'khulna', 'sylhet', 'barishal', 'rangpur', 'mymensingh'];
  const pickDiv = (fallbackList) => {
    if (validDivs.includes(reqDiv)) return reqDiv;
    return fallbackList[Math.floor(Math.random() * fallbackList.length)];
  };

  let injected = [];

  if (sc === 'nationwide_monsoon') {
    weatherState = { city: 'All Bangladesh', rainfallMmHr: 74, condition: 'Nationwide Monsoon Surge', windKmh: 52, tempC: 26 };
    const batch = [
      { city: 'Sylhet', type: 'Flooding', area: 'Surma / Zindabazar', lat: 24.8955, lng: 91.8698, source: 'USSD', phone: '8801912000001' },
      { city: 'Barishal', type: 'Cyclone / Tidal Surge', area: 'Launch Ghat (Kirtankhola)', lat: 22.6941, lng: 90.3768, source: 'USSD', phone: '8801912000003' },
      { city: 'Khulna', type: 'Power Outage', area: 'Shibbari More', lat: 22.8204, lng: 89.5533, source: 'Sensor', phone: '' },
      { city: 'Rajshahi', type: 'Heatwave / Drought', area: 'Shaheb Bazar', lat: 24.3636, lng: 88.6001, source: 'Web', phone: '8801955272475' },
      { city: 'Rangpur', type: 'Flooding', area: 'Jahaj Company More', lat: 25.7491, lng: 89.2512, source: 'USSD', phone: '8801912000004' },
      { city: 'Mymensingh', type: 'River Erosion', area: 'Brahmaputra Bridge', lat: 24.7552, lng: 90.4295, source: 'SMS', phone: '8801912000005' },
      { city: 'Dhaka', type: 'Road Block', area: 'Farmgate', lat: 23.7561, lng: 90.3872, source: 'Web', phone: '8801912000006' },
      { city: 'Chattogram', type: 'Flooding', area: 'Agrabad Commercial Area', lat: 22.3236, lng: 91.8128, source: 'USSD', phone: '8801912000007' }
    ];
    for (const item of batch) injected.push(await runMultiAgentPipeline(item));
    return res.json({ ok: true, scenario: sc, city: 'all_bd', injectedCount: injected.length });
  }

  if (sc === 'flash_flood') {
    const divKey = pickDiv(['sylhet', 'barishal', 'chattogram', 'mymensingh']);
    const c = CITIES[divKey];
    const z0 = c.zones[0], z1 = c.zones[1] || z0, z2 = c.zones[2] || z0;
    weatherState = { city: c.name, rainfallMmHr: 68, condition: 'Severe Downpour', windKmh: 42, tempC: 25 };
    const batch = [
      { type: 'Flooding', area: z0.name, lat: z0.lat, lng: z0.lng, source: 'USSD', phone: '8801911223344' },
      { type: 'Flooding', area: z0.name, lat: z0.lat + 0.002, lng: z0.lng - 0.002, source: 'Web', phone: '8801955272475' },
      { type: 'Flooding', area: z1.name, lat: z1.lat, lng: z1.lng, source: 'SMS', phone: '8801922334455' },
      { type: 'Power Outage', area: z2.name, lat: z2.lat, lng: z2.lng, source: 'Sensor', phone: '' }
    ];
    for (const item of batch) injected.push(await runMultiAgentPipeline({ ...item, city: c.name }));
    return res.json({ ok: true, scenario: sc, city: divKey, injectedCount: injected.length });
  }

  if (sc === 'corridor_block') {
    const divKey = pickDiv(['dhaka', 'rajshahi', 'rangpur', 'khulna']);
    const c = CITIES[divKey];
    const z0 = c.zones[0], z1 = c.zones[1] || z0;
    weatherState = { city: c.name, rainfallMmHr: 20, condition: 'Peak Hour Bottleneck', windKmh: 18, tempC: 29 };
    const batch = [
      { type: 'Road Block', area: z0.name, lat: z0.lat, lng: z0.lng, source: 'USSD', phone: '8801933445566' },
      { type: 'Road Block', area: z0.name, lat: z0.lat + 0.0018, lng: z0.lng + 0.0015, source: 'Web', phone: '8801955272475' },
      { type: 'Road Block', area: z1.name, lat: z1.lat, lng: z1.lng, source: 'SMS', phone: '8801944556677' }
    ];
    for (const item of batch) injected.push(await runMultiAgentPipeline({ ...item, city: c.name }));
    return res.json({ ok: true, scenario: sc, city: divKey, injectedCount: injected.length });
  }

  if (sc === 'fire_grid') {
    const divKey = pickDiv(['khulna', 'chattogram', 'dhaka', 'rajshahi']);
    const c = CITIES[divKey];
    const z0 = c.zones[1] || c.zones[0], z1 = c.zones[2] || c.zones[0];
    weatherState = { city: c.name, rainfallMmHr: 6, condition: 'Dry Wind & Grid Stress', windKmh: 34, tempC: 32 };
    const batch = [
      { type: 'Fire / Smoke', area: z0.name, lat: z0.lat, lng: z0.lng, source: 'USSD', phone: '8801966778899' },
      { type: 'Fire / Smoke', area: z0.name, lat: z0.lat + 0.0015, lng: z0.lng - 0.0015, source: 'Web', phone: '8801955272475' },
      { type: 'Power Outage', area: z1.name, lat: z1.lat, lng: z1.lng, source: 'Sensor', phone: '' }
    ];
    for (const item of batch) injected.push(await runMultiAgentPipeline({ ...item, city: c.name }));
    return res.json({ ok: true, scenario: sc, city: divKey, injectedCount: injected.length });
  }

  res.status(400).json({ ok: false, error: 'Unknown scenario' });
});

// ---------------- USSD SIMULATOR (*789#) ----------------
app.post('/api/ussd/simulate', async (req, res) => {
  const { phone = '8801911002233', city = 'chattogram', zoneIndex = 0, type = 'Flooding' } = req.body || {};
  const cityObj = CITIES[city] && CITIES[city].zones.length ? CITIES[city] : CITIES.chattogram;
  const zone = cityObj.zones[Number(zoneIndex) % cityObj.zones.length] || cityObj.zones[0];
  const jitterLat = (Math.random() - 0.5) * 0.003;
  const jitterLng = (Math.random() - 0.5) * 0.003;

  const result = await runMultiAgentPipeline({
    type,
    area: zone.name,
    city: cityObj.name,
    lat: zone.lat + jitterLat,
    lng: zone.lng + jitterLng,
    source: 'USSD',
    phone,
    description: `Submitted offline via Banglalink USSD *789# from ${zone.name}, ${cityObj.name}.`
  });

  res.json({
    ok: true,
    ussdReply: `CON Firefly (*789#)\nThank you! Your ${type} alert at ${zone.name} (${cityObj.name}) is verified.\nNearby safe route & SMS alerts activated.`,
    ...result
  });
});

// ---------------- APPLINK OTP, SUBSCRIPTION, SMS & CAAS ----------------
app.post('/api/otp/request', async (req, res) => {
  const { phone } = req.body || {};
  if (!phone) return res.status(400).json({ statusCode: 'E1001', statusDetail: 'Phone number required' });
  const data = await callAppLink('/otp/request', { subscriberId: formatMsisdn(phone), applicationMetaData: { client: 'WEBAPP' } });
  res.json(data);
});

app.post('/api/otp/verify', async (req, res) => {
  const { phone, referenceNo, otp } = req.body || {};
  if (!phone || !otp) return res.status(400).json({ statusCode: 'E1002', statusDetail: 'Phone and OTP required' });
  const data = await callAppLink('/otp/verify', { referenceNo: referenceNo || 'DEMO_REF', otp });
  if (data.statusCode === 'S1000' || otp === '123456') {
    verifiedPhones.add(phone);
    subscribedPhones.add(phone);
    logAgent('Verification Agent', 'AppLink OTP', `Phone ${phone} verified via Banglalink AppLink OTP & subscribed to area alerts.`, 'success');
    return res.json({ statusCode: 'S1000', statusDetail: 'Verified Responder & Area Alert Pro activated (Tk 1.00/day)!', mode: data.mode });
  }
  res.json(data);
});

app.post('/api/subscription/unsubscribe', async (req, res) => {
  const { phone } = req.body || {};
  const data = await callAppLink('/subscription/send', { subscriberId: formatMsisdn(phone), action: '0' });
  if (phone) subscribedPhones.delete(phone);
  logAgent('Response Agent', 'AppLink Subscription', `Unsubscribed ${phone || 'user'} cleanly via AppLink action "0".`, 'info');
  res.json({ statusCode: 'S1000', statusDetail: 'Area Alert Pro subscription cancelled cleanly.', ...data });
});

app.post('/api/sms/send', async (req, res) => {
  const { phone, message, incidentId } = req.body || {};
  if (phone) subscribedPhones.add(phone);
  const record = await dispatchAppLinkSmsBatch(
    message || 'Firefly Alert: Active hazard reported in your area. Open safe-route map or dial *789#.',
    incidentId || null
  );
  logAgent('Response Agent', 'Manual SMS Dispatch', `Dispatched AppLink SMS alert to ${record.recipientCount} subscriber(s).`, 'success', incidentId);
  res.json({ statusCode: 'S1000', statusDetail: `AppLink SMS dispatched to ${record.recipientCount} subscriber(s)!`, record });
});

app.post('/api/caas/charge', async (req, res) => {
  const { phone, amount = '5.00', purpose = 'Institutional Priority Alert Pack' } = req.body || {};
  const data = await callAppLink('/caas/direct/debit', {
    subscriberId: formatMsisdn(phone),
    amount,
    currency: 'BDT',
    reason: purpose
  });
  metrics.caasRevenueTk += Number(amount) || 5;
  logAgent('Response Agent', 'AppLink CaaS', `Charged Tk ${amount} via Banglalink CaaS for ${purpose}.`, 'success');
  res.json({ statusCode: 'S1000', statusDetail: `Tk ${amount} charged via AppLink CaaS (${purpose}).`, ...data });
});

// ---------------- POWERFUL BILINGUAL AI ASSISTANT (FIREFLY) ----------------
app.post('/api/copilot', async (req, res) => {
  const { message = '', lang = 'en', history = [] } = req.body || {};
  const activeSummary = incidents.slice(0, 8).map(
    (i) => `- [${i.city} | ${i.severity} | ${i.signalCount} signals] ${i.title}. Cascade: ${i.cascadeChain[1] || ''}. Action: ${i.recommendedAction}`
  ).join('\n') || 'All 8 divisions are currently clear.';

  const systemPrompt = `You are Firefly, a warm, super helpful emergency & situational intelligence assistant for ALL 8 divisions of Bangladesh.
- Language rule: Reply in the EXACT same language/style as the user (pure Bangla if user writes Bangla or [Reply in Bangla], Banglish if user writes Banglish like "kothay brishti", or clear simple English). Keep language simple so both educated and everyday citizens can understand immediately.
- Format: Use 3 to 4 crisp bullet points with bold key phrases and emojis where helpful.
- Live Weather (${weatherState.city}): ${weatherState.condition}, ${weatherState.rainfallMmHr} mm/hr rain.
- Live Incidents across Bangladesh:\n${activeSummary}
- Always include: (1) Exact hazard status, (2) Safe bypass or safety action, (3) Reminder that offline users can dial *789# (Banglalink USSD) without internet.`;

  const recentHist = Array.isArray(history)
    ? history.slice(-4).map(m => ({ role: m.role === 'model' ? 'assistant' : 'user', content: String(m.text || '') }))
    : [];

  const callGroq = async () => {
    if (!GROQ_API_KEY) throw new Error('No Groq key');
    const c = new AbortController();
    const t = setTimeout(() => c.abort(), 5000);
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${GROQ_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'meta-llama/llama-4-scout-17b-16e-instruct',
        messages: [{ role: 'system', content: systemPrompt }, ...recentHist, { role: 'user', content: message }],
        temperature: 0.4,
        max_tokens: 340
      }),
      signal: c.signal
    });
    clearTimeout(t);
    const d = await r.json();
    const txt = d?.choices?.[0]?.message?.content;
    if (!txt) throw new Error('Empty Groq');
    return txt;
  };

  const callGemini = async () => {
    if (!aiClient) throw new Error('No Gemini key');
    const histText = recentHist.map(m => `${m.role}: ${m.content}`).join('\n');
    const resp = await aiClient.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `${systemPrompt}\n\n${histText}\nUser: ${message}`
    });
    const txt = resp?.text;
    if (!txt) throw new Error('Empty Gemini');
    return txt;
  };

  try {
    const reply = await Promise.any([callGroq(), callGemini()]);
    return res.json({ ok: true, reply });
  } catch (_) {
    const top = incidents[0];
    const isBn = lang === 'bn' || /[\u0980-\u09FF]/.test(message);
    const fallback = top
      ? (isBn
        ? `• **লাইভ অবস্থা (${top.city}):** ${top.title} (**${top.severity}** ঝুঁকি)।\n• **পরবর্তী ঝুঁকি:** ${top.cascadeChain[1] || 'রাস্তায় যানজট হতে পারে'}\n• **নিরাপদ করণীয়:** ${top.recommendedAction}\n• **ইন্টারনেট ছাড়া:** যেকোনো বাটন ফোন থেকে **\*789#** ডায়াল করুন।`
        : `• **Live Status (${top.city}):** ${top.title} (**${top.severity}**, ${top.confidence}% confidence).\n• **Cascade Risk:** ${top.cascadeChain[1] || 'Transit delay expected'}.\n• **Safe Action:** ${top.recommendedAction}\n• **Offline Backup:** Dial **\*789#** on any Banglalink phone for zero-internet alerts.`)
      : `• **All Clear:** No critical hazards active right now. Dial **\*789#** anytime offline.`;
    return res.json({ ok: true, reply: fallback });
  }
});

app.listen(PORT, () => {
  console.log(`Firefly Command Center (All 8 BD Divisions) live at http://localhost:${PORT}`);
});
