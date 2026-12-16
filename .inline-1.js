
/* ---------- 1. Firebase configuration ---------- */
const FIREBASE_CONFIG = window.MED_SYNC_FIREBASE_CONFIG || {};

const DEMO_MODE = new URLSearchParams(window.location.search).get("demo") === "1";
const LIVE = !!FIREBASE_CONFIG.databaseURL && !DEMO_MODE;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const POUCH = {blue:"var(--blue)", green:"var(--green)", orange:"var(--orange)", purple:"var(--purple)"};
const SAFE_KEY = /^[A-Za-z0-9_-]{1,64}$/;
const EVENT_TYPES = new Set(["scheduled_access","unexpected_access","missed_dose","dose_taken","reminder","motion","human","low_stock","restock","compartment_closed","human_cleared","alarm_started","alarm_acknowledged"]);
const finiteTime = ts => Number.isFinite(Number(ts)) && Number(ts) > 0 ? Number(ts) : null;
const safeKey = k => typeof k === "string" && SAFE_KEY.test(k);
const validDoseTime = value => typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
const normalizeStock = (value, capacity = 100) => {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isInteger(n) && n >= 0 && n <= capacity ? n : null;
};
const normalizeCopyQuantity = value => {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 && n <= 1000000 ? Math.round(n*1000)/1000 : null;
};
const normalizeSchedule = value => {
  const raw = Array.isArray(value) ? value : Object.values(value || {});
  const values = [...new Set(raw.filter(x => typeof x === "string").map(x => x.trim()).filter(x =>
    /^([01]\d|2[0-3]):[0-5]\d$/.test(x)))];
  values.sort();
  return values;
};
const POUCH_COLORS = ["blue","green","orange","purple"];
const DATABASE_POUCH_COLORS = ["blue","green","orange","purple"];

