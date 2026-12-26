const DAY_MS = 86400000;
const ORG_VERSION = "v1";
const ORG_KEY = "bookmarkOrg";

const CATEGORIES = [
  ["Portfolio", []],
  ["Harian", ["mail.google.com", "calendar.google.com", "drive.google.com", "docs.google.com", "photos.google.com", "keep.google.com", "notion.so", "notion.site", "web.whatsapp.com", "web.telegram.org", "outlook.live.com", "icloud.com", "maps.google.com"]],
  ["Belajar & S2", ["ielts.org", "ielts.idp.com", "britishcouncil.org", "takeielts.britishcouncil.org", "ets.org", "ankiweb.net", "bbc.co.uk", "coursera.org", "edx.org", "udemy.com", "khanacademy.org", "duolingo.com", "lpdp.kemenkeu.go.id", "lpdp.go.id", "scholars4dev.com", "daad.de", "chevening.org", "fulbright.org", "aminef.or.id", "mext.go.jp", "studyinholland.nl", "topuniversities.com", "csrankings.org", "scholar.google.com", "arxiv.org", "paperswithcode.com", "semanticscholar.org", "ugm.ac.id", "deeplearning.ai", "fast.ai", "cs50.harvard.edu", "mit.edu", "stanford.edu", "cmu.edu"], [/\.edu$/, /\.ac\.[a-z]{2}$/, /\.edu\.[a-z]{2}$/]],
  ["Dev & Proyek", ["github.com", "gitlab.com", "bitbucket.org", "vercel.com", "supabase.com", "netlify.com", "render.com", "railway.app", "cloud.google.com", "console.cloud.google.com", "aws.amazon.com", "portal.azure.com", "stackoverflow.com", "developer.mozilla.org", "npmjs.com", "pypi.org", "docker.com", "hub.docker.com", "spring.io", "learn.microsoft.com", "baeldung.com", "leetcode.com", "hackerrank.com", "figma.com", "huggingface.co", "kaggle.com", "mongodb.com", "postman.com", "localhost", "127.0.0.1", "vercel.app", "jetbrains.com", "code.visualstudio.com", "roadmap.sh", "dev.to"]],
  ["AI", ["claude.ai", "anthropic.com", "chatgpt.com", "chat.openai.com", "openai.com", "gemini.google.com", "aistudio.google.com", "perplexity.ai", "poe.com", "copilot.microsoft.com", "notebooklm.google.com"]],
  ["Karier", ["linkedin.com", "jobstreet.co.id", "glints.com", "kalibrr.com", "indeed.com", "glassdoor.com", "karir.com", "techinasia.com", "wellfound.com", "levels.fyi"]],
  ["Keuangan & Belanja", ["tokopedia.com", "shopee.co.id", "lazada.co.id", "blibli.com", "bukalapak.com", "amazon.com", "bibit.id", "ajaib.co.id", "stockbit.com", "pajak.go.id", "djponline.pajak.go.id", "bpjsketenagakerjaan.go.id", "klikbca.com", "bankmandiri.co.id", "bni.co.id", "bri.co.id", "jenius.com", "paypal.com", "traveloka.com", "tiket.com", "gojek.com", "grab.com"]],
  ["Hiburan & Sosial", ["youtube.com", "netflix.com", "spotify.com", "instagram.com", "facebook.com", "x.com", "twitter.com", "tiktok.com", "reddit.com", "twitch.tv", "vidio.com", "primevideo.com", "disneyplus.com", "discord.com", "strava.com", "9gag.com"]],
  ["Bacaan & Berita", ["medium.com", "substack.com", "kompas.com", "detik.com", "tempo.co", "cnnindonesia.com", "kumparan.com", "tirto.id", "bbc.com", "theverge.com", "news.ycombinator.com", "wikipedia.org", "nytimes.com", "theguardian.com", "goodreads.com"]],
  ["Lainnya", []]
];

const FOLDER_HINTS = [
  ["Belajar & S2", /belajar|kuliah|kampus|ielts|toefl|english|beasiswa|scholar|s2|master|course|study|riset|research|paper/i],
  ["Dev & Proyek", /dev|code|coding|program|project|proyek|github|docs?$|api|backend|frontend|java|spring|dotnet|\.net|python/i],
  ["AI", /\bai\b|llm|gpt|claude|ml\b|machine learning/i],
  ["Karier", /karier|karir|career|job|kerja|loker|cv|resume/i],
  ["Keuangan & Belanja", /uang|keuangan|finance|bank|invest|belanja|shop|travel/i],
  ["Hiburan & Sosial", /hiburan|music|musik|film|movie|game|sosmed|social|video/i],
  ["Bacaan & Berita", /baca|berita|news|artikel|article|blog|read/i]
];

