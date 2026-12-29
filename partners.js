// Match the hero IDs, and track each recruited monster by its own instance.
const duets = [
  {
    a: 0,
    b: 1,
    n: "暁の誓い",
    info: "光の斬撃と全員バリア",
    mp: 4,
    color: "#ffce79",
    lines: ["夜明けまで、あと一歩！", "わたくしの光を、あなたの剣に！"],
  },
  {
    a: 0,
    b: 13,
    n: "ぽよん突撃",
    info: "弾む追撃と防御↓ 3T",
    mp: 3,
    wins: 3,
    color: "#9dff9d",
    lines: ["いくよ、せーのっ！", "ぷるっ、ぽよーん！"],
  },
  {
    a: 2,
    b: 3,
    n: "魔導聖剣",
    info: "魔法と聖剣の二連撃",
    mp: 6,
    color: "#bdadff",
    lines: ["刃に星を宿そう。", "星ごと切り裂く！"],
  },
  {
    a: 35,
    b: 20,
    n: "大地の舞",
    info: "斧の一撃と味方の防御↑ 3T",
    mp: 5,
    color: "#ffe09a",
    lines: ["この足音に合わせて！", "どっせーい！"],
  },
  {
    a: 0,
    b: 16,
    n: "竜王烈火斬",
    info: "斬撃と竜の炎・火傷3T",
    mp: 8,
    wins: 5,
    color: "#ff845b",
    lines: ["空から頼む！", "グルルル……！"],
  },
];
function knownPairs() {
  const group = [...S.party, ...S.res],
    out = [];
  for (const d of duets) {
    if (!group.includes(d.a)) continue;
    for (const id of group.filter((c) =>
      d.wins ? SP(c) === d.b : c === d.b,
    )) {
      const need = d.wins
        ? (S.team?.[id] || 0) < d.wins
          ? "勇者と共に勝利 " + (S.team?.[id] || 0) + "／" + d.wins
          : ""
        : S.bond?.[d.a] || S.bond?.[id]
          ? ""
          : "どちらかの宿屋の絆（きずな）を1回";
      const other = group.filter((c) => SP(c) === d.b);
      const label = NM(id) + (other.length > 1 ? " #" + (id - 999) : "");
      out.push({ ...d, id, label, key: d.a + "_" + id, need });
    }
  }
  return out.concat(Ranch.pairs());
}
function pairReason(p, b) {
  if (p.need) return p.need;
  if (!S.party.includes(p.a) || !S.party.includes(p.id))
    return "控えの仲間をパーティへ";
  if (!b) return "";
  if (b.c !== p.a && b.c !== p.id) return "この2人の手番で発動";
  if (BT.used[p.key]) return "この戦闘で使用済み";
  const pair = [p.a, p.id].map((c) => BT.bs.find((x) => !x.side && x.c === c));
  if (pair.some((x) => !x || x.dead)) return "戦闘不能の仲間がいる";
  if (pair.some((x) => x.st.st > 0)) return "スタン中";
  return b.mp < p.mp ? "MPが足りない" : "";
}
function linkBook() {
  const pairs = knownPairs();
  ov(
    mhead() +
      panel(
        "<h3>連携技（れんけいわざ）</h3>宿屋で絆を深めよう。仲間の魔物とは一緒に戦って覚えるよ。<br><small>各組で1戦に1回。使う人だけがMPを消費し、相棒の手番は残ります。</small>",
      ) +
      pairs
        .map((p) =>
          panel(
            "<b>" +
              p.n +
              "　MP" +
              p.mp +
              "</b><br>" +
              NM(p.a) +
              " × " +
              p.label +
              "<br>" +
              p.info +
              "<p>" +
              (pairReason(p) || "◆ 発動できる組み合わせ") +
              "</p>",
          ),
        )
        .join("") +
      panel("仲間が増えると、新しい組み合わせがここに現れるよ。"),
  );
}
function pairMenu() {
  const pairs = knownPairs(),
    b = BT.cur;
  bmn(
    button("bc", "‹ 戻る", "back") +
      "　連携技・各組1回<br>" +
      (pairs.length
        ? pairs
            .map((p) => {
              const reason = pairReason(p, b);
              return button(
                "paired",
                p.n +
                  "　MP" +
                  p.mp +
                  "<small>" +
                  NM(p.a) +
                  " × " +
                  p.label +
                  " ／ " +
                  p.info +
                  "<br>" +
                  (reason || "敵1体を選ぶ") +
                  "</small>",
                p.key,
                true,
                !!reason,
              );
            })
            .join("")
        : "仲間を増やして、宿屋で絆を深めよう。勇者とスライムなら一緒に3勝！"),
  );
}
function addTeam() {
  S.team ??= {};
  const joined = BT.bs.filter((b) => !b.side).map((b) => b.c);
  if (!joined.includes(0)) return [];
  const result = [];
  for (const p of knownPairs())
    if (p.wins && joined.includes(p.id)) {
      S.team[p.id] = Math.min(999, (S.team[p.id] || 0) + 1);
      if (S.team[p.id] === p.wins) result.push(p.n);
    }
  return result;
}
function pairTrail(g, B) {
  const p = B.link;
  if (!p) return;
  const { u, v, t, color } = p,
    w = B.t - p.at;
  for (let j = 0; j < 20; j++) {
    const k = (j / 20 + w) % 1,
      x = u.x + k * (v.x - u.x),
      y = u.y + k * (v.y - u.y) - 14;
    box(g, color, x + Math.sin(k * 6.28 + w * 7) * 5, y, 2, 2);
    if (w > 0.65) {
      const a = k * 6.28,
        r = 9 + Math.abs(Math.cos(w * 5)) * 16;
      box(g, color, t.x + r * Math.cos(a), t.y - 12 + r * Math.sin(a), 2, 2);
    }
  }
  for (const x of [u, v]) {
    glow(g, x.x, x.y - 7, 22, color + "72");
    shine(g, x.x + 8, x.y - 19 + Math.sin(w * 8) * 6, color, 3);
  }
}
async function playPair(b, c) {
  const p = c.pair,
    t = c.t;
  if (!p || pairReason(p, b) || !t || t.dead) return doAtk(b, alive(1)[0]);
  const [u, v] = [p.a, p.id].map((id) =>
    BT.bs.find((x) => x.c === id && !x.side),
  );
  b.mp -= p.mp;
  BT.used[p.key] = true;
  Theatre.cut(b, p.n);
  BT.link = { u, v, t, color: p.color, at: BT.t };
  u.an = v.an = "cast";
  u.at = v.at = 0;
  bstat();
  await note(u.name + "「" + p.lines[0] + "」", 650);
  await note(v.name + "「" + p.lines[1] + "」", 700);
  jin([67, 72, 76]);
  await note("◆ " + p.n + "！", 200);
  async function blow(x, m, k = "p") {
    if (t.dead) return;
    x.tg = t;
    x.at = 0;
    x.an = "atk";
    await wait(260);
    dmg(x, t, calc(x, t, m, k));
    fxOn(EFX[x.el], t);
    BT.shake = 0.09;
    await wait(305);
    x.an = "idle";
  }
  if (p.effect) {
    await blow(u, 1.28, u.mat > u.atk ? "m" : "p");
    await blow(v, 1.43, v.mat > v.atk ? "m" : "p");
    if (p.effect === "duo") t.buff.dd = 3;
    else
      for (const x of alive(0)) {
        if (p.effect === "star")
          x.st.shd = (x.st.shd || 0) + Math.ceil(v.mat * 0.55 + 8);
        else x.buff.sp = 3;
      }
  } else if (p.b === 1) {
    await blow(u, 1.63);
    for (const ally of alive(0)) {
      ally.st.shd = (ally.st.shd || 0) + Math.ceil(v.mat * 0.55 + 3);
      pop(ally, "バリア", p.color);
    }
  } else if (p.b === 13) {
    await blow(u, 1.04);
    await blow(v, 1.18);
    if (!t.dead) {
      t.buff.dd = 3;
      pop(t, "防御↓", p.color);
    }
  } else if (p.b === 3) {
    await blow(u, 1.28, "m");
    await blow(v, 1.5);
  } else if (p.b === 20) {
    await blow(v, 1.7);
    for (const ally of alive(0)) {
      ally.buff.du = 3;
      pop(ally, "防御↑", p.color);
    }
  } else {
    await blow(u, 1.35);
    await blow(v, 1.55);
    if (!t.dead) {
      t.st.bn = 3;
      pop(t, "火傷", p.color);
    }
  }
  u.an = v.an = "idle";
  BT.link = null;
  bstat();
  await wait(380);
}
async function fishDelivery() {
  const n = breadKid.n;
  if (S.fl.fishbun)
    return say(
      S.fl.boss5
        ? "魚サンド、屋台に並べたよ！ 見ていって！"
        : "こんどのお祭りには、魚サンドのお店を出すんだ！",
      n,
    );
  if (!S.inv.grill)
    return say("フナと塩で作る「焼き魚」を、パンにはさんだらどうかな？", n);
  if (
    (await choice("パン屋の子に焼き魚を1つ届ける？", [
      "届ける",
      "また今度",
    ])) === 0
  ) {
    S.inv.grill--;
    S.fl.fishbun = 1;
    save();
    jin([65, 69, 72]);
    await say(
      S.fl.boss5
        ? "できた！ お祭りの屋台に魚サンドを並べたよ！"
        : "ありがとう！ お祭りで魚サンドを売ろうよ！",
      n,
    );
  }
}

