const $ = (id) => document.getElementById(id);

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

const DAY = 86400000;
const toDate = (s) => new Date(s + "T00:00:00");
const todayStr = () => new Date().toLocaleDateString("en-CA");

function profileKey() {
  return new URLSearchParams(location.search).get("preview") || window.PROFILE || "";
}

function iconFor(name, url) {
  const box = el("span", "ico");
  if (/^https?:/.test(url) && typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.id) {
    const img = new Image();
    img.alt = "";
    img.src = `/_favicon/?pageUrl=${encodeURIComponent(url)}&size=32`;
    img.onerror = () => {
      box.classList.add("letter");
      box.textContent = name[0];
    };
    box.append(img);
  } else {
    box.classList.add("letter");
    box.textContent = name[0];
  }
  return box;
}

function renderLinks(p, email) {
  $("links").replaceChildren(...p.groups.map((g) => {
    const wrap = el("div", "group");
    const tiles = el("div", "tiles");
    g.links.filter(([, url]) => url).forEach(([name, url]) => {
      const href = url.replace("{account}", encodeURIComponent(email));
      const a = el("a", "tile");
      a.href = href;
      a.append(iconFor(name, href), el("span", null, name));
      tiles.append(a);
    });
    wrap.append(el("h2", null, g.title), tiles);
    return wrap;
  }));
}

function ieltsCard() {
  const d = window.IELTS_DATA;
  const card = el("article", "card");
  const head = el("div", "card-head");
  head.append(el("h2", null, "Progres IELTS"));
  card.append(head);
  if (!d) {
    card.append(el("p", "sub", "Belum ada data. Jalankan ./sync-data.sh."));
    return card;
  }
  head.append(el("span", "pill", `Fase ${d.phase ?? 0} · ${d.phaseName || "Diagnostik"}`));

  if (d.empty) {
    card.append(el("p", "big", "Belum mulai"), el("p", "sub", "Log masih kosong — Fase 0 dimulai dari mock baseline."));
  } else {
    card.append(el("p", "big", `Minggu ke-${d.week} di fase ini`));
    if (d.target) {
      const pct = Math.min(100, Math.round((d.hours / d.target) * 100));
      const bar = el("div", "bar");
      const fill = el("i");
      fill.style.width = pct + "%";
      bar.append(fill);
      const row = el("div", "row");
      row.append(el("span", null, `${d.hours} / ${d.target} jam minggu ini`), el("span", null, `mode ${d.mode}`));
      card.append(bar, row);
    }
    const stats = el("div", "stats");
    [[d.streak, "hari streak"], [d.anki, "kartu Anki"], [d.overall != null ? d.overall.toFixed(1) : null, "mock terakhir"], [d.test && d.test.days, "hari ke tes"]]
      .filter(([v]) => v != null)
      .forEach(([v, l]) => {
        const s = el("div", "stat");
        s.append(el("b", null, String(v)), el("span", null, l));
        stats.append(s);
      });
    if (stats.childElementCount) card.append(stats);
    if (d.gates.length) {
      const ul = el("ul", "gates");
      d.gates.forEach((g) => ul.append(el("li", g.state, g.label)));
      card.append(ul);
    }
  }

  if (d.next) {
    const n = el("div", "next");
    n.append(el("b", null, "Langkah berikutnya"), document.createTextNode(d.next));
    card.append(n);
  }
  if (d.warnings.length) card.append(el("p", "note", "⚠ " + d.warnings[0] + (d.warnings.length > 1 ? ` (+${d.warnings.length - 1} lagi)` : "")));

  const foot = el("div", "foot");
  const a = el("a", null, "Buka dashboard →");
  a.href = "data/ielts-dashboard.html";
  foot.append(el("span", null, "Snapshot " + d.generated), a);
  card.append(foot);
  return card;
}

function s2Card() {
  const s2 = CONFIG.s2;
  const today = todayStr();
  const card = el("article", "card");
  const head = el("div", "card-head");
  head.append(el("h2", null, "Roadmap S2"), el("span", "pill", s2.intake));
  card.append(head);

  const start = toDate(s2.phases[0][0]);
  const end = toDate(s2.phases[s2.phases.length - 1][1]);
  const total = end - start;
  const now = toDate(today);
  const current = s2.phases.find(([a, b]) => today >= a && today <= b);

  const daysToApply = Math.ceil((toDate(s2.applyFrom) - now) / DAY);
  card.append(
    el("p", "big", current ? current[2] : today < s2.phases[0][0] ? "Belum dimulai" : "Selesai"),
    el("p", "sub", daysToApply > 0 ? `${daysToApply} hari lagi menuju musim aplikasi` : s2.focus)
  );

  const tl = el("div", "timeline");
  s2.phases.forEach(([a, b]) => {
    const seg = el("div", "seg" + (today > b ? " done" : today >= a ? " now" : ""));
    seg.style.flex = String(toDate(b) - toDate(a));
    tl.append(seg);
  });
  if (now >= start && now <= end) {
    const mark = el("span", "mark");
    mark.style.left = ((now - start) / total) * 100 + "%";
    tl.append(mark);
  }
  card.append(tl);

  const ol = el("ol", "phases");
  s2.phases.forEach(([a, b, name]) => {
    const li = el("li", today > b ? "done" : today >= a ? "now" : "");
    const fmt = (s) => toDate(s).toLocaleDateString("id-ID", { month: "short", year: "2-digit" });
    li.append(el("span", null, name), el("span", null, `${fmt(a)} – ${fmt(b)}`));
    ol.append(li);
  });
  card.append(ol);

  const foot = el("div", "foot");
  foot.append(el("span", null, s2.focus));
  card.append(foot);
  return card;
}

