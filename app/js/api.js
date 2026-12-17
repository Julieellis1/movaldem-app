/* Movaldem Church App — data layer.
 * USE_MOCK=true: serves local demo data so every screen works standalone.
 * USE_MOCK=false: talks to the WordPress REST API — the SAME database as
 * the church website (wp_users, program/event CPTs, gallery, quiz tables). */
(function () {
  const CFG = window.MOVALDEM_CONFIG;
  const LS_SESSION = "movaldem.session";
  const LS_DEVICE = "movaldem.device";

  /* ---------------- Mock data (demo mode) ---------------- */
  const MOCK = {
    verse: {
      text: "\u201CI will build my church, and the gates of hell shall not prevail against it.\u201D",
      ref: "MATTHEW 16:18",
      note: "Morning Meditations",
    },
    devotion: {
      id: 9001, title: "Walking in the Light of His Word",
      body: "The entrance of thy words giveth light; it giveth understanding unto the simple.\n\nToday, carry one verse with you from morning to night. Let it answer your worries before they grow loud, and let it shape the words you speak to others.\n\nPrayer: Lord, open my eyes to the light in Your Word today. Amen.",
      excerpt: "The entrance of thy words giveth light. Carry one verse with you today and let it answer your worries before they grow loud.",
      image: "", date: "2026-10-20",
    },
    devotions: [
      { id: 9001, title: "Walking in the Light of His Word", body: "The entrance of thy words giveth light; it giveth understanding unto the simple.\n\nToday, carry one verse with you from morning to night.", excerpt: "The entrance of thy words giveth light. Carry one verse with you today.", image: "", date: "2026-10-20" },
      { id: 9000, title: "The Lord Is My Shepherd", body: "The Lord is my shepherd; I shall not want.\n\nRest is also faith. Today, refuse anxiety one hour at a time.", excerpt: "The Lord is my shepherd; I shall not want. Rest is also faith.", image: "", date: "2026-10-19" },
    ],
    programs: [
      { id: 1, title: "Sunday Service", day: "Sunday", time: "8:00 AM \u2013 12:00 PM", venue: "17, Sikiru Omolaja Street, Oke Abiye, Alagbado, Lagos State", tag: "Worship", desc: "Weekly Sunday worship service." },
      { id: 2, title: "Victory @ Last", day: "Tuesday", time: "10:00 AM \u2013 12:00 PM", venue: "17, Sikiru Omolaja Street, Oke Abiye, Alagbado, Lagos State", tag: "Victory", desc: "Weekly Tuesday program." },
      { id: 3, title: "Hour of Mercy", day: "Wednesday", time: "10:00 AM \u2013 11:00 AM", venue: "17, Sikiru Omolaja Street, Oke Abiye, Alagbado, Lagos State", tag: "Mercy", desc: "Weekly Wednesday program." },
      { id: 4, title: "Thursday Bible Study", day: "Thursday", time: "5:00 PM \u2013 6:00 PM", venue: "17, Sikiru Omolaja Street, Oke Abiye, Alagbado, Lagos State", tag: "Word", desc: "Weekly Thursday Bible study." },
      { id: 5, title: "New Month Declaration", day: "1st day of every month", time: "6:00 AM \u2013 7:00 AM", venue: "17, Sikiru Omolaja Street, Oke Abiye, Alagbado, Lagos State", tag: "Declaration", desc: "Monthly declaration service on the first day of every month." },
      { id: 6, title: "Youth Evangelism", day: "1st Friday of every month", time: "4:00 PM \u2013 6:00 PM", venue: "17, Sikiru Omolaja Street, Oke Abiye, Alagbado, Lagos State", tag: "Outreach", desc: "Monthly youth evangelism outreach." },
      { id: 7, title: "Praise Night", day: "Last Friday of every month", time: "12:00 AM \u2013 2:00 AM", venue: "17, Sikiru Omolaja Street, Oke Abiye, Alagbado, Lagos State", tag: "Praise", desc: "Monthly night of praise on the last Friday of every month." },
    ],
    events: [],
    quiz: {
      me: { name: "Member", rank: 4, xp: 1450, weeklyXp: 1450, streak: 7 },
      quest: {
        title: "Epistles of Paul & Gospel Wisdom",
        desc: "Test your comprehension of Romans, Corinthians, and timeless apostolic teachings.",
        questions: 10, minutes: 5, xpPerQ: 100,
      },
      categories: [
        { id: "ot", name: "Old Testament Legends", sub: "Moses, David & Kings", quizzes: 24, xpMax: 850 },
        { id: "parables", name: "Parables of Jesus", sub: "Stories of Grace & Mercy", quizzes: 18, xpMax: 900 },
        { id: "acts", name: "Acts & Early Church", sub: "Pentecost to Antioch", quizzes: 15, xpMax: 700 },
        { id: "prophecy", name: "Prophecies & Revelation", sub: "Visions of St. John", quizzes: 12, xpMax: 1200 },
      ],
      sets: [
        { id: 1, title: "The Book of Ruth", description: "Loyalty, loss and redemption in four chapters.", category: "OT", questions: 8, my_best: null, my_attempts: 0 },
        { id: 2, title: "Parables of Jesus", description: "Stories of grace and mercy from the Gospels.", category: "NT", questions: 12, my_best: 9, my_attempts: 2 },
      ],
      questions: [
        { q: "Who wrote the Epistle to the Romans?", opts: ["Peter", "Paul", "John", "James"], answer: 1, ref: "Romans 1:1" },
        { q: "In which city was Paul when he wrote 1 Corinthians?", opts: ["Ephesus", "Athens", "Rome", "Antioch"], answer: 0, ref: "1 Cor 16:8" },
        { q: "\u201CThe wages of sin is death\u201D appears in which chapter of Romans?", opts: ["Romans 3", "Romans 5", "Romans 6", "Romans 8"], answer: 2, ref: "Romans 6:23" },
        { q: "Which couple lied to the Holy Spirit in Acts 5?", opts: ["Aquila & Priscilla", "Ananias & Sapphira", "Felix & Drusilla", "Andronicus & Junia"], answer: 1, ref: "Acts 5:1-10" },
        { q: "How many chapters are in the Gospel of John?", opts: ["16", "21", "24", "28"], answer: 1, ref: "John" },
      ],
      leaderboard: [
        { name: "Abiodun D.", xp: 2840, streak: 12 },
        { name: "Grace O.", xp: 2310, streak: 9 },
        { name: "Emmanuel T.", xp: 1985, streak: 11 },
        { name: "Member", xp: 1450, streak: 7, me: true },
        { name: "Funke A.", xp: 1320, streak: 5 },
        { name: "David S.", xp: 1140, streak: 6 },
      ],
    },
    gallery: {
      albums: [
        { id: 1, title: "Easter Resurrection Celebration", meta: "April 2026 \u2022 Sanctuary Hall", photos: 24, featured: true, tag: "Worship" },
        { id: 2, title: "8th Anniversary Service", meta: "September 2026", photos: 48, tag: "Celebration" },
        { id: 3, title: "Youth Evangelism Outreach", meta: "Alagbado Streets", photos: 36, tag: "Outreach" },
        { id: 4, title: "Praise Night", meta: "Monthly Vigil", photos: 18, tag: "Worship" },
      ],
      photos: [
        { id: 1, album: "Easter Resurrection Celebration", title: "Living Praise", sub: "Choir & Orchestra", likes: 142, tag: "Worship" },
        { id: 2, album: "Easter Resurrection Celebration", title: "Grace Abounding", sub: "Pastor Abiodun", likes: 183, tag: "Sermon" },
        { id: 3, album: "Youth Evangelism Outreach", title: "Food Share", sub: "500 Families Served", likes: 98, tag: "Outreach" },
        { id: 4, album: "Praise Night", title: "Camp Ignite", sub: "Praise Retreat", likes: 167, tag: "Worship" },
        { id: 5, album: "8th Anniversary Service", title: "Reborn in Faith", sub: "Thanksgiving Pool", likes: 215, tag: "Baptism" },
        { id: 6, album: "Praise Night", title: "Silent Night", sub: "Candlelight Vigil", likes: 312, tag: "Vigil" },
      ],
    },
    notifications: [
      { id: 1, title: "Midweek Bible Study tonight at 6:00 PM", time: "2h ago", unread: true },
      { id: 2, title: "New sermon clip: \u201CBefore You Rise\u201D", time: "1d ago", unread: true },
      { id: 3, title: "Praise Night this Friday \u2014 invite a friend", time: "3d ago", unread: false },
    ],
    catalogs: {
      list: [
        { id: 1, title: "Youth Evangelism Outreach", description: "Taking the gospel to the streets of Alagbado with love and power.", cover: "", photo_count: 3, video_count: 1, date: "2026-10-10T10:00:00", author: "Media Team" },
        { id: 2, title: "Praise Night Highlights", description: "A night of undiluted praise, worship and thanksgiving.", cover: "", photo_count: 5, video_count: 2, date: "2026-09-26T23:00:00", author: "Media Team" },
      ],
      detail: {
        id: 1, title: "Youth Evangelism Outreach",
        description: "Taking the gospel to the streets of Alagbado with love and power.",
        content: "<p>Our youths took the gospel to the streets of Alagbado — food shared, prayers answered, lives changed.</p>",
        cover: "", photo_count: 3, video_count: 1, date: "2026-10-10T10:00:00", author: "Media Team",
        photos: [
          { id: 1, url: "", thumb: "", caption: "Street preaching" },
          { id: 2, url: "", thumb: "", caption: "Food share" },
          { id: 3, url: "", thumb: "", caption: "Prayer line" },
        ],
        videos: [
          { url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", title: "Outreach highlights", video_id: "dQw4w9WgXcQ" },
        ],
      },
    },
  };

  /* ---------------- WordPress REST client (live mode) ---------------- */
  async function wp(path, opts = {}) {
    const { timeoutMs, ...fetchOpts } = opts;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs || 30000);
    try {
      const res = await fetch(CFG.WP_JSON + path, {
        signal: ctrl.signal,
        ...fetchOpts,
        headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
      });
      if (!res.ok) {
        let msg = "Request failed: " + res.status;
        try {
          const body = await res.json();
          if (body && body.message) msg = body.message;
        } catch {}
        const err = new Error(msg);
        err.status = res.status;
        throw err;
      }
      return res.json();
    } catch (err) {
      if (err && err.name === "AbortError") throw new Error("Request timed out. Check your connection and try again.");
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }
  function authHeaders() {
    const s = Api.session();
    if (s && s.token) {
      return { Authorization: "Bearer " + s.token };
    }
    return {};
  }
  /* Multipart POST (photo upload): no JSON Content-Type is set here — the
     browser must set the multipart boundary itself. */
  async function wpForm(path, formData) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 90000);
    try {
      const res = await fetch(CFG.WP_JSON + path, {
        method: "POST",
        signal: ctrl.signal,
        headers: authHeaders(),
        body: formData,
      });
      if (!res.ok) {
        let msg = "Upload failed: " + res.status;
        try {
          const body = await res.json();
          if (body && body.message) msg = body.message;
        } catch {}
        const err = new Error(msg);
        err.status = res.status;
        throw err;
      }
      return res.json();
    } catch (err) {
      if (err && err.name === "AbortError") throw new Error("Upload timed out. Check your connection and try again.");
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }
  /* Extract the 11-char YouTube id from watch?v=, youtu.be/, /shorts/,
     /live/ and /embed/ URLs. Returns "" for non-YouTube URLs. */
  function youtubeVideoId(url) {
    const m = String(url || "").trim().match(
      /(?:youtube\.com\/(?:watch\?[^#\s]*v=|shorts\/|live\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
    );
    return m ? m[1] : "";
  }
  function stripTags(html) {
    return String(html || "").replace(/<[^>]+>/g, "").trim();
  }
  // "2026-10-02T09:00:00" -> "2h ago"
  function timeAgo(iso) {
    const t = new Date(iso).getTime();
    if (!t) return "";
    const mins = Math.max(0, Math.round((Date.now() - t) / 60000));
    if (mins < 1) return "just now";
    if (mins < 60) return mins + "m ago";
    const hrs = Math.round(mins / 60);
    if (hrs < 24) return hrs + "h ago";
    const days = Math.round(hrs / 24);
    return days + "d ago";
  }
  // "2026-10-02 18:00:00" -> { date: "2026-10-02", time: "6:00 PM" }
  function splitDateTime(dt) {
    const m = String(dt || "").match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})/);
    if (!m) return { date: "", time: "" };
    let h = parseInt(m[2], 10);
    const ap = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return { date: m[1], time: h + ":" + m[3] + " " + ap };
  }

  /* ---------------- Public API ---------------- */
  const Api = {
    get useMock() { return CFG.USE_MOCK; },

    /* Server-controlled app status: maintenance switch, update prompt
       and general popup (Settings > Movaldem App in WordPress). This
       endpoint always responds, even while maintenance blocks every
       other /movaldem/v1 route with a 503. Short timeout so a dead
       server never hangs the splash; callers fail open on error. */
    async appStatus() {
      if (CFG.USE_MOCK) return null;
      return wp("/movaldem/v1/app-status", { timeoutMs: 8000 });
    },

    /* --- session --- */
    session() {
      try { return JSON.parse(localStorage.getItem(LS_SESSION) || "null"); } catch { return null; }
    },
    saveSession(s) { localStorage.setItem(LS_SESSION, JSON.stringify(s)); },
    clearSession() { localStorage.removeItem(LS_SESSION); },

    async login(email, password) {
      if (CFG.USE_MOCK) {
        if (!email || !password) throw new Error("Enter your email and password.");
        const s = { name: email.split("@")[0].replace(/[._]/g, " "), email, username: email };
        this.saveSession(s); return s;
      }
      // Live: bearer-token session from movaldem-core.
      const r = await wp("/movaldem/v1/login", { method: "POST", body: JSON.stringify({ email, password }) });
      const s = { name: r.name, email: r.email, username: email, token: r.token, wpId: r.id, memberType: r.member_type || "member", departments: r.departments || [], isAdmin: !!r.is_admin };
      this.saveSession(s); return s;
    },
    async register(name, email, password, phone, memberType, departments) {
      if (!name || !email || !password) throw new Error("Please fill in all fields.");
      memberType = ["member", "worker", "visitor"].includes(memberType) ? memberType : "member";
      departments = Array.isArray(departments) ? departments : [];
      if (CFG.USE_MOCK) {
        const s = { name, email, username: email, memberType, departments, isAdmin: false };
        this.saveSession(s); return s;
      }
      // Live: creates the WP member account, returns a bearer token.
      const r = await wp("/movaldem/v1/register", { method: "POST", body: JSON.stringify({ name, email, password, phone, member_type: memberType, departments }) });
      const s = { name: r.name, email: r.email, username: email, token: r.token, wpId: r.id, memberType: r.member_type || "member", departments: r.departments || [], isAdmin: !!r.is_admin };
      this.saveSession(s); return s;
    },
    logout() { this.clearSession(); },

    /* --- content --- */
    async verse() {
      if (CFG.USE_MOCK) return MOCK.verse;
      return wp("/movaldem/v1/verse").catch(() => MOCK.verse);
    },
    async devotionToday() {
      if (CFG.USE_MOCK) return MOCK.devotion;
      return wp("/movaldem/v1/devotion/today").catch(() => null);
    },
    async devotions() {
      if (CFG.USE_MOCK) return MOCK.devotions;
      return wp("/movaldem/v1/devotions").catch(() => []);
    },
    /* --- notification preferences (verse / devotion alerts) --- */
    notifyPrefs() {
      let p = { verse: true, devotion: true };
      try {
        const raw = localStorage.getItem("movaldem.notifyPrefs");
        if (raw) p = { ...p, ...JSON.parse(raw) };
      } catch {}
      return p;
    },
    async setNotifyPref(key, on) {
      const p = this.notifyPrefs();
      p[key] = !!on;
      try { localStorage.setItem("movaldem.notifyPrefs", JSON.stringify(p)); } catch {}
      if (CFG.USE_MOCK || !this.session()) return { ok: true, local: true };
      const body = key === "verse" ? { notify_verse: !!on } : { notify_devotion: !!on };
      return wp("/movaldem/v1/devices/preferences", { method: "POST", headers: authHeaders(), body: JSON.stringify(body) }).catch(() => ({ ok: false }));
    },
    async programs() {
      if (CFG.USE_MOCK) return MOCK.programs;
      const list = await wp("/wp/v2/program?per_page=20&_fields=id,title,excerpt,app_meta");
      return list.map((p) => ({ id: p.id, title: stripTags(p.title?.rendered || ""), desc: stripTags(p.excerpt?.rendered || ""), day: p.app_meta?.meeting_day || "", time: p.app_meta?.meeting_time || "", venue: p.app_meta?.venue || "", tag: "Program" }));
    },
    async events() {
      if (CFG.USE_MOCK) return MOCK.events;
      const list = await wp("/wp/v2/event?per_page=20&_fields=id,title,excerpt,app_meta");
      return list.map((e) => {
        const { date, time } = splitDateTime(e.app_meta?.start_datetime || "");
        return { id: e.id, title: stripTags(e.title?.rendered || ""), desc: stripTags(e.excerpt?.rendered || ""), date, time, venue: e.app_meta?.venue || "", tag: "Event", seats: null };
      });
    },
    async gallery() {
      if (CFG.USE_MOCK) return MOCK.gallery;
      const albums = await wp("/wp/v2/gallery_album?per_page=20&_fields=id,title,app_meta,photos,photo_count").catch(() => []);
      const list = albums.map((a) => ({
        id: a.id, title: stripTags(a.title?.rendered || ""),
        meta: a.app_meta?.event_date || "", photos: a.photo_count || 0,
        cover: (a.photos && a.photos[0] && a.photos[0].thumb) || "", tag: "Album",
      }));
      const photos = [];
      albums.forEach((a) => (a.photos || []).forEach((ph) => photos.push({
        id: ph.id, album: stripTags(a.title?.rendered || ""), title: ph.caption || stripTags(a.title?.rendered || ""),
        sub: "", thumb: ph.thumb, url: ph.url, tag: "Album",
      })));
      return { albums: list, photos };
    },

    /* --- quiz --- */
    async quizHome() {
      if (CFG.USE_MOCK) return MOCK.quiz;
      const headers = authHeaders();
      const [today, board, cats, sets] = await Promise.all([
        wp("/movaldem/v1/quiz/today", { headers }).catch(() => null),
        wp("/movaldem/v1/quiz/leaderboard").catch(() => null),
        wp("/movaldem/v1/quiz/categories").catch(() => []),
        wp("/movaldem/v1/quiz/sets", { headers }).catch(() => []),
      ]);
      const session = this.session();
      const meName = session?.name || "Member";
      const meId = session?.wpId || 0;
      const entries = (board?.entries || []).map((e) => ({ name: e.name, xp: e.points, streak: e.streak || 0, me: meId && e.user_id === meId }));
      return {
        me: {
          name: meName,
          rank: board?.my_rank || null,
          xp: entries.length ? entries[0].xp : 0,
          weeklyXp: entries.length ? entries[0].xp : 0,
          streak: 0,
        },
        quest: today && !today.attempted ? {
          title: "Today's Holy Scripture Quest",
          desc: "Ten questions from the Word — graded the moment you finish.",
          questions: today.total || 10,
          minutes: 5,
          xpPerQ: 10,
        } : null,
        attempted: !!(today && today.attempted),
        liveQuestions: today && !today.attempted ? today.questions : [],
        sets: sets || [],
        categories: (cats || []).map((c) => ({ id: c.id, name: c.name, sub: c.name, quizzes: c.questions, xpMax: c.questions * 10 })),
        leaderboard: entries,
      };
    },
    async submitQuiz(answers) {
      if (CFG.USE_MOCK) {
        const score = Object.keys(answers || {}).length;
        return { score, correct_count: score, total: 10, streak_day: (MOCK.quiz.me.streak || 0) + 1, review: [] };
      }
      // Server-graded: answers = {question_id: selected_option_index}.
      return wp("/movaldem/v1/quiz/submit", { method: "POST", headers: authHeaders(), body: JSON.stringify({ answers }) });
    },
    /* --- standalone topic quizzes + category practice --- */
    async playQuestions(mode, ref) {
      if (CFG.USE_MOCK) return { total: MOCK.quiz.questions.length, questions: MOCK.quiz.questions };
      const body = mode === "set" ? { mode, set_id: ref } : { mode, category: ref };
      return wp("/movaldem/v1/quiz/play", { method: "POST", headers: authHeaders(), body: JSON.stringify(body) });
    },
    async submitPlay(mode, ref, answers) {
      const body = mode === "set" ? { mode, set_id: ref, answers } : { mode, category: ref, answers };
      return wp("/movaldem/v1/quiz/submit-play", { method: "POST", headers: authHeaders(), body: JSON.stringify(body) });
    },
    /* --- in-app admin: daily verse + devotions --- */
    async adminGetVerse(date) {
      if (CFG.USE_MOCK) return { verse: null };
      return wp("/movaldem/v1/admin/verse?date=" + encodeURIComponent(date), { headers: authHeaders() }).catch(() => ({ verse: null }));
    },
    async adminSaveVerse(v) {
      if (CFG.USE_MOCK) return { ok: true, pushed: false, verse: v };
      return wp("/movaldem/v1/admin/verse", { method: "POST", headers: authHeaders(), body: JSON.stringify(v) });
    },
    async adminCreateDevotion(d) {
      if (CFG.USE_MOCK) return { ok: true, id: 9999, title: d.title, date: "2026-10-21" };
      return wp("/movaldem/v1/admin/devotions", { method: "POST", headers: authHeaders(), body: JSON.stringify(d) });
    },

    /* --- push --- */
    seenNotifKey: "movaldem.notif_seen",
    seenNotifs() {
      try { return JSON.parse(localStorage.getItem(this.seenNotifKey) || "{}"); } catch { return {}; }
    },
    async notifications() {
      if (CFG.USE_MOCK) return MOCK.notifications;
      const list = await wp("/movaldem/v1/notifications", { headers: authHeaders() }).catch(() => []);
      const seen = this.seenNotifs();
      return list.map((n) => ({ id: n.id, title: n.title, time: timeAgo(n.date), unread: !seen[n.id] }));
    },
    async markNotifsSeen(ids) {
      try {
        const seen = this.seenNotifs();
        (ids || []).forEach((id) => { seen[id] = 1; });
        const keys = Object.keys(seen);
        if (keys.length > 300) keys.slice(0, keys.length - 300).forEach((k) => delete seen[k]);
        localStorage.setItem(this.seenNotifKey, JSON.stringify(seen));
      } catch {}
    },
    async registerDevice(token) {
      try { localStorage.setItem(LS_DEVICE, token); } catch {}
      if (CFG.USE_MOCK || !CFG.PUSH_ENABLED) return { ok: true, mock: true };
      const p = this.notifyPrefs();
      return wp("/movaldem/v1/devices", { method: "POST", headers: authHeaders(), body: JSON.stringify({ token, platform: "android", notify_verse: p.verse, notify_devotion: p.devotion }) }).catch(() => ({ ok: false }));
    },
    /* Full announcement content for the detail view (public WP endpoint). */
    async notificationDetail(id, list) {
      const fallback = (list || []).find((n) => String(n.id) === String(id));
      try {
        const p = await wp("/wp/v2/announcement/" + encodeURIComponent(id)).catch(() => null);
        if (p && p.content && p.content.rendered) {
          return { id, title: (p.title && p.title.rendered) || (fallback && fallback.title) || "Announcement", time: fallback ? fallback.time : "", html: p.content.rendered };
        }
      } catch {}
      return fallback ? { id, title: fallback.title, time: fallback.time, html: "<p>" + String(fallback.title).replace(/</g, "&lt;") + "</p>" } : null;
    },
    async syncDevice() {
      let token = null;
      try { token = localStorage.getItem(LS_DEVICE); } catch {}
      if (!token) return { ok: false, noToken: true };
      return this.registerDevice(token);
    },

    /* --- admin: targeted push notifications --- */
    async sendNotification({ title, message, audience, departments }) {
      if (CFG.USE_MOCK) return { ok: true, mock: true, sent: 0, failed: 0 };
      return wp("/movaldem/v1/notifications/send", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ title, message, audience, departments: departments || [] }),
      });
    },

    /* --- sermons (website Sermons page videos, for Sermon Clips) --- */
    async listSermons() {
      if (CFG.USE_MOCK) return [];
      return wp("/movaldem/v1/sermons").catch(() => []);
    },

    /* --- catalogs --- */
    youtubeVideoId,
    async listCatalogs() {
      if (CFG.USE_MOCK) return MOCK.catalogs.list;
      return wp("/movaldem/v1/catalogs?per_page=20").catch(() => []);
    },
    async getCatalog(id) {
      if (CFG.USE_MOCK) return MOCK.catalogs.detail;
      return wp("/movaldem/v1/catalogs/" + encodeURIComponent(id));
    },
    async uploadMedia(file) {
      if (CFG.USE_MOCK) return { id: Date.now(), url: "", thumb: "" };
      // Second line of defence for the frontend image rule: nothing
      // larger than 400 KB is sent, even if a caller forgets to
      // compress first. JPG, PNG, GIF and WebP only.
      const maxBytes = (CFG && CFG.MAX_IMAGE_BYTES) || 400 * 1024;
      const okTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
      if (file && !okTypes.includes(file.type)) throw new Error("Only JPG, PNG, GIF or WebP photos are accepted.");
      if (file && file.size > maxBytes) throw new Error("Photos must be 400 KB or smaller after compression.");
      const fd = new FormData();
      fd.append("file", file);
      return wpForm("/movaldem/v1/media", fd);
    },
    async createCatalog({ title, description, imageIds, videos }) {
      if (CFG.USE_MOCK) return { ok: true, mock: true, id: 1 };
      return wp("/movaldem/v1/catalogs", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ title, description, image_ids: imageIds || [], videos: videos || [] }),
      });
    },
    async updateCatalog(id, { title, description, imageIds, videos }) {
      if (CFG.USE_MOCK) return { ok: true, mock: true };
      return wp("/movaldem/v1/catalogs/" + encodeURIComponent(id), {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({ title, description, image_ids: imageIds || [], videos: videos || [] }),
      });
    },
    async deleteCatalog(id) {
      if (CFG.USE_MOCK) return { ok: true, mock: true };
      return wp("/movaldem/v1/catalogs/" + encodeURIComponent(id), {
        method: "DELETE",
        headers: authHeaders(),
      });
    },

    /* --- app download file (constant link, overwritten on upload) --- */
    async appApkInfo() {
      if (CFG.USE_MOCK) return { ok: true, url: CFG.APP_APK_URL, exists: false, size: 0, updated: "" };
      return wp("/movaldem/v1/app-apk").catch(() => ({ ok: true, url: CFG.APP_APK_URL, exists: false, size: 0, updated: "" }));
    },
    async uploadAppApk(file) {
      if (CFG.USE_MOCK) return { ok: true, mock: true };
      const fd = new FormData();
      fd.append("app_apk", file);
      return wpForm("/movaldem/v1/app-apk", fd);
    },
  };

  window.MovaldemApi = Api;
})();
