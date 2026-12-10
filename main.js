/* Unknown Company site: header, theme, home list, program page, request page.
   Data: programs.js (static) + GitHub Releases/Issues API (downloads, dates, notes). */
var GH = "unknown8563", SITE_REPO = GH + "/unknown8563.github.io", THEME_KEY = "vh-theme";

var SVG = {
  mark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 5h18v5H3zM3 14h11v5H3z"/></svg>',
  moon: '<svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
  sun: '<svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></g></svg>',
  down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 4v13M6 11l6 6 6-6M5 21h14"/></svg>'
};

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function fmtDate(iso) {
  var d = new Date(iso);
  return isNaN(d) ? "" : d.getFullYear() + "." + ("0" + (d.getMonth() + 1)).slice(-2) + "." + ("0" + d.getDate()).slice(-2);
}
function num(n) { return n == null ? "—" : n.toLocaleString("ko-KR"); }
function osShort(p) {
  var seen = {};
  return p.platforms.map(function (x) { return x.os.split(" ")[0]; })
    .filter(function (o) { return seen[o] ? false : (seen[o] = true); }).join(" · ");
}
function downloadUrl(p) { return p.download || "https://github.com/" + GH + "/" + p.repo + "/releases"; }

/* ---------- theme ---------- */
function toggleTheme() {
  var root = document.documentElement;
  var cur = root.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  var next = cur === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
}

/* ---------- header / footer ---------- */
function renderChrome(page) {
  var brand = page === "home"
    ? '<a class="mark" href="/" aria-label="Unknown Company 홈">' + SVG.mark + '</a>'
    : '<a class="logo" href="/" aria-label="Unknown Company 홈">' + SVG.mark + '<span>UNKNOWN COMPANY</span></a>';
  var cur = function (p) { return page === p ? ' aria-current="page"' : ""; };
  document.getElementById("top").innerHTML = brand
    + '<nav class="nav" aria-label="주 메뉴">'
    + '<a href="/#tools"' + cur("home") + '>도구</a>'
    + '<a href="/request/"' + cur("request") + '>의뢰</a>'
    + '<a href="' + window.LINKS.youtube + '" target="_blank" rel="noopener">YouTube</a>'
    + '<button class="theme" type="button" aria-label="다크·라이트 모드 전환">' + SVG.moon + SVG.sun + '</button>'
    + '</nav>';
  document.querySelector(".theme").addEventListener("click", toggleTheme);
  var foot = document.getElementById("foot");
  if (foot) foot.innerHTML = '<span>© UNKNOWN COMPANY</span>';
}

/* ---------- GitHub data (cached in localStorage) ---------- */
function ghGet(path, ttlMin) {
  var key = "gh:" + path, now = Date.now(), cached = null;
  try { cached = JSON.parse(localStorage.getItem(key) || "null"); } catch (e) {}
  if (cached && now - cached.t < ttlMin * 60000) return Promise.resolve(cached.d);
  return fetch("https://api.github.com/" + path, { headers: { Accept: "application/vnd.github+json" } })
    .then(function (r) { if (!r.ok) throw r.status; return r.json(); })
    .then(function (d) { try { localStorage.setItem(key, JSON.stringify({ t: now, d: d })); } catch (e) {} return d; })
    .catch(function () { return cached ? cached.d : null; });   // stale cache beats nothing
}
function releases(repo) {
  return ghGet("repos/" + GH + "/" + repo + "/releases?per_page=100", 15).then(function (rels) {
    return (rels || []).filter(function (r) { return !r.draft; });
  });
}
function summarize(rels) {
  var total = 0;
  rels.forEach(function (r) {
    (r.assets || []).forEach(function (a) { if (!/\.sha256$/i.test(a.name)) total += a.download_count || 0; });
  });
  return { downloads: rels.length ? total : null, date: rels.length ? rels[0].published_at : null };
}

