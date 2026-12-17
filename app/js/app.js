/* Movaldem Church App — router, radio player, quiz engine, push scaffold. */
(function () {
  const Api = window.MovaldemApi;
  const S = window.Screens;
  const C = window.MOVALDEM_CONFIG;
  const screen = document.getElementById("screen");
  const tabbar = document.getElementById("tabbar");
  const miniPlayer = document.getElementById("mini-player");

  const TABS = ["home", "events", "quiz", "gallery", "catalogs", "profile"];
  let data = null;           // { verse, programs, events, quiz, gallery, notifications }
  let quizState = null;      // { questions, idx, score, picked }
  let quizTimer = null;
  let splashShown = false;
  let splashTimers = [];
  let quizSecs = 0;          // whole-quiz countdown (not per question)

  /* ---------------- toast ---------------- */
  let toastT = null;
  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg; el.classList.remove("hidden");
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.add("hidden"), 2600);
  }

  /* ---------------- top loading spinner ----------------
     Small pill at the top-middle of the page. The current page stays intact
     underneath while data loads. */
  const topLoader = document.getElementById("top-loader");
  function showTopLoader() {
    if (!topLoader) return;
    topLoader.classList.remove("hidden");
    topLoader.setAttribute("aria-hidden", "false");
  }
  function hideTopLoader() {
    if (!topLoader) return;
    topLoader.classList.add("hidden");
    topLoader.setAttribute("aria-hidden", "true");
  }

  /* ---------------- app status gate ----------------
     Server-controlled maintenance screen, update prompt and general
     popup, from GET /movaldem/v1/app-status (WordPress Settings >
     Movaldem App). Checked once on startup and again from the
     maintenance screen's Try Again button. Priority: maintenance,
     then forced update, then dismissible update popup, then general
     popup. Fail open: if the check itself fails, startup continues
     as before and the load-error screen handles a dead API. */
  const FALLBACK_VERSION_CODE = 7; // keep in step with build.gradle versionCode
  const LS_UPDATE_SEEN = "movaldem.updateSeenVersionCode";
  const LS_POPUP_SEEN = "movaldem.popupSeenId";
  let appGate = null; // { kind: "maintenance"|"forced-update", title, message, url }
  let statusCheckPromise = null;

  const escHtml = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const statusTruthy = (v) => v === true || v === 1 || v === "1" || v === "true";
  function safeHttpUrl(url, fallback) {
    const u = String(url || "").trim();
    return /^https?:\/\//i.test(u) ? u : (fallback || "");
  }

  async function currentVersionCode() {
    try {
      const info = await window.Capacitor?.Plugins?.App?.getInfo?.();
      const code = parseInt(info && info.build, 10);
      if (code > 0) return code;
    } catch { /* browser preview or plugin unavailable */ }
    return FALLBACK_VERSION_CODE;
  }

  /* Decide what a status payload means for this build. Returns
     { gate, modal }: gate is a full screen that blocks the app,
     modal is a dismissible popup. At most one of them is set. */
  function evaluateAppStatus(status, current) {
    const none = { gate: null, modal: null };
    if (!status || typeof status !== "object") return none;

    const m = status.maintenance || {};
    if (statusTruthy(m.enabled)) {
      return { gate: { kind: "maintenance", title: m.title, message: m.message }, modal: null };
    }

    const u = status.update || {};
    const latest = parseInt(u.latest_version_code, 10) || 0;
    const min = parseInt(u.min_version_code, 10) || 0;
    const updateUrl = safeHttpUrl(u.url, "https://movaldem.com/app");
    const updateTitle = u.title || "Update Available";
    const updateMessage = u.message ||
      ("A new version of the Movaldem app" + (u.latest_version_name ? " (" + u.latest_version_name + ")" : "") + " is available.");
    if (current < min || (statusTruthy(u.force) && latest > 0 && current < latest)) {
      return { gate: { kind: "forced-update", title: u.title || "Update Required", message: updateMessage, url: updateUrl }, modal: null };
    }
    if (latest > 0 && current < latest) {
      let seen = "";
      try { seen = localStorage.getItem(LS_UPDATE_SEEN) || ""; } catch {}
      if (seen !== String(latest)) {
        return { gate: null, modal: { kind: "update", title: updateTitle, message: updateMessage, url: updateUrl, latest } };
      }
      /* Already shown for this version: fall through so a general
         popup is not buried until the member updates. */
    }

    const p = status.popup || {};
    if (statusTruthy(p.enabled) && p.id !== undefined && p.id !== null && String(p.id) !== "") {
      let seen = "";
      try { seen = localStorage.getItem(LS_POPUP_SEEN) || ""; } catch {}
      if (seen !== String(p.id)) {
        return { gate: null, modal: {
          kind: "popup", id: String(p.id), title: p.title || "Movaldem",
          message: p.message || "", buttonText: p.button_text || "",
          buttonUrl: safeHttpUrl(p.button_url, ""),
        } };
      }
    }
    return none;
  }

  /* Fetch and evaluate app-status. Concurrent callers share one
     request; pass force=true to recheck (maintenance Try Again). */
  function checkAppStatus(force) {
    if (statusCheckPromise && !force) return statusCheckPromise;
    statusCheckPromise = (async () => {
      let result = { gate: null, modal: null };
      try {
        const status = await Api.appStatus();
        result = evaluateAppStatus(status, await currentVersionCode());
      } catch { /* fail open: normal startup, load-error screen covers a dead API */ }
      appGate = result.gate;
      return result;
    })();
    return statusCheckPromise;
  }

  /* Dismissible update / general popup, in the confirm-card style.
     Marked as seen the moment it is shown, so it appears once per
     version code (update) or once per popup id (general). */
  function showStatusModal(modal) {
    if (!modal || document.querySelector(".status-modal-wrap")) return;
    try {
      if (modal.kind === "update") localStorage.setItem(LS_UPDATE_SEEN, String(modal.latest));
      if (modal.kind === "popup") localStorage.setItem(LS_POPUP_SEEN, modal.id);
    } catch {}
    const wrap = document.createElement("div");
    wrap.className = "confirm-wrap status-modal-wrap";
    const primary = modal.kind === "update"
      ? `<a class="btn btn-gold" href="${escHtml(modal.url)}" target="_blank" rel="noopener" data-status-primary>Update Now</a>`
      : (modal.buttonUrl
        ? `<a class="btn btn-gold" href="${escHtml(modal.buttonUrl)}" target="_blank" rel="noopener" data-status-primary>${escHtml(modal.buttonText || "Open")}</a>`
        : "");
    const dismissLabel = modal.kind === "update" ? "Later" : "Close";
    wrap.innerHTML = `
      <div class="confirm-card">
        <img class="status-modal-logo" src="assets/logo.png" alt="Movaldem logo" onerror="this.style.display='none'"/>
        <b>${escHtml(modal.title)}</b>
        <p class="gate-msg">${escHtml(modal.message)}</p>
        <div class="confirm-actions">
          ${primary}
          <button class="btn ${primary ? "btn-ghost" : "btn-gold"}" data-status-dismiss>${dismissLabel}</button>
        </div>
      </div>`;
    const close = () => wrap.remove();
    wrap.querySelector("[data-status-dismiss]").onclick = close;
    const primaryEl = wrap.querySelector("[data-status-primary]");
    if (primaryEl) primaryEl.addEventListener("click", () => setTimeout(close, 300));
    wrap.addEventListener("click", (e) => { if (e.target === wrap) close(); });
    document.body.appendChild(wrap);
  }

  /* Startup check, run alongside the splash so it never hangs it.
     A gate replaces whatever is on screen; a modal overlays it. */
  async function runStartupStatusCheck() {
    const result = await checkAppStatus();
    if (appGate) { render(); return; }
    if (result.modal) showStatusModal(result.modal);
  }

  /* ---------------- data ---------------- */
  async function loadData() {
    if (data) return data;
    let verse, programs, events, quizHome, gallery, catalogs, notifications, devotionToday, devotions;
    try {
      [verse, programs, events, quizHome, gallery, catalogs, notifications, devotionToday, devotions] = await Promise.all([
        Api.verse(), Api.programs(), Api.events(), Api.quizHome(), Api.gallery(), Api.listCatalogs().catch(() => []), Api.notifications(),
        Api.devotionToday().catch(() => null), Api.devotions().catch(() => []),
      ]);
    } catch (err) {
      if (err && err.status === 401) {
        // Token is dead (expired, or replaced by a login on another device).
        // Drop it and send the user to login instead of a blank screen.
        data = null;
        Api.clearSession();
        if (currentRoute() !== "login") location.hash = "#/login";
        return null;
      }
      throw err;
    }
    data = { verse, programs, events, quiz: quizHome, gallery, catalogs, notifications, devotion: devotionToday, devotions: devotions || [] };
    clipsCache = null; // fresh app data: sermon clips refetch too
    return data;
  }

  /* ---------------- radio ---------------- */
  // Live Icecast stream. A plain <audio> element in a WebView stalls
  // silently when the connection hiccups, and calling play() again on
  // the same dead element does nothing, so the old code left the user
  // with a silent player whose button still said "pause". The fix:
  // track what the user WANTS separately from what is actually
  // playing, and whenever the stream stalls, errors, ends, or pauses
  // unexpectedly, reload it from a fresh URL and try again.
  const audio = new Audio();
  audio.preload = "none";
  let radioPlaying = false; // actually producing sound right now
  let radioWanted = false; // user asked for radio and has not stopped it
  let radioReconnectTimer = null;
  let radioReconnectAttempts = 0;

  function clearRadioReconnect() {
    if (radioReconnectTimer) { clearTimeout(radioReconnectTimer); radioReconnectTimer = null; }
  }

  function setRadioUI(playing) {
    radioPlaying = playing;
    document.querySelectorAll("#radio-play-icon").forEach((el) => {
      el.textContent = playing ? "pause" : "play_arrow";
    });
    document.querySelectorAll("#radio-eq").forEach((el) => el.classList.toggle("paused", !playing));
    const mpIcon = document.getElementById("mp-icon");
    if (mpIcon) mpIcon.textContent = playing ? "pause" : "play_arrow";
    miniPlayer.classList.toggle("hidden", !playing);
    miniPlayer.setAttribute("aria-hidden", String(!playing));
  }

  function startRadioStream() {
    clearRadioReconnect();
    // Fresh URL each attempt: a cache-busting query defeats any stale
    // buffered connection, and load() resets an element stuck in error.
    const sep = C.ZENO_STREAM_URL.includes("?") ? "&" : "?";
    audio.src = C.ZENO_STREAM_URL + sep + "_t=" + Date.now();
    audio.load();
    audio.volume = parseFloat(document.getElementById("radio-vol")?.value ?? 80) / 100;
    audio.play().then(() => {
      radioReconnectAttempts = 0;
      setRadioUI(true);
    }).catch(() => {
      // Play was refused (or the stream died at once). Keep the button
      // showing "playing" while we retry, so a tap means "stop".
      setRadioUI(true);
      scheduleRadioReconnect();
    });
  }

  function scheduleRadioReconnect() {
    if (!radioWanted || radioReconnectTimer) return;
    radioReconnectAttempts += 1;
    // 2s, 4s, 6s, 8s, then 10s cap. Stops entirely after 30 tries
    // (about 5 minutes of retrying) so a dead station does not loop forever.
    if (radioReconnectAttempts > 30) {
      radioWanted = false;
      setRadioUI(false);
      toast("Movaldem Radio is unreachable right now. Tap play to try again.");
      return;
    }
    const delay = Math.min(2000 * radioReconnectAttempts, 10000);
    radioReconnectTimer = setTimeout(() => {
      radioReconnectTimer = null;
      if (radioWanted) startRadioStream();
    }, delay);
  }

  // The stream died or stalled while the user still wants radio.
  audio.addEventListener("error", () => { if (radioWanted) scheduleRadioReconnect(); });
  audio.addEventListener("ended", () => { if (radioWanted) scheduleRadioReconnect(); });
  audio.addEventListener("stalled", () => { if (radioWanted) scheduleRadioReconnect(); });
  audio.addEventListener("pause", () => {
    // A pause we did not ask for (network drop, WebView interruption):
    // do not flip the button to "play", reconnect instead.
    if (radioWanted) scheduleRadioReconnect();
    else setRadioUI(false);
  });
  audio.addEventListener("playing", () => {
    radioReconnectAttempts = 0;
    clearRadioReconnect();
    setRadioUI(true);
  });

  function toggleRadio() {
    if (!C.ZENO_STREAM_URL) {
      toast("Movaldem Radio is coming soon — station setup in progress.");
      return;
    }
    if (radioWanted) {
      radioWanted = false;
      clearRadioReconnect();
      audio.pause();
      setRadioUI(false);
    } else {
      radioWanted = true;
      radioReconnectAttempts = 0;
      startRadioStream();
    }
  }
  function stopRadio() {
    radioWanted = false;
    clearRadioReconnect();
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    setRadioUI(false);
  }

  /* ---------------- countdown ---------------- */
  let cdTimer = null;
  function startCountdown() {
    clearInterval(cdTimer);
    const el = document.querySelector("[data-countdown]");
    if (!el) return;
    const target = parseInt(el.dataset.countdown, 10);
    const pad = (n) => String(n).padStart(2, "0");
    const tick = () => {
      let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
      const d = Math.floor(s / 86400); s %= 86400;
      const h = Math.floor(s / 3600); s %= 3600;
      const m = Math.floor(s / 60); const sec = s % 60;
      const q = (k) => el.querySelector(`[data-cd="${k}"]`);
      if (q("d")) q("d").textContent = pad(d);
      if (q("h")) q("h").textContent = pad(h);
      if (q("m")) q("m").textContent = pad(m);
      if (q("s")) q("s").textContent = pad(sec);
    };
    tick(); cdTimer = setInterval(tick, 1000);
  }

  /* ---------------- quiz engine ----------------
     Live mode: questions come from the server WITHOUT answers; the member's
     picks are collected as {question_id: option_index} and graded server-side
     on submit. Mock mode keeps the old local-graded demo flow. */
  function startQuiz() {
    let qs, live;
    if (C.USE_MOCK) {
      qs = [...data.quiz.questions].sort(() => Math.random() - 0.5);
      live = false;
    } else {
      qs = data.quiz.liveQuestions || [];
      live = true;
    }
    quizState = { questions: qs, idx: 0, score: 0, picked: null, answers: {}, live };
    quizSecs = 5 * 60;
    if (!qs.length) {
      // Nothing to play (already attempted today) — back to the lobby.
      location.hash = "#/quiz";
      return;
    }
    location.hash = "#/quiz/play";
  }
  /* Standalone plays: a topic quiz set, or a random draw from a category.
     Server-graded like the daily quiz, but they never touch the daily
     attempt, streak or leaderboard (the plugin records them separately). */
  async function startPlay(mode, ref, title) {
    showTopLoader();
    try {
      const r = await Api.playQuestions(mode, ref);
      const qs = (r && r.questions) || [];
      if (!qs.length) { toast("No questions available yet. Please check back soon."); return; }
      quizState = { questions: qs, idx: 0, score: 0, picked: null, answers: {}, live: !C.USE_MOCK, mode, refId: ref, title };
      quizSecs = Math.max(120, qs.length * 30);
      location.hash = "#/quiz/play";
    } catch (e) {
      toast("Could not load questions. Check your connection.");
    } finally { hideTopLoader(); }
  }
  function renderQuizPlay() {
    const raw = quizState && quizState.questions[quizState.idx];
    if (!raw) { location.hash = "#/quiz"; return; } // stale state: back to lobby, never crash
    // Normalize live (server) questions to the screen's shape; live items
    // carry no answer — grading happens server-side on submit.
    const q = quizState.live
      ? { q: raw.text, opts: raw.options, ref: raw.ref, answer: undefined }
      : raw;
    screen.innerHTML = S.quizPlay(q, quizState.idx, quizState.questions.length, quizState.picked, quizState.live, quizState.title);
    screen.scrollTop = 0;
    clearInterval(quizTimer);
    const clock = () => {
      const el = document.getElementById("q-clock");
      if (!el) { clearInterval(quizTimer); return; }
      el.textContent = Math.floor(quizSecs / 60) + ":" + String(quizSecs % 60).padStart(2, "0");
      if (quizSecs <= 0) { clearInterval(quizTimer); finishQuiz(); }
      quizSecs--;
    };
    clock(); quizTimer = setInterval(clock, 1000);
  }
  function pick(i) {
    if (quizState.picked !== null) return;
    quizState.picked = i;
    const q = quizState.questions[quizState.idx];
    if (quizState.live) {
      quizState.answers[q.id] = i; // graded server-side on submit
    } else if (i === q.answer) {
      quizState.score++;
    }
    renderQuizPlay();
    // re-show feedback without restarting the timer visuals abruptly
    const next = document.getElementById("q-next");
    if (next) next.addEventListener("click", () => {
      quizState.idx++;
      quizState.picked = null;
      if (quizState.idx >= quizState.questions.length) finishQuiz();
      else { location.hash = "#/quiz/play"; renderQuizPlay(); }
    });
  }
  async function finishQuiz() {
    clearInterval(quizTimer);
    const wasLive = quizState.live;
    const qMode = quizState.mode || "daily";
    const qRef = quizState.refId;
    const total = quizState.questions.length;
    let result;
    if (wasLive) {
      try {
        result = qMode === "daily"
          ? await Api.submitQuiz(quizState.answers)
          : await Api.submitPlay(qMode, qRef, quizState.answers);
      } catch (e) {
        result = { score: 0, correct_count: 0, total, streak_day: 0, review: [], error: true };
      }
      if (qMode === "daily") {
        data.quiz.me.streak = result.streak_day || data.quiz.me.streak;
        data.quiz.attempted = true;
      } else if (qMode === "set" && !result.error) {
        const s = (data.quiz.sets || []).find((x) => String(x.id) === String(qRef));
        if (s) {
          s.my_attempts = (s.my_attempts || 0) + 1;
          if (result.correct_count > (s.my_best ?? -1)) s.my_best = result.correct_count;
        }
      }
    } else {
      const score = quizState.score;
      result = { score, correct_count: score, total, streak_day: (data.quiz.me.streak || 0) + 1, review: [] };
      data.quiz.me.streak = result.streak_day;
    }
    quizState = null;
    screen.innerHTML = S.quizResult(result);
    screen.scrollTop = 0;
    bindStatic();
  }

  /* ---------------- router ---------------- */
  const AUTH_ROUTES = ["splash", "welcome", "login", "register"];
  let regRole = null; // role picked on step 1 of registration
  function currentRoute() {
    const h = location.hash.replace(/^#\/?/, "") || "splash";
    return h;
  }
  function isAuthRoute(route) {
    return AUTH_ROUTES.includes(route) || route.startsWith("register/");
  }

  async function render() {
    /* Maintenance / forced-update gate wins over every route, logged
       in or not, and never clears the session. */
    if (appGate) {
      clearInterval(quizTimer);
      splashTimers.forEach((t) => { clearTimeout(t); clearInterval(t); });
      splashTimers = [];
      tabbar.classList.add("hidden");
      hideTopLoader();
      screen.innerHTML = appGate.kind === "maintenance"
        ? S.maintenance(appGate.title, appGate.message)
        : S.forcedUpdate(appGate.title, appGate.message, appGate.url);
      screen.scrollTop = 0;
      return;
    }

    const route = currentRoute();
    const session = Api.session();

    if (!session && !isAuthRoute(route)) { location.hash = "#/splash"; return; }
    if (session && isAuthRoute(route)) { location.hash = "#/home"; return; }

    clearInterval(quizTimer);
    splashTimers.forEach((t) => { clearTimeout(t); clearInterval(t); });
    splashTimers = [];
    tabbar.classList.add("hidden");

    if (route === "splash") {
      screen.innerHTML = S.splash();
      screen.scrollTop = 0; playSplash(); return;
    }
    if (route === "login" || route === "welcome" || route === "register" || route === "register/form") {
      if (route === "register/form" && !regRole) { location.hash = "#/register"; return; }
      screen.innerHTML = route === "login" ? S.login()
        : route === "register" ? S.registerRole()
        : route === "register/form" ? S.registerForm(regRole)
        : S.welcome();
      screen.scrollTop = 0; bindStatic(); return;
    }

    // Show the top-middle spinner: the current page stays intact underneath
    // while data loads (no full-screen loading page).
    showTopLoader();
    let loaded;
    try {
      loaded = await loadData();
    } catch (err) {
      hideTopLoader();
      screen.innerHTML = S.loadError(err && err.message);
      screen.scrollTop = 0;
      return;
    }
    if (!loaded) { hideTopLoader(); return; } // 401 path: dead session cleared, login redirect already queued
    try {
      await renderAuthed(route, session);
      hideTopLoader();
    } catch (err) {
      // Never freeze on a spinner: surface render bugs as a retry screen.
      hideTopLoader();
      screen.innerHTML = S.loadError(err && err.message);
      screen.scrollTop = 0;
    }
  }

  /* Sermon Clips are built automatically from the sermons on the
     website's Sermons page: every published sermon that carries a
     YouTube video, newest first, with its title and date. The list comes
     from the /movaldem/v1/sermons endpoint; cached for the session so
     tab switches do not refetch, and cleared whenever app data reloads. */
  let clipsCache = null;
  async function loadClips() {
    if (clipsCache) return clipsCache;
    const sermons = await Api.listSermons().catch(() => []);
    const clips = (Array.isArray(sermons) ? sermons : [])
      .filter((s) => s && s.video_id)
      .map((s) => ({
        video_id: s.video_id,
        url: s.youtube_url || ("https://www.youtube.com/watch?v=" + s.video_id),
        title: s.title || "Sermon",
        catalogTitle: "",
        date: s.date || "",
      }));
    clips.sort((a, b) => new Date(b.date) - new Date(a.date));
    clipsCache = clips;
    return clips;
  }

  async function renderAuthed(route, session) {
    const [base, arg] = route.split("/");

    if (base === "quiz" && arg === "play") {
      // (Re)initialize whenever there is no playable state: a stale empty
      // quizState must not skip this, or the play screen crashes.
      if ((!quizState || !quizState.questions.length) && startQuizSilent() === false) return; // redirected to lobby
      renderQuizPlay(); bindStatic(); return;
    }

    if (base === "home") screen.innerHTML = S.home(data, session);
    else if (base === "events") screen.innerHTML = S.events(data, arg === "special" ? "special" : "programs");
    else if (base === "quiz") screen.innerHTML = S.quiz(data, arg === "board" ? "board" : "daily");
    else if (base === "gallery") {
      if (arg === "clips") { const clips = await loadClips(); screen.innerHTML = S.gallery(data, "clips", clips); }
      else screen.innerHTML = S.gallery(data, "photos");
    }
    else if (base === "catalogs" && arg) {
      const detail = await Api.getCatalog(arg).catch(() => null);
      if (detail) { screen.innerHTML = S.catalogDetail(detail, session); }
      else { toast("Could not open that catalog."); location.hash = "#/catalogs"; return; }
    }
    else if (base === "catalogs") screen.innerHTML = S.catalogs(data.catalogs, session);
    else if (base === "admin" && arg === "catalog") {
      if (!S.canPostCatalog(session)) { location.hash = "#/catalogs"; return; }
      const editId = route.split("/")[2];
      if (editId) {
        const existing = await Api.getCatalog(editId).catch(() => null);
        if (!existing) { toast("Could not open that catalog."); location.hash = "#/catalogs"; return; }
        screen.innerHTML = S.catalogComposer("", existing);
      } else {
        screen.innerHTML = S.catalogComposer();
      }
    }
    else if (base === "contact") screen.innerHTML = S.contactChurch();
    else if (base === "admin" && arg === "app") {
      if (!session.isAdmin) { location.hash = "#/home"; return; }
      const info = await Api.appApkInfo().catch(() => null);
      screen.innerHTML = S.appUpload(info);
    }
    else if (base === "notifications" && arg) {
      const detail = await Api.notificationDetail(arg, data.notifications);
      if (detail) { Api.markNotifsSeen([detail.id]); screen.innerHTML = S.notifDetail(detail); }
      else { location.hash = "#/notifications"; return; }
    }
    else if (base === "notifications") { Api.markNotifsSeen((data.notifications || []).map((n) => n.id)); screen.innerHTML = S.notifications(data.notifications); }
    else if (base === "devotion" && arg) {
      const dv = (data.devotions || []).find((x) => String(x.id) === String(arg)) || (data.devotion && String(data.devotion.id) === String(arg) ? data.devotion : null);
      if (dv) { screen.innerHTML = S.devotionDetail(dv); }
      else { location.hash = "#/devotion"; return; }
    }
    else if (base === "devotion") screen.innerHTML = S.devotionsList(data.devotions);
    else if (base === "profile") screen.innerHTML = S.profile(session, Api.notifyPrefs());
    else if (base === "admin" && arg === "notify") {
      if (!session.isAdmin) { location.hash = "#/home"; return; }
      screen.innerHTML = S.notifyScreen();
    }
    else if (base === "admin" && arg === "verse") {
      if (!session.isAdmin) { location.hash = "#/home"; return; }
      screen.innerHTML = S.adminVerse();
      // Prefill with the verse already saved for the picked date, if any.
      const form = screen.querySelector("#verse-form");
      const fill = async () => {
        const date = form?.querySelector('[name="verse_date"]')?.value;
        if (!date) return;
        const r = await Api.adminGetVerse(date).catch(() => null);
        if (!r || !r.verse || !document.body.contains(form)) return;
        form.querySelector('[name="text"]').value = r.verse.text || "";
        form.querySelector('[name="ref"]').value = r.verse.ref || "";
        form.querySelector('[name="note"]').value = r.verse.note || "";
      };
      fill();
      form?.querySelector('[name="verse_date"]')?.addEventListener("change", fill);
    }
    else if (base === "admin" && arg === "devotion") {
      if (!session.isAdmin) { location.hash = "#/home"; return; }
      screen.innerHTML = S.adminDevotion();
    }
    else { location.hash = "#/home"; return; }

    screen.scrollTop = 0;
    if (TABS.includes(base)) {
      tabbar.classList.remove("hidden");
      tabbar.querySelectorAll(".tab").forEach((t) =>
        t.classList.toggle("active", t.dataset.route === base));
    }
    startCountdown();
    bindStatic();
  }

  function startQuizSilent() {
    let qs, live;
    if (C.USE_MOCK) {
      qs = [...(data.quiz.questions || [])].sort(() => Math.random() - 0.5);
      live = false;
    } else {
      qs = data.quiz.liveQuestions || [];
      live = true;
    }
    quizState = { questions: qs, idx: 0, score: 0, picked: null, answers: {}, live };
    quizSecs = ((data.quiz.quest && data.quiz.quest.minutes) || 5) * 60;
    if (!qs.length) {
      // Nothing to play (already attempted today, or fetch failed) — back to the lobby.
      // Clear the state: a stale empty quizState would make the play route
      // skip re-initializing and crash on questions[0].
      quizState = null;
      location.hash = "#/quiz";
      return false;
    }
    return true;
  }

  /* ---------------- global click delegation ---------------- */
  function bindStatic() {
    // tab bar
    tabbar.querySelectorAll(".tab").forEach((t) => {
      t.onclick = () => { location.hash = "#/" + t.dataset.route; };
    });
  }

  document.addEventListener("click", async (e) => {
    const nav = e.target.closest("[data-nav]");
    if (nav) { location.hash = "#/" + nav.dataset.nav; return; }

    // Registration step 1: pick a role, then go to the details form.
    const roleBtn = e.target.closest("[data-reg-role]");
    if (roleBtn) { regRole = roleBtn.dataset.regRole; location.hash = "#/register/form"; return; }

    // Department chips (multi-select).
    const chip = e.target.closest("[data-dept]");
    if (chip) { chip.classList.toggle("on"); return; }

    // Admin composer: reveal department chips only for that audience.
    const aud = e.target.closest('input[name="audience"]');
    if (aud) {
      const row = document.getElementById("notify-depts");
      if (row) row.style.display = aud.value === "departments" ? "" : "none";
      return;
    }

    const nn = e.target.closest("[data-notif]");
    if (nn) { location.hash = "#/notifications/" + nn.dataset.notif; return; }

    // Invite a Friend: open the phone's share menu with the constant
    // app download link, so it can go by SMS, WhatsApp, copy, or
    // whatever else the phone offers.
    const shareBtn = e.target.closest("[data-share-app]");
    if (shareBtn) {
      const url = C.APP_APK_URL;
      try {
        if (navigator.share) {
          await navigator.share({ title: "Movaldem App", text: "Download the Movaldem church app", url });
        } else { throw new Error("no-share"); }
      } catch (err) {
        if (err && err.name === "AbortError") return; // user closed the sheet
        try {
          await navigator.clipboard.writeText(url);
          toast("App link copied — share it anywhere");
        } catch { toast("Sharing is not available on this device"); }
      }
      return;
    }

    const t = e.target.closest("[data-toast]");
    if (t) { toast(t.dataset.toast); return; }

    const et = e.target.closest("[data-events-tab]");
    if (et) { location.hash = "#/events/" + et.dataset.eventsTab; return; }

    const qt = e.target.closest("[data-quiz-tab]");
    if (qt) { location.hash = "#/quiz/" + qt.dataset.quizTab; return; }

    const qg = e.target.closest("[data-quiz-tabgo]");
    if (qg) { location.hash = "#/quiz/" + qg.dataset.quizTabgo; return; }

    const gt = e.target.closest("[data-gallery-tab]");
    if (gt) { location.hash = "#/gallery/" + gt.dataset.galleryTab; return; }

    // Sermon Clips: tap a thumbnail to swap in the YouTube player in place.
    const clipEl = e.target.closest("[data-clip-play]");
    if (clipEl) {
      const vid = clipEl.dataset.clipPlay;
      clipEl.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(vid)}?rel=0&autoplay=1" title="Sermon clip"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
      clipEl.removeAttribute("data-clip-play");
      clipEl.style.cursor = "";
      return;
    }

    // Catalog composer: add / remove YouTube rows.
    if (e.target.closest("[data-yt-add]")) {
      const wrap = document.getElementById("catalog-videos");
      if (wrap) {
        const row = document.createElement("div");
        row.className = "yt-row";
        row.innerHTML = `<input type="url" name="yt_url" placeholder="https://www.youtube.com/watch?v=…" inputmode="url"/>
          <input type="text" name="yt_title" placeholder="Video title (optional)" maxlength="120"/>
          <button type="button" class="icon-btn" data-yt-remove aria-label="Remove video"><span class="material-symbols-outlined">close</span></button>`;
        wrap.appendChild(row);
      }
      return;
    }
    const ytRm = e.target.closest("[data-yt-remove]");
    if (ytRm) {
      const wrap = document.getElementById("catalog-videos");
      const rows = wrap ? wrap.querySelectorAll(".yt-row") : [];
      if (rows.length > 1) ytRm.closest(".yt-row").remove();
      else {
        const r = ytRm.closest(".yt-row");
        r.querySelector('[name="yt_url"]').value = "";
        r.querySelector('[name="yt_title"]').value = "";
      }
      return;
    }

    // Catalog composer (edit mode): drop an existing photo from the save.
    const rmPhoto = e.target.closest("[data-cat-photo-remove]");
    if (rmPhoto) { rmPhoto.closest(".cat-keep").remove(); return; }

    // Catalog composer (edit mode): delete the whole catalog.
    const delCat = e.target.closest("[data-catalog-delete]");
    if (delCat) {
      const form = document.getElementById("catalog-form");
      const id = form ? form.dataset.catalogId : "";
      if (!id) return;
      if (await confirmDialog("Delete catalog?", "This removes the catalog and its photos and videos. This cannot be undone.", "Delete")) {
        try {
          await Api.deleteCatalog(id);
          data = null;
          toast("Catalog deleted");
          location.hash = "#/catalogs";
        } catch (err) { toast(err.message || "Could not delete the catalog."); }
      }
      return;
    }

    // Catalog photo lightbox (tap a photo to view it larger).
    const cp = e.target.closest("[data-cat-photo]");
    if (cp) { openPhotoLightbox(cp.dataset.catPhoto); return; }

    const pickBtn = e.target.closest("[data-pick]");
    if (pickBtn) { pick(parseInt(pickBtn.dataset.pick, 10)); return; }

    const like = e.target.closest("[data-like]");
    if (like) {
      const s = like.querySelector("span:last-child");
      s.textContent = parseInt(s.textContent, 10) + 1;
      like.querySelector(".material-symbols-outlined").style.color = "var(--maroon)";
      return;
    }

    if (e.target.closest("#radio-play") || e.target.closest("#mp-toggle")) { toggleRadio(); return; }
    if (e.target.closest("#mp-close")) { stopRadio(); return; }
    if (e.target.closest("[data-retry-load]")) { data = null; render(); return; }
    const maintRetry = e.target.closest("[data-maintenance-retry]");
    if (maintRetry) {
      if (maintRetry.disabled) return;
      maintRetry.disabled = true;
      maintRetry.innerHTML = '<span class="btn-spin"></span> Checking...';
      const result = await checkAppStatus(true);
      if (appGate) { render(); return; }
      /* Cleared: drop any stale data and continue into the app. */
      data = null;
      render();
      if (result.modal) showStatusModal(result.modal);
      return;
    }
    if (e.target.closest("#logout-btn")) { Api.logout(); location.hash = "#/splash"; return; }
    const psw = e.target.closest("[data-push-toggle]");
    if (psw) {
      const sw = document.getElementById("push-switch");
      const on = sw.classList.toggle("on");
      toast(on ? "Instant alerts turned on" : "Instant alerts turned off");
      return;
    }
    const np = e.target.closest("[data-notify-pref]");
    if (np) {
      const key = np.dataset.notifyPref;
      const sw = np.querySelector(".switch");
      const on = sw ? sw.classList.toggle("on") : true;
      Api.setNotifyPref(key, on);
      toast((key === "verse" ? "Verse of the day alerts " : "Daily devotion alerts ") + (on ? "on" : "off"));
      return;
    }
    const qset = e.target.closest("[data-quiz-set]");
    if (qset) {
      const s = (data?.quiz?.sets || []).find((x) => String(x.id) === String(qset.dataset.quizSet));
      startPlay("set", qset.dataset.quizSet, s ? s.title : "Topic Quiz");
      return;
    }
    const qcat = e.target.closest("[data-quiz-cat]");
    if (qcat) {
      const c = (data?.quiz?.categories || []).find((x) => String(x.id) === String(qcat.dataset.quizCat));
      startPlay("category", qcat.dataset.quizCat, c ? c.name : "Category Practice");
      return;
    }
  });

  document.addEventListener("input", (e) => {
    if (e.target.id === "radio-vol") audio.volume = e.target.value / 100;
    // Catalog composer: show how many photos were picked.
    if (e.target.id === "catalog-photos") {
      const hint = document.getElementById("catalog-photos-hint");
      if (hint) {
        const n = e.target.files ? e.target.files.length : 0;
        hint.textContent = n ? n + (n === 1 ? " photo selected." : " photos selected.") : "No photos selected yet.";
      }
    }
  });

  /* Catalog photo lightbox overlay (created once, reused). */
  function openPhotoLightbox(url) {
    let wrap = document.getElementById("cat-lightbox");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "cat-lightbox";
      wrap.innerHTML = '<button aria-label="Close"><span class="material-symbols-outlined">close</span></button><img alt="Catalog photo"/>';
      wrap.addEventListener("click", () => wrap.classList.remove("on"));
      document.body.appendChild(wrap);
    }
    wrap.querySelector("img").src = url || "";
    wrap.classList.add("on");
  }

  // Frontend image rule: JPG, PNG, GIF and WebP only, compressed to
  // WebP and no larger than MAX_IMAGE_BYTES (400 KB) before anything
  // is sent to the server. A WebP or animated GIF that is already
  // within the limit is sent as picked, so animation is not destroyed
  // by re-encoding. Anything else is decoded, downscaled and
  // re-encoded as WebP, lowering quality and then size until it fits.
  // If it still does not fit, the upload is refused with a plain
  // message instead of sending a file the server would reject.
  const MAX_IMAGE_BYTES = (C && C.MAX_IMAGE_BYTES) || 400 * 1024;
  const IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
  function imageFileError(file) {
    const name = (file && file.name) || "photo";
    const ext = name.split(".").pop().toLowerCase();
    const okType = file && IMAGE_TYPES.includes(file.type);
    const okExt = ["jpg", "jpeg", "png", "gif", "webp"].includes(ext);
    if (!okType && !okExt) return "Only JPG, PNG, GIF or WebP photos are accepted.";
    return "";
  }
  function loadPickedImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("That photo could not be read. Pick another one.")); };
      img.src = url;
    });
  }
  function canvasToBlob(canvas, type, quality) {
    return new Promise((resolve) => {
      if (canvas.toBlob) canvas.toBlob((b) => resolve(b), type, quality);
      else resolve(null);
    });
  }
  async function compressToWebpFile(file) {
    const typeErr = imageFileError(file);
    if (typeErr) throw new Error(typeErr);
    if (!file || !file.size) throw new Error("No photo was picked.");
    // Already WebP within the limit, or a small animated GIF: keep it.
    if (file.size <= MAX_IMAGE_BYTES && (file.type === "image/webp" || file.type === "image/gif")) return file;
    const img = await loadPickedImage(file);
    const baseName = ((file.name || "photo").replace(/\.[^.]+$/, "") || "photo");
    let longest = Math.max(img.width || 0, img.height || 0) || 1600;
    let scale = Math.min(1, 1600 / longest);
    for (let attempt = 0; attempt < 14; attempt++) {
      const quality = Math.max(0.5, 0.85 - attempt * 0.05);
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round((img.width || 1600) * scale));
      c.height = Math.max(1, Math.round((img.height || 1600) * scale));
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      let blob = await canvasToBlob(c, "image/webp", quality);
      let ext = "webp";
      let type = "image/webp";
      if (!blob) {
        blob = await canvasToBlob(c, "image/jpeg", quality);
        ext = "jpg";
        type = "image/jpeg";
      }
      if (blob && blob.size <= MAX_IMAGE_BYTES) {
        return new File([blob], baseName + "." + ext, { type, lastModified: Date.now() });
      }
      // Shrink the picture itself every few attempts, then try again.
      if (attempt % 3 === 2) scale *= 0.8;
      if (longest * scale < 800 && quality <= 0.5) break;
    }
    throw new Error("That photo is still larger than 400 KB after compression. Pick a smaller photo.");
  }
  async function fileToDataUrl(file) {
    const compressed = await compressToWebpFile(file);
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("That photo could not be read. Pick another one."));
      reader.readAsDataURL(compressed);
    });
  }
  // Compressed WebP data URL plus the matching filename, so the
  // server stores the bytes under a .webp name, not the original
  // .jpg/.png name the photo was picked with.
  async function fileToWebpDataUrl(file) {
    const compressed = await compressToWebpFile(file);
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("That photo could not be read. Pick another one."));
      reader.readAsDataURL(compressed);
    });
    return { dataUrl, filename: compressed.name };
  }

  document.addEventListener("submit", async (e) => {
    const setBusy = (form, label) => {
      const btn = form.querySelector('[type="submit"]');
      if (btn && !btn.disabled) {
        btn.disabled = true;
        btn.dataset.label = btn.innerHTML;
        btn.innerHTML = '<span class="btn-spin"></span> ' + label;
      }
      return btn;
    };
    if (e.target.id === "login-form") {
      e.preventDefault();
      setBusy(e.target, "Signing in…");
      const f = new FormData(e.target);
      try {
        await Api.login(f.get("email").trim(), f.get("password"));
        Api.syncDevice().catch(() => {});
        location.hash = "#/home";
      } catch (err) { screen.innerHTML = S.login(err.message); }
    }
    if (e.target.id === "register-form") {
      e.preventDefault();
      setBusy(e.target, "Creating account…");
      const f = new FormData(e.target);
      const role = e.target.dataset.role || "member";
      const depts = [...e.target.querySelectorAll(".chip.on")].map((c) => c.dataset.dept);
      try {
        if (role === "worker" && !depts.length) throw new Error("Please select at least one department.");
        await Api.register(f.get("name").trim(), f.get("email").trim(), f.get("password"), (f.get("phone") || "").trim(), role, depts);
        regRole = null;
        Api.syncDevice().catch(() => {});
        toast("Welcome to the Movaldem family!");
        location.hash = "#/home";
      } catch (err) { screen.innerHTML = S.registerForm(role, err.message, depts); screen.scrollTop = 0; }
    }
    if (e.target.id === "notify-form") {
      e.preventDefault();
      setBusy(e.target, "Sending…");
      const f = new FormData(e.target);
      try {
        const audience = f.get("audience") || "all";
        const depts = [...e.target.querySelectorAll(".chip.on")].map((c) => c.dataset.dept);
        if (audience === "departments" && !depts.length) throw new Error("Pick at least one department.");
        const r = await Api.sendNotification({ title: (f.get("title") || "").trim(), message: (f.get("message") || "").trim(), audience, departments: depts });
        screen.innerHTML = S.notifyScreen("", r.sent === 1 ? "Sent to 1 device." : `Sent to ${r.sent} devices.`);
        screen.scrollTop = 0;
        toast("Notification sent");
      } catch (err) { screen.innerHTML = S.notifyScreen(err.message); screen.scrollTop = 0; }
    }
    if (e.target.id === "verse-form") {
      e.preventDefault();
      setBusy(e.target, "Saving…");
      const f = new FormData(e.target);
      const payload = {
        verse_date: (f.get("verse_date") || "").trim(),
        text: (f.get("text") || "").trim(),
        ref: (f.get("ref") || "").trim(),
        note: (f.get("note") || "").trim(),
      };
      try {
        const r = await Api.adminSaveVerse(payload);
        const msg = r && r.pushed
          ? `Verse saved for ${payload.verse_date} and sent to members.`
          : `Verse saved for ${payload.verse_date}.`;
        screen.innerHTML = S.adminVerse("", msg, payload);
        screen.scrollTop = 0;
        toast("Daily verse saved");
      } catch (err) { screen.innerHTML = S.adminVerse(err.message, "", payload); screen.scrollTop = 0; }
    }
    if (e.target.id === "devotion-form") {
      e.preventDefault();
      setBusy(e.target, "Publishing…");
      const f = new FormData(e.target);
      const fail = (msg, vals) => { screen.innerHTML = S.adminDevotion(msg); screen.scrollTop = 0; if (vals) toast(vals); };
      try {
        const title = (f.get("title") || "").trim();
        const body = (f.get("body") || "").trim();
        if (!title) throw new Error("Give the devotion a title.");
        if (!body) throw new Error("Write the devotion text first.");
        let image_base64 = "";
        let image_filename = "";
        const file = f.get("image");
        if (file && file.size) {
          const webp = await fileToWebpDataUrl(file);
          image_base64 = webp.dataUrl;
          image_filename = webp.filename;
        }
        const r = await Api.adminCreateDevotion({ title, body, image_base64, image_filename });
        data = null; // home must refetch so the new devotion card appears
        screen.innerHTML = S.adminDevotion("", `Published: "${(r && r.title) || title}". It is now on the app home screen and the website.`);
        screen.scrollTop = 0;
        toast("Devotion published");
      } catch (err) { fail(err.message); }
    }
    if (e.target.id === "catalog-form") {
      e.preventDefault();
      const form = e.target;
      const editId = form.dataset.catalogId || "";
      const btn = setBusy(form, editId ? "Saving…" : "Publishing…");
      const f = new FormData(form);
      /* On failure keep the form (and its typed values) on screen and
         just say what went wrong, instead of wiping it with a fresh form. */
      const fail = (msg) => {
        if (btn) { btn.disabled = false; btn.innerHTML = btn.dataset.label || (editId ? "Save Changes" : "Publish Catalog"); }
        toast(msg);
      };
      try {
        const title = (f.get("title") || "").trim();
        if (!title) throw new Error("Give your catalog a title.");
        // Collect YouTube links; each must resolve to a real video id.
        const videos = [];
        form.querySelectorAll(".yt-row").forEach((row) => {
          const url = (row.querySelector('[name="yt_url"]').value || "").trim();
          if (!url) return;
          const vid = Api.youtubeVideoId(url);
          if (!vid) throw new Error("That does not look like a YouTube link: " + url);
          videos.push({ url, title: (row.querySelector('[name="yt_title"]').value || "").trim() });
        });
        // Kept existing photos (edit mode) plus newly uploaded ones.
        const imageIds = [...form.querySelectorAll(".cat-keep")].map((el) => parseInt(el.dataset.photoId, 10)).filter((n) => n > 0);
        const files = [...(document.getElementById("catalog-photos").files || [])];
        for (let i = 0; i < files.length; i++) {
          if (btn) btn.innerHTML = '<span class="btn-spin"></span> Compressing photo ' + (i + 1) + " of " + files.length + "…";
          const compressed = await compressToWebpFile(files[i]);
          if (btn) btn.innerHTML = '<span class="btn-spin"></span> Uploading photo ' + (i + 1) + " of " + files.length + "…";
          const up = await Api.uploadMedia(compressed);
          if (up && up.id) imageIds.push(up.id);
        }
        if (btn) btn.innerHTML = '<span class="btn-spin"></span> ' + (editId ? "Saving…" : "Publishing…");
        const payload = { title, description: (f.get("description") || "").trim(), imageIds, videos };
        if (editId) {
          await Api.updateCatalog(editId, payload);
          data = null; // force a fresh catalogs list on return
          toast("Catalog updated");
          location.hash = "#/catalogs/" + editId;
        } else {
          const created = await Api.createCatalog(payload);
          data = null; // force a fresh catalogs list on return
          toast("Catalog published");
          location.hash = created && created.id ? "#/catalogs/" + created.id : "#/catalogs";
        }
      } catch (err) { fail(err.message || "Could not save the catalog."); }
    }
    if (e.target.id === "app-apk-form") {
      e.preventDefault();
      const form = e.target;
      const file = document.getElementById("app-apk-file").files[0];
      const btn = setBusy(form, "Uploading…");
      const restore = () => { if (btn) { btn.disabled = false; btn.innerHTML = btn.dataset.label || "Upload & Replace"; } };
      try {
        if (!file) throw new Error("Choose an APK file first.");
        if (!/\.apk$/i.test(file.name)) throw new Error("That is not an APK file.");
        const r = await Api.uploadAppApk(file);
        data = null;
        toast("App updated — the download link now serves the new version");
        location.hash = "#/admin/app";
      } catch (err) { restore(); toast(err.message || "Could not upload the app."); }
    }
  });

  /* ---------------- brand splash (clinic-style) ---------------- */
  /* Logo pops in via CSS; the church name types out here. Advances to
     welcome (or home when already logged in). Never traps the user:
     failsafe timer + skip if already shown this session. */
  function playSplash() {
    const go = () => { location.hash = Api.session() ? "#/home" : "#/welcome"; };
    if (splashShown) { go(); return; }
    splashShown = true;
    const name = C.CHURCH_FULL_NAME;
    splashTimers.push(setTimeout(go, 6000)); // failsafe
    splashTimers.push(setTimeout(() => {
      let i = 0;
      const tick = setInterval(() => {
        const el = document.getElementById("splash-typed");
        if (!el) { clearInterval(tick); return; }
        el.textContent = name.slice(0, ++i);
        if (i >= name.length) {
          clearInterval(tick);
          const cur = document.querySelector(".splash-cursor");
          if (cur) cur.style.display = "none";
          splashTimers.push(setTimeout(go, 650));
        }
      }, 45);
      splashTimers.push(tick);
    }, 750));
  }

  /* ---------------- confirm dialog ---------------- */
  function confirmDialog(title, message, okLabel) {
    return new Promise((resolve) => {
      const wrap = document.createElement("div");
      wrap.className = "confirm-wrap";
      wrap.innerHTML = `
        <div class="confirm-card">
          <b>${title}</b>
          <p>${message}</p>
          <div class="confirm-actions">
            <button class="btn btn-ghost" data-no>Cancel</button>
            <button class="btn btn-dark" data-yes>${okLabel || "Yes"}</button>
          </div>
        </div>`;
      const done = (val) => { wrap.remove(); resolve(val); };
      wrap.querySelector("[data-yes]").onclick = () => done(true);
      wrap.querySelector("[data-no]").onclick = () => done(false);
      wrap.addEventListener("click", (e) => { if (e.target === wrap) done(false); });
      document.body.appendChild(wrap);
    });
  }

  /* ---------------- pull to refresh ---------------- */
  /* Deliberate-pull only: a long drag (160px) from the very top of the
     page. Short scrolls and mid-page drags never refresh, so an
     ordinary little slide down does not reload the screen. */
  let ptrStartY = null, ptrMaxPull = 0;
  const PTR_THRESHOLD = 160;
  function ptrShow(show) {
    let el = document.getElementById("ptr-ind");
    if (!el) {
      el = document.createElement("div");
      el.id = "ptr-ind";
      el.innerHTML = '<span class="material-symbols-outlined">refresh</span>';
      document.body.appendChild(el);
    }
    el.classList.toggle("on", !!show);
  }
  document.addEventListener("touchstart", (e) => {
    ptrMaxPull = 0;
    ptrStartY = (screen.scrollTop <= 0 && Api.session()) ? e.touches[0].clientY : null;
  }, { passive: true });
  document.addEventListener("touchmove", (e) => {
    if (ptrStartY === null) return;
    /* Only count a downward drag that starts at the top; if the user
       scrolls back up mid-gesture the pull no longer counts. */
    if (screen.scrollTop > 0) { ptrStartY = null; ptrShow(false); return; }
    ptrMaxPull = Math.max(ptrMaxPull, e.touches[0].clientY - ptrStartY);
    ptrShow(ptrMaxPull > PTR_THRESHOLD);
  }, { passive: true });
  document.addEventListener("touchend", () => {
    const fire = ptrMaxPull > PTR_THRESHOLD;
    ptrShow(false);
    ptrStartY = null;
    ptrMaxPull = 0;
    if (fire) {
      data = null;
      toast("Refreshing…");
      render();
    }
  }, { passive: true });

  /* ---------------- hardware back button ---------------- */
  function initBackButton() {
    try {
      const AppPlugin = window.Capacitor?.Plugins?.App;
      if (!AppPlugin) return;
      AppPlugin.addListener("backButton", async () => {
        /* On a maintenance / forced-update gate there is nowhere to
           go back to: offer exit instead of bouncing to home. */
        if (appGate) {
          const yes = await confirmDialog("Exit app?", "Do you want to exit the app?", "Exit");
          if (yes) AppPlugin.exitApp();
          return;
        }
        const route = (location.hash || "#/splash").replace(/^#\//, "");
        const base = route.split("/")[0];
        // On home (or auth screens): ask before exiting. Anywhere else: go home first.
        if (base === "home" || base === "splash" || base === "welcome" || base === "login" || base === "register") {
          const yes = await confirmDialog("Exit app?", "Do you want to exit the app?", "Exit");
          if (yes) AppPlugin.exitApp();
        } else {
          location.hash = "#/home";
        }
      });
    } catch { /* not a native shell */ }
  }
  async function initPush() {
    try {
      if (window.Capacitor?.Plugins?.PushNotifications && C.PUSH_ENABLED) {
        const { PushNotifications } = window.Capacitor.Plugins;
        const perm = await PushNotifications.requestPermissions();
        if (perm.receive === "granted") {
          await PushNotifications.register();
          // Dedicated channel with the Movaldem voice alert sound.
          try {
            await PushNotifications.createChannel({
              id: "movaldem_alerts",
              name: "Movaldem Alerts",
              description: "Church announcements and instant alerts",
              sound: "movaldem_alert",
              importance: 5,
              vibration: true,
            });
          } catch {}
          PushNotifications.addListener("registration", (tok) => Api.registerDevice(tok.value));
          PushNotifications.addListener("pushNotificationReceived", async (n) => {
            toast(n.title);
            // Refresh the inbox live so the new announcement appears without reopening the app.
            try {
              const fresh = await Api.notifications();
              if (data && fresh && fresh.length) data.notifications = fresh;
            } catch {}
            const base = (location.hash || "#/splash").replace(/^#\//, "").split("/")[0];
            if (base === "notifications" || base === "home") render();
          });
        }
      }
    } catch { /* push unavailable in browser preview */ }
  }

  // Full-bleed screens (splash, login, register, loading, error) drop the
  // tab-bar bottom padding; CSS :has() covers modern WebViews, this observer
  // is the fallback for older ones.
  new MutationObserver(() => {
    screen.classList.toggle("screen-bare", !!screen.querySelector(":scope > .auth-wrap, :scope > .splash-wrap"));
  }).observe(screen, { childList: true });

  window.addEventListener("hashchange", render);
  runStartupStatusCheck();
  initPush();
  initBackButton();
  // If a session already exists at startup, make sure the cached FCM token
  // is registered (covers users who never log out and back in).
  try { if (Api.session()) Api.syncDevice().catch(() => {}); } catch {}
  // Preview helper: ?preview=1 seeds a demo session (screenshots, demos).
  if (location.search.includes("preview=1") && !Api.session()) {
    Api.saveSession({ name: "Sarah Member", email: "sarah@example.com", username: "sarah@example.com" });
  }
  render();
})();