/* ---------- 2. Languages (interface follows /config/language, so the device can match) ---------- */
const T = {
 en:{title:"MED-SYNC",sub:"Live monitor for the medicine dispenser",online:"Device online",offline:"Device offline",seen:"Last seen",
  alertsT:"Needs attention",none:"Nothing needs attention",dismiss:"Dismiss",comps:"Compartments",drawer:"Drawer",open:"Open",closed:"Closed",unknown:"Unknown",
  stock:"Stock",left:"left",next:"Next dose",last:"Last opened",never:"Never",sched:"Dose times (24-hour, comma separated)",save:"Save",
  setStock:"Update stock count",sensors:"Presence sensors",pir:"Motion (PIR)",cam:"Person (camera)",detected:"Detected",clear:"Clear",notReported:"Not reported",
  hour:"in the last hour",events:"Activity log",all:"All",access:"Access",warn:"Alerts",sens:"Sensors",
  empty:"No activity yet. Events appear here as the device reports them.",enable:"Turn on alerts",enabled:"Alerts on",lang:"Language",
  patientMode:"Patient view",guardianMode:"Guardian view",signin:"Sign in",signOut:"Sign out",patientTitle:"Your medicine, made simple",patientIntro:"Check what is coming up and see your daily medicine plan.",
  todayPlan:"Today's medicine plan",yourNextDose:"Your next dose",noSchedule:"No medicine times are set yet.",tomorrow:"Tomorrow",
  demo:"Showing demo data. Add your Firebase settings in this file to go live.",bad:"Use times like 08:00, 20:00",pouch:"Pouch",
  scheduled_access:"Scheduled access",unexpected_access:"Unexpected access",missed_dose:"Missed dose",dose_taken:"Dose taken",
  reminder:"Reminder sent",motion:"Motion seen",human:"Person seen",low_stock:"Low stock",restock:"Restocked"},
 ne:{title:"MED-SYNC",sub:"à¤”à¤·à¤§à¤¿ à¤¬à¤•à¥à¤¸à¤•à¥‹ à¤ªà¥à¤°à¤¤à¥à¤¯à¤•à¥à¤· à¤…à¤¨à¥à¤—à¤®à¤¨",online:"à¤‰à¤ªà¤•à¤°à¤£ à¤…à¤¨à¤²à¤¾à¤‡à¤¨",offline:"à¤‰à¤ªà¤•à¤°à¤£ à¤…à¤«à¤²à¤¾à¤‡à¤¨",seen:"à¤ªà¤›à¤¿à¤²à¥à¤²à¥‹ à¤ªà¤Ÿà¤• à¤¦à¥‡à¤–à¤¿à¤à¤•à¥‹",
  alertsT:"à¤§à¥à¤¯à¤¾à¤¨ à¤¦à¤¿à¤¨à¥à¤ªà¤°à¥à¤¨à¥‡",none:"à¤§à¥à¤¯à¤¾à¤¨ à¤¦à¤¿à¤¨à¥à¤ªà¤°à¥à¤¨à¥‡ à¤•à¥‡à¤¹à¥€ à¤›à¥ˆà¤¨",dismiss:"à¤¹à¤Ÿà¤¾à¤‰à¤¨à¥à¤¹à¥‹à¤¸à¥",comps:"à¤–à¤£à¥à¤¡à¤¹à¤°à¥‚",drawer:"à¤¦à¤°à¤¾à¤œ",open:"à¤–à¥à¤²à¤¾",closed:"à¤¬à¤¨à¥à¤¦",
  stock:"à¤­à¤£à¥à¤¡à¤¾à¤°",left:"à¤¬à¤¾à¤à¤•à¥€",next:"à¤…à¤°à¥à¤•à¥‹ à¤®à¤¾à¤¤à¥à¤°à¤¾",last:"à¤ªà¤›à¤¿à¤²à¥à¤²à¥‹ à¤ªà¤Ÿà¤• à¤–à¥‹à¤²à¤¿à¤à¤•à¥‹",never:"à¤•à¤¹à¤¿à¤²à¥à¤¯à¥ˆ à¤¹à¥‹à¤‡à¤¨",sched:"à¤”à¤·à¤§à¤¿ à¤–à¤¾à¤¨à¥‡ à¤¸à¤®à¤¯ (à¥¨à¥ª à¤˜à¤£à¥à¤Ÿà¥‡, à¤…à¤²à¥à¤ªà¤µà¤¿à¤°à¤¾à¤®à¤²à¥‡ à¤›à¥à¤Ÿà¥à¤¯à¤¾à¤‰à¤¨à¥à¤¹à¥‹à¤¸à¥)",save:"à¤¸à¥à¤°à¤•à¥à¤·à¤¿à¤¤ à¤—à¤°à¥à¤¨à¥à¤¹à¥‹à¤¸à¥",
  setStock:"à¤­à¤£à¥à¤¡à¤¾à¤° à¤¸à¤‚à¤–à¥à¤¯à¤¾ à¤…à¤¦à¥à¤¯à¤¾à¤µà¤§à¤¿à¤• à¤—à¤°à¥à¤¨à¥à¤¹à¥‹à¤¸à¥",sensors:"à¤‰à¤ªà¤¸à¥à¤¥à¤¿à¤¤à¤¿ à¤¸à¥‡à¤¨à¥à¤¸à¤°",pir:"à¤—à¤¤à¤¿ (PIR)",cam:"à¤µà¥à¤¯à¤•à¥à¤¤à¤¿ (à¤•à¥à¤¯à¤¾à¤®à¥‡à¤°à¤¾)",detected:"à¤¦à¥‡à¤–à¤¿à¤¯à¥‹",clear:"à¤•à¥‡à¤¹à¥€ à¤›à¥ˆà¤¨",
  hour:"à¤—à¤¤ à¤à¤• à¤˜à¤£à¥à¤Ÿà¤¾à¤®à¤¾",events:"à¤—à¤¤à¤¿à¤µà¤¿à¤§à¤¿ à¤²à¤—",all:"à¤¸à¤¬à¥ˆ",access:"à¤ªà¤¹à¥à¤à¤š",warn:"à¤¸à¥‚à¤šà¤¨à¤¾",sens:"à¤¸à¥‡à¤¨à¥à¤¸à¤°",
  empty:"à¤…à¤¹à¤¿à¤²à¥‡à¤¸à¤®à¥à¤® à¤•à¥à¤¨à¥ˆ à¤—à¤¤à¤¿à¤µà¤¿à¤§à¤¿ à¤›à¥ˆà¤¨à¥¤",enable:"à¤¸à¥‚à¤šà¤¨à¤¾ à¤–à¥‹à¤²à¥à¤¨à¥à¤¹à¥‹à¤¸à¥",enabled:"à¤¸à¥‚à¤šà¤¨à¤¾ à¤šà¤¾à¤²à¥",lang:"à¤­à¤¾à¤·à¤¾",
  patientMode:"à¤¬à¤¿à¤°à¤¾à¤®à¥€ à¤¦à¥ƒà¤¶à¥à¤¯",guardianMode:"à¤…à¤­à¤¿à¤­à¤¾à¤µà¤• à¤¦à¥ƒà¤¶à¥à¤¯",signin:"à¤²à¤—à¤‡à¤¨",patientTitle:"à¤¤à¤ªà¤¾à¤ˆà¤‚à¤•à¥‹ à¤”à¤·à¤§à¤¿, à¤¸à¤œà¤¿à¤²à¥‹ à¤¤à¤°à¤¿à¤•à¤¾à¤²à¥‡",patientIntro:"à¤†à¤—à¤¾à¤®à¥€ à¤®à¤¾à¤¤à¥à¤°à¤¾ à¤° à¤†à¤œà¤•à¥‹ à¤”à¤·à¤§à¤¿ à¤¤à¤¾à¤²à¤¿à¤•à¤¾ à¤¹à¥‡à¤°à¥à¤¨à¥à¤¹à¥‹à¤¸à¥à¥¤",
  todayPlan:"à¤†à¤œà¤•à¥‹ à¤”à¤·à¤§à¤¿ à¤¤à¤¾à¤²à¤¿à¤•à¤¾",yourNextDose:"à¤¤à¤ªà¤¾à¤ˆà¤‚à¤•à¥‹ à¤…à¤°à¥à¤•à¥‹ à¤®à¤¾à¤¤à¥à¤°à¤¾",noSchedule:"à¤”à¤·à¤§à¤¿ à¤–à¤¾à¤¨à¥‡ à¤¸à¤®à¤¯ à¤¤à¤¯ à¤—à¤°à¤¿à¤à¤•à¥‹ à¤›à¥ˆà¤¨à¥¤",tomorrow:"à¤­à¥‹à¤²à¤¿",
  demo:"à¤¡à¥‡à¤®à¥‹ à¤¡à¤¾à¤Ÿà¤¾ à¤¦à¥‡à¤–à¤¾à¤‡à¤à¤¦à¥ˆà¤›à¥¤ à¤ªà¥à¤°à¤¤à¥à¤¯à¤•à¥à¤· à¤—à¤°à¥à¤¨ à¤¯à¥‹ à¤«à¤¾à¤‡à¤²à¤®à¤¾ Firebase à¤¸à¥‡à¤Ÿà¤¿à¤™ à¤°à¤¾à¤–à¥à¤¨à¥à¤¹à¥‹à¤¸à¥à¥¤",bad:"08:00, 20:00 à¤œà¤¸à¥à¤¤à¥ˆ à¤¸à¤®à¤¯ à¤ªà¥à¤°à¤¯à¥‹à¤— à¤—à¤°à¥à¤¨à¥à¤¹à¥‹à¤¸à¥",pouch:"à¤¥à¥ˆà¤²à¥€",
  scheduled_access:"à¤¤à¥‹à¤•à¤¿à¤à¤•à¥‹ à¤¸à¤®à¤¯à¤®à¤¾ à¤–à¥‹à¤²à¤¿à¤¯à¥‹",unexpected_access:"à¤…à¤¨à¤ªà¥‡à¤•à¥à¤·à¤¿à¤¤ à¤°à¥‚à¤ªà¤®à¤¾ à¤–à¥‹à¤²à¤¿à¤¯à¥‹",missed_dose:"à¤®à¤¾à¤¤à¥à¤°à¤¾ à¤›à¥à¤Ÿà¥à¤¯à¥‹",dose_taken:"à¤®à¤¾à¤¤à¥à¤°à¤¾ à¤²à¤¿à¤‡à¤¯à¥‹",
  reminder:"à¤¸à¤®à¥à¤à¤¨à¤¾ à¤ªà¤ à¤¾à¤‡à¤¯à¥‹",motion:"à¤—à¤¤à¤¿ à¤¦à¥‡à¤–à¤¿à¤¯à¥‹",human:"à¤®à¤¾à¤¨à¤¿à¤¸ à¤¦à¥‡à¤–à¤¿à¤¯à¥‹",low_stock:"à¤­à¤£à¥à¤¡à¤¾à¤° à¤•à¤®",restock:"à¤­à¤£à¥à¤¡à¤¾à¤° à¤¥à¤ªà¤¿à¤¯à¥‹"},
 hi:{title:"MED-SYNC",sub:"à¤¦à¤µà¤¾ à¤¬à¥‰à¤•à¥à¤¸ à¤•à¥€ à¤²à¤¾à¤‡à¤µ à¤¨à¤¿à¤—à¤°à¤¾à¤¨à¥€",online:"à¤¡à¤¿à¤µà¤¾à¤‡à¤¸ à¤‘à¤¨à¤²à¤¾à¤‡à¤¨",offline:"à¤¡à¤¿à¤µà¤¾à¤‡à¤¸ à¤‘à¤«à¤¼à¤²à¤¾à¤‡à¤¨",seen:"à¤†à¤–à¤¿à¤°à¥€ à¤¬à¤¾à¤° à¤¦à¥‡à¤–à¤¾ à¤—à¤¯à¤¾",
  alertsT:"à¤§à¥à¤¯à¤¾à¤¨ à¤¦à¥‡à¤¨à¥‡ à¤¯à¥‹à¤—à¥à¤¯",none:"à¤§à¥à¤¯à¤¾à¤¨ à¤¦à¥‡à¤¨à¥‡ à¤¯à¥‹à¤—à¥à¤¯ à¤•à¥à¤› à¤¨à¤¹à¥€à¤‚",dismiss:"à¤¹à¤Ÿà¤¾à¤à¤",comps:"à¤–à¤¾à¤¨à¥‡",drawer:"à¤¦à¤°à¤¾à¤œà¤¼",open:"à¤–à¥à¤²à¥€",closed:"à¤¬à¤‚à¤¦",
  stock:"à¤¸à¥à¤Ÿà¥‰à¤•",left:"à¤¬à¤šà¤¾",next:"à¤…à¤—à¤²à¥€ à¤–à¥à¤°à¤¾à¤•",last:"à¤†à¤–à¤¿à¤°à¥€ à¤¬à¤¾à¤° à¤–à¥à¤²à¥€",never:"à¤•à¤­à¥€ à¤¨à¤¹à¥€à¤‚",sched:"à¤–à¥à¤°à¤¾à¤• à¤•à¤¾ à¤¸à¤®à¤¯ (24 à¤˜à¤‚à¤Ÿà¥‡, à¤…à¤²à¥à¤ªà¤µà¤¿à¤°à¤¾à¤® à¤¸à¥‡ à¤…à¤²à¤— à¤•à¤°à¥‡à¤‚)",save:"à¤¸à¤¹à¥‡à¤œà¥‡à¤‚",
  setStock:"à¤¸à¥à¤Ÿà¥‰à¤• à¤¸à¤‚à¤–à¥à¤¯à¤¾ à¤…à¤ªà¤¡à¥‡à¤Ÿ à¤•à¤°à¥‡à¤‚",sensors:"à¤‰à¤ªà¤¸à¥à¤¥à¤¿à¤¤à¤¿ à¤¸à¥‡à¤‚à¤¸à¤°",pir:"à¤—à¤¤à¤¿ (PIR)",cam:"à¤µà¥à¤¯à¤•à¥à¤¤à¤¿ (à¤•à¥ˆà¤®à¤°à¤¾)",detected:"à¤¦à¤¿à¤–à¤¾",clear:"à¤•à¥à¤› à¤¨à¤¹à¥€à¤‚",
  hour:"à¤ªà¤¿à¤›à¤²à¥‡ à¤à¤• à¤˜à¤‚à¤Ÿà¥‡ à¤®à¥‡à¤‚",events:"à¤—à¤¤à¤¿à¤µà¤¿à¤§à¤¿ à¤²à¥‰à¤—",all:"à¤¸à¤­à¥€",access:"à¤ªà¤¹à¥à¤à¤š",warn:"à¤…à¤²à¤°à¥à¤Ÿ",sens:"à¤¸à¥‡à¤‚à¤¸à¤°",
  empty:"à¤…à¤­à¥€ à¤¤à¤• à¤•à¥‹à¤ˆ à¤—à¤¤à¤¿à¤µà¤¿à¤§à¤¿ à¤¨à¤¹à¥€à¤‚à¥¤",enable:"à¤…à¤²à¤°à¥à¤Ÿ à¤šà¤¾à¤²à¥‚ à¤•à¤°à¥‡à¤‚",enabled:"à¤…à¤²à¤°à¥à¤Ÿ à¤šà¤¾à¤²à¥‚",lang:"à¤­à¤¾à¤·à¤¾",
  patientMode:"à¤®à¤°à¥€à¤œà¤¼ à¤¦à¥ƒà¤¶à¥à¤¯",guardianMode:"à¤…à¤­à¤¿à¤­à¤¾à¤µà¤• à¤¦à¥ƒà¤¶à¥à¤¯",signin:"à¤¸à¤¾à¤‡à¤¨ à¤‡à¤¨",patientTitle:"à¤†à¤ªà¤•à¥€ à¤¦à¤µà¤¾, à¤†à¤¸à¤¾à¤¨ à¤¤à¤°à¥€à¤•à¥‡ à¤¸à¥‡",patientIntro:"à¤†à¤¨à¥‡ à¤µà¤¾à¤²à¥€ à¤–à¥à¤°à¤¾à¤• à¤”à¤° à¤†à¤œ à¤•à¥€ à¤¦à¤µà¤¾ à¤•à¤¾ à¤¸à¤®à¤¯ à¤¦à¥‡à¤–à¥‡à¤‚à¥¤",
  todayPlan:"à¤†à¤œ à¤•à¥€ à¤¦à¤µà¤¾ à¤•à¤¾ à¤¸à¤®à¤¯",yourNextDose:"à¤†à¤ªà¤•à¥€ à¤…à¤—à¤²à¥€ à¤–à¥à¤°à¤¾à¤•",noSchedule:"à¤…à¤­à¥€ à¤¦à¤µà¤¾ à¤•à¤¾ à¤•à¥‹à¤ˆ à¤¸à¤®à¤¯ à¤¤à¤¯ à¤¨à¤¹à¥€à¤‚ à¤¹à¥ˆà¥¤",tomorrow:"à¤•à¤²",
  demo:"à¤¡à¥‡à¤®à¥‹ à¤¡à¥‡à¤Ÿà¤¾ à¤¦à¤¿à¤–à¤¾à¤¯à¤¾ à¤œà¤¾ à¤°à¤¹à¤¾ à¤¹à¥ˆà¥¤ à¤²à¤¾à¤‡à¤µ à¤•à¤°à¤¨à¥‡ à¤•à¥‡ à¤²à¤¿à¤ à¤‡à¤¸ à¤«à¤¼à¤¾à¤‡à¤² à¤®à¥‡à¤‚ Firebase à¤¸à¥‡à¤Ÿà¤¿à¤‚à¤— à¤¡à¤¾à¤²à¥‡à¤‚à¥¤",bad:"08:00, 20:00 à¤œà¥ˆà¤¸à¤¾ à¤¸à¤®à¤¯ à¤¡à¤¾à¤²à¥‡à¤‚",pouch:"à¤ªà¤¾à¤‰à¤š",
  scheduled_access:"à¤¨à¤¿à¤°à¥à¤§à¤¾à¤°à¤¿à¤¤ à¤¸à¤®à¤¯ à¤ªà¤° à¤–à¥à¤²à¥€",unexpected_access:"à¤…à¤¨à¤ªà¥‡à¤•à¥à¤·à¤¿à¤¤ à¤°à¥‚à¤ª à¤¸à¥‡ à¤–à¥à¤²à¥€",missed_dose:"à¤–à¥à¤°à¤¾à¤• à¤›à¥‚à¤Ÿà¥€",dose_taken:"à¤–à¥à¤°à¤¾à¤• à¤²à¥€ à¤—à¤ˆ",
  reminder:"à¤¯à¤¾à¤¦ à¤¦à¤¿à¤²à¤¾à¤¯à¤¾ à¤—à¤¯à¤¾",motion:"à¤¹à¤²à¤šà¤² à¤¦à¤¿à¤–à¥€",human:"à¤µà¥à¤¯à¤•à¥à¤¤à¤¿ à¤¦à¤¿à¤–à¤¾",low_stock:"à¤¸à¥à¤Ÿà¥‰à¤• à¤•à¤®",restock:"à¤¸à¥à¤Ÿà¥‰à¤• à¤­à¤°à¤¾ à¤—à¤¯à¤¾"},
 ta:{title:"MED-SYNC",sub:"à®®à®°à¯à®¨à¯à®¤à¯à®ªà¯ à®ªà¯†à®Ÿà¯à®Ÿà®¿à®¯à®¿à®©à¯ à®¨à¯‡à®°à®Ÿà®¿ à®•à®£à¯à®•à®¾à®£à®¿à®ªà¯à®ªà¯",online:"à®šà®¾à®¤à®©à®®à¯ à®‡à®£à¯ˆà®ªà¯à®ªà®¿à®²à¯",offline:"à®šà®¾à®¤à®©à®®à¯ à®‡à®£à¯ˆà®ªà¯à®ªà®¿à®²à¯ à®‡à®²à¯à®²à¯ˆ",seen:"à®•à®Ÿà¯ˆà®šà®¿à®¯à®¾à®•",
  alertsT:"à®•à®µà®©à®¿à®•à¯à®• à®µà¯‡à®£à¯à®Ÿà®¿à®¯à®µà¯ˆ",none:"à®•à®µà®©à®¿à®•à¯à®• à®µà¯‡à®£à¯à®Ÿà®¿à®¯à®¤à¯ à®Žà®¤à¯à®µà¯à®®à®¿à®²à¯à®²à¯ˆ",dismiss:"à®¨à¯€à®•à¯à®•à¯",comps:"à®ªà¯†à®Ÿà¯à®Ÿà®¿à®•à®³à¯",drawer:"à®‡à®´à¯à®ªà¯à®ªà®±à¯ˆ",open:"à®¤à®¿à®±à®¨à¯à®¤à¯à®³à¯à®³à®¤à¯",closed:"à®®à¯‚à®Ÿà®¿à®¯à¯à®³à¯à®³à®¤à¯",
  stock:"à®‡à®°à¯à®ªà¯à®ªà¯",left:"à®®à¯€à®¤à®®à¯",next:"à®…à®Ÿà¯à®¤à¯à®¤ à®Ÿà¯‹à®¸à¯",last:"à®•à®Ÿà¯ˆà®šà®¿à®¯à®¾à®•à®¤à¯ à®¤à®¿à®±à®¨à¯à®¤à®¤à¯",never:"à®‡à®²à¯à®²à¯ˆ",sched:"à®Ÿà¯‹à®¸à¯ à®¨à¯‡à®°à®™à¯à®•à®³à¯ (24 à®®à®£à®¿, à®•à®®à®¾à®µà®¾à®²à¯ à®ªà®¿à®°à®¿à®•à¯à®•à®µà¯à®®à¯)",save:"à®šà¯‡à®®à®¿",
  setStock:"à®‡à®°à¯à®ªà¯à®ªà¯ à®Žà®£à¯à®£à®¿à®•à¯à®•à¯ˆà®¯à¯ˆ à®®à®¾à®±à¯à®±à¯",sensors:"à®‡à®°à¯à®ªà¯à®ªà¯ à®‰à®£à®°à®¿à®•à®³à¯",pir:"à®‡à®¯à®•à¯à®•à®®à¯ (PIR)",cam:"à®¨à®ªà®°à¯ (à®•à¯‡à®®à®°à®¾)",detected:"à®¤à¯†à®°à®¿à®¨à¯à®¤à®¤à¯",clear:"à®‡à®²à¯à®²à¯ˆ",
  hour:"à®•à®Ÿà®¨à¯à®¤ à®’à®°à¯ à®®à®£à®¿ à®¨à¯‡à®°à®¤à¯à®¤à®¿à®²à¯",events:"à®šà¯†à®¯à®²à¯à®ªà®¾à®Ÿà¯à®Ÿà¯à®ªà¯ à®ªà®¤à®¿à®µà¯",all:"à®…à®©à¯ˆà®¤à¯à®¤à¯à®®à¯",access:"à®…à®£à¯à®•à®²à¯",warn:"à®Žà®šà¯à®šà®°à®¿à®•à¯à®•à¯ˆ",sens:"à®‰à®£à®°à®¿à®•à®³à¯",
  empty:"à®‡à®©à¯à®©à¯à®®à¯ à®šà¯†à®¯à®²à¯à®ªà®¾à®Ÿà¯ à®Žà®¤à¯à®µà¯à®®à®¿à®²à¯à®²à¯ˆ.",enable:"à®Žà®šà¯à®šà®°à®¿à®•à¯à®•à¯ˆà®•à®³à¯ˆ à®‡à®¯à®•à¯à®•à¯",enabled:"à®Žà®šà¯à®šà®°à®¿à®•à¯à®•à¯ˆ à®‡à®¯à®•à¯à®•à®¤à¯à®¤à®¿à®²à¯",lang:"à®®à¯Šà®´à®¿",
  patientMode:"à®¨à¯‹à®¯à®¾à®³à®°à¯ à®ªà®¾à®°à¯à®µà¯ˆ",guardianMode:"à®ªà®¾à®¤à¯à®•à®¾à®µà®²à®°à¯ à®ªà®¾à®°à¯à®µà¯ˆ",signin:"à®‰à®³à¯à®¨à¯à®´à¯ˆ",patientTitle:"à®®à®°à¯à®¨à¯à®¤à¯ˆ à®Žà®³à®¿à®¤à®¾à®•à®ªà¯ à®ªà®¾à®°à¯à®™à¯à®•à®³à¯",patientIntro:"à®…à®Ÿà¯à®¤à¯à®¤ à®Ÿà¯‹à®¸à¯ˆà®¯à¯à®®à¯ à®‡à®©à¯à®±à¯ˆà®¯ à®®à®°à¯à®¨à¯à®¤à¯ à®…à®Ÿà¯à®Ÿà®µà®£à¯ˆà®¯à¯ˆà®¯à¯à®®à¯ à®ªà®¾à®°à¯à®™à¯à®•à®³à¯.",
  todayPlan:"à®‡à®©à¯à®±à¯ˆà®¯ à®®à®°à¯à®¨à¯à®¤à¯ à®…à®Ÿà¯à®Ÿà®µà®£à¯ˆ",yourNextDose:"à®…à®Ÿà¯à®¤à¯à®¤ à®Ÿà¯‹à®¸à¯",noSchedule:"à®®à®°à¯à®¨à¯à®¤à¯ à®¨à¯‡à®°à®™à¯à®•à®³à¯ à®‡à®©à¯à®©à¯à®®à¯ à®…à®®à¯ˆà®•à¯à®•à®ªà¯à®ªà®Ÿà®µà®¿à®²à¯à®²à¯ˆ.",tomorrow:"à®¨à®¾à®³à¯ˆ",
  demo:"à®Ÿà¯†à®®à¯‹ à®¤à®°à®µà¯ à®•à®¾à®Ÿà¯à®Ÿà®ªà¯à®ªà®Ÿà¯à®•à®¿à®±à®¤à¯. à®¨à¯‡à®°à®²à¯ˆà®•à¯à®•à¯ à®‡à®¨à¯à®¤à®•à¯ à®•à¯‹à®ªà¯à®ªà®¿à®²à¯ Firebase à®…à®®à¯ˆà®ªà¯à®ªà¯à®•à®³à¯ˆà®šà¯ à®šà¯‡à®°à¯à®•à¯à®•à®µà¯à®®à¯.",bad:"08:00, 20:00 à®ªà¯‹à®² à®¨à¯‡à®°à®®à¯ à®•à¯Šà®Ÿà¯à®•à¯à®•à®µà¯à®®à¯",pouch:"à®ªà¯ˆ",
  scheduled_access:"à®¤à®¿à®Ÿà¯à®Ÿà®®à®¿à®Ÿà¯à®Ÿ à®¨à¯‡à®°à®¤à¯à®¤à®¿à®²à¯ à®¤à®¿à®±à®ªà¯à®ªà¯",unexpected_access:"à®Žà®¤à®¿à®°à¯à®ªà®¾à®°à®¾à®¤ à®¤à®¿à®±à®ªà¯à®ªà¯",missed_dose:"à®Ÿà¯‹à®¸à¯ à®¤à®µà®±à®¿à®¯à®¤à¯",dose_taken:"à®Ÿà¯‹à®¸à¯ à®Žà®Ÿà¯à®•à¯à®•à®ªà¯à®ªà®Ÿà¯à®Ÿà®¤à¯",
  reminder:"à®¨à®¿à®©à¯ˆà®µà¯‚à®Ÿà¯à®Ÿà®²à¯ à®…à®©à¯à®ªà¯à®ªà®ªà¯à®ªà®Ÿà¯à®Ÿà®¤à¯",motion:"à®‡à®¯à®•à¯à®•à®®à¯ à®¤à¯†à®°à®¿à®¨à¯à®¤à®¤à¯",human:"à®¨à®ªà®°à¯ à®¤à¯†à®°à®¿à®¨à¯à®¤à®¾à®°à¯",low_stock:"à®‡à®°à¯à®ªà¯à®ªà¯ à®•à¯à®±à¯ˆà®µà¯",restock:"à®‡à®°à¯à®ªà¯à®ªà¯ à®¨à®¿à®°à®ªà¯à®ªà®ªà¯à®ªà®Ÿà¯à®Ÿà®¤à¯"}
};
Object.assign(T.en,{
  slot:"Slot",pouches:"Medication pouches and dose slots",medicine:"Medication",doseTime:"Dose time",pouchColor:"Pouch color",
  remainingDoses:"Remaining doses",capacityDoses:"Pouch capacity (doses)",lowStockAt:"Low-stock alert at (doses)",doses:"doses",
  stockSummary:"Total pouch stock",stockHelp:"Live data is read from the COPY Firebase project. This view displays up to four schedules per compartment.",
  stockShared:"Stock and pouch color are shared across this compartment's schedules. Edit them in Slot 1.",
  lowStockThresholdGeneric:"Low-stock alert threshold",
  redColor:"Red",blueColor:"Blue",greenColor:"Green",saveSlot:"Save pouch",
  orangeColor:"Orange",purpleColor:"Purple",pinkColor:"Pink",quantityOnHand:"Quantity on hand",
  editStock:"Edit stock",editMedicineStock:"Edit medicine stock",saveStock:"Save stock",
  medicineName:"Medicine name",unitLabel:"Unit",lowStockThreshold:"Low-stock alert at",
  perAccess:"Amount to subtract per confirmed access",accessHelp:"Opening a drawer alone does not subtract stock.",
  compartment_closed:"Compartment closed",human_cleared:"Person no longer detected",alarm_started:"Alarm started",alarm_acknowledged:"Alarm acknowledged",
  morningCompartment:"MORNING",afternoonCompartment:"AFTERNOON",eveningCompartment:"EVENING",
  manageSlots:"Choose slots to view and manage",noMedication:"Not set",
  slotSaveError:"Enter a medication, valid time, and whole-number stock values within capacity."
});
Object.assign(T.ne,{
  slot:"à¤–à¤£à¥à¤¡",pouches:"à¤”à¤·à¤§à¤¿à¤•à¤¾ à¤¥à¥ˆà¤²à¥€ à¤° à¤®à¤¾à¤¤à¥à¤°à¤¾ à¤¸à¤®à¤¯",medicine:"à¤”à¤·à¤§à¤¿",doseTime:"à¤®à¤¾à¤¤à¥à¤°à¤¾ à¤¸à¤®à¤¯",pouchColor:"à¤¥à¥ˆà¤²à¥€à¤•à¥‹ à¤°à¤™",
  remainingDoses:"à¤¬à¤¾à¤à¤•à¥€ à¤®à¤¾à¤¤à¥à¤°à¤¾",capacityDoses:"à¤¥à¥ˆà¤²à¥€ à¤•à¥à¤·à¤®à¤¤à¤¾ (à¤®à¤¾à¤¤à¥à¤°à¤¾)",lowStockAt:"à¤•à¤® à¤®à¥Œà¤œà¥à¤¦à¤¾à¤¤ à¤šà¥‡à¤¤à¤¾à¤µà¤¨à¥€ (à¤®à¤¾à¤¤à¥à¤°à¤¾)",doses:"à¤®à¤¾à¤¤à¥à¤°à¤¾",
  stockSummary:"à¤¥à¥ˆà¤²à¥€à¤¹à¤°à¥‚à¤•à¥‹ à¤œà¤®à¥à¤®à¤¾ à¤®à¥Œà¤œà¥à¤¦à¤¾à¤¤",stockHelp:"à¤ªà¥à¤°à¤¤à¥à¤¯à¥‡à¤• à¤–à¤£à¥à¤¡à¤®à¤¾ à¤«à¤°à¤• à¤°à¤™, à¤®à¤¾à¤¤à¥à¤°à¤¾ à¤° à¤ªà¥à¤¨à¤ƒà¤­à¤£à¥à¤¡à¤¾à¤°à¤£ à¤¸à¥€à¤®à¤¾ à¤­à¤à¤•à¤¾ à¤šà¤¾à¤° à¤¸à¤®à¤¯à¤•à¤¾ à¤¥à¥ˆà¤²à¥€ à¤›à¤¨à¥à¥¤",
  redColor:"à¤°à¤¾à¤¤à¥‹",blueColor:"à¤¨à¥€à¤²à¥‹",greenColor:"à¤¹à¤°à¤¿à¤¯à¥‹",saveSlot:"à¤¥à¥ˆà¤²à¥€ à¤¸à¥à¤°à¤•à¥à¤·à¤¿à¤¤ à¤—à¤°à¥à¤¨à¥à¤¹à¥‹à¤¸à¥",
  morningCompartment:"à¤¬à¤¿à¤¹à¤¾à¤¨",afternoonCompartment:"à¤¦à¤¿à¤‰à¤à¤¸à¥‹",eveningCompartment:"à¤¬à¥‡à¤²à¥à¤•à¤¾",
  manageSlots:"à¤¹à¥‡à¤°à¥à¤¨ à¤° à¤µà¥à¤¯à¤µà¤¸à¥à¤¥à¤¾à¤ªà¤¨ à¤—à¤°à¥à¤¨ à¤®à¤¾à¤¤à¥à¤°à¤¾ à¤¸à¤®à¤¯ à¤›à¤¾à¤¨à¥à¤¨à¥à¤¹à¥‹à¤¸à¥",noMedication:"à¤¤à¥‹à¤•à¤¿à¤à¤•à¥‹ à¤›à¥ˆà¤¨",
  slotSaveError:"à¤”à¤·à¤§à¤¿, à¤¸à¤¹à¥€ à¤¸à¤®à¤¯ à¤° à¤•à¥à¤·à¤®à¤¤à¤¾à¤­à¤¿à¤¤à¥à¤°à¤•à¤¾ à¤ªà¥‚à¤°à¥à¤£à¤¾à¤™à¥à¤• à¤®à¥Œà¤œà¥à¤¦à¤¾à¤¤à¤¹à¤°à¥‚ à¤²à¥‡à¤–à¥à¤¨à¥à¤¹à¥‹à¤¸à¥à¥¤"
});
Object.assign(T.hi,{
  slot:"à¤¸à¥à¤²à¥‰à¤Ÿ",pouches:"à¤¦à¤µà¤¾ à¤ªà¤¾à¤‰à¤š à¤”à¤° à¤–à¥à¤°à¤¾à¤• à¤¸à¤®à¤¯",medicine:"à¤¦à¤µà¤¾",doseTime:"à¤–à¥à¤°à¤¾à¤• à¤•à¤¾ à¤¸à¤®à¤¯",pouchColor:"à¤ªà¤¾à¤‰à¤š à¤•à¤¾ à¤°à¤‚à¤—",
  remainingDoses:"à¤¬à¤¾à¤•à¥€ à¤–à¥à¤°à¤¾à¤•à¥‡à¤‚",capacityDoses:"à¤ªà¤¾à¤‰à¤š à¤•à¥à¤·à¤®à¤¤à¤¾ (à¤–à¥à¤°à¤¾à¤•à¥‡à¤‚)",lowStockAt:"à¤•à¤® à¤¸à¥à¤Ÿà¥‰à¤• à¤šà¥‡à¤¤à¤¾à¤µà¤¨à¥€ (à¤–à¥à¤°à¤¾à¤•à¥‡à¤‚)",doses:"à¤–à¥à¤°à¤¾à¤•à¥‡à¤‚",
  stockSummary:"à¤ªà¤¾à¤‰à¤š à¤®à¥‡à¤‚ à¤•à¥à¤² à¤¸à¥à¤Ÿà¥‰à¤•",stockHelp:"à¤¹à¤° à¤–à¤¾à¤¨à¥‡ à¤®à¥‡à¤‚ à¤…à¤²à¤— à¤°à¤‚à¤—, à¤–à¥à¤°à¤¾à¤• à¤¸à¤‚à¤–à¥à¤¯à¤¾ à¤”à¤° à¤°à¥€à¤¸à¥à¤Ÿà¥‰à¤• à¤¸à¥€à¤®à¤¾ à¤µà¤¾à¤²à¥‡ à¤šà¤¾à¤° à¤¸à¤®à¤¯ à¤•à¥‡ à¤ªà¤¾à¤‰à¤š à¤¹à¥ˆà¤‚à¥¤",
  redColor:"à¤²à¤¾à¤²",blueColor:"à¤¨à¥€à¤²à¤¾",greenColor:"à¤¹à¤°à¤¾",saveSlot:"à¤ªà¤¾à¤‰à¤š à¤¸à¤¹à¥‡à¤œà¥‡à¤‚",
  morningCompartment:"à¤¸à¥à¤¬à¤¹",afternoonCompartment:"à¤¦à¥‹à¤ªà¤¹à¤°",eveningCompartment:"à¤¶à¤¾à¤®",
  manageSlots:"à¤¦à¥‡à¤–à¤¨à¥‡ à¤”à¤° à¤ªà¥à¤°à¤¬à¤‚à¤§à¤¿à¤¤ à¤•à¤°à¤¨à¥‡ à¤•à¥‡ à¤²à¤¿à¤ à¤¸à¥à¤²à¥‰à¤Ÿ à¤šà¥à¤¨à¥‡à¤‚",noMedication:"à¤¸à¥‡à¤Ÿ à¤¨à¤¹à¥€à¤‚",
  slotSaveError:"à¤¦à¤µà¤¾, à¤¸à¤¹à¥€ à¤¸à¤®à¤¯ à¤”à¤° à¤•à¥à¤·à¤®à¤¤à¤¾ à¤•à¥‡ à¤­à¥€à¤¤à¤° à¤ªà¥‚à¤°à¥à¤£à¤¾à¤‚à¤• à¤¸à¥à¤Ÿà¥‰à¤• à¤®à¤¾à¤¨ à¤¦à¤°à¥à¤œ à¤•à¤°à¥‡à¤‚à¥¤"
});
Object.assign(T.ta,{
  slot:"à®‡à®Ÿà®®à¯",pouches:"à®®à®°à¯à®¨à¯à®¤à¯à®ªà¯ à®ªà¯ˆà®•à®³à¯ à®®à®±à¯à®±à¯à®®à¯ à®Ÿà¯‹à®¸à¯ à®¨à¯‡à®°à®™à¯à®•à®³à¯",medicine:"à®®à®°à¯à®¨à¯à®¤à¯",doseTime:"à®Ÿà¯‹à®¸à¯ à®¨à¯‡à®°à®®à¯",pouchColor:"à®ªà¯ˆà®¯à®¿à®©à¯ à®¨à®¿à®±à®®à¯",
  remainingDoses:"à®®à¯€à®¤à®®à¯à®³à¯à®³ à®Ÿà¯‹à®¸à¯à®•à®³à¯",capacityDoses:"à®ªà¯ˆ à®•à¯Šà®³à¯à®³à®³à®µà¯ (à®Ÿà¯‹à®¸à¯à®•à®³à¯)",lowStockAt:"à®•à¯à®±à¯ˆà®¨à¯à®¤ à®‡à®°à¯à®ªà¯à®ªà¯ à®Žà®šà¯à®šà®°à®¿à®•à¯à®•à¯ˆ (à®Ÿà¯‹à®¸à¯à®•à®³à¯)",doses:"à®Ÿà¯‹à®¸à¯à®•à®³à¯",
  stockSummary:"à®ªà¯ˆà®•à®³à®¿à®©à¯ à®®à¯Šà®¤à¯à®¤ à®‡à®°à¯à®ªà¯à®ªà¯",stockHelp:"à®’à®µà¯à®µà¯Šà®°à¯ à®ªà¯†à®Ÿà¯à®Ÿà®¿à®¯à®¿à®²à¯à®®à¯ à®¤à®©à®¿à®¤à¯à®¤ à®¨à®¿à®±à®®à¯, à®Ÿà¯‹à®¸à¯ à®Žà®£à¯à®£à®¿à®•à¯à®•à¯ˆ à®®à®±à¯à®±à¯à®®à¯ à®®à¯€à®³à¯à®¨à®¿à®°à®ªà¯à®ªà¯ à®µà®°à®®à¯à®ªà¯à®•à®³à¯à®Ÿà®©à¯ à®¨à®¾à®©à¯à®•à¯ à®¨à¯‡à®°à®ªà¯ à®ªà¯ˆà®•à®³à¯ à®‰à®³à¯à®³à®©.",
  redColor:"à®šà®¿à®µà®ªà¯à®ªà¯",blueColor:"à®¨à¯€à®²à®®à¯",greenColor:"à®ªà®šà¯à®šà¯ˆ",saveSlot:"à®ªà¯ˆà®¯à¯ˆà®šà¯ à®šà¯‡à®®à®¿",
  morningCompartment:"à®•à®¾à®²à¯ˆ",afternoonCompartment:"à®®à®¤à®¿à®¯à®®à¯",eveningCompartment:"à®®à®¾à®²à¯ˆ",
  manageSlots:"à®ªà®¾à®°à¯à®•à¯à®•à®µà¯à®®à¯ à®¨à®¿à®°à¯à®µà®•à®¿à®•à¯à®•à®µà¯à®®à¯ à®Ÿà¯‹à®¸à¯ à®‡à®Ÿà®™à¯à®•à®³à¯ˆà®¤à¯ à®¤à¯‡à®°à¯à®¨à¯à®¤à¯†à®Ÿà¯à®•à¯à®•à®µà¯à®®à¯",noMedication:"à®…à®®à¯ˆà®•à¯à®•à®ªà¯à®ªà®Ÿà®µà®¿à®²à¯à®²à¯ˆ",
  slotSaveError:"à®®à®°à¯à®¨à¯à®¤à¯, à®šà®°à®¿à®¯à®¾à®© à®¨à¯‡à®°à®®à¯ à®®à®±à¯à®±à¯à®®à¯ à®•à¯Šà®³à¯à®³à®³à®µà¯à®•à¯à®•à¯à®³à¯ à®®à¯à®´à¯ à®Žà®£à¯ à®‡à®°à¯à®ªà¯à®ªà¯ˆ à®‰à®³à¯à®³à®¿à®Ÿà®µà¯à®®à¯."
});
Object.assign(T.en,{
  dailyReports:"Daily slot reports",reportTitle:"Daily slot reports",
  reportIntro:"Choose a date, compartment, and dose slots to review the recorded daily activity.",
  closeReport:"Close",reportDate:"Report date",reportCompartment:"Compartment",allCompartments:"All compartments",
  chooseSlots:"Choose slots to include",selectAll:"Select all",clearAll:"Clear all",reportSummary:"Daily summary",
  reportSlotsCount:"Selected slots",reportEventsCount:"Recorded events",reportTaken:"Doses taken",
  reportMissed:"Missed doses",reportStock:"Current stock",reportActivity:"Medication activity",
  reportNoActivity:"No medication activity recorded for this slot on this day.",
  reportNoSelection:"Select at least one slot to view its report.",
  reportNoSlots:"No medication slots are configured.",
  reportNoActivityAny:"No medication activity found for the selected slots and date.",
  reportUnassigned:"Compartment activity (slot not identified)"
});
Object.assign(T.ne,{
  dailyReports:"à¤¦à¥ˆà¤¨à¤¿à¤• à¤®à¤¾à¤¤à¥à¤°à¤¾ à¤µà¤¿à¤µà¤°à¤£",reportTitle:"à¤¦à¥ˆà¤¨à¤¿à¤• à¤®à¤¾à¤¤à¥à¤°à¤¾ à¤µà¤¿à¤µà¤°à¤£",
  reportIntro:"à¤°à¥‡à¤•à¤°à¥à¤¡ à¤—à¤°à¤¿à¤à¤•à¥‹ à¤¦à¥ˆà¤¨à¤¿à¤• à¤—à¤¤à¤¿à¤µà¤¿à¤§à¤¿ à¤¹à¥‡à¤°à¥à¤¨ à¤®à¤¿à¤¤à¤¿, à¤–à¤£à¥à¤¡ à¤° à¤®à¤¾à¤¤à¥à¤°à¤¾ à¤¸à¤®à¤¯ à¤›à¤¾à¤¨à¥à¤¨à¥à¤¹à¥‹à¤¸à¥à¥¤",
  closeReport:"à¤¬à¤¨à¥à¤¦ à¤—à¤°à¥à¤¨à¥à¤¹à¥‹à¤¸à¥",reportDate:"à¤µà¤¿à¤µà¤°à¤£ à¤®à¤¿à¤¤à¤¿",reportCompartment:"à¤”à¤·à¤§à¤¿ à¤–à¤£à¥à¤¡",allCompartments:"à¤¸à¤¬à¥ˆ à¤–à¤£à¥à¤¡",
  chooseSlots:"à¤¸à¤®à¤¾à¤µà¥‡à¤¶ à¤—à¤°à¥à¤¨à¥‡ à¤®à¤¾à¤¤à¥à¤°à¤¾ à¤¸à¤®à¤¯ à¤›à¤¾à¤¨à¥à¤¨à¥à¤¹à¥‹à¤¸à¥",selectAll:"à¤¸à¤¬à¥ˆ à¤›à¤¾à¤¨à¥à¤¨à¥à¤¹à¥‹à¤¸à¥",clearAll:"à¤¸à¤¬à¥ˆ à¤¹à¤Ÿà¤¾à¤‰à¤¨à¥à¤¹à¥‹à¤¸à¥",reportSummary:"à¤¦à¥ˆà¤¨à¤¿à¤• à¤¸à¤¾à¤°à¤¾à¤‚à¤¶",
  reportSlotsCount:"à¤›à¤¾à¤¨à¤¿à¤à¤•à¤¾ à¤¥à¥ˆà¤²à¥€",reportEventsCount:"à¤°à¥‡à¤•à¤°à¥à¤¡ à¤—à¤°à¤¿à¤à¤•à¤¾ à¤—à¤¤à¤¿à¤µà¤¿à¤§à¤¿",reportTaken:"à¤²à¤¿à¤‡à¤à¤•à¤¾ à¤®à¤¾à¤¤à¥à¤°à¤¾",
  reportMissed:"à¤›à¥à¤Ÿà¥‡à¤•à¤¾ à¤®à¤¾à¤¤à¥à¤°à¤¾",reportStock:"à¤¹à¤¾à¤²à¤•à¥‹ à¤®à¥Œà¤œà¥à¤¦à¤¾à¤¤",reportActivity:"à¤”à¤·à¤§à¤¿ à¤—à¤¤à¤¿à¤µà¤¿à¤§à¤¿",
  reportNoActivity:"à¤¯à¥‹ à¤¦à¤¿à¤¨ à¤¯à¤¸ à¤¥à¥ˆà¤²à¥€à¤•à¤¾ à¤²à¤¾à¤—à¤¿ à¤•à¥à¤¨à¥ˆ à¤”à¤·à¤§à¤¿ à¤—à¤¤à¤¿à¤µà¤¿à¤§à¤¿ à¤°à¥‡à¤•à¤°à¥à¤¡ à¤›à¥ˆà¤¨à¥¤",
  reportNoSelection:"à¤µà¤¿à¤µà¤°à¤£ à¤¹à¥‡à¤°à¥à¤¨ à¤•à¤®à¥à¤¤à¥€à¤®à¤¾ à¤à¤‰à¤Ÿà¤¾ à¤®à¤¾à¤¤à¥à¤°à¤¾ à¤¸à¤®à¤¯ à¤›à¤¾à¤¨à¥à¤¨à¥à¤¹à¥‹à¤¸à¥à¥¤",
  reportNoSlots:"à¤”à¤·à¤§à¤¿à¤•à¤¾ à¤®à¤¾à¤¤à¥à¤°à¤¾ à¤¸à¤®à¤¯ à¤•à¤¨à¥à¤«à¤¿à¤—à¤° à¤—à¤°à¤¿à¤à¤•à¥‹ à¤›à¥ˆà¤¨à¥¤",
  reportNoActivityAny:"à¤›à¤¾à¤¨à¤¿à¤à¤•à¤¾ à¤¥à¥ˆà¤²à¥€ à¤° à¤®à¤¿à¤¤à¤¿à¤•à¤¾ à¤²à¤¾à¤—à¤¿ à¤•à¥à¤¨à¥ˆ à¤”à¤·à¤§à¤¿ à¤—à¤¤à¤¿à¤µà¤¿à¤§à¤¿ à¤­à¥‡à¤Ÿà¤¿à¤à¤¨à¥¤",
  reportUnassigned:"à¤–à¤£à¥à¤¡à¤•à¤¾ à¤—à¤¤à¤¿à¤µà¤¿à¤§à¤¿ (à¤¥à¥ˆà¤²à¥€ à¤ªà¤¹à¤¿à¤šà¤¾à¤¨ à¤­à¤à¤¨)"
});
Object.assign(T.hi,{
  dailyReports:"à¤¦à¥ˆà¤¨à¤¿à¤• à¤–à¥à¤°à¤¾à¤• à¤°à¤¿à¤ªà¥‹à¤°à¥à¤Ÿ",reportTitle:"à¤¦à¥ˆà¤¨à¤¿à¤• à¤–à¥à¤°à¤¾à¤• à¤°à¤¿à¤ªà¥‹à¤°à¥à¤Ÿ",
  reportIntro:"à¤°à¤¿à¤•à¥‰à¤°à¥à¤¡ à¤•à¥€ à¤—à¤ˆ à¤¦à¥ˆà¤¨à¤¿à¤• à¤—à¤¤à¤¿à¤µà¤¿à¤§à¤¿ à¤¦à¥‡à¤–à¤¨à¥‡ à¤•à¥‡ à¤²à¤¿à¤ à¤¤à¤¾à¤°à¥€à¤–, à¤–à¤¾à¤¨à¤¾ à¤”à¤° à¤–à¥à¤°à¤¾à¤• à¤¸à¥à¤²à¥‰à¤Ÿ à¤šà¥à¤¨à¥‡à¤‚à¥¤",
  closeReport:"à¤¬à¤‚à¤¦ à¤•à¤°à¥‡à¤‚",reportDate:"à¤°à¤¿à¤ªà¥‹à¤°à¥à¤Ÿ à¤•à¥€ à¤¤à¤¾à¤°à¥€à¤–",reportCompartment:"à¤¦à¤µà¤¾ à¤•à¤¾ à¤–à¤¾à¤¨à¤¾",allCompartments:"à¤¸à¤­à¥€ à¤–à¤¾à¤¨à¥‡",
  chooseSlots:"à¤¶à¤¾à¤®à¤¿à¤² à¤•à¤°à¤¨à¥‡ à¤•à¥‡ à¤²à¤¿à¤ à¤¸à¥à¤²à¥‰à¤Ÿ à¤šà¥à¤¨à¥‡à¤‚",selectAll:"à¤¸à¤­à¥€ à¤šà¥à¤¨à¥‡à¤‚",clearAll:"à¤¸à¤­à¥€ à¤¹à¤Ÿà¤¾à¤à¤",reportSummary:"à¤¦à¥ˆà¤¨à¤¿à¤• à¤¸à¤¾à¤°à¤¾à¤‚à¤¶",
  reportSlotsCount:"à¤šà¥à¤¨à¥‡ à¤—à¤ à¤¸à¥à¤²à¥‰à¤Ÿ",reportEventsCount:"à¤°à¤¿à¤•à¥‰à¤°à¥à¤¡ à¤•à¥€ à¤—à¤ˆ à¤—à¤¤à¤¿à¤µà¤¿à¤§à¤¿à¤¯à¤¾à¤",reportTaken:"à¤²à¥€ à¤—à¤ˆ à¤–à¥à¤°à¤¾à¤•à¥‡à¤‚",
  reportMissed:"à¤›à¥‚à¤Ÿà¥€ à¤¹à¥à¤ˆ à¤–à¥à¤°à¤¾à¤•à¥‡à¤‚",reportStock:"à¤®à¥Œà¤œà¥‚à¤¦à¤¾ à¤¸à¥à¤Ÿà¥‰à¤•",reportActivity:"à¤¦à¤µà¤¾ à¤—à¤¤à¤¿à¤µà¤¿à¤§à¤¿",
  reportNoActivity:"à¤‡à¤¸ à¤¦à¤¿à¤¨ à¤‡à¤¸ à¤ªà¤¾à¤‰à¤š à¤•à¥‡ à¤²à¤¿à¤ à¤•à¥‹à¤ˆ à¤¦à¤µà¤¾ à¤—à¤¤à¤¿à¤µà¤¿à¤§à¤¿ à¤°à¤¿à¤•à¥‰à¤°à¥à¤¡ à¤¨à¤¹à¥€à¤‚ à¤¹à¥à¤ˆà¥¤",
  reportNoSelection:"à¤°à¤¿à¤ªà¥‹à¤°à¥à¤Ÿ à¤¦à¥‡à¤–à¤¨à¥‡ à¤•à¥‡ à¤²à¤¿à¤ à¤•à¤® à¤¸à¥‡ à¤•à¤® à¤à¤• à¤¸à¥à¤²à¥‰à¤Ÿ à¤šà¥à¤¨à¥‡à¤‚à¥¤",
  reportNoSlots:"à¤¦à¤µà¤¾ à¤•à¥‡ à¤¸à¥à¤²à¥‰à¤Ÿ à¤•à¥‰à¤¨à¥à¤«à¤¼à¤¿à¤—à¤° à¤¨à¤¹à¥€à¤‚ à¤¹à¥ˆà¤‚à¥¤",
  reportNoActivityAny:"à¤šà¥à¤¨à¥‡ à¤—à¤ à¤¸à¥à¤²à¥‰à¤Ÿ à¤”à¤° à¤¤à¤¾à¤°à¥€à¤– à¤•à¥‡ à¤²à¤¿à¤ à¤•à¥‹à¤ˆ à¤¦à¤µà¤¾ à¤—à¤¤à¤¿à¤µà¤¿à¤§à¤¿ à¤¨à¤¹à¥€à¤‚ à¤®à¤¿à¤²à¥€à¥¤",
  reportUnassigned:"à¤–à¤¾à¤¨à¥‡ à¤•à¥€ à¤—à¤¤à¤¿à¤µà¤¿à¤§à¤¿ (à¤¸à¥à¤²à¥‰à¤Ÿ à¤•à¥€ à¤ªà¤¹à¤šà¤¾à¤¨ à¤¨à¤¹à¥€à¤‚ à¤¹à¥à¤ˆ)"
});
Object.assign(T.ta,{
  dailyReports:"à®¤à®¿à®©à®šà®°à®¿ à®Ÿà¯‹à®¸à¯ à®…à®±à®¿à®•à¯à®•à¯ˆà®•à®³à¯",reportTitle:"à®¤à®¿à®©à®šà®°à®¿ à®Ÿà¯‹à®¸à¯ à®…à®±à®¿à®•à¯à®•à¯ˆà®•à®³à¯",
  reportIntro:"à®ªà®¤à®¿à®µà®¾à®© à®¤à®¿à®©à®šà®°à®¿ à®šà¯†à®¯à®²à¯à®ªà®¾à®Ÿà¯à®Ÿà¯ˆà®ªà¯ à®ªà®¾à®°à¯à®•à¯à®• à®¤à¯‡à®¤à®¿, à®ªà¯†à®Ÿà¯à®Ÿà®¿ à®®à®±à¯à®±à¯à®®à¯ à®Ÿà¯‹à®¸à¯ à®‡à®Ÿà®™à¯à®•à®³à¯ˆà®¤à¯ à®¤à¯‡à®°à¯à®¨à¯à®¤à¯†à®Ÿà¯à®•à¯à®•à®µà¯à®®à¯.",
  closeReport:"à®®à¯‚à®Ÿà¯",reportDate:"à®…à®±à®¿à®•à¯à®•à¯ˆ à®¤à¯‡à®¤à®¿",reportCompartment:"à®®à®°à¯à®¨à¯à®¤à¯à®ªà¯ à®ªà¯†à®Ÿà¯à®Ÿà®¿",allCompartments:"à®…à®©à¯ˆà®¤à¯à®¤à¯ à®ªà¯†à®Ÿà¯à®Ÿà®¿à®•à®³à¯à®®à¯",
  chooseSlots:"à®šà¯‡à®°à¯à®•à¯à®• à®µà¯‡à®£à¯à®Ÿà®¿à®¯ à®‡à®Ÿà®™à¯à®•à®³à¯ˆà®¤à¯ à®¤à¯‡à®°à¯à®¨à¯à®¤à¯†à®Ÿà¯à®•à¯à®•à®µà¯à®®à¯",selectAll:"à®…à®©à¯ˆà®¤à¯à®¤à¯ˆà®¯à¯à®®à¯ à®¤à¯‡à®°à¯à®¨à¯à®¤à¯†à®Ÿà¯",clearAll:"à®…à®©à¯ˆà®¤à¯à®¤à¯ˆà®¯à¯à®®à¯ à®¨à¯€à®•à¯à®•à¯",reportSummary:"à®¤à®¿à®©à®šà®°à®¿ à®šà¯à®°à¯à®•à¯à®•à®®à¯",
  reportSlotsCount:"à®¤à¯‡à®°à¯à®¨à¯à®¤à¯†à®Ÿà¯à®¤à¯à®¤ à®‡à®Ÿà®™à¯à®•à®³à¯",reportEventsCount:"à®ªà®¤à®¿à®µà®¾à®© à®¨à®¿à®•à®´à¯à®µà¯à®•à®³à¯",reportTaken:"à®Žà®Ÿà¯à®¤à¯à®¤ à®Ÿà¯‹à®¸à¯à®•à®³à¯",
  reportMissed:"à®¤à®µà®±à®¿à®¯ à®Ÿà¯‹à®¸à¯à®•à®³à¯",reportStock:"à®¤à®±à¯à®ªà¯‹à®¤à¯ˆà®¯ à®‡à®°à¯à®ªà¯à®ªà¯",reportActivity:"à®®à®°à¯à®¨à¯à®¤à¯à®šà¯ à®šà¯†à®¯à®²à¯à®ªà®¾à®Ÿà¯",
  reportNoActivity:"à®‡à®¨à¯à®¤ à®¨à®¾à®³à®¿à®²à¯ à®‡à®¨à¯à®¤à®ªà¯ à®ªà¯ˆà®•à¯à®•à®¾à®© à®®à®°à¯à®¨à¯à®¤à¯à®šà¯ à®šà¯†à®¯à®²à¯à®ªà®¾à®Ÿà¯ à®ªà®¤à®¿à®µà®¾à®•à®µà®¿à®²à¯à®²à¯ˆ.",
  reportNoSelection:"à®…à®±à®¿à®•à¯à®•à¯ˆà®¯à¯ˆà®ªà¯ à®ªà®¾à®°à¯à®•à¯à®• à®•à¯à®±à¯ˆà®¨à¯à®¤à®¤à¯ à®’à®°à¯ à®‡à®Ÿà®¤à¯à®¤à¯ˆà®¤à¯ à®¤à¯‡à®°à¯à®¨à¯à®¤à¯†à®Ÿà¯à®•à¯à®•à®µà¯à®®à¯.",
  reportNoSlots:"à®®à®°à¯à®¨à¯à®¤à¯ à®‡à®Ÿà®™à¯à®•à®³à¯ à®…à®®à¯ˆà®•à¯à®•à®ªà¯à®ªà®Ÿà®µà®¿à®²à¯à®²à¯ˆ.",
  reportNoActivityAny:"à®¤à¯‡à®°à¯à®¨à¯à®¤à¯†à®Ÿà¯à®¤à¯à®¤ à®‡à®Ÿà®™à¯à®•à®³à¯ à®®à®±à¯à®±à¯à®®à¯ à®¤à¯‡à®¤à®¿à®•à¯à®•à¯ à®®à®°à¯à®¨à¯à®¤à¯à®šà¯ à®šà¯†à®¯à®²à¯à®ªà®¾à®Ÿà¯ à®‡à®²à¯à®²à¯ˆ.",
  reportUnassigned:"à®ªà¯†à®Ÿà¯à®Ÿà®¿à®šà¯ à®šà¯†à®¯à®²à¯à®ªà®¾à®Ÿà¯ (à®‡à®Ÿà®®à¯ à®…à®Ÿà¯ˆà®¯à®¾à®³à®®à¯ à®•à®¾à®£à®ªà¯à®ªà®Ÿà®µà®¿à®²à¯à®²à¯ˆ)"
});
let lang = "en", filter = "all", patientMode = false, reportCompartmentInitialized = false;
const slotViews = Object.create(null);
const t = k => (T[lang] && T[lang][k]) || T.en[k] || k;

