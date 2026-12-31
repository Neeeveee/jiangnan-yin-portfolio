/* Portfolio guide. Suggested questions use the prepared ANSWERS below. `keys` are the words that lead to an answer.
   With AI_ENDPOINT set, typed questions go to the backend in worker/, and fall back to ANSWERS if it can't help.
   With AI_ENDPOINT empty, nothing typed here leaves the page. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else api.mount();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // The address of the published backend, such as "https://ask-meme.example.workers.dev". Empty means prepared answers only.
  const AI_ENDPOINT = "https://ask-meme.nevenayin.workers.dev";
  const AI_TIMEOUT = 18000;

  const ANSWERS = {
    best: {
      q: { en: "If I only look at one project, which one?", zh: "只看一个项目的话，看哪个？" },
      a: {
        en: "Bee Cue. It's my graduation project, a working website that helps beekeepers decide what to do when the weather, the flowers and the bees stop lining up. I designed it and built it, so you can see both sides of how I work.",
        zh: "看 Bee Cue。这是我的毕业设计，一个真正能用的网站。天气、花期和蜜蜂的活动对不上时，它帮养蜂人判断该怎么办。设计和开发都是我做的，所以两方面的能力都能看到。",
      },
      links: [["project-five.html", "Open Bee Cue", "查看 Bee Cue"]],
      keys: ["one project", "only", "best", "recommend", "favorite", "favourite", "start with", "which project", "strongest", "只看", "推荐", "最好", "最满意", "代表作", "哪个项目", "先看"],
    },
    beecue: {
      q: { en: "What did you do on Bee Cue?", zh: "你在 Bee Cue 里做了什么？" },
      a: {
        en: "I led the project and made the whole website: the system structure, the prediction logic, the interaction, the charts and the front end. My teammates designed the ecological corridor and the hive sensing. The prediction starts from ecological rules, and a machine learning step corrects it. On 706 historical samples, that cut the average error by about 19%. It still needs testing across more seasons and sites.",
        zh: "我是项目负责人，整个网站都是我做的，包括系统架构、预测逻辑、交互、数据图表和前端。生态廊道和蜂箱传感由队友负责。预测先按生态规则计算，再用机器学习修正。在 706 条历史数据上，平均误差降低了约 19%，不过还需要更多季节和地点来验证。",
      },
      links: [["project-five.html", "Open Bee Cue", "查看 Bee Cue"]],
      keys: ["bee cue", "beecue", "bee", "bees", "beekeeper", "beekeeping", "hive", "prediction", "machine learning", "graduation project", "蜜蜂", "养蜂", "蜂", "预测", "机器学习", "毕业设计", "毕设"],
    },
    ai: {
      q: { en: "How do you use AI in your work?", zh: "你在工作里怎么用 AI？" },
      a: {
        en: "In two ways. In Bee Cue, AI is part of the product: beekeepers compare a few strategies first, then ask an assistant about the one they opened, so the decision stays with them. In He Said It's Clean, AI helped me build: I directed the browser version and Claude Code wrote the code.",
        zh: "主要有两种。在 Bee Cue 里，AI 是产品的一部分：养蜂人先比较几个方案，再就打开的方案向助手提问，最后还是由他们自己决定。做《He Said It's Clean》时，AI 帮我开发：网页版由我主导，代码是 Claude Code 写的。",
      },
      links: [["project-five.html", "Open Bee Cue", "查看 Bee Cue"], ["project-four.html", "Open He Said It's Clean", "查看 He Said It's Clean"]],
      keys: ["ai", "artificial intelligence", "claude", "chatgpt", "gpt", "llm", "assistant", "vibe coding", "人工智能", "大模型", "助手"],
    },
    pets: {
      q: { en: "What is From the Pet's Perspective?", zh: "From the Pet's Perspective 是什么项目？" },
      a: {
        en: "It's a vet clinic planned around how animals experience a visit. I started from a hospital trip with my own two French bulldogs and talked to three pet owners. Cats and dogs get separate routes, the waiting bench has a sheltered spot for each pet, and a display on the operating-room window tells owners what's going on. It's a design proposal and hasn't been built.",
        zh: "这是一个从动物感受出发设计的宠物医院。起点是我带自己的两只法斗去看病，之后又访谈了三位主人。猫和狗走不同的路线，等候的长椅给每只宠物留了能躲的位置，手术室窗上的屏幕会告诉主人里面正在做什么。这是设计方案，没有实际建成。",
      },
      links: [["project-pets.html", "Open the project", "查看项目"]],
      keys: ["pet", "pets", "pet's", "pet's perspective", "vet", "veterinary", "clinic", "hospital", "dog", "dogs", "cat", "cats", "animal", "bulldog", "service design", "spatial", "宠物", "医院", "动物", "狗", "猫", "法斗", "服务设计", "空间"],
    },
    coralline: {
      q: { en: "How does Coralline work?", zh: "Coralline 是怎么工作的？" },
      a: {
        en: "Coralline is an air purifier concept for public restrooms. A sensor reads the air and turns the fan on and off, so cleaning staff don't have to. Each unit holds either a filter or an aloe planter. I built two working prototypes, one with the filter and fan and one with the Arduino circuit. I haven't measured how well it cleans the air yet.",
        zh: "Coralline 是给公共卫生间设计的空气净化器概念。传感器检测空气，自动开关风扇，不用保洁员操心。每台机器里可以装滤芯，也可以装芦荟种植芯。我做了两个能运行的原型：一个是滤芯加风扇，一个是 Arduino 传感电路。净化效果目前还没有测量过。",
      },
      links: [["project-sanitation.html", "Open Coralline", "查看 Coralline"]],
      keys: ["coralline", "coral", "purifier", "air", "restroom", "toilet", "arduino", "sensor", "hardware", "filter", "physical", "connected device", "iot", "净化", "空气", "卫生间", "厕所", "传感器", "硬件", "滤芯", "珊瑚"],
    },
    clean: {
      q: { en: "What is He Said It's Clean about?", zh: "He Said It's Clean 讲的是什么？" },
      a: {
        en: "It's a story game about people who clean more than they want to. You play Finn, who spends three days on an island where being clean is the only rule. Cleaning calms him down every time, and every time it costs him some health. You can play it in the browser in about 10 minutes.",
        zh: "这是一个剧情游戏，讲的是那些停不下来、总在清洁的人。你扮演 Finn，在一座只要求干净的岛上住三天。每次清洁都能让他平静下来，但也会损失一点健康。浏览器里就能玩，大约 10 分钟。",
      },
      links: [["play/clean/index.html", "Play the game", "开始试玩"], ["project-four.html", "Read how I made it", "看看制作过程"]],
      keys: ["he said it's clean", "he said its clean", "clean", "cleaning", "game", "games", "finn", "frank", "play", "ocd", "twine", "unity", "游戏", "清洁", "洁癖", "强迫", "干净", "试玩"],
    },
    background: {
      q: { en: "What's your background?", zh: "你的教育背景是什么？" },
      a: {
        en: "I studied Art & Technology at the China Academy of Art, in a joint program with L'École de design Nantes Atlantique. Since September 2026 I've been at the University of Washington for a master's in Technology Innovation, on the Connected Devices track. I expect to finish in June 2028.",
        zh: "本科在中国美术学院读艺术与科技，是和法国南特大西洋设计学院合办的项目。2026 年 9 月开始在华盛顿大学读 Technology Innovation 硕士，方向是 Connected Devices，预计 2028 年 6 月毕业。",
      },
      links: [["resume.pdf", "Open resume", "打开简历"]],
      keys: ["background", "education", "study", "studied", "school", "university", "college", "degree", "master", "graduate", "graduating", "uw", "gix", "washington", "china academy of art", "who are you", "about you", "yourself", "背景", "学校", "大学", "专业", "硕士", "本科", "学历", "教育", "毕业", "你是谁", "介绍一下", "自我介绍"],
    },
    experience: {
      q: { en: "What work experience do you have?", zh: "你有哪些工作经历？" },
      a: {
        en: "In 2024 I was a UX design intern at Hongkang Information Technology in Hangzhou. I designed dashboards for print analytics and worked on the front end of a cloud-printing portal. Since June 2026 I've been mentoring design students part-time at Zhikemao Creative Design.",
        zh: "2024 年我在杭州的 Hongkang Information Technology 做 UX 设计实习，设计打印数据看板，也参与了云打印门户的前端开发。2026 年 6 月开始，我在 Zhikemao Creative Design 兼职指导学生做设计项目。",
      },
      links: [["resume.pdf", "Open resume", "打开简历"]],
      keys: ["experience", "work experience", "job", "jobs", "intern", "internship experience", "worked", "company", "career", "mentor", "resume", "cv", "经历", "经验", "实习经历", "公司", "工作过", "简历", "导师"],
    },
    skills: {
      q: { en: "What tools do you use?", zh: "你会用哪些工具？" },
      a: {
        en: "I design in Figma and Adobe Creative Suite, and model in Blender. I write HTML, CSS, JavaScript and Python, and use Arduino when something needs to work in real life. I've also used Unity and TouchDesigner.",
        zh: "设计用 Figma 和 Adobe 全家桶，建模用 Blender。代码会写 HTML、CSS、JavaScript 和 Python，需要做实物原型时用 Arduino。也用过 Unity 和 TouchDesigner。",
      },
      links: [],
      keys: ["tool", "tools", "skill", "skills", "software", "code", "coding", "program", "programming", "figma", "blender", "python", "javascript", "front end", "frontend", "工具", "技能", "软件", "代码", "编程", "前端", "会什么"],
    },
    testing: {
      q: { en: "How do you test your ideas?", zh: "你怎么测试自己的想法？" },
      a: {
        en: "I put something rough in front of people early. Members of a beekeeping cooperative walked through tasks in Bee Cue. Four people played He Said It's Clean as plain text before I drew anything. Two restroom cleaners looked at a model of Coralline and told me the plants would be a chore, so self-watering went into the plan.",
        zh: "我会尽早拿粗糙的版本给人试。Bee Cue 请养蜂合作社的成员按任务走了一遍。《He Said It's Clean》在画画面之前，先让四个人玩了纯文字版。Coralline 给两位保洁员看了实物模型，他们说照顾植物太麻烦，所以我把自动浇水加进了改进计划。",
      },
      links: [["project-five.html", "Bee Cue", "Bee Cue"], ["project-four.html", "He Said It's Clean", "He Said It's Clean"], ["project-sanitation.html", "Coralline", "Coralline"]],
      keys: ["test", "tests", "testing", "tested", "process", "research", "user research", "usability", "interview", "interviews", "feedback", "method", "测试", "流程", "调研", "研究", "用户", "访谈", "反馈", "方法", "验证"],
    },
    contact: {
      q: { en: "How can I work with you?", zh: "想合作的话怎么联系你？" },
      a: {
        en: "Email me at nevenayin@gmail.com. I'm happy to talk about internships, collaborations and design opportunities.",
        zh: "发邮件到 nevenayin@gmail.com 就好。实习、合作和设计相关的机会都可以聊。",
      },
      links: [["mailto:nevenayin@gmail.com", "Write an email", "写邮件"], ["resume.pdf", "Open resume", "打开简历"]],
      keys: ["contact", "email", "e-mail", "mail", "hire", "hiring", "available", "availability", "internship", "internships", "opportunity", "collaborate", "collaboration", "work with you", "work together", "reach", "linkedin", "联系", "邮箱", "邮件", "合作", "招聘", "实习机会", "找实习", "机会", "在找"],
    },
    hello: {
      a: { en: "Hi there! Ask me about any of the projects, or pick a question below.", zh: "你好！想了解哪个项目都可以问，也可以点下面的问题。" },
      keys: ["hi", "hello", "hey", "你好", "您好", "嗨", "哈喽"],
    },
    thanks: {
      a: { en: "You're welcome! Thanks for looking around.", zh: "不客气，谢谢你来看我的作品！" },
      keys: ["thanks", "thank you", "thx", "谢谢", "感谢", "多谢"],
    },
    robot: {
      a: {
        en: "I'm Meme, one of Nevena's two French bulldogs, in pixels. The answers were written ahead of time, so I'm not a live AI. If I can't help, email works better.",
        zh: "我是 Meme，Nevena 家两只法斗里的一只，这是我的像素版。回答都是提前写好的，不是实时 AI。我答不上来的，发邮件问会更快。",
      },
      keys: ["are you a robot", "are you real", "are you ai", "are you an ai", "bot", "chatbot", "robot", "机器人", "你是ai", "是真人", "真人", "meme", "who is meme", "your name", "叫什么"],
    },
    unknown: {
      a: {
        en: "I couldn't find an answer to that one. You can email nevenayin@gmail.com, or try one of these.",
        zh: "这个问题我没找到答案。可以发邮件到 nevenayin@gmail.com，或者看看下面这些。",
      },
      links: [["mailto:nevenayin@gmail.com", "Write an email", "写邮件"]],
      keys: [],
    },
  };

  const ORDER = ["best", "beecue", "ai", "pets", "coralline", "clean", "testing", "background", "experience", "skills", "contact"];
  const PAGE_FIRST = { "bee-cue-page": "beecue", "pets-page": "pets", "clean-page": "clean", "coralline-page": "coralline" };
  const VISIBLE = 3;

  // The only links an AI answer can show. The backend picks by name.
  const AI_LINKS = {
    beecue: ["project-five.html", "Open Bee Cue", "查看 Bee Cue"],
    pets: ["project-pets.html", "Open From the Pet's Perspective", "查看 From the Pet's Perspective"],
    coralline: ["project-sanitation.html", "Open Coralline", "查看 Coralline"],
    clean: ["project-four.html", "Open He Said It's Clean", "查看 He Said It's Clean"],
    play: ["play/clean/index.html", "Play the game", "开始试玩"],
    resume: ["resume.pdf", "Open resume", "打开简历"],
    email: ["mailto:nevenayin@gmail.com", "Write an email", "写邮件"],
  };

  const UI = {
    en: { launch: "Ask Meme", title: "Meme", note: "Prepared answers", aiNote: "AI answers, can be wrong", privacy: "What you type is sent to Claude, an AI by Anthropic, to write the answer. Please leave out private details.", thinking: "Meme is fetching an answer", close: "Close", panel: "Portfolio questions", greet: "Woof! I'm Meme, Nevena's French bulldog. Ask me something and I'll fetch you Nevena's answer.", aiGreet: "Woof! I'm Meme, Nevena's French bulldog. Ask me about Nevena's projects, studies or work.", more: (n) => `Show ${n} more`, placeholder: "Type a question", send: "Send" },
    zh: { launch: "问问 Meme", title: "Meme", note: "预设回答", aiNote: "AI 回答，可能有误", privacy: "你输入的问题会发给 Anthropic 的 AI（Claude）来回答，请不要写私人信息。", thinking: "Meme 正在去叼答案", close: "关闭", panel: "作品集问答", greet: "汪！我是 Meme，Nevena 家的法斗。想知道什么就问我，我去把 Nevena 的回答叼过来。", aiGreet: "汪！我是 Meme，Nevena 家的法斗。想了解 Nevena 的项目、学习或者工作经历，都可以问我。", more: (n) => `还有 ${n} 个问题`, placeholder: "输入你的问题", send: "发送" },
  };

  const normalize = (text) => String(text).toLowerCase().replace(/[’‘]/g, "'").replace(/[^\p{L}\p{N}']+/gu, " ").trim();

  /* Longer keywords say more about the question, so they weigh more. Latin words match whole words only. */
  function match(text) {
    const clean = normalize(text);
    if (!clean) return "unknown";
    const padded = ` ${clean} `;
    let best = "unknown";
    let bestScore = 0;
    Object.entries(ANSWERS).forEach(([id, answer]) => {
      let score = 0;
      answer.keys.forEach((key) => {
        const chinese = /\p{Script=Han}/u.test(key);
        const word = normalize(key);
        if (chinese ? clean.includes(word) : padded.includes(` ${word} `) || matchesBesideChinese(clean, word)) {
          score += chinese ? word.length * 3 : word.length + 2;
        }
      });
      // A greeting only counts when nothing else in the message matched.
      if (id === "hello" || id === "thanks") score = Math.min(score, 1);
      if (score > bestScore) { best = id; bestScore = score; }
    });
    return best;
  }

  /* A typed question that already has a prepared answer word for word, or is only a greeting, needs no AI. */
  function prepared(text) {
    const clean = normalize(text);
    if (!clean) return "unknown";
    const same = Object.keys(ANSWERS).find((id) => Object.values(ANSWERS[id].q || {}).some((q) => normalize(q) === clean));
    return same || ["hello", "thanks"].find((id) => ANSWERS[id].keys.some((key) => normalize(key) === clean)) || null;
  }

  /* "你怎么用AI做设计" has no spaces around the Latin word. */
  function matchesBesideChinese(clean, word) {
    if (!/\p{Script=Han}/u.test(clean)) return false;
    return ` ${clean.replace(/\p{Script=Han}+/gu, " ").replace(/ +/g, " ")} `.includes(` ${word} `);
  }

  /* Meme's face for the panel header, traced from a photo. One letter is one pixel; colours are in FILL. */
  const DOG = [
    "..OOOO.............KKKK.....",
    ".OGGGGO...........KKOKKKK...",
    "OGGPGGGO.........KKKKOOKKK..",
    "OGPPPGGOO.......OKKKKKOKKKK.",
    "OGPPPPGGO..OOOOOOOOKKKKOKKK.",
    ".OPPPPGGOOOWWWWWWWWWKKKOKKK.",
    ".OGPPPPGWWWWWKKKWWWWWKKKOKK.",
    "..OPPPPGWWWWWWKKWWWWWGGGGKK.",
    "..OGPPPWWWWWWWWWWWWWWWWEEGK.",
    "...OPPPWWWWWWWWWWWWWWWEHEEO.",
    "....OPPWWWWWWWWWWWWWWWEBBEGO",
    "....OGGWWWWWWWWWWWWWWWWEEWGO",
    ".....OOWWWWWWWWWWWWKKWWWWWGO",
    ".......OWWWWEEWWWKKGKGMWWWGO",
    ".......OWWWEHEEWWKKKKGMMMWOO",
    "........OWWEBBEWWMKKMMMMMGOO",
    "........OWWWEEWWMMMKMMKKMGO.",
    "........OSWWWWWMMMKKKKMMKGO.",
    ".........OSWWWWMMKMMMMMMMMO.",
    "..........OWWWWMKMMMMMMMWO..",
    "..........OSWWWMMMMMMWWWO...",
    "...........OOSWMMMMWWWOO....",
    ".............OOSSWWWWO......",
    "...............OOOOOO.......",
  ];
  const FILL = { K: "#211e1d", O: "#4a4441", G: "#8b8480", P: "#6d4a46", W: "#fffdf8", S: "#e2dacf", M: "#d6cec6", E: "#1c1110", B: "#6a3d27", H: "#ffffff" };

  function dogSvg() {
    const parts = { face: "", eyes: "" };
    DOG.forEach((row, y) => [...row].forEach((c, x) => {
      if (c === ".") return;
      const pixel = (fill) => `<rect x="${x}" y="${y}" width="1" height="1" fill="${fill}"/>`;
      if ("EBH".includes(c)) {
        parts.eyes += pixel(FILL[c]);
        // What shows during a blink: fur, with the brown row closing to a line.
        parts.face += pixel(c === "B" ? FILL.E : FILL.W);
      } else parts.face += pixel(FILL[c]);
    }));
    return `<svg class="ask-dog" viewBox="0 0 28 24" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><g>${parts.face}</g><g class="ask-dog__eyes">${parts.eyes}</g></svg>`;
  }

  /* Meme on the bottom edge of the window. Frames are numbered as in tools/meme-sprites.py.
     x and y are offsets from the corner where Meme lives, so both are zero or negative. */
  const LIVELY = 3; // strolls before a nap

  function createPet(node, sprite) {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let x = 0;
    let y = 0;
    let timer = 0;
    let raf = 0;
    let strolls = 0;
    let state = "";
    let busy = false; // the panel is open, so Meme stays put

    const random = (min, max) => min + Math.random() * (max - min);
    const widest = () => Math.max(0, window.innerWidth - node.offsetWidth - 40);
    // Project pages are for reading, so there Meme sits in the corner instead of walking over the text.
    const strollable = () => !document.body.classList.contains("case-nav-ready") && widest() > 90;
    const show = (frame) => sprite.style.setProperty("--frame", frame);
    const face = (right) => sprite.classList.toggle("is-right", right);
    const place = () => { node.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`; };
    const stop = () => { clearTimeout(timer); cancelAnimationFrame(raf); };

    const loop = (frames, ms, i = 0) => {
      show(frames[i % frames.length]);
      timer = setTimeout(() => loop(frames, ms, i + 1), ms);
    };

    const moveTo = (target, speed, frames, ms, done) => {
      stop();
      if (calm.matches || Math.abs(target - x) < 4) { x = target; place(); done(); return; }
      face(target > x);
      loop(frames, ms);
      let last = performance.now();
      const step = (now) => {
        const distance = Math.min(speed * Math.min(now - last, 200) / 1000, Math.abs(target - x));
        last = now;
        x += Math.sign(target - x) * distance;
        place();
        if (Math.abs(target - x) < 0.5) { x = target; stop(); done(); } else raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };

    const sit = () => {
      stop();
      state = "sit";
      face(x < -widest() / 2);
      show(9);
      if (calm.matches) return;
      const blink = (left) => {
        timer = setTimeout(() => {
          if (!left && !busy) { next(); return; }
          show(10);
          timer = setTimeout(() => { show(9); blink(Math.max(0, left - 1)); }, 140);
        }, random(1500, 3200));
      };
      blink(2);
    };

    const next = () => {
      if (strolls >= LIVELY) {
        state = "walk";
        moveTo(0, 70, [0, 1, 2, 3], 130, nap);
        return;
      }
      strolls += 1;
      if (!strollable()) { moveTo(0, 70, [0, 1, 2, 3], 130, sit); return; }
      state = "walk";
      const limit = -widest();
      const step = random(90, 280);
      let target = x + (Math.random() < 0.5 ? step : -step);
      if (target > 0 || target < limit) target = x + (target > 0 ? -step : step);
      moveTo(Math.min(0, Math.max(limit, target)), 70, [0, 1, 2, 3], 130, sit);
    };

    const nap = () => { stop(); state = "sleep"; face(false); loop([13, 14], 1100); };

    const pant = (ms) => {
      stop();
      state = "pant";
      if (calm.matches) { show(11); timer = setTimeout(sit, ms); return; }
      const end = performance.now() + ms;
      const beat = (i) => {
        if (performance.now() > end) { sit(); return; }
        show(11 + (i % 2));
        timer = setTimeout(() => beat(i + 1), 170);
      };
      beat(0);
    };

    const greet = () => {
      if (busy || state === "held" || state === "pant") return;
      strolls = 0;
      pant(1400);
    };
    const come = () => {
      strolls = 0;
      busy = true;
      state = "run";
      moveTo(0, 460, [4, 5, 6], 90, () => { face(false); pant(1200); });
    };
    const leave = () => { busy = false; sit(); };

    // Pick Meme up and put Meme down somewhere else.
    let grab = null;
    let dropped = false;
    node.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      dropped = false;
      grab = { id: event.pointerId, px: event.clientX, py: event.clientY, x, y };
      // Without this a fast drag leaves Meme behind.
      node.setPointerCapture(event.pointerId);
    });
    node.addEventListener("pointermove", (event) => {
      if (!grab || event.pointerId !== grab.id) return;
      const dx = event.clientX - grab.px;
      const dy = event.clientY - grab.py;
      if (state !== "held") {
        if (Math.hypot(dx, dy) < 6) return;
        stop();
        state = "held";
        // Meme may have walked on since the press, so carry on from the current spot.
        grab.x = x;
        grab.y = y;
        node.classList.add("is-held");
        show(15);
      }
      x = Math.min(0, Math.max(-widest(), grab.x + dx));
      y = Math.min(0, Math.max(node.offsetHeight - window.innerHeight + 30, grab.y + dy));
      place();
    });
    const release = () => {
      if (!grab) return;
      grab = null;
      if (state !== "held") return;
      dropped = true;
      node.classList.remove("is-held");
      state = "fall";
      const land = () => { y = 0; place(); strolls = 0; if (busy) come(); else pant(900); };
      if (calm.matches) { land(); return; }
      let speed = 0;
      let last = performance.now();
      const fall = (now) => {
        const t = Math.min(now - last, 50) / 1000;
        last = now;
        speed += 2600 * t;
        y += speed * t;
        if (y >= 0) land(); else { place(); raf = requestAnimationFrame(fall); }
      };
      raf = requestAnimationFrame(fall);
    };
    node.addEventListener("pointerup", release);
    node.addEventListener("pointercancel", release);
    node.addEventListener("lostpointercapture", release);
    node.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse" && !grab) greet(); });
    window.addEventListener("resize", () => { if (x < -widest()) { x = -widest(); place(); } });

    return {
      come, leave,
      speak: () => { if (state === "sit" || state === "pant") pant(1600); },
      // A drag ends in a click event too. That one should not open the panel.
      wasDropped: () => { const was = dropped; dropped = false; return was; },
    };
  }

  function mount() {
    const storageKey = "portfolio-ask";
    const language = () => (document.body.dataset.language === "zh" ? "zh" : "en");
    // On touch screens, focusing the field would pull up the keyboard over the answers.
    const finePointer = () => window.matchMedia("(pointer: fine)").matches;
    const el = (tag, className, text) => {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text) node.textContent = text;
      return node;
    };

    // The conversation follows the visitor from page to page, because answers link to other pages.
    let log = [];
    let open = false;
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey));
      if (Array.isArray(saved?.log)) log = saved.log.filter((turn) => turn && (typeof turn.ai === "string" || Object.hasOwn(ANSWERS, turn.id)));
      open = saved?.open === true && window.matchMedia("(min-width: 701px)").matches;
    } catch (_) { /* Works without storage. */ }
    const save = () => {
      try { sessionStorage.setItem(storageKey, JSON.stringify({ log: log.filter((turn) => !turn.pending), open })); } catch (_) { /* Works without storage. */ }
    };

    const pageClass = Object.keys(PAGE_FIRST).find((name) => document.body.classList.contains(name));
    const order = pageClass ? [PAGE_FIRST[pageClass], ...ORDER.filter((id) => id !== PAGE_FIRST[pageClass])] : ORDER;
    let showAll = false;
    // On this computer, use the backend started with `npm run dev` in worker/.
    const endpoint = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? "http://localhost:8787" : AI_ENDPOINT;
    let waiting = false;

    const rootNode = el("div", "ask");
    const launcher = el("button", "ask-launcher");
    launcher.type = "button";
    launcher.setAttribute("aria-controls", "ask-panel");
    const sprite = el("span", "ask-pet");
    launcher.append(sprite);
    const launcherLabel = el("span", "ask-launcher__label");
    launcher.append(launcherLabel);

    const panel = el("section", "ask-panel");
    panel.id = "ask-panel";
    panel.setAttribute("role", "dialog");
    const head = el("div", "ask-head");
    head.innerHTML = dogSvg();
    const titles = el("div", "ask-head__text");
    const title = el("strong");
    const note = el("span");
    titles.append(title, note);
    const close = el("button", "ask-close");
    close.type = "button";
    close.innerHTML = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>';
    head.append(titles, close);

    const body = el("div", "ask-body");
    body.tabIndex = -1;
    const messages = el("div", "ask-messages");
    messages.setAttribute("role", "log");
    const choices = el("div", "ask-choices");
    body.append(messages, choices);

    const form = el("form", "ask-form");
    const input = el("input");
    input.type = "text";
    input.maxLength = 200;
    input.autocomplete = "off";
    const send = el("button");
    send.type = "submit";
    form.append(input, send);
    panel.append(head, body, form);
    rootNode.append(panel, launcher);
    const pet = createPet(launcher, sprite);

    const nodes = new WeakMap();
    const turnNode = (turn) => {
      const lang = language();
      const answer = ANSWERS[turn.id];
      const node = el("div", "ask-turn");
      nodes.set(turn, node);
      node.append(el("p", "ask-question", turn.text || answer.q?.[lang] || ""));
      if (turn.pending) {
        const dots = el("p", "ask-answer ask-thinking");
        dots.append(el("span", "ask-thinking__text", UI[lang].thinking), el("i"), el("i"), el("i"));
        node.append(dots);
        return node;
      }
      node.append(el("p", "ask-answer", turn.ai || answer.a[lang]));
      const pages = turn.ai ? (Array.isArray(turn.links) ? turn.links : []).filter((name) => Object.hasOwn(AI_LINKS, name)).map((name) => AI_LINKS[name]) : answer.links;
      if (pages?.length) {
        const links = el("p", "ask-links");
        pages.forEach(([href, en, zh]) => {
          const link = el("a", "", lang === "zh" ? zh : en);
          link.href = href;
          if (/^play\/|\.pdf$/.test(href)) { link.target = "_blank"; link.rel = "noopener"; }
          links.append(link);
        });
        node.append(links);
      }
      return node;
    };

    const renderChoices = () => {
      const lang = language();
      const asked = new Set(log.map((turn) => turn.id));
      const left = order.filter((id) => !asked.has(id));
      choices.replaceChildren();
      (showAll ? left : left.slice(0, VISIBLE)).forEach((id) => {
        const button = el("button", "ask-choice", ANSWERS[id].q[lang]);
        button.type = "button";
        button.addEventListener("click", () => { add({ id }); (finePointer() ? input : body).focus({ preventScroll: true }); });
        choices.append(button);
      });
      if (!showAll && left.length > VISIBLE) {
        const more = el("button", "ask-more", UI[lang].more(left.length - VISIBLE));
        more.type = "button";
        more.addEventListener("click", () => {
          showAll = true;
          renderChoices();
          choices.children[VISIBLE].focus();
        });
        choices.append(more);
      }
    };

    const add = (turn) => {
      log.push(turn);
      log = log.slice(-30);
      showAll = false;
      const node = turnNode(turn);
      messages.append(node);
      renderChoices();
      body.scrollTop = node.offsetTop - 16;
      pet.speak();
      save();
    };

    /* Asks the backend. Whatever goes wrong, the visitor still gets a prepared answer. */
    const askAI = async (text) => {
      const lang = language();
      const history = log.slice(-4).map((turn) => ({
        question: turn.text || ANSWERS[turn.id].q?.[lang] || "",
        answer: turn.ai || ANSWERS[turn.id].a[lang],
      }));
      const turn = { text, pending: true };
      waiting = true;
      send.disabled = true;
      add(turn);
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: text, page: PAGE_FIRST[pageClass], history }),
          signal: AbortSignal.timeout(AI_TIMEOUT),
        });
        const data = response.ok ? await response.json() : null;
        if (typeof data?.answer === "string" && data.answer) Object.assign(turn, { ai: data.answer, links: data.links });
      } catch (_) { /* Offline, too slow or not running. */ }
      if (!turn.ai) turn.id = match(text);
      delete turn.pending;
      waiting = false;
      send.disabled = false;
      const old = nodes.get(turn);
      const node = turnNode(turn);
      old.replaceWith(node);
      if (turn === log.at(-1)) body.scrollTop = node.offsetTop - 16;
      renderChoices();
      pet.speak();
      save();
    };

    const renderAll = () => {
      const text = UI[language()];
      launcherLabel.textContent = text.launch;
      title.textContent = text.title;
      note.textContent = endpoint ? text.aiNote : text.note;
      close.setAttribute("aria-label", text.close);
      panel.setAttribute("aria-label", text.panel);
      input.placeholder = text.placeholder;
      input.setAttribute("aria-label", text.placeholder);
      send.textContent = text.send;
      messages.replaceChildren(el("p", "ask-answer", endpoint ? text.aiGreet : text.greet), ...(endpoint ? [el("p", "ask-privacy", text.privacy)] : []), ...log.map(turnNode));
      renderChoices();
    };

    const setOpen = (next) => {
      open = next;
      panel.hidden = !open;
      rootNode.classList.toggle("is-open", open);
      launcher.setAttribute("aria-expanded", String(open));
      if (open) pet.come(); else pet.leave();
      if (open && log.length) body.scrollTop = messages.lastElementChild.offsetTop - 16;
      save();
    };

    launcher.addEventListener("click", () => {
      if (pet.wasDropped()) return;
      setOpen(!open);
      if (open) (finePointer() ? input : close).focus({ preventScroll: true });
    });
    close.addEventListener("click", () => { setOpen(false); launcher.focus(); });
    rootNode.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !open || event.isComposing) return;
      event.stopPropagation();
      setOpen(false);
      launcher.focus();
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text || waiting) return;
      input.value = "";
      const id = prepared(text) || (endpoint ? null : match(text));
      if (id) add({ id, text }); else askAI(text);
    });

    document.body.append(rootNode);
    renderAll();
    setOpen(open);
    new MutationObserver(renderAll).observe(document.body, { attributes: true, attributeFilter: ["data-language"] });
  }

  return { ANSWERS, ORDER, AI_LINKS, match, prepared, mount };
});
