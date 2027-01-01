// Projects consume regional supplies. Story progression and the seven original kingdom stages remain independent.
((H) => {
  const { id, get, btn, regions, zone, goods } = H;
  const seen = (r, i = 0) => !!S.fl["vis_" + id(r, i)],
    mats = (r) => S.fl["mat" + r] | 0,
    branches = () => regions.filter((z) => S.fl["branch" + z.r]);
  const projects = [
    [
      "stable",
      "牧場の厩舎",
      0,
      2,
      40,
      "馬に乗れる。草原や丘の移動速度が上昇。",
    ],
    [
      "harbor",
      "青帆の港と造船所",
      0,
      4,
      120,
      "船で蒼海諸島と各地の港へ。",
      "森の大工の救出と洞くつのオーガ討伐",
      (f) => f.settler0 && f.boss1,
    ],
    [
      "pickaxe",
      "開拓用つるはし",
      0,
      3,
      80,
      "各地の岩壁を破り、隠し道を開く。",
      "森の大工の救出",
      (f) => f.settler0,
    ],
    [
      "orchard",
      "果樹園と畑",
      1,
      3,
      170,
      "牧場の木の実の収穫量が２個増え、香辛料も採れる。",
      "香辛料商の救出",
      (f) => f.settler1,
    ],
    [
      "sails",
      "船の改造と帆染め",
      5,
      4,
      260,
      "海の移動速度が上昇。船旗の色も選べる。",
      "港の復興と海図職人の救出",
      (f) => f.harbor && f.settler5,
    ],
    [
      "airship",
      "王立飛空艇工房",
      3,
      5,
      560,
      "赤熱の火山で技師を助け、光る結晶から浮遊鉱石を採取。完成後は山や海を越え、天空の造船街へ。",
      "飛空艇技師の救出と氷の雪女討伐",
      (f) => f.settler3 && f.boss3,
    ],
    [
      "sanctuary",
      "幻獣の保護区",
      6,
      4,
      680,
      "牧場探検隊が持ち帰る素材が２倍。",
      "星の織り手の救出",
      (f) => f.settler6,
    ],
    [
      "nocturne",
      "宵闇の精錬所",
      7,
      5,
      980,
      "交易に大きな宝石が付く。",
      "夜の鍛冶師の救出",
      (f) => f.settler7,
    ],
  ];
  projects.push(
    [
      "playyard",
      "牧場の遊び場",
      0,
      3,
      90,
      "ボール遊びでなつき度＋5。30歩ごとに遊べる。",
    ],
    [
      "dojopark",
      "牧場の障害物コース",
      2,
      3,
      210,
      "訓練で得る経験値に、次のレベルまでの必要経験値の10％を加算。",
    ],
  );
  const localProject = (p) => /^(road|branch)/.test(p[0]);
  for (let { r, name, names, worker } of regions) {
    projects.push([
      "road" + r,
      name + "の橋",
      r,
      2,
      45 + 45 * r,
      names[1] +
        "から" +
        names[4] +
        "へ直行できる。" +
        (r < 5
          ? "さらに" +
            names[4] +
            "の東に国境の町が開き、" +
            regions[get(r, 12).border.next].name +
            "への道がつながる。本編の封印は有効。"
          : ""),
    ]);
    projects.push([
      "branch" + r,
      name + "支部",
      r,
      4,
      100 + 60 * r,
      "交易路を開通。特産品は" + IT[goods[r]].n + "。",
      worker + "を救出し、" + names[4] + "を訪れる",
      (f) => f["settler" + r] && seen(r, 4),
    ]);
  }
  const can = (p) =>
    !S.fl[p[0]] &&
    mats(p[2]) >= p[3] &&
    S.gold >= p[4] &&
    (!p[7] || p[7](S.fl));
  const tradeWait = () => Math.max(0, 120 + (S.fl.tradeAt || 0) - S.steps);
  const hint = () => {
    let f = S.fl,
      v = zone();
    if (v?.ocean)
      return "海賊船を倒すと宝の地図が手に入る。真珠の港は東西30・南北26。";
    if (v?.i === 2 && !f["settler" + v.r])
      return "中央の「！」に話しかけて、" + v.region.worker + "を助けよう。";
    if (v?.i === 9) return "守り手の証と南の碑文の印で東の宝物庫へ。";
    if (!f.settler0)
      return "村の西に青帆の港。港から北へ２つ進み、風車と花の丘で森の大工を助けよう。";
    if (!f.harbor)
      return "洞くつのオーガを倒し、風切り杉４個と120Gで港を復興しよう。現地の光る鉱石を調べて素材を集めよう。";
    if (!f.vis_w5x1) return "青帆の港の南で船に乗り、蒼海諸島へ。";
    if (!f.airship && f.boss3)
      return "地底から火口の高原へ。北の火山にいる飛空艇技師を助けよう。";
    return (
      v?.region.rumor ||
      "世界地図で目的地を選ぼう。印を置くと矢印が道案内をするよ。"
    );
  };
  function frontier(message = "", r = zone()?.r || 0, tab = 0) {
    const f = S.fl,
      z = regions[r],
      b = branches(),
      a = projects.filter((p) =>
        tab ? localProject(p) && p[2] === r : !localProject(p),
      );
    let top = panel(
      '<div class="heroRow"><b>王国開拓　支部 ' +
        b.length +
        " / 8</b><em>" +
        S.gold +
        'G</em></div><p class="sun">' +
        (message || hint()) +
        "</p>" +
        btn("builds", "建設と乗り物", 0, !tab) +
        btn("branch", "地方と交易", r, !!tab) +
        button("mv", "牧場探検隊", "safari"),
    );
    let reg = tab
      ? panel(
          regions
            .map(({ name, r: i }) => btn("branch", name, i, i === r))
            .join("") +
            "<p>" +
            z.material +
            " × " +
            mats(r) +
            "　" +
            z.worker +
            (f["settler" + r] ? "　王都に到着" : "　" + z.names[2] + "で救出") +
            "</p>" +
            btn("way", "救出地を案内", id(r, 2), false, !!H.blocked(id(r, 2))) +
            btn(
              "way",
              "支部の町を案内",
              id(r, 4),
              false,
              !!H.blocked(id(r, 4)),
            ),
        )
      : "";
    let cargo = b.length
      ? panel(
          "<b>交易所</b>　120歩ごとに各支部から特産品と60G<p>" +
            b.map(({ r }) => IT[goods[r]].n).join(" ・ ") +
            "</p>" +
            btn(
              "cargo",
              tradeWait() ? "到着まで " + tradeWait() + "歩" : "受け取る",
              "",
              true,
              !!tradeWait(),
            ),
        )
      : "";
    let list = a
      .map((p) => {
        let [k, n, j, q, c, d, h, ok] = p,
          built = f[k];
        return panel(
          '<div class="heroRow"><b>' +
            n +
            "</b><em>" +
            (built ? "完成" : c + "G") +
            "</em></div><p>" +
            d +
            "</p>" +
            (built
              ? k === "sails"
                ? btn(
                    "flag",
                    "船旗を染める　" + ["白", "赤", "青", "金"][f.flag || 0],
                  )
                : ""
              : "<small>" +
                regions[j].material +
                " " +
                mats(j) +
                " / " +
                q +
                (ok && !ok(f) ? "<br>条件　" + h : "") +
                "</small> " +
                btn("build", "建設する", k, true, !can(p))),
        );
      })
      .join("");
    const travelLinks = tab
      ? ""
      : panel(
          "<b>王都の工房</b><p>造船所　" +
            (f.settler0
              ? f.harbor
                ? "帆船が完成"
                : "大工が着任"
              : "森の大工を救出しよう") +
            " ／ 発着場　" +
            (f.airship
              ? "完成"
              : f.settler3
                ? "工事中"
                : "技師を待っています") +
            "</p>" +
            (f.settler0 || f.settler3
              ? button("hg", "星灯りの広場へ", "capital", false, !Hearth.open())
              : "") +
            (!f.airship && f.boss3
              ? btn("way", "赤熱の火山を案内", id(3, 2))
              : ""),
        );
    ov(mhead() + top + reg + cargo + travelLinks + list);
  }
  function advance() {
    let f = S.fl;
    if (f.scout && f.returnAt === S.steps)
      celebrate("牧場探検隊が帰ってきた！");
    if (f.tradeAt !== undefined && f.tradeAt + 120 === S.steps)
      celebrate("地方から交易品が届いた！");
  }
  H.handlers.push((a, i) => {
    let f = S.fl;
    if (a === "branch" && regions[+i]) frontier("", +i, 1);
    else if (a === "builds") frontier();
    else if (a === "flag" && f.sails) {
      f.flag = ((f.flag || 0) + 1) % 4;
      save();
      frontier("船旗の色を変えた。");
    } else if (a === "build") {
      let p = projects.find((p) => p[0] === i);
      if (!p || !can(p)) return true;
      let [k, n, r, q, c] = p;
      f["mat" + r] -= q;
      S.gold -= c;
      f[k] = 1;
      if (k.startsWith("branch") && f.tradeAt === undefined)
        f.tradeAt = S.steps;
      fieldGuide.key = null;
      save();
      jin([65, 69, 72, 77]);
      frontier(n + "が完成！ " + p[5], r, +/^(road|branch)/.test(k));
    } else if (a === "cargo") {
      if (tradeWait() || !branches().length) return true;
      for (let { r } of branches()) {
        let k = goods[r];
        S.inv[k] = (S.inv[k] | 0) + 1;
        S.gold += 60;
        H.take(r);
      }
      if (f.nocturne) S.inv.biggem = (S.inv.biggem | 0) + 1;
      f.tradeAt = S.steps;
      save();
      frontier(
        "各地の特産品と開拓素材、" + branches().length * 60 + "Gを受け取った。",
      );
    } else return false;
    return true;
  });
  H.layers.push((g, L, cx, cy, t) => {
    let v = zone(),
      f = S.fl,
      q = S.quiet ? 0 : t / 1000;
    if (v?.town) {
      let x = v.cx * 16 + 8 - cx,
        y = 6 * 16 - cy;
      if (v.i === 1 && v.r === 3 && f.airship)
        H.sprite(g, 14, x - 43, y - 13 + Math.sin(q * 2) * 3, 39);
      if (f["branch" + v.r]) {
        for (let dx of [-28, 29]) {
          g.fillStyle = "#75412b";
          g.fillRect(x + dx, y - 23, 2, 26);
          g.fillStyle = "#fbca60";
          g.fillRect(x + dx, y - 23, 10, 8);
          g.fillStyle = "#a43242";
          g.fillRect(x + dx + 1, y - 22, 8, 5);
          g.fillRect(x + dx + 9, y - 21 + Math.round(Math.sin(q * 5)), 5, 5);
        }
        // Each new trade link adds a traveller to the market circuit.
        const routes = branches(),
          count = S.fl.lite ? 1 : Math.min(4, routes.length);
        for (let j = 0; j < count; j++) {
          const turn = q * (0.23 + j * 0.019) + j * 4.45 + v.r;
          const tx = v.cx + Math.sin(turn) * (v.cx - 4),
            ty = v.cy + (j % 2);
          const ax = tx * 16 + 8 - cx,
            ay = ty * 16 + 16 - cy;
          if (
            ax < -18 ||
            ax > 210 ||
            ay < 0 ||
            ay > 250 ||
            Math.abs(tx - P.fx) + Math.abs(ty - P.fy) < 1.05
          )
            continue;
          const c = [
            K.cowboy,
            K.dancer,
            K.dwarf,
            K.explorer,
            K.miko,
            K.captain,
            K.pilot,
            K.bard,
          ][routes[j].r];
          L.push({
            y: ty * 16,
            f: () =>
              FieldArt.draw(g, c, ax, ay, t, {
                moving: !S.quiet,
                d: Math.cos(turn) > 0 ? "r" : "l",
                seed: j + 7,
              }),
          });
        }
      }
    }
    if (MAP === "capital")
      for (let r = 0; r < 8; r++)
        if (f["settler" + r]) {
          let x = (7 + (r % 4) * 3) * 16 + 8 - cx + Math.sin(q * 0.5 + r) * 8,
            y = (r < 4 ? 9 : 15) * 16 - cy;
          let worker = NPC[id(r, 2)].find((e) => e.job === "rescue");
          L.push({
            y: y + cy - 16,
            f: () =>
              FieldArt.draw(g, worker.c, x, y, t, {
                seed: r,
                moving: true,
                d: Math.cos(q * 0.5 + r) > 0 ? "r" : "l",
              }),
          });
        }
  });
  // A second affinity keeps all five existing evolutions and their shiny palettes.
  const titles = [
    "翠風",
    "陽炎",
    "霜花",
    "紅蓮",
    "黒月",
    "真珠",
    "天翼",
    "星蝕",
  ];
  const tones = [
    "#87efae",
    "#ffd16b",
    "#9ce3fc",
    "#ff753e",
    "#d689f2",
    "#83fff8",
    "#fffcb4",
    "#bc96ff",
  ];
  const sig = (c) => (c >= 1000 ? (S?.fl?.["awake_" + c] | 0) - 1 : -1);
  const stats = ["spd", "atk", "def", "atk", "mat", "mhp", "mmp", "mat"];
  const element = (c) => titles[sig(c)] || "";
  const harmony = (c, r) => regions[r]?.pool.some((k) => K[k] === SP(c));
  const duration = (c, r) =>
    Math.max(
      35,
      100 -
        15 * !!S.fl["branch" + r] -
        25 * harmony(c, r) -
        15 * (S.fl.paddock === r) -
        10 * !!Ranch.form(c) -
        10 * !!S.fl.settler2 -
        10 * (r === 2 && S.fl.snowPark && harmony(c, 2) ? 1 : 0),
    );
  const candidates = () =>
    S.res.filter(
      (c) =>
        c >= 1000 && S.inst[c] && !(H.ride() === "wing" && H.flyer() === c),
    );
  const habitats = [
    "若草の丘",
    "サボテン園",
    "雪の広場",
    "火山の岩場",
    "月光の森",
    "珊瑚の浜",
    "雲の庭",
    "星の箱庭",
  ];
  const available = (r) => seen(r) || seen(r, 1);
  function safari(msg = "", r = S.fl.scoutZone || 0) {
    let f = S.fl,
      member = f.scout,
      z = regions[r] || regions[0],
      wait = Math.max(0, (f.returnAt || 0) - S.steps);
    let top = panel(
      '<div class="heroRow"><b>牧場探検隊</b><em>木の実 × ' +
        (f.berries ?? 3) +
        "</em></div><p>" +
        (msg ||
          "訪れた大陸に控えの仲間を送り出そう。地元の魔物や進化した仲間は早く帰ってくるよ。") +
        "</p>" +
        button("mv", "牧場へ", "ranch") +
        button("mv", "開拓と交易", "frontier") +
        button("hg", "放牧場へ行く", "pasture", false, !Hearth.open()),
    );
    let a =
      member && S.inst[member]
        ? panel(
            "<b>" +
              NM(member) +
              "　→　" +
              regions[f.scoutZone].name +
              "</b><p>" +
              (wait ? "帰還まであと " + wait + "歩" : "探検から帰ってきた！") +
              "</p>" +
              btn("receive", "報告を聞く", "", true, !!wait) +
              (wait ? btn("recall", "報酬なしで呼び戻す") : ""),
          )
        : panel(
            "<b>探検先</b><p>" +
              regions
                .map(({ r: j, name }) =>
                  btn("region", name, j, j === r, !available(j)),
                )
                .join("") +
              "</p>" +
              (!available(r)
                ? "訪れた地域を選ぼう。最初は村の西の港へ。"
                : z.material +
                  "、" +
                  IT[goods[r]].n +
                  "、木の実を獲得。３回に一度、星の種も発見！<p>" +
                  (candidates()
                    .map((c) =>
                      btn(
                        "scout",
                        NM(c) +
                          (harmony(c, r) ? " ★" : "") +
                          "　" +
                          duration(c, r) +
                          "歩",
                        c + "_" + r,
                      ),
                    )
                    .join("") ||
                    "牧場で「牧場で休む」を選び、控えの仲間を用意しよう。") +
                  "</p>"),
          );
    let past = panel(
      "<b>放牧場の環境</b><p>町や野外へ着くと開放。同じ地域への探検が15歩短縮。地元の仲間を優先して放牧します。</p><p>" +
        (f.snowPark
          ? "雪原が誕生！ 雪国の仲間の探検がさらに10歩短縮。"
          : "雪国の仲間を迎えると小さな雪原ができます。") +
        "</p>" +
        (!f.playyard || !f.dojopark
          ? btn("builds", "遊び場と訓練コースを造る")
          : "") +
        habitats
          .map((s, i) =>
            btn(
              "habitat",
              s,
              i,
              (f.paddock || 0) === i,
              i !== 0 && !available(i) && !(i === 2 && f.snowPark),
            ),
          )
          .join(""),
    );
    let rare = Object.keys(CH)
      .map(Number)
      .filter(
        (c) =>
          f["shine" + c] ||
          f["rarity" + c] ||
          Ranch.pets().some((k) => SP(k) === c && D(k).sh),
      );
    let book = panel(
      "<b>希少種の記録　" +
        rare.length +
        "種</b><p>★ 珍しい群れ　✦ 色違い</p>" +
        (rare
          .map(
            (c) =>
              (f["shine" + c] ||
              Ranch.pets().some((k) => SP(k) === c && D(k).sh)
                ? "✦ "
                : "★ ") + CH[c].n,
          )
          .join(" ／ ") || "隠し道の奥では珍しい群れに出会いやすい。"),
    );
    ov(mhead() + top + a + past + book);
  }
  function petInfo(c) {
    let a = element(c),
      f = S.fl;
    if (f.scout === c)
      return panel(
        "<b>探検に出発中</b> " + button("mv", "探検隊を見る", "safari"),
      );
    return panel(
      "<b>地域進化　" +
        (a ? a + "の姿" : "未覚醒") +
        "</b><p>進化済み・♥60で、精霊の祝福と地方素材３個を使えます。元の進化と色違いはそのまま。別の姿に切替可能。新技は全体魔法「波動」。</p>" +
        regions
          .filter(({ r }) => f["vision" + r])
          .map(({ r, material }) =>
            btn(
              "awake",
              titles[r] +
                "の姿　" +
                ["速", "攻", "防", "攻", "魔", "HP", "MP", "魔"][r] +
                "＋8％　" +
                material +
                " " +
                mats(r) +
                "/3",
              c + "_" + r,
              sig(c) === r,
              !Ranch.form(c) ||
                Ranch.bond(c) < 60 ||
                sig(c) === r ||
                mats(r) < 3,
            ),
          )
          .join("") +
        (!regions.some(({ r }) => f["vision" + r])
          ? "各地の北の野原を抜けて、夜か天候が変わった時に妖精を訪ねよう。"
          : ""),
    );
  }
  function paddock(g, t) {
    let r = S.fl.paddock || 0,
      q = S.quiet ? 0 : t * 0.001;
    g.save();
    H.parkArt(g, q);
    for (let i = 0; i < 6; i++) {
      let x = i % 2 === 0 ? 132 : 469,
        y = [207, 207, 302, 302, 428, 428][i];
      g.fillStyle =
        r === 2 || (i === 0 && S.fl.snowPark) ? "#9fd9f832" : tones[r] + "88";
      g.beginPath();
      g.ellipse(x, y + 6, 65, 14, 0, 0, 7);
      g.fill();
      H.sprite(
        g,
        [8, 11, 9, 3, 10, 11, 7, 5][S.fl.snowPark && i === 0 ? 2 : r],
        i % 2 ? 552 : 52,
        y + 4,
        54,
      );
      g.fillStyle = tones[r];
      for (let j = 0; j < 6; j++)
        g.fillRect(
          x + Math.sin(q + j * 5) * 37,
          y - 10 - j * 5 + Math.sin(q * 2 + j) * 4,
          3,
          3,
        );
    }
    if (S.fl.stable) H.sprite(g, 12, 216, 146, 55);
    if (S.fl.orchard)
      for (let k = 0; k < 3; k++) {
        H.sprite(g, 8, 60 + k * 68, 140, 72);
        g.fillStyle = "#f34e34";
        g.fillRect(45 + k * 68, 111, 6, 6);
      }
    g.restore();
  }
  H.handlers.push((a, i) => {
    let f = S.fl,
      c = f.scout;
    let [k, r] = String(i).split("_").map(Number);
    switch (a) {
      case "region":
        safari("", k);
        break;
      case "habitat":
        if (
          k === 0 ||
          (regions[k] && available(k)) ||
          (k === 2 && f.snowPark)
        ) {
          f.paddock = k;
          f.herd_page = 0;
          save();
          safari(habitats[k] + "に変わりました。", k);
        }
        break;
      case "scout":
        if (!c && candidates().includes(k) && regions[r] && available(r)) {
          f.scout = k;
          f.scoutZone = r;
          f.returnAt = S.steps + duration(k, r);
          save();
          safari(NM(k) + "が探検に出発！");
        }
        break;
      case "recall":
        f.scout = 0;
        save();
        safari("おかえり！");
        break;
      case "receive": {
        if (!c || !S.inst[c] || S.steps < f.returnAt) return true;
        let j = f.scoutZone,
          n = (harmony(c, j) ? 3 : 2) * (f.sanctuary ? 2 : 1),
          item = goods[j];
        H.take(j, n);
        S.inv[item] = (S.inv[item] | 0) + 2;
        D(c).love = Math.min(100, Ranch.bond(c) + 6);
        f.berries = (f.berries ?? 3) + 2;
        f.missions = (f.missions | 0) + 1;
        if (f.missions % 3 === 0) f.starseed = 1;
        f.scout = 0;
        save();
        jin([60, 67, 72]);
        safari(
          NM(c) +
            "が帰還！ ♥＋6　" +
            regions[j].material +
            " × " +
            n +
            "、" +
            IT[item].n +
            " × 2、木の実 × 2" +
            (f.missions % 3 ? "" : "、星の種"),
        );
        break;
      }
      case "awake":
        if (
          Ranch.pets().includes(k) &&
          regions[r] &&
          Ranch.form(k) &&
          Ranch.bond(k) >= 60 &&
          mats(r) >= 3 &&
          f["vision" + r] &&
          sig(k) !== r
        ) {
          f["mat" + r] -= 3;
          f["awake_" + k] = r + 1;
          let s = cst(k);
          D(k).hp = Math.min(s.mhp, D(k).hp);
          D(k).mp = Math.min(s.mmp, D(k).mp);
          save();
          jin([65, 69, 76, 77]);
          Ranch.pet(k, element(k) + "の姿に覚醒した！");
        }
        break;
      default:
        return false;
    }
    return true;
  });
  Object.assign(H, {
    frontier,
    mats,
    advance,
    seen,
    hint,
    branches,
    projects,
    safari,
    paddock,
    petInfo,
    sig,
    element,
    tones,
    harmony,
    aspect: (c) => stats[sig(c)],
  });
})(Horizon);