/* ---------- home ---------- */
function rowHtml(p, s, isNew) {
  var meta = esc(p.version) + " · " + esc(osShort(p)) + " · " + num(s.downloads) + " 다운로드";
  return '<a class="row' + (isNew ? " new" : "") + '" href="/' + p.id + '/">'
    + '<img src="/' + p.icon + '" alt="" width="44" height="44">'
    + '<span class="name">' + esc(p.name) + '</span>'
    + '<span class="desc">' + esc(p.tagline) + '</span>'
    + '<span class="ver mono">' + esc(p.version) + '</span>'
    + '<span class="os mono">' + esc(osShort(p)).toUpperCase() + '</span>'
    + '<span class="dl mono"><b>' + num(s.downloads) + '</b> 다운로드</span>'
    + '<span class="meta mono">' + meta + '</span>'
    + '<span class="go" aria-hidden="true">→</span></a>';
}
function renderHome() {
  var list = document.getElementById("tools"), P = window.PROGRAMS;
  document.getElementById("st-count").textContent = ("0" + P.length).slice(-2);
  var draw = function (stats) {
    var order = P.map(function (p, i) { return { p: p, s: stats[i] || {}, i: i }; });
    order.sort(function (a, b) {                           // newest release first; programs.js order as fallback
      var da = a.s.date || "", db = b.s.date || "";
      return da === db ? a.i - b.i : (da < db ? 1 : -1);
    });
    var newest = order[0] && order[0].s.date ? order[0].p.id : null;
    list.innerHTML = order.map(function (o) { return rowHtml(o.p, o.s, o.p.id === newest); }).join("");
  };
  draw([]);
  Promise.all(P.map(function (p) { return releases(p.repo).then(summarize); })).then(function (stats) {
    draw(stats);
    var known = stats.filter(function (s) { return s.downloads != null; });
    if (known.length) document.getElementById("st-dl").textContent =
      num(known.reduce(function (t, s) { return t + s.downloads; }, 0));
  });
}