/* ---------- 3. State + data layer ---------- */
let S = {device:{}, compartments:{}, sensors:{}, config:{language:"en"}, events:[]};
const dismissed = new Set();
let ready = false, alertsOn = false, audio = null, write, update, firebaseConnected = null, liveDatabase = null;
const liveProject = LIVE && FIREBASE_CONFIG.projectId === "med-sync-5ae95";
let authRole = "guardian";
let writeStatusTimer;

function setWriteStatus(message, kind = ""){
  const el = $("#writeStatus");
  el.textContent = message;
  el.className = "write-status"+(kind ? " "+kind : "");
  clearTimeout(writeStatusTimer);
  if (message && kind !== "error") writeStatusTimer = setTimeout(() => { el.textContent = ""; el.className = "write-status"; }, 5000);
}

function setPath(path, val){            // demo-mode writer
  const p = path.split("/"); let o = S;
  p.slice(0,-1).forEach(k => o = (o[k] = o[k] || {}));
  o[p[p.length-1]] = val; render();
}

function updateLiveState(data){
  const schedules = data.schedules && Array.isArray(data.schedules.schedules) ? data.schedules.schedules : [];
  const stockState = data.stock && Array.isArray(data.stock.compartments) ? data.stock.compartments : [];
  const status = data.deviceStatus && typeof data.deviceStatus === "object" ? data.deviceStatus : {};
  const doorStates = new Map((Array.isArray(status.compartments) ? status.compartments : [])
    .filter(item => item && [1,2,3].includes(Number(item.compartment)))
    .map(item => [Number(item.compartment), item.doorOpen === true]));
  const stockByCompartment = new Map(stockState.filter(item => item && [1,2,3].includes(Number(item.compartment)))
    .map(item => [Number(item.compartment), item]));
  const schedulesByCompartment = new Map([[1,[]],[2,[]],[3,[]]]);

  schedules.forEach(item => {
    if (!item || ![1,2,3].includes(Number(item.compartment)) || !validDoseTime(item.time)) return;
    schedulesByCompartment.get(Number(item.compartment)).push(item);
  });
  schedulesByCompartment.forEach(items => items.sort((a,b) => String(a.time).localeCompare(String(b.time))));

  const compartments = {};
  [1,2,3].forEach(number => {
    const key = "c"+number;
    const stock = stockByCompartment.get(number) || {};
    const scheduled = schedulesByCompartment.get(number);
    const displaySchedules = scheduled.slice(0,4);
    if (!displaySchedules.length && stock.medicineName) {
      displaySchedules.push({id:"stock-"+number,name:stock.medicineName,time:"",enabled:false,days:[0,1,2,3,4,5,6],compartment:number});
    }
    const slots = {};
    displaySchedules.forEach((schedule,index) => {
      slots["slot"+(index+1)] = {
        scheduleId:typeof schedule.id === "string" ? schedule.id : "",
        days:Array.isArray(schedule.days) ? schedule.days : [0,1,2,3,4,5,6],
        medicine:typeof stock.medicineName === "string" && stock.medicineName ? stock.medicineName :
          (typeof schedule.name === "string" ? schedule.name : ""),
        time:validDoseTime(schedule.time) ? schedule.time : "",
        pouch:DATABASE_POUCH_COLORS.includes(stock.color) ? stock.color : DATABASE_POUCH_COLORS[number-1],
        stock:normalizeCopyQuantity(stock.quantity),
        capacity:null,
        lowStockAt:normalizeCopyQuantity(stock.lowStockThreshold) ?? 0,
        unit:typeof stock.unit === "string" ? stock.unit : "doses",
        enabled:schedule.enabled !== false && validDoseTime(schedule.time)
      };
    });
    while (Object.keys(slots).length < 4) {
      const index = Object.keys(slots).length+1;
      slots["slot"+index] = {
        scheduleId:"",days:[0,1,2,3,4,5,6],medicine:"",time:"",
        pouch:DATABASE_POUCH_COLORS[number-1],stock:normalizeCopyQuantity(stock.quantity),
        capacity:null,lowStockAt:normalizeCopyQuantity(stock.lowStockThreshold) ?? 0,
        unit:typeof stock.unit === "string" ? stock.unit : "doses",enabled:false
      };
    }
    const lastOpen = Object.values(data.events || {}).filter(event =>
      event && event.type === "compartment_opened" && Number(event.compartment) === number)
      .reduce((latest,event) => Math.max(latest,Number(event.receivedAtMs)||0),0);
    compartments[key] = {
      name:typeof stock.medicineName === "string" && stock.medicineName ? stock.medicineName : "Compartment "+number,
      drawer:doorStates.has(number) ? (doorStates.get(number) ? "open" : "closed") : "unknown",
      stockQuantity:normalizeCopyQuantity(stock.quantity),
      stockUnit:typeof stock.unit === "string" ? stock.unit : "doses",
      lowStockAt:normalizeStock(stock.lowStockThreshold,1000000) ?? 0,
      lastOpened:lastOpen || null,
      slots
    };
  });

  const rawEvents = data.events && typeof data.events === "object" && !Array.isArray(data.events) ? data.events : {};
  const typeMap = {
    compartment_opened:event => event.expectedAccess === true ? "scheduled_access" : "unexpected_access",
    compartment_closed:() => "compartment_closed",
    dose_accessed:() => "dose_taken",
    missed_dose:() => "missed_dose",
    human_detected:() => "human",
    human_cleared:() => "human_cleared",
    alarm_started:() => "alarm_started",
    alarm_acknowledged:() => "alarm_acknowledged"
  };
  const events = Object.entries(rawEvents).map(([id,event]) => {
    if (!event || typeof event !== "object") return null;
    const ts = finiteTime(event.receivedAtMs);
    const mapType = typeMap[event.type];
    if (!ts || !mapType) return null;
    const compartmentNumber = Number(event.compartment);
    const compartment = [1,2,3].includes(compartmentNumber) ? "c"+compartmentNumber : "";
    const related = compartment ? schedulesByCompartment.get(compartmentNumber) : [];
    const scheduleIndex = typeof event.scheduleId === "string" ? related.findIndex(item => item.id === event.scheduleId) : -1;
    return {
      id:String(event.eventId || id),ts,type:mapType(event),
      compartment,scheduleId:event.scheduleId || "",
      slot:scheduleIndex >= 0 && scheduleIndex < 4 ? "slot"+(scheduleIndex+1) : ""
    };
  }).filter(Boolean).sort((a,b) => a.ts-b.ts).slice(-150);

  S.device = {
    lastSeen:finiteTime(status.lastSeenMs),
    wifiRssi:Number.isFinite(Number(status.rssiDbm)) ? Number(status.rssiDbm) : null,
    wifiConnected:status.wifiConnected === true,
    rtcAvailable:status.rtcAvailable === true,
    batteryPercent:status.batteryPercent
  };
  S.compartments = compartments;
  S.sensors = {
    pir:{motion:typeof status.motionDetected === "boolean" ? status.motionDetected : null},
    camera:{humanDetected:typeof status.humanPresent === "boolean" ? status.humanPresent : null}
  };
  S.events = events;
  render();
}

