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
  BattleArt.arrange(B);
  $("#identities").innerHTML = alive(1)
    .map((b) => {
      const hint = b.hid ? "" : EL[b.el] + " ";
      const x = cl(b.x, 30, b.boss ? 147 : 154);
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
  const preview = B.rite
    ? Crown.hint(B) || Crown.detail(B)
    : B.plan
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
        (b.rite ? Crown.detail(b) + "<br>" : "") +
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
  const m = Crown.factor(b, t);
  return "相性" + (m > 1 ? "◎" : m < 1 ? "△" : "○") + " ×" + m;
};
function mainCmd() {
  const b = BT.cur;
  if (!BT.pend || !b) return;
  BT.tcb = null;
  bmn(
    `<div class="turn">${BT.auto && BT.rite && BT.plan && S.fl.command_watch ? "大技だけ手動 ｜ " : ""}${b.name} のターン</div><section class="commands">${button("bc", "たたかう", "atk", true)}${button("bc", "スキル", "skl", true)}${button("bc", "防御", "def", true)}${button("bc", "アイテム", "itm", false, BT.opts.arena)}${button("together", "連携技", "", false, typeof pairMenu !== "function")}${bossButton() || button("bc", "逃げる", "run", false, !!BT.opts.boss || !!BT.opts.arena)}</section>`,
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
function drawBattle(g, ts, dt) {
  const B = BT;
  if (!B || B.paused) return;
  dt *= 1 << (S.spd || 0);
  if (!S.quiet && B.t < B.slowUntil) dt *= 0.43;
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
  if (B.rite) Crown.backdrop(g, B);
  pairTrail(g, B);
  if (typeof bossLayer === "function") bossLayer(g, B, ts);
  for (const b of B.bs) b.at += dt;
  BattleArt.paint(g, B);
  if (B.rite) Crown.front(g, B);
  for (const f of B.fx) {
    f.t += dt;
    const i = Math.min(7, Math.floor(f.t / 0.07)),
      x = f.b.x,
      y = f.b.y - 15;
    const radius = S.quiet ? 8 : 14;
    g.save();
    g.globalAlpha = S.quiet ? 0.38 : 0.72;
    g.drawImage(
      IM.f,
      i * 32,
      f.row * 32,
      32,
      32,
      x - radius,
      y - radius,
      radius * 2,
      radius * 2,
    );
    g.restore();
    if (!S.quiet)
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
    const y = Math.max(29, p.b.y - 22 - Math.sin(p.t * 3) * 10 - n * 11),
      x = cl(p.b.x + (p.b.side ? -28 : 28), 31, 161);
    g.lineWidth = 2.5;
    g.strokeStyle = ink;
    g.strokeText(p.s, x, y, 62);
    g.fillStyle = p.c;
    g.fillText(p.s, x, y, 62);
  }
  B.pp = B.pp.filter((p) => p.t < 0.9);
  Theatre.stage(g, B);
  if (B.flash > 0 && !S.quiet) {
    box(g, "rgba(255,110,65," + B.flash * 0.22 + ")", 0, 0, 192, 224);
    B.flash -= dt * 2;
  }
  g.restore();
}