// Score only items in the bag and the character's own gear.
const gearStats = { atk: "攻撃", mat: "魔力", def: "防御", spd: "速さ" };
const gearSlots = ["w", "a", "x"];
const gearName = (k) =>
  EQ[k] ? EQ[k].n + (S.enh?.[k] ? " ＋" + S.enh[k] : "") : "なし";
function weights(c) {
  const r = roleOf(c),
    moves = skillsOf(mkAl(c));
  const score = [
    [1, 0.1, 0.46, 0.42],
    [0.53, 0.1, 1, 0.35],
    [0.08, 1, 0.71, 0.53],
    [0.08, 1, 0.43, 0.55],
    [0.42, 0.55, 0.62, 1],
  ][r].slice();
  for (const s of moves) {
    if (s.k === "p") score[0] += 0.12;
    if (["m", "h", "rv"].includes(s.k)) score[1] += 0.12;
    if (s.k === "b") score[3] += 0.09;
  }
  return score;
}
function gearValue(c, k) {
  if (!EQ[k]) return 0;
  const it = EQ[k],
    w = weights(c),
    e = it.ef || {};
  const raw = Object.keys(gearStats).reduce((v, stat, j) => {
    const n = it[stat] || 0;
    return v + w[j] * (n + Math.ceil(n * 0.12 * (S.enh?.[k] || 0)));
  }, 0);
  const s = cst(c);
  return (
    raw +
    (e.heal || 0) * s.mat * w[1] +
    ((e.dmg || 0) + (e.crit || 0) * 0.5) * Math.max(s.atk, s.mat) +
    (e.mp || 0) * s.mmp * 0.7 +
    ((e.guard || 0) + (e.regen || 0) * 2) * s.mhp * 0.45
  );
}
const locked = (c, t) => S.locks?.[c]?.includes(t);
const availableGear = (c, t) =>
  Object.keys(S.eqi).filter(
    (k) => S.eqi[k] > 0 && EQ[k]?.t === t && exCan(c, k),
  );