if (LIVE) {
  firebase.initializeApp(FIREBASE_CONFIG);
  const db = firebase.database();
  liveDatabase = db;
  const auth = firebase.auth();
  $("#signOut").onclick = () => auth.signOut()
    .then(() => window.location.replace("MED-SYNC-login.html"))
    .catch(error => setWriteStatus("Could not sign out: "+error.message, "error"));
  auth.onAuthStateChanged(async user => {
    if (!user) {
      window.location.replace("MED-SYNC-login.html");
      return;
    }
    try {
      authRole = sessionStorage.getItem("medibox.role."+user.uid) === "patient" ? "patient" : "guardian";
      if (!liveProject) throw new Error("This site is not configured for the connected MED-SYNC Firebase project.");
      const userData = db.ref("medsync");
      write = (path, val) => userData.child(path).set(val)
        .then(() => setWriteStatus("Saved.", "success"))
        .catch(error => setWriteStatus("Could not save: "+error.message, "error"));
      update = (path, val) => userData.child(path).update(val)
        .then(() => setWriteStatus("Saved.", "success"))
        .catch(error => setWriteStatus("Could not save: "+error.message, "error"));

      setViewMode(authRole === "patient");
      $("#viewMode").hidden = authRole === "patient";
      const liveData = {schedules:null,stock:null,deviceStatus:null,events:null};
      const loaded = new Set();
      const approvalHint = " Verify this UID in Firebase Authentication, then approve it once at /medsyncAccess/"+user.uid+"/role as either \"guardian\" or \"patient\" after deploying the database rules.";
      const onData = key => snapshot => {
        liveData[key] = snapshot.val();
        loaded.add(key);
        updateLiveState(liveData);
        if (loaded.size === 4) {
          if (Object.values(liveData).every(value => value === null)) {
            setWriteStatus("Firebase connected, but no data exists under /medsync yet. Check the database URL and data path.", "error");
          } else {
            setWriteStatus("", "");
          }
        }
      };
      db.ref("medsync/schedules").on("value", onData("schedules"), error => setWriteStatus("Could not read schedules ("+error.code+"): "+error.message+approvalHint,"error"));
      db.ref("medsync/stock").on("value", onData("stock"), error => setWriteStatus("Could not read stock ("+error.code+"): "+error.message+approvalHint,"error"));
      db.ref("medsync/deviceStatus").on("value", onData("deviceStatus"), error => setWriteStatus("Could not read device status ("+error.code+"): "+error.message+approvalHint,"error"));
      db.ref("medsync/events").orderByChild("receivedAtMs").limitToLast(150)
        .on("value", onData("events"), error => setWriteStatus("Could not read events ("+error.code+"): "+error.message+approvalHint,"error"));
      db.ref(".info/connected").on("value", s => { firebaseConnected = !!s.val(); render(); });
      setTimeout(() => ready = true, 2500);
    } catch (error) {
      setWriteStatus("Could not load the signed-in account: "+error.message, "error");
      try {
        await auth.signOut();
      } catch (signOutError) {
        setWriteStatus("Could not clear the invalid session: "+signOutError.message, "error");
      }
      // "?reason=" stops the login page from bouncing the user straight back here.
      window.location.replace("MED-SYNC-login.html?reason=session-error");
    }
  });
} else {
  write = setPath;
  update = (path, val) => {
    Object.entries(val).forEach(([key, child]) => setPath(path+"/"+key, child));
  };
  $("#demo").hidden = false;
}

