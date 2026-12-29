// A trial only writes its own results. Never mark a story boss as cleared here.
const Spire = (() => {
  const gear = {
    aurora: { n: "暁の星剣", t: "w", atk: 175, spd: 12 },
    nebula: { n: "星雲の魔杖", t: "w", mat: 175, def: 16 },
    horizon: { n: "天界の鎧", t: "a", def: 136, spd: 14 },
    milkyway: { n: "銀河の首飾り", t: "x", atk: 44, mat: 44, spd: 12 },
    eclipse: { n: "蝕の双剣", t: "w", atk: 155, mat: 90, spd: 16 },
    polaris: { n: "北極星の冠", t: "x", mat: 52, def: 48 },
  };
  for (let [k, z] of Object.entries(gear)) EQ[k] = { ...z, p: 80000, ns: 1 };
  const decks = [
    "field1",
    "grove",
    "desert",
    "ruins",
    "ice1",
    "under1",
    "under2",
    "castle2",
    "abyss1",
    "abyss2",
  ];
  const gates = [
    "cave1",
    "ruins",
    "ice2",
    "under2",
    "castle3",
    "throne",
    "ice2",
    "castle3",
    "abyss2",
    "throne",
  ];
  const secrets = [
    ["月蝕の一角獣", "unicorn", "ice2", 25, "eclipse"],
    ["星喰いの古竜", "dragon", "abyss2", 75, "polaris"],
  ];
  const prizes = { 30: "aurora", 60: "nebula", 100: "horizon" };
  const up = () => cl(S.fl.tower | 0, 0, 100);
  const book = () => {
    let all = bestList(),
      seen = all.filter((e) => S.bs[e.c]?.s).length;
    return [seen, all.length, Math.floor((100 * seen) / all.length)];
  };
  const unlocked = (i) => up() >= secrets[i][3] && (!i || S.fl.boss6);
  const nextLv = (f) => Math.min(100, 65 + Math.ceil(f * 0.38));
  const revengeLv = (b) => Math.min(100, Math.max(70, b.lv + 15, avgLv()));
  const bar = (value) =>
    '<div style="background:#0a1532;border-radius:4px;margin:9px 0;overflow:hidden"><div style="height:6px;width:' +
    value +
    '%;background:#ffcd68"></div></div>';
  function menu(msg = "") {
    let f = up(),
      n = f + 1,
      region = decks[Math.floor(f / 10)],
      boss = n % 10 === 0 && BOSS[gates[n / 10 - 1]];
    let [seen, total, pct] = book();
    let s = mhead() + (msg ? panel("<b>" + msg + "</b>") : "");
    s += panel(
      "<b>星の試練の塔　" +
        f +
        "／100階</b>" +
        bar(f) +
        (S.fl.boss5
          ? f === 100
            ? "全階踏破！　星空の守り人の称号を得た。"
            : button(
                "challenge",
                n +
                  "階　" +
                  (boss ? boss.n : MAPS[region].n) +
                  "　Lv." +
                  nextLv(n),
                "floor",
                true,
              ) +
              "<p>1階ずつ記録。10階ごとに守護者が待つ。負けても階と所持金はそのまま。</p>"
          : "魔王を倒すと、塔・再戦・次の周回が開きます。") +
        "<br><small>" +
        Object.entries(prizes)
          .map(([k, v]) => (f >= k ? "◆" : "◇") + k + "階 " + gear[v].n)
          .join("　") +
        "</small>",
    );
    s += panel(
      "<b>魔物図鑑　" +
        seen +
        "／" +
        total +
        "種</b>" +
        bar(pct) +
        "遭遇率 " +
        pct +
        "％　" +
        button("mv", "図鑑へ", "best") +
        "<br>" +
        [25, 50, 100]
          .map((p, i) =>
            button(
              "folio",
              p +
                "％ " +
                [
                  IT.fruit.n + " ×5",
                  S.fl.starseed && !S.fl.book50 ? "牧場の木の実 ×10" : "星の種",
                  "銀河の首飾り",
                ][i] +
                (S.fl["book" + p] ? " 済" : ""),
              p,
              p <= pct && !S.fl["book" + p],
              p > pct || S.fl["book" + p],
            ),
          )
          .join(""),
    );
    if (S.fl.boss5) {
      s += panel(
        "<b>強敵との再戦</b><p>強くなったボスに再挑戦。魔王は三形態。物語の進行には影響しません。</p>" +
          Object.entries(BOSS)
            .filter(([, b]) => S.fl[b.fl])
            .map(([k, b]) =>
              button(
                "challenge",
                (S.fl["duel_" + k] ? "◆ " : "") + b.n + " Lv." + revengeLv(b),
                k,
              ),
            )
            .join(""),
      );
      s += panel(
        "<b>星の番人</b><br>" +
          secrets
            .map(([n, , , f, k], i) =>
              button(
                "challenge",
                (S.fl["secret" + i] ? "◆ " : "") +
                  n +
                  "　" +
                  (unlocked(i)
                    ? gear[k].n
                    : f + "階踏破" + (i ? "・死神撃破" : "")),
                "hidden" + i,
                unlocked(i),
                !unlocked(i),
              ),
            )
            .join("<br>"),
      );
      s += panel(
        "<b>強くてニューゲーム</b>　現在 " +
          ((S.fl.ng | 0) + 1) +
          "周目<p>次の周回は空いている冒険の枠にのみ作れます。</p>" +
          button("ngslots", "引き継ぎ内容を確認"),
      );
    }
    ov(s);
  }
  function give(k) {
    S.eqi[k] = (S.eqi[k] | 0) + 1;
    return gear[k].n;
  }
  function win(t) {
    if (t.f === up() + 1 && t.f <= 100) {
      S.fl.tower = t.f;
      t.msg = t.f + "階を突破！";
      if (prizes[t.f]) t.msg += "　" + give(prizes[t.f]) + "を入手";
      else if (t.f % 10 === 0) {
        S.inv.fullrevive = (S.inv.fullrevive | 0) + 1;
        t.msg += "　" + IT.fullrevive.n + "を入手";
      }
    } else if (t.key && !S.fl[t.key]) {
      S.fl[t.key] = 1;
      t.msg = "初勝利！　";
      if (t.reward) t.msg += give(t.reward) + "を入手";
      else {
        S.gold += 3000;
        t.msg += "3000Gを入手";
      }
    }
  }
  async function fight(k) {
    if (!S.fl.boss5 || mode !== "field" || BT || MSG) return;
    let t = {},
      en = [],
      data,
      lv,
      scale = 1,
      secret;
    if (k === "floor" && up() < 100) {
      let f = (t.f = up() + 1);
      lv = nextLv(f);
      if (f % 10 === 0) {
        data = BOSS[gates[f / 10 - 1]];
        scale = 1 + f / 350;
      } else {
        let z = MAPS[decks[Math.floor((f - 1) / 10)]].enc;
        for (let i = 0; i < 2 + (f % 10 >= 4) + (f % 10 >= 8); i++) {
          let c = K[z.pool[(f + i) % z.pool.length]];
          en.push(mkEn(c, lv, z.r, 1.08 + f * 0.009, 0, 0, 1.02 + f * 0.003));
        }
      }
    } else if (/^hidden[01]$/.test(k)) {
      let i = +k.slice(-1);
      if (!unlocked(i)) return;
      secret = secrets[i];
      let [name, id, base, , reward] = secret;
      data = { ...BOSS[base], c: K[id], n: name };
      t.key = "secret" + i;
      t.reward = reward;
      lv = i ? 100 : 83;
      scale = i ? 1.24 : 1.33;
    } else if (Object.hasOwn(BOSS, k) && S.fl[BOSS[k].fl]) {
      data = BOSS[k];
      lv = revengeLv(data);
      scale = 1.22;
      t.key = "duel_" + k;
    } else return;
    if (data) {
      let e = mkEn(
        data.c,
        lv,
        data.r,
        data.mul,
        secret ? 1 : 0,
        1,
        (data.am || 1.9) * (1 + (scale - 1) * 0.3),
        data.ro,
      );
      e.hp = e.mhp = Math.round(e.mhp * scale);
      e.name = data.n;
      en.push(e);
    }
    cl2();
    resetInput();
    let res = await runBattle(en, {
      boss: data || { n: "第" + t.f + "階の魔物" },
      ritual: !!data,
      safe: 1,
      trial: t,
    });
    if (mode === "field") {
      route = "tower";
      menu(
        res === "win"
          ? t.msg || "再戦に勝利！"
          : "今回は敗北。仲間と装備を見直そう。",
      );
    }
    return res;
  }
  const free = () =>
    [0, 1, 2, 3, 4].filter((i) => i !== cur && rawSlot(i) === null);
  function slots() {
    let a = free();
    ov(
      mhead() +
        panel(
          "<b>次の冒険に引き継ぐもの</b><p>勇者の育成、魔物全員と進化・装備、所持金、持ち物、装備の強化、魔物図鑑と受取記録、取得済みの星の種。</p><p>人間の仲間は救出すると以前のレベル以上で加入。装備は持ち物へ。物語・王国・工事・依頼・試練は最初からです。</p>元の冒険 " +
            (cur + 1) +
            " を残します。<br>" +
            (a.length
              ? a
                  .map((i) =>
                    button("ngpick", "冒険 " + (i + 1) + " に作る", i),
                  )
                  .join("")
              : "空き枠がありません。") +
            button("mv", "戻る", "tower"),
        ),
    );
  }
  function begin(i) {
    if (!S.fl.boss5 || !free().includes(i) || mode !== "field" || BT || MSG)
      return slots();
    const a = sanitize(S);
    if (!a?.ch[0]) return warn("勇者のデータを確認できません。");
    const prev = S,
      old = cur,
      where = [MAP, P.x, P.y, P.d];
    newGame();
    for (let k of [
      "gold",
      "inv",
      "eqi",
      "enh",
      "inst",
      "bs",
      "auto",
      "spd",
      "mspd",
      "guide",
      "big",
      "quiet",
      "mute",
      "vb",
      "vs",
    ])
      S[k] = a[k];
    S.ch[0] = a.ch[0];
    S.res = [...a.party, ...a.res].filter((c) => c >= 1000);
    S.locks = {};
    S.team = {};
    S.fl.ng = (a.fl.ng | 0) + 1;
    for (let k of ["starseed", "command_watch", "book25", "book50", "book100"])
      if (a.fl[k]) S.fl[k] = 1;
    for (let c of [0, ...S.res]) {
      let d = D(c);
      delete d.petAt;
      delete d.lessonAt;
      S.own[SP(c)] = 1;
      S.team[c] = a.team[c] || 0;
      S.locks[c] = a.locks[c] || "";
      let z = cst(c);
      d.hp = z.mhp;
      d.mp = z.mmp;
    }
    for (let [c, d] of Object.entries(a.ch))
      if (+c !== 0) {
        S.fl["heir_" + c] = d.lv;
        for (let k of Object.values(d.e)) S.eqi[k] = (S.eqi[k] || 0) + 1;
      }
    cur = i;
    setMap("village", 9, 12, "u");
    if (rawSlot(i) !== null || !storeSlot(i, S, true)) {
      cur = old;
      S = prev;
      setMap(...where);
      return warn("新しい枠に保存できませんでした。");
    }
    lastEnc = 0;
    resetInput();
    startGame(true);
  }
  function act(a, i) {
    if (a === "folio") {
      let p = +i,
        k = "book" + p;
      if (![25, 50, 100].includes(p) || book()[2] < p || S.fl[k]) return true;
      S.fl[k] = 1;
      if (p === 25) S.inv.fruit = (S.inv.fruit | 0) + 5;
      else if (p === 50) {
        if (S.fl.starseed) S.fl.berries = (S.fl.berries ?? 3) + 10;
        else S.fl.starseed = 1;
      } else give("milkyway");
      save();
      menu("図鑑報酬を受け取りました。");
    } else if (a === "challenge") fight(i);
    else if (a === "ngslots" && S.fl.boss5) slots();
    else if (a === "ngpick" && S.fl.boss5 && free().includes(+i))
      ov(
        mhead() +
          panel(
            "<b>冒険 " +
              (+i + 1) +
              " に新しい周回を作りますか？</b><br>" +
              button("nggo", "作って出発", i, true) +
              button("ngslots", "やめる"),
          ),
      );
    else if (a === "nggo") begin(+i);
    else return false;
    return true;
  }
  return { menu, act, win, fight };
})();
