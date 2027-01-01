// Deterministic populations change by time and distance; movement is turn-based on the grid.
((H) => {
  const { floor: F, abs: A, min, max, round: R } = Math;
  const sigils = ["風", "砂", "氷", "火", "影", "潮", "空", "星"];
  let mobs = [],
    active = "",
    blocked = new Set();
  const point = (x, y) => 100 * x + y,
    dist = (m, x = P.x, y = P.y) => A(x - m.x) + A(y - m.y);
  const visible = () =>
    S.fl.encMode === 1 || (!!H.zone() && S.fl.encMode !== 2);
  function resetMobs() {
    active = "";
    mobs = [];
  }
  H.visits.push(resetMobs);
  function populate() {
    let v = H.zone(),
      z = MAPS[MAP].enc;
    if (!z || !visible()) return [];
    let key =
      MAP + "-" + F(S.steps / 160) + "-" + H.light() + "-" + H.weather();
    if (key === active) return mobs;
    active = key;
    mobs = [];
    let g = MAPS[MAP].g,
      w = g[0].length,
      h = g.length,
      r = v?.r || 0;
    blocked = new Set([...ents(MAP), ...WARP[MAP]].map((e) => point(e.x, e.y)));
    let rand = KingdomArt.seed(
      1819 +
        F(S.steps / 160) * 125 +
        Object.keys(MAPS).indexOf(MAP) * 57 +
        H.light() * 7,
    );
    let q = (a) => a[F(rand() * a.length)],
      count = min(26, max(3, F((w * h) / 92)));
    for (let j = 0; j < 250 && mobs.length < count; j++) {
      let x = 1 + F(rand() * (w - 2)),
        y = 1 + F(rand() * (h - 2));
      if (
        blocked.has(point(x, y)) ||
        !z.t.includes(g[y][x]) ||
        TCH[g[y][x]][1] ||
        dist({ x, y }) <= 3 ||
        mobs.some((m) => dist(m, x, y) < 4)
      )
        continue;
      let ix = mobs.length,
        rare =
          ix === 2 && v && rand() < ([5, 8, 10].includes(v.i) ? 0.72 : 0.28),
        pirate = v?.ocean && ix % 6 === 0;
      let species = pirate
        ? "kaizoku"
        : rare
          ? v.region.pool.at(-1)
          : q(z.pool);
      if (!pirate && !rare && v && !v.ocean && ix % 4 === 1)
        species = H.night()
          ? [
              "owl",
              "mummy",
              "wolf",
              "gargoyle",
              "vampire",
              "jelly",
              "tenshi",
              "devil",
            ][r]
          : H.weather()
            ? [
                "frog",
                "cactus",
                "snowman",
                "flame",
                "obake",
                "crab",
                "unicorn",
                "oni",
              ][r]
            : species;
      // The featured animal visits this region at its observation time.
      if (ix === 0 && H.activeSight(v)) species = H.activeSight(v).key;
      let sh = +(!pirate && rand() < 1 / (rare ? 64 : 512));
      mobs.push({
        x,
        y,
        c: K[species],
        d: "d",
        ix,
        sh,
        pirate,
        rare,
        flee: rare || sh || avgLv() > z.lv[1] + 7,
        pack: !rare && ix % 4 === 3,
      });
    }
    return mobs;
  }
  const at = (x, y) => populate().find((m) => m.x === x && m.y === y);
  function engage(m) {
    if (
      BT ||
      MSG ||
      mode !== "field" ||
      H.flies() ||
      S.steps - (S.fl.wildAt ?? -10) < 7
    )
      return;
    let z = MAPS[MAP].enc,
      party = makeEnc(z);
    if (m.pack && party.length < 2 && avgLv() > 2)
      party.push(mkEn(m.c, z.lv[0], z.r, z.hm, 0, 0, z.am));
    if (!(
      MAP === "field1" &&
      avgLv() === 1 &&
      !S.fl.boss1 &&
      !Object.values(S.bs || {}).some((b) => b.d)
    ))
      party[0] = mkEn(
        m.c,
        party[0].lv,
        z.r,
        (z.hm || 1) * (m.rare ? 1.25 : 1),
        m.sh,
        0,
        z.am,
      );
    if (m.pirate)
      party = [
        mkEn(K.kaizoku, 18, 1, 1.5, 0, 0, 1.1),
        mkEn(K.captain, 19, 1, 1.6, 0, 0, 1.12),
      ];
    if (m.rare || m.sh) S.fl["rarity" + m.c] = 1;
    mobs = mobs.filter((other) => other !== m);
    resetInput();
    lastEnc = S.steps;
    S.fl.wildAt = S.steps;
    runBattle(party, {
      expedition: m.pirate ? "pirate" : m.rare ? "rare" : "field",
    });
  }
  function step(z) {
    H.advance?.();
    H.observe();
    if (!z) return false;
    if (H.flies()) {
      H.flightStep();
      return true;
    }
    if (!visible()) return false;
    let enemies = populate(),
      safe = S.steps - (S.fl.wildAt ?? -10) < 7,
      now = performance.now();
    let meet = at(P.x, P.y);
    if (meet && !safe) {
      engage(meet);
      return true;
    }
    let occupied = new Set(enemies.map((m) => point(m.x, m.y)));
    for (let m of enemies) {
      let d = dist(m);
      if (d > 11 || S.steps % 2 !== m.ix % 2 || (GOAL && d < 4)) continue;
      let chase = !safe && !m.flee && d < (H.night() ? 6 : 4);
      let dirs = Object.entries(DIR).map(([dir, [a, b]]) => ({
        dir,
        x: m.x + a,
        y: m.y + b,
      }));
      if ((chase || m.flee) && d <= 6)
        dirs.sort((a, b) => (dist(a) - dist(b)) * (m.flee ? -1 : 1));
      else dirs = [pick(dirs)];
      for (let { x, y, dir } of dirs) {
        let k = point(x, y);
        if (
          blocked.has(k) ||
          occupied.has(k) ||
          !H.land(x, y) ||
          !z.t.includes(tile(MAP, x, y)) ||
          (!dist({ x, y }) && !chase)
        )
          continue;
        if (!dist({ x, y })) {
          engage(m);
          return true;
        }
        occupied.delete(point(m.x, m.y));
        occupied.add(k);
        Object.assign(m, { ox: m.x, oy: m.y, when: now, x, y, d: dir });
        break;
      }
    }
    return true;
  }
  H.layers.push((g, L, cx, cy, t) => {
    for (let m of populate()) {
      let k = cl(1 - (performance.now() - (m.when || -900)) / 210, 0, 1);
      let x = R((m.x + (k ? (m.ox - m.x) * k : 0)) * 16 + 8 - cx),
        y = R((m.y + (k ? (m.oy - m.y) * k : 0)) * 16 + 16 - cy);
      if (x < -20 || x > 212 || y < -6 || y > 250) continue;
      L.push({
        y: m.y * 16,
        f: () => {
          if (m.pirate) H.sprite(g, 15, x, y + Math.sin(t * 0.005), 29);
          else
            FieldArt.draw(g, m.c, x, y, t, {
              moving: k > 0,
              seed: m.ix,
              d: m.d,
              shiny: m.sh,
            });
          if (dist(m) <= 2)
            H.label(
              g,
              (m.sh ? "✦" : m.rare ? "★" : m.pack ? "群 " : "") +
                (m.pirate ? "海賊船" : CH[m.c].n),
              x,
              y - (m.pirate ? 29 : 21),
            );
          else {
            g.fillStyle = m.rare || m.sh ? "#ffe07e" : "#ec6754";
            g.fillRect(x - 2, y - 20, 5, 2);
            g.fillRect(x - 1, y - 18, 3, 1);
          }
        },
      });
    }
  });
  function take(r, n = 1) {
    S.fl["mat" + r] = (S.fl["mat" + r] | 0) + n;
  }
  function win(type, en) {
    let f = S.fl,
      v = H.zone();
    for (let e of en) if (e.sh) f["shine" + e.c] = 1;
    if (!v) return;
    if (type === "giant") {
      f["slain" + v.r] = 1;
      S.medal += 3;
      take(v.r, 4);
    }
    if (type === "pirate") {
      S.gold += 250;
      take(5, 2);
      f.pirates = (f.pirates | 0) + 1;
      f.treasure = 1;
      celebrate("海賊の宝の地図を入手！　＋250G");
    }
    if (type === "rare") take(v.r, 2);
    f.exploredFights = (f.exploredFights | 0) + 1;
    if (f.exploredFights % 5 === 0) take(v.r);
  }
  async function visit(e) {
    let v = H.zone(),
      { r, region: z } = v,
      f = S.fl;
    let tell = (...a) => say(a, e.n),
      key = "pick_" + MAP;
    switch (e.job) {
      case "keeper": {
        const k = "offering" + r,
          spent = "mat" + r,
          goods = H.goods[v.border.next];
        if (f[k]) return tell("おかげで交易が続けられるよ。" + v.border.rumor);
        if (H.mats(r) < 2)
          return tell(
            v.border.rumor,
            "橋の手入れに" +
              z.material +
              "を２個届けてくれない？ お礼は" +
              IT[goods].n +
              "とメダル１枚だよ。",
          );
        if (
          await choice(
            z.material +
              "を２個届けて、" +
              IT[goods].n +
              "とメダル１枚をもらう？",
            ["届ける", "あとで"],
          )
        )
          return;
        if (f[k] || H.mats(r) < 2) return;
        f[spent] -= 2;
        f[k] = 1;
        S.medal++;
        S.inv[goods] = (S.inv[goods] | 0) + 1;
        save();
        return tell(
          "ありがとう！ " + IT[goods].n + "とメダル１枚を受け取ってね。",
          v.border.rumor,
        );
      }
      case "supply": {
        let t = Number(f[key] || 0) - S.steps;
        if (t > 0) return tell("次の採取まで " + t + "歩。");
        let n = H.weather() ? 4 : 3;
        take(r, n);
        f[key] = S.steps + 90;
        H.arrived(e);
        save();
        jin([74, 78, 81]);
        return tell(
          z.material +
            "を " +
            n +
            "個手に入れた。旅支度の「開拓と交易」で使おう。",
        );
      }
      case "rune": {
        let a = "rune" + r;
        if (f[a])
          return tell(
            "「" +
              sigils[r] +
              "」の印が輝いている。北の守り手を倒すと東の宝物庫が開く。",
          );
        let hint = [
          "見えずに風車を回すもの",
          "時を刻む金色の粒",
          "水が寒さで固まったもの",
          "薪を灰にするもの",
          "光をさえぎると足元にできるもの",
          "満ちては引くもの",
          "雲が流れる青い天井",
          "夜を飾る小さな光",
        ][r];
        let i = (r * 5 + 1) % 3,
          opts = [1, 2, 3].map((a) => sigils[(a + r) % 8]);
        opts[i] = sigils[r];
        if ((await choice("古代の碑文　「" + hint + "」", opts)) !== i)
          return tell("文字が消えた。もう一度、調べてみよう。");
        f[a] = 1;
        save();
        jin([60, 67, 72, 79]);
        return tell("封印を一つ解いた。北の守り手に挑もう。");
      }
      case "giant": {
        let lv = H.lev[r] + (r === 7 ? 19 : 10);
        if (
          await choice(e.n + "　Lv." + lv + " に挑みますか？", ["戦う", "戻る"])
        )
          return;
        let en = mkEn(
          e.c,
          lv,
          MAPS[MAP].enc.r,
          [7.4, 5.6, 9.2, 5.8, 8.6, 8.0, 6.3, 6.7][r],
          0,
          1,
          [1.82, 1.65, 2.06, 1.72, 2.1, 2.04, 1.78, 1.84][r],
        );
        en.name = e.n;
        resetInput();
        let res = await runBattle([en], {
          boss: { n: e.n, c: e.c, fl: "guardian" + r },
          ritual: true,
          expedition: "giant",
          safe: 1,
        });
        if (res === "win")
          await tell(
            "守り手の証とメダル３枚を手に入れた。" +
              (f["rune" + r] ? "東の宝物庫が開いた！" : "南の碑文を解こう。"),
          );
        return;
      }
      case "omen": {
        let sky = "vision" + r;
        if (f[sky]) return tell(z.rumor, "この地の祝福は牧場で使えるよ。");
        if (!H.night() && !H.weather())
          return tell(
            z.rumor,
            "夜か天気が変わったとき、もう一度来てね。旅支度で野営ができるよ。",
          );
        f[sky] = 1;
        take(r, 2);
        save();
        return tell("精霊の祝福が宿った。進化した仲間を牧場で覚醒できるよ。");
      }
      case "rescue":
        f["settler" + r] = 1;
        H.arrived(e);
        take(r, 2);
        save();
        jin([67, 72, 76, 79]);
        return tell(
          "助かった！ " + z.material + "を２個受け取ってね。",
          "王都で仕事を始めるよ。旅支度から「開拓と交易」を開いてみて。",
        );
      default:
        if (
          e.job === "dock" &&
          f.harbor &&
          r < 6 &&
          (await choice("南の船着場から出航しますか？", [
            "船に乗る",
            "開拓の相談",
          ])) === 0
        ) {
          let [x, y] = H.ports[r];
          resetInput();
          setMap(H.sea.m, x, y + 1, "d");
          save();
          return;
        }
        route = "frontier";
        H.frontier("", r, +(e.job === "branch"));
    }
  }
  H.acts.push((e, x, y) => {
    if (e?.t === "voyager") {
      visit(e);
      return true;
    }
    if (e) return false;
    let m = at(x, y);
    if (!m) return false;
    if (S.steps - (S.fl.wildAt ?? -10) < 7) {
      note(
        "戦闘直後は魔物に気づかれません。あと" +
          (7 - S.steps + S.fl.wildAt) +
          "歩",
        650,
      );
      return true;
    }
    engage(m);
    return true;
  });
  Object.assign(H, {
    step,
    win,
    take,
    populate,
    resetMobs,
    target: (x, y) => !H.flies() && !!at(x, y),
  });
})(Horizon);
