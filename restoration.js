// The journal is derived from existing story flags, including pre-3.0 saves.
const seals = [
  ["草原", "#83e8a0", "パン屋に明かりが灯った"],
  ["砂漠", "#ffd36c", "オアシスに水が戻った"],
  ["雪原", "#82e3ff", "雪の村に笑い声が戻った"],
  ["地底", "#e3a2ff", "鉱山が動き始めた"],
];
function keyIcon(g, x, y, col, k = 1) {
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  pixelArt(
    g,
    [
      "..aaa........",
      "..aba........",
      ".a...a.....a.",
      "ab...baaaaaaa",
      ".a...a...a.a.",
      "..aba....a.a.",
      "..aaa........",
    ],
    { a: col, b: "#fff5d0" },
    0,
    4,
    1,
  );
  g.restore();
}
function ledger() {
  return (
    '<div class="seals">' +
    seals
      .map(
        ([n, c], i) =>
          `<span class="${S.fl["boss" + (i + 1)] ? "lit" : ""}" style="--seal:${c}"><i></i>${n}</span>`,
      )
      .join("") +
    "</div><small>" +
    seals
      .map(([n, c, t], i) => (S.fl["boss" + (i + 1)] ? "◆ " + t + "<br>" : ""))
      .join("") +
    (S.fl.boss5 ? "◆ はじまりの村で祝祭が始まった<br>" : "") +
    "</small>"
  );
}
let journeyScene = null,
  childRun = null;
