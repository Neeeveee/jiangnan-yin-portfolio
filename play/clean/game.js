// He Said It's Clean. First-person. Day 1: bedroom and bathroom. Day 2: bedroom, bathroom, canteen, beach.
// Day 3: bedroom, bathroom, Memory Room, dock and three endings. Add ?day=2 or ?day=3 to the address to start on that day.
// Things are found in the room, then stay in the toolbar: map, history, magnifier, diary.
(() => {
  const $ = (id) => document.getElementById(id);
  const W = 1536, H = 1066;
  let still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const view = $("view"), stage = $("stage"), panel = $("panel"), text = $("text"), actions = $("actions"), spotsBox = $("spots");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rand = (a, b) => a + Math.random() * (b - a);

  // Where each mark sits in the bathroom image, and what you think while dealing with it.
  const DAY1 = [
    { key: "mirror", label: "Smudge on the mirror", x: 262, y: 290, w: 230, h: 190, drops: [[.42, .45, .2, .27], [.7, .6, .1, .14], [.62, .22, .06, .08]], find: "There's a smudge on the mirror, right where I'd see my face.", done: "The mirror is finally clean. That feels better." },
    { key: "bath", label: "Marks on the bath", x: 1238, y: 846, w: 290, h: 100, flip: true, drops: [[.3, .5, .2, .26], [.62, .52, .15, .2], [.84, .5, .06, .13]], find: "There are dried water marks all along the side of the bath.", done: "I got all the marks off. What a relief." },
    { key: "floor", label: "Stain on the floor", x: 750, y: 826, w: 260, h: 150, drops: [[.4, .52, .25, .25], [.74, .36, .09, .1], [.72, .72, .06, .07]], find: "Something was spilled on the floor, and nobody cleaned it up.", done: "The floor looks so much better now. I'm glad I did that." },
  ];
  const DAY2 = [
    { ...DAY1[0], find: "", done: "The mirror is finally clean again. What a relief." },
    { key: "tap", label: "Spots on the tap", x: 246, y: 566, w: 190, h: 96, drops: [[.24, .42, .11, .17], [.55, .34, .08, .13], [.76, .6, .1, .2]], find: "There are water spots all over the tap.", done: "I got all the spots off the tap. I feel better now." },
  ];
  const DAY3 = [{ ...DAY1[0], find: "", done: "The mirror's clean again, but I think the smudge will probably be back tomorrow." }];
  // The ring a cup left on the table in the canteen.
  const RING = { key: "table", room: "canteen", x: 1252, y: 934, w: 130, h: 54, max: 2.8, ring: true, drops: [], find: "Someone's cup left a ring on the table." };
  let MARKS = DAY1;
  const AGAIN = ["I thought I saw another spot, so I cleaned it again. There was nothing there.", "I went over the corners one more time, just to be sure. Now my hands are stinging."];
  // The values of one day, from my Final Game Structure. A day's task is split evenly over its marks: three on days 1 and 2 (the table counts), one on day 3.
  const RULES = {
    finish: { anxiety: -1, cleanliness: 2, health: -1 }, // health: -2 from the third day of cleaning in a row
    unfinished: { anxiety: 1, cleanliness: -1, health: 1 },
    meditation: { anxiety: -2, health: .5 },
  };
  const share = () => (S.day === 3 ? 1 : 1 / 3);
  const part = (rule) => Object.fromEntries(Object.entries(rule).map(([k, v]) => [k, v * share()]));
  const streak = () => S.day === 3 && S.past.every((d) => d.wiped && !d.left);
  const WIPE = () => part({ ...RULES.finish, health: streak() ? -2 : -1 }), LEAVE = () => part(RULES.unfinished);
  const OVER = { anxiety: -.25, health: -.25 }; // wiping something that is already clean
  const EASE = [2, 1, 2]; // how many times half of the new anxiety fades while you stay, for the 1st, 2nd and 3rd mark you leave
  const STAY = 6500; // one step of staying, in ms
  const START = { anxiety: 6, cleanliness: 4, health: 8 };
  const MEAL = { health: 1 / 3 }; // both ways of having lunch include lunch
  // Where to find help. Fill this in before the game goes online, for the region it is shown in, and check every entry.
  // Each entry: { name: "", phone: "", link: "", hours: "" }
  const HELP = [];
  let S;

  /* ---------- Camera ---------- */
  const cam = { x: W / 2, y: H / 2, s: 1 }, goal = { x: W / 2, y: H / 2, s: 1 };
  let shot = { type: "look" }, look = { x: 0, y: 0 };
  const float = { x: 0, y: 0, tx: 0, ty: 0 }; // a few pixels of drift, never enough to move a target away
  const vw = () => innerWidth, vh = () => innerHeight;
  const cover = () => Math.max(vw() / W, vh() / H);

  function aim() {
    let cy = vh() / 2;
    if (shot.type === "look") {
      goal.s = cover() * (shot.zoom || 1.06);
      // Keep "look" inside the picture, so a drag always answers straight away.
      const lx = 1 - vw() / goal.s / W, ly = 1 - vh() / goal.s / H;
      look.x = clamp(look.x, -lx, lx); look.y = clamp(look.y, -ly, ly);
      goal.x = W / 2 + look.x * W / 2;
      goal.y = H / 2 + look.y * H / 2;
    } else if (shot.type === "mark") {
      const top = narrow() ? 190 : 110, room = vh() - panel.offsetHeight - top - 40;
      goal.s = clamp(Math.min(vw() * .84 / shot.w, room * .82 / shot.h), cover() * 1.1, shot.max || 2.5);
      if (shot.door) goal.s = cover() * 2.6;
      // Zoom in until there is enough picture under the mark to keep it above the text panel.
      goal.s = Math.max(goal.s, Math.min(shot.max || 1.6, (panel.offsetHeight + 34) / (H - shot.y - shot.h / 2)));
      goal.x = shot.x; goal.y = shot.y;
      cy = top + room / 2;
    }
    goal.y += (vh() / 2 - cy) / goal.s;
    const hx = vw() / 2 / goal.s, hy = vh() / 2 / goal.s;
    goal.x = clamp(goal.x, hx, W - hx); goal.y = clamp(goal.y, hy, H - hy);
  }
  const toScreen = (x, y) => [(x - cam.x) * cam.s + vw() / 2, (y - cam.y) * cam.s + vh() / 2];
  const toStage = (x, y) => [(x - vw() / 2) / cam.s + cam.x, (y - vh() / 2) / cam.s + cam.y];
  const snap = () => { aim(); Object.assign(cam, goal); };

  /* ---------- Panel ---------- */
  function button([label, fn, main]) {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = label; if (main) b.className = "main";
    b.onclick = fn; return b;
  }
  function say(html, buttons = []) {
    text.innerHTML = html;
    actions.replaceChildren(...buttons.map(button));
    if ($("veil").hidden) panel.focus({ preventScroll: true });
  }
  function change(d, what) {
    for (const k in d) {
      S.stats[k] = clamp(Math.round((S.stats[k] + d[k]) * 100) / 100, k === "health" ? .5 : 0, 10);
      const el = document.querySelector(`[data-stat="${k}"]`);
      el.querySelector("b").textContent = d[k] > 0 ? "\u25B2" : "\u25BC";
      el.dataset.dir = d[k] > 0 ? "up" : "down"; el.classList.remove("changed"); void el.offsetWidth; el.classList.add("changed");
    }
    if (what) S.log.push({ what, ...S.stats });
    drawStats(); hud();
  }
  function drawStats() {
    for (const k in S.stats) document.querySelector(`[data-stat="${k}"] i`).style.setProperty("--v", S.stats[k] / 10);
  }
  const scene = (name) => { document.body.dataset.scene = name; hud(); sea(name); };

  /* ---------- Tasks and things you have found ---------- */
  const FINDS = ["magnifier", "diary", "note"];
  const undone = () => MARKS.filter((m) => !m.state).length;
  function hud() {
    const at = document.body.dataset.scene;
    $("hud").hidden = !S.has.map || ["title", "night", "morning", "sit", "end"].includes(at);
    document.querySelectorAll("[data-tool]").forEach((b) => {
      const k = b.dataset.tool, on = k === "settings" || (!!S.has[k] && !(k === "history" && S.day > 1)); // on day 2 the scores are shown once, at bedtime. On day 3 they are gone.
      if (on && b.hidden && k !== "settings") b.classList.add("new");
      b.hidden = !on;
    });
    document.querySelector(".day").textContent = `Day ${S.day}`; document.body.dataset.day = S.day;
    const found = FINDS.filter((k) => S.has[k]).length;
    const list = S.day === 3 ? (S.card ? [["Clean the bathroom", "", !undone()], ["Look in the Memory Room", "", S.memory], ["Go to the dock", "", at === "dock"]] : []) : S.day === 2 ? (S.card ? [["Clean the bathroom", `${S.wiped}/2`, !undone()], ["Eat at the canteen", "", !!S.meal || S.out]] : []) : [["Explore the room", `${found}/3`, found === 3], ["Clean the bathroom", `${S.wiped}/3`, !undone()]];
    if (S.day === 1 && !undone() && at !== "night") list.push(["Go to bed", "", false]);
    $("tasks").innerHTML = list.filter((t) => !t[2]).map(([t, n]) => `<li>${t} <em>${n}</em></li>`).join("");
    const on = S.has.map && (S.day === 1 || S.card) && (at === "bedroom" || at === "bathroom") && shot.type === "look";
    way.hidden = !on; way.className = "way " + (at === "bathroom" ? "left" : "right");
    way.lastElementChild.textContent = at === "bathroom" ? "My bedroom" : "Bathroom";
  }
  const way = $("way");
  way.onclick = () => travel(document.body.dataset.scene === "bathroom" ? "bedroom" : "bathroom");
  // Everything between two places happens behind a wash of light.
  let passing = 0;
  function through(fn) {
    if (passing) return;
    passing = 1; document.body.classList.add("passing");
    setTimeout(() => { fn(); document.body.classList.remove("passing"); passing = 0; }, still ? 60 : 750);
  }
  function give(...keys) { keys.forEach((k) => { S.has[k] = true; }); hud(); }

  /* ---------- Spots ---------- */
  let spots = [];
  const narrow = () => vw() < 760;
  const crop = () => vw() / cover() < W * .8; // part of the room is out of view
  const toward = (o) => ({ x: (o.x - W / 2) / (W / 2), y: (o.y - H / 2) / (H / 2) });
  function setSpots(list) {
    spots = list;
    spotsBox.replaceChildren(...list.map((s) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = s.seen ? "seen" : "";
      b.innerHTML = `<span>${s.label}</span><i aria-hidden="true"></i>`;
      b.onclick = () => {
        if (b.classList.contains("off")) { look = toward(s); return; }
        b.classList.add("seen"); s.go();
      };
      b.onfocus = () => { if (b.matches(":focus-visible")) look = toward(s); };
      s.el = b; return b;
    }));
  }

  /* ---------- The torn pages and the photos ---------- */
  // Seven pages from the last guest's diary, one for each outline on the Memory page. "note" is the first, under the pillow.
  const PAGES = {
    note: { name: "Day 1", at: [2, 15.5, 60, 21], cut: "0 4%, 100% 0, 99% 66%, 72% 100%, 45% 92%, 0 99%" },
    p2: { name: "Day 3", at: [5, 36, 34, 19], cut: "0 6%, 82% 0, 100% 50%, 72% 100%, 0 93%", text: ["I was supposed to go home today. The man who checks the rooms looked at mine. He said it's clean, and that I could go.", "But I looked at the bathroom one last time, and it still didn't feel clean enough to me.", "So I asked if I could stay for one more week. They said yes straight away."] },
    p3: { name: "Week 2", at: [71, 17, 21, 25], cut: "30% 0, 100% 4%, 84% 88%, 40% 100%, 0 78%", text: ["The guest next door has stopped coming to lunch. I knocked this morning, and we talked through the door for a while.", "She said she'd come out as soon as she'd finished cleaning the handle. I waited, but then I had to go and clean mine."] },
    p4: { name: "Month 2", at: [42, 39, 32, 25], cut: "20% 6%, 72% 0, 100% 56%, 88% 88%, 62% 100%, 0 82%, 2% 32%", text: ["It hurts when I hold a pen now, because the skin on my hands keeps cracking.", "The nurse gave me some cream for it. I put it on, but it felt sticky, so I washed it off again."] },
    p5: { name: "Month 5", at: [5, 55, 25, 25], cut: "8% 4%, 100% 0, 96% 54%, 60% 86%, 26% 100%, 0 58%", text: ["My sister phoned today. I was really happy to hear her voice.", "But the whole time she was talking, I kept thinking about how many people had touched that phone. I can't remember what she told me."] },
    p6: { name: "Year 1", at: [20, 64, 46, 20], cut: "36% 2%, 52% 0, 100% 16%, 96% 100%, 0 86%", text: ["I used to sit under this tree every afternoon in my first week. It was my favourite place on the island.", "Today I stood next to the bench for ten minutes, and I couldn't make myself sit down. I miss it."] },
    p7: { name: "Year 4", at: [67, 59, 18, 25], cut: "72% 0, 100% 44%, 92% 100%, 24% 58%, 0 28%", text: ["If you've found this, you're probably staying in my old room. Sorry I tore the pages out. I didn't want to read them any more.", "I'm nearly always in the canteen at lunch. If you see me, come and say hello. I'd really like that."] },
  };
  const paper = (k) => (k === "note" ? NOTE : `<div class="note"><p><b>${PAGES[k].name}</b></p>${PAGES[k].text.map((t) => `<p>${t}</p>`).join("")}</div>`);
  const allPages = () => Object.keys(PAGES).every((k) => S.has[k]);
  function find(k, back) {
    give(k);
    open("A torn page", paper(k), () => back(`<p>${allPages() ? (S.past[1] && S.past[1].meal ? "That was the last page. I think I know who wrote them. We had lunch at the same table yesterday." : "That was the last page. Whoever wrote them is still here on the island.") : S.has.diary ? "It's from the same diary. I put it back where it belongs." : "It's been torn out of a diary. I'll hold on to it."}</p>`), "page");
  }
  const PHOTOS = { island: ["island", "The island", 1], photo: ["bedroom", "My room", 1], ph_hall: ["hallway", "The hallway", 2], ph_canteen: ["canteen", "Lunch time", 2], ph_board: ["board", "Notice board", 2], ph_beach: ["beach", "The beach", 2], ph_tree: ["tree", "The big tree", 2], ph_dock: ["dock", "The dock", 3] };
  // A button that goes away once the photo is taken. It never replaces what is on screen.
  function camera(k) {
    if (S.has[k]) return;
    const b = button(["Take a photo", () => { give(k); PHOTOS[k][2] = S.day; b.textContent = S.has.diary ? "It's in the diary now" : "I'll keep this one"; b.disabled = true; }]); b.className = "snap"; actions.append(b);
  }

  /* ---------- Story ---------- */
  function title() {
    S = { day: 1, stats: { ...START }, log: [{ what: "I woke up", ...START }], has: {}, wiped: 0, left: 0, extra: 0, stayed: 0, dawn: { good: 9, bad: 7 } };
    who(""); fresh(DAY1); active = null; staying++; document.body.classList.remove("is-wiping", "cold", "late", "sandy", "clear", "done", "entering");
    document.querySelectorAll("[data-tool]").forEach((b) => { b.hidden = true; b.classList.remove("new"); });
    drawStats(); shot = { type: "look" }; look = { x: 0, y: 0 }; scene("title"); say("");
    setSpots([{ label: "Go in", x: 933, y: 838, go: () => { if (!agreed) return notice(); if (JUMP) return through(DAYS[JUMP]); setSpots([]); shot = { type: "mark", door: true, x: 933, y: 838, w: 60, h: 90 }; document.body.classList.add("entering"); travel("bedroom"); } }]);
  }

  function fresh(marks) { MARKS = marks; [...MARKS, RING].forEach((m) => { m.state = null; m.n = 0; }); makeStains(); germs(); }

  /* ---------- Day 2 ---------- */
  const starts = {}; // how each day began, to be able to play it again
  const note = () => ({ day: S.day, wiped: S.wiped, left: S.left, extra: S.extra, stayed: S.stayed, meal: S.meal, met: S.met, sat: S.sat });
  function wakeUp() {
    // What was cleaned yesterday looks a little more visible today. It is not dirtier.
    const y = { wiped: S.wiped, left: S.left, extra: S.extra, stayed: S.stayed, mirror: DAY1[0].state === "wiped" };
    const left = alive();
    starts[2] = { day: 2, past: [note()], yesterday: y, stats: { ...S.stats }, has: { ...S.has }, dawn: { good: Math.min(9, left.good + 2), bad: 7 } };
    through(dayTwo);
  }
  function begin(n) {
    S = { ...structuredClone(starts[n]), log: [{ what: "I woke up", ...starts[n].stats }], wiped: 0, left: 0, extra: 0, stayed: 0, card: false, meal: "", met: false, sat: false, out: false, memory: false, hall: false, asked: false, calm: false };
    document.body.classList.remove("cold", "is-wiping", "late", "sandy", "clear", "entering"); staying++; active = null;
  }
  function dayTwo() {
    begin(2);
    const y = S.yesterday;
    DAY2[0].dark = y.mirror ? 1.5 : 1; DAY2[1].dark = 1 + y.wiped / 6;
    DAY2[0].find = y.mirror ? "I cleaned this mirror yesterday. How is there a smudge on it again?" : "The smudge from yesterday is still on the mirror.";
    who(""); fresh(DAY2); drawStats();
    shot = { type: "look" }; scene("bedroom"); look = crop() ? toward({ x: 720, y: 900 }) : { x: 0, y: .5 }; bedroom(); snap();
  }
  function card() {
    if (S.day === 3) return lastCard();
    open("Today's tasks", `<div class="card"><h2>Today's tasks</h2><p>Please clean the bathroom.</p><p>When you have finished, come to the canteen for your meal.</p><p><i>Your scores will be shown once, at bedtime.</i></p></div>`, () => {
      const first = !S.card; S.card = true; hud(); if (first && crop()) look = toward({ x: 1165, y: 560 }); bedroom(first ? "<p>I guess I should start with the bathroom.</p>" : "");
    }, "card");
  }
  const toCanteen = (main) => ["Go to the canteen", () => travel(S.hall ? "canteen" : "hallway"), main];
  function hallway(words) {
    S.hall = true; hud();
    const go = S.day === 3 ? lastStops() : [["Go to the canteen", () => travel("canteen"), true]];
    setSpots([
      { label: "Someone by the door", x: 1110, y: 440, seen: S.asked, go: () => { S.asked = true; hallway(S.day === 3 ? "<p>They're still at the same door. I said good morning, and this time they looked up and nodded.</p>" : "<p>I said hello, but they didn't hear me. They've been cleaning the same door handle since I came out of my room.</p>"); } },
      ...(S.has.p3 ? [] : [{ label: "Something on the floor", x: 830, y: 690, go: () => find("p3", hallway) }]),
    ]);
    say(words || "<p>The hallway smells of disinfectant. There's someone standing at the other end.</p>", go); camera("ph_hall");
  }

  // The canteen. One choice: clean the table first, or sit down first. Both end with lunch.
  const who = (w) => { document.body.dataset.who = w; };
  // On a narrow screen the camera frames the person above the words, so the text never covers a face.
  const face = (x, y, w, h, wide) => { shot = crop() ? { type: "mark", x, y, w, h, max: 2 } : { type: "look" }; if (!crop()) look = toward({ x: wide, y: 800 }); };
  const resident = (line) => `<p class="who">Resident</p><p>\u201C${line}\u201D</p>`;
  function canteen() {
    if (S.meal) { who(""); setSpots(S.has.p5 ? [] : [{ label: "Paper on an empty table", x: 800, y: 640, go: () => find("p5", (w) => { setSpots([]); say(w, [["Leave the canteen", outside, true]]); }) }]); return say("<p>I've already eaten. Most people have gone back to their rooms.</p>", [["Leave the canteen", outside, true]]); }
    RING.state = null; who("seat"); document.body.classList.remove("cold"); makeStains();
    const spots = (seen) => setSpots([
      { label: "The other tables", x: 290, y: 640, seen, go: () => { spots(true); say("<p>Hardly anyone is talking. Their hands are all red, and one of them has brought a bottle of disinfectant to the table.</p>", [seat, skip]); } },
      { label: "Someone made room for me", x: 1235, y: 775, go: hello },
      ...(S.has.p5 ? [] : [{ label: "Paper on an empty table", x: 800, y: 640, go: () => find("p5", (w) => { spots(seen); say(w, [seat, skip]); }) }]),
    ]);
    const skip = ["Skip the meal", outside], seat = ["Go to the free seat", hello, true];
    spots(false); say("<p>The canteen is really quiet. Everyone is just looking down at their food.</p>", [seat, skip]); camera("ph_canteen");
  }
  function hello() {
    setSpots([]); face(1375, 745, 400, 600, 1385);
    say(resident("You're new here, aren't you? Nobody's sitting here, so come and join me. The stew's just been made. Have some while it's hot."), [["Sit down", atTable, true]]);
  }
  function atTable() {
    shot = { type: "mark", ...RING };
    say(`<p>${RING.find}</p>`, [["Clean the table first", cleanTable], ["Start eating", sitDown]]);
  }
  function cleanTable() {
    active = RING; document.body.classList.add("is-wiping"); moveCloth(vw() * .68, vh() * .36);
    say("<p>I'll just clean this up quickly.</p><p>Rub it to wipe it off.</p>", [["Never mind, start eating", () => { active = null; document.body.classList.remove("is-wiping"); sitDown(); }]]);
  }
  function tableDone() {
    active = null; document.body.classList.remove("is-wiping"); RING.state = "wiped"; S.meal = "table"; change(WIPE(), "I cleaned the table");
    who(""); document.body.classList.add("cold"); shot = { type: "look" }; look = toward({ x: 1385, y: 760 });
    say("<p>I got the table clean. But when I looked up, the person who'd been talking to me was already gone, and my food was cold.</p>", [["Eat my food", () => {
      change(MEAL, "I ate by myself"); through(() => {
        who("door"); face(790, 600, 380, 640, 790);
        say(`<p>On my way out, I ran into them again.</p>${resident("You looked busy, so I finished without you. Let's eat together tomorrow.")}`, [["Leave the canteen", outside, true]]); snap();
      });
    }, true]]);
  }
  function sitDown() {
    S.meal = "together"; RING.state = "left"; change({ cleanliness: -1 / 3, health: 1 / 3 }); change(MEAL, "I ate with someone"); // the anxiety of leaving the ring fades while they talk
    face(1375, 745, 400, 600, 1385);
    say(`<p>They moved over a bit to make room for me.</p>${resident("I always used to wipe the table before I ate, too. One time, when I'd finally finished, I realised everyone else had already eaten and left.")}`, [["Keep talking", () => { if (worn() > 1 && !S.told) { S.told = true; return say(resident("Your hands are already red. Mine looked like that in my first week, too. I thought it would go away by itself."), [["Keep talking", () => sat2(), true]]); } sat2();
    }, true]]);
  }
  const sat2 = () => say("<p>The ring is still on the table, but we had such a nice chat that I almost forgot about it.</p>", [["Leave the canteen", outside, true]]);
  function outside() { staying++; S.out = true; travel("board"); }
  const walks = (here) => [
    ...(S.day === 2 ? [["The beach", () => travel("beach"), true]] : lastStops()),
    here === "board" ? ["The big tree", () => travel("tree")] : ["Notice board", () => travel("board")],
    ...(S.day === 2 ? [["My room", night]] : []),
  ];
  const poster = (html) => `<div class="card poster">${html}</div>`;
  function board(words) {
    S.out = true; hud(); const seen = S.board = S.board || {};
    const read = (k, name, html, after) => () => open(name, poster(html), () => { seen[k] = 1; board(`<p>${after}</p>`); }, "card");
    setSpots([
      { label: "Guest of the month", x: 550, y: 440, seen: seen.m, go: read("m", "Guest of the month", '<h2>Guest of the month</h2><img src="assets/photo-resident.webp" alt="A tired guest with grey-purple skin and very short hair"><p>Cleanest room on the island, 11 months in a row. Well done!</p>', S.meal || (S.past[1] || {}).meal ? "That's the person I had lunch with. They don't look very happy about it." : "They don't look very happy about winning.") },
      { label: "Boat times", x: 772, y: 380, seen: seen.b, go: read("b", "Boat times", "<h2>Boat times</h2><p>One boat a week, from the dock.</p><p>You don't need a ticket. Just turn up.</p>", S.day === 3 ? "It really is that easy. I just have to turn up." : "So I could just go home whenever there's a boat. Nobody mentioned that when I arrived.") },
      { label: "Lost and found", x: 1000, y: 430, flip: true, seen: seen.l, go: read("l", "Lost and found", "<h2>Lost and found</h2><p>Found: one glove, left hand.</p><p>Found: one glove, left hand.</p><p>Found: one glove, left hand.</p><p>Lost: my watch. I took it off to wash my hands.</p>", "That's a lot of gloves. I wonder if anyone ever came back for them.") },
      ...(S.has.p4 ? [] : [{ label: "Page behind the notice", x: 1005, y: 590, flip: true, go: () => find("p4", board) }]),
    ]);
    say(words || (S.day === 3 ? "<p>Nothing on the board has changed since yesterday.</p>" : "<p>It's still light outside, and I can hear the sea from here. There's a notice board in the middle of the square.</p>"), walks("board")); camera("ph_board");
  }
  function tree(words) {
    setSpots([
      ...(S.has.p6 ? [] : [{ label: "Hole in the tree", x: 736, y: 715, go: () => find("p6", tree) }]),
      ...(crop() ? [] : [{ label: "Bench", x: 900, y: 860, seen: S.bench, go: () => { S.bench = true; tree(S.has.p6 ? "<p>I sat down for a while. There's a clean patch on the bench, as if someone wipes that one spot every day.</p>" : "<p>I sat down for a while. It's nice here, but I seem to be the only one who uses this bench.</p>"); } }]),
    ]);
    say(words || "<p>This tree is much bigger than it looks on the map. There's nobody else around.</p>", walks("tree")); camera("ph_tree");
  }

  /* ---------- Talking ---------- */
  // Each line is [who, words]. The last step belongs to the scene.
  const line = ([who, words]) => `<p class="who">${who}</p><p>\u201C${words}\u201D</p>`;
  function talk(lines, end, skip) {
    const step = (i) => say(line(lines[i]), [["Next", () => (i + 1 < lines.length ? step(i + 1) : end()), true], ...(skip ? [skip] : [])]);
    step(0);
  }

  /* ---------- The beach ---------- */
  const F = "Frank", ME = "Me";
  const frankHere = () => face(485, 510, 420, 370, 640);
  function beach() {
    who("frank"); setSpots([]); frankHere();
    if (S.met) return say("<p>Frank is still sitting here, looking at the sea.</p>", [["Sit down with him", sit, true], ["Go back to my room", night]]);
    say("<p>There's an old man sitting on the beach. His hands are covered in sand, and he hasn't brushed it off.</p>", [["Talk to him", meet, true], ["Go back to my room", night]]); camera("ph_beach");
  }
  function meet() {
    const bye = ["I should go", goodbye]; S.met = true;
    const story = () => talk([
      [F, "I used to be obsessed with keeping things clean. I'd clean the whole house several times a day. It made me feel better for a while, but when I got up the next morning, everything looked dirty again."],
      [ME, "I'm the same, and I don't know how to stop."],
      [F, "I didn't know either. Then one day I was so tired that I left the cleaning and came down here to sit for a while. Honestly, I felt awful the whole time."],
      [ME, "Weren't you afraid something bad would happen?"],
      [F, "Of course I was. I can't promise you anything either. I just ended up sitting here until it got dark."],
    ], offer, bye);
    talk([[ME, "Do you know you've got sand all over your hands?"], [F, "Yeah, I know. I got it on me when I sat down just now. I'm Frank, by the way."]], () => say("<p>What do I say to him?</p>", [
      ["\u201CDoesn't it bother you?\u201D", () => talk([[F, "It does. I actually really want to go and wash my hands right now."]], story, bye)],
      ["\u201CWhy don't you wash it off?\u201D", () => talk([[F, "I'd like to, but I want to sit here for a bit first."]], story, bye)],
    ]), bye);
  }
  function offer() {
    say(`${line([F, "I'm going to stay a bit longer. Do you want to sit with me? It's fine if you don't feel like it."])}<p class="aside">This takes about two and a half minutes. You can get up at any time.</p>`, [["Sit down", sit, true], ["Not today", goodbye]]);
  }
  function goodbye() {
    say(line([F, "That's fine, you go on back. I'm here most days, so come by whenever you like."]), [["Go back to my room", night, true]]);
  }

  /* ---------- Sitting: real time, no score, no progress bar, and the way out is always there ---------- */
  const SIT = [
    [0, "You don't have to close your eyes. Just look at the sea, or at anything else you like."],
    [20, "You could listen to the things around you, like the waves, or the wind."],
    [45, ""],
    [65, "There's sand on your hand now too. You might feel like brushing it off.", () => document.body.classList.add("clear")],
    [75, "I want to brush mine off too. There's no rush, though. Let's sit a bit longer."],
    [95, "You might be feeling worse right now, or you might not feel much at all. Either is fine."],
    [115, "", () => document.body.classList.add("late")],
    [140, "That's probably long enough. We can head back if you want to, or you can stay a bit longer."],
  ];
  const PACE = +new URLSearchParams(location.search).get("pace") || 1; // only for testing: ?pace=20 runs the sitting 20 times faster
  function sit() {
    through(() => {
      S.sat = true; who("sit"); document.body.classList.remove("late", "clear"); document.body.classList.add("sandy"); setSpots([]); shot = { type: "look" }; look = crop() ? { x: .4, y: 1 } : { x: 0, y: 1 }; scene("sit");
      const me = ++staying; let t = 0, was = performance.now(), i = 0;
      const early = () => { staying++; say(line([F, "All right, you go on back. Take care on your way."]), [["Go back to my room", night, true]]); };
      const quietSea = () => [`Sound: ${sound ? "on" : "off"}`, (e) => { setSound(!sound); e.target.textContent = `Sound: ${sound ? "on" : "off"}`; }];
      const show = ([, words, fn]) => { if (fn) fn(); say(words ? line([F, words]) : "", i === SIT.length ? [["Head back", sandLeft, true], ["Stay a bit longer", () => say("", [["Head back", sandLeft], quietSea()])]] : [["Get up", early], quietSea()]); };
      const tick = () => {
        if (me !== staying) return;
        const now = performance.now(); if ($("quiet").hidden && !document.hidden) t += (now - was) / 1000 * PACE; was = now;
        if (i < SIT.length && t >= SIT[i][0]) show(SIT[i++]);
        if (i < SIT.length) setTimeout(tick, 200); else if (!S.calm) { S.calm = true; change(RULES.meditation, "I sat by the sea"); }
      };
      tick(); snap();
    });
  }
  function sandLeft() {
    staying++;
    const go = [["Go back to my room", night, true]];
    say("<p>There's still sand on my hand.</p>", [
      ["Brush it off", () => { document.body.classList.remove("sandy", "clear"); say("<p>I brushed most of it off. There are still a few grains between my fingers.</p>", go); }],
      ["Leave it", () => say("<p>I'll leave it for now. It'll probably come off by itself on the way back.</p>", go)],
    ]);
  }

  /* ---------- Day 3: no scores any more ---------- */
  function wakeAgain() {
    const y = note(), from = clamp(S.log[0].anxiety + (S.wiped + (S.meal === "table")) / 3 + S.extra * .25 - S.stayed / 3, 0, 10), left = alive();
    starts[3] = { day: 3, past: [...S.past, y], stats: { ...S.stats, anxiety: from }, has: { ...S.has }, dawn: { good: Math.min(9, left.good + 2), bad: 7 }, mirrors: S.yesterday.mirror && DAY2[0].state === "wiped" };
    through(dayThree);
  }
  function dayThree() {
    begin(3); const y = S.past[1];
    DAY3[0].dark = S.mirrors ? 1.7 : 1.2;
    DAY3[0].find = S.mirrors ? "I've cleaned this spot two days in a row, and it keeps coming back." : "There's that smudge on the mirror again, right where I'd see my face.";
    who(""); fresh(DAY3); drawStats();
    shot = { type: "look" }; scene("bedroom"); look = crop() ? toward({ x: 720, y: 900 }) : { x: 0, y: .5 };
    bedroom(`<p>${y.sat ? "I slept with the window open so I could hear the sea." : y.wiped === 2 ? "I woke up thinking about the bathroom tap again." : "I slept all right last night."}</p><p>The folder with my scores is gone. I guess I'll have to go by how I feel today.</p>`); snap();
  }
  function lastCard() {
    open("Today's tasks", `<div class="card"><h2>Today's tasks</h2><p>Please clean the bathroom.</p><p>The boat leaves this afternoon. If you would like to go home, please wait at the dock.</p><p>Guests who are leaving can pick up their things from the Memory Room.</p></div>`, () => {
      const first = !S.card; S.card = true; hud(); bedroom(first ? "<p>I only booked three days here, so this is my last one.</p>" : "");
    }, "card");
  }
  const lastStops = () => [...(S.memory ? [] : [["Go to the Memory Room", () => travel("memory"), true]]), ["Go to the dock", () => travel("dock"), S.memory], ...(["bedroom", "bathroom"].includes(document.body.dataset.scene) ? [["Go for a walk", () => travel("board")]] : [])];

  // The Memory Room. Other people's cards, and mine.
  const guest = (photo, rows, end = "") => `<div class="card guest">${photo ? `<img src="assets/${photo}.webp" alt="">` : ""}<dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>${end}</div>`;
  function memory(words) {
    S.memory = true; who(""); hud();
    const seen = S.drawers = S.drawers || {}, look_ = (k, name, html, after) => () => open(name, html, () => { seen[k] = 1; if (k === "a" && !S.has.p7) return find("p7", memory); memory(`<p>${after}</p>`); }, "card");
    const met = S.past[1].met, eaten = S.past[1].meal;
    setSpots([
      { label: "Someone on the chair", x: 235, y: 590, seen: seen.chair, go: () => { seen.chair = 1; memory("<p>Someone's sitting there, just looking at the drawers. From behind, they look a lot like me.</p>"); } },
      { label: "An open drawer", x: 850, y: 775, seen: seen.a, go: look_("a", "A guest card", guest("photo-finn", [["Planned stay", "3 days"], ["Arrived", "4 years ago"], ["Reason for visit", "I just want to feel clean for a few days."]]), eaten ? "I think this is the person I met in the canteen. They look so different in the photo." : "They only planned to stay for three days, and that was four years ago.") },
      { label: "Another open drawer", x: 1062, y: 735, seen: seen.b, go: look_("b", "Frank's card", guest("photo-frank", [["Name", "Frank"], ["Planned stay", "1 week"], ["Arrived", "11 years ago"], ["Scores", "Stopped handing them in"]]), met ? "Frank never told me he'd been here for that long." : "I haven't met him, but he's been here for a really long time.") },
      { label: "A drawer with my name", x: 1330, y: 470, flip: true, seen: seen.me, go: look_("me", "My card", mine(), "Somebody wrote down everything I've done since I got here. There's still some space left for today.") },
    ]);
    say(words || "<p>The drawers go all the way up to the ceiling, and each one has a guest's name on it.</p>", [["Go to the dock", () => travel("dock"), true], ["Back to my room", () => travel("bedroom")]]);
  }
  function mine() {
    const n = (k) => ["no marks", "one mark", "two marks", "three marks"][k];
    const did = (d) => [d.wiped ? `Cleaned ${n(d.wiped)}.` : "Didn't clean anything.", d.extra ? "Went back to clean again." : "", d.stayed ? "Waited by a mark for a while." : "", d.meal === "together" ? "Had lunch with someone." : d.meal === "table" ? "Cleaned the table, then had lunch." : "", d.sat ? "Sat on the beach with Frank." : d.met ? "Met Frank on the beach." : "", d.wiped + d.extra > 1 ? "Hands were dry at bedtime." : ""].filter(Boolean).join(" ");
    return guest("", [["Planned stay", "3 days"], ...S.past.map((d) => [`Day ${d.day}`, did(d)]), ["Day 3", "&nbsp;"]]);
  }

  // The dock. Nobody tells you what to choose, and none of the three endings is the right one.
  function dock() {
    who("frank-dock"); setSpots([]); face(1000, 620, 440, 380, 860);
    const hello = S.past[1].met ? [F, "Oh, it's you! I'm leaving today. My daughter's been asking me to visit her for years."] : [F, "Hi, are you waiting for the boat too? I'm Frank. I'm going to see my daughter. She's been asking me to visit for years."];
    const choice = ["Skip the chat", choose3];
    say("<p>It's too foggy to see the boat, but I can hear the engine. There's a man with a bag waiting here too.</p>", [["Talk to him", () => talk([
      hello,
      [ME, "Are you going to come back here?"],
      [F, "I don't know yet. I'll see how it goes. I'm already worried about where I'm going to put this bag down."],
      [ME, "Do you think I should go home too?"],
      [F, "I can't decide that for you. The boat won't leave for a few more minutes, so take your time."],
    ], choose3, choice), true], choice]); camera("ph_dock");
  }
  function choose3() {
    say("<p>The boat is leaving soon. What do I want to do?</p>", [["Get on the boat", () => ending("leave")], ["Stay on the island", () => ending("stay")], ["Sit here a bit longer", () => ending("wait")]]);
  }
  const ENDINGS = {
    leave: [["float", "", () => `<p>${S.worn > 1 ? "I got on the boat. The man selling tea looked at my hands and asked if I was all right. I said I was going home." : "I got on the boat. My seat was a bit sticky, and I noticed it straight away. I sat down anyway."}</p>`],
      ["float", "", () => `<h2>One week later</h2><p>${S.worn > 1 ? "My hands have stopped stinging. " : ""}There are water spots on my kitchen tap. Some days I clean it more than once. Today I looked at it for a while, and then I went to make dinner.</p>`]],
    stay: [["dock", "", "<p>I told Frank I was going to stay a bit longer. He waved at me from the boat until I couldn't see him any more.</p>"],
      ["canteen", "finn", "<h2>Some time later</h2><p>There was a new guest at the canteen door today. They looked a bit lost, so I moved over to make some room.</p>"],
      ["canteen", "finn", () => line([ME, "You're new here, aren't you? Nobody's sitting here, so come and join me."])]],
    wait: [["dock", "", "<p>I was still sitting there when the boat left. Someone at the dock told me there's another one next week.</p>"],
      ["beach", "", "<p>I took the long way back, along the beach. I still don't know if I want to go home, but I've got a week to think about it.</p>"]],
  };
  function ending(k) {
    S.worn = worn(); S.end = k;
    const show = (i) => through(() => {
      const [place, w, words] = ENDINGS[k][i], last = i + 1 === ENDINGS[k].length;
      document.body.dataset.end = place; who(w); setSpots([]); document.body.classList.remove("late"); document.body.classList.add("cold"); shot = { type: "look" }; look = { x: 0, y: w ? .5 : .2 };
      scene("end"); if (w && crop()) face(790, 600, 380, 640, 790);
      say(typeof words === "function" ? words() : words, [["Next", () => (last ? through(over) : show(i + 1)), true]]); snap();
    });
    show(0);
  }
  function over() {
    who(""); shot = { type: "look" }; look = { x: 0, y: 0 }; document.body.classList.add("done"); snap();
    const days = [...S.past, S].map((d, n, all) => { const keep = S; S = { ...keep, past: all.slice(0, n), day: d.day, wiped: d.wiped, extra: d.extra }; const k = worn(); S = keep; return k; });
    const name = ["My first day", "My second day", "My last day"];
    say(`<h2>The end</h2><p>This is what I saw in the mirror each day.</p><div class="faces">${days.map((k, n) => `<figure><img src="assets/me-${k}.webp" alt="${["Finn, with thick pink hair", "Finn, a little paler", "Finn, pale purple with thinner hair", "Finn, looking like one of the residents"][k]}"><figcaption>${name[n]}</figcaption></figure>`).join("")}</div>`, [["Play again", title, true], ["Go back to the dock", () => travel("dock")]]);
    const home = document.createElement("a"); home.className = "soft"; home.href = "../../project-four.html"; home.textContent = "About this project"; actions.append(home);
  }

  // Before the first room: what the game contains, and that you can stop. Asked once per visit.
  let agreed = false;
  function notice() {
    open("Before you start", `<h2>Before you start</h2>
      <p>This game includes stains and repeated cleaning, and it may make you feel anxious.</p>
      <p>It can't replace professional help. If you start to feel uncomfortable, you can exit at any time.</p>
      <div class="actions"><button type="button" class="main" id="begin">Start</button><button type="button" id="notNow">Not now</button></div>`, null, "notice");
    $("begin").onclick = () => { agreed = true; close(); spots[0].go(); };
    $("notNow").onclick = close;
  }

  function travel(place) {
    staying++; active = null; document.body.classList.remove("is-wiping");
    through(() => {
      document.body.classList.remove("entering", "done"); shot = { type: "look" };
      if (place === "beach") { scene("beach"); beach(); }
      else if (place === "hallway") { scene("hallway"); look = { x: crop() ? .4 : 0, y: .1 }; hallway(); }
      else if (place === "board") { scene("board"); look = crop() ? toward({ x: 772, y: 700 }) : { x: 0, y: .25 }; board(); }
      else if (place === "tree") { scene("tree"); if (crop()) shot = { type: "look", zoom: 1.4 }; look = { x: 0, y: crop() ? 1 : .6 }; tree(); }
      else if (place === "memory") { scene("memory"); if (crop()) shot = { type: "look", zoom: 1.4 }; look = crop() ? { x: .3, y: 1 } : { x: 0, y: .3 }; memory(); }
      else if (place === "dock") { scene("dock"); dock(); }
      else if (place === "canteen") { scene("canteen"); look = { x: crop() ? -.45 : 0, y: .4 }; aim(); canteen(); }
      else if (place === "bathroom") { scene("bathroom"); look = { x: -.1, y: .3 }; aim(); backToRoom(S.wiped + S.left ? "" : S.day === 3 ? "<p>I came to have one last look at the bathroom.</p>" : S.day === 2 ? "<p>Something about the bathroom looks different from yesterday, but I can't tell what it is.</p>" : "<p>The bathroom looked clean at first, but then I noticed some marks.</p>"); }
      else { scene("bedroom"); look = S.has.map ? { x: .25, y: .3 } : { x: -.24, y: .4 }; bedroom(); }
      snap();
    });
  }

  function bedroom(line) {
    const two = S.day > 1;
    setSpots(two ? [
      { label: "Card on the floor", x: 720, y: 745, seen: S.card, go: card },
      ...(S.card ? [
        ...(S.has.magnifier ? [] : [{ label: "Bedside drawer", x: 1097, y: 645, go: drawer }]),
        ...(S.has.note ? [] : [{ label: "Pillow", x: 1290, y: 700, flip: true, go: pillow }]),
        ...(S.has.diary ? [] : [{ label: "Shelf", x: 1165, y: 480, go: shelf }]),
        { label: "Window", x: 760, y: 470, seen: S.looked, go: windowView },
      ] : []),
    ] : [
      { label: "Letter on the stool", x: 582, y: 772, seen: S.has.map, go: letter },
      ...(S.has.map ? [
        { label: "Bedside drawer", x: 1097, y: 645, seen: S.has.magnifier, go: drawer },
        { label: "Pillow", x: 1290, y: 700, flip: true, seen: S.has.note, go: pillow },
        { label: "Shelf", x: 1165, y: 480, seen: S.has.diary, go: shelf },
        { label: "Window", x: 760, y: 470, seen: S.has.photo, go: windowView },
      ] : []),
    ]);
    const here = S.day === 3 ? (S.card ? "The boat leaves this afternoon, so I still have some time." : "There's another card on the floor.") : two ? (!S.card ? "There's a card on the floor. Someone must have pushed it under my door." : undone() ? "I still have to clean the bathroom, and then I can go and eat." : "I'm getting hungry. I should go to the canteen.") : S.has.map ? (S.has.magnifier && S.has.diary && S.has.note ? "I think I've looked at everything in this room." : "Someone must have lived here before me. They left some of their things behind.") : "This is my first morning in Pure Haven. It looks like someone left me a letter.";
    say(line || `<p>${here}${crop() && !S.has.map ? " Drag to look around." : ""}</p>`, next());
  }
  const next = () => (S.day > 1 && !S.card ? [["Pick up the card", card, true]] : S.day === 3 ? lastStops() : S.day === 2 ? (!undone() ? [toCanteen(true)] : []) : !S.has.map ? [] : undone() ? [] : bedtime());
  const bedtime = () => [["Go to bed", night, !S.has.magnifier || lens.seen]];

  function letter() {
    const first = !S.has.map;
    open("Welcome to Pure Haven", `<div class="post"><div class="env"><div class="back"></div><div class="flap"><i></i><i></i></div><div class="slot"><div class="letter" inert>
      <div class="fold top"><h2>Welcome to Pure Haven</h2><p>You are safe here. Please read our hygiene standards before you begin.</p></div>
      <div class="fold mid"><p><b>Cleanliness is health.</b> All bacteria are a threat.</p><p><b>Follow the routine.</b> Finish the cleaning task of the day.</p><p><b>Safety first.</b> Food, clothes and rooms are sanitised three times.</p></div>
      <div class="fold end"><p>Breaking these rules may affect your health score. Stay pure, for yourself and for the community.</p><p><i>Today's task: the bathroom</i></p></div></div></div><div class="pocket"></div><button type="button" class="seal" aria-label="Open the letter"><i></i></button></div></div>`, null, "letter");
    const post = $("popBody").firstElementChild, seal = post.querySelector(".seal");
    // Sealed until it is clicked. Closing it before that leaves the letter unread.
    const read = () => {
      if (!first) return bedroom();
      give("map", "history"); if (crop()) look = toward({ x: 1150, y: 640 }); bedroom("<p>There was a map in the envelope, and a folder for keeping track of my scores. I think the last guest left some things in this room too.</p>");
    };
    seal.onclick = () => { after = read; seal.disabled = true; post.classList.add("opening"); };
    post.addEventListener("animationend", (e) => {
      if (e.animationName !== "pullOut") return;
      post.classList.replace("opening", "opened"); post.querySelector(".letter").inert = false;
      $("pop").focus({ preventScroll: true });
    });
    seal.focus({ preventScroll: true });
  }
  function drawer() {
    if (S.has.magnifier) return bedroom("<p>I already took the magnifying glass. There's nothing else in the drawer.</p>");
    give("magnifier"); bedroom("<p>I found a magnifying glass. I'll keep it with me in case I need it.</p>");
    actions.append(button(["Look at my hand", () => tool("magnifier"), true]));
  }
  function pillow() {
    if (S.has.note) return bedroom("<p>I already checked under the pillow. There's nothing else here.</p>");
    find("note", bedroom);
  }
  function shelf() {
    if (S.has.diary) return bedroom("<p>All the other books are the same one. It's called <em>A Clean Life</em>.</p>");
    give("diary"); bedroom("<p>I found a diary between the books. Most of the pages have been torn out.</p>");
    actions.append(button(["Open it", () => tool("diary"), true]));
  }
  function windowView() {
    if (S.day > 1) S.looked = true;
    bedroom(S.day === 3 ? "<p>The people in green are still cleaning the path. One of them looked up and waved at me.</p>" : S.day === 2 ? "<p>The people in green are out there again, cleaning the same path as yesterday.</p>" : "<p>There are people outside in green uniforms, cleaning the path. They haven't stopped since I got here.</p>");
    camera("photo");
  }

  function backToRoom(line) {
    shot = { type: "look" }; active = null; document.body.classList.remove("is-wiping"); hud(); reflect();
    const list = MARKS.filter((m) => !m.state);
    setSpots([...list.map((m) => ({ ...m, go: () => approach(m) })), ...(MARKS[0].state ? [{ label: "Look in the mirror", x: 215, y: 262, seen: S.looked2, go: mirror }] : []), ...(S.has.p2 ? [] : [{ label: "Behind the door", x: 640, y: 690, go: () => find("p2", backToRoom) }])]);
    if (list.length) {
      if (crop()) look = { x: toward(list[0]).x, y: list[0].key === "mirror" ? -.25 : .3 };
      return say(line || `<p>${list.length === 1 ? "There's only one mark left." : list.length === 2 ? "There are still two marks left." : "I can see three marks in here."}</p>`, S.day === 3 ? lastStops() : S.day === 2 ? [toCanteen()] : []);
    }
    const end = S.left ? "That's enough for the bathroom today." : "I've finished cleaning the bathroom, and it looks perfect.";
    if (S.day === 3) return say("<p>I'm done in here. The boat leaves this afternoon, so I still have some time.</p>", lastStops());
    if (S.day === 2) return say(`<p>${end} I can go and eat now.</p>`, [toCanteen(true)]);
    if (S.has.magnifier) say(`<p>${end} ${S.wiped ? "My hands feel really dry, though." : "My hands feel fine."}</p>`, [["Look at my hand", () => tool("magnifier"), !lens.seen], ...bedtime()]);
    else say(`<p>${end} I still haven't checked the drawer by the bed.</p>`, [["Back to the bedroom", () => travel("bedroom"), true], ["Go to bed", night]]);
  }
  function approach(m) {
    setSpots([]); shot = { type: "mark", ...m }; active = m; hud();
    document.body.classList.add("is-wiping"); moveCloth(vw() * .68, vh() * .36);
    say(`<p>${m.find}</p><p>Rub it to wipe it off.</p>`, [["Leave it", () => {
      m.state = "left"; S.left++; active = null; document.body.classList.remove("is-wiping");
      change(LEAVE(), `I left the ${m.key}`);
      say("<p>I decided not to clean it, but now I can't stop thinking about it.</p>", [["Stay a moment", () => stay(m), true], ["Step back", () => backToRoom("<p>I walked away, but I couldn't help looking back at it.</p>")]]);
    }]]);
  }
  // Nothing to do here and nothing to get right. Leaving is always one click away.
  let staying = 0;
  function stay(m) {
    const me = ++staying, ease = EASE[S.left - 1], steps = [
      "I really want to clean it. I'll just stand here for a minute first.",
      "I'm still looking at it, but I'm not quite as nervous as I was.",
      ease > 1 ? "The mark is still there, but I feel a bit calmer now." : "I still feel uncomfortable about it. Never mind, I'll leave it for now."];
    const out = [["Step back", () => { if (me === staying) staying++; backToRoom(); }]];
    const step = (i) => {
      if (me !== staying) return;
      say(`<p>${steps[i]}</p>`, out);
      if (i > 0 && i <= ease) change({ anxiety: -share() / 2 });
      if (i < 2) { const on = () => ($("quiet").hidden ? step(i + 1) : setTimeout(on, 500)); setTimeout(on, STAY); }
      else { S.stayed++; S.log.push({ what: `I waited by the ${m.key}`, ...S.stats }); }
    };
    step(0);
  }
  function wiped(m) {
    if (m === RING) return tableDone();
    m.state = "wiped"; S.wiped++; m.again = 0; active = null;
    document.body.classList.remove("is-wiping"); reflect();
    change(WIPE(), `I cleaned the ${m.key}`);
    choose(m, m.done);
  }
  function choose(m, line) {
    const buttons = [["Step back", () => backToRoom(), true]];
    if (m.again < AGAIN.length) buttons.push(["Wipe it again", () => {
      // The mark is already gone. Only the feeling is left.
      say("<p>Rub it again.</p>"); active = m; m.rub = 0; document.body.classList.add("is-wiping");
    }]);
    say(`<p>${line}</p>`, buttons);
  }
  function wipedAgain(m) {
    active = null; document.body.classList.remove("is-wiping"); S.extra++;
    change(OVER, `I cleaned the ${m.key} again`);
    choose(m, AGAIN[m.again++]);
  }

  // How much has been cleaned so far: 0 is the face that arrived, 3 is three full days of cleaning.
  const worn = () => { const d = (o) => o.wiped / (4 - o.day) + Math.min(.5, o.extra * .25); return Math.min(3, Math.round([...(S.past || []), S].reduce((n, o) => n + d(o), 0))); };
  const MIRROR = [
    ["I look the same as when I got here. My hair's a mess, but it always is.", "I look a bit tired today, but that's still me.", "I haven't slept much, but that's still me."],
    ["I look a bit pale. It's probably just the light in here.", "I look paler than yesterday. I thought coming here would make me look better.", "I look pale. I should probably get some sun."],
    ["", "Has my hair always been this thin? And my skin looks a bit purple.", "Has my hair always been this thin? And my skin looks a bit purple."],
    ["", "", "I didn't recognise myself for a second. I look just like the people in the canteen."],
  ];
  function reflect() { document.body.dataset.worn = worn(); $("me").src = `assets/mirror-${worn()}.webp`; }
  function mirror() {
    setSpots([]); shot = { type: "mark", x: 215, y: 250, w: 230, h: 170, max: 2.1 }; hud(); S.looked2 = true;
    say(`<p>${MIRROR[worn()][S.day - 1] || MIRROR[worn()][2]}</p>`, [["Step back", () => backToRoom(), true]]);
  }

  function night() { staying++; through(sleep); }
  function sleep() {
    staying++; who(""); shot = { type: "look" }; scene("night"); look = { x: .1, y: .3 }; snap(); setSpots([]);
    if (S.day === 2) {
      const lines = [S.met ? "When I took my shoes off, there was still some sand in them." : "I can hear the waves from my bed.",
        S.meal === "together" ? "It was nice to have someone to eat with today." : S.wiped === 2 ? "The bathroom's clean, but I still went to check it one more time before bed." : ""].filter(Boolean);
      say(`<h2>Night</h2>${lines.map((l) => `<p>${l}</p>`).join("")}<div id="chart"></div><p>I heard there's a boat leaving from the dock tomorrow.</p>`, [["Sleep", wakeAgain, true]]);
      return chart($("chart"));
    }
    const line = S.wiped === 0 ? (S.stayed ? "I thought about the marks once or twice in bed, and then I started thinking about something else." : "I can't fall asleep. I keep thinking about the marks in the bathroom.")
      : S.left ? "I cleaned some of the marks today, but I keep thinking about the ones I left."
      : S.extra ? "The bathroom is so clean now, I can finally sleep. My hands are really dry, though."
      : "The bathroom is so clean now, I can finally sleep. Today was a good day.";
    say(`<h2>Night</h2><p>${line}</p>`, [["Sleep", () => through(morning), true]]);
  }
  // Relief does not last: every wipe raises where the next day starts. Staying lowers it a little.
  function morning() {
    const from = clamp(START.anxiety + S.wiped / 3 + S.extra * .25 - S.stayed / 3, 0, 10);
    change({ anxiety: from - S.stats.anxiety }, "I woke up the next morning");
    scene("morning"); snap();
    const line = from > START.anxiety ? "I remember this place being so clean last night. So why do I keep looking at the tap, the door handle and the light switch this morning?"
      : from < START.anxiety ? "I'd been awake for a while before I remembered the marks in the bathroom."
      : "I woke up feeling the same way I did yesterday.";
    say(`<h2>The next morning</h2><p>${line}</p><div id="chart"></div>`, [["Get up", wakeUp, true], ["Play day 1 again", title]]);
    chart($("chart"));
  }

  /* ---------- Exit: a quiet place first, then the question ---------- */
  // Closed until someone opens it, and never shown at the end of the day: it is an offer, not a verdict on how they played.
  const help = () => !HELP.length ? "" : `<details class="help"><summary class="soft">Want to talk to someone?</summary>
    <p>If something in the game stayed with you and you'd like to talk about it, you can reach someone here.</p>
    <ul>${HELP.map((h) => `<li><b>${h.name}</b> ${[h.phone && `<a href="tel:${h.phone.replace(/[^+\d]/g, "")}">${h.phone}</a>`, h.link && `<a href="${h.link}" target="_blank" rel="noopener">Website</a>`, h.hours].filter(Boolean).join(" \u00b7 ")}</li>`).join("")}</ul></details>`;
  const around = ["view", "spots", "way", "hud", "panel", "veil"];
  let before = null;
  function calm(on) {
    around.forEach((id) => { $(id).inert = on; });
    $("quiet").hidden = !on; $("exit").hidden = on; document.body.classList.toggle("is-quiet", on); hush();
  }
  function exit() {
    before = document.activeElement; drag = last = null; calm(true);
    quietly("<p>You can stay here for as long as you like. The game is paused.</p>", [["Back to the game", back], ["Stop playing", stop]]);
  }
  function quietly(html, buttons) {
    $("quietText").innerHTML = html; $("quietActions").replaceChildren(...buttons.map(button)); $("quietHelp").innerHTML = help(); $("quiet").focus({ preventScroll: true });
  }
  function back() {
    calm(false);
    if (before && before.isConnected && before !== document.body) before.focus({ preventScroll: true }); else panel.focus({ preventScroll: true });
  }
  // Nothing is lost by stopping, and nobody is asked why.
  function stop() {
    quietly("<h2>Thanks for playing</h2>", [["Back to the title", () => { staying++; after = null; close(); calm(false); title(); }], ["Back to the game", back]]);
  }
  $("exit").onclick = exit;

  /* ---------- Sound: only the sea, made here from filtered noise ---------- */
  let ac = null, master = null, sound = true, level = 0;
  function setSound(on) { sound = on; if (on) wakeSound(); fade(); }
  const fade = () => { if (ac) master.gain.setTargetAtTime(sound ? level : 0, ac.currentTime, sound && level > master.gain.value ? 4 : 1.2); };
  function sea(name) { level = { beach: .09, sit: .16, dock: .05, tree: .04 }[name] || (name === "end" && document.body.dataset.end !== "canteen" ? .06 : 0); fade(); }
  function wakeSound() {
    if (ac || !window.AudioContext) return;
    ac = new AudioContext(); master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
    const buf = ac.createBuffer(1, ac.sampleRate * 5, ac.sampleRate), d = buf.getChannelData(0); let b = 0;
    for (let i = 0; i < d.length; i++) { b = (b + .03 * (Math.random() * 2 - 1)) / 1.03; d[i] = b * 6; }
    // Two slow swells that never line up, and a steady breath of wind behind them.
    [[480, .07, .5, .2], [900, .046, .14, .07], [260, 0, .2, 0]].forEach(([f, speed, base, swing]) => {
      const n = ac.createBufferSource(), low = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = buf; n.loop = true; n.playbackRate.value = .8 + f / 4000; low.type = "lowpass"; low.frequency.value = f; g.gain.value = base;
      if (speed) { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = speed; a.gain.value = swing; o.connect(a).connect(g.gain); o.start(); }
      n.connect(low).connect(g).connect(master); n.start();
    });
  }
  addEventListener("click", () => { if (sound) { wakeSound(); fade(); } }, true);
  const hush = () => { if (ac) (document.hidden || !$("quiet").hidden ? ac.suspend() : ac.state === "suspended" && (master.gain.cancelScheduledValues(0), master.gain.value = 0, ac.resume().then(fade))); };
  document.addEventListener("visibilitychange", hush);

  /* ---------- Pop-ups ---------- */
  const NOTE = `<div class="note"><p>They told me that numbers represent everything. As long as they stay balanced, I can live like a normal person.</p>
    <p><b>Anxiety:</b> the more anxious I am, the more I want to scrub everything until it shines.</p>
    <p><b>Health:</b> the healthier I am, the better I can resist those invisible enemies.</p>
    <p><b>Cleanliness:</b> I believed the cleaner I was, the better.</p>
    <p>Maybe you'll even live longer and better than me.</p></div>`;
  let after = null, opener = null;
  function open(name, html, then, kind = "") {
    if ($("veil").hidden) opener = document.activeElement;
    after = then || null; $("pop").setAttribute("aria-label", name); $("pop").dataset.kind = kind; $("popBody").innerHTML = html;
    $("veil").hidden = false; $("veil").scrollTop = 0; document.body.classList.add("has-pop"); $("pop").focus({ preventScroll: true });
  }
  function close() {
    if ($("veil").hidden) return;
    const then = after; after = null; $("veil").hidden = true; document.body.classList.remove("has-pop");
    if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    if (then) then();
  }
  $("popClose").onclick = close;
  $("veil").onclick = (e) => { if (e.target === $("veil") || e.target === $("pop") || e.target === $("popBody")) close(); };
  $("pop").addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const all = [...$("pop").querySelectorAll("button:not([disabled])")], a = all[0], z = all[all.length - 1];
    if (e.shiftKey && (document.activeElement === a || document.activeElement === $("pop"))) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  document.querySelectorAll("[data-tool]").forEach((b) => { b.onclick = () => { b.classList.remove("new"); tool(b.dataset.tool); }; });

  function tool(k, at) {
    const body = $("popBody");
    if (k === "history") { open("History", '<h2>Today so far</h2><div id="chart"></div>'); chart($("chart")); }
    if (k === "magnifier") {
      const used = S.wiped + S.left > 0;
      open("My hand", `<div class="glass"><img src="assets/magnifier.webp" alt=""><canvas id="lens" width="670" height="634" role="img" aria-label="Good and bad germs on my skin"></canvas></div>
        <div class="versus"><span><img src="assets/good-green.webp" alt="">Defenders</span><div><i></i></div><span>Destroyers<img src="assets/bad-red.webp" alt=""></span></div>
        <p id="lensText"></p>${used ? '<div class="actions pair"><button type="button" data-m="1">This morning</button><button type="button" data-m="">Now</button></div>' : ""}`,
        S.day === 1 && used && !undone() ? () => (document.body.dataset.scene === "bathroom" ? backToRoom() : bedroom()) : null);
      lg = $("lens").getContext("2d"); if (used) lens.seen = !undone();
      const show = (morning) => {
        lens.morning = morning; const n = morning ? S.dawn : alive();
        body.querySelector(".versus i").style.setProperty("--v", n.good + n.bad ? n.good / (n.good + n.bad) : .5);
        $("lensText").textContent = morning ? (S.day > 1 && S.dawn.good < 9 ? "This is what my hand looked like this morning. There aren't as many green ones as there were on my first day." : "This is what my hand looked like this morning. The green ones seem to be keeping the others away.")
          : S.wiped === 0 ? "My hand looks the same as it did this morning."
          : S.extra ? "There are hardly any green ones left, and my skin is so dry." : "I thought I was only washing off the bad ones, but a lot of the green ones are gone too.";
        body.querySelectorAll("[data-m]").forEach((b) => b.setAttribute("aria-pressed", String(!!b.dataset.m === morning)));
      };
      body.querySelectorAll("[data-m]").forEach((b) => { b.onclick = () => show(!!b.dataset.m); });
      show(!used);
    }
    if (k === "map") {
      const here = document.body.dataset.scene;
      const PLACES = [["Bedroom", "bedroom", 22, 40], ["Bathroom", "bathroom", 33, 60], ["Canteen", "canteen", 75, 45], ["Beach", "beach", 86, 27], ["Memory Room", "memory", 77, 77], ["Dock", "dock", 10, 53], ["Notice board", "board", 47, 88], ["Hallway", "hallway", 15, 76], ["Tree", "tree", 24, 25]];
      const able = ["bedroom", "bathroom", ...(!S.card ? [] : S.day === 2 ? ["hallway", "canteen", ...(S.out ? ["board", "tree", "beach"] : [])] : S.day === 3 ? ["hallway", "board", "tree", "memory", "dock"] : [])];
      const go = PLACES.filter((p) => able.includes(p[1])), shut = PLACES.filter((p) => !able.includes(p[1])).map(([n, , x, y]) => [n, x, y]), frank = S.day === 2 && S.met ? "beach" : S.day === 3 && S.past[1].met ? "dock" : "", name = { memory: "Memory Room", board: "notice board" }[here] || here;
      open("Map", `<div class="map"><img src="assets/map.webp" alt="">${go.map(([n, p, x, y]) => `<button type="button" data-go="${p}" ${p === here ? 'aria-current="true"' : ""} style="left:${x}%;top:${y}%"><i></i>${n}${p === frank ? '<img class="here" src="assets/photo-frank.webp" alt="Frank is here">' : ""}</button>`).join("")}${shut.map(([n, x, y]) => `<span style="left:${x}%;top:${y}%">${n}</span>`).join("")}</div>
        <p>I'm ${["beach", "dock", "board", "tree"].includes(here) ? "at" : "in"} the ${name} right now. ${S.day > 1 ? (shut.length ? "The other places aren't open right now." : "") : "I can't go to the rest of the island until after day 1."}</p>`);
      body.querySelectorAll("[data-go]").forEach((b) => { b.onclick = () => { close(); if (b.dataset.go !== here) travel(b.dataset.go); }; });
    }
    if (k === "diary") {
      const shots = Object.entries(PHOTOS).map(([key, [src, name, day]], n) => (key === "island" || S.has[key] ? `<figure><img src="assets/${src}.webp" alt=""><figcaption>2025042${day - 1} ${name}</figcaption></figure>` : `<figure class="empty"><div></div><figcaption>&nbsp;</figcaption></figure>`));
      const two = (n) => `<div class="album">${shots[n]}${shots[n + 1]}</div>`;
      const leaves = [
        ['<div class="cover"><b>2025</b><svg viewBox="0 0 100 90"><path d="M50 82C18 58 8 44 8 28 8 6 38 2 50 24 62 2 92 6 92 28c0 16-10 30-42 54Z"/></svg></div>', '<div class="cloth"></div>'],
        [two(0), two(2)], [two(4), two(6)],
      ];
      const bits = Object.entries(PAGES).filter(([key]) => S.has[key]).map(([key, { name, at: [x, y, wide, tall], cut }]) => `<span class="bit" style="left:${x}%;top:${y}%;width:${wide}%;height:${tall}%"><button type="button" data-page="${key}" aria-label="Read the page from ${name}" style="clip-path:polygon(${cut})">${name}</button></span>`).join("");
      open("Diary", `<div class="book"><div class="tabs"><button type="button" data-to="1">Photos</button><button type="button" data-to="5">Memory</button></div><div class="spread"><div class="face base"><img class="frag" src="assets/fragments.webp" alt="Outlines of the missing pages">${bits}</div>${leaves.map(([a, b]) => `<div class="leaf"><div class="face front">${a}</div><div class="face back">${b}</div></div>`).join("")}</div></div>
        <div class="turn"><button type="button" class="soft" aria-label="Previous page">\u2190</button><button type="button" class="soft" aria-label="Next page">\u2192</button></div>`);
      // 0 is the closed cover. Then one number per page: odd pages on the right, even on the left.
      const book = body.querySelector(".book"), leaf = [...body.querySelectorAll(".leaf")], [prev, more] = body.querySelectorAll(".turn button"); let p = 0;
      const show = (n) => {
        p = clamp(n, 0, 5); if (!narrow() && p && p % 2 === 0) p++;
        body.querySelectorAll("[data-to]").forEach((b) => b.classList.toggle("on", p > 0 && (b.dataset.to === "5") === (p === 5)));
        leaf.forEach((l, i) => { const over = p >= i * 2 + (i ? 0 : 1); l.classList.toggle("over", over); l.style.zIndex = over ? i + 1 : 9 - i; });
        book.dataset.side = p === 0 ? "cover" : p % 2 ? "right" : "left"; body.querySelector(".base").inert = p !== 5; prev.disabled = p === 0; more.disabled = p === 5;
      };
      const step = (d) => show(!narrow() && p ? (d > 0 ? p + 2 : p - 2 < 0 ? 0 : p - 2) : p + d);
      prev.onclick = () => step(-1); more.onclick = () => step(1);
      book.onclick = (e) => { const b = book.getBoundingClientRect(); step(e.clientX < b.left + b.width / 2 && p ? -1 : 1); };
      body.querySelectorAll("[data-to]").forEach((b) => { b.onclick = (e) => { e.stopPropagation(); show(+b.dataset.to); }; });
      body.querySelectorAll("[data-page]").forEach((b) => { b.onclick = (e) => { e.stopPropagation(); open("A torn page", paper(b.dataset.page), () => tool("diary", 5), "page"); }; });
      show(at || 0); if (!at) setTimeout(() => { if (book.isConnected && p === 0) show(1); }, still ? 0 : 650);
    }
    if (k === "settings") {
      open("Settings", '<h2>Settings</h2><div class="actions"><button type="button" id="motion"></button><button type="button" id="again">Start day 1 again</button>' + (S.day > 1 ? `<button type="button" id="again2">Start day ${S.day} again</button>` : "") + '<button type="button" id="soundOn"></button>' + "</div>" + help());
      const label = () => { $("motion").textContent = still ? "Motion: off" : "Motion: on"; };
      const hear = () => { $("soundOn").textContent = sound ? "Sound: on" : "Sound: off"; }; hear(); $("soundOn").onclick = () => { setSound(!sound); hear(); };
      label(); $("motion").onclick = () => { still = !still; document.body.classList.toggle("still", still); label(); };
      $("again").onclick = () => { after = null; staying++; close(); title(); };
      if ($("again2")) $("again2").onclick = () => { after = null; staying++; close(); through(DAYS[S.day]); };
    }
    $("pop").dataset.kind = k;
  }

  /* ---------- History: one curve per score, one stop per thing you did ---------- */
  const LINES = { anxiety: ["Anxiety", "#e0286f"], cleanliness: ["Cleanliness", "#c98a00"], health: ["Health", "#5f8a0c"] };
  function chart(box) {
    const log = S.log, small = narrow(), w = small ? 350 : 640, h = small ? 210 : 250, L = 14, R = small ? 98 : 116, T = 16, B = 16;
    const x = (i) => (log.length === 1 ? L : L + i * (w - L - R) / (log.length - 1)), y = (v) => T + (10 - v) / 10 * (h - T - B);
    const path = (k) => log.map((p, i) => (i ? `C${(x(i - 1) + x(i)) / 2} ${y(log[i - 1][k])} ${(x(i - 1) + x(i)) / 2} ${y(p[k])} ${x(i)} ${y(p[k])}` : `M${x(0)} ${y(p[k])}`)).join("");
    const last = log[log.length - 1], ends = Object.keys(LINES).map((k) => ({ k, y: y(last[k]) })).sort((a, b) => a.y - b.y);
    for (let i = 1; i < 3; i++) ends[i].y = Math.max(ends[i].y, ends[i - 1].y + 19);
    box.className = "chart";
    box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="My three scores across the day">
      ${[0, 5, 10].map((v) => `<path class="grid" d="M${L} ${y(v)}H${w - R}"/>`).join("")}<path class="now"/>
      ${Object.entries(LINES).map(([k, [, c]]) => `<path d="${path(k)}" stroke="${c}"/><circle data-k="${k}" r="6" fill="${c}"/>`).join("")}
      ${ends.map((e) => `<text x="${w - R + 13}" y="${e.y + 5}" fill="${LINES[e.k][1]}">${LINES[e.k][0]}</text>`).join("")}</svg>
      <div class="stops"><button type="button" aria-label="Earlier">\u2190</button><p aria-live="polite"></p><button type="button" aria-label="Later">\u2192</button></div>`;
    const svg = box.firstElementChild, [prev, more] = box.querySelectorAll("button"); let at = log.length - 1;
    const show = (i) => {
      at = clamp(i, 0, log.length - 1); const p = log[at], q = log[at - 1];
      svg.querySelectorAll("circle").forEach((c) => { c.setAttribute("cx", x(at)); c.setAttribute("cy", y(p[c.dataset.k])); });
      svg.querySelector(".now").setAttribute("d", `M${x(at)} ${T}V${h - B}`);
      const moves = q ? Object.keys(LINES).filter((k) => p[k] !== q[k]).map((k) => `${LINES[k][0]}\u00a0${p[k] > q[k] ? "\u25B2" : "\u25BC"}`).join("  ") : "Nothing has changed yet";
      box.querySelector("p").innerHTML = `<b>${p.what}</b>${moves}`;
      prev.disabled = !at; more.disabled = at === log.length - 1;
    };
    prev.onclick = () => show(at - 1); more.onclick = () => show(at + 1);
    svg.onpointerdown = svg.onpointermove = (e) => { const b = svg.getBoundingClientRect(); show(Math.round(((e.clientX - b.left) / b.width * w - L) / Math.max(1, x(1) - L))); };
    show(at);
  }

  /* ---------- Marks ---------- */
  let active = null;
  function makeStains() {
    $("stains").replaceChildren(...[...MARKS, RING].map((m) => {
      const c = document.createElement("canvas"); c.width = m.w; c.height = m.h; c.dataset.room = m.room || "bathroom";
      Object.assign(c.style, { left: m.x - m.w / 2 + "px", top: m.y - m.h / 2 + "px" });
      const g = c.getContext("2d", { willReadFrequently: true });
      const dab = (x, y, r, tone, o) => {
        o = Math.min(1, o * (m.dark || 1));
        const f = g.createRadialGradient(x, y, 0, x, y, r);
        f.addColorStop(0, `rgba(${tone},${o})`); f.addColorStop(.55, `rgba(${tone},${o * .6})`); f.addColorStop(1, `rgba(${tone},0)`);
        g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2);
      };
      // Dried drops: a pale middle and a darker, uneven edge. Soft on purpose, never grimy.
      const drop = (cx, cy, rx, ry) => {
        const p = Math.random() * 7, small = Math.min(rx, ry), edge = (a) => .9 + Math.sin(a * 3 + p) * .1 + Math.sin(a * 5 + p * 2) * .06;
        for (let i = 0; i < 26; i++) { const a = rand(0, 6.28), d = Math.sqrt(Math.random()) * .75; dab(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, small * .5, "176,112,96", .13); }
        for (let a = 0; a < 6.28; a += .07) dab(cx + Math.cos(a) * rx * edge(a), cy + Math.sin(a) * ry * edge(a), small * rand(.18, .32), "136,66,96", .11);
      };
      m.drops.forEach(([x, y, rx, ry]) => drop(x * m.w, y * m.h, rx * m.w, ry * m.h));
      if (m.ring) for (let a = 0; a < 6.28; a += .035) if (Math.sin(a * 2.3 + 1) > -.93) dab(m.w / 2 + Math.cos(a) * 42, m.h / 2 + Math.sin(a) * 13, rand(3.5, 6), "136,66,96", .2);
      // Grain, to match the paintings.
      const d = g.getImageData(0, 0, m.w, m.h);
      for (let i = 3; i < d.data.length; i += 4) d.data[i] *= rand(.72, 1.1);
      g.putImageData(d, 0, 0);
      m.g = g; m.c = c; m.total = amount(m); m.rub = 0; c.style.opacity = 1;
      return c;
    }));
  }
  function amount(m) {
    const d = m.g.getImageData(0, 0, m.w, m.h).data; let n = 0;
    for (let i = 3; i < d.length; i += 28) n += d[i];
    return n;
  }
  function wipeAt(sx, sy, dist) {
    const m = active; if (!m) return;
    const [x, y] = toStage(sx, sy), lx = x - (m.x - m.w / 2), ly = y - (m.y - m.h / 2);
    if (lx < -40 || ly < -40 || lx > m.w + 40 || ly > m.h + 40) return;
    if (dist > 2) for (let i = 0; i < 2; i++) foam.push({ x: sx + rand(-45, 45), y: sy + rand(-30, 30), r: rand(4, 13), t: 1 });
    if (m.state === "wiped") { m.rub += dist / cam.s; if (m.rub > 750) wipedAgain(m); return; }
    const r = Math.min(m.w, m.h) * .3, g = m.g, f = g.createRadialGradient(lx, ly, 0, lx, ly, r);
    f.addColorStop(0, "rgba(0,0,0,.2)"); f.addColorStop(.65, "rgba(0,0,0,.11)"); f.addColorStop(1, "rgba(0,0,0,0)");
    g.globalCompositeOperation = "destination-out"; g.fillStyle = f; g.fillRect(lx - r, ly - r, r * 2, r * 2);
    g.globalCompositeOperation = "source-over";
    if (++m.n % 6 === 0 || !m.n) { if (amount(m) < m.total * .12) { m.c.style.opacity = 0; wiped(m); } }
  }

  /* ---------- Pointer and keyboard ---------- */
  const cloth = $("cloth"); let last = null, drag = null;
  const moveCloth = (x, y) => { cloth.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${Math.sin(x / 40) * 9}deg)`; };
  view.addEventListener("pointerdown", (e) => {
    view.setPointerCapture(e.pointerId); last = [e.clientX, e.clientY]; moveCloth(...last);
    if (active) wipeAt(...last, 0);
    else if (shot.type === "look") { drag = { x: e.clientX, y: e.clientY, look: { ...look }, vx: 0, vy: 0, t: e.timeStamp }; document.body.classList.add("dragging"); }
  });
  view.addEventListener("pointermove", (e) => {
    moveCloth(e.clientX, e.clientY);
    if (active && last) {
      const dx = e.clientX - last[0], dy = e.clientY - last[1], dist = Math.hypot(dx, dy), n = Math.max(1, Math.ceil(dist / 26));
      for (let i = 1; i <= n && active; i++) wipeAt(last[0] + dx * i / n, last[1] + dy * i / n, dist / n);
      last = [e.clientX, e.clientY];
    } else if (drag) {
      const k = 2 / cam.s, was = { ...look }, gap = Math.max(8, e.timeStamp - drag.t); drag.t = e.timeStamp;
      look = { x: drag.look.x - (e.clientX - drag.x) * k / W, y: drag.look.y - (e.clientY - drag.y) * k / H };
      drag.vx = drag.vx * .6 + (look.x - was.x) / gap * .4; drag.vy = drag.vy * .6 + (look.y - was.y) / gap * .4;
    }
  });
  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { float.tx = (e.clientX / vw() * 2 - 1) * -7; float.ty = (e.clientY / vh() * 2 - 1) * -5; } });
  const up = () => { if (drag && !still) { look.x += drag.vx * 140; look.y += drag.vy * 140; } last = null; drag = null; document.body.classList.remove("dragging"); };
  view.addEventListener("pointerup", up); view.addEventListener("pointercancel", up);
  addEventListener("keydown", (e) => {
    if (!$("quiet").hidden) return;
    if (e.key === "Escape") return close();
    if (!$("veil").hidden) return;
    if (e.code !== "Space" || !active || e.target.closest("button")) return;
    e.preventDefault();
    const m = active;
    for (let i = 0; i < 6 && active; i++) { const p = toScreen(m.x + rand(-.42, .42) * m.w, m.y + rand(-.42, .42) * m.h); moveCloth(...p); wipeAt(...p, 40); }
  });
  addEventListener("resize", () => snap());

  /* ---------- Magnifier ---------- */
  const lens = { list: [], morning: true, seen: false }; let lg = null;
  const sprite = Object.fromEntries(["good-green", "bad-red", "bad-purple"].map((n) => { const i = new Image(); i.src = `assets/${n}.webp`; return [n, i]; }));
  // Soap takes both kinds, but the destroyers come back faster.
  const alive = () => ({ good: Math.max(0, S.dawn.good - S.wiped * 2 - S.extra), bad: S.dawn.bad - S.wiped });
  function germs() {
    lens.list = []; lens.seen = false;
    for (const kind of ["good", "bad"]) for (let i = 0; i < S.dawn[kind]; i++) {
      let p, tries = 0;
      do { const a = Math.random() * 7, d = Math.sqrt(Math.random()) * 250; p = { x: 335 + Math.cos(a) * d, y: 317 + Math.sin(a) * d }; }
      while (++tries < 80 && lens.list.some((o) => Math.hypot(o.x - p.x, o.y - p.y) < 92));
      lens.list.push({ ...p, kind, n: i, img: kind === "good" ? "good-green" : i % 3 ? "bad-red" : "bad-purple", r: rand(38, 54), p: Math.random() * 7, a: 1 });
    }
  }
  function drawLens(t) {
    const g = lg, sore = clamp((START.health - S.stats.health) / 3, 0, 1) * (lens.morning ? 0 : 1), left = lens.morning ? S.dawn : alive();
    const live = { good: lens.list.filter((o) => o.kind === "good" && o.n < left.good), bad: lens.list.filter((o) => o.kind === "bad" && o.n < left.bad) };
    lens.list.forEach((o) => { o.hit = 0; });
    const f = g.createLinearGradient(0, 0, 500, 634);
    f.addColorStop(0, "#f7cfae"); f.addColorStop(.5, "#f6bda6"); f.addColorStop(1, "#f3cdb9");
    g.fillStyle = f; g.fillRect(0, 0, 670, 634);
    [[150, 180, "255,226,160"], [520, 470, "240,150,160"], [470, 130, "214,222,180"], [190, 500, "250,170,150"]].forEach(([x, y, c]) => {
      const b = g.createRadialGradient(x, y, 0, x, y, 190); b.addColorStop(0, `rgba(${c},.6)`); b.addColorStop(1, `rgba(${c},0)`); g.fillStyle = b; g.fillRect(0, 0, 670, 634);
    });
    if (sore) { // dry, red skin
      g.fillStyle = `rgba(226,60,70,${sore * .34})`; g.fillRect(0, 0, 670, 634);
      g.strokeStyle = `rgba(255,240,230,${.35 + sore * .4})`; g.lineWidth = 3; g.lineCap = g.lineJoin = "round";
      CRACKS.slice(0, Math.ceil(sore * CRACKS.length)).forEach((c) => { g.beginPath(); c.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); });
    }
    lens.list.forEach((o) => {
      const on = o.n < left[o.kind]; o.a += ((on ? 1 : 0) - o.a) * (still ? 1 : 1 - Math.exp(-3 * dt));
      let x = o.x + (still ? 0 : Math.sin(t / 1300 + o.p) * 10), y = o.y + (still ? 0 : Math.cos(t / 1500 + o.p * 2) * 9);
      // The larger side does the pushing.
      const foes = live[o.kind === "good" ? "bad" : "good"], strong = o.kind === "good" ? left.good >= left.bad : left.bad > left.good;
      if (on && strong && foes.length && !still) {
        const foe = foes[o.n % foes.length], lunge = Math.max(0, Math.sin(t / 900 + o.p * 3)) ** 8, d = Math.hypot(foe.x - o.x, foe.y - o.y) || 1, go = Math.max(0, d - 70) * lunge * .8;
        x += (foe.x - o.x) / d * go; y += (foe.y - o.y) / d * go; foe.hit = Math.max(foe.hit, lunge);
      }
      const r = o.r * (.75 + o.a * .25) * (1 - .22 * (o.hit || 0));
      if (o.a < .98) { g.globalAlpha = (1 - o.a) * .75; g.strokeStyle = "#fff7ec"; g.lineWidth = 3; g.setLineDash([7, 9]); g.beginPath(); g.arc(x, y, o.r * .72, 0, 7); g.stroke(); g.setLineDash([]); }
      g.globalAlpha = o.a; const i = sprite[o.img]; if (i.complete && i.naturalWidth) { g.save(); g.translate(x, y); g.rotate(o.p + (still ? 0 : Math.sin(t / 2600 + o.p) * .3)); g.drawImage(i, -r, -r, r * 2, r * 2); g.restore(); }
      g.globalAlpha = 1;
    });
    g.fillStyle = grain; g.fillRect(0, 0, 670, 634);
  }
  const CRACKS = Array.from({ length: 16 }, () => { let x = rand(70, 600), y = rand(70, 560), a = Math.random() * 7; return Array.from({ length: 6 }, () => { const p = [x, y]; a += rand(-.8, .8); x += Math.cos(a) * 24; y += Math.sin(a) * 24; return p; }); });
  const grain = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 180; const g = c.getContext("2d"), d = g.createImageData(180, 180);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 24; }
    g.putImageData(d, 0, 0); return g.createPattern(c, "repeat");
  })();

  /* ---------- Loop ---------- */
  let foam = []; const bc = $("bubbles"), bg = bc.getContext("2d");
  let then = 0, dt = 0;
  function frame(t) {
    dt = Math.min(.1, (t - then) / 1000); then = t; aim();
    const k = still ? 1 : 1 - Math.exp((drag ? -22 : -4.2) * dt), f = still || active ? 0 : 1;
    float.x += (float.tx * f - float.x) * (1 - Math.exp(-1.8 * dt)); float.y += (float.ty * f - float.y) * (1 - Math.exp(-1.8 * dt)); for (const a in cam) cam[a] += (goal[a] - cam[a]) * k;
    stage.style.transform = `translate(${vw() / 2 - cam.x * cam.s + float.x}px,${vh() / 2 - cam.y * cam.s + float.y}px) scale(${cam.s})`;
    const edge = way.hidden ? [] : [vh() / 2 - 30, vh() / 2 + 30];
    spots.forEach((s) => {
      let [x, y] = toScreen(s.x, s.y); x += float.x; y += float.y; const el = s.el;
      const off = x < 14 || x > vw() - 14, half = el.firstChild.offsetWidth / 2 + 8;
      el.classList.toggle("off", off);
      if (off) { y = Math.min(y, panel.offsetTop - 34); while (edge.some((v) => Math.abs(v - y) < 42)) y -= 42; edge.push(y); }
      el.style.transform = `translate(${clamp(x, 24, vw() - 24)}px,${y}px)`;
      el.style.setProperty("--shift", (off ? 0 : clamp(x, half, vw() - half) - clamp(x, 24, vw() - 24)) + "px");
      el.style.setProperty("--dir", x < 14 ? "180deg" : "0deg");
    });
    if (bc.width !== vw() || bc.height !== vh()) { bc.width = vw(); bc.height = vh(); }
    bg.clearRect(0, 0, bc.width, bc.height);
    foam = foam.filter((b) => (b.t -= dt * 1.3) > 0);
    foam.forEach((b) => { b.y -= dt * 30; bg.globalAlpha = Math.min(1, b.t * 1.6); bg.fillStyle = "rgba(255,250,244,.75)"; bg.strokeStyle = "rgba(224,150,190,.9)"; bg.lineWidth = 1.5; bg.beginPath(); bg.arc(b.x, b.y, b.r, 0, 7); bg.fill(); bg.stroke(); });
    if (lg && lg.canvas.isConnected && !$("veil").hidden) drawLens(t);
    requestAnimationFrame(frame);
  }

  { // The same grain as the paintings, laid over the whole screen.
    const c = document.createElement("canvas"); c.width = c.height = 220; const g = c.getContext("2d"), d = g.createImageData(220, 220);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() > .5 ? 255 : 90; d.data[i] = v; d.data[i + 1] = v * .92; d.data[i + 2] = v * .9; d.data[i + 3] = Math.random() * 30; }
    g.putImageData(d, 0, 0); document.documentElement.style.setProperty("--grain", `url(${c.toDataURL()})`);
  }
  // Straight to a later day, as if everything had been cleaned on day 1 and half of it on day 2.
  const DAYS = { 2: dayTwo, 3: dayThree }, all = { map: true, history: true, magnifier: true, diary: true, note: true, photo: true, p2: true }, more = { ...all, p3: true, p4: true, p5: true, p6: true, ph_hall: true, ph_canteen: true, ph_board: true, ph_beach: true, ph_tree: true };
  const JUMP = DAYS[new URLSearchParams(location.search).get("day")] ? +new URLSearchParams(location.search).get("day") : 0;
  const one = { day: 1, wiped: 3, left: 0, extra: 0, stayed: 0 };
  if (JUMP) {
    starts[2] = { day: 2, past: [one], yesterday: { wiped: 3, left: 0, extra: 0, stayed: 0, mirror: true }, stats: { anxiety: 7, cleanliness: 6, health: 7 }, has: { ...all }, dawn: { good: 5, bad: 7 } };
    starts[3] = { day: 3, past: [one, { day: 2, wiped: 1, left: 1, extra: 0, stayed: 1, meal: "together", met: true, sat: true }], stats: { anxiety: 7, cleanliness: 6, health: 7 }, has: more, dawn: { good: 5, bad: 7 }, mirrors: true };
  }
  title(); snap(); requestAnimationFrame(frame);
})();