/* ---------- program page ---------- */
function renderProgram(id) {
  var p = window.PROGRAMS.find(function (x) { return x.id === id; });
  var app = document.getElementById("app");
  if (!p) { location.replace("/404.html"); return; }
  var shot = p.shots && p.shots.length
    ? '<figure class="shot"><img src="/' + esc(p.shots[0]) + '" alt="' + esc(p.name) + ' 실행 화면" width="1600" height="1000"></figure>' : "";
  var links = []
    .concat(p.guide ? ['<a href="' + esc(p.guide) + '" target="_blank" rel="noopener">사용 안내 ↗</a>'] : [])
    .concat(p.sourceDownload ? ['<a href="' + esc(p.sourceDownload) + '">Mac 빌드용 소스 ZIP</a>'] : [])
    .concat(['<a href="' + window.LINKS.issuesUrl(p.repo) + '" target="_blank" rel="noopener">오류 신고 ↗</a>',
             '<a href="https://github.com/' + GH + '/' + esc(p.repo) + '" target="_blank" rel="noopener">GitHub ↗</a>']);
  app.innerHTML = ''
    + '<section class="d-head">'
    + '  <div><div class="d-title"><img src="/' + esc(p.icon) + '" alt="" width="72" height="72"><h1>' + esc(p.name) + '</h1></div>'
    + '  <p class="d-tag">' + esc(p.tagline) + '</p></div>'
    + '  <div class="d-side"><div class="d-meta mono"><span><b>' + esc(p.version) + '</b></span><span>' + esc(osShort(p)).toUpperCase()
    + '</span><span><b id="d-dl">—</b> 다운로드</span><span id="d-date"></span></div>'
    + '  <a class="btn" href="' + esc(downloadUrl(p)) + '">' + SVG.down + esc((p.downloadLabel || "다운로드").replace(/\s*↓$/, "")) + '</a></div>'
    + '</section>'
    + shot
    + '<section class="d-sec"><h2>소개</h2><div class="d-body"><p>' + esc(p.intro || p.description) + '</p></div></section>'
    + '<section class="d-sec"><h2>기능</h2><ul class="d-body feat">'
    + p.features.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join("") + '</ul></section>'
    + '<section class="d-sec"><h2>필요 사항</h2><div class="d-body"><dl class="spec">'
    + '<dt>운영체제</dt><dd>' + p.platforms.map(function (x) { return esc(x.os); }).join(", ") + '</dd>'
    + '<dt>요구 사항</dt><dd>' + esc(p.requirements) + '</dd>'
    + '<dt>배포 형태</dt><dd>' + esc(p.distribution) + '</dd></dl>'
    + '<p class="note">' + esc(p.validation) + '<br>서명되지 않은 프로그램이라 Windows SmartScreen 경고가 뜰 수 있습니다. 경고 창에서 "추가 정보"를 누른 뒤 "실행"을 누르면 됩니다.</p></div></section>'
    + '<section class="d-sec"><h2>업데이트</h2><div class="d-body"><div id="d-rel"><p class="empty">불러오는 중</p></div>'
    + '<a class="more" href="' + window.LINKS.releaseUrl(p.repo) + '" target="_blank" rel="noopener">전체 기록 보기 ↗</a></div></section>'
    + '<section class="d-sec"><h2>링크</h2><div class="d-body links">' + links.join("") + '</div></section>';

  releases(p.repo).then(function (rels) {
    var s = summarize(rels);
    document.getElementById("d-dl").textContent = num(s.downloads);
    if (s.date) document.getElementById("d-date").textContent = fmtDate(s.date);
    var box = document.getElementById("d-rel");
    box.innerHTML = rels.length ? rels.slice(0, 3).map(function (r) {
      var body = (r.body || "").replace(/\r/g, "").replace(/\*\*|`/g, "").replace(/^#{1,6}\s+/gm, "").trim();
      return '<div class="rel"><div class="rel-h"><b>' + esc(r.tag_name || r.name) + '</b><span class="mono">'
        + fmtDate(r.published_at) + '</span></div>' + (body ? '<p>' + esc(body) + '</p>' : "") + '</div>';
    }).join("") : '<p class="empty">기록을 불러오지 못했습니다.</p>';
  });
}

/* ---------- request page ---------- */
function renderRequests() {
  var box = document.getElementById("reqs");
  document.getElementById("req-new").href = "https://github.com/" + SITE_REPO + "/issues/new?template=request.yml";
  var all = "https://github.com/" + SITE_REPO + "/issues?q=label%3Arequest";
  ghGet("repos/" + SITE_REPO + "/issues?labels=request&state=all&per_page=50", 5).then(function (items) {
    if (items === null) { box.innerHTML = '<p class="empty"><a class="more" href="' + all + '" target="_blank" rel="noopener">GitHub에서 보기 ↗</a></p>'; return; }
    items = items.filter(function (i) { return !i.pull_request; });
    if (!items.length) { box.innerHTML = '<p class="empty" style="padding:24px 0">첫 의뢰를 남겨 주세요.</p>'; return; }
    items.sort(function (a, b) { return ((b.reactions || {})["+1"] || 0) - ((a.reactions || {})["+1"] || 0); });
    box.innerHTML = items.map(function (i) {
      var done = i.state === "closed";
      return '<a class="req' + (done ? " done" : "") + '" href="' + esc(i.html_url) + '" target="_blank" rel="noopener">'
        + '<span class="up mono">▲ ' + (((i.reactions || {})["+1"]) || 0) + '</span>'
        + '<span class="t">' + esc(i.title) + '</span>'
        + '<span class="s mono">' + (done ? "완료" : fmtDate(i.created_at)) + '</span></a>';
    }).join("");
  });
}

document.addEventListener("DOMContentLoaded", function () {
  var page = document.body.getAttribute("data-page");
  renderChrome(page);
  if (page === "home") renderHome();
  else if (page === "program") renderProgram(document.body.getAttribute("data-program"));
  else if (page === "request") renderRequests();
});
