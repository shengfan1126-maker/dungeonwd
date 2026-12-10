"use strict";
/* 地城世界個人原型：角色紙 + 2d6 動作擲骰 + 動作瀏覽。
   資料來源 data/moves.json；直接以 file:// 開啟時改用 data/moves-data.js 的離線備援。 */
const STATS = [
  { id: "str", zh: "力量", en: "STR" },
  { id: "dex", zh: "敏捷", en: "DEX" },
  { id: "con", zh: "體質", en: "CON" },
  { id: "int", zh: "智力", en: "INT" },
  { id: "wis", zh: "智慧", en: "WIS" },
  { id: "cha", zh: "魅力", en: "CHA" }
];
const CATS = { basic: "基本動作", combat: "戰鬥動作", downtime: "休整動作",
               settlement: "聚落動作", follower: "隨從動作", travel: "旅行動作" };
const FACES = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
const LS_KEY = "dungeonwd-v1";

let moves = [];
let state = load() || {
  character: { name: "", cls: "", level: 1, xp: 0, hp: 20, hpmax: 20, armor: 0,
               damage: "d8", stats: { str: 2, dex: 1, con: 1, int: 0, wis: 0, cha: -1 } },
  log: []
};

function load() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)); } catch (e) { return null; }
}
function save() { localStorage.setItem(LS_KEY, JSON.stringify(state)); }
function $(id) { return document.getElementById(id); }
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function fmtMod(n) { return (n >= 0 ? "+" : "") + n; }

async function loadMoves() {
  try {
    const r = await fetch("data/moves.json");
    if (!r.ok) throw new Error(r.status);
    moves = (await r.json()).moves;
  } catch (e) {
    moves = (window.__MOVES__ && window.__MOVES__.moves) || [];
  }
}

function buildStats() {
  $("stats").innerHTML = STATS.map(s =>
    `<div class="stat"><b>${s.zh} ${s.en}</b>
       <input type="number" min="-3" max="3" data-stat="${s.id}" value="${state.character.stats[s.id]}">
     </div>`).join("");
  document.querySelectorAll("[data-stat]").forEach(el =>
    el.addEventListener("input", () => {
      state.character.stats[el.dataset.stat] = parseInt(el.value, 10) || 0;
      save(); refreshRollStat();
    }));
}

function syncSheet() {
  const c = state.character;
  $("c-name").value = c.name; $("c-class").value = c.cls;
  $("c-level").value = c.level; $("c-xp").value = c.xp;
  $("c-hp").value = c.hp; $("c-hpmax").value = c.hpmax;
  $("c-armor").value = c.armor; $("c-damage").value = c.damage;
  const need = c.level + 7;
  $("level-hint").textContent = c.level >= 10
    ? "已達 10 級：再提升等級時，依《非凡世界》選擇功成身退、收學徒或轉換職業卡。"
    : `提升等級需要 XP ≥ ${need}（目前等級 + 7），目前 XP：${c.xp}${c.xp >= need ? "，可以提升等級了！" : ""}`;
}

function bindSheet() {
  const map = { "c-name": "name", "c-class": "cls", "c-damage": "damage" };
  const num = { "c-level": "level", "c-xp": "xp", "c-hp": "hp", "c-hpmax": "hpmax", "c-armor": "armor" };
  Object.entries(map).forEach(([id, k]) => $(id).addEventListener("input", e => { state.character[k] = e.target.value; save(); }));
  Object.entries(num).forEach(([id, k]) => $(id).addEventListener("input", e => {
    state.character[k] = parseInt(e.target.value, 10) || 0; save(); syncSheet();
  }));
  $("btn-heal").addEventListener("click", () => {
    const c = state.character;
    c.hp = Math.min(c.hpmax, c.hp + Math.floor(c.hpmax / 2));
    save(); syncSheet();
  });
  $("btn-reset").addEventListener("click", () => {
    if (!confirm("確定要重設角色嗎？擲骰紀錄會保留。")) return;
    state.character = { name: "", cls: "", level: 1, xp: 0, hp: 20, hpmax: 20, armor: 0,
                        damage: "d8", stats: { str: 2, dex: 1, con: 1, int: 0, wis: 0, cha: -1 } };
    save(); buildStats(); syncSheet(); refreshRollStat();
  });
}

function currentMove() { return moves.find(m => m.id === $("move-select").value); }

function buildMoveSelect() {
  $("move-select").innerHTML = Object.entries(CATS).map(([cat, zh]) =>
    `<optgroup label="${zh}">` + moves.filter(m => m.category === cat)
      .map(m => `<option value="${m.id}">〈${esc(m.name_zh)}〉 ${esc(m.name_en)}</option>`).join("") +
    "</optgroup>").join("");
  $("move-select").value = "move.defy_danger";
  $("move-select").addEventListener("change", () => { showMove(); refreshRollStat(); renderList(); });
}

function statOptionsFor(move) {
  if (!move) return [];
  if (move.stat === "any") return STATS.map(s => s.id);
  if (move.stat.startsWith("choice:")) return move.stat.slice(7).split(",");
  if (STATS.some(s => s.id === move.stat)) return [move.stat];
  return [];
}

