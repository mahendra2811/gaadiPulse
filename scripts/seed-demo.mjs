import { createHash } from "node:crypto";
import { stdin, stdout } from "node:process";
import { createClient } from "@supabase/supabase-js";

const DEMO_USER_ID = "3d12286c-36c9-4387-b73f-3fb833281be0";
const DEMO_EMAIL = "demo2@test.com";
const PROJECT_REF = "pamuveulonnbjocfprxh";
const SEED_VERSION = "gaadipulse-demo-2026-01-2026-11-v2";
const DAY_MS = 86_400_000;
const PERIOD_DAYS = 334;
// 1 January 2026, 00:00 in Asia/Kolkata.
const PERIOD_START = Date.UTC(2025, 11, 31, 18, 30);

const vehicles = [
  {
    key: "super-splendor",
    nickname: "Super Splendor",
    category: "two_wheeler",
    subtype: "motorcycle",
    brand: "Hero",
    model: "Super Splendor XTEC 2025",
    model_year: "2025",
    energy_type: "PETROL",
    meter_mode: "KM",
    opening: 4800,
    monthlyUsage: [740, 680, 850, 920, 780, 710, 610, 650, 820, 980, 900],
    efficiency: 58,
    capacity: 12,
    openingFuel: 11.4,
    fuelCount: 55,
    expenseCount: 24,
    noMeterExpenses: 0,
    meterCount: 110,
    reminderCount: 7,
    documentCount: 4,
    fuelKind: "PETROL",
    expenseWeights: [
      "PARKING",
      "WASH",
      "REPAIR",
      "SERVICE",
      "PARKING",
      "WASH",
      "OTHER",
      "TYRES",
      "ACCESSORIES",
    ],
    expenseBands: {
      SERVICE: [500, 1600],
      REPAIR: [100, 900],
      TYRES: [1200, 2600],
      BATTERY: [1000, 2400],
      INSURANCE: [1250, 2500],
      DOCUMENTS: [100, 800],
      TOLL: [50, 250],
      PARKING: [20, 120],
      WASH: [80, 180],
      ACCESSORIES: [150, 1200],
      OTHER: [100, 700],
    },
    payments: ["UPI", "CASH", "UPI", "CARD", "CASH"],
    stations: ["Demo Fuel Station A", "Demo Fuel Station B"],
    reminderTopics: [
      "Routine service",
      "Insurance renewal",
      "PUC renewal",
      "Chain lubrication",
    ],
    documentTypes: ["INSURANCE", "RC", "PUC", "OTHER"],
  },
  {
    key: "swift",
    nickname: "Swift",
    category: "four_wheeler",
    subtype: "hatchback",
    brand: "Maruti Suzuki",
    model: "Swift ZXi AMT 2024",
    model_year: "2024",
    energy_type: "PETROL",
    meter_mode: "KM",
    opening: 18500,
    monthlyUsage: [
      1150, 980, 1350, 1420, 1500, 1280, 1050, 1180, 1320, 1580, 1460,
    ],
    efficiency: 17,
    capacity: 37,
    openingFuel: 35.2,
    fuelCount: 44,
    expenseCount: 60,
    noMeterExpenses: 5,
    meterCount: 90,
    reminderCount: 9,
    documentCount: 5,
    fuelKind: "PETROL",
    expenseWeights: [
      "TOLL",
      "PARKING",
      "WASH",
      "TOLL",
      "SERVICE",
      "PARKING",
      "REPAIR",
      "TOLL",
      "ACCESSORIES",
      "OTHER",
      "TYRES",
    ],
    expenseBands: {
      SERVICE: [1800, 6500],
      REPAIR: [500, 4500],
      TYRES: [3500, 10000],
      BATTERY: [4500, 9000],
      INSURANCE: [9000, 18000],
      DOCUMENTS: [200, 1800],
      TOLL: [100, 850],
      PARKING: [30, 250],
      WASH: [250, 700],
      ACCESSORIES: [400, 5000],
      OTHER: [200, 2000],
    },
    payments: ["UPI", "CARD", "UPI", "CASH", "BANK"],
    stations: ["Demo City Petrol Pump", "Demo Highway Fuel Stop"],
    reminderTopics: [
      "Routine service",
      "Insurance renewal",
      "PUC renewal",
      "Tyre rotation",
    ],
    documentTypes: ["INSURANCE", "RC", "PUC", "OTHER", "INSURANCE"],
  },
  {
    key: "nexon-ev",
    nickname: "Nexon EV",
    category: "four_wheeler",
    subtype: "compact_suv",
    brand: "Tata Motors",
    model: "Nexon EV 45 2025",
    model_year: "2025",
    energy_type: "ELECTRIC",
    meter_mode: "KM",
    opening: 12400,
    monthlyUsage: [
      1250, 1100, 1450, 1600, 1720, 1450, 1250, 1380, 1510, 1780, 1630,
    ],
    efficiency: 7.5,
    capacity: 45,
    openingFuel: 22.5,
    fuelCount: 99,
    expenseCount: 42,
    noMeterExpenses: 5,
    meterCount: 90,
    reminderCount: 7,
    documentCount: 3,
    fuelKind: "ELECTRIC",
    expenseWeights: [
      "PARKING",
      "WASH",
      "SERVICE",
      "PARKING",
      "TYRES",
      "ACCESSORIES",
      "OTHER",
      "REPAIR",
    ],
    expenseBands: {
      SERVICE: [900, 4000],
      REPAIR: [500, 4500],
      TYRES: [5000, 15000],
      BATTERY: [1000, 5000],
      INSURANCE: [18000, 35000],
      DOCUMENTS: [200, 1800],
      TOLL: [100, 850],
      PARKING: [30, 250],
      WASH: [300, 800],
      ACCESSORIES: [500, 5000],
      OTHER: [200, 2000],
    },
    payments: ["BANK", "UPI", "BANK", "UPI", "CARD"],
    stations: ["Demo Home AC Charger", "Demo Public DC Charger"],
    reminderTopics: [
      "EV inspection",
      "Insurance renewal",
      "Tyre rotation",
      "Cabin filter check",
    ],
    documentTypes: ["INSURANCE", "RC", "OTHER"],
  },
  {
    key: "scorpio",
    nickname: "Scorpio",
    category: "four_wheeler",
    subtype: "suv",
    brand: "Mahindra",
    model: "Scorpio N Z8 Diesel AT 2024",
    model_year: "2024",
    energy_type: "DIESEL",
    meter_mode: "KM",
    opening: 32680,
    monthlyUsage: [
      1450, 1380, 1850, 2200, 2350, 1750, 1420, 1580, 1920, 2450, 2180,
    ],
    efficiency: 11,
    capacity: 57,
    openingFuel: 54.2,
    partialFillRatio: 0.8,
    fuelCount: 55,
    expenseCount: 66,
    noMeterExpenses: 7,
    meterCount: 90,
    reminderCount: 10,
    documentCount: 5,
    fuelKind: "DIESEL",
    expenseWeights: [
      "TOLL",
      "PARKING",
      "WASH",
      "SERVICE",
      "REPAIR",
      "TOLL",
      "TYRES",
      "ACCESSORIES",
      "OTHER",
      "DOCUMENTS",
    ],
    expenseBands: {
      SERVICE: [5000, 15000],
      REPAIR: [1000, 12000],
      TYRES: [7000, 24000],
      BATTERY: [6000, 14000],
      INSURANCE: [20000, 40000],
      DOCUMENTS: [300, 2500],
      TOLL: [150, 1200],
      PARKING: [40, 350],
      WASH: [350, 900],
      ACCESSORIES: [500, 8000],
      OTHER: [300, 4000],
    },
    payments: ["UPI", "CARD", "BANK", "UPI", "CASH"],
    stations: ["Demo NCR Diesel Pump", "Demo Highway Fuel Stop"],
    reminderTopics: [
      "Routine service",
      "Insurance renewal",
      "PUC renewal",
      "Tyre inspection",
    ],
    documentTypes: ["INSURANCE", "RC", "PUC", "OTHER", "INSURANCE"],
  },
  {
    key: "heavy-truck",
    nickname: "Heavy Truck",
    category: "commercial",
    subtype: "heavy_truck",
    brand: "Tata Motors",
    model: "Signa 3523.T 2024",
    model_year: "2024",
    energy_type: "DIESEL",
    meter_mode: "KM",
    opening: 142000,
    monthlyUsage: [
      7200, 6500, 8100, 7800, 7400, 6800, 5600, 6100, 7500, 8900, 8200,
    ],
    efficiency: 3.3,
    capacity: 365,
    openingFuel: 255.5,
    fuelCount: 137,
    expenseCount: 90,
    noMeterExpenses: 14,
    meterCount: 95,
    reminderCount: 16,
    documentCount: 9,
    fuelKind: "DIESEL",
    expenseWeights: [
      "TOLL",
      "TOLL",
      "TAX_PERMIT",
      "PARKING",
      "TOLL",
      "SERVICE",
      "TOLL",
      "REPAIR",
      "DOCUMENTS",
      "TOLL",
      "TYRES",
      "OTHER",
      "WASH",
    ],
    expenseBands: {
      SERVICE: [8500, 30000],
      REPAIR: [1000, 30000],
      TYRES: [20000, 80000],
      BATTERY: [12000, 30000],
      INSURANCE: [35000, 90000],
      DOCUMENTS: [1000, 15000],
      TAX_PERMIT: [3000, 40000],
      TOLL: [400, 2600],
      PARKING: [100, 800],
      WASH: [500, 1500],
      ACCESSORIES: [500, 10000],
      OTHER: [500, 8000],
      FINE: [500, 5000],
    },
    payments: ["CARD", "BANK", "UPI", "CARD", "BANK"],
    stations: ["Demo Highway Diesel Stop A", "Demo Highway Diesel Stop B"],
    reminderTopics: [
      "Routine service",
      "Fitness renewal",
      "Permit renewal",
      "Insurance renewal",
      "PUC renewal",
      "Tyre inspection",
    ],
    documentTypes: [
      "INSURANCE",
      "RC",
      "PUC",
      "PERMIT",
      "FITNESS",
      "TAX",
      "LOAN",
      "OTHER",
      "INSURANCE",
    ],
  },
  {
    key: "jcb-3dx",
    nickname: "JCB Backhoe Loader",
    category: "heavy_machinery",
    subtype: "backhoe_loader",
    brand: "JCB",
    model: "3DX Stage V 2025",
    model_year: "2025",
    energy_type: "DIESEL",
    meter_mode: "HOURS",
    opening: 1850,
    monthlyUsage: [155, 150, 185, 190, 175, 145, 110, 120, 160, 195, 180],
    efficiency: 4.5,
    capacity: 128,
    openingFuel: 89.6,
    fuelCount: 143,
    expenseCount: 86,
    noMeterExpenses: 10,
    meterCount: 90,
    reminderCount: 11,
    documentCount: 5,
    fuelKind: "DIESEL",
    expenseWeights: [
      "SERVICE",
      "REPAIR",
      "SERVICE",
      "ACCESSORIES",
      "OTHER",
      "TYRES",
      "WASH",
      "REPAIR",
      "BATTERY",
    ],
    expenseBands: {
      SERVICE: [5000, 22000],
      REPAIR: [1000, 18000],
      TYRES: [15000, 60000],
      BATTERY: [8000, 22000],
      INSURANCE: [25000, 65000],
      DOCUMENTS: [500, 6000],
      TAX_PERMIT: [1000, 12000],
      TOLL: [100, 600],
      PARKING: [30, 200],
      WASH: [500, 1500],
      ACCESSORIES: [500, 10000],
      OTHER: [500, 7000],
    },
    payments: ["BANK", "CASH", "UPI", "BANK", "CASH"],
    stations: ["Demo Site Diesel Supplier", "Demo Machinery Fuel Stop"],
    reminderTopics: [
      "Scheduled service",
      "Hydraulic inspection",
      "Filter replacement",
      "Insurance renewal",
      "Hour-based service",
    ],
    documentTypes: ["INSURANCE", "RC", "PERMIT", "FITNESS", "OTHER"],
  },
];