/* ---------- 4. Rendering ---------- */
const hhmm = ts => finiteTime(ts) ? new Date(ts).toLocaleTimeString(lang === "ne" ? "ne-NP" : lang === "hi" ? "hi-IN" : lang === "ta" ? "ta-IN" : "en-US", {hour:"2-digit", minute:"2-digit"}) : "-";
const ago = ts => { if(!ts) return t("never"); const m = Math.round((Date.now()-ts)/60000);
  return m < 1 ? "<1 min" : m < 60 ? m+" min" : m < 1440 ? Math.round(m/60)+" h" : Math.round(m/1440)+" d"; };
function medicationSlots(c){
  c = c && typeof c === "object" ? c : {};
  const legacyTimes = normalizeSchedule(c.schedule);
  const hasSlots = Array.isArray(c.slots) || (c.slots && typeof c.slots === "object");
  const source = Array.isArray(c.slots) ? c.slots :
    hasSlots ? ["slot1","slot2","slot3","slot4"].map(id => c.slots[id]) : [];
  return [0,1,2,3].map(index => {
    const raw = source[index] && typeof source[index] === "object" ? source[index] : {};
    const storedCapacity = normalizeStock(raw.capacity, 100000) ??
      (!hasSlots && index === 0 ? normalizeStock(c.capacity, 100000) : null);
    const capacity = liveProject ? null : (storedCapacity ?? 30);
    const medicine = typeof raw.medicine === "string" ? raw.medicine :
      (!hasSlots && index === 0 && typeof c.name === "string" ? c.name : "");
    const time = validDoseTime(raw.time) ? raw.time : (!hasSlots ? legacyTimes[index] || "" : "");
    const stockLimit = capacity ?? 1000000;
    const normalizeQuantity = liveProject ? normalizeCopyQuantity : value => normalizeStock(value,stockLimit);
    const stock = normalizeQuantity(raw.stock) ??
      (!hasSlots && index === 0 ? normalizeQuantity(c.stock) : null);
    const lowStockAt = normalizeQuantity(raw.lowStockAt) ??
      (!hasSlots && index === 0 ? normalizeQuantity(c.lowStockAt) : null) ?? Math.min(5, capacity ?? 5);
    const pouch = POUCH_COLORS.includes(raw.pouch) ? raw.pouch :
      (!hasSlots && index === 0 && POUCH_COLORS.includes(c.pouch) ? c.pouch : POUCH_COLORS[index]);
    const enabled = raw.enabled === false ? false : Boolean(medicine || time || stock !== null);
    return {
      id:"slot"+(index+1),medicine,time,pouch,stock,capacity,lowStockAt,enabled,
      scheduleId:typeof raw.scheduleId === "string" ? raw.scheduleId : "",
      days:Array.isArray(raw.days) ? raw.days : [0,1,2,3,4,5,6],
      unit:typeof raw.unit === "string" ? raw.unit : "doses"
    };
  });
}
const NAMED_COMPARTMENTS = {c1:"morningCompartment",c2:"afternoonCompartment",c3:"eveningCompartment"};
function compartmentLabel(key,c){
  if (Object.prototype.hasOwnProperty.call(NAMED_COMPARTMENTS,key)) return t(NAMED_COMPARTMENTS[key]);
  return c && typeof c.name === "string" && c.name.trim() ? c.name : key;
}
const doseTimes = c => medicationSlots(c).filter(slot => slot.enabled && validDoseTime(slot.time)).map(slot => slot.time);
function nextDose(c){
  const now = new Date(), currentMinutes = now.getHours()*60 + now.getMinutes();
  for (let dayOffset=0; dayOffset<7; dayOffset++) {
    const weekday = (now.getDay()+dayOffset)%7;
    const upcoming = medicationSlots(c).filter(slot => slot.enabled && validDoseTime(slot.time) &&
      slot.days.includes(weekday)).map(slot => {
        const [hour,minute] = slot.time.split(":").map(Number);
        return {minutes:hour*60+minute,time:slot.time};
      }).filter(item => dayOffset > 0 || item.minutes >= currentMinutes).sort((a,b) => a.minutes-b.minutes);
    if (upcoming.length) return upcoming[0].time+(dayOffset ? " +"+dayOffset+"d" : "");
  }
  return "-";
}