function drawScene(g, t) {
  if (!journeyScene) return;
  const i = journeyScene.i,
    p = cl((t - journeyScene.start) / 1050, 0, 1);
  g.save();
  box(g, "#09132abf", 0, 0, 192, 224);
  box(g, "#ffda85", 10, 37, 172, 148);
  box(g, "#162449", 12, 39, 168, 144);
  for (let j = 0; j < 44; j++)
    box(g, "#859ecb", 16 + rnd(j) * 158, 43 + rnd(j + 89) * 82);
  for (let j = 0; j < 4; j++) {
    const y = j === i ? 72 - 12 * (1 - p) : 72,
      x = j * 39 + 37;
    dotOval(g, "#0a1634", x, 72, 17, 17);
    if (S.fl["boss" + (j + 1)]) glow(g, x, y, 20, seals[j][1]);
    keyIcon(
      g,
      x,
      y,
      S.fl["boss" + (j + 1)] ? seals[j][1] : "#445370",
      j === i ? 2 + (1 - p) * 0.8 : 2,
    );
  }
  g.textAlign = "center";
  g.font = "bold 10px sans-serif";
  g.fillStyle = sun;
  g.fillText("封印の鍵　" + seals[i][0], 96, 104);
  if (i === 0) {
    bakery(g, 70, 117, t, p > 0.54);
    if (p > 0.65) shine(g, 106, 141, sun, 3);
  } else {
    for (let j = 0; j < 3; j++)
      tower(
        g,
        60 + 36 * j,
        158,
        9,
        21 + (j % 2) * 9,
        "#56608a",
        "#3c4573",
        "#ac4a64",
        p > 0.5 ? sun : "#192044",
      );
  }
  g.font = "9px sans-serif";
  g.fillStyle = "#fff3ce";
  g.fillText(seals[i][2], 96, 176);
  g.restore();
}
async function victoryScene(e) {
  const i = ["boss1", "boss2", "boss3", "boss4"].indexOf(e.fl);
  if (i >= 0 && !FAST) {
    resetInput();
    journeyScene = { i, start: performance.now() };
    snd(720, 0.12);
    await wait(S.quiet ? 800 : 1950);
    journeyScene = null;
  }
}
function planBoss() {
  const b = BT.bs.find((x) => x.boss && !x.hid && x.side && !x.dead);
  BT.plan = null;
  if (!b || !BT.opts.boss || BT.opts.arena || BT.round % 3 !== 1) return;
  let kind = b.c === K.ogre ? "club" : null;
  if (typeof regionalPlan === "function") kind = regionalPlan(b, kind);
  if (!kind) return;
  BT.plan = {
    boss: b,
    kind,
    hint: "次は全体に大振り！ 防御で軽減",
    start: b.hp,
  };
  if (kind !== "club") configurePlan(BT.plan);
  bstat();
}
function bossLayer(g, B, ts) {
  if (!B.plan) return;
  const p = B.plan,
    b = p.boss;
  if (p.kind !== "club" && typeof regionLayer === "function")
    regionLayer(g, B, ts);
  const x = b.x,
    y = b.y - 66;
  if (!p.firing) {
    dotOval(g, "#88253a", x, y, 7, 7);
    box(g, "#ffe187", x - 1, y - 5, 3, 6);
    box(g, "#ffe187", x - 1, y + 3, 3, 2);
  }
  if (p.firing && p.kind === "club") {
    const f = cl((B.t - p.firing - 0.2) * 4, 0, 1);
    for (let j = 0; j < 13; j++)
      ray(
        g,
        "#ffda89",
        b.x - 12,
        146,
        b.x - 12 - f * (126 + (j % 3) * 8),
        146 + (j - 6) * 11,
        2,
      );
  }
}
async function bossEnd() {
  const p = BT.plan;
  if (BT.breaking) BT.breaking--;
  if (!p || p.boss.dead) return;
  if (p.kind !== "club") return resolvePlan(p);
  const b = p.boss;
  await note("大振り！", 380);
  p.firing = BT.t || 0.01;
  await wait(245);
  BT.shake = 0.2;
  snd(80, 0.25);
  for (const t of alive(0)) {
    const d = Math.max(
      1,
      Math.floor(
        (b.atk * 1.04 - t.def * 0.36) *
          (t.def2 ? 0.18 : 1) *
          (1 - sigEf(t.c, "guard")),
      ),
    );
    dmg(b, t, { d });
    fxOn(0, t);
    if (t.def2) pop(t, "防御！", sun);
  }
  await wait(230);
  BT.plan = null;
  BT.breaking = 1;
  bstat();
  await note("棍棒が地面に刺さった！ 反撃のチャンス！", 850);
}
function bakery(g, x, y, t, lit) {
  g.save();
  g.translate(x, y);
  box(g, "#42293a", 3, 13, 45, 33);
  box(g, "#cc8855", 5, 17, 41, 27);
  box(g, "#ffdea0", 6, 21, 39, 22);
  box(g, "#713647", 36, 0, 7, 14);
  box(g, "#e28d55", 37, 1, 3, 10);
  box(g, "#402739", 35, 0, 9, 3);
  for (let j = 0; j < 15; j++) {
    const w = 17 + Math.floor(j * 0.55);
    box(g, "#522338", 25 - w, j + 4, w * 2 + 1);
    box(
      g,
      ["#ffb15d", "#d86742", "#be4540", "#943041"][j % 4],
      26 - w,
      j + 4,
      w * 2 - 1,
    );
  }
  box(g, "#713245", 1, 19, 49, 3);
  box(g, "#97452f", 4, 43, 44, 3);
  for (const x of [5, 18, 31, 44]) box(g, "#744032", x, 21, 2, 24);
  box(g, "#5f3140", 20, 26, 11, 18);
  box(g, "#a35c41", 21, 27, 9, 16);
  box(g, sun, 27, 35, 2, 2);
  for (const x of [8, 33]) {
    box(g, "#642f32", x, 26, 10, 13);
    for (let j = 0; j < 4; j++)
      box(
        g,
        lit ? (j % 2 ? sun : "#fff198") : "#384464",
        x + 1 + 4 * (j % 2),
        27 + 5 * (j >> 1),
        3,
        4,
      );
    box(g, "#e78c44", x - 1, 38, 12, 2);
    if (lit) glow(g, x + 5, 31, 16, "#ffb9419a");
  }
  dotOval(g, "#7f3132", 25, 14, 9, 5);
  dotOval(g, "#fff1a1", 25, 14, 7, 3);
  for (let j = 0; j < 3; j++) ray(g, "#df8042", 20 + 4 * j, 14, 22 + 4 * j, 12);
  if (lit) {
    if (!journeyScene)
      for (let j = 0; j < 4; j++) {
        const a = (t / 66 + j * 6) % 24;
        dotOval(
          g,
          "#fff2d594",
          39 + Math.sin(a * 0.22) * 2 + a * 0.3,
          -3 - a,
          2 + Math.floor(a / 6),
          2,
        );
      }
    box(g, "#783b39", 2, 39, 14, 6);
    for (let j = 0; j < 3; j++) dotOval(g, "#ffa544", 4 + j * 5, 39, 2, 2);
  }
  g.restore();
}
function signs(g, t) {
  for (const [x, i] of [
    [3, 0],
    [10, 1],
    [16, 2],
  ]) {
    let X = x * 16 + 9;
    box(g, "#452839", X - 9, 39, 18, 15);
    box(g, "#ddb673", X - 8, 40, 16, 13);
    box(g, "#364369", X - 7, 41, 14, 11);
    if (!i) {
      dotOval(g, sun, X, 46, 4, 4);
      dotOval(g, "#364369", X + 2, 45, 3, 3);
    }
    if (i === 1) {
      dotOval(g, "#eb9d52", X, 47, 4, 3);
      box(g, sun, X - 2, 42, 5, 2);
      box(g, sun, X, 46, 1, 3);
    }
    if (i === 2) {
      ray(g, "#ebffff", X - 4, 50, X + 3, 43, 2);
      ray(g, sun, X - 4, 46, X, 50);
    }
  }
  if (MAP === "village") {
    for (const y of [14, 218]) {
      const x = 134;
      box(g, "#5b3541", x - 1, y, 3, 16);
      box(g, "#512b3a", x - 8, y - 3, 18, 12);
      box(g, "#aa6636", x - 7, y - 2, 16, 10);
      pixelArt(
        g,
        y === 14 ? ["a.a.a", "aaaaa", "..a.."] : ["..a..", ".aaa.", "aaaaa"],
        { a: sun },
        x,
        y + 6,
        2,
      );
    }
  }
}
const breadKid = { x: 5, y: 9, t: "bread", c: K.hamster, n: "パン屋の子" };
NPC.village.push(breadKid);
for (let x = 4; x <= 6; x++)
  for (let y = 6; y <= 8; y++) MAPS.village.g[y][x] = y === 6 ? "r" : "h";
