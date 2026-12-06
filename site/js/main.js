(function () {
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
        '<img class="photo" src="' + (m.photo || "assets/photo-placeholder.svg") + '" alt="' + (m.photo ? m.github : t("team.photoalt")) + '" width="140" height="140" loading="lazy">' +
        '<h3>' + (name || '<span class="ph">' + t("team.ph.name") + '</span>') + '</h3>' +
        '<p class="handle"><a href="https://github.com/' + m.github + '">@' + m.github + '</a></p>' +
        (role ? '<p><strong>' + role + '</strong></p>' : '<div class="ph">' + t("team.ph.role") + '</div>') +
        (bio ? '<p>' + bio + '</p>' : '<div class="ph">' + t("team.ph.bio") + '</div>') +
        '<p class="owner">' + t("team.tasks") + ' ' + pick(m.tasks) + '</p>' +
        (m.photo ? '' : '<div class="ph">' + t("team.ph.photo") + '</div>');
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

  function slotHTML(v) {
    if (!v.url) {
      return '<span><span class="play">▶</span>' + t("vid.ph") + '</span>';
    }
    if (/\.(mp4|webm)(\?|$)/i.test(v.url)) {
      var tr = v.vtt ? ['es', 'en'].map(function (l) {
        return '<track kind="captions" srclang="' + l + '" label="' + (l === "es" ? "Español" : "English") + '" src="' + v.vtt[l] + '"' + (l === lang ? " default" : "") + '>';
      }).join("") : "";
      return '<video controls preload="metadata" src="' + v.url + '">' + tr + '</video>';
    }
    var sep = v.url.indexOf("?") > -1 ? "&" : "?";
    var src = v.url + sep + "cc_load_policy=1&cc_lang_pref=" + lang + "&hl=" + lang;
    return '<iframe src="' + src + '" title="' + pick(v.title) + '" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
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
        '<p class="cc">CC: ES · EN</p></div>';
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