function applyLang(){
  document.documentElement.lang = lang; $("#lang").value = lang;
  document.querySelectorAll("[data-t]").forEach(el => el.textContent = t(el.dataset.t));
  $("#enable").textContent = alertsOn ? t("enabled") : t("enable");
  $("#viewMode").textContent = t(patientMode ? "guardianMode" : "patientMode");
  render(true);
}

function render(force){
  const d = S.device || {}, now = Date.now(), on = d.lastSeen && now >= d.lastSeen && now - d.lastSeen < 90000;
  $("#dot").className = "dot " + (on ? "on" : "off");
  const connection = LIVE && firebaseConnected === false ? "Firebase disconnected" : (on ? t("online") : t("offline"));
  $("#conn").textContent = connection + (d.lastSeen ? " - " + t("seen") + " " + ago(d.lastSeen) : "") +
    (d.wifiRssi != null && Number.isFinite(Number(d.wifiRssi)) ? "  (" + Number(d.wifiRssi) + " dBm)" : "");
  renderAlerts();
  const editingComp = $("#comps").contains(document.activeElement) &&
    ["INPUT","SELECT","TEXTAREA"].includes(document.activeElement.tagName);
  if (force || !editingComp) renderComps();
  renderSensors(); renderLog(); renderPatient();
  if (!$("#reportPanel").hidden) {
    renderReportCompartments();
    renderReportSlotChoices();
    renderDailyReport();
  }
}

function activeAlerts(){
  const now = Date.now(), a = [], cs = S.compartments || {};
  S.events.filter(e => ["unexpected_access","missed_dose"].includes(e.type) && finiteTime(e.ts) && now - e.ts < 3600e3 && !dismissed.has(e.id))
    .forEach(e => a.push({id:e.id, cls:"bad", text:t(e.type)+": "+(e.compartment ? compartmentLabel(e.compartment,cs[e.compartment]) : ""), ts:e.ts}));
  Object.entries(cs).forEach(([k,c]) => {
    if (!safeKey(k) || typeof c !== "object") return;
    medicationSlots(c).forEach((slot,index) => {
      if (liveProject && index > 0) return;
      const id = "low_"+k+"_"+slot.id;
      const stock = liveProject ? normalizeCopyQuantity(slot.stock) : normalizeStock(slot.stock,slot.capacity);
      if (slot.enabled && stock != null && stock <= slot.lowStockAt && !dismissed.has(id))
        a.push({id, cls:"", text:t("low_stock")+": "+(slot.medicine||t("slot"))+" ("+compartmentLabel(k,c)+") - "+stock+" "+(liveProject?slot.unit:t("doses")), ts:0});
    });
  });
  return a;
}
function renderAlerts(){
  const a = activeAlerts();
  $("#alerts").innerHTML = a.length
    ? a.map(x => `<div class="al ${x.cls}"><span>${esc(x.text)}${x.ts?" ("+hhmm(x.ts)+")":""}</span><button type="button" class="ghost" data-dismiss="${esc(x.id)}">${t("dismiss")}</button></div>`).join("")
    : `<div class="al fine">${t("none")}</div>`;
}

function renderComps(){
  const cs = S.compartments || {};
  $("#comps").innerHTML = Object.keys(cs).filter(safeKey).sort().map(k => {
    const c = (cs[k] && typeof cs[k] === "object") ? cs[k] : {};
    const slots = medicationSlots(c), configured = slots.filter(slot => slot.medicine || slot.stock !== null);
    const capacity = liveProject ? null : configured.reduce((sum,slot) => sum + slot.capacity, 0);
    const knownStock = configured.filter(slot => slot.stock !== null);
    const stock = liveProject ? c.stockQuantity : knownStock.reduce((sum,slot) => sum + slot.stock, 0);
    const pct = capacity && knownStock.length ? Math.max(0, Math.min(100, stock/capacity*100)) : 0;
    const low = configured.some(slot => slot.stock !== null && slot.stock <= slot.lowStockAt), open = c.drawer === "open";
    const drawerState = c.drawer === "open" ? t("open") : c.drawer === "closed" ? t("closed") : t("unknown");
    const availableColors = liveProject ? DATABASE_POUCH_COLORS : POUCH_COLORS;
    const primarySlot = slots.find(slot => slot.medicine || slot.stock !== null) || slots[0];
    const compColor = POUCH[primarySlot.pouch] || POUCH.blue || "#2a61c9";
    const stockLabel = liveProject
      ? (stock == null ? "â€”" : esc(String(stock)+" "+(c.stockUnit||"doses")))
      : (knownStock.length ? stock+" "+t("doses")+" / "+capacity : "â€”");
    const slotPreview = slots.map((slot,index) => {
      const color = POUCH[slot.pouch] || "#999";
      return `<div class="slot-preview-item" title="${esc(slot.medicine || t("slot")+" "+(index+1))}">
        <i style="--slot-color:${color}"></i><b>${index+1}</b>
        <span>${esc(slot.time || "â€”")}</span>
      </div>`;
    }).join("");
    const slotMarkup = slots.map((slot,index) => {
      const lowSlot = slot.enabled && slot.stock !== null && slot.stock <= slot.lowStockAt;
      const slotPct = slot.stock === null || !slot.capacity ? 0 : Math.max(0, Math.min(100, slot.stock/slot.capacity*100));
      const unit = liveProject ? slot.unit : t("doses");
      return `<section class="med-slot ${lowSlot?"low":""}" data-slot-panel="${slot.id}" data-compartment="${esc(k)}">
        <div class="slot-heading"><span class="pouch-swatch" style="background:${POUCH[slot.pouch]||"#999"}"></span><strong>${t("slot")} ${index+1}</strong></div>
        <div class="slot-fields">
          <label for="med-${k}-${slot.id}">${t("medicine")}<input id="med-${k}-${slot.id}" value="${esc(slot.medicine)}" maxlength="80"></label>
          <label for="time-${k}-${slot.id}">${t("doseTime")}<input id="time-${k}-${slot.id}" type="time" value="${esc(slot.time)}"></label>
          ${(!liveProject || index===0) ? `<label for="color-${k}-${slot.id}">${t("pouchColor")}<select id="color-${k}-${slot.id}">
            ${availableColors.map(color => `<option value="${color}" ${slot.pouch===color?"selected":""}>${t(color+"Color")}</option>`).join("")}
          </select></label>` : ""}
          ${(!liveProject || index===0) ? `<label for="stock-${k}-${slot.id}">${liveProject?t("quantityOnHand"):t("remainingDoses")}<input id="stock-${k}-${slot.id}" type="number" min="0" max="${liveProject?1000000:slot.capacity}" step="0.001" value="${slot.stock ?? 0}"></label>` : ""}
          ${liveProject?"":`<label for="capacity-${k}-${slot.id}">${t("capacityDoses")}<input id="capacity-${k}-${slot.id}" type="number" min="1" max="100000" value="${slot.capacity}"></label>`}
          ${(!liveProject || index===0) ? `<label for="low-${k}-${slot.id}">${liveProject?t("lowStockThresholdGeneric"):t("lowStockAt")}<input id="low-${k}-${slot.id}" type="number" min="0" max="${liveProject?1000000:slot.capacity}" step="0.001" value="${slot.lowStockAt}"></label>` : ""}
        </div>
        ${liveProject && index>0 ? `<p class="section-hint">${t("stockShared")}</p>` : `<div class="slot-stock"><div class="kv"><span>${t("stock")}</span><b>${slot.stock === null ? "â€”" : liveProject ? esc(String(slot.stock)+" "+unit) : slot.stock+" "+unit+" / "+slot.capacity}</b></div>
          <div class="bar" ${liveProject?"hidden":""}><i class="${lowSlot?"low":""}" style="width:${slotPct}%"></i></div></div>`}
        <div class="slot-save"><button type="button" data-slot-save="${slot.id}" data-compartment="${k}">${t("saveSlot")}</button></div>
      </section>`;
    }).join("");
    return `<article class="comp simple-comp" style="--comp-color:${compColor}"><div class="body">
      <h3><span class="compartment-name">${esc(compartmentLabel(k,c))}</span><span class="tag ${open?"open":""}">${t("drawer")}: ${drawerState}</span></h3>
      <div class="comp-medicine"><span>${esc(slots.map(slot => slot.medicine).filter(Boolean)[0] || t("noMedication"))}</span></div>
      <div class="kv"><span>${t("drawer")}</span><b>${drawerState}</b></div>
      <div class="comp-summary"><div class="kv"><span>${t("stockSummary")}</span><b>${stockLabel}</b></div>
        <div class="bar" ${liveProject?"hidden":""}><i class="${low?"low":""}" style="width:${pct}%"></i></div></div>
      <div class="slot-preview" aria-label="${esc(t("pouches"))}">${slotPreview}</div>
      <button type="button" class="edit-stock ghost" data-edit-stock="${esc(k)}">${t("editStock")}</button>
      <details>
        <summary>${t("manageSlots")}</summary>
        <div class="slot-list">${slotMarkup}</div>
      </details>
    </div></article>`;
  }).join("");
}

function renderSensors(){
  const s = S.sensors || {}, pir = s.pir || {}, cam = s.camera || {}, hr = Date.now() - 3600e3;
  const n = ty => S.events.filter(e => e.type === ty && finiteTime(e.ts) && e.ts > hr).length;
  const row = (label, hit, count) => `<div class="s ${hit?"hit":""}"><span>${label}</span><span>${hit===null?t("notReported"):(hit?t("detected"):t("clear")+" - "+count+" "+t("hour"))}</span></div>`;
  $("#sens").innerHTML = row(t("pir"), pir.motion, n("motion")) + row(t("cam"), cam.humanDetected, n("human"));
}