function hostOf(url) {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; }
}

function personalUrls() {
  const env = window.ENV || {};
  return [env.WEBSITE_URL, env.GITHUB_URL, env.LINKEDIN_URL, env.HF_URL, env.KAGGLE_URL].filter(Boolean).map((u) => u.replace(/\/+$/, "").toLowerCase());
}

function categoryOfUrl(url) {
  const clean = url.replace(/\/+$/, "").toLowerCase();
  if (personalUrls().includes(clean)) return "Portfolio";
  const h = hostOf(url);
  if (!h) return "Lainnya";
  for (const [name, domains, patterns] of CATEGORIES) {
    if (domains.some((d) => h === d || h.endsWith("." + d))) return name;
    if (patterns && patterns.some((re) => re.test(h))) return name;
  }
  return "Lainnya";
}

function urlsIn(node) {
  if (node.url) return [node.url];
  return (node.children || []).flatMap(urlsIn);
}

function categoryOfFolder(node) {
  for (const [name, re] of FOLDER_HINTS) if (re.test(node.title)) return name;
  const counts = {};
  const urls = urlsIn(node);
  urls.forEach((u) => { const c = categoryOfUrl(u); counts[c] = (counts[c] || 0) + 1; });
  const [best, n] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0] || ["Lainnya", 0];
  return urls.length && n / urls.length >= 0.6 && best !== "Portfolio" ? best : "Lainnya";
}

const bm = typeof chrome !== "undefined" ? chrome.bookmarks : undefined;

const LOCK = "bookmark-organize";
const withLock = (fn) => (typeof navigator !== "undefined" && navigator.locks ? navigator.locks.request(LOCK, fn) : fn());

async function getState() {
  const s = await chrome.storage.local.get(ORG_KEY);
  return s[ORG_KEY] || null;
}

async function organizeBookmarks() {
  const [root] = await bm.getTree();
  const bar = root.children.find((c) => c.id === "1") || root.children[0];
  const other = root.children.find((c) => c.id === "2") || root.children[1];
  const log = { version: ORG_VERSION, at: new Date().toISOString(), moves: [], created: [], counts: {}, partial: true };
  const save = () => chrome.storage.local.set({ [ORG_KEY]: log });
  await save();

  const existingNames = new Set(bar.children.filter((c) => !c.url).map((c) => c.title));
  const catNames = new Set(CATEGORIES.map(([n]) => n));
  const plan = [];
  const seen = new Set();
  for (const parent of [bar, other]) {
    for (const node of parent.children || []) {
      if (!node.url && parent === bar && catNames.has(node.title)) continue;
      if (node.url) {
        const key = node.url.replace(/\/+$/, "");
        if (seen.has(key)) { plan.push([node, "Lainnya", true]); continue; }
        seen.add(key);
        plan.push([node, categoryOfUrl(node.url), false]);
      } else {
        urlsIn(node).forEach((u) => seen.add(u.replace(/\/+$/, "")));
        plan.push([node, categoryOfFolder(node), false]);
      }
    }
  }
  const all = urlsIn(root).map((u) => u.replace(/\/+$/, "").toLowerCase());
  const env = window.ENV || {};
  const wanted = [["Website saya", env.WEBSITE_URL], ["GitHub saya", env.GITHUB_URL], ["LinkedIn saya", env.LINKEDIN_URL], ["Hugging Face saya", env.HF_URL], ["Kaggle saya", env.KAGGLE_URL]]
    .filter(([, url]) => url && !all.includes(url.replace(/\/+$/, "").toLowerCase()));

  const needed = new Set(plan.map(([, c]) => c));
  if (wanted.length) needed.add("Portfolio");
  const folders = {};
  let idx = 0;
  for (const [name] of CATEGORIES) {
    if (!needed.has(name) && !existingNames.has(name)) continue;
    const existing = bar.children.find((c) => !c.url && c.title === name);
    const f = existing || await bm.create({ parentId: bar.id, title: name, index: idx });
    if (!existing) { log.created.push(f.id); await save(); }
    folders[name] = f.id;
    idx++;
  }

  let dupFolder = null;
  if (plan.some(([, , dup]) => dup)) {
    dupFolder = await bm.create({ parentId: folders["Lainnya"], title: "Duplikat (cek & hapus manual)" });
    log.created.push(dupFolder.id);
    await save();
  }
  for (const [node, cat, dup] of plan) {
    const [cur] = await bm.get(node.id);
    log.moves.push({ id: cur.id, parentId: cur.parentId, index: cur.index });
    await save();
    await bm.move(node.id, { parentId: dup ? dupFolder.id : folders[cat] });
    const k = dup ? "Duplikat" : cat;
    log.counts[k] = (log.counts[k] || 0) + 1;
  }
  for (const [title, url] of wanted) {
    const b = await bm.create({ parentId: folders["Portfolio"], title, url });
    log.created.push(b.id);
    await save();
    log.counts["Portfolio (baru)"] = (log.counts["Portfolio (baru)"] || 0) + 1;
  }

  delete log.partial;
  await save();
  return log;
}

