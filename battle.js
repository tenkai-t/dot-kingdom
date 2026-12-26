// One animation clock shared by action timing and visual effects.
function battleDelay(ms) {
  if (FAST) return Promise.resolve();
  const fight = BT,
    until = fight.t + ms / 1000;
  return new Promise((resolve) => fight.queue.push({ until, resolve }));
}
function enterBattle() {
  resetInput();
  cl2();
  document.body.classList.add("combat");
  BT.queue = [];
  BT.auto = !!S.auto;
  BT.used = {};
  BT.order = [];
  $("#commandBar").hidden = false;
  controls();
}
function leaveBattle() {
  document.body.classList.remove("combat");
  $("#commandBar").hidden = true;
  $("#bmn").innerHTML = "";
}
function controls() {
  $("#commandBar").innerHTML =
    `<span>第 ${BT.round || 1} ターン</span>${button("orders", "順番・状態")}${button("gearSpeed", "×" + (1 << (S.spd || 0)) + " 速")}${button("pilot", BT.auto ? "手動に戻す" : "オート", "", BT.auto)}`;
}
function condition(b) {
  const all = {
    bn: "火傷",
    fz: "凍結",
    st: "スタン",
    rg: "再生",
    shd: "バリア",
    au: "攻撃↑",
    du: "防御↑",
    dd: "防御↓",
    sp: "加速",
  };
  return Object.entries({ ...b.st, ...b.buff })
    .filter(([k, v]) => v > 0 && all[k])
    .map(([k, v]) => all[k] + v + (k === "shd" ? "" : "T"))
    .join(" ");
}
function battleStatus() {
  if (!BT) return;
  const B = BT;
  arrange(B);
  $("#identities").innerHTML = alive(1)
    .map((b) => {
      const hint = b.hid ? "" : EL[b.el] + " ";
      const x = cl(b.x, 30, 154);
      return `<span class="enemyName" style="left:${(100 * x) / 192}%;top:${((b.y + 8.5) * 100) / 224}%">${hint}${b.name}${!b.hid && b.boss ? "　HP " + b.hp : ""}</span>`;
    })
    .join("");
  $("#bst").innerHTML = B.bs
    .filter((b) => !b.side)
    .map(
      (b) =>
        `<div class="ally ${b === B.cur ? "active" : ""} ${b.dead ? "fallen" : ""}"><strong>${b.name}</strong> ${b.dead ? "戦闘不能" : `HP ${b.hp}　<span>MP ${b.mp}</span>`}<i style="width:${(100 * b.hp) / b.mhp}%"></i></div>`,
    )
    .join("");
  const preview = B.plan
    ? B.plan.hint
    : B.breaking
      ? "反撃の隙！ 今はダメージが増える！"
      : "";
  $("#ben").innerHTML =
    (preview ? "<aside>！ " + preview + "</aside>" : "") +
    `<section id="orderline">${B.order
      .filter((b) => !b.dead)
      .map(
        (b, i) =>
          '<span class="' +
          (b.side ? "red" : "") +
          '">' +
          (i ? " › " : "▶ ") +
          b.name +
          "</span>",
      )
      .join("")}</section>`;
}
function orders() {
  if (!BT) return;
  const b = BT;
  b.paused = true;
  ov(
    panel(
      "<h3>行動順・状態　" +
        b.round +
        "ターン目</h3><p>" +
        b.order
          .filter((x) => !x.dead)
          .map((x) => x.name)
          .join(" → ") +
        "</p><small>T は残りターン。バリアの数字は耐久値です。</small>",
    ) +
      panel(
        b.bs
          .map(
            (x) =>
              `<div class="row"><span><b>${x.name}　${x.hid ? "？？" : "Lv" + x.lv}</b>　${EL[x.el]}・${ROLES[x.ro]}<br>${x.dead ? "戦闘不能" : x.hid ? "？？？" : "HP " + x.hp + "/" + x.mhp + (x.side ? "" : "　MP " + x.mp + "/" + x.mmp)}<br><em>${condition(x)}</em></span></div>`,
          )
          .join("") + button("unpause", "B 戻る", "", true),
      ),
  );
}
function unpause() {
  cl2();
  if (BT) BT.paused = false;
}
function costOf(b, s) {
  if (s.k === "pair") return s.mp;
  return Math.max(1, Math.ceil(s.mp * (1 - sigEf(b.c, "mp"))));
}
function skillText(b, s) {
  if (s.k === "pair") return "敵1体・" + s.info;
  const scope = {
    e: "敵1体",
    E: "敵全体",
    s: "自分",
    a: "味方1人",
    d: "倒れた仲間",
    A: "味方全体",
  }[s.tg];
  const e = {
    fire: "火傷3ターン",
    ice: "凍結3ターン",
    thunder: "50%でスタン",
    heal: "全員再生",
    dark: "40%吸収",
    holy: "味方にバリア",
  }[b.el];
  const buff = {
    au: "攻撃↑",
    du: "防御↑",
    dd: "防御↓",
    sp: "加速",
    ad: "攻防↑",
    sh: "バリア",
    ar: "攻防↑・再生",
    as: "攻防↑・加速",
    rg: "再生",
  };
  return (
    scope +
    "・" +
    (s.k === "h"
      ? "HP回復" + (s.rg ? "＋再生" : "")
      : s.k === "rv"
        ? "復活"
        : s.k === "b"
          ? buff[s.b]
          : (s.h ? s.h + "連・" : "") +
            e +
            (s.stun ? "＋スタン判定" : "") +
            (s.dd ? "＋防御↓" : "") +
            (s.drain ? "＋吸収" : ""))
  );
}
const matchup = (b, t) => {
  const m = elMul(b.el, t.el);
  return "相性" + (m > 1 ? "◎" : m < 1 ? "△" : "○") + " ×" + m;
};
function mainCmd() {
  const b = BT.cur;
  if (!BT.pend || !b) return;
  BT.tcb = null;
  bmn(
    `<div class="turn">${b.name} のターン</div><section class="commands">${button("bc", "たたかう", "atk", true)}${button("bc", "スキル", "skl", true)}${button("bc", "防御", "def", true)}${button("bc", "アイテム", "itm", false, BT.opts.arena)}${button("together", "連携技", "", false, typeof pairMenu !== "function")}${bossButton() || button("bc", "逃げる", "run", false, !!BT.opts.boss || !!BT.opts.arena)}</section>`,
  );
}
function skillMenu() {
  const b = BT.cur;
  bmn(
    button("bc", "‹ 戻る", "back") +
      "　" +
      b.name +
      "　MP " +
      b.mp +
      '<section class="skills">' +
      skillsOf(b)
        .map((s, j) =>
          button(
            "bs",
            s.n +
              "　MP" +
              costOf(b, s) +
              "<small>" +
              skillText(b, s) +
              "</small>",
            j,
            true,
            b.mp < costOf(b, s),
          ),
        )
        .join("") +
      "</section>",
  );
}
function tgtMenu(side, done, skill) {
  const b = BT.cur;
  const title = skill
    ? skill.n + "　MP" + costOf(b, skill) + " ・ " + skillText(b, skill)
    : "対象を選ぶ";
  BT.tcb = done;
  bmn(
    '<div class="turn">' +
      title +
      "</div>" +
      button("bc", "‹ 戻る", "back") +
      BT.bs
        .filter((x) => x.side === side && (!side || !x.dead))
        .map((t) =>
          button(
            "bt",
            t.name +
              "　" +
              EL[t.el] +
              (t.dead ? " 戦闘不能" : t.hid ? " ？？" : " HP" + t.hp) +
              (side && (!skill || ["m", "p"].includes(skill.k))
                ? "<small>" + matchup(b, t) + "</small>"
                : ""),
            BT.bs.indexOf(t),
            true,
            skill && side === 0 && (skill.k === "rv" ? !t.dead : !!t.dead),
          ),
        )
        .join(""),
  );
}
function battleSkill(j) {
  const b = BT.cur,
    s = skillsOf(b)[j];
  if (!s || b.mp < costOf(b, s)) return;
  const done = (t) => finishCmd({ k: "skl", s, t });
  if (["e", "a", "d"].includes(s.tg))
    return tgtMenu(s.tg === "e" ? 1 : 0, done, s);
  BT.tcb = () => done(null);
  bmn(
    '<div class="turn">' +
      s.n +
      "　MP" +
      costOf(b, s) +
      " ・ " +
      skillText(b, s) +
      "</div>" +
      (s.tg === "E" && s.k !== "b"
        ? alive(1)
            .map((t) => "<small>" + t.name + " " + matchup(b, t) + "</small>")
            .join("　") + "<br>"
        : "") +
      button("bc", "‹ 戻る", "back") +
      button("bt", "発動", "all", true),
  );
}
function battleAction(a, i, t) {
  if (mode !== "battle" || !BT) return false;
  if (a === "orders") {
    orders();
    return true;
  }
  if (a === "unpause") {
    unpause();
    return true;
  }
  if (a === "gearSpeed") {
    S.spd = ((S.spd || 0) + 1) % 3;
    controls();
    return true;
  }
  if (a === "pilot") {
    BT.auto = !BT.auto;
    S.auto = +BT.auto;
    controls();
    if (BT.auto && BT.pend && BT.cur) finishCmd(smart(BT.cur));
    return true;
  }
  if (
    ["bc", "bs", "bt", "bi", "together", "paired", "counter"].includes(a) &&
    (!BT.pend || BT.paused || !BT.cur || !t.isConnected)
  )
    return true;
  if (a === "bc" && i === "skl") {
    skillMenu();
    return true;
  }
  if (a === "counter") {
    finishCmd({ k: "counter" });
    return true;
  }
  return false;
}
function arrange(B) {
  for (let side = 0; side < 2; side++) {
    const group = B.bs.filter((b) => b.side === side),
      n = group.length;
    group.forEach((b, i) => {
      const edge = n >= 4 ? 63 : 89,
        span = n === 3 ? 97 : n === 2 ? 68 : n === 1 ? 0 : 131;
      b.y = n === 1 ? 139 : edge + (span * i) / (n - 1);
      b.x =
        (side ? 192 : 0) + (side ? -1 : 1) * (n === 1 ? 46 : i % 2 ? 62 : 36);
      b.size =
        b.boss && n === 1
          ? 2.6
          : n === 1
            ? 2
            : n === 2
              ? 1.8
              : n === 5
                ? 1.1
                : 1.42;
    });
  }
}
function pixelArt(g, rows, p, x, y, u, flip = false) {
  const w = Math.max(...rows.map((v) => v.length)),
    h = rows.length;
  g.save();
  g.translate(Math.round(x), Math.round(y));
  g.scale(flip ? -1 : 1, 1);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < rows[j].length; i++) {
      const c = p[rows[j][i]];
      if (!c) continue;
      const lx = Math.round((i - w / 2) * u),
        ly = Math.round((j - h) * u);
      box(
        g,
        c,
        lx,
        ly,
        Math.round((i + 1 - w / 2) * u) - lx,
        Math.round((j + 1 - h) * u) - ly,
      );
    }
  g.restore();
}
const ink = "#17223e",
  sun = "#ffdc73";