function renderPatient(){
  const cs = S.compartments || {}, now = new Date(), current = now.getHours()*60 + now.getMinutes(), doses = [];
  Object.keys(cs).filter(safeKey).forEach(k => {
    const c = cs[k] && typeof cs[k] === "object" ? cs[k] : {};
    medicationSlots(c).filter(slot => slot.enabled && validDoseTime(slot.time)).forEach(slot => {
      const [hour, minute] = slot.time.split(":").map(Number);
      doses.push({
        key:k,name:slot.medicine || compartmentLabel(k,c),time:slot.time,
        minutes:hour*60+minute,color:POUCH[slot.pouch] || "#0f6e66",
        days:slot.days
      });
    });
  });
  const todayDoses = doses.filter(dose => dose.days.includes(now.getDay()))
    .sort((a,b) => a.minutes-b.minutes || a.name.localeCompare(b.name));
  let next = null;
  for (let dayOffset=0; dayOffset<7 && !next; dayOffset++) {
    const weekday = (now.getDay()+dayOffset)%7;
    next = doses.filter(dose => dose.days.includes(weekday) &&
      (dayOffset > 0 || dose.minutes >= current))
      .sort((a,b) => a.minutes-b.minutes || a.name.localeCompare(b.name))
      .map(dose => Object.assign({},dose,{dayOffset}))[0] || null;
  }
  $("#patientNext").innerHTML = next
    ? `<div><h3>${t("yourNextDose")}${next.dayOffset===1?" - "+t("tomorrow"):next.dayOffset>1?" - "+esc(new Date(now.getFullYear(),now.getMonth(),now.getDate()+next.dayOffset).toLocaleDateString()):""}</h3><strong>${esc(next.time)}</strong><div class="dose-name">${esc(next.name)}</div></div><div class="dose-mark" aria-hidden="true">+</div>`
    : `<div><h3>${t("yourNextDose")}</h3><div class="patient-empty">${t("noSchedule")}</div></div>`;
  $("#patientPlan").innerHTML = todayDoses.length
    ? todayDoses.map(d => `<article class="patient-dose" style="--dose-color:${d.color}"><time>${esc(d.time)}</time><p>${esc(d.name)}</p></article>`).join("")
    : `<div class="patient-empty">${t("noSchedule")}</div>`;
  const sensors = S.sensors || {}, pir = sensors.pir || {}, cam = sensors.camera || {};
  $("#patientSensors").innerHTML = [
    [t("pir"), pir.motion], [t("cam"), cam.humanDetected]
  ].map(([label, hit]) => `<div class="patient-sensor"><b>${label}</b><span>${hit===null?t("notReported"):(hit?t("detected"):t("clear"))}</span></div>`).join("");
}

function localDateValue(date){
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");
}

function renderReportCompartments(){
  const select = $("#reportCompartment"), previous = select.value || "*";
  const compartments = Object.keys(S.compartments || {}).filter(safeKey).sort();
  select.innerHTML = `<option value="*">${t("allCompartments")}</option>` +
    compartments.map(key => {
      return `<option value="${esc(key)}">${esc(compartmentLabel(key,S.compartments[key]))}</option>`;
    }).join("");
  if (!reportCompartmentInitialized) {
    select.value = compartments[0] || "*";
    if (compartments.length) reportCompartmentInitialized = true;
  } else {
    select.value = previous === "*" || compartments.includes(previous) ? previous : compartments[0] || "*";
  }
}

function reportSlotOptions(){
  const compartments = S.compartments || {}, selectedCompartment = $("#reportCompartment").value || "*";
  return Object.keys(compartments).filter(key => safeKey(key) && (selectedCompartment === "*" || key === selectedCompartment))
    .sort().flatMap(key => {
      const c = compartments[key] && typeof compartments[key] === "object" ? compartments[key] : {};
      return medicationSlots(c).map((slot,index) => ({
        key, slot, index, value:key+"|"+slot.id,
        compartment:compartmentLabel(key,c)
      })).filter(item => item.slot.enabled && (item.slot.medicine || validDoseTime(item.slot.time)));
    });
}

function renderReportSlotChoices(options = {}){
  const container = $("#reportSlots");
  const hadOptions = !!container.querySelector('input[type="checkbox"]');
  const selected = new Set([...container.querySelectorAll('input[type="checkbox"]:checked')].map(input => input.value));
  const slots = reportSlotOptions();
  const noMatches = options.defaultWhenNoMatch && selected.size > 0 && !slots.some(item => selected.has(item.value));
  const selectAll = options.selectAll || !hadOptions || noMatches;
  container.innerHTML = slots.length ? slots.map(item => `<label class="report-slot-choice">
    <input type="checkbox" value="${esc(item.value)}" ${selectAll || (!options.selectNone && selected.has(item.value)) ? "checked" : ""}>
    <span><b>${esc(item.compartment)} - ${t("slot")} ${item.index+1}</b>
      <small>${esc(item.slot.medicine || t("medicine"))}${item.slot.time ? " - "+esc(item.slot.time) : ""}</small></span>
  </label>`).join("") : `<div class="report-empty">${t("reportNoSlots")}</div>`;
}

const REPORT_EVENT_TYPES = new Set(["scheduled_access","unexpected_access","missed_dose","dose_taken","reminder","low_stock","restock"]);
const reportLocale = () => lang === "ne" ? "ne-NP" : lang === "hi" ? "hi-IN" : lang === "ta" ? "ta-IN" : "en-US";
function renderDailyReport(){
  const output = $("#reportOutput"), dateValue = $("#reportDate").value;
  const chosen = [...$("#reportSlots").querySelectorAll('input[type="checkbox"]:checked')]
    .map(input => input.value).filter(value => {
      const [key,slot] = value.split("|");
      return safeKey(key) && /^slot[1-4]$/.test(slot);
    });
  if (!chosen.length) {
    output.innerHTML = `<div class="report-empty">${t("reportNoSelection")}</div>`;
    return;
  }
  const dayStart = new Date(dateValue+"T00:00:00");
  if (!dateValue || !Number.isFinite(dayStart.getTime())) {
    output.innerHTML = `<div class="report-empty">${t("reportNoActivityAny")}</div>`;
    return;
  }
  const dayEnd = new Date(dayStart);
  dayEnd.setDate(dayEnd.getDate()+1);
  const chosenSet = new Set(chosen);
  const chosenCompartments = new Set(chosen.map(value => value.split("|")[0]));
  const dayEvents = S.events.filter(event => REPORT_EVENT_TYPES.has(event.type) &&
    finiteTime(event.ts) >= dayStart.getTime() && finiteTime(event.ts) < dayEnd.getTime());
  const slotEvents = dayEvents.filter(event => chosenSet.has(event.compartment+"|"+event.slot));
  const unassignedEvents = dayEvents.filter(event => !event.slot && chosenCompartments.has(event.compartment));
  const includedEvents = [...slotEvents,...unassignedEvents].sort((a,b) => a.ts-b.ts);
  const dateLabel = dayStart.toLocaleDateString(reportLocale(), {year:"numeric",month:"long",day:"numeric"});
  const eventRows = events => events.map(event => `<li><time>${hhmm(event.ts)}</time><span>${t(event.type)}</span></li>`).join("");
  const cards = chosen.map(value => {
    const [key,slotId] = value.split("|"), c = S.compartments[key] || {};
    const slot = medicationSlots(c).find(item => item.id === slotId);
    if (!slot) return "";
    const events = slotEvents.filter(event => event.compartment === key && event.slot === slotId).sort((a,b) => a.ts-b.ts);
    return `<article class="report-card">
      <h3><span>${esc(compartmentLabel(key,c))} - ${t("slot")} ${Number(slotId.slice(-1))}</span><span>${esc(slot.time || "â€”")}</span></h3>
      <p>${esc(slot.medicine || t("medicine"))}</p>
      <p>${t("reportStock")}: ${slot.stock === null ? "â€”" : liveProject ? esc(String(slot.stock)+" "+slot.unit) : slot.stock+" / "+slot.capacity+" "+t("doses")}</p>
      <p><b>${t("reportActivity")}</b></p>
      ${events.length ? `<ul>${eventRows(events)}</ul>` : `<div class="report-empty">${t("reportNoActivity")}</div>`}
    </article>`;
  }).join("");
  const unassigned = unassignedEvents.length ? `<section class="report-unassigned">
    <h3>${t("reportUnassigned")}</h3><ul>${eventRows(unassignedEvents)}</ul>
  </section>` : "";
  output.innerHTML = `<div class="report-summary">
    <div class="report-stat"><span>${t("reportDate")}</span><b>${esc(dateLabel)}</b></div>
    <div class="report-stat"><span>${t("reportSlotsCount")}</span><b>${chosen.length}</b></div>
    <div class="report-stat"><span>${t("reportEventsCount")}</span><b>${includedEvents.length}</b></div>
    <div class="report-stat"><span>${t("reportTaken")}</span><b>${includedEvents.filter(event => event.type === "dose_taken").length}</b></div>
    <div class="report-stat"><span>${t("reportMissed")}</span><b>${includedEvents.filter(event => event.type === "missed_dose").length}</b></div>
  </div><div class="report-cards">${cards}</div>${unassigned}
  ${includedEvents.length ? "" : `<div class="report-empty">${t("reportNoActivityAny")}</div>`}`;
}

function setViewMode(patient){
  if (authRole === "patient") patient = true;
  patientMode = patient;
  $("#patientView").hidden = !patient;
  $("#guardianView").hidden = patient;
  $("#viewMode").textContent = t(patient ? "guardianMode" : "patientMode");
  $("#viewMode").setAttribute("aria-pressed", String(patient));
}

const GROUPS = {all:null, access:["scheduled_access","unexpected_access","dose_taken"], warn:["unexpected_access","missed_dose","low_stock"], sens:["motion","human"]};
function renderLog(){
  $("#chips").innerHTML = Object.keys(GROUPS).map(g => `<button type="button" class="${filter===g?"on":""}" data-filter="${g}">${t(g==="warn"?"warn":g==="sens"?"sens":g)}</button>`).join("");
  const cs = S.compartments || {}, g = GROUPS[filter];
  const list = S.events.filter(e => !g || g.includes(e.type)).slice(-60).reverse();
  $("#log").innerHTML = list.length ? list.map(e => {
    const cls = ["unexpected_access","missed_dose"].includes(e.type) ? "bad" : e.type === "low_stock" ? "warn" : "";
    const compartment = e.compartment ? compartmentLabel(e.compartment,cs[e.compartment]) : "";
    const slot = e.slot ? medicationSlots(cs[e.compartment]||{})[Number(e.slot.slice(-1))-1] : null;
    const who = [compartment,slot && slot.medicine].filter(Boolean).join(" - ");
    return `<li><time>${hhmm(e.ts)}</time><span><b class="${cls}">${t(e.type)}</b>${who?" - "+esc(who):""}</span></li>`;
  }).join("") : `<li class="empty">${t("empty")}</li>`;
}

async function saveMedsyncSlot(key, slotId, medicine, time, pouch, quantity, lowStockAt){
  if (!liveDatabase || !firebase.auth().currentUser) throw new Error("Sign in before saving Firebase data.");
  const compartment = Number(key.slice(1));
  const currentSlots = medicationSlots(S.compartments[key] || {});
  const selectedSlot = currentSlots.find(slot => slot.id === slotId);
  if (!selectedSlot || ![1,2,3].includes(compartment)) throw new Error("The selected schedule slot is invalid.");

  const scheduleRef = liveDatabase.ref("medsync/schedules");
  let scheduleError = null;
  const scheduleResult = await scheduleRef.transaction(current => {
    const state = current || {version:0,schedules:[]};
    if (!Number.isInteger(state.version) || state.version < 0 || !Array.isArray(state.schedules)) {
      scheduleError = new Error("Stored schedule data is invalid.");
      return;
    }
    const schedules = state.schedules.slice();
    let index = selectedSlot.scheduleId ? schedules.findIndex(item => item && item.id === selectedSlot.scheduleId) : -1;
    if (index < 0 && schedules.length >= 64) {
      scheduleError = new Error("The schedule limit of 64 entries has been reached.");
      return;
    }
    const existing = index >= 0 ? schedules[index] : null;
    const id = existing && typeof existing.id === "string" ? existing.id :
      (liveDatabase.ref("medsync/schedules").push().key);
    const record = {
      id,
      name:medicine,
      time,
      days:Array.isArray(existing && existing.days) && existing.days.length ? existing.days : [0,1,2,3,4,5,6],
      enabled:true,
      compartment
    };
    if (index >= 0) schedules[index] = record;
    else schedules.push(record);
    return {version:state.version+1,updatedAtMs:Date.now(),schedules};
  });
  if (!scheduleResult.committed) throw scheduleError || new Error("Schedule update was not committed.");

  const stockRef = liveDatabase.ref("medsync/stock");
  let stockError = null;
  const stockResult = await stockRef.transaction(current => {
    const state = current || {version:0,compartments:[
      {compartment:1,medicineName:"",quantity:0,unit:"tablets",lowStockThreshold:5,unitsPerAccess:1,color:"blue"},
      {compartment:2,medicineName:"",quantity:0,unit:"tablets",lowStockThreshold:5,unitsPerAccess:1,color:"green"},
      {compartment:3,medicineName:"",quantity:0,unit:"tablets",lowStockThreshold:5,unitsPerAccess:1,color:"orange"}
    ],processedEventIds:{}};
    if (!Number.isInteger(state.version) || state.version < 0 || !Array.isArray(state.compartments)) {
      stockError = new Error("Stored stock data is invalid.");
      return;
    }
    const records = state.compartments.map(item => Object.assign({},item));
    let stockIndex = records.findIndex(item => Number(item.compartment) === compartment);
    if (stockIndex < 0) {
      stockError = new Error("The selected stock compartment is missing.");
      return;
    }
    if (records.some((item,index) => index !== stockIndex && item.color === pouch)) {
      stockError = new Error("Choose a pouch color not used by another compartment.");
      return;
    }
    const previous = records[stockIndex];
    records[stockIndex] = Object.assign({},previous,{
      medicineName:medicine,
      quantity,
      lowStockThreshold:lowStockAt,
      color:pouch
    });
    return {
      version:state.version+1,
      compartments:records,
      processedEventIds:state.processedEventIds && typeof state.processedEventIds === "object" ?
        state.processedEventIds : {}
    };
  });
  if (!stockResult.committed) {
    throw new Error("Schedule saved, but stock was not saved: "+(stockError ? stockError.message : "stock update was not committed."));
  }
  setWriteStatus("Saved schedule and stock to Firebase.","success");
}

/* ---------- 5. Guardian alerts (sound + browser notification) ---------- */
function notify(e){
  if (!alertsOn || !["unexpected_access","missed_dose","low_stock","reminder"].includes(e.type)) return;
  try { const o = audio.createOscillator(), g = audio.createGain(); o.connect(g); g.connect(audio.destination);
    o.frequency.value = 880; g.gain.value = .15; o.start(); o.stop(audio.currentTime + .4); } catch(_){}
  if ("Notification" in window && Notification.permission === "granted")
    new Notification(t("title"), {body:t(e.type), tag:e.id || e.type});
}
$("#enable").onclick = async () => {
  try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch(_){}
  if ("Notification" in window && Notification.permission === "default") await Notification.requestPermission();
  if ("Notification" in window && Notification.permission === "denied") setWriteStatus("Browser notifications are blocked. Enable them in browser settings.", "error");
  alertsOn = true; $("#enable").textContent = t("enabled");
};
$("#viewMode").onclick = () => setViewMode(!patientMode);
$("#reportDate").onchange = renderDailyReport;
$("#reportCompartment").onchange = () => {
  reportCompartmentInitialized = true;
  renderReportSlotChoices({defaultWhenNoMatch:true});
  renderDailyReport();
};
$("#reportSlots").onchange = renderDailyReport;
document.addEventListener("change", e => {
  const input = e.target.closest('input[data-slot-view]');
  if (!input || !safeKey(input.dataset.compartment) || !/^slot[1-4]$/.test(input.dataset.slotView)) return;
  const key = input.dataset.compartment, slotId = input.dataset.slotView;
  if (!slotViews[key]) slotViews[key] = new Set();
  if (input.checked) slotViews[key].add(slotId);
  else slotViews[key].delete(slotId);
  const panel = document.querySelector('.med-slot[data-compartment="'+key+'"][data-slot-panel="'+slotId+'"]');
  if (panel) panel.hidden = !input.checked;
});