async function revertLog(log) {
  for (const m of [...log.moves].reverse()) {
    try {
      const [cur] = await bm.get(m.id);
      const index = cur.parentId === m.parentId && cur.index < m.index ? m.index + 1 : m.index;
      await bm.move(m.id, { parentId: m.parentId, index });
    } catch (e) { console.warn("undo move", m, e); }
  }
  for (const id of [...(log.created || [])].reverse()) {
    try {
      const [n] = await bm.get(id);
      if (n.url) await bm.remove(id);
      else if (!(await bm.getChildren(id)).length) await bm.remove(id);
    } catch (e) { console.warn("undo remove", id, e); }
  }
}

function undoOrganize(at) {
  return withLock(async () => {
    const log = await getState();
    if (!log || log.undone || log.dismissed || (at && log.at !== at)) return false;
    await revertLog(log);
    log.undone = new Date().toISOString();
    await chrome.storage.local.set({ [ORG_KEY]: log });
    return true;
  });
}

function dismissOrganize(at) {
  return withLock(async () => {
    const log = await getState();
    if (!log || log.at !== at || log.undone) return;
    log.dismissed = true;
    await chrome.storage.local.set({ [ORG_KEY]: log });
  });
}

async function autoOrganizeOnce() {
  if (typeof chrome === "undefined" || !chrome.bookmarks || !chrome.storage) return null;
  return withLock(async () => {
    const s = await getState();
    if (s && s.version === ORG_VERSION) return { log: s, ran: false };
    return { log: await organizeBookmarks(), ran: true };
  });
}