function refreshRollStat() {
  const move = currentMove();
  const opts = statOptionsFor(move);
  const sel = $("roll-stat");
  if (move && (move.stat === "quality" || move.stat === "loyalty")) {
    sel.innerHTML = `<option value="special">${move.stat === "quality" ? "隨從品質" : "隨從忠誠"}（用額外修正填寫）</option>`;
    sel.disabled = true;
  } else if (opts.length) {
    sel.innerHTML = opts.map(id => {
      const s = STATS.find(x => x.id === id);
      return `<option value="${id}">${s.zh} ${s.en}（${fmtMod(state.character.stats[id])}）</option>`;
    }).join("");
    sel.disabled = opts.length === 1;
  } else {
    sel.innerHTML = `<option value="none">不加屬性（擲 +無）</option>`;
    sel.disabled = true;
  }
  $("btn-roll").textContent = move && move.stat === "damage"
    ? `🎲 擲傷害骰（${state.character.damage}）` : "🎲 擲 2d6";
}

function showMove() {
  const m = currentMove();
  if (!m) return;
  $("move-info").innerHTML =
    `<b>〈${esc(m.name_zh)}〉</b> ${esc(m.name_en)}<br>${esc(m.trigger)}<br>` +
    `<b>10+</b> ${esc(m.outcomes["10+"])}<br><b>7–9</b> ${esc(m.outcomes["7-9"])}<br>` +
    `<b>6−</b> ${esc(m.outcomes["6-"])}<br><span class="src">來源：${esc(m.source)}</span>`;
}

function d(sides) { return 1 + Math.floor(Math.random() * sides); }

function roll() {
  const m = currentMove();
  if (!m) return;
  const box = $("result");
  if (m.stat === "damage") {
    const sides = parseInt(state.character.damage.slice(1), 10);
    const v = d(sides);
    box.innerHTML = `<div class="dice rolling">🎲</div><div class="total">傷害 ${v}</div>` +
      `<p class="outcome">${esc(m.outcomes["10+"])}</p>`;
    addLog(`〈${m.name_zh}〉擲 ${state.character.damage} = ${v} 點傷害`);
    return;
  }
  const adv = parseInt($("roll-adv").value, 10);
  const extra = parseInt($("roll-mod").value, 10) || 0;
  const statId = $("roll-stat").value;
  const statMod = STATS.some(s => s.id === statId) ? state.character.stats[statId] : 0;
  const special = (m.stat === "special") ? extra : 0; // 狂歡等：額外修正即總修正
  const mod = (m.stat === "special" ? special : statMod + extra);

  const dice = adv === 0 ? [d(6), d(6)] : [d(6), d(6), d(6)];
  const sorted = [...dice].sort((a, b) => a - b);
  const kept = adv === 1 ? sorted.slice(1) : adv === -1 ? sorted.slice(0, 2) : dice;
  const total = kept[0] + kept[1] + mod;
  const tier = total >= 10 ? "10+" : total >= 7 ? "7-9" : "6-";
  const tierZh = tier === "10+" ? "大成功" : tier === "7-9" ? "成功，但有代價" : "失手";
  const cls = tier === "10+" ? "tier-good" : tier === "7-9" ? "tier-mid" : "tier-bad";

  box.innerHTML =
    `<div class="dice rolling">${dice.map(v => FACES[v - 1]).join(" ")}</div>` +
    `<div class="total ${cls}">${kept.join(" + ")} ${mod ? fmtMod(mod) : ""} = ${total}（${tier} ${tierZh}）</div>` +
    `<p class="outcome">${esc(m.outcomes[tier])}</p>`;

  let note = "";
  if (tier === "6-" && $("roll-xp").checked) {
    state.character.xp += 1;
    note = "，標記 1 點 XP";
    save(); syncSheet();
  }
  const who = state.character.name || "角色";
  addLog(`${who}〈${m.name_zh}〉${dice.join(",")}${adv ? (adv > 0 ? "（優勢）" : "（劣勢）") : ""} ${fmtMod(mod)} = ${total}（${tier}）${note}`);
}

function addLog(text) {
  state.log.unshift({ t: new Date().toLocaleString("zh-TW"), text });
  state.log = state.log.slice(0, 100);
  save(); renderLog();
}
function renderLog() {
  $("log").innerHTML = state.log.length
    ? state.log.map(e => `<li><span class="hint">${esc(e.t)}</span> ${esc(e.text)}</li>`).join("")
    : `<li class="hint">還沒有紀錄，擲第一骰吧！</li>`;
}

function renderList() {
  const q = $("move-search").value.trim().toLowerCase();
  const cat = $("move-cat").value;
  const cur = $("move-select").value;
  $("move-list").innerHTML = moves
    .filter(m => (!cat || m.category === cat) &&
      (!q || m.name_zh.includes(q) || m.name_en.toLowerCase().includes(q)))
    .map(m => `<li data-id="${m.id}" class="${m.id === cur ? "active" : ""}">
        <b>〈${esc(m.name_zh)}〉</b> <span class="en">${esc(m.name_en)}・${CATS[m.category]}</span><br>
        <span class="hint">${esc(m.trigger)}</span></li>`).join("")
    || `<li class="hint">找不到符合的動作。</li>`;
  document.querySelectorAll("#move-list li[data-id]").forEach(li =>
    li.addEventListener("click", () => {
      $("move-select").value = li.dataset.id;
      showMove(); refreshRollStat(); renderList();
      document.getElementById("roller").scrollIntoView({ behavior: "smooth" });
    }));
}

async function init() {
  await loadMoves();
  buildStats(); bindSheet(); syncSheet();
  buildMoveSelect(); showMove(); refreshRollStat(); renderList(); renderLog();
  $("btn-roll").addEventListener("click", roll);
  $("btn-clear-log").addEventListener("click", () => { state.log = []; save(); renderLog(); });
  $("move-search").addEventListener("input", renderList);
  $("move-cat").addEventListener("change", renderList);
  $("c-damage").addEventListener("change", refreshRollStat);
}
init();