const heroArt = [
  "......k...k......",
  "....kkbkkkbkk....",
  "...kbobbooobbk...",
  "..kbooooobbobk...",
  "..kbbobbbboobkk..",
  "..krrrrrrrrrrrk..",
  "...kbbskssssk....",
  "..krkbsssskfs....",
  "..krkbfssskfk....",
  "..krrkffsssk.....",
  "..kRrrrrrrrk.....",
  ".kRrkyyyrrybk....",
  ".krkddwkkcllk....",
  "krRkdllkkdddfk...",
  "kRrkdddkkyykfk...",
  "kRrkyyyyyyykk....",
  ".kkkdbkdddk......",
  "...kbbkkbbbk.....",
  "...kkkkkkkkk.....",
];
const heroColors = {
  k: ink,
  b: "#613238",
  o: "#ae5936",
  s: "#ffdb9d",
  f: "#dc834f",
  r: "#ec473d",
  R: "#a5253e",
  y: sun,
  d: "#2455af",
  l: "#53a6eb",
  w: "#fff7e0",
  c: "#abddee",
};
const serpent = [
  "....kkkkkk...",
  "...klggllgk..",
  "...kgygkgkgk.",
  "...kgggyyyyk.",
  "....kgykkk...",
  "....kdgk.....",
  ".....kdgk....",
  "..kkkkkgyk...",
  ".kllggggggk..",
  "kgddddddggk..",
  "kdgyyyyyyygk.",
  ".kkkkkkkkkkk.",
];
const jelly = [
  "......k......",
  ".....klk.....",
  "....klggk....",
  "..kkllgggkk..",
  ".klwwggggggk.",
  "klwgggggggggk",
  "klgggkgkgkgkk",
  "klgggkgkgkgkk",
  "kgggggggggggk",
  ".kdgggggggdk.",
  "..kkkkkkkkk..",
];
const ogreArt = [
  "....k.........k.....",
  "...kwk.......kwk....",
  "...kywkkkkkkkwyk....",
  "...kggggllgggggk....",
  "..kgggggggggllggk...",
  ".kggkgggkkgggkkgk...",
  "..kdgggggrkggkrgk...",
  "...kdggggggyygggk...",
  "...kkdggwkkkkwkk....",
  "..kyykkdgggggkk.....",
  ".kyoyoykkkkkkoyk....",
  "kyoyoyoykgggkoyyk...",
  "kbbbbybbgggggybbk...",
  "kglgggkbgdddgkggk...",
  "kgggggkgbggggkggk...",
  "kkbbbkkggbyyykkbk...",
  "kgddggkbbkyykbkgk...",
  ".kkkkkbbbbbbbbkk....",
  "...kbboobkbboobk....",
  "...kggggkkkggggk....",
  "..kdddgdk.kdddgdk...",
  "..kkkkkkk.kkkkkkk...",
];
const green = {
  k: ink,
  l: "#a3f454",
  g: "#48bd64",
  d: "#25725f",
  w: "#fefbdc",
  y: "#ffe47f",
  r: "#e94435",
  o: "#e59843",
  b: "#673c3c",
};
function actor(g, b, time, B) {
  if (b.dead && b.side && b.at > 0.62) return;
  const c = SP(b.c),
    hit = b.an === "hurt",
    attack = b.an === "atk",
    cast = b.an === "cast",
    f = b.at;
  const bounce = Math.sin(time * 0.004 + b.x),
    sign = b.side ? -1 : 1,
    u = b.size;
  const wind = attack ? Math.max(0, 1 - Math.abs(f - 0.11) / 0.11) : 0;
  const reach = attack
    ? f < 0.11
      ? 0
      : f < 0.26
        ? Math.pow((f - 0.11) / 0.15, 2)
        : Math.max(0, 1 - (f - 0.26) / 0.29)
    : 0;
  const advance = attack && b.tg ? reach : 0;
  const x =
    b.x +
    (advance ? (b.tg.x - b.x - sign * (b.boss ? 35 : 24)) * advance : 0) -
    sign * (wind * 5 + (hit ? Math.max(0, 1 - f / 0.24) * 6 : 0));
  const floor = b.y + (advance ? (b.tg.y - b.y) * advance : 0);
  let y = floor + (b.dead ? 0 : Math.round(bounce * 0.8));
  if (c === K.slime || c === K.frog)
    y -= Math.round(3 * Math.max(0, bounce) + Math.sin(advance * Math.PI) * 11);
  if ([K.bat, K.tenshi, K.bee, K.reaper].includes(c))
    y -= 4 + Math.round(bounce * 2);
  const art =
    b.dead && !b.side
      ? null
      : c === 0
        ? heroArt
        : c === K.ogre
          ? ogreArt
          : c === K.snake
            ? serpent
            : c === K.slime
              ? jelly
              : null;

  g.save();
  dotOval(g, "#0c162f65", x, floor + 1, Math.round(8 * u), Math.ceil(1.4 * u));
  if (cast || b.st.shd > 0 || b.def2) {
    glow(g, x, y - 9 * u, 18 * u, cast ? "#ffef8daa" : "#73edffb3");
    dotOval(g, "#b5ebff49", x, y - 8 * u, Math.ceil(9 * u), Math.ceil(11 * u));
  }
  if (cast && !S.quiet) FieldArt.spell(g, x, y, time / 1000, c, u);
  if (b.dead) g.globalAlpha = b.side ? Math.max(0, 1 - b.at / 0.62) : 0.55;
  const squeeze =
    c === K.slime
      ? (bounce < -0.6 ? 0.2 : 0) + wind * 0.23
      : c === K.snake
        ? wind * 0.32
        : wind * 0.07;
  g.translate(Math.round(x), Math.round(y));
  g.scale(sign * (1 + squeeze * 0.55), 1 - squeeze);
  if (hit && f < 0.12 && !S.quiet) g.globalAlpha = 0.68;
  if (
    (!b.dead || b.side) &&
    (battlerPortraits[c] || c === K.dragon || c === K.golem)
  )
    portrait(g, c, b, B, u, bounce, wind, advance, cast);
  else if (art) {
    pixelArt(
      g,
      art,
      c === 0
        ? heroColors
        : b.sh
          ? { ...green, g: "#b0f944", l: "#faffb5", d: "#63ac43" }
          : green,
      0,
      0,
      u,
    );
    if (c === K.snake && (advance || bounce > 0.78))
      ray(g, "#ff5364", 5 * u, -8 * u, 9 * u, -7 * u, 2);
    if (c === 0 || c === K.ogre) {
      const og = c === K.ogre,
        ax = (og ? 7 : 5) * u,
        ay = (og && B.plan && !B.plan.firing ? -10 : -5) * u;
      const a =
        (og && B.plan
          ? -1.33 +
            (B.plan.firing
              ? 1.78 * cl((B.t - B.plan.firing) / 0.245, 0, 1) ** 2
              : 0)
          : -1.08) -
        wind * 0.9 +
        advance * 1.65 +
        bounce * 0.044;
      const ex = ax + Math.cos(a) * (og ? 11 : 10) * u,
        ey = ay + Math.sin(a) * (og ? 11 : 10) * u;
      ray(g, ink, ax - 1, ay - 1, ex - 1, ey - 1, 4);
      ray(g, og ? "#b17142" : "#ebfaff", ax, ay, ex, ey, 2);
      if (og) {
        dotOval(g, "#482539", ex, ey, 5, 7);
        box(g, "#ab6736", ex - 3, ey - 5, 6, 10);
        box(g, "#e29f5e", ex - 2, ey - 4, 2, 7);
        box(g, sun, ex - 5, ey, 10, 2);
      } else {
        ray(g, sun, ax - 2, ay - 2, ax + 4, ay, 2);
        if (advance > 0.7) shine(g, ex, ey, "#ffffdd", 3);
      }
    }
  } else {
    const ko = b.dead,
      col = ko
        ? Math.min(3, Math.floor(f / 0.12))
        : attack
          ? 9 + Math.min(3, Math.floor(f / 0.08))
          : hit
            ? 14
            : cast
              ? 4 + Math.min(3, Math.floor(f / 0.1))
              : [3, 4, 3, 5][Math.floor(time / 215 + b.x) % 4];
    const k = ko || cast,
      im = k ? (b.sh ? IM.ks : IM.k[b.r]) : b.sh ? IM.s : IM.m[b.r];
    g.drawImage(im, col * 24, c * 20, 24, 20, -12 * u, -19 * u, 24 * u, 20 * u);
  }
  g.restore();
  if (hit && f > 0.3) b.an = "idle";
  if (b.sh) shine(g, x - 8 * u, y - 15 * u + bounce * 4, sun);
  if (b === B.cur && !b.dead) {
    let yy = floor + 5;
    for (let j = 0; j < 4; j++) box(g, sun, x - j, yy + j, 2 * j + 1);
  }
  if (attack && f > 0.2 && f < 0.4 && b.tg) {
    const X = b.tg.x,
      Y = b.tg.y - 13;
    if (c === K.snake) {
      for (let j of [-5, 5])
        ray(g, "#f4ffe0", X + j, Y - 8, X + j - sign * 3, Y + 4, 2);
    } else
      for (let i = 0; i < 16; i++) {
        const a = -1.35 + i * 0.13;
        box(
          g,
          i > 10 ? sun : "#ffffe0",
          X + sign * (Math.cos(a) * 20 - 12),
          Y + Math.sin(a) * 20,
          3,
          2,
        );
      }
  }
  if (!b.dead) {
    const yy = b.y + 4;
    box(g, ink, b.x - 15, yy, 30, 4);
    box(
      g,
      b.side ? "#ff7362" : "#65ecab",
      b.x - 14,
      yy + 1,
      28 * (b.hid ? 1 : b.hp / b.mhp),
      2,
    );
  }
}
function drawBattle(g, ts, dt) {
  const B = BT;
  if (!B || B.paused) return;
  dt *= 1 << (S.spd || 0);
  B.t += dt;
  while (B.queue.length && B.queue[0].until <= B.t) B.queue.shift().resolve();
  for (let j = B.queue.length - 1; j >= 0; j--)
    if (B.queue[j].until <= B.t) B.queue.splice(j, 1)[0].resolve();
  g.save();
  g.imageSmoothingEnabled = false;
  if (!S.quiet && B.shake > 0) {
    g.translate(Math.round(Math.sin(ts) * 2), 1);
    B.shake -= dt;
  }
  paintLand(g, ts, B);
  pairTrail(g, B);
  if (typeof bossLayer === "function") bossLayer(g, B, ts);
  for (const b of B.bs
    .slice()
    .sort(
      (a, b) => Number(a.an === "atk") - Number(b.an === "atk") || a.y - b.y,
    )) {
    b.at += dt;
    actor(g, b, B.t * 1000, B);
  }
  for (const f of B.fx) {
    f.t += dt;
    const i = Math.min(7, Math.floor(f.t / 0.07)),
      x = f.b.x,
      y = f.b.y - 15;
    g.drawImage(IM.f, i * 32, f.row * 32, 32, 32, x - 19, y - 19, 38, 38);
    for (let j = 0; j < 12; j++) {
      const a = j * 2.4,
        r = 3 + f.t * (30 + j * 3);
      box(
        g,
        ["#fff4c2", "#ffb046", "#e7fffa"][j % 3],
        x + Math.cos(a) * r,
        y + Math.sin(a) * r + f.t * 12,
        2 - i / 7,
        2 - i / 7,
      );
    }
  }
  B.fx = B.fx.filter((f) => f.t < 0.56);
  g.textAlign = "center";
  g.lineJoin = "round";
  g.font = "bold 11px sans-serif";
  const rows = new Map();
  for (const p of B.pp) {
    const n = rows.get(p.b) || 0;
    rows.set(p.b, n + 1);
    p.t += dt;
    const y = p.b.y - 24 - Math.sin(p.t * 3) * 10 - n * 11,
      x = cl(p.b.x + (p.b.side ? -20 : 20), 31, 161);
    g.lineWidth = 2.5;
    g.strokeStyle = ink;
    g.strokeText(p.s, x, y, 62);
    g.fillStyle = p.c;
    g.fillText(p.s, x, y, 62);
  }
  B.pp = B.pp.filter((p) => p.t < 0.9);
  if (B.flash > 0 && !S.quiet) {
    box(g, "rgba(255,110,65," + B.flash * 0.22 + ")", 0, 0, 192, 224);
    B.flash -= dt * 2;
  }
  g.restore();
}