function openStockDialog(key){
  if (!safeKey(key) || !S.compartments[key]) return;
  const c = S.compartments[key], slots = medicationSlots(c), primary = slots.find(slot => slot.medicine) || slots[0];
  $("#stockEditCompartment").value = key;
  $("#stockEditMedicine").value = primary.medicine || "";
  $("#stockEditQuantity").value = liveProject ? (c.stockQuantity ?? 0) : (c.stock ?? primary.stock ?? 0);
  $("#stockEditUnit").value = liveProject ? (c.stockUnit || "doses") : (c.unit || "doses");
  $("#stockEditThreshold").value = primary.lowStockAt ?? c.lowStockAt ?? 5;
  $("#stockEditPerAccess").value = c.unitsPerAccess ?? 1;
  $("#stockEditColor").value = POUCH_COLORS.includes(primary.pouch) ? primary.pouch : "blue";
  $("#stockDialogSubtitle").textContent = compartmentLabel(key,c);
  $("#stockDialog").classList.add("open");
  $("#stockEditMedicine").focus();
}

function closeStockDialog(){
  $("#stockDialog").classList.remove("open");
}

$("#stockDialogClose").onclick = closeStockDialog;
$("#stockDialogCancel").onclick = closeStockDialog;
$("#stockDialog").addEventListener("click", event => {
  if (event.target === $("#stockDialog")) closeStockDialog();
});
$("#stockEditForm").onsubmit = event => {
  event.preventDefault();
  const key = $("#stockEditCompartment").value;
  if (!safeKey(key) || !S.compartments[key]) return;
  const medicine = $("#stockEditMedicine").value.trim();
  const quantity = normalizeCopyQuantity($("#stockEditQuantity").value);
  const threshold = normalizeCopyQuantity($("#stockEditThreshold").value);
  const perAccess = normalizeCopyQuantity($("#stockEditPerAccess").value);
  const unit = $("#stockEditUnit").value;
  const color = $("#stockEditColor").value;
  if (!medicine || !POUCH_COLORS.includes(color) || quantity === null || threshold === null || perAccess === null || perAccess <= 0) {
    setWriteStatus("Enter valid medicine stock values.", "error");
    return;
  }
  const c = S.compartments[key], slots = medicationSlots(c), primary = slots.find(slot => slot.medicine) || slots[0];
  c.stock = quantity;
  c.stockQuantity = quantity;
  c.unit = unit;
  c.stockUnit = unit;
  c.lowStockAt = threshold;
  c.unitsPerAccess = perAccess;
  c.slots = c.slots || {};
  c.slots[primary.id] = Object.assign({}, c.slots[primary.id] || {}, {
    medicine,time:primary.time,pouch:color,stock:quantity,capacity:liveProject?null:30,lowStockAt:threshold,
    unit,enabled:validDoseTime(primary.time)
  });
  if (liveProject) {
    saveMedsyncSlot(key,primary.id,medicine,primary.time,color,quantity,threshold)
      .catch(error => setWriteStatus(error.message,"error"));
  }
  closeStockDialog();
  setWriteStatus("Stock updated.", "success");
  render(true);
};
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && $("#stockDialog").classList.contains("open")) closeStockDialog();
});

/* ---------- 6. Controls (write back to Firebase so the ESP32 can read them) ---------- */
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.editStock && safeKey(b.dataset.editStock)) {
    openStockDialog(b.dataset.editStock);
    return;
  }
  if (b.dataset.slotAction && safeKey(b.dataset.compartment)) {
    const key = b.dataset.compartment, selectAll = b.dataset.slotAction === "all";
    slotViews[key] = new Set(selectAll ? ["slot1","slot2","slot3","slot4"] : []);
    document.querySelectorAll('input[data-slot-view][data-compartment="'+key+'"]').forEach(input => { input.checked = selectAll; });
    document.querySelectorAll('.med-slot[data-compartment="'+key+'"]').forEach(panel => { panel.hidden = !selectAll; });
    return;
  }
  if (b.id === "openReports") {
    $("#reportPanel").hidden = false;
    b.setAttribute("aria-expanded","true");
    if (!$("#reportDate").value) $("#reportDate").value = localDateValue(new Date());
    renderReportCompartments();
    renderReportSlotChoices();
    renderDailyReport();
    $("#reportDate").focus();
    return;
  }
  if (b.hasAttribute("data-close-report")) {
    $("#reportPanel").hidden = true;
    $("#openReports").setAttribute("aria-expanded","false");
    $("#openReports").focus();
    return;
  }
  if (b.dataset.reportAction) {
    renderReportSlotChoices({selectAll:b.dataset.reportAction === "all",selectNone:b.dataset.reportAction === "none"});
    renderDailyReport();
    return;
  }
  if (b.dataset.dismiss) { dismissed.add(b.dataset.dismiss); renderAlerts(); }
  if (b.dataset.filter) { filter = b.dataset.filter; renderLog(); }
  if (b.dataset.slotSave && safeKey(b.dataset.compartment) && /^slot[1-4]$/.test(b.dataset.slotSave)) {
    const key = b.dataset.compartment, slotId = b.dataset.slotSave;
    const medicine = $("#med-"+key+"-"+slotId).value.trim();
    const time = $("#time-"+key+"-"+slotId).value;
    const selectedSlot = medicationSlots(S.compartments[key] || {}).find(slot => slot.id === slotId);
    const pouch = liveProject && slotId !== "slot1" ? selectedSlot.pouch : $("#color-"+key+"-"+slotId).value;
    const capacity = liveProject ? null : normalizeStock($("#capacity-"+key+"-"+slotId).value, 100000);
    const quantityValue = liveProject && slotId !== "slot1" ? selectedSlot.stock : $("#stock-"+key+"-"+slotId).value;
    const thresholdValue = liveProject && slotId !== "slot1" ? selectedSlot.lowStockAt : $("#low-"+key+"-"+slotId).value;
    const stock = liveProject ? normalizeCopyQuantity(quantityValue) :
      (capacity == null ? null : normalizeStock($("#stock-"+key+"-"+slotId).value, capacity));
    const lowStockAt = liveProject ? normalizeCopyQuantity(thresholdValue) :
      (capacity == null ? null : normalizeStock($("#low-"+key+"-"+slotId).value, capacity));
    const allowedColors = liveProject ? DATABASE_POUCH_COLORS : POUCH_COLORS;
    if (!medicine || medicine.length > 70 || !validDoseTime(time) || !allowedColors.includes(pouch) ||
        stock == null || lowStockAt == null || (!liveProject && (capacity == null || capacity < 1)))
      return setWriteStatus(liveProject ?
        "Enter a medicine, valid time, and non-negative stock values within the allowed range." :
        t("slotSaveError"), "error");
    if (liveProject) {
      saveMedsyncSlot(key,slotId,medicine,time,pouch,stock,lowStockAt)
        .catch(error => setWriteStatus(error.message,"error"));
      return;
    }
    const slots = medicationSlots(S.compartments[key] || {});
    const previous = slots.find(slot => slot.id === slotId);
    const savedSlot = {id:slotId,medicine,time,pouch,stock,capacity,lowStockAt,enabled:true};
    const nextSlots = slots.map(slot => slot.id === slotId ? savedSlot : slot);
    const enabledSlots = nextSlots.filter(slot => slot.enabled);
    const inventorySlots = nextSlots.filter(slot => slot.medicine || slot.stock !== null);
    const schedule = normalizeSchedule(enabledSlots.map(slot => slot.time));
    const totalStock = inventorySlots.reduce((sum,slot) => sum + (slot.stock ?? 0), 0);
    const totalCapacity = inventorySlots.reduce((sum,slot) => sum + slot.capacity, 0);
    const slotData = {};
    nextSlots.forEach(slot => {
      slotData[slot.id] = {
        medicine:slot.medicine,time:slot.time,pouch:slot.pouch,stock:slot.stock,
        capacity:slot.capacity,lowStockAt:slot.lowStockAt,enabled:slot.enabled
      };
    });
    const changes = {
      slots:slotData,
      schedule,
      stock:totalStock,
      capacity:totalCapacity
    };
    if (previous && previous.stock !== null && stock > previous.stock) changes.lastRestock = Date.now();
    update("compartments/"+key, changes);
  }
});
$("#lang").onchange = e => {
  lang = e.target.value;
  try { localStorage.setItem("medsync.language.v1",lang); }
  catch(error) { setWriteStatus("Could not save language preference: "+error.message,"error"); }
  applyLang();
};

/* ---------- 7. Demo simulator (only when no Firebase config) ---------- */
function startDemo(){
  const now = Date.now();
  const pouch = (medicine,time,color,stock) => ({
    medicine,time,pouch:color,stock,capacity:30,lowStockAt:5,enabled:true
  });
  S.compartments = {
    c1:{name:"Blood pressure compartment",drawer:"closed",stock:56,capacity:90,lowStockAt:5,
      slots:{slot1:pouch("Morning BP dose","08:00","blue",18),slot2:pouch("Midday BP dose","13:00","green",20),slot3:pouch("Evening BP dose","20:00","orange",18),slot4:pouch("Bedtime BP dose","22:00","purple",10)},
      schedule:["08:00","13:00","20:00"],lastOpened:now-6*3600e3},
    c2:{name:"Blood sugar compartment",drawer:"closed",stock:42,capacity:90,lowStockAt:5,
      slots:{slot1:pouch("Breakfast diabetes dose","08:00","blue",16),slot2:pouch("Lunch diabetes dose","13:00","green",22),slot3:pouch("Dinner diabetes dose","20:00","orange",4),slot4:pouch("Bedtime diabetes dose","22:30","purple",8)},
      schedule:["08:00","13:00","20:00"],lastOpened:now-20*3600e3},
    c3:{name:"Evening medicine compartment",drawer:"closed",stock:51,capacity:90,lowStockAt:5,
      slots:{slot1:pouch("Morning supplement","08:30","blue",17),slot2:pouch("Afternoon supplement","14:00","green",16),slot3:pouch("Evening medicine","21:30","orange",18),slot4:pouch("Evening supplement","23:00","purple",12)},
      schedule:["08:30","14:00","21:30"]}
  };
  S.sensors = {pir:{motion:false}, camera:{humanDetected:false}};
  S.events = [
    {id:"a",ts:now-6*3600e3,type:"scheduled_access",compartment:"c1",slot:"slot1"},{id:"b",ts:now-5.9*3600e3,type:"dose_taken",compartment:"c1",slot:"slot1"},
    {id:"c",ts:now-3*3600e3,type:"missed_dose",compartment:"c2"}];
  const tick = () => {
    S.device = {lastSeen:Date.now(), wifiRssi:-58};
    const r = Math.random(), push = (type, comp, slot) => S.events.push({id:type+Date.now(), ts:Date.now(), type, compartment:comp, slot});
    if (r < .3) { S.sensors.pir.motion = true; push("motion"); setTimeout(() => { S.sensors.pir.motion = false; render(); }, 4000); }
    else if (r < .5) { S.sensors.camera.humanDetected = true; push("human"); setTimeout(() => { S.sensors.camera.humanDetected = false; render(); }, 5000); }
    else if (r < .65) { const k = "c"+(1+Math.floor(Math.random()*3)), c = S.compartments[k];
      const slotId = "slot"+(1+Math.floor(Math.random()*3)), slot = c.slots[slotId];
      c.drawer = "open"; c.lastOpened = Date.now(); push(Math.random()<.5?"scheduled_access":"unexpected_access", k, slotId);
      setTimeout(() => {
        c.drawer = "closed";
        if (slot.stock > 0) { slot.stock--; c.stock--; push("dose_taken", k, slotId); }
        render();
      }, 4000); }
    render();
  };
  tick(); setInterval(tick, 6000); ready = false;
}

applyLang();
if (!LIVE) startDemo();
setInterval(() => render(), 30000);
<div id="stockDialog" class="stock-dialog-backdrop" role="presentation">
  <section class="stock-dialog" role="dialog" aria-modal="true" aria-labelledby="stockDialogTitle">
    <div class="stock-dialog-header">
      <div><h2 id="stockDialogTitle" data-t="editMedicineStock"></h2><p id="stockDialogSubtitle"></p></div>
      <button id="stockDialogClose" class="stock-dialog-close" type="button" aria-label="Close">Ã—</button>
    </div>
    <form id="stockEditForm">
      <input id="stockEditCompartment" type="hidden">
      <label class="stock-dialog-field" for="stockEditMedicine"><span data-t="medicineName"></span>
        <input id="stockEditMedicine" maxlength="70" required>
      </label>
      <label class="stock-dialog-field" for="stockEditQuantity"><span data-t="quantityOnHand"></span>
        <input id="stockEditQuantity" type="number" min="0" max="1000000" step="0.001" required>
      </label>
      <label class="stock-dialog-field" for="stockEditUnit"><span data-t="unitLabel"></span>
        <select id="stockEditUnit">
          <option value="tablets">Tablets</option><option value="capsules">Capsules</option>
          <option value="doses">Doses</option><option value="ml">mL</option>
          <option value="packs">Packs</option><option value="sachets">Sachets</option><option value="other">Other</option>
        </select>
      </label>
      <label class="stock-dialog-field" for="stockEditThreshold"><span data-t="lowStockThreshold"></span>
        <input id="stockEditThreshold" type="number" min="0" max="1000000" step="0.001" required>
      </label>
      <label class="stock-dialog-field" for="stockEditPerAccess"><span data-t="perAccess"></span>
        <input id="stockEditPerAccess" type="number" min="0.001" max="1000000" step="0.001" required>
      </label>
      <p class="stock-dialog-help" data-t="accessHelp"></p>
      <label class="stock-dialog-field" for="stockEditColor"><span data-t="pouchColor"></span>
        <select id="stockEditColor">
          <option value="blue">Blue</option><option value="green">Green</option>
          <option value="orange">Orange</option><option value="purple">Purple</option>
        </select>
      </label>
      <div class="stock-dialog-actions">
        <button id="stockDialogCancel" type="button" class="ghost">Cancel</button>
        <button type="submit" data-t="saveStock"></button>
      </div>
    </form>
  </section>
</div>