async function bakeryTalk() {
  if (!S.fl.boss1)
    return say(
      "お父さん、洞くつから帰ってこないんだ。かまども冷えちゃった。",
      breadKid.n,
    );
  if (typeof fishDelivery === "function") return fishDelivery();
  await say("焼きたてのパン、いいにおいでしょ！", breadKid.n);
}
async function homecoming() {
  if (!S.fl.boss1 || S.fl.breadseen || MAP !== "village") return;
  resetInput();
  childRun = { start: performance.now(), x: P.x, y: P.y };
  if (!FAST) await wait(820);
  await say("お父さん、今日はもうパンを焼いてるよ！", breadKid.n);
  const c = S.party.find((x) => x !== 0);
  if (c != null)
    await say(
      {
        1: "お城の朝食にも、この香りがほしいです！",
        23: "よかった。今朝の祈りが届きましたね。",
        2: "ふわふわだ！ どんな魔法を使ったの？",
        13: "ぷるん！ ぷるるん！",
        3: "温かいうちに一つ、いただこう。",
      }[SP(c)] || "おなかが鳴っちゃった。みんなで食べよう！",
      NM(c),
    );
  S.fl.breadseen = 1;
  childRun = null;
  save();
}
function townLayer(g, cx, cy, t) {
  g.save();
  g.translate(-cx, -cy);
  if (["village", "oasis", "snowvil", "depths", "camp"].includes(MAP))
    signs(g, t);
  if (MAP === "village") bakery(g, 63, 97, t, S.fl.boss1);
  if (MAP === "cave1") {
    box(g, "#19223d57", 0, 0, 224, 224);
    for (let y = 0; y < 14; y++)
      for (let x = 0; x < 14; x++)
        if (tile(MAP, x, y) === "#") {
          for (let j = 0; j < 3; j++)
            box(
              g,
              "#281e3038",
              16 * x + rnd(71 * x + 6 * y + j) * 11,
              16 * y + 3 + j * 5,
              4,
              2,
            );
        }
    for (const y of [2, 5, 8, 11])
      for (const x of y === 5 || y === 8 ? [5, 8] : [1, 12]) {
        box(g, "#513034", 16 * x + 6, 16 * y, 5, 13);
        flame(g, 16 * x + 8, 16 * y, t);
      }
  }
  if (typeof regionField === "function") regionField(g, t);
  g.restore();
}
function breadSprite(g, x, y, t, moving = false) {
  const frame = moving ? Math.floor(t / 90) % 4 : 0;
  const hat = [
    "...wwww....",
    "..wwlwww...",
    ".wllwwllw..",
    ".rrrrrrrr..",
    ".bhbhhhbb..",
    ".bbsssssb..",
    ".bskskskb..",
    "..ssffss...",
    "..rwwrr....",
    ".fwwyyyy...",
    ".fwwyoyo...",
    "..rwwrr....",
  ];
  const step =
    frame === 1 ? "..bb......." : frame === 3 ? ".....bb...." : "..bb.bb....";
  dotOval(g, "#1a304469", x, y, 6, 2);
  pixelArt(
    g,
    [...hat, step],
    {
      w: "#fffadc",
      l: "#ffedaf",
      b: "#522a37",
      h: "#a65436",
      s: "#ffcf97",
      r: "#d43b47",
      k: ink,
      f: "#eb8a4f",
      o: "#bd6a30",
      y: sun,
    },
    x,
    y - (frame % 2),
    1,
  );
}
function drawChild(g, cx, cy, t) {
  const p = cl((t - childRun.start) / 800, 0, 1);
  // Stop beside the player, clear of the road sign.
  const x = 5 + (childRun.x - 5) * p,
    y = 9 + (childRun.y - 10) * p;
  breadSprite(
    g,
    Math.round(x * 16) + 8 - cx,
    Math.round(y * 16) + 16 - cy,
    t,
    p < 1,
  );
}