function greeting(h) {
  if (h >= 4 && h < 11) return "Selamat pagi";
  if (h >= 11 && h < 15) return "Selamat siang";
  if (h >= 15 && h < 18) return "Selamat sore";
  return "Selamat malam";
}

function tick() {
  const now = new Date();
  $("time").textContent = now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  $("date").textContent = now.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  $("greeting").textContent = `${greeting(now.getHours())}, ${CONFIG.name}`;
}

(() => {
  const p = CONFIG.profiles[profileKey()] || CONFIG.fallback;
  const email = p.account;
  const root = document.documentElement.style;
  root.setProperty("--accent", p.accent);
  root.setProperty("--accent2", p.accent2);
  document.title = `${p.label} · New Tab`;
  $("badge").textContent = p.label;
  $("tagline").textContent = p.tagline;
  renderLinks(p, email);
  const builders = { ielts: ieltsCard, s2: s2Card };
  const cards = p.cards.filter((c) => c !== "s2" || CONFIG.s2.phases.length);
  $("cards").replaceChildren(...cards.map((c) => builders[c]()));
  tick();
  setInterval(tick, 10000);
  if (typeof autoOrganizeOnce === "function") showOrganizeNotice().then(runMaintenance);
  if (typeof frequentSites === "function") renderFrequent();
})();

async function renderFrequent() {
  let sites = [];
  try { sites = await frequentSites(8); } catch (e) { console.warn("frequent", e); }
  if (!sites.length) return;
  const wrap = el("div", "group");
  const tiles = el("div", "tiles");
  sites.forEach(([name, url]) => {
    const a = el("a", "tile");
    a.href = url;
    a.title = url;
    a.append(iconFor(name, url), el("span", null, name));
    tiles.append(a);
  });
  wrap.append(el("h2", null, "Sering dibuka"), tiles);
  $("links").prepend(wrap);
}

async function runMaintenance() {
  let log;
  try { log = await maintainBookmarks(); } catch (e) { return console.warn("maintain", e); }
  if (!log || !$("notice").hidden || !(log.filed.length || log.interrupted)) return;
  const ok = el("button", null, "Oke");
  const undo = el("button", "ghost", "Undo");
  ok.onclick = async () => {
    ok.disabled = true;
    if (log.interrupted) await ackMaintenance(log.at);
    $("notice").hidden = true;
  };
  undo.onclick = async () => {
    undo.disabled = ok.disabled = true;
    let done = false;
    try { done = await undoMaintenance(log.at); } catch (e) { console.warn("undo maintain", e); }
    notice(done ? "Bookmark dikembalikan; bookmark itu tidak akan difile otomatis lagi." : "Tidak bisa di-undo: sudah di-undo atau ada perapian yang lebih baru.");
  };
  const shown = log.filed.slice(0, 4).join(" · ") + (log.filed.length > 4 ? ` · +${log.filed.length - 4} lagi` : "");
  notice(log.interrupted
    ? "Perapian bookmark otomatis sebelumnya terputus di tengah. Undo untuk mengembalikan, atau Oke untuk membiarkan."
    : `Bookmark baru difile otomatis: ${shown}.`, [ok, undo]);
}

async function showOrganizeNotice() {
  let res;
  try { res = await autoOrganizeOnce(); } catch (e) {
    console.error("organize", e);
    return notice("Gagal merapikan bookmarks: " + e.message);
  }
  if (!res || res.log.undone || res.log.dismissed) return;
  const c = res.log.counts;
  const parts = Object.entries(c).map(([k, v]) => `${k} ${v}`).join(" · ");
  const ok = el("button", null, "Oke");
  const undo = el("button", "ghost", "Undo");
  ok.onclick = async () => {
    ok.disabled = true;
    await dismissOrganize(res.log.at);
    $("notice").hidden = true;
  };
  undo.onclick = async () => {
    undo.disabled = ok.disabled = true;
    const done = await undoOrganize(res.log.at);
    notice(done ? "Bookmarks dikembalikan ke susunan semula." : "Tidak bisa di-undo: sudah di-undo atau sudah di-Oke (mungkin dari tab lain).");
  };
  notice(res.log.partial
    ? `Perapian bookmarks terputus di tengah (${parts || "belum ada yang dipindah"}). Undo untuk mengembalikan, atau Oke untuk membiarkan.`
    : `Bookmarks dirapikan ke folder di Bookmarks bar — ${parts || "tidak ada yang perlu dipindah"}.`, [ok, undo]);
}

function notice(text, buttons = []) {
  const n = $("notice");
  n.replaceChildren(el("span", null, text), ...buttons);
  n.hidden = false;
}
