// The capital is an extension of the village. Milestones are derived, including for older adventures.
const Hearth = (() => {
  const { round: r, sin, cos, PI, floor } = Math;
  const stages = [
    ["消えた灯", "東の広場に仲間が集まり始めた。", "洞くつのオーガを倒す"],
    [
      "パンの香り",
      "パン屋が開き、東の道具屋が品物を届ける。",
      "遺跡のドラゴンを倒す",
    ],
    ["花の街", "住宅と花壇が戻り、子どもが遊び始めた。", "氷の雪女を倒す"],
    ["職人の街", "鍛冶屋・酒場・市が開いた。", "地底のゴーレムを倒す"],
    [
      "水の王都",
      "城門と噴水が完成。広場に水が戻った。",
      "魔王の三つの姿を倒す",
    ],
    ["星灯りの祝祭", "花火と旗がみんなを迎える。", "深淵の死神を倒す"],
    [
      "伝説の王国",
      "城壁に金の星が灯り、王国の歴史が刻まれた。",
      "全地域に灯りが戻った！",
    ],
  ];
  const sites = [
    // x,y,asset,lv,facility
    [4, 5, 2, 3, "星の礼拝堂"],
    [11, 5, 6, 5, "王城の門"],
    [18, 5, 3, 4, "星見の酒場"],
    [4, 11, 4, 4, "鍛冶屋"],
    [11, 11, 7, 5, "王冠の噴水"],
    [18, 11, 5, 4, "朝市"],
    [4, 17, 1, 1, "モンスター牧場"],
    [18, 17, 5, 2, "パンと道具の店"],
  ];
  const projects = [
    ["花の小径", "wildherb", 3, 90, "牧場の木の実が一度に２個採れる。"],
    [
      "かまどの修理",
      "ironore",
      2,
      180,
      "敵を５体倒すごとに焼きたてパン。歩いている仲間のHPを15％回復。",
    ],
    [
      "星明かりの街灯",
      "shard",
      2,
      240,
      "牧場の訓練で得られる経験値が50％増える。",
    ],
    [
      "星の水路",
      "silverore",
      2,
      360,
      "敵を５体倒すごとに市場から魔法の小びんが届く。",
    ],
    ["金の紋章", "gem", 1, 500, "城門の飾りが完成。命の木の実を３個もらえる。"],
  ];
  const residents = [
    [1, 16, 14, "花壇", "明日は白い花も植えましょう。"],
    [23, 6, 6, "礼拝堂", "帰ってくる人の数だけ、ろうそくを灯します。"],
    [3, 12, 7, "巡回", "門から牧場まで、異常なし！"],
    [20, 6, 12, "鍛冶場", "次はあの子のために小さな蹄鉄を打つぞ。"],
    [2, 2, 7, "街灯", "魔法の火は、雨が降っても消えないよ。"],
    [35, 17, 7, "舞台", "星の下でもう一度、踊りましょう！"],
    [33, 2, 14, "祈り", "芽がひらきますように。"],
    [27, 7, 15, "水くみ", "きゅっ！"],
    [12, 14, 11, "噴水", "スイリョウ、リョウコウ。"],
    [37, 20, 13, "荷運び", "樽ならいくつでも運ぶぞ！"],
    [70, 15, 4, "城壁", "城壁の向こうまでよく見えます。"],
    [21, 8, 10, "稽古", "ひと振りごとに、昨日の自分を超えるのだ。"],
    [45, 8, 16, "森番", "草原の西へ。木橋を越えたら金の葉を探してね。"],
  ];
  const lv = () =>
    1 + [1, 2, 3, 4, 5, 6].filter((i) => S?.fl?.["boss" + i]).length;
  const flag = (i) => "city_" + i;
  const built = (i) => !!S.fl[flag(i)];
  const won = () =>
    Object.values(S.bs || {}).reduce((a, b) => a + (b.d || 0), 0);
  const total = () => projects.filter((_, i) => built(i)).length;
  const area = Trails.area("capital", "星灯りの広場", 23, 21, ".", "T");
  Trails.rect(area, 10, 1, 3, 19, "p");
  for (let y of [6, 12, 18]) Trails.rect(area, 2, y, 19, 1, "p");
  for (let x of [7, 15]) Trails.rect(area, x, 5, 1, 14, "p");
  for (let x of [8, 13]) Trails.rect(area, x, 13, 2, 2, "h");
  for (let [x, y] of sites) Trails.rect(area, x - 1, y - 2, 3, 3, "h");
  Trails.rect(area, 11, 12, 1, 7, "p");
  Trails.rect(MAPS.village.g, 11, 11, 8, 1, "p");
  Trails.link("village", 19, 11, "capital", 11, 19, 11, 20, 18, 11);
  Object.assign(WARPOK, { capital: 1, grove: 1 });
  TOWNS.capital = 1;
  WINGD.capital = [11, 19];
  WMG.push(["王国の東と森", ["capital", "grove", "ravine", "vault"]]);
  let last = "";
  const open = () => !!WARPOK[MAP] && mode === "field";
  function travel(to) {
    if (!open() || !["capital", "pasture"].includes(to)) return;
    cl2();
    resetInput();
    setMap(to, ...WINGD[to], "u");
    save();
  }
  function visit() {
    if (!S?.fl || mode !== "field") return;
    if (
      (MAP === "village" || MAP === "capital") &&
      lv() > 1 &&
      S.fl.city_seen !== lv()
    ) {
      S.fl.city_seen = lv();
      celebrate("復興 Lv." + lv() + "　" + stages[lv() - 1][0]);
      save();
    }
  }
  const names = () =>
    residents.filter(([i]) => S.own[i] || S.fl["at_home_" + i]);
  function service(j) {
    let [x, y, i, n, label] = sites[j];
    if (lv() < n)
      return say(
        [
          "復興Lv." + n + "で「" + label + "」が完成する。",
          stages[lv() - 1][2] + "と、町がまた一歩進むよ。",
        ],
        "工事の立て札",
      );
    if (j === 6) {
      resetInput();
      setMap("pasture", 9, 14, "u");
      save();
      return;
    }
    if (j === 3) return smithV();
    if (j === 2) return tavernV();
    if (j === 5 || j === 7)
      return shopV(
        j === 5
          ? [
              "hipotion",
              "megapotion",
              "ether",
              "revive",
              "wildherb",
              "ironore",
            ].filter((k) => IT[k]?.p)
          : ["potion", "ether", "wing"],
        false,
      );
    if (j === 1) {
      setMap("castle", 9, 13, "u");
      save();
      return;
    }
    if (j === 0)
      return say(
        [
          "祭壇には、救い出した仲間の名が並んでいる。",
          names()
            .map(([i]) => CH[i].n)
            .join("、") || "最初の名前は、これから。",
        ],
        label,
      );
    return say(
      [
        "冠から落ちる水に、七つの灯りが映り込んでいる。",
        "町の工事は「王国」から。素材かゴールドを使えるよ。",
      ],
      label,
    );
  }
  function door(x, y) {
    if (MAP !== "capital") return;
    return sites.find(([a, b]) => Math.abs(x - a) <= 1 && y >= b - 2 && y <= b);
  }
  function location() {
    if (MAP !== "capital") return MAPS[MAP].n;
    let [dx, dy] = DIR[P.d],
      s = door(P.x + dx, P.y + dy);
    const place=Horizon.workshop(P.x+dx,P.y+dy);
    if(place)return place;
    if (s) return lv() >= s[3] ? s[4] : "建設予定 Lv." + s[3];
    return MAPS[MAP].n;
  }
  function near(x, y) {
    if (MAP !== "capital") return null;
    const work=Horizon.workshop(x,y);
    if(work)return ()=>{resetInput();if(work==="王立飛空艇発着場" && S.fl.airship) navigate("travel");else navigate("frontier")};
    const j = sites.findIndex(
      ([a, b]) => Math.abs(x - a) <= 1 && y >= b - 2 && y <= b,
    );
    if (j >= 0) return () => service(j);
    const h = names().find(([i, a, b]) => x === a && y === b);
    if (h) return () => say([h[4]], CH[h[0]].n);
  }
  function person(m) {
    if (m !== "capital") return [];
    return names().map(([c, x, y, job, text]) => ({
      c,
      x,
      y,
      n: CH[c].n,
      t: "citizen",
      text: [text],
    }));
  }
  function flags(g, x, y, w, t) {
    for (let i = 0; i < w; i += 3) {
      let j = r(10 * sin((i / w) * PI));
      box(g, "#653438", x + i, y + j, 3, 2);
      if (i % 15 === 0)
        for (let z = 0; z < 10; z++)
          box(
            g,
            ["#ed5766", "#ffdf58", "#55d4ff"][(i / 15) % 3],
            x + i + z * 0.4,
            y + j + z,
            10 - z,
            1,
          );
    }
  }
  function sparkle(g, x, y, c) {
    box(g, c, x - 3, y, 7, 1);
    box(g, c, x, y - 3, 1, 7);
    box(g, "#fffde5", x, y, 2, 2);
  }
  function show(g, t, w, h) {
    for (let j = 0; j < 4; j++) {
      let a = t * 0.00045 + j * 0.25,
        q = a % 1,
        x = (j * 153 + floor(a) * 89 + 45) % w,
        y = h * 0.18 + (j % 2) * h * 0.21;
      if (q < 0.22) {
        box(g, "#ffd681", x, h * (0.8 - q * 2.6), 2, 7);
        continue;
      }
      for (let i = 0; i < 23; i++) {
        let z = i * 2.4,
          d = (q - 0.22) * 75 * (1 + (i % 2) * 0.24);
        if (q < 0.7 || i % 3 === 0)
          sparkle(
            g,
            x + cos(z) * d,
            y + sin(z) * d + q * q * 26,
            ["#ffce52", "#ff7692", "#84ffee", "#aaacff"][j],
          );
      }
    }
  }
  function ground(g, m, stamp) {
    let l = lv();
    if (m === "village") {
      for (let k = 0; k < 3; k++)
        if (l >= 3 || built(0))
          for (let x of [259, 373]) garden(g, x, 236 + 20 * k);
      return;
    }
    if (m !== "capital") return;
    if (l >= 5) {
      for (let x = 26; x < 714; x += 22) {
        box(g, "#4b4268", x, 1, 22, 43);
        box(g, "#998fc0", x, 5, 21, 29);
        box(g, "#5b5779", x, 20, 21, 3);
        box(g, "#c5c5da", x, 0, 14, 9);
        if (l === 7 || built(4)) sparkle(g, x + 9, 19, "#ffce46");
      }
    }
    for (let [x, y, id, n] of sites) {
      const X = x * 32 + 16,
        Y = (y + 1) * 32;
      box(g, "#1f293851", X - 54, Y - 10, 108, 12);
      if (l < n) {
        Trails.art(g, 0, X, Y, 93, 80);
        for (let j of [-1, 1]) {
          box(g, "#743e2c", X + j * 35, Y - 19, 4, 24);
          box(g, "#fcce79", X + j * 35 - 4, Y - 18, 12, 6);
        }
      } else {
        Trails.art(
          g,
          id,
          X,
          Y,
          id === 6 ? 156 : id === 7 ? 102 : 125,
          id === 6 ? 150 : id === 7 ? 100 : 111,
        );
        if (l >= 3) for (let j of [-1, 1]) garden(g, X + j * 55, Y - 2);
      }
    }
    for (let x of [288, 448]) {
      if ((x===288 && S.fl.settler0)||(x===448 && (S.fl.settler3||S.fl.airship)))continue;
      box(g, "#3021374a", x - 33, 474, 66, 8);
      if (l >= 3) {
        stamp(g, x < 350 ? 8 : 5, x, 481, 78, 70);
        for (let j of [-1, 1]) garden(g, x + j * 26, 481);
      } else Trails.art(g, 0, x, 479, 74, 56);
    }
    if (l >= 3 || built(0))
      for (let j = 0; j < 7; j++)
        for (let x of [84, 521]) garden(g, x + j * 13, 471);
    if (built(3))
      for (let y of [252, 441])
        for (let i = 1; i < 22; i++) {
          box(g, "#3976ac", 32 * i, y, 32, 9);
          box(g, "#91eafa", 32 * i, y + 2, 27, 2);
          if ([7, 10, 11, 12, 15].includes(i))
            box(g, "#ad7440", 32 * i, y - 2, 32, 13);
        }
  }
  function garden(g, x, y) {
    box(g, "#276043", x - 7, y - 5, 15, 6);
    for (let j of [-5, 1, 6]) {
      box(g, "#a0c543", x + j, y - 9, 2, 9);
      box(g, j === 1 ? "#ff6786" : "#fff7ab", x + j - 2, y - 10, 6, 5);
      box(g, "#ffc631", x + j, y - 9, 2, 2);
    }
  }
  function animate(g, m, t) {
    let l = lv(),
      q = S.quiet ? 0 : t;
    if (m === "village") {
      if (l >= 6 && !S.quiet) show(g, q, 625, 300);
      for (let j = 0; j < 3; j++) {
        let a = j * 4;
        box(g, "#713435", 575 + a, 365 - a, 5, 5 + a * 2);
        box(g, "#ffe665", 574 + a, 364 - a, 4, 4 + a * 2);
      }
      return;
    }
    if (m !== "capital") return;
    Horizon.workshopArt(g,q);
    if (l >= 3) {
      for (let j = 0; j < 2; j++) {
        let x = 332 + sin(q * 0.0016 + j * PI) * 35;
        FieldArt.draw(g, j ? 100 : K.rabbit, x, 496 + j * 32, q, {
          title: true,
          d: cos(q * 0.0016 + j * PI) > 0 ? "r" : "l",
          moving: !!q,
        });
      }
    }
    if (l >= 5)
      for (let i = 0; i < 28; i++)
        box(
          g,
          "#c0faff",
          368 + sin(i) * 31,
          355 + ((q * 0.03 + 13 * i) % 21),
          2,
          3,
        );
    if (l >= 6) {
      flags(g, 150, 88, 427, q);
      flags(g, 199, 411, 328, q);
      if (!S.quiet) show(g, q, 714, 340);
    }
    if (l === 7)
      for (let i = 0; i < 16; i++)
        sparkle(
          g,
          368 + cos(q * 0.001 + (i * PI) / 8) * 88,
          128 + sin(q * 0.001 + (i * PI) / 8) * 28,
          "#ffde69",
        );
    for (let x of [202, 492])
      for (let y of [212, 393, 587])
        if (built(2) || l > 4) {
          box(g, "#392137", x, y - 22, 4, 29);
          box(g, "#7e4042", x - 5, y - 34, 14, 17);
          box(g, "#ffe475", x - 3, y - 32, 10, 11);
          sparkle(g, x + 6, y - 29 + sin(q * 0.002), "#fffabb");
        }
  }
  function work(g, e, cx, cy, t) {
    const x = e.x * 16 + 8 - cx,
      y = e.y * 16 + 16 - cy,
      q = S.quiet ? 0 : t;
    if (x < -16 || y < 0 || x > 212 || y > 252) return;
    let active = sin(q * 0.003 + e.c) > 0.4;
    FieldArt.draw(g, e.c, x + (e.c === 3 ? r(sin(q * 0.002) * 5) : 0), y, q, {
      moving: e.c === 3 && !S.quiet,
      d: e.c === 3 && cos(q * 0.002) < 0 ? "l" : active ? "d" : "r",
      seed: e.c * 0.7,
    });
    if (e.c === 1)
      for (let j = 0; j < 4; j++)
        box(g, "#9eeefe", x + 6 + j, y - 7 + ((q / 100 + j * 3) % 8), 1, 2);
    if (e.c === 23)
      for (let j = 0; j < 3; j++)
        box(g, "#ffee99", x - 6 + j * 6, y - 18 + sin(q * 0.004 + j), 2, 2);
    if (e.c === 20) {
      box(g, "#4b2a40", x + 6, y - 3, 9, 3);
      box(g, "#a4b2cf", x + 6, y - 6, 9, 3);
      box(g, "#4c2f2e", x + 7, y - (active ? 10 : 6), 2, 6);
      box(g, "#7484ba", x + 5, y - (active ? 12 : 8), 7, 3);
      if (!active) sparkle(g, x + 10, y - 6, "#ffaf41");
    }
  }
  function key() {
    return [lv(), ...projects.map((_, i) => +built(i)), +!!S.fl.settler0,+!!S.fl.settler3,+!!S.fl.airship].join("");
  }
  return {
    ground,
    animate,
    work,
    door,
    location,
    lv,
    won,
    near,
    person,
    visit,
    travel,
    open,
    stages,
    key,
    built,
    total,
    names,
    projects,
    flag,
  };
})();
const Council = (() => {
  const H = Hearth;
  function town(msg = "") {
    let l = H.lv(),
      a = H.stages[l - 1],
      n = H.names();
    let info = `<div class="realm"><em>復興 Lv.${l} ／ 7</em>　<b>${a[0]}</b><div class="sevens">${H.stages.map((_, i) => '<i class="' + (i < l ? "on" : "") + '"></i>').join("")}</div>${a[1]}<p>次の目標　${a[2]}</p></div>`;
    let b =
      button("hg", "広場へ行く", "capital", true, !H.open()) +
      button("mv", "牧場の仲間", "ranch") +
      button("mv", "開拓と交易", "frontier", true) +
      button("mv", "試練", "tower");
    let guide = panel(
      '<b>広場の案内</b>　<small>建物をタップ、または前でＡ</small><div class="sites">' +
        [
          "星の礼拝堂",
          "王城の門",
          "星見の酒場",
          "鍛冶屋",
          "王冠の噴水",
          "朝市",
          "牧場",
          "南の通り",
          "パンと道具の店",
        ]
          .map(
            (s, i) =>
              '<span class="' +
              (l >= [3, 5, 4, 4, 5, 4, 1, 1, 2][i] ? "lit" : "") +
              '">' +
              s +
              "</span>",
          )
          .join("") +
        "</div>",
    );
    let service =
      H.built(1) || H.built(3)
        ? panel(
            "工房からの届け物　" +
              button("parcel", "受け取る", "", true, !parcel()) +
              "<br><small>敵を５体倒すごとにお届け。倒した数 " +
              Math.min(5, Math.max(0, H.won() - (S.fl.parcelAt || 0))) +
              "／5</small>",
          )
        : "";
    ov(
      mhead() +
        panel(
          info +
            b +
            (!H.open()
              ? "<small>ワープできる場所か、村の東口から広場へ。</small>"
              : "") +
            (msg ? '<p class="sun">' + msg + "</p>" : ""),
        ) +
        service +
        panel(
          "<b>王国の工事　" +
            H.total() +
            " / 5</b>　" +
            S.gold +
            " G" +
            H.projects
              .map(
                ([n, k, q, g, d], i) =>
                  `<div class="project"><strong>${n}</strong>　${H.built(i) ? "<em>完成</em>" : l < i + 1 ? "復興Lv." + (i + 1) + "で解放" : ""}<br><small>${d}</small>${l > i && !H.built(i) ? "<br>" + button("build", IT[k].n + " " + (S.inv[k] || 0) + "／" + q, i + "m", true, (S.inv[k] || 0) < q) + " または " + button("build", g + "G", i + "g", false, S.gold < g) : ""}</div>`,
              )
              .join(""),
        ) +
        guide +
        panel(
          "広場で暮らす仲間　" +
            n.length +
            "人<br>" +
            n.map(([c, x, y, job]) => CH[c].n + "・" + job).join("　") +
            "<p>草原の西の小道から森と地底湖を抜けると、忘れられた宝物庫がある。</p>",
        ),
    );
  }
  function parcel() {
    return (H.built(1) || H.built(3)) && H.won() - (S.fl.parcelAt || 0) >= 5;
  }
  function act(a, i) {
    if (a === "hg") {
      H.travel(i);
      return true;
    }
    if (a === "parcel") {
      if (!parcel()) return true;
      let m = [];
      if (H.built(1)) {
        for (let c of S.party) {
          let d = D(c),
            z = cst(c);
          if (d.hp > 0) d.hp = Math.min(z.mhp, d.hp + Math.ceil(z.mhp * 0.15));
        }
        m.push("焼きたてパンでHP回復");
      }
      if (H.built(3)) {
        S.inv.ether = (S.inv.ether || 0) + 1;
        m.push(IT.ether.n + "を入手");
      }
      S.fl.parcelAt = H.won();
      save();
      town(m.join("　"));
      return true;
    }
    if (a === "build" || a === "fund") {
      if (!/^[0-4][mg]$/.test(i)) return true;
      let j = +i[0],
        m = i[1] === "m",
        [n, k, q, g, d] = H.projects[j];
      if (H.built(j) || H.lv() <= j || (m ? !(S.inv[k] >= q) : S.gold < g))
        return true;
      if (a === "build") {
        ov(
          mhead() +
            panel(
              "<b>" +
                n +
                "</b><p>" +
                d +
                "</p>" +
                (m ? IT[k].n + " × " + q : g + "G") +
                "を使います。<br>" +
                button("fund", "工事を始める", i, true) +
                button("mv", "やめる", "realm"),
            ),
        );
        return true;
      }
      if (m) S.inv[k] -= q;
      else S.gold -= g;
      S.fl[H.flag(j)] = 1;
      if (j === 4) S.inv.fruit = (S.inv.fruit || 0) + 3;
      if (S.fl.parcelAt == null && (j === 1 || j === 3))
        S.fl.parcelAt = H.won();
      save();
      town("◆ " + n + " が完成！");
      celebrate(n + "が完成！");
      return true;
    }
    return false;
  }
  return { town, act };
})();