const rites = {
  fire: ["灼熱の息", "集中攻撃か防御で軽減"],
  ice: ["白夜の吹雪", "氷柱を壊して被害を軽減"],
  shell: ["岩の構え", "防御して核の露出を待とう"],
  drain: ["紅い月", "防御した人からは吸収できない"],
  dusk: ["消えゆく灯", "灯りを守ると仲間が援護！"],
};
function regionalPlan(b, kind) {
  const map = {
    [K.dragon]: "fire",
    [K.yukionna]: "ice",
    [K.golem]: "shell",
    [K.vampire]: "drain",
    [K.reaper]: "dusk",
  };
  return b.c === K.maou
    ? ["fire", "ice", "shell", "club", "drain"][Math.floor(BT.round / 3) % 5]
    : map[b.c] || kind;
}
function configurePlan(p) {
  p.hint = rites[p.kind].join("　");
  p.count = 0;
  p.goal = p.kind === "ice" && alive(0).length >= 3 ? 2 : 1;
}
function bossButton() {
  const p = BT.plan;
  if (!p || !["ice", "dusk"].includes(p.kind) || p.count >= p.goal) return "";
  return button(
    "counter",
    p.kind === "ice" ? "氷柱を壊す " + p.count + "/" + p.goal : "灯りを守る",
    "",
    true,
  );
}
async function takeCover(b) {
  const p = BT.plan;
  if (!p || p.count >= p.goal) return;
  p.count++;
  b.def2 = 1;
  b.an = "cast";
  b.at = 0;
  const cover = p.kind === "ice";
  p.hint = cover
    ? "安全地帯が広がった！ " + p.count + "/" + p.goal
    : "灯りを守った！ 援護が来るよ";
  bstat();
  fxOn(cover ? 4 : 13, b);
  snd(cover ? 370 : 830, 0.13);
  await note(
    b.name + (cover ? "が氷柱を砕いた！" : "が灯りを両手で包んだ！"),
    550,
  );
  b.an = "idle";
}
async function resolvePlan(p) {
  const b = p.boss,
    k = p.kind;
  let scale = 1,
    help = "",
    drain = 0;
  const blocks = alive(0).filter((x) => x.def2).length;
  if (k === "ice") {
    scale = 1 - (0.78 * p.count) / p.goal;
    help = p.count ? "氷柱の陰で吹雪をやり過ごした！" : "";
  }
  if (k === "shell") {
    scale = 0.73;
    help = "核が露出した！ 次のターンで狙おう！";
  }
  if (k === "fire" && p.start - b.hp >= b.mhp * 0.08) {
    scale = 0.32;
    help = "炎が小さくなった！";
  }
  if (k === "dusk" && (p.count || blocks)) {
    scale = 0.24;
    help = "町の灯りが闇を払った！ 仲間の援護！";
  }
  p.firing = BT.t || 0.01;
  await note(rites[k][0] + "！", 500);
  BT.shake = 0.13;
  snd(95, 0.24);
  for (const t of alive(0)) {
    const d = Math.max(
      1,
      Math.floor(
        (Math.max(b.atk, b.mat) * 0.87 - t.def * 0.28) *
          (t.def2 ? 0.18 : 1) *
          scale *
          (1 - sigEf(t.c, "guard")),
      ),
    );
    const hit = dmg(b, t, { d: Math.min(d, Math.ceil(t.mhp * 0.58)) });
    fxOn({ fire: 3, ice: 4, shell: 0, drain: 14, dusk: 14 }[k], t);
    if (!t.def2) drain += hit;
    else pop(t, "防御！", sun);
  }
  if (k === "drain") {
    let gain = Math.min(b.mhp - b.hp, Math.round(drain * 0.35));
    if (gain) {
      b.hp += gain;
      pop(b, "+" + gain, "#f58cab");
      help = "HPを吸収された！";
    } else help = "吸収を防いだ！";
  }
  if (k === "dusk" && help) {
    for (const x of alive(0)) {
      x.hp = Math.min(x.mhp, x.hp + Math.round(x.mhp * 0.15));
      fxOn(13, x);
    }
    fxOn(5, b);
    dmg(null, b, { d: Math.max(1, Math.round(b.mhp * 0.06)) });
  }
  BT.breaking = k === "shell" || (help && scale < 1) ? 1 : 0;
  BT.plan = null;
  bstat();
  await note(help || "大技をしのいだ！", 750);
}
function regionLayer(g, B, t) {
  const p = B.plan,
    kind = p.kind,
    b = p.boss;
  if (kind === "ice") {
    for (let i = p.count; i < p.goal; i++)
      crystal(g, 86 + i * 16, 150, 40, "#55a5be", "#baf8ff");
    if (p.count) dotOval(g, "#baffff6e", 44, 139, 24 + p.count * 10, 10);
  }
  if (kind === "drain") {
    dotOval(g, "#e4485a", 96, 53, 13, 13);
    glow(g, 96, 53, 30, "#ff314067");
  }
  if (kind === "fire") {
    for (let j = 0; j < (p.start - b.hp >= b.mhp * 0.08 ? 1 : 4); j++)
      flame(g, 116 + j * 5, 113 - j * 2, t + j * 110);
  }
  if (kind === "shell")
    for (let a = 0; a < 7; a++)
      crystal(g, 91 + a * 12, 149, 12 + 6 * (a % 2), "#413145", "#937b72");
  if (kind === "dusk")
    for (let i = 0; i < 4; i++) {
      flame(g, 60 + i * 21, 64, t, !p.count);
      if (p.count) shine(g, 60 + i * 21, 54, sun);
    }
  if (p.firing) {
    const f = Math.min(1, (B.t - p.firing) * 2);
    for (let j = 0; j < 72; j++)
      box(
        g,
        {
          fire: "#ffbf4e",
          ice: "#faffff",
          shell: "#ce9e71",
          drain: "#fa4895",
          dusk: "#df89ff",
        }[kind],
        b.x - 7 - f * (50 + rnd(j) * 119),
        115 + f * (rnd(j + 22) * 163 - 67),
        2 + (j % 3),
        2,
      );
  }
}
function npcSprite(g, c, x, y, t) {
  sprc(
    g,
    c,
    0,
    0,
    [0, 1, 0, 2][Math.floor(t / 350) % 4],
    x - 12,
    y - 17,
    0,
    0,
    1,
  );
}
function pennants(g, x, y, w, t) {
  for (let j = 0; j < w; j++)
    box(g, "#563651", x + j, y + Math.sin((j / w) * 3.14) * 6);
  for (let j = 0; j < w; j += 12) {
    const yy = y + Math.sin((j / w) * 3.14) * 6;
    for (let k = 0; k < 7; k++)
      box(
        g,
        ["#fd7060", "#ffd568", "#57e0be", "#8375df"][(j / 12) % 4],
        x + j + k / 2 + Math.sin(t * 0.005) * k * 0.2,
        yy + k,
        8 - k,
      );
  }
}
function regionField(g, t) {
  const f = S.fl;
  if (MAP === "village") {
    // Flower borders thicken after each rescue.
    for (let i = 1; i <= 4; i++)
      if (f["boss" + i]) {
        for (let j = 0; j < 10; j++) {
          const x = (i % 2 === 0 ? 181 : 127) + rnd(j + i * 100) * 11,
            y = (i <= 2 ? 93 : 169) + rnd(73 * j + i) * 42;
          tuft(g, x, y, "#35764a", "#92c855");
          box(
            g,
            ["", "#fff482", "#fc987d", "#fff4f2", "#daadff"][i],
            x,
            y - 4,
            3,
            2,
          );
        }
      }
    if (f.boss1) {
      for (const [x, y] of [
        [113, 147],
        [199, 102],
        [191, 212],
        [65, 206],
      ]) {
        box(g, "#6a3a39", x, y, 2, 16);
        box(g, "#8d4141", x - 3, y - 3, 8, 10);
        box(g, "#fff694", x - 2, y - 2, 6, 7);
        glow(g, x, y, 14, "#ffbf4999");
      }
    }
    if (f.boss5) {
      pennants(g, 39, 76, 218, t);
      pennants(g, 27, 167, 240, t);
      for (const [c, x, y] of [
        [K.dancer, 120, 201],
        [K.dwarf, 213, 208],
        [K.penguin, 122, 126],
        [K.cook, 201, 129],
      ])
        npcSprite(g, c, x, y, t);
      for (const x of [68, 190]) {
        box(g, "#773847", x, 185, 38, 12);
        box(g, "#ffc882", x, 184, 38, 4);
        for (let j = 0; j < 3; j++) {
          dotOval(g, "#ffe09e", x + 7 + j * 12, 183, 4, 3);
          if (f.fishbun && x === 190) {
            box(g, "#4fa474", x + 2 + j * 12, 183, 10, 2);
            box(g, "#a3e4ec", x + 3 + j * 12, 182, 8);
          }
        }
      }
      for (let j = 0; j < 48; j++)
        box(
          g,
          seals[j % 4][1],
          rnd(j) * 320 + Math.sin(t / 480 + j) * 6,
          (j * 57 + t * 0.028) % 248,
          2,
          2,
        );
    }
  }
  if (MAP === "castle" && f.boss5) {
    pennants(g, 35, 22, 244, t);
    [K.nurse, K.cook, K.miko, K.blacksmith].forEach((c, i) =>
      npcSprite(g, c, [94, 116, 196, 222][i], 130, t),
    );
  }
  if (MAP === "oasis" && f.boss2) {
    for (const y of [114, 178]) {
      box(g, "#ac744c", 16, y, 288, 13);
      box(g, "#59c9d0", 16, y + 2, 288, 9);
      for (let i = 0; i < 26; i++)
        box(g, "#b5f6e6", 16 + ((i * 13 + t / 70) % 280), y + 3 + (i % 6), 7);
      box(g, "#815438", 142, y - 2, 36, 18);
      for (let i = 0; i < 6; i++) box(g, "#efb271", 143 + i * 6, y - 2, 5, 18);
    }
    for (let x = 54; x < 254; x += 18) {
      box(g, "#644354", x, 92, 18);
      for (let i = 1; i < 17; i++)
        box(
          g,
          ["#f94562", "#ff9c49", "#126e9e", "#8a4da5"][(x / 18) % 4],
          x + Math.sin(t * 0.003 + i * 0.2 + x) * 2,
          92 + i,
          14,
          1,
        );
    }
    npcSprite(g, K.maid, 119, 145, t);
  }
  if (MAP === "snowvil" && f.boss3) {
    for (const x of [38, 70, 135, 151, 184, 230, 247, 279]) {
      box(g, "#ffd987", x, 56, 6, 7);
      glow(g, x + 4, 60, 19, "#ffc53eaa");
    }
    for (const x of [90, 220]) {
      dotOval(g, "#d2ecff", x, 120, 11, 10);
      dotOval(g, "#ffffff", x, 105, 8, 8);
      box(g, "#cc3254", x - 7, 111, 15, 3);
      box(g, ink, x - 4, 102, 2, 2);
      box(g, ink, x + 2, 102, 2, 2);
      box(g, "#ff8a26", x, 106, 5, 2);
      npcSprite(g, K.student, x + 16, 126 + Math.sin(t * 0.006) * 2, t);
    }
  }
  if (MAP === "depths" && f.boss4) {
    for (let x = 24; x < 295; x += 7) box(g, "#6d4e46", x, 104, 3, 16);
    for (const y of [105, 116]) box(g, "#adbed4", 24, y, 268, 2);
    const x = 43 + ((t / 24) % 218);
    for (let j = 0; j < 4; j++)
      crystal(g, x + j * 4, 106, 9 + (j % 3), "#4389a9", "#a0f7fa");
    box(g, "#4a3652", x, 104, 20, 10);
    box(g, "#926553", x + 1, 106, 18, 5);
    for (const i of [4, 16]) dotOval(g, ink, x + i, 114, 3, 3);
    flame(g, 237, 148, t);
    for (let i = 0; i < 14; i++)
      box(
        g,
        sun,
        237 + ((Math.sin(i) * (t / 39 + i * 3)) % 20),
        144 - ((t / 38 + i * 9) % 22),
      );
  }
  if (MAP === "ruins")
    for (const n of [4, 10])
      for (let j = 0; j < 20; j++)
        box(g, "#ffe79e", n * 16 + (j % 12), 45 + ((j * 4 + t / 35) % 87));
  if (/^(ice|under|abyss|castle\d)/.test(MAP)) {
    const m = MAPS[MAP];
    for (let i = 0; i < 60; i++) {
      const x = Math.floor(rnd(i) * m.g[0].length),
        y = Math.floor(rnd(i + 100) * m.g.length),
        id = tile(MAP, x, y);
      if (MAP.startsWith("abyss") && id === "e") {
        dotOval(g, "#111734", x * 16 + 8, y * 16 + 8, 8, 5);
        box(
          g,
          seals[i % 4][1],
          x * 16 + 3 + Math.sin(t * 0.004 + i),
          y * 16 + 7,
          10,
          1,
        );
        shine(g, x * 16 + 6, y * 16 + 7, "#ffcf7388");
      }
      if (id === "#" && MAP.startsWith("ice")) {
        box(g, "#75daff88", x * 16, y * 16, 16, 16);
        shine(
          g,
          x * 16 + 7,
          y * 16 + 6,
          "#eeffff",
          2 + Math.round(Math.sin(t / 260 + i)),
        );
      }
      if (id === "#" && MAP.startsWith("under")) {
        crystal(g, x * 16 + 8, y * 16 + 14, 13, "#33769b", "#54e1ed");
        glow(
          g,
          x * 16 + 8,
          y * 16 + 8,
          14 + 6 * Math.sin(t / 400),
          "#71ffff77",
        );
      }
      if (id === "K" && f["boss" + ((i % 4) + 1)])
        keyIcon(g, x * 16 + 8, y * 16 + 8, seals[i % 4][1]);
    }
  }
}
function finalStory(flag) {
  if (flag !== "boss6") return;
  const end = [
    S.fl.fishbun
      ? "祝祭の屋台で、あの魚サンドが飛ぶように売れている。"
      : "パン屋の子が、焼きたてのパンを抱えて走ってくる。",
  ];
  if (S.fl.j_hime) end.push("お姫様は城の門を開いた。今日はみんなを招く日だ。");
  const mon = [...S.party, ...S.res].find((c) => c >= 1000);
  if (mon) end.push(NM(mon) + "が子どもたちと踊りの輪に飛び込んだ。");
  if (S.ck > 0)
    end.push(
      "旅で作った料理は " +
        S.ck +
        " 皿。今夜はみんながあなたのために腕をふるう。",
    );
  end.push("夜になっても、もう王国の灯りは消えなかった。");
  return say(end, "ある日の王国");
}
function skyline() {
  const recent = [0, 1, 2, 3, 4]
      .map(rd)
      .filter(Boolean)
      .sort((a, b) => b.ts - a.ts)[0],
    f = recent?.fl || {};
  const canvas = $("#tcv");
  canvas.height = 135;
  const g = canvas.getContext("2d"),
    sky = pixelCanvas(320, 135),
    h = sky.getContext("2d"),
    r = RNG(57);
  band(h, 0, 135, ["#0a163c", "#343e87", "#c97e99"]);
  dotOval(h, "#ffe8a2", 243, 30, 15, 15);
  dotOval(h, "#303875", 248, 26, 14, 14);
  for (let i = 0; i < 100; i++) box(h, "#f9ffe5c9", r() * 320, r() * 70);
  mountains(h, 66, 16, "#373664", "#765688", r);
  mountains(h, 82, 11, "#172345", null, r);
  for (let i = 0; i < 90; i++)
    pine(h, r() * 320, 99, 14 + 22 * r(), "#142445", "#1e3253");
  for (let j = -2; j <= 2; j++)
    tower(
      h,
      160 + j * 13,
      96,
      7,
      52 - 11 * Math.abs(j),
      "#8584a7",
      "#52567f",
      "#b54b5d",
      sun,
    );
  for (let i = 0; i < 15; i++) {
    const x = 12 + i * 21,
      y = 100 + Math.round(Math.sin(i * 1.8) * 6),
      on = f["boss" + ((i % 4) + 1)];
    box(h, "#25244c", x - 10, y - 12, 20, 23);
    for (let j = 0; j < 10; j++)
      box(h, i % 2 ? "#794464" : "#574679", x - j, y - 22 + j, j * 2 + 1);
    for (let j of [-6, 2]) {
      box(h, on ? sun : "#536282", x + j, y - 8, 4, 5);
      if (on) glow(h, x + j + 2, y - 6, 9, "#ffae4566");
    }
  }
  box(h, "#131d40", 0, 109, 320, 26);
  box(h, "#7a80a5", 0, 109, 320, 2);
  const draw = () => {
    const t = performance.now();
    g.drawImage(sky, 0, 0);
    for (let i = 0; i < 12; i++)
      shine(
        g,
        rnd(i) * 320,
        12 + rnd(i + 32) * 41,
        "#ffd395",
        Math.round(1 + Math.sin(t / 520 + i)),
      );
    if (f.boss5) pennants(g, 80, 81, 160, t);
    const crew = recent?.party || [0];
    crew.forEach((c, i) =>
      sprc(
        g,
        c >= 1000 ? recent.inst[c].sp : c,
        0,
        recent?.inst[c]?.sh,
        [3, 4, 3, 5][Math.floor(t / 170) % 4],
        130 + ((crew.length - 1) / 2 - i) * 38,
        92,
        0,
        0,
        2,
      ),
    );
  };
  draw();
  clearInterval(window.__tt);
  window.__tt = setInterval(draw, 130);
}

