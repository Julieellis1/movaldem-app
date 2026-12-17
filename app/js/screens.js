/* Movaldem Church App — screens. Each returns an HTML string.
   Rendered by the router in app.js into #screen. */
(function () {
  const C = window.MOVALDEM_CONFIG;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function appbar(title, sub, opts = {}) {
    return `
    <div class="appbar">
      <div class="brand">
        <img src="assets/logo.png" alt="Movaldem logo" onerror="this.style.display='none'"/>
        <div><b>Movaldem</b><small>${esc(sub)}</small></div>
      </div>
      ${opts.bell === false ? "" : `
      <button class="icon-btn" data-nav="notifications" aria-label="Notifications">
        <span class="material-symbols-outlined">notifications</span>
        ${opts.unread ? '<span class="ping"></span>' : ""}
      </button>`}
      <button class="icon-btn" data-nav="profile" aria-label="Profile">
        <span class="material-symbols-outlined">person</span>
      </button>
    </div>`;
  }

  /* ---------------- Auth ---------------- */
  /* Brand splash (clinic-style): logo fades/pops in, then the church's
     full name types itself out. app.js advances when typing finishes. */
  function splash() {
    return `
    <div class="splash-wrap">
      <img class="splash-logo" src="assets/logo.png" alt="Movaldem logo"/>
      <p class="splash-name"><span id="splash-typed"></span><span class="splash-cursor">&#9612;</span></p>
    </div>`;
  }

  function welcome() {
    return `
    <div class="auth-wrap"><div class="auth-card">
      <img src="assets/logo.png" alt="Movaldem logo"/>
      <h1>Movaldem</h1>
      <p class="full">${esc(C.CHURCH_FULL_NAME)}</p>
      <p class="sub" style="color:rgba(242,241,236,.75);font-style:italic;font-family:var(--font-display);font-size:1.05rem;margin-bottom:1.8rem">
        &ldquo;Upon this rock I will build my church&hellip;&rdquo;<br/><span style="font-size:.75rem;font-family:var(--font-ui);font-style:normal">MATTHEW 16:18</span>
      </p>
      <button class="btn btn-gold" data-nav="register">Get Started</button>
      <div style="height:.7rem"></div>
      <button class="btn btn-ghost" data-nav="login" style="color:var(--gold);border-color:rgba(200,155,60,.5)">I Have an Account</button>
    </div></div>`;
  }

  function login(err = "") {
    return `
    <div class="auth-wrap"><div class="auth-card" style="text-align:left">
      <div style="text-align:center"><img src="assets/logo.png" alt="Movaldem logo"/>
      <h1>Welcome Back</h1>
      <p class="full">SIGN IN TO YOUR ACCOUNT</p></div>
      ${err ? `<div class="auth-err">${esc(err)}</div>` : ""}
      <form id="login-form">
        <div class="field"><label>Email</label><input name="email" type="email" placeholder="you@example.com" required/></div>
        <div class="field"><label>Password</label><input name="password" type="password" placeholder="••••••••" required/></div>
        <button class="btn btn-gold" type="submit">Sign In</button>
      </form>
      <p class="auth-alt" style="text-align:center">New to Movaldem? <a data-nav="register" style="cursor:pointer">Create an account</a></p>
    </div></div>`;
  }

  /* ---------------- Role-based registration ---------------- */
  const DEPARTMENTS = [
    { slug: "ministers", label: "Ministers" },
    { slug: "media", label: "Media" },
    { slug: "choir", label: "Choir" },
    { slug: "ushering", label: "Ushering" },
    { slug: "prayer", label: "Prayer" },
    { slug: "evangelism", label: "Evangelism" },
  ];
  const ROLE_LABELS = { member: "Member", worker: "Worker", visitor: "Visitor" };

  /* Step 1: who are you joining as? */
  function registerRole(err = "") {
    return `
    <div class="auth-wrap"><div class="auth-card" style="text-align:left">
      <div style="text-align:center"><img src="assets/logo.png" alt="Movaldem logo"/>
      <h1>Join the Family</h1>
      <p class="full">STEP 1 OF 2 — WHO ARE YOU?</p></div>
      ${err ? `<div class="auth-err">${esc(err)}</div>` : ""}
      <div class="role-cards">
        <button type="button" class="role-card" data-reg-role="member">
          <span class="material-symbols-outlined">person</span>
          <b>Member</b><small>I attend Movaldem</small>
        </button>
        <button type="button" class="role-card" data-reg-role="worker">
          <span class="material-symbols-outlined">volunteer_activism</span>
          <b>Worker</b><small>I serve in a department</small>
        </button>
        <button type="button" class="role-card" data-reg-role="visitor">
          <span class="material-symbols-outlined">waving_hand</span>
          <b>Visitor</b><small>I'm just visiting</small>
        </button>
      </div>
      <p class="auth-alt" style="text-align:center">Already a member? <a data-nav="login" style="cursor:pointer">Sign in</a></p>
    </div></div>`;
  }

  /* Step 2: departments (workers) + account details. */
  function registerForm(role, err = "", selectedDepts = []) {
    const isWorker = role === "worker";
    return `
    <div class="auth-wrap"><div class="auth-card" style="text-align:left">
      <div style="text-align:center"><img src="assets/logo.png" alt="Movaldem logo"/>
      <h1>Join the Family</h1>
      <p class="full">STEP 2 OF 2 — YOUR DETAILS</p></div>
      ${err ? `<div class="auth-err">${esc(err)}</div>` : ""}
      <div class="role-pill">Joining as <b>${esc(ROLE_LABELS[role] || "Member")}</b> <a data-nav="register" style="cursor:pointer">change</a></div>
      <form id="register-form" data-role="${esc(role)}">
        ${isWorker ? `
        <div class="field"><label>Your department(s) <span class="lbl-hint">tap all that apply</span></label>
          <div class="chip-row">
            ${DEPARTMENTS.map((d) => `<button type="button" class="chip${selectedDepts.includes(d.slug) ? " on" : ""}" data-dept="${d.slug}">${d.label}</button>`).join("")}
          </div>
        </div>` : ""}
        <div class="field"><label>Full Name</label><input name="name" type="text" placeholder="Your full name" required/></div>
        <div class="field"><label>Email</label><input name="email" type="email" placeholder="you@example.com" required/></div>
        <div class="field"><label>Phone</label><input name="phone" type="tel" placeholder="+234 ..." /></div>
        <div class="field"><label>Password</label><input name="password" type="password" placeholder="Choose a password" required/></div>
        <button class="btn btn-gold" type="submit">Create Account</button>
      </form>
      <p class="auth-alt" style="text-align:center">Already a member? <a data-nav="login" style="cursor:pointer">Sign in</a></p>
    </div></div>`;
  }

  /* ---------------- Admin: targeted push composer ---------------- */
  function notifyScreen(err = "", done = "") {
    return `
    <div class="page-head">
      <button class="icon-btn" data-nav="profile" aria-label="Back"><span class="material-symbols-outlined">arrow_back</span></button>
      <div><h1>Send Notification</h1><p class="sub">Instant push to members</p></div>
    </div>
    <div class="section"><div class="card">
      ${err ? `<div class="auth-err">${esc(err)}</div>` : ""}
      ${done ? `<div class="auth-ok">${esc(done)}</div>` : ""}
      <form id="notify-form">
        <div class="field"><label>Title</label><input name="title" type="text" placeholder="e.g. Choir rehearsal moved" required maxlength="120"/></div>
        <div class="field"><label>Message</label><textarea name="message" rows="3" placeholder="Write your message…" required maxlength="400"></textarea></div>
        <div class="field"><label>Send to</label>
          <div class="aud-row">
            <label class="aud"><input type="radio" name="audience" value="all" checked/> Everyone</label>
            <label class="aud"><input type="radio" name="audience" value="workers"/> All workers</label>
            <label class="aud"><input type="radio" name="audience" value="departments"/> Departments</label>
          </div>
          <div class="chip-row" id="notify-depts" style="display:none;margin-top:.6rem">
            ${DEPARTMENTS.map((d) => `<button type="button" class="chip" data-dept="${d.slug}">${d.label}</button>`).join("")}
          </div>
        </div>
        <button class="btn btn-gold" type="submit"><span class="material-symbols-outlined">send</span> Send Now</button>
      </form>
    </div></div>`;
  }

  /* ---------------- Admin: daily verse + devotion ---------------- */
  function todayStr() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function adminVerse(err = "", done = "", v = null) {
    return `
    <div class="page-head">
      <button class="icon-btn" data-nav="profile" aria-label="Back"><span class="material-symbols-outlined">arrow_back</span></button>
      <div><h1>Daily Verse</h1><p class="sub">Set the verse members see and receive</p></div>
    </div>
    <div class="section"><div class="card">
      ${err ? `<div class="auth-err">${esc(err)}</div>` : ""}
      ${done ? `<div class="auth-ok">${esc(done)}</div>` : ""}
      <form id="verse-form">
        <div class="field"><label>Date</label><input name="verse_date" type="date" value="${esc((v && v.verse_date) || todayStr())}" required/></div>
        <div class="field"><label>Verse text</label><textarea name="text" rows="3" placeholder="e.g. I can do all things through Christ which strengtheneth me." required maxlength="600">${esc((v && v.text) || "")}</textarea></div>
        <div class="field"><label>Reference</label><input name="ref" type="text" placeholder="e.g. Philippians 4:13" required maxlength="120" value="${esc((v && v.ref) || "")}"/></div>
        <div class="field"><label>Note (optional)</label><input name="note" type="text" placeholder="e.g. Morning Meditations" maxlength="255" value="${esc((v && v.note) || "")}"/></div>
        <button class="btn btn-gold" type="submit"><span class="material-symbols-outlined">wb_sunny</span> Save Verse</button>
      </form>
      <p class="sub" style="margin-top:.8rem">Days you leave unset use the automatic verse rotation. Members with Verse of the Day alerts on receive the day's verse by push notification.</p>
    </div></div>`;
  }
  function adminDevotion(err = "", done = "") {
    return `
    <div class="page-head">
      <button class="icon-btn" data-nav="profile" aria-label="Back"><span class="material-symbols-outlined">arrow_back</span></button>
      <div><h1>New Devotion</h1><p class="sub">Published to the app and website at once</p></div>
    </div>
    <div class="section"><div class="card">
      ${err ? `<div class="auth-err">${esc(err)}</div>` : ""}
      ${done ? `<div class="auth-ok">${esc(done)}</div>` : ""}
      <form id="devotion-form">
        <div class="field"><label>Title</label><input name="title" type="text" placeholder="e.g. Walking in the Light of His Word" required maxlength="190"/></div>
        <div class="field"><label>Devotion text</label><textarea name="body" rows="9" placeholder="Write the devotion here. Leave a blank line between paragraphs." required></textarea></div>
        <div class="field"><label>Photo (optional)</label><input name="image" type="file" accept="image/jpeg,image/png,image/gif,image/webp,.jpg,.jpeg,.png,.gif,.webp"/><small class="sub">JPG, PNG, GIF or WebP. Photos are compressed to WebP, max 400 KB, before upload.</small></div>
        <button class="btn btn-gold" type="submit"><span class="material-symbols-outlined">auto_stories</span> Publish Devotion</button>
      </form>
      <p class="sub" style="margin-top:.8rem">Publishing sends a push notification to members with Daily Devotion alerts on.</p>
    </div></div>`;
  }

  /* ---------------- Home ---------------- */
  function home(data, session) {
    const first = esc((session?.name || "Friend").split(" ")[0]);
    const d = new Date();
    const dateStr = d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const target = Date.now() + (3 * 86400 + 14 * 3600 + 28 * 60 + 41) * 1000;
    const n = data.notifications.find((x) => x.unread);
    return `
    ${appbar("Movaldem", "Home & Radio", { unread: data.notifications.some((x) => x.unread) })}
    ${n ? `<div class="notif"><span class="material-symbols-outlined">campaign</span><div><b>Reminder:</b> ${esc(n.title)}<small>${esc(n.time)}</small></div></div>` : ""}
    <p class="eyebrow" style="margin-top:.6rem">Welcome</p>
    <h1 class="h-display">Welcome back, ${first}</h1>
    <p class="sub">May the quiet peace of Christ dwell within your heart today. &mdash; <span style="float:right">${esc(dateStr)}</span></p>

    <div class="section"><div class="card verse-card">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <span class="eyebrow">&#9733; Verse of the Day</span>
        <span style="display:flex;gap:.4rem;color:var(--gold-deep)">
          <span class="material-symbols-outlined" style="font-size:18px">bookmark</span>
          <span class="material-symbols-outlined" style="font-size:18px">share</span>
        </span>
      </div>
      <blockquote>${esc(data.verse.text)}</blockquote>
      <div class="ref">${esc(data.verse.ref)} (KJV)</div>
      <div class="note">${esc(data.verse.note)}</div>
    </div></div>
    ${data.devotion ? `
    <div class="section"><div class="card" data-nav="devotion/${data.devotion.id}" style="cursor:pointer;padding:0;overflow:hidden">
      ${data.devotion.image ? `<img src="${esc(data.devotion.image)}" alt="" style="width:100%;height:150px;object-fit:cover;display:block"/>` : ""}
      <div style="padding:1rem">
        <span class="eyebrow">&#10022; Daily Devotion</span>
        <h3 class="h-head" style="margin:.35rem 0 .3rem">${esc(data.devotion.title)}</h3>
        <p class="sub" style="margin:0">${esc(data.devotion.excerpt || "")}</p>
        <div style="margin-top:.55rem"><span class="link-gold">Read today's devotion &rsaquo;</span></div>
      </div>
    </div></div>` : ""}

    <div class="section">
      <div class="card dark radio-card">
        <div class="radio-top">
          <div>
            <span class="live-badge"><span class="dot"></span>LIVE</span>
            <span style="font-size:.68rem;color:rgba(242,241,236,.7);margin-left:.4rem">192kbps HD Audio</span>
          </div>
          <div style="margin-left:auto;font-size:.68rem;color:var(--gold)">&#128266; Movaldem Radio</div>
        </div>
        <div style="padding:0 1rem">
          <div class="radio-meta">
            <div class="station">MOVALDEM RADIO</div>
            <div class="show" id="radio-show">Morning Glory</div>
            <div class="host">Host: Movaldem Media &bull; Live Hymns &amp; Word</div>
          </div>
        </div>
        <div class="radio-ctrl">
          <div class="eq paused" id="radio-eq"><i></i><i></i><i></i><i></i></div>
          <button class="play-btn" id="radio-play" aria-label="Play radio">
            <span class="material-symbols-outlined" id="radio-play-icon">play_arrow</span>
          </button>
          <div class="vol"><span class="material-symbols-outlined">volume_up</span><input type="range" id="radio-vol" min="0" max="100" value="80"/></div>
        </div>
        <div style="padding:0 1rem 1rem;font-size:.72rem;color:var(--gold)">
          <span class="eyebrow" style="color:var(--gold)">Coming up on Movaldem Radio</span>
          <span style="float:right;color:rgba(242,241,236,.7)">Full Lineup &rsaquo;</span>
          <div style="margin-top:.3rem;color:rgba(242,241,236,.85)"><b>11:00 AM</b> &nbsp;Grace Upon Grace &mdash; Devotional</div>
        </div>
      </div>
    </div>

    <div class="section">
      <div class="section-head"><h2 class="h-head">Church Gateways</h2><a class="link-gold" data-nav="events" style="cursor:pointer">Quick Connect</a></div>
      <div class="ql-grid">
        <a class="ql" data-nav="events" style="cursor:pointer"><div class="top"><span class="material-symbols-outlined">event</span><span class="material-symbols-outlined">arrow_outward</span></div><b>Programs</b><small>Weekly gatherings</small></a>
        <a class="ql" data-nav="events" style="cursor:pointer"><div class="top"><span class="material-symbols-outlined">celebration</span><span class="material-symbols-outlined">arrow_outward</span></div><b>Events</b><small>Special meetings</small></a>
        <a class="ql" data-nav="quiz" style="cursor:pointer"><div class="top"><span class="material-symbols-outlined">quiz</span><span class="material-symbols-outlined">arrow_outward</span></div><b>Bible Quiz</b><small>Daily challenge</small></a>
        <a class="ql" data-nav="devotion" style="cursor:pointer"><div class="top"><span class="material-symbols-outlined">auto_stories</span><span class="material-symbols-outlined">arrow_outward</span></div><b>Devotions</b><small>Daily bread</small></a>
        <a class="ql" data-nav="gallery" style="cursor:pointer"><div class="top"><span class="material-symbols-outlined">photo_library</span><span class="material-symbols-outlined">arrow_outward</span></div><b>Gallery</b><small>Moments &amp; clips</small></a>
        <a class="ql" data-nav="catalogs" style="cursor:pointer"><div class="top"><span class="material-symbols-outlined">collections_bookmark</span><span class="material-symbols-outlined">arrow_outward</span></div><b>Catalogs</b><small>Programs &amp; videos</small></a>
      </div>
    </div>

    <div class="section">
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span class="eyebrow">&#9679; Upcoming Service</span>
          <span class="ev-day"><b>FRI</b><span>Night</span></span>
        </div>
        <h3 class="h-head" style="margin:.4rem 0">Praise Night &bull; Monthly Vigil</h3>
        <p class="sub">In-person sanctuary gathering &amp; global radio broadcast.</p>
        <div class="countdown" data-countdown="${target}">
          <div class="cd"><b data-cd="d">03</b><span>Days</span></div>
          <div class="cd"><b data-cd="h">14</b><span>Hours</span></div>
          <div class="cd"><b data-cd="m">28</b><span>Mins</span></div>
          <div class="cd"><b data-cd="s">41</b><span>Secs</span></div>
        </div>
        <div class="btn-row">
          <button class="btn btn-gold" data-toast="Reminder set for Praise Night"><span class="material-symbols-outlined">calendar_month</span>Set Reminder</button>
          <button class="btn btn-ghost" data-nav="events">Order of Service</button>
        </div>
      </div>
    </div>

`;
  }

  /* ---------------- Programs & Events ---------------- */
  /* Compact cards: title, one line of time + venue, one small action.
     Descriptions are dropped so the list stays short and scannable. */
  function programCard(p) {
    const day = p.day.split(" ")[0].toUpperCase().slice(0, 3);
    return `
    <div class="card ev ev-compact"><div class="ev-date">
      <div class="ev-day"><b>${esc(day)}</b><span>${esc(p.day.split(" ").slice(1).join(" ") || "Weekly")}</span></div>
      <div class="ev-body">
        <span class="ev-tag">${esc(p.tag)}</span>
        <h3>${esc(p.title)}</h3>
        <div class="ev-meta ev-meta-line"><span class="material-symbols-outlined">schedule</span>${esc(p.time)}<span class="ev-dot">&bull;</span><span class="material-symbols-outlined">location_on</span><span class="ev-venue">${esc(p.venue)}</span></div>
        <button class="btn btn-dark btn-sm" data-toast="Added to your calendar: ${esc(p.title)}"><span class="material-symbols-outlined">calendar_month</span>Add to Calendar</button>
      </div>
    </div></div>`;
  }

  function eventCard(e, special = false) {
    return `
    <div class="card ev ev-compact ${special ? "ev-special" : ""}"><div class="ev-date">
      <div class="ev-day"><b>${esc(e.date.slice(8))}</b><span>${esc(new Date(e.date + "T00:00").toLocaleDateString("en-US", { month: "short" }))}</span></div>
      <div class="ev-body">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span class="ev-tag">${esc(e.tag)}</span>
          ${e.seats ? `<span style="font-size:.68rem;color:var(--gold);font-weight:700">${e.seats} seats left</span>` : ""}
        </div>
        <h3>${esc(e.title)}</h3>
        <div class="ev-meta ev-meta-line"><span class="material-symbols-outlined">schedule</span>${esc(e.time)}<span class="ev-dot">&bull;</span><span class="material-symbols-outlined">location_on</span><span class="ev-venue">${esc(e.venue)}</span></div>
        <button class="btn btn-sm ${special ? "btn-gold" : "btn-dark"}" data-toast="You are registered: ${esc(e.title)}">
          <span class="material-symbols-outlined">confirmation_number</span>${e.seats ? "Reserve Your Seat" : "View Details"}
        </button>
      </div>
    </div></div>`;
  }

  function events(data, tab = "programs") {
    const isProg = tab === "programs";
    return `
    ${appbar("Movaldem", "Programs & Events")}
    <div class="tabs">
      <button class="tab2 ${isProg ? "active" : ""}" data-events-tab="programs"><span class="material-symbols-outlined">event_repeat</span>Weekly Gatherings</button>
      <button class="tab2 ${!isProg ? "active" : ""}" data-events-tab="special"><span class="material-symbols-outlined">celebration</span>Special Events</button>
    </div>
    ${isProg ? `
      <p class="eyebrow">Weekly Rhythms</p>
      <h2 class="h-head" style="margin-bottom:.2rem">Church Programs</h2>
      <p class="sub" style="margin-bottom:.8rem">Where two or three gather in His name (Matt 18:20)</p>
      ${data.programs.map(programCard).join("")}
    ` : `
      <p class="eyebrow">Mark Your Calendar</p>
      <h2 class="h-head" style="margin-bottom:.8rem">Upcoming Special Events</h2>
      ${data.events.length ? data.events.map((e, i) => eventCard(e, i === 1)).join("") : `<div class="card" style="text-align:center;padding:1.4rem 1rem"><span class="material-symbols-outlined" style="font-size:32px;color:var(--gold-deep)">celebration</span><p class="sub" style="margin:.5rem 0 0">No special events are scheduled right now.<br/>Our weekly gatherings continue on the Weekly Gatherings tab.</p></div>`}
    `}`;
  }

  /* ---------------- Quiz ---------------- */
  function quiz(data, tab = "daily") {
    const me = data.quiz.me, q = data.quiz.quest;
    const isDaily = tab === "daily";
    const rankLabel = me.rank ? "#" + me.rank : "—";
    return `
    ${appbar("Movaldem", "Bible Quiz")}
    <div class="card dark" style="margin-top:.6rem"><div class="me-card">
      <div class="avatar">${esc(me.name[0] || "M")}</div>
      <div class="who"><b>${esc(me.name)} <span class="material-symbols-outlined">verified</span></b><small>Word Disciple &bull; Covenant Circle</small></div>
      <span class="live-badge" style="background:var(--gold);color:#fff">${rankLabel}</span>
    </div><div class="stat3">
      <div class="stat"><b>${rankLabel}</b><span>Global Rank</span></div>
      <div class="stat"><b>${(me.xp || 0).toLocaleString()}</b><span>Weekly XP</span></div>
      <div class="stat"><b>${me.streak || 0} Days</b><span>Holy Streak</span></div>
    </div></div>

    <div class="tabs">
      <button class="tab2 ${isDaily ? "active" : ""}" data-quiz-tab="daily"><span class="material-symbols-outlined">menu_book</span>Daily Challenge</button>
      <button class="tab2 ${!isDaily ? "active" : ""}" data-quiz-tab="board"><span class="material-symbols-outlined">leaderboard</span>Leaderboard</button>
    </div>

    ${isDaily ? `
    ${q ? `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.4rem">
        <span class="eyebrow">&#9679; Today's Holy Scripture Quest</span>
        <small class="sub">Expires in 6h</small>
      </div>
      <h2 class="h-display" style="font-size:1.5rem">${esc(q.title)}</h2>
      <p class="sub" style="margin:.4rem 0">${esc(q.desc)}</p>
      <div class="quest-facts">
        <div class="qf"><span class="material-symbols-outlined">help</span><b>${q.questions} Verses</b><span>Questions</span></div>
        <div class="qf"><span class="material-symbols-outlined">timer</span><b>${q.minutes} Mins</b><span>Timed</span></div>
        <div class="qf"><span class="material-symbols-outlined">add_circle</span><b>+${q.xpPerQ} XP</b><span>Per Answer</span></div>
      </div>
      <button class="btn btn-gold" data-nav="quiz/play"><span class="material-symbols-outlined">play_arrow</span>Start Quiz Now</button>
      <p style="text-align:center;font-size:.72rem;color:var(--gold-deep);font-weight:700;margin-top:.5rem">Up to +${(q.questions * q.xpPerQ).toLocaleString()} XP</p>
    </div>` : `
    <div class="card" style="text-align:center;padding:2rem 1.2rem">
      <span class="material-symbols-outlined" style="font-size:40px;color:var(--gold-deep)">check_circle</span>
      <h2 class="h-display" style="font-size:1.4rem;margin:.6rem 0 .3rem">Quest Complete</h2>
      <p class="sub">You've finished today's challenge. Come back tomorrow for a fresh set of ten.</p>
      <button class="btn btn-dark" data-quiz-tabgo="board" style="margin-top:.8rem"><span class="material-symbols-outlined">leaderboard</span>View Leaderboard</button>
    </div>`}
    <div class="section"><div class="card" style="display:flex;gap:.8rem;align-items:center">
      <div class="avatar" style="background:linear-gradient(135deg,var(--maroon),#8f485b)"><span class="material-symbols-outlined">local_fire_department</span></div>
      <div style="flex:1"><b style="font-size:.88rem">Streak Milestone: ${me.streak}/10 Days</b>
        <div class="q-progress" style="margin:.4rem 0"><i style="width:${me.streak * 10}%"></i></div>
        <small class="sub">${10 - me.streak} days away from unlocking the Sacred Scholar badge</small></div>
      <b style="color:var(--maroon);font-size:.8rem">+250 XP</b>
    </div></div>
    ${(data.quiz.sets && data.quiz.sets.length) ? `
    <div class="section">
      <div class="section-head"><h2 class="h-head">Topic Quizzes</h2><span class="link-gold">${data.quiz.sets.length} ready</span></div>
      ${data.quiz.sets.map((s) => `
      <div class="card" data-quiz-set="${s.id}" style="cursor:pointer;display:flex;gap:.85rem;align-items:center;padding:.9rem;margin-bottom:.7rem">
        <div style="width:48px;height:48px;border-radius:12px;background:var(--forest,#123524);display:flex;align-items:center;justify-content:center;flex:none"><span class="material-symbols-outlined" style="color:var(--gold)">auto_stories</span></div>
        <div style="flex:1;min-width:0">
          <b style="display:block">${esc(s.title)}</b>
          <small class="sub">${esc(s.description || s.category || "")}</small>
          <div style="margin-top:.2rem"><small style="color:var(--gold-deep);font-weight:700">${s.questions} Questions${s.my_best !== null && s.my_best !== undefined ? ` &bull; Your best: ${s.my_best}/${s.questions}` : ""}</small></div>
        </div>
        <span class="material-symbols-outlined" style="color:var(--gold-deep)">play_circle</span>
      </div>`).join("")}
    </div>` : ""}
    <div class="section">
      <div class="section-head"><h2 class="h-head">Scripture Categories</h2><span class="link-gold">${data.quiz.categories.length} tracks ready</span></div>
      <div class="cat-grid">
        ${data.quiz.categories.map((c) => `
        <a class="card cat" data-quiz-cat="${esc(c.id)}" style="cursor:pointer">
          <div class="cat-art"><span class="cnt">${c.quizzes} Questions</span><span class="material-symbols-outlined">menu_book</span></div>
          <div class="cat-body"><b>${esc(c.name)}</b><small>${esc(c.sub)}</small>
            <div class="cat-foot"><span>&#9733; ${c.xpMax} XP max</span><span class="material-symbols-outlined">arrow_forward</span></div>
          </div>
        </a>`).join("")}
      </div>
    </div>` : `
    <div class="section" style="margin-top:.4rem"><div class="card">
      <div class="section-head"><h2 class="h-head">Covenant Leaderboard</h2><span class="link-gold">This week</span></div>
      ${data.quiz.leaderboard.map((u, i) => `
      <div class="lb-row ${i === 0 ? "top1" : i === 1 ? "top2" : i === 2 ? "top3" : ""} ${u.me ? "me" : ""}">
        <div class="lb-rank">${i + 1}</div>
        <div class="who"><b>${esc(u.name)} ${u.me ? "(You)" : ""}</b><small>${u.streak}-day streak</small></div>
        <div class="xp">${u.xp.toLocaleString()} XP</div>
      </div>`).join("")}
    </div>
    <p class="sub" style="text-align:center;margin-top:.8rem">Answer daily quests to climb the ranks and earn the Sacred Scholar badge.</p>`}`;
  }

  function quizPlay(q, idx, total, picked, live, title) {
    const letters = ["A", "B", "C", "D"];
    const locked = picked !== null && picked !== undefined;
    return `
    <div class="appbar">
      <button class="icon-btn" data-nav="quiz" aria-label="Quit quiz"><span class="material-symbols-outlined">close</span></button>
      <div class="brand"><div><b>${esc(title || "Daily Challenge")}</b><small>Question ${idx + 1} of ${total}</small></div></div>
      <span class="q-timer"><span class="material-symbols-outlined">timer</span><span id="q-clock">5:00</span></span>
    </div>
    <div class="q-progress"><i style="width:${(idx / total) * 100}%"></i></div>
    <div class="card q-card">
      <span class="eyebrow">${live ? "Answer carefully — graded when you finish" : "Choose the right answer"}</span>
      <h2>${esc(q.q)}</h2>
      ${q.opts.map((o, i) => {
        let cls = "";
        if (locked) {
          if (!live && i === q.answer) cls = "correct";
          else if (i === picked) cls = live ? "selected" : "wrong";
        }
        return `<button class="opt ${cls}" data-pick="${i}" ${locked ? "disabled" : ""}>
          <span class="key">${letters[i]}</span><span>${esc(o)}</span></button>`;
      }).join("")}
      ${locked && !live ? `<p class="q-ref">&#10003; ${esc(q.ref)}</p>` : ""}
      ${locked && live ? `<p class="q-ref">Answer locked in.</p>` : ""}
    </div>
    <div style="height:.8rem"></div>
    ${locked
      ? `<button class="btn btn-gold" id="q-next">${idx + 1 < total ? "Next Question" : "See Results"}<span class="material-symbols-outlined">arrow_forward</span></button>`
      : `<p class="sub" style="text-align:center">${live ? "Graded server-side when you finish" : "+100 XP per correct answer"}</p>`}`;
  }

  function quizResult(r) {
    const score = r.correct_count ?? r.score ?? 0;
    const total = r.total || 10;
    const xp = r.score ?? 0;
    const streak = r.streak_day ?? 0;
    const pct = total ? Math.round((score / total) * 100) : 0;
    const letters = ["A", "B", "C", "D"];
    return `
    <div class="appbar">
      <div class="brand"><div><b>Quiz Complete</b><small>Daily Challenge</small></div></div>
    </div>
    ${r.error ? `<div class="card" style="margin-top:.6rem"><p class="sub" style="text-align:center">Could not reach the server to grade your answers. Your picks were saved on this device — try again when you're online.</p></div>` : ""}
    <div class="card verse-card" style="margin-top:.6rem">
      <div class="avatar" style="margin:0 auto .6rem;background:linear-gradient(135deg,var(--gold),var(--gold-deep));width:72px;height:72px">
        <span class="material-symbols-outlined" style="font-size:34px">emoji_events</span>
      </div>
      <p class="eyebrow">Your Score</p>
      <h1 class="h-display">${score}/${total} &mdash; ${pct}%</h1>
      <p class="sub">${pct >= 80 ? "Excellent! The Word dwells richly in you." : pct >= 50 ? "Well done! Keep pressing into the Word." : "Good effort — tomorrow's quest awaits."}</p>
      <div class="stat3" style="margin-top:1rem">
        <div class="stat" style="background:var(--card-low);border-color:var(--line-soft)"><b style="color:var(--gold-deep)">+${xp} XP</b><span style="color:var(--muted)">Earned</span></div>
        <div class="stat" style="background:var(--card-low);border-color:var(--line-soft)"><b style="color:var(--gold-deep)">${streak} Days</b><span style="color:var(--muted)">Streak</span></div>
      </div>
      <div style="height:1rem"></div>
      <div class="btn-row">
        <button class="btn btn-dark" data-quiz-tabgo="board"><span class="material-symbols-outlined">leaderboard</span>Leaderboard</button>
        <button class="btn btn-gold" data-nav="home">Done</button>
      </div>
    </div>
    ${(r.review && r.review.length) ? `
    <div class="section"><div class="section-head"><h2 class="h-head">Review Your Answers</h2></div>
      ${r.review.map((q, i) => `
      <div class="card" style="margin-bottom:.6rem">
        <p style="font-size:.85rem;font-weight:700;margin:0 0 .5rem">${i + 1}. ${esc(q.text)}</p>
        ${q.options.map((o, oi) => {
          const isPick = oi === q.picked, isCorr = oi === q.correct;
          const cls = isCorr ? "correct" : (isPick ? "wrong" : "");
          return `<div class="opt ${cls}" style="cursor:default;margin-bottom:.4rem">
            <span class="key">${letters[oi] || ""}</span><span>${esc(o)}</span>
            ${isCorr ? `<span class="material-symbols-outlined" style="margin-left:auto;color:#2e7d4f">check_circle</span>` : ""}
          </div>`;
        }).join("")}
        ${q.ref ? `<p class="q-ref">${esc(q.ref)}</p>` : ""}
        ${q.note ? `<p class="sub" style="font-size:.78rem">${esc(q.note)}</p>` : ""}
      </div>`).join("")}
    </div>` : ""}`;
  }

  /* ---------------- Gallery ---------------- */
  /* One sermon clip: a YouTube video pulled automatically from a media
     catalog. Title falls back to the catalog title when the video itself
     has no usable title (the API sometimes stores the raw URL there). */
  function clipCard(clip) {
    const d = clip.date ? new Date(clip.date) : null;
    const dateStr = d && !isNaN(d) ? d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "";
    const sub = [dateStr, clip.catalogTitle && clip.catalogTitle !== clip.title ? clip.catalogTitle : ""].filter(Boolean).join(" · ");
    return `
    <div class="card" style="margin-bottom:.8rem;padding:.7rem">
      <div class="vid-wrap" data-clip-play="${esc(clip.video_id)}" role="button" aria-label="Play ${esc(clip.title)}" style="cursor:pointer">
        <img src="https://i.ytimg.com/vi/${esc(clip.video_id)}/hqdefault.jpg" alt="" loading="lazy"/>
        <span class="clip-play"><span class="material-symbols-outlined">play_circle</span></span>
      </div>
      <b style="font-size:.92rem;display:block;margin-top:.55rem">${esc(clip.title)}</b>
      ${sub ? `<p class="sub" style="margin:.15rem 0 .3rem">${esc(sub)}</p>` : ""}
      <a class="link-gold" href="${esc(clip.url)}" target="_blank" rel="noopener" style="font-size:.78rem;cursor:pointer">
        <span class="material-symbols-outlined" style="font-size:14px;vertical-align:-2px">open_in_new</span> Watch on YouTube</a>
    </div>`;
  }

  function gallery(data, tab = "photos", clips = null) {
    const isPhotos = tab === "photos";
    const gal = (data && data.gallery) || {};
    const albums = Array.isArray(gal.albums) ? gal.albums : [];
    const photos = Array.isArray(gal.photos) ? gal.photos : [];
    const feat = albums[0];
    return `
    ${appbar("Movaldem", "Gallery")}
    <div style="margin:.6rem 0 .2rem">
      <p class="eyebrow">Movaldem Fellowship</p><h1 class="h-display">Memories &amp; Moments</h1>
    </div>
    <div class="tabs">
      <button class="tab2 ${isPhotos ? "active" : ""}" data-gallery-tab="photos"><span class="material-symbols-outlined">photo_library</span>Photos</button>
      <button class="tab2 ${!isPhotos ? "active" : ""}" data-gallery-tab="clips"><span class="material-symbols-outlined">movie</span>Sermon Clips</button>
    </div>
    ${isPhotos ? `
    ${feat ? `
    <div class="feat">
      <span class="pill">&#10022; Featured Album</span>
      <div style="position:absolute;top:.8rem;right:.8rem;background:rgba(14,42,32,.7);color:#fff;font-size:.66rem;font-weight:700;padding:.25rem .6rem;border-radius:999px">${feat.photos || 0} Photos</div>
      <div class="meta">${esc(feat.meta || "")}</div>
      <h3>${esc(feat.title || "Album")} Highlights</h3>
      <p>Capturing the dawn vigil, thanksgiving praise and joyful fellowship.</p>
    </div>` : `
    <div class="card" style="text-align:center;padding:2rem 1rem">
      <span class="material-symbols-outlined" style="font-size:40px;color:var(--gold-deep)">photo_library</span>
      <h3 class="h-head" style="margin:.5rem 0">No albums yet</h3>
      <p class="sub">Photos from services and events will appear here once the media team publishes them.</p>
    </div>`}
    <div class="chips">
      <button class="chip active">All Photos</button><button class="chip">Sunday Services</button>
      <button class="chip">Baptism &amp; Dedication</button><button class="chip">Outreach</button><button class="chip">Vigils</button>
    </div>
    <div class="g-grid">
      ${photos.map((p) => `
      <div class="card g-item">
        <div class="g-art"><span class="tag">${esc(p.tag)}</span><span class="material-symbols-outlined">more_vert</span>
          <div><b>${esc(p.title)}</b><small>${esc(p.sub)}</small></div>
        </div>
        <div class="g-foot">
          <button data-like aria-label="Like"><span class="material-symbols-outlined">favorite</span><span>${p.likes}</span></button>
          <span style="margin-left:auto"></span>
          ${p.url ? `<a href="${esc(p.url)}" download aria-label="Download" style="color:var(--muted);display:flex;align-items:center"><span class="material-symbols-outlined">download</span></a>` : ""}
        </div>
      </div>`).join("")}
    </div>
    ${photos.length ? "" : `<p class="sub" style="text-align:center;margin-top:1rem">No photos yet.</p>`}` : `
    ${clips && clips.length ? `
    <p class="sub" style="margin:.4rem 0 .8rem">Sermon videos from the website's Sermons page, newest first. Tap a video to play it here.</p>
    ${clips.map(clipCard).join("")}` : `
    <div class="card" style="text-align:center;padding:2rem 1rem">
      <span class="material-symbols-outlined" style="font-size:40px;color:var(--gold-deep)">movie</span>
      <h3 class="h-head" style="margin:.5rem 0">No sermon clips yet</h3>
      <p class="sub">Clips appear here automatically when a sermon with a YouTube video is published on the website.</p>
    </div>`}`}`;
  }

  /* ---------------- Catalogs ---------------- */
  /* Who may post: admins, plus workers in the media department. */
  function canPostCatalog(session) {
    if (!session) return false;
    if (session.isAdmin) return true;
    return session.memberType === "worker" && Array.isArray(session.departments) && session.departments.includes("media");
  }

  /* Cover priority: featured/cover photo, then the first uploaded image,
     then the first video's YouTube thumbnail, so video-only catalogs
     (the live ones today) show something instead of an empty tile. */
  function catalogCover(c) {
    if (c.cover) return c.cover;
    const photos = Array.isArray(c.photos) ? c.photos : [];
    if (photos.length && (photos[0].thumb || photos[0].url)) return photos[0].thumb || photos[0].url;
    if (c.video_thumb) return c.video_thumb;
    const videos = Array.isArray(c.videos) ? c.videos : [];
    const vid = videos.length && videos[0].video_id ? videos[0].video_id : (c.first_video_id || "");
    return vid ? "https://i.ytimg.com/vi/" + vid + "/hqdefault.jpg" : "";
  }

  function catalogCard(c) {
    const d = c.date ? new Date(c.date) : null;
    const dateStr = d && !isNaN(d) ? d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";
    const cover = catalogCover(c);
    return `
    <div class="card cat-card" data-nav="catalogs/${c.id}" style="cursor:pointer">
      ${cover ? `<div class="cat-cover"><img src="${esc(cover)}" alt="" loading="lazy"/></div>` : `
      <div class="cat-cover cat-cover-empty"><span class="material-symbols-outlined">photo_library</span></div>`}
      <div class="cat-body">
        <div class="cat-counts">
          <span><span class="material-symbols-outlined">photo</span>${c.photo_count || 0} photos</span>
          <span><span class="material-symbols-outlined">movie</span>${c.video_count || 0} videos</span>
          ${dateStr ? `<span style="margin-left:auto">${esc(dateStr)}</span>` : ""}
        </div>
        <h3>${esc(c.title)}</h3>
        ${c.description ? `<p class="sub" style="margin-bottom:0">${esc(c.description)}</p>` : ""}
      </div>
    </div>`;
  }

  function catalogs(list, session) {
    const items = Array.isArray(list) ? list : [];
    return `
    ${appbar("Movaldem", "Catalogs")}
    <div style="display:flex;justify-content:space-between;align-items:flex-end;margin:.6rem 0 .2rem">
      <div><p class="eyebrow">Media Team</p><h1 class="h-display">Program Catalogs</h1></div>
      ${canPostCatalog(session) ? `<button class="btn btn-gold" style="width:auto;min-height:40px;font-size:.78rem" data-nav="admin/catalog"><span class="material-symbols-outlined">add</span>New Catalog</button>` : ""}
    </div>
    <p class="sub" style="margin-bottom:.8rem">Photo galleries and video highlights from our programs.</p>
    ${items.length ? items.map(catalogCard).join("") : `
    <div class="card" style="text-align:center;padding:2rem 1.2rem">
      <span class="material-symbols-outlined" style="font-size:40px;color:var(--gold-deep)">photo_library</span>
      <h3 class="h-head" style="margin:.5rem 0">No catalogs yet</h3>
      <p class="sub">The media team is preparing the first catalogs — check back soon.</p>
    </div>`}`;
  }

  function catalogDetail(c, session) {
    const photos = Array.isArray(c.photos) ? c.photos : [];
    const videos = Array.isArray(c.videos) ? c.videos : [];
    return `
    <div class="appbar">
      <button class="icon-btn" data-nav="catalogs" aria-label="Back"><span class="material-symbols-outlined">arrow_back</span></button>
      <div class="brand"><div><b>Catalog</b><small>${esc(c.author || "Media Team")}</small></div></div>
      ${canPostCatalog(session) ? `<button class="btn btn-gold" style="width:auto;min-height:36px;font-size:.78rem;margin-left:auto" data-nav="admin/catalog/${c.id}"><span class="material-symbols-outlined">edit</span>Edit</button>` : ""}
    </div>
    <div class="section" style="margin-top:.4rem">
      <p class="eyebrow">Program Catalog</p>
      <h1 class="h-display">${esc(c.title)}</h1>
      <div class="notif-body" style="font-size:.9rem;line-height:1.55;color:var(--ink);margin:.5rem 0 1rem">${c.content || (c.description ? `<p>${esc(c.description)}</p>` : "")}</div>
      ${videos.length ? `
      <div class="section-head"><h2 class="h-head">Videos</h2><span class="link-gold">${videos.length} video${videos.length === 1 ? "" : "s"}</span></div>
      ${videos.map((v) => `
      <div class="card" style="margin-bottom:.8rem;padding:.7rem">
        <div class="vid-wrap">
          <iframe src="https://www.youtube-nocookie.com/embed/${esc(v.video_id)}?rel=0" title="${esc(v.title || c.title)}"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>
        </div>
        ${v.title ? `<b style="font-size:.88rem;display:block;margin-top:.5rem">${esc(v.title)}</b>` : ""}
        <a class="link-gold" href="${esc(v.url)}" target="_blank" rel="noopener" style="font-size:.78rem;cursor:pointer">
          <span class="material-symbols-outlined" style="font-size:14px;vertical-align:-2px">open_in_new</span> Watch on YouTube</a>
      </div>`).join("")}` : ""}
      ${photos.length ? `
      <div class="section-head"><h2 class="h-head">Photos</h2><span class="link-gold">${photos.length} photo${photos.length === 1 ? "" : "s"}</span></div>
      <div class="cat-photos">
        ${photos.map((p) => `
        <div class="cat-photo-wrap">
          <button class="cat-photo" data-cat-photo="${esc(p.url || p.thumb)}" aria-label="View photo${p.caption ? ": " + esc(p.caption) : ""}">
            <img src="${esc(p.thumb || p.url)}" alt="${esc(p.caption || c.title)}" loading="lazy"/>
          </button>
          ${p.url ? `<a class="cat-dl" href="${esc(p.url)}" download aria-label="Download photo"><span class="material-symbols-outlined">download</span></a>` : ""}
        </div>`).join("")}
      </div>` : `
      <p class="sub" style="text-align:center;margin-top:1rem">No photos in this catalog yet.</p>`}
    </div>`;
  }

  /* Composer: only rendered when canPostCatalog(session) is true.
     Pass an existing catalog to edit it: title/description/videos come
     prefilled, existing photos can be removed, new ones added. */
  function catalogComposer(err = "", existing = null) {
    const editing = !!existing;
    const photos = editing && Array.isArray(existing.photos) ? existing.photos : [];
    const videos = editing && Array.isArray(existing.videos) ? existing.videos : [];
    const ytRow = (url, title) => `
            <div class="yt-row">
              <input type="url" name="yt_url" placeholder="https://www.youtube.com/watch?v=…" inputmode="url" value="${esc(url || "")}"/>
              <input type="text" name="yt_title" placeholder="Video title (optional)" maxlength="120" value="${esc(title || "")}"/>
              <button type="button" class="icon-btn" data-yt-remove aria-label="Remove video"><span class="material-symbols-outlined">close</span></button>
            </div>`;
    return `
    <div class="page-head">
      <button class="icon-btn" data-nav="catalogs" aria-label="Back"><span class="material-symbols-outlined">arrow_back</span></button>
      <div><h1>${editing ? "Edit Catalog" : "New Catalog"}</h1><p class="sub">Photos &amp; YouTube videos</p></div>
    </div>
    <div class="section"><div class="card">
      ${err ? `<div class="auth-err">${esc(err)}</div>` : ""}
      <form id="catalog-form" ${editing ? `data-catalog-id="${esc(existing.id)}"` : ""}>
        <div class="field"><label>Title</label><input name="title" type="text" placeholder="e.g. Youth Evangelism Outreach" required maxlength="120" value="${esc(editing ? (existing.title || "") : "")}"/></div>
        <div class="field"><label>Description</label><textarea name="description" rows="3" placeholder="Say a little about this catalog…" maxlength="1000">${esc(editing ? (existing.description || "") : "")}</textarea></div>
        ${photos.length ? `
        <div class="field"><label>Current photos <span class="lbl-hint">tap &times; to remove one</span></label>
          <div class="cat-photos">
            ${photos.map((p) => `
            <div class="cat-photo-wrap cat-keep" data-photo-id="${esc(p.id)}">
              <img src="${esc(p.thumb || p.url)}" alt="${esc(p.caption || "")}" loading="lazy" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:var(--r-sm)"/>
              <button type="button" class="cat-rm" data-cat-photo-remove aria-label="Remove photo"><span class="material-symbols-outlined">close</span></button>
            </div>`).join("")}
          </div>
        </div>` : ""}
        <div class="field"><label>${editing ? "Add more photos" : "Photos"} <span class="lbl-hint">you can pick several</span></label>
          <input id="catalog-photos" type="file" accept="image/jpeg,image/png,image/gif,image/webp,.jpg,.jpeg,.png,.gif,.webp" multiple/>
          <small class="sub" id="catalog-photos-hint">No photos selected yet. JPG, PNG, GIF or WebP; each photo is compressed to WebP, max 400 KB, before upload.</small>
        </div>
        <div class="field"><label>YouTube videos <span class="lbl-hint">watch, shorts or live links</span></label>
          <div id="catalog-videos">
            ${videos.length ? videos.map((v) => ytRow(v.url, v.title)).join("") : ytRow("", "")}
          </div>
          <button type="button" class="btn btn-ghost" data-yt-add style="min-height:40px;font-size:.8rem"><span class="material-symbols-outlined">add</span>Add another video</button>
        </div>
        <button class="btn btn-gold" type="submit"><span class="material-symbols-outlined">publish</span>${editing ? "Save Changes" : "Publish Catalog"}</button>
        ${editing ? `<button type="button" class="btn btn-ghost" data-catalog-delete style="margin-top:.6rem;color:var(--maroon)"><span class="material-symbols-outlined">delete</span>Delete Catalog</button>` : ""}
      </form>
    </div></div>`;
  }

  /* ---------------- Notifications ---------------- */
  function notifications(list) {
    return `
    <div class="appbar">
      <button class="icon-btn" data-nav="home" aria-label="Back"><span class="material-symbols-outlined">arrow_back</span></button>
      <div class="brand"><div><b>Notifications</b><small>Instant alerts</small></div></div>
    </div>
    <div class="section" style="margin-top:.4rem">
      ${list.map((n) => `
      <div class="notif ${n.unread ? "" : "read"}" data-notif="${n.id}" role="button" tabindex="0">
        <span class="material-symbols-outlined">${n.unread ? "campaign" : "notifications"}</span>
        <div><b style="font-size:.84rem">${esc(n.title)}</b><small>${esc(n.time)}</small></div>
        <span class="material-symbols-outlined" style="margin-left:auto;font-size:18px;color:var(--faint)">chevron_right</span>
      </div>`).join("")}
    </div>
    <p class="sub" style="text-align:center;margin-top:.6rem">Turn on push alerts in Profile to never miss a service or announcement.</p>`;
  }

  /* ---------------- Notification detail ---------------- */
  function notifDetail(n) {
    return `
    <div class="appbar">
      <button class="icon-btn" data-nav="notifications" aria-label="Back"><span class="material-symbols-outlined">arrow_back</span></button>
      <div class="brand"><div><b>Announcement</b><small>${esc(n.time || "")}</small></div></div>
    </div>
    <div class="section" style="margin-top:.4rem">
      <div class="card" style="padding:1rem 1.1rem">
        <b style="font-size:1rem;display:block;margin-bottom:.5rem">${esc(n.title)}</b>
        <div class="notif-body" style="font-size:.9rem;line-height:1.55;color:var(--ink)">${n.html || ""}</div>
      </div>
    </div>`;
  }

  /* ---------------- Profile ---------------- */
  /* ---------------- Devotions ---------------- */
  function fmtDayLong(iso) {
    const d = iso ? new Date(iso + "T00:00") : null;
    return d && !isNaN(d) ? d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "";
  }
  function devotionDetail(dv) {
    const paras = String((dv && (dv.body || dv.excerpt)) || "").split(/\n+/).map((p) => p.trim()).filter(Boolean);
    return `
    <div class="appbar">
      <button class="icon-btn" data-nav="devotion" aria-label="Back"><span class="material-symbols-outlined">arrow_back</span></button>
      <div class="brand"><div><b>Daily Devotion</b><small>${esc(fmtDayLong(dv && dv.date))}</small></div></div>
    </div>
    ${dv && dv.image ? `<img src="${esc(dv.image)}" alt="" style="width:100%;max-height:260px;object-fit:cover;display:block"/>` : ""}
    <div class="section" style="margin-top:.6rem"><div class="card" style="padding:1.1rem 1.15rem">
      <span class="eyebrow">&#10022; Daily Devotion</span>
      <h2 class="h-head" style="margin:.4rem 0 .7rem">${esc((dv && dv.title) || "Daily Devotion")}</h2>
      ${paras.map((p) => `<p style="margin:0 0 .8rem;line-height:1.65">${esc(p)}</p>`).join("")}
    </div></div>
    <div class="section"><button class="btn btn-ghost" data-nav="devotion"><span class="material-symbols-outlined">auto_stories</span>Past Devotions</button></div>`;
  }
  function devotionsList(list) {
    const items = list || [];
    return `
    <div class="appbar">
      <button class="icon-btn" data-nav="home" aria-label="Back"><span class="material-symbols-outlined">arrow_back</span></button>
      <div class="brand"><div><b>Daily Devotions</b><small>Daily bread from Movaldem</small></div></div>
    </div>
    <div class="section" style="margin-top:.6rem">
      ${items.length ? items.map((dv) => `
      <div class="card" data-nav="devotion/${dv.id}" style="cursor:pointer;display:flex;gap:.85rem;padding:.8rem;margin-bottom:.7rem">
        ${dv.image ? `<img src="${esc(dv.image)}" alt="" style="width:64px;height:64px;object-fit:cover;border-radius:12px;flex:none"/>` : `<div style="width:64px;height:64px;border-radius:12px;background:var(--forest,#123524);display:flex;align-items:center;justify-content:center;flex:none"><span class="material-symbols-outlined" style="color:var(--gold)">auto_stories</span></div>`}
        <div style="min-width:0">
          <small style="color:var(--gold-deep);font-weight:600">${esc(fmtDayLong(dv.date))}</small>
          <b style="display:block;margin:.15rem 0 .2rem">${esc(dv.title)}</b>
          <p class="sub" style="margin:0">${esc(dv.excerpt || "")}</p>
        </div>
      </div>`).join("") : `
      <div class="card" style="text-align:center;padding:1.6rem 1rem">
        <span class="material-symbols-outlined" style="font-size:40px;color:var(--gold-deep)">auto_stories</span>
        <p class="sub" style="margin-top:.5rem">No devotions yet. Please check back soon.</p>
      </div>`}
    </div>`;
  }

  function profile(session, prefs) {
    const p = prefs || { verse: true, devotion: true };
    const name = esc(session?.name || "Member");
    return `
    ${appbar("Movaldem", "Profile", { bell: false })}
    <div class="card dark" style="margin-top:.6rem"><div class="me-card">
      <div class="avatar">${esc(name[0] || "M")}</div>
      <div class="who"><b>${name}</b><small>${esc(session?.email || "")}</small></div>
    </div></div>
    <div class="section"><div class="prof-menu card" style="padding:0;overflow:hidden">
      ${session?.isAdmin ? `<button class="pm-item" data-nav="admin/notify"><span class="material-symbols-outlined">campaign</span>Send Notification<span class="material-symbols-outlined go">chevron_right</span></button>` : ""}
      ${session?.isAdmin ? `<button class="pm-item" data-nav="admin/verse"><span class="material-symbols-outlined">wb_sunny</span>Set Daily Verse<span class="material-symbols-outlined go">chevron_right</span></button>` : ""}
      ${session?.isAdmin ? `<button class="pm-item" data-nav="admin/devotion"><span class="material-symbols-outlined">auto_stories</span>New Daily Devotion<span class="material-symbols-outlined go">chevron_right</span></button>` : ""}
      ${session?.isAdmin ? `<button class="pm-item" data-nav="admin/app"><span class="material-symbols-outlined">upload</span>Upload App Update<span class="material-symbols-outlined go">chevron_right</span></button>` : ""}
      ${canPostCatalog(session) ? `<button class="pm-item" data-nav="admin/catalog"><span class="material-symbols-outlined">collections_bookmark</span>Post Catalog<span class="material-symbols-outlined go">chevron_right</span></button>` : ""}
      <button class="pm-item" data-toast="Profile editing coming soon"><span class="material-symbols-outlined">edit</span>Edit Profile<span class="material-symbols-outlined go">chevron_right</span></button>
      <button class="pm-item" data-push-toggle><span class="material-symbols-outlined">notifications_active</span>Instant Alerts<span class="switch on" id="push-switch"></span></button>
      <button class="pm-item" data-notify-pref="verse"><span class="material-symbols-outlined">wb_sunny</span>Verse of the Day Alerts<span class="switch${p.verse ? " on" : ""}"></span></button>
      <button class="pm-item" data-notify-pref="devotion"><span class="material-symbols-outlined">auto_stories</span>Daily Devotion Alerts<span class="switch${p.devotion ? " on" : ""}"></span></button>
      <button class="pm-item" data-share-app><span class="material-symbols-outlined">share</span>Invite a Friend<span class="material-symbols-outlined go">chevron_right</span></button>
      <button class="pm-item" data-nav="contact"><span class="material-symbols-outlined">call</span>Contact the Church<span class="material-symbols-outlined go">chevron_right</span></button>
    </div></div>
    <div class="section">
      <button class="btn btn-ghost" id="logout-btn"><span class="material-symbols-outlined">logout</span>Sign Out</button>
      <p class="sub" style="text-align:center;margin-top:1rem">${esc(C.CHURCH_ADDRESS)}<br/>${esc(C.CHURCH_PHONE)}</p>
    </div>`;
  }

  /* ---------------- Upload App Update (admin only) ---------------- */
  /* The APK always lands on the same file, so the download link never
     changes: a new upload simply replaces the old one. */
  function appUpload(info) {
    const current = (info && info.url) || C.APP_APK_URL;
    const hasFile = !!(info && info.exists);
    return `
    <div class="page-head">
      <button class="icon-btn" data-nav="profile" aria-label="Back"><span class="material-symbols-outlined">arrow_back</span></button>
      <div><h1>Upload App Update</h1><p class="sub">Replaces the current app file at the same link</p></div>
    </div>
    <div class="section"><div class="card">
      <p class="sub" style="margin:0 0 .8rem">Current download link (never changes):</p>
      <p style="word-break:break-all;font-size:.82rem;margin:0 0 .4rem"><a class="link-gold" href="${esc(current)}" target="_blank" rel="noopener">${esc(current)}</a></p>
      <p class="sub" style="margin:0 0 1rem">${hasFile ? `Current file: ${(info.size / 1048576).toFixed(1)} MB, uploaded ${esc(info.updated || "")}.` : "No app file has been uploaded yet."}</p>
      <form id="app-apk-form">
        <div class="field"><label>Choose app file <span class="lbl-hint">.apk only</span></label>
          <input id="app-apk-file" type="file" accept=".apk" required/>
          <small class="sub" id="app-apk-hint">Pick the signed APK to publish.</small>
        </div>
        <button class="btn btn-gold" type="submit"><span class="material-symbols-outlined">upload</span>Upload &amp; Replace</button>
      </form>
      <p class="sub" style="margin-top:.8rem">After uploading, anyone opening the download link gets the new version immediately. Members already on the old version can install over it.</p>
    </div></div>`;
  }

  /* ---------------- Contact the Church ---------------- */
  function contactChurch() {
    const waNumber = String(C.CHURCH_PHONE || "").replace(/\D/g, "").replace(/^0/, "234");
    return `
    ${appbar("Movaldem", "Contact the Church", { bell: false })}
    <div class="section"><div class="card" style="padding:1.1rem 1.15rem">
      <p class="eyebrow">Mountain of Victory at the Last Day Evangelical Ministry</p>
      <h1 class="h-display" style="font-size:1.4rem;margin:.3rem 0 1rem">MOVALDEM</h1>
      <div class="field" style="margin-bottom:1rem">
        <label style="display:flex;align-items:center;gap:.4rem"><span class="material-symbols-outlined" style="font-size:16px">location_on</span>Address</label>
        <p style="margin:.2rem 0 0">${esc(C.CHURCH_ADDRESS)}</p>
      </div>
      <div class="field" style="margin-bottom:1rem">
        <label style="display:flex;align-items:center;gap:.4rem"><span class="material-symbols-outlined" style="font-size:16px">call</span>Phone</label>
        <p style="margin:.2rem 0 0"><a class="link-gold" href="tel:${esc(String(C.CHURCH_PHONE).replace(/[^+\d]/g, ""))}">${esc(C.CHURCH_PHONE)}</a></p>
        <p class="sub" style="margin:.2rem 0 0">For prayers &amp; enquiries</p>
      </div>
      <div class="field" style="margin-bottom:1rem">
        <label style="display:flex;align-items:center;gap:.4rem"><span class="material-symbols-outlined" style="font-size:16px">mail</span>Email</label>
        <p style="margin:.2rem 0 0"><a class="link-gold" href="mailto:${esc(C.CHURCH_EMAIL)}">${esc(C.CHURCH_EMAIL)}</a></p>
      </div>
      <a class="btn btn-gold" href="https://wa.me/${esc(waNumber)}?text=${encodeURIComponent("Hello MOVALDEM, I would like to make an enquiry.")}" target="_blank" rel="noopener">
        <span class="material-symbols-outlined">chat</span>Chat on WhatsApp</a>
      <p class="sub" style="text-align:center;margin-top:.8rem">Opens WhatsApp straight to the church line.</p>
    </div></div>`;
  }

  /* Shown instantly while the home data loads, so the sign-in button
     never looks stuck after a successful login. */
  function loading() {
    return `
    <div class="auth-wrap">
      <div class="auth-card" style="text-align:center">
        <img src="assets/logo.png" alt="Movaldem logo" class="auth-logo" onerror="this.style.display='none'"/>
        <p style="margin-top:1.2rem"><span class="btn-spin" style="width:1.6em;height:1.6em;border-width:3px"></span></p>
        <p class="sub">Loading your content…</p>
      </div>
    </div>`;
  }

  /* Shown when the home data fails to load (offline, server hiccup).
     Never a blank screen: the user gets a message and a retry button. */
  function loadError(message) {
    return `
    <div class="auth-wrap">
      <div class="auth-card" style="text-align:center">
        <img src="assets/logo.png" alt="Movaldem logo" class="auth-logo" onerror="this.style.display='none'"/>
        <h2 style="margin:.8rem 0 .3rem">Couldn't load your content</h2>
        <p class="sub">${esc(message || "Check your connection and try again.")}</p>
        <button class="btn btn-gold" data-retry-load style="margin-top:1rem"><span class="material-symbols-outlined">refresh</span>Try Again</button>
        <button class="btn btn-dark" data-nav="home" style="margin-top:.6rem"><span class="material-symbols-outlined">home</span>Back to Dashboard</button>
        <button class="btn btn-ghost" id="logout-btn" style="margin-top:.6rem"><span class="material-symbols-outlined">logout</span>Sign Out</button>
      </div>
    </div>`;
  }

  /* Full-screen maintenance gate. Shown from the server app-status
     check whether the member is logged in or not; the session is
     never cleared. Try Again rechecks app-status (see app.js). */
  function maintenance(title, message) {
    return `
    <div class="auth-wrap">
      <div class="auth-card" style="text-align:center">
        <img src="assets/logo.png" alt="Movaldem logo" class="auth-logo" onerror="this.style.display='none'"/>
        <p class="full" style="margin-bottom:.4rem">MOVALDEM APP</p>
        <h2 style="margin:.2rem 0 .5rem">${esc(title || "Temporarily Unavailable")}</h2>
        <p class="sub gate-msg">${esc(message || "An automatic background update is going on and the app will be inaccessible for the period. Please try logging in again later.")}</p>
        <button class="btn btn-gold" data-maintenance-retry style="margin-top:1.2rem"><span class="material-symbols-outlined">refresh</span>Try Again</button>
      </div>
    </div>`;
  }

  /* Full-screen forced update gate. No dismiss: the member must
     install the newer build. The button follows the app's existing
     external-link pattern (target=_blank anchor, as on WhatsApp and
     sermon links), so Android opens it in the browser. */
  function forcedUpdate(title, message, url) {
    return `
    <div class="auth-wrap">
      <div class="auth-card" style="text-align:center">
        <img src="assets/logo.png" alt="Movaldem logo" class="auth-logo" onerror="this.style.display='none'"/>
        <p class="full" style="margin-bottom:.4rem">MOVALDEM APP</p>
        <h2 style="margin:.2rem 0 .5rem">${esc(title || "Update Required")}</h2>
        <p class="sub gate-msg">${esc(message || "A new version of the Movaldem app is available. Please update to continue.")}</p>
        <a class="btn btn-gold" href="${esc(url)}" target="_blank" rel="noopener" style="margin-top:1.2rem"><span class="material-symbols-outlined">system_update</span>Update Now</a>
      </div>
    </div>`;
  }

  window.Screens = { splash, welcome, login, registerRole, registerForm, loading, loadError, maintenance, forcedUpdate, notifyScreen, adminVerse, adminDevotion, DEPARTMENTS, canPostCatalog, home, events, quiz, quizPlay, quizResult, gallery, catalogs, catalogDetail, catalogComposer, notifications, notifDetail, devotionDetail, devotionsList, profile, contactChurch, appUpload };
})();