function outfit(c) {
  const result = { ...D(c).e };
  for (const t of gearSlots)
    if (!locked(c, t)) {
      for (const k of availableGear(c, t))
        if (gearValue(c, k) > gearValue(c, result[t])) result[t] = k;
    }
  return result;
}
function equipV(c, msg = "") {
  const d = D(c);
  ov(
    mhead() +
      panel(
        S.party.map((q) => button("eqc", NM(q), q, q === c)).join("") +
          "<p><b>" +
          NM(c) +
          "　" +
          ROLES[roleOf(c)] +
          "</b></p>" +
          button("suggest", "おまかせ装備", c, true) +
          "<br><small>固定した部位はそのまま。変更前に比較できます。</small>" +
          msg,
      ) +
      gearSlots
        .map((t) => {
          const k = d.e[t],
            fixed = locked(c, t);
          return panel(
            '<div class="row"><span><b>' +
              EQT[t] +
              "　" +
              gearName(k) +
              "</b><br><small>" +
              (k ? eqs(EQ[k]) : "") +
              "</small></span>" +
              button("lock", fixed ? "固定中" : "固定", c + ":" + t, fixed) +
              "</div>" +
              (fixed
                ? ""
                : (k ? button("swap", "外す", c + ":" + t + ":") : "") +
                  availableGear(c, t)
                    .map(
                      (key) =>
                        '<div class="row"><span>' +
                        gearName(key) +
                        " ×" +
                        S.eqi[key] +
                        "<br><small>" +
                        eqs(EQ[key]) +
                        "</small></span>" +
                        button("swap", "比較", c + ":" + t + ":" + key) +
                        "</div>",
                    )
                    .join("")),
          );
        })
        .join(""),
  );
}
let pendingGear = null;
function previewGear(c, next) {
  const d = D(c),
    before = cst(c),
    old = d.e,
    changes = gearSlots.filter((t) => old[t] !== next[t]);
  if (!changes.length) return equipV(c, "<p>今の装備がおすすめです。</p>");
  let after;
  try {
    d.e = next;
    after = cst(c);
  } finally {
    d.e = old;
  }
  const w = weights(c),
    fav = Object.values(gearStats)[w.indexOf(Math.max(...w))];
  const moves = skillsOf(mkAl(c));
  const action = moves.find((s) =>
    fav === "魔力"
      ? ["m", "h"].includes(s.k)
      : fav === "攻撃"
        ? s.k === "p"
        : s.k === "b",
  );
  pendingGear = { c, next, changes };
  ov(
    mhead() +
      panel(
        "<b>" +
          NM(c) +
          "　変更前 → 変更後</b><p>" +
          ROLES[roleOf(c)] +
          "向けに" +
          fav +
          "を重視。" +
          (action ? "「" + action.n + "」などの技、" : "") +
          "強化値と専用効果も考慮します。</p>" +
          changes
            .map(
              (t) =>
                '<div class="row"><span>' +
                EQT[t] +
                "　" +
                gearName(old[t]) +
                " → <b>" +
                gearName(next[t]) +
                "</b><br><small>" +
                (EQ[next[t]]
                  ? eqs(EQ[next[t]]) + (S.enh?.[next[t]] ? " ＋強化分" : "")
                  : "") +
                "</small></span></div>",
            )
            .join("") +
          Object.entries(gearStats)
            .map(([k, name]) => {
              const diff = after[k] - before[k];
              return (
                '<div class="row">' +
                name +
                "　" +
                before[k] +
                " → " +
                after[k] +
                '<span style="color:' +
                (diff < 0 ? "#ffa795" : "#9ff6c9") +
                '">' +
                (diff > 0 ? "+" : "") +
                diff +
                "</span></div>"
              );
            })
            .join("") +
          button("eqc", "やめる", c) +
          button("approve", "この装備にする", c, true),
      ),
  );
}
function commitGear(c) {
  const op = pendingGear;
  pendingGear = null;
  if (op?.c !== c || !S.party.includes(c)) return;
  const d = D(c),
    { next, changes } = op;
  if (
    changes.some(
      (t) =>
        locked(c, t) || (next[t] && !availableGear(c, t).includes(next[t])),
    )
  )
    return equipV(c);
  for (const t of changes) {
    const prev = d.e[t];
    if (prev) S.eqi[prev] = (S.eqi[prev] || 0) + 1;
    if (next[t]) S.eqi[next[t]]--;
  }
  d.e = next;
  const s = cst(c);
  d.hp = Math.min(d.hp, s.mhp);
  d.mp = Math.min(d.mp, s.mmp);
  save();
  snd(660, 0.08);
  equipV(c, "<p>装備を変更しました。</p>");
}
function partnerAction(a, i, t) {
  if (a === "together") pairMenu();
  else if (a === "paired") {
    const pair = knownPairs().find((x) => x.key === i);
    if (pair && !pairReason(pair, BT.cur))
      tgtMenu(1, (t) => finishCmd({ k: "pair", pair, t }), {
        n: pair.n,
        mp: pair.mp,
        tg: "e",
        k: "pair",
        info: pair.info,
      });
  } else if (a === "lock") {
    const [c, slot] = i.split(":");
    S.locks ??= {};
    S.locks[c] = locked(c, slot)
      ? S.locks[c].replace(slot, "")
      : (S.locks[c] || "") + slot;
    save();
    equipV(+c);
  } else if (a === "suggest") previewGear(+i, outfit(+i));
  else if (a === "swap") {
    const [c, slot, k] = i.split(":"),
      next = { ...D(+c).e };
    if (k) next[slot] = k;
    else delete next[slot];
    previewGear(+c, next);
  } else if (a === "approve") commitGear(+i);
  else return false;
  return true;
}