const priceChanges = [-150, -90, -50, 0, 70, 120, 30, -20, 60, -40, 0];
const dieselChanges = [-120, -80, -50, 0, 50, 80, 20, -40, 40, -20, 0];
const expenseKinds = new Set(["SERVICE", "REPAIR", "TYRES", "BATTERY"]);

function stableHash(value) {
  return createHash("sha256").update(`${SEED_VERSION}:${value}`).digest();
}

function stableUuid(value) {
  const bytes = createHash("sha1")
    .update(`${SEED_VERSION}:${value}`)
    .digest()
    .subarray(0, 16);
  bytes[6] = (bytes[6] & 0x0f) | 0x50;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function unitRandom(value) {
  return stableHash(value).readUInt32BE(0) / 0xffffffff;
}

function roundTo(value, places = 4) {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}

function rupeesToMinor(rupees) {
  return Math.round(rupees * 100);
}

function timestampAt(position) {
  return new Date(PERIOD_START + position * DAY_MS).toISOString();
}

function monthlyUsageAt(config, position) {
  let remaining = Math.max(0, Math.min(position, PERIOD_DAYS));
  let total = 0;
  for (let month = 0; month < config.monthlyUsage.length; month += 1) {
    const days = new Date(Date.UTC(2026, month + 1, 0)).getUTCDate();
    const used = Math.min(remaining, days);
    total += config.monthlyUsage[month] * (used / days);
    remaining -= used;
    if (remaining <= 0) break;
  }
  return total;
}

function meterValue(config, position) {
  const result = config.opening + monthlyUsageAt(config, position);
  return config.meter_mode === "HOURS"
    ? roundTo(result, 3)
    : Math.round(result);
}

function streamEvents(config, stream, count, phase) {
  const events = [];
  for (let index = 0; index < count; index += 1) {
    const spread = ((index + 0.5) * PERIOD_DAYS) / count;
    const jitter =
      (unitRandom(`${config.key}:${stream}:${index}`) - 0.5) * 0.12;
    const position = Math.max(
      0.02,
      Math.min(PERIOD_DAYS - 0.02, spread + jitter + phase),
    );
    events.push({
      config,
      stream,
      index,
      position,
      eventAt: timestampAt(position),
    });
  }
  return events;
}

function buildTimeline(config) {
  return [
    ...streamEvents(config, "fuel", config.fuelCount, 0),
    ...streamEvents(config, "expense", config.expenseCount, 0.13),
    ...streamEvents(config, "meter", config.meterCount, 0.26),
  ].sort((a, b) => a.position - b.position || a.stream.localeCompare(b.stream));
}

function nextExpenseCategory(config, index) {
  if (index === Math.floor(config.expenseCount * 0.72)) return "INSURANCE";
  if (config.key === "heavy-truck" && index % 29 === 0) return "TAX_PERMIT";
  return config.expenseWeights[index % config.expenseWeights.length];
}

function expenseAmount(config, category, index) {
  const [min, max] = config.expenseBands[category] ?? [250, 2500];
  const variation = unitRandom(`${config.key}:expense-amount:${index}`);
  return rupeesToMinor(Math.round(min + variation * (max - min)));
}

function localFutureDate(index, offset = 0) {
  const base = Date.UTC(2026, 11, 1, 3, 30); // 1 Dec 2026, 09:00 IST
  return new Date(base + (index + offset) * 9 * DAY_MS).toISOString();
}

function hiddenPassword() {
  if (!stdin.isTTY || typeof stdin.setRawMode !== "function") {
    throw new Error(
      "Run this command in an interactive terminal to enter the password safely.",
    );
  }
  return new Promise((resolve, reject) => {
    stdout.write("Demo account password (input hidden): ");
    stdin.setRawMode(true);
    stdin.resume();
    let value = "";
    const finish = (error) => {
      stdin.off("data", onData);
      stdin.setRawMode(false);
      stdout.write("\n");
      if (error) reject(error);
      else resolve(value);
    };
    const onData = (chunk) => {
      for (const character of chunk.toString("utf8")) {
        if (character === "\u0003") return finish(new Error("Cancelled."));
        if (character === "\r" || character === "\n") return finish();
        if (character === "\u007f" || character === "\b")
          value = value.slice(0, -1);
        else value += character;
      }
    };
    stdin.on("data", onData);
  });
}

const RATE_LIMITS = {
  FUEL_SAVED: 100,
  EXPENSES_SAVED: 100,
  METERS_SAVED: 100,
  DOCUMENTS_SAVED: 50,
  REMINDERS_SAVED: 50,
};

function actionForRpc(name, args) {
  if (name === "save_vehicle_v2") return "VEHICLE_CREATED";
  if (args.p_kind === "fuel") return "FUEL_SAVED";
  if (args.p_kind === "expenses") return "EXPENSES_SAVED";
  if (args.p_kind === "meters") return "METERS_SAVED";
  if (args.p_kind === "documents") return "DOCUMENTS_SAVED";
  if (args.p_kind === "reminders") return "REMINDERS_SAVED";
  return null;
}

async function waitForRateLimitWindow(client, vehicleId, action) {
  const threshold = RATE_LIMITS[action];
  if (!threshold || !vehicleId) {
    throw new Error(
      `${action} was rate-limited, but the script cannot calculate its reset window.`,
    );
  }

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const cutoff = new Date(Date.now() - 60 * 60 * 1000 - 5_000).toISOString();
    const { data, error, count } = await client
      .from("audit_events")
      .select("created_at", { count: "exact" })
      .eq("vehicle_id", vehicleId)
      .eq("action", action)
      .gte("created_at", cutoff)
      .order("created_at", { ascending: true })
      .limit(1);

    if (error) {
      throw new Error(
        `Could not inspect the ${action} rate window: ${error.message}`,
      );
    }

    const oldest = data?.[0]?.created_at;
    if (!oldest || (count ?? 0) < threshold) {
      if (attempt === 4) {
        throw new Error(
          `Received ${action} RATE_LIMIT, but its audit window is below ${threshold}; retry the command later.`,
        );
      }
      await new Promise((resolve) =>
        setTimeout(resolve, 15_000 * (attempt + 1)),
      );
      continue;
    }

    const availableAt = Date.parse(oldest) + 60 * 60 * 1000 + 5_000;
    const waitMs = availableAt - Date.now();
    if (waitMs <= 0) continue;

    stdout.write(
      `Rate limit reached for ${action} (${count}/${threshold} in the last hour). Waiting until the oldest write expires; the run will resume automatically.\n`,
    );
    while (Date.now() < availableAt) {
      await new Promise((resolve) =>
        setTimeout(resolve, Math.min(30_000, availableAt - Date.now())),
      );
    }
    return;
  }
}