// People in the restored districts can be approached without blocking old routes.
function localNews(x, y) {
  const f = S.fl;
  const place = MAP + ":" + x + ":" + y;
  if (f.boss2 && place === "oasis:7:9")
    return [
      "染物屋",
      "水が戻ったから、また布を染められるよ。赤い布は村のお祭りに使うんだ。",
    ];
  if (f.boss3 && ["snowvil:6:7", "snowvil:14:7"].includes(place))
    return [
      "雪の村の子",
      "窓の明かりが消える前に、もう一つ雪だるまを作ろうよ！",
    ];
  if (f.boss4 && place === "depths:15:9")
    return [
      "鍛冶場の職人",
      "トロッコが運んできた鉄で、パン屋の新しいかまどを作っているよ。",
    ];
  if (!f.boss5) return null;
  if (place === "village:13:12")
    return [
      "ドワーフ",
      f.fishbun
        ? "魚サンドに使う焼き網は、うちの鉱山の鉄で作ったんだ！"
        : "パン屋の子が新しいレシピを考えてるんだって。",
    ];
  if (place === "village:7:7")
    return [
      "雪の村のお客さん",
      "雪像の前で約束したんだ。今度はみんなで、この村に来ようって。",
    ];
  if (place === "village:12:7" || place === "village:12:11")
    return [
      "屋台の料理人",
      f.fishbun
        ? "名物の魚サンド、焼きたてだよ！"
        : "今は焼きたてのパンだよ。フナの焼き魚をパン屋の子に届けてみて！",
    ];
  if (place === "village:4:11")
    return [
      "パン屋のお父さん",
      "最初にかまどに火を入れた夜のこと、今でもよく覚えてるよ。",
    ];
  if (MAP === "castle" && y === 8 && [5, 7, 12, 13].includes(x))
    return [
      "王国の人",
      "オアシスから届いた布で、城を飾ったよ。おかえりなさい！",
    ];
  return null;
}
