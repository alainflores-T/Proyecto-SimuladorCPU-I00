(function () {
  var PHOTO_PLACEHOLDER = "assets/photo-placeholder.svg";
  var I = window.I18N, lang = "es", filter = "all";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function t(key) { return (I.en[key] !== undefined && lang === "en") ? I.en[key] : (I.es[key] !== undefined ? I.es[key] : key); }
  function pick(o) { return o ? o[lang] : null; }

  // Capture the Spanish source text once.
  I.es = {};
  $$("[data-i18n]").forEach(function (el) { I.es[el.getAttribute("data-i18n")] = el.innerHTML; });
  Object.keys(I.ui_es).forEach(function (k) { I.es[k] = I.ui_es[k]; });

  function applyStatic() {
    $$("[data-i18n]").forEach(function (el) { el.innerHTML = t(el.getAttribute("data-i18n")); });
    document.documentElement.lang = lang;
    $$(".lang button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.lang === lang)); });
    document.title = t("page.title");
  }

  function renderTeam() {
    var g = $("#team-grid"); g.innerHTML = "";
    window.TEAM.forEach(function (m) {
      var c = document.createElement("article"); c.className = "card member";
      var name = pick(m.name), role = pick(m.role), bio = pick(m.bio);
      c.innerHTML =
        '<img class="photo" src="' + (m.photo || PHOTO_PLACEHOLDER) + '" alt="' + (m.photo ? esc(name || m.github) : t("team.photoalt")) + '" width="140" height="140" loading="lazy" onerror="this.onerror=null;this.src=\'' + PHOTO_PLACEHOLDER + '\'">' +
        '<h3>' + (name || '<span class="ph">' + t("team.ph.name") + '</span>') + '</h3>' +
        '<p class="handle"><a href="https://github.com/' + m.github + '">@' + m.github + '</a></p>' +
        (role ? '<p><strong>' + role + '</strong></p>' : '<div class="ph">' + t("team.ph.role") + '</div>') +
        (bio ? '<p>' + bio + '</p>' : '<div class="ph">' + t("team.ph.bio") + '</div>');
      g.appendChild(c);
    });
  }

  function renderTabs() {
    var tabs = $("#vtabs"); tabs.innerHTML = "";
    [["all", "vid.all"], ["t", "vid.theory"], ["p", "vid.practice"]].concat(
      ["ChryzzMT", "Gunter310", "alainflores-T"].map(function (o) { return [o, null, o]; })
    ).forEach(function (f) {
      var b = document.createElement("button"); b.type = "button";
      b.textContent = f[1] ? t(f[1]) : f[2];
      b.setAttribute("aria-pressed", String(filter === f[0]));
      b.onclick = function () { filter = f[0]; renderTabs(); renderVideos(); };
      tabs.appendChild(b);
    });
  }

  function esc(x) { return String(x).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"); }

  // Accepts a YouTube ID, youtu.be, watch?v=, embed/, shorts/ or youtube-nocookie embed URLs.
  function youtubeId(u) {
    u = (u || "").trim();
    if (/^[A-Za-z0-9_-]{11}$/.test(u)) return u;
    var m = u.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/))([A-Za-z0-9_-]{11})/);
    return m ? m[1] : null;
  }

  function slotHTML(v) {
    var num = '<span class="vnum" aria-hidden="true">' + v.n + '</span>';
    if (!v.url) {
      return num + '<span class="soon"><span class="play" aria-hidden="true">▶</span><strong>' + t("vid.soon") + '</strong><small>' + t("vid.soon2") + '</small></span>';
    }
    if (/\.(mp4|webm)(\?|$)/i.test(v.url)) {
      var tr = v.vtt ? ['es', 'en'].map(function (l) {
        return '<track kind="captions" srclang="' + l + '" label="' + (l === "es" ? "Español" : "English") + '" src="' + v.vtt[l] + '"' + (l === lang ? " default" : "") + '>';
      }).join("") : "";
      return '<video controls preload="metadata" src="' + esc(v.url) + '">' + tr + '</video>';
    }
    var id = youtubeId(v.url);
    var src = id
      ? "https://www.youtube-nocookie.com/embed/" + id + "?cc_load_policy=1&cc_lang_pref=" + lang + "&hl=" + lang + "&rel=0"
      : v.url + (v.url.indexOf("?") > -1 ? "&" : "?") + "cc_load_policy=1&cc_lang_pref=" + lang + "&hl=" + lang;
    return '<iframe src="' + esc(src) + '" title="' + esc(v.n + ". " + pick(v.title)) + '" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>';
  }

  function renderVideos() {
    var g = $("#video-grid"); g.innerHTML = "";
    window.VIDEOS.forEach(function (v, i) {
      if (filter === "t" && v.type !== "t") return;
      if (filter === "p" && v.type !== "p") return;
      if (/^[A-Za-z]/.test(filter) && filter !== "t" && filter !== "p" && filter !== "all" && v.owner !== filter) return;
      var c = document.createElement("article"); c.className = "card vid";
      c.innerHTML = '<div class="slot">' + slotHTML(v) + '</div><div class="vbody">' +
        '<span class="badge">' + t("vid.pair") + " " + v.pair + '</span>' +
        '<span class="badge ' + v.type + '">' + t(v.type === "t" ? "vid.theory1" : "vid.practice1") + '</span>' +
        '<h3>' + (i + 1) + ". " + pick(v.title) + '</h3>' +
        '<p class="owner">' + t("vid.by") + ' <a href="https://github.com/' + v.owner + '">@' + v.owner + '</a> · ≤ 5 min</p>' +
        (v.srt ? '<p class="cc">' + t("vid.cc") + ' <a href="' + v.srt.es + '" lang="es">ES (.srt)</a> · <a href="' + v.srt.en + '" lang="en">EN (.srt)</a></p>' : '') + '</div>';
      g.appendChild(c);
    });
  }

  function setLang(l) {
    lang = l; try { localStorage.setItem("lang", l); } catch (e) {}
    applyStatic(); renderTeam(); renderTabs(); renderVideos();
  }

  $$(".lang button").forEach(function (b) { b.addEventListener("click", function () { setLang(b.dataset.lang); }); });
  var q = (location.search.match(/[?&]lang=(es|en)/) || [])[1];
  var saved; try { saved = localStorage.getItem("lang"); } catch (e) {}
  var initial = q || saved || ((navigator.language || "es").slice(0, 2) === "en" ? "en" : "es");
  setLang(initial);
})();