async function checkedRpc(client, name, args) {
  const action = actionForRpc(name, args);
  const vehicleId = args.p_vehicle ?? null;
  for (;;) {
    const { data, error } = await client.rpc(name, args);
    if (!error) return data;
    if (!error.message.includes("RATE_LIMIT") || !action) {
      throw new Error(`${name}: ${error.message}`);
    }
    await waitForRateLimitWindow(client, vehicleId, action);
  }
}

async function main() {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const projectRef = url?.match(
    /^https:\/\/([a-z0-9]+)\.supabase\.co\/?$/,
  )?.[1];
  if (!url || !key) {
    throw new Error(
      "Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env first.",
    );
  }
  if (projectRef !== PROJECT_REF) {
    throw new Error(
      `Wrong Supabase project. Expected ${PROJECT_REF}; got ${projectRef ?? "an unrecognized URL"}.`,
    );
  }

  const counts = vehicles.reduce(
    (sum, item) => ({
      fuel: sum.fuel + item.fuelCount,
      expenses: sum.expenses + item.expenseCount,
      meters: sum.meters + item.meterCount,
      reminders: sum.reminders + item.reminderCount,
      documents: sum.documents + item.documentCount,
    }),
    { fuel: 0, expenses: 0, meters: 0, reminders: 0, documents: 0 },
  );
  stdout.write(`Target project: ${projectRef} (production)\n`);
  stdout.write(
    `Dataset: 6 vehicles; ${counts.fuel} fuel/charge, ${counts.expenses} expense, ${counts.meters} independent meter, ${counts.reminders} reminder, ${counts.documents} document-detail records.\n`,
  );
  stdout.write(
    "Date range: 1 Jan–30 Nov 2026 (Asia/Kolkata). All data is fictional. Nothing is deleted.\n",
  );
  stdout.write(
    "The app stores expense/fuel-linked readings separately; independent meter entries below are additional records.\n",
  );

  const password = await hiddenPassword();
  const client = createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
  const { data: signedIn, error: signInError } =
    await client.auth.signInWithPassword({
      email: DEMO_EMAIL,
      password,
    });
  if (signInError)
    throw new Error(`Demo sign-in failed: ${signInError.message}`);
  if (signedIn.user?.id !== DEMO_USER_ID || !signedIn.user.email_confirmed_at) {
    throw new Error(
      "Signed-in account ID or verification status does not match the expected demo account.",
    );
  }

  let written = 0;
  const expectedWrites =
    6 +
    counts.fuel +
    counts.expenses +
    counts.meters +
    counts.reminders +
    counts.documents;
  const progress = () => {
    written += 1;
    if (written % 25 === 0 || written === expectedWrites) {
      stdout.write(`Saved ${written}/${expectedWrites} records…\n`);
    }
  };

  for (const config of vehicles) {
    const initialAt = timestampAt(0);
    const vehicleId = await checkedRpc(client, "save_vehicle_v2", {
      p_data: {
        nickname: config.nickname,
        registration_number: "",
        category: config.category,
        subtype: config.subtype,
        brand: config.brand,
        model: config.model,
        model_year: config.model_year,
        energy_type: config.energy_type,
        meter_mode: config.meter_mode,
        timezone: "Asia/Kolkata",
        default_currency_code: "INR",
        km: config.meter_mode === "KM" ? String(config.opening) : "",
        hours: config.meter_mode === "HOURS" ? String(config.opening) : "",
        observed_at: initialAt,
      },
      p_operation: stableUuid(`vehicle:${config.key}`),
      p_id: null,
      p_expected: null,
    });
    if (typeof vehicleId !== "string" || !vehicleId)
      throw new Error(
        `Vehicle creation was not confirmed for ${config.nickname}.`,
      );
    progress();

    const timeline = buildTimeline(config);
    const fuelEvents = timeline.filter((event) => event.stream === "fuel");
    const fuelPayloads = new Map();
    let tankLevel = config.openingFuel;
    let previousFuelPosition = 0;
    for (const event of fuelEvents) {
      const meterNow = monthlyUsageAt(config, event.position);
      const activitySinceFuel = Math.max(
        0.001,
        meterNow - monthlyUsageAt(config, previousFuelPosition),
      );
      const full = event.index % 2 === 1;
      const available =
        config.fuelKind === "ELECTRIC"
          ? tankLevel - activitySinceFuel / config.efficiency
          : tankLevel - activitySinceFuel / config.efficiency;
      if (available < 0)
        throw new Error(
          `${config.nickname} runs out of modeled energy before ${event.eventAt}; adjust its event count or usage.`,
        );

      let quantity;
      let targetLevel;
      if (config.fuelKind === "ELECTRIC") {
        targetLevel = config.capacity * (full ? 0.85 : 0.7);
        quantity = (targetLevel - available) / 0.9;
      } else {
        targetLevel = config.capacity * 0.98;
        quantity = full
          ? targetLevel - available
          : (activitySinceFuel / config.efficiency) *
            (config.partialFillRatio ?? 0.7);
      }
      quantity = roundTo(quantity, 4);
      if (quantity <= 0 || quantity > config.capacity) {
        throw new Error(
          `${config.nickname} generated an implausible fill quantity (${quantity}).`,
        );
      }
      tankLevel =
        config.fuelKind === "ELECTRIC"
          ? available + quantity * 0.9
          : available + quantity;
      previousFuelPosition = event.position;

      const month = new Date(
        PERIOD_START + event.position * DAY_MS,
      ).getUTCMonth();
      const priceMinor =
        config.fuelKind === "ELECTRIC"
          ? event.index % 5 === 0
            ? 2000
            : 800
          : config.fuelKind === "PETROL"
            ? 10212 + priceChanges[month]
            : 9520 + dieselChanges[month];
      const amountMinor = Math.round(quantity * priceMinor);
      const readingAt = new Date(
        Date.parse(event.eventAt) - 5 * 60 * 1000,
      ).toISOString();
      const reading = meterValue(config, event.position);
      const paymentMethod =
        config.fuelKind === "ELECTRIC"
          ? event.index % 5 === 0
            ? "UPI"
            : "BANK"
          : config.payments[event.index % config.payments.length];
      const station =
        config.fuelKind === "ELECTRIC"
          ? event.index % 5 === 0
            ? "Demo Public DC Charger"
            : "Demo Home AC Charger"
          : config.stations[event.index % config.stations.length];
      const payload = {
        event_at: event.eventAt,
        title:
          config.fuelKind === "ELECTRIC"
            ? "Demo charging session"
            : `Demo ${full ? "full" : "partial"} ${config.fuelKind.toLowerCase()} fill`,
        currency_code: "INR",
        currency_exponent: 2,
        amount_minor: amountMinor,
        unit_price_minor: priceMinor,
        quantity,
        unit: config.fuelKind === "ELECTRIC" ? "KWH" : "L",
        energy_type: config.fuelKind,
        is_full_tank: full,
        km: config.meter_mode === "KM" ? reading : null,
        hours: config.meter_mode === "HOURS" ? reading : null,
        reading_at: readingAt,
        payment_method: paymentMethod,
        station_name: station,
        notes: "Fictional demonstration record; synthetic price and usage.",
        confirmed_observation: true,
      };
      fuelPayloads.set(event.index, { event, payload });
    }

    let expenseMeterMisses = 0;
    const ordered = timeline;
    for (const event of ordered) {
      const reading = meterValue(config, event.position);
      if (event.stream === "fuel") {
        const { payload } = fuelPayloads.get(event.index);
        await checkedRpc(client, "save_record_v2", {
          p_kind: "fuel",
          p_vehicle: vehicleId,
          p_payload: payload,
          p_operation: stableUuid(`fuel:${config.key}:${event.index}`),
          p_id: null,
          p_expected: null,
          p_status: "ACTIVE",
        });
        progress();
      } else if (event.stream === "expense") {
        const category = nextExpenseCategory(config, event.index);
        const amountMinor = expenseAmount(config, category, event.index);
        const omitMeter = expenseMeterMisses < config.noMeterExpenses;
        if (omitMeter) expenseMeterMisses += 1;
        const lineItems = expenseKinds.has(category)
          ? [
              {
                title: `Demo ${category.toLowerCase()} parts and labour`,
                amount_minor: amountMinor,
              },
            ]
          : [];
        const paymentMethod =
          config.payments[(event.index + 2) % config.payments.length];
        const payload = {
          event_at: event.eventAt,
          title: `Demo ${category.toLowerCase().replaceAll("_", " ")} expense`,
          currency_code: "INR",
          currency_exponent: 2,
          amount_minor: amountMinor,
          category,
          principal_minor: null,
          interest_minor: null,
          payment_method: paymentMethod,
          vendor:
            category === "SERVICE" || category === "REPAIR"
              ? "Demo Vehicle Workshop"
              : "Demo Vehicle Services",
          km: omitMeter || config.meter_mode !== "KM" ? null : reading,
          hours: omitMeter || config.meter_mode !== "HOURS" ? null : reading,
          reading_at: omitMeter
            ? null
            : new Date(Date.parse(event.eventAt) - 5 * 60 * 1000).toISOString(),
          metadata: { demo_record: true },
          items: lineItems,
          notes: "Fictional GaadiPulse demonstration record.",
        };
        await checkedRpc(client, "save_record_v2", {
          p_kind: "expenses",
          p_vehicle: vehicleId,
          p_payload: payload,
          p_operation: stableUuid(`expense:${config.key}:${event.index}`),
          p_id: null,
          p_expected: null,
          p_status: "ACTIVE",
        });
        progress();
      } else {
        const payload = {
          event_at: event.eventAt,
          km: config.meter_mode === "KM" ? reading : null,
          hours: config.meter_mode === "HOURS" ? reading : null,
          reading_at: event.eventAt,
          notes: "Fictional independent meter observation.",
          is_reset: false,
        };
        await checkedRpc(client, "save_record", {
          p_kind: "meters",
          p_vehicle: vehicleId,
          p_payload: payload,
          p_operation: stableUuid(`meter:${config.key}:${event.index}`),
          p_id: null,
          p_expected: null,
          p_status: "ACTIVE",
        });
        progress();
      }
    }

    for (let index = 0; index < config.reminderCount; index += 1) {
      const useMeter = index % 2 === 1;
      const dueAt = useMeter
        ? null
        : localFutureDate(index, vehicles.indexOf(config) * 2);
      const increment =
        config.meter_mode === "HOURS" ? (index + 1) * 25 : (index + 1) * 500;
      const reminderPayload = {
        title: `${config.nickname} · ${config.reminderTopics[index % config.reminderTopics.length]}`,
        due_at: dueAt,
        threshold_km:
          useMeter && config.meter_mode === "KM"
            ? meterValue(config, PERIOD_DAYS) + increment
            : null,
        threshold_hours:
          useMeter && config.meter_mode === "HOURS"
            ? meterValue(config, PERIOD_DAYS) + increment
            : null,
        recurrence: dueAt ? (index % 3 === 0 ? "YEARLY" : "NONE") : "NONE",
        pilot_visible: true,
        metadata: { demo_record: true },
      };
      await checkedRpc(client, "save_record", {
        p_kind: "reminders",
        p_vehicle: vehicleId,
        p_payload: reminderPayload,
        p_operation: stableUuid(`reminder:${config.key}:${index}`),
        p_id: null,
        p_expected: null,
        p_status: "ACTIVE",
      });
      progress();
    }

    for (let index = 0; index < config.documentCount; index += 1) {
      const documentDate = localFutureDate(index, vehicles.indexOf(config) * 2);
      const issueDate = "2026-01-01";
      const expiryDate = documentDate.slice(0, 10);
      const category =
        config.documentTypes[index % config.documentTypes.length];
      const documentPayload = {
        title: `${config.nickname} · ${category.toLowerCase()} details (demo)`,
        category,
        reference: `DEMO-${config.key.toUpperCase()}-${String(index + 1).padStart(3, "0")}`,
        vendor: "Demo Document Provider",
        due_at: documentDate,
        metadata: {
          demo_record: true,
          start_date: issueDate,
          expiry_date: expiryDate,
          create_reminder: false,
        },
      };
      await checkedRpc(client, "save_record", {
        p_kind: "documents",
        p_vehicle: vehicleId,
        p_payload: documentPayload,
        p_operation: stableUuid(`document:${config.key}:${index}`),
        p_id: null,
        p_expected: null,
        p_status: "ACTIVE",
      });
      progress();
    }

    stdout.write(
      `Completed ${config.nickname}: ${config.fuelCount} fuel/charge, ${config.expenseCount} expenses, ${config.meterCount} independent readings.\n`,
    );
  }

  await client.auth.signOut();
  stdout.write(
    "Demo seed completed. All rows are fictional; no attachments or real notifications were created.\n",
  );
  stdout.write(
    "Daily Progress records are not included because that feature is removed from the current app schema.\n",
  );
}

main().catch((error) => {
  stdout.write(`Demo seed stopped: ${error.message}\n`);
  process.exitCode = 1;
});