const MAINT_KEY = "bookmarkMaint";
const MAINT_EVERY = 6 * 3600000;
const KEEP_KEY = "bookmarkMaintKeep";
const HALF_LIFE_DAYS = 14;
const normUrl = (u) => u.replace(/#.*$/, "").replace(/\/+$/, "").toLowerCase();
const SKIP_HOST = /^(localhost|127\.0\.0\.1|newtab|extensions)$|(^|\.)google\.[a-z.]+$/;

async function usageScores() {
  if (!chrome.history) return null;
  const now = Date.now();
  const items = await chrome.history.search({ text: "", startTime: now - 90 * DAY_MS, maxResults: 5000 });
  const byUrl = new Map();
  const byHost = new Map();
  for (const it of items) {
    if (!/^https?:/.test(it.url)) continue;
    const age = (now - (it.lastVisitTime || now)) / DAY_MS;
    const s = Math.sqrt(it.visitCount || 1) * Math.pow(0.5, age / HALF_LIFE_DAYS);
    byUrl.set(normUrl(it.url), s);
    const h = hostOf(it.url);
    const cur = byHost.get(h) || { score: 0, best: null, bestScore: -1, title: "" };
    cur.score += s;
    if (s > cur.bestScore) Object.assign(cur, { best: it.url, bestScore: s, title: it.title || h });
    byHost.set(h, cur);
  }
  return { byUrl, byHost };
}

function scoreOf(url, u) {
  if (!u || !url) return 0;
  const host = u.byHost.get(hostOf(url));
  return (host ? host.score : 0) + 0.5 * (u.byUrl.get(normUrl(url)) || 0);
}

function scoreNode(node, u) {
  if (node.url) return scoreOf(node.url, u);
  const s = urlsIn(node).map((x) => scoreOf(x, u));
  return s.length ? Math.max(...s) + 0.1 * s.reduce((a, b) => a + b, 0) : 0;
}

async function placeInOrder(parentId, ids, move) {
  let moved = 0;
  for (let i = 0; i < ids.length; i++) {
    const kids = await bm.getChildren(parentId);
    if (kids[i] && kids[i].id === ids[i]) continue;
    await move(ids[i], { parentId, index: i });
    moved++;
  }
  return moved;
}

function maintainBookmarks(force = false) {
  if (typeof chrome === "undefined" || !bm || !chrome.storage) return Promise.resolve(null);
  return withLock(() => maintainLocked(force));
}

async function maintainLocked(force) {
  const org = await getState();
  if (!org || org.undone || !org.dismissed) return null;
  const prev = (await chrome.storage.local.get(MAINT_KEY))[MAINT_KEY];
  if (prev && !prev.done && !prev.undone && !prev.acked && prev.moves && prev.moves.length) return { ...prev, interrupted: true };
  if (!force && prev && Date.now() - Date.parse(prev.at) < MAINT_EVERY) return null;

  const u = await usageScores();
  const [root] = await bm.getTree();
  const bar = root.children.find((c) => c.id === "1") || root.children[0];
  const other = root.children.find((c) => c.id === "2") || root.children[1];
  const catNames = CATEGORIES.map(([n]) => n);
  const folderOf = (name) => bar.children.find((c) => !c.url && c.title === name);
  const log = { at: new Date().toISOString(), filed: [], reordered: 0, moves: [], created: [], filedIds: [] };
  const save = () => chrome.storage.local.set({ [MAINT_KEY]: log });
  await save();
  const keep = new Set((await chrome.storage.local.get(KEEP_KEY))[KEEP_KEY] || []);
  const move = async (id, dest) => {
    const [cur] = await bm.get(id);
    log.moves.push({ id, parentId: cur.parentId, index: cur.index });
    await save();
    await bm.move(id, dest);
  };

  for (const parent of [bar, other]) {
    for (const node of parent.children || []) {
      if (!node.url || keep.has(node.id)) continue;
      const cat = categoryOfUrl(node.url);
      let f = folderOf(cat);
      if (!f) {
        f = await bm.create({ parentId: bar.id, title: cat });
        bar.children.push(f);
        log.created.push(f.id);
        await save();
      }
      await move(node.id, { parentId: f.id });
      log.filed.push(`${node.title || hostOf(node.url)} → ${cat}`);
      log.filedIds.push(node.id);
    }
  }

  if (u) {
    const [fresh] = await bm.getTree();
    const freshBar = fresh.children.find((c) => c.id === bar.id);
    const cats = freshBar.children.filter((c) => !c.url && catNames.includes(c.title));
    for (const f of cats) {
      const kids = f.children || [];
      const folders = kids.filter((k) => !k.url);
      const links = kids.filter((k) => k.url).map((k, i) => [k, scoreNode(k, u), i])
        .sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(([k]) => k);
      log.reordered += await placeInOrder(f.id, [...links, ...folders].map((k) => k.id), move);
    }
    const ranked = cats.map((f, i) => [f, f.title === "Portfolio" ? Infinity : f.title === "Lainnya" ? -Infinity : scoreNode(f, u), i])
      .sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(([f]) => f.id);
    log.reordered += await placeInOrder(freshBar.id, ranked, move);
  }

  log.done = true;
  await save();
  return log;
}

function ackMaintenance(at) {
  return withLock(async () => {
    const log = (await chrome.storage.local.get(MAINT_KEY))[MAINT_KEY];
    if (!log || log.at !== at || log.undone) return;
    log.acked = true;
    await chrome.storage.local.set({ [MAINT_KEY]: log });
  });
}

function undoMaintenance(at) {
  return withLock(async () => {
    const log = (await chrome.storage.local.get(MAINT_KEY))[MAINT_KEY];
    const org = await getState();
    if (!log || log.at !== at || log.undone || !log.moves || !org || org.undone) return false;
    await revertLog(log);
    const keep = new Set((await chrome.storage.local.get(KEEP_KEY))[KEEP_KEY] || []);
    (log.filedIds || []).forEach((id) => keep.add(id));
    log.undone = new Date().toISOString();
    await chrome.storage.local.set({ [MAINT_KEY]: log, [KEEP_KEY]: [...keep] });
    return true;
  });
}

async function frequentSites(limit = 8) {
  const u = typeof chrome !== "undefined" && chrome.history ? await usageScores() : null;
  if (!u) return [];
  return [...u.byHost.entries()]
    .filter(([h]) => h && !SKIP_HOST.test(h))
    .sort((a, b) => b[1].score - a[1].score)
    .slice(0, limit)
    .map(([h, v]) => [h.replace(/^(m|mobile)\./, ""), v.best]);
}
