// An observation is tied to an existing, reachable field landmark and the local clock.
((H) => {
  const { btn, id, zone, regions } = H;
  const sights = [
    [
      "夕映えの風車",
      2,
      2,
      "rabbit",
      "野ウサギが麦の穂を揺らし、丘を駆け下りた。",
    ],
    ["月を映す砂", 2, 3, "beetle", "甲虫の背に、オアシスの月がもう一つ。"],
    [
      "氷の花の朝",
      2,
      0,
      "penguin",
      "氷に咲いた霜の花の間を、短い足跡が続いている。",
    ],
    [
      "竜の火渡り",
      6,
      2,
      "dragon",
      "溶岩の向こうで、古竜が夕日の中に翼を広げた。",
    ],
    ["夜を告げる声", 2, 3, "owl", "古い都の鐘に応えて、森の奥から一声。"],
    [
      "潮だまりの宝石",
      6,
      1,
      "crab",
      "潮が引き、珊瑚の隙間に真珠が転がり出た。",
    ],
    ["夜明けの翼", 0, 0, "pegasus", "雲の切れ間を白い翼の群れが渡ってゆく。"],
    ["星をまとう影", 0, 3, "fox", "夜空が水面に落ち、紫の尾が星を散らした。"],
  ].map(([name, i, light, key, story], r) => {
    let m = id(r, i),
      mark = NPC[m].find((e) => e.job === "supply");
    return { name, m, light, c: K[key], key, story, mark, r };
  });
  const active = (v = zone()) =>
    v && sights[v.r].m === v.m && H.light() === sights[v.r].light
      ? sights[v.r]
      : null;
  function observe() {
    const o = active();
    if (!o || S.fl["sight" + o.r] || H.flies()) return;
    if (Math.abs(P.x - o.mark.x) + Math.abs(P.y - o.mark.y) > 2) return;
    S.fl["sight" + o.r] = 1;
    H.take(o.r, 1);
    S.fl.berries = (S.fl.berries ?? 3) + 2;
    if (S.fl.sightPin === MAP) {
      H.arrived(o.mark);
      S.fl.sightPin = "";
    }
    save();
    celebrate("発見！ " + o.name + "　木の実＋2・素材＋1");
  }
  function survey(r) {
    let o = sights[r],
      f = S.fl;
    return panel(
      '<div class="heroRow"><b>風景手帳　' +
        sights.filter((s) => f["sight" + s.r]).length +
        " / 8</b><em>" +
        ["朝", "昼", "夕", "夜"][o.light] +
        "・" +
        MAPS[o.m].n +
        "</em></div><p>" +
        (f["sight" + r]
          ? "◆ " + o.name + "<br>" + o.story
          : "◇ " +
            o.name +
            "<br>指定の時間に光る素材のそばまで歩こう。旅支度の野営で時刻を進められます。<br>初発見　木の実２個と" +
            regions[r].material +
            "１個") +
        "</p>" +
        btn("sight", "観察場所を案内", r, true, !!H.blocked(o.m)),
    );
  }
  H.layers.push((g, L, cx, cy, t) => {
    let o = active();
    if (!o) return;
    let q = S.quiet || S.fl.lite ? 0 : t * 0.002;
    let x = o.mark.x * 16 + 8 - cx,
      y = o.mark.y * 16 - cy;
    if (x < -32 || x > 224 || y < -16 || y > 255) return;
    for (let i = 0; i < 5; i++)
      KingdomArt.sparkle(
        g,
        x + 13 * Math.cos(q + i * 1.257),
        y + 6 * Math.sin(q + i * 1.257),
        "#fff39a",
        1,
      );
    if (!S.fl["sight" + o.r]) H.label(g, "◆", x, y - 17);
  });
  H.handlers.push((a, i) => {
    if (a !== "sight") return false;
    let o = sights[+i];
    if (o && !H.blocked(o.m)) {
      H.markSite(o.m, o.mark.x, o.mark.y);
      if (S.fl.pin === o.m && S.fl.pinx === o.mark.x && !S.fl["sight" + o.r]) {
        S.fl.sightPin = o.m;
        save();
      }
    }
    return true;
  });
  // Recalculate from persistent visited flags, including pre-update journeys.
  const awards = [
    [10, "旅立ちのしるし", 2, 1],
    [25, "道を結ぶ人", 3, 2],
    [50, "国境を越えて", 4, 3],
    [80, "大陸の測量士", 5, 4],
    [120, "星図の記録者", 6, 5],
    [Object.keys(MAPS).length, "世界を歩いた人", 8, 8],
  ];
  const total = () =>
    Object.keys(MAPS).filter((m) => S.fl["vis_" + m] || MAP === m).length;
  function readyAwards() {
    let n = total();
    return awards.filter(([k]) => n >= k && !S.fl["atlasGift" + k]);
  }
  function awardsButton() {
    const n = readyAwards().length;
    return btn("awards", "発見報酬" + (n ? "　" + n + "件" : ""), "", n > 0);
  }
  function rewards(msg = "") {
    const n = total(),
      f = S.fl;
    ov(
      mhead() +
        panel(
          '<div class="heroRow"><b>発見報酬</b><em>' +
            n +
            " / " +
            Object.keys(MAPS).length +
            "</em></div><p>" +
            (msg ||
              "訪れた場所の数に応じて、王国のメダルと牧場の木の実を受け取れます。") +
            "</p>" +
            btn("world", "世界地図へ", zone()?.r || 0, true) +
            button("mv", "牧場探検隊", "safari"),
        ) +
        awards
          .map(([k, title, b, m]) =>
            panel(
              '<div class="heroRow"><b>' +
                title +
                "</b><em>" +
                k +
                "か所</em></div><p>木の実 × " +
                b +
                "　メダル × " +
                m +
                "</p>" +
                btn(
                  "award",
                  f["atlasGift" + k]
                    ? "受取済み"
                    : n < k
                      ? "あと" + (k - n) + "か所"
                      : "受け取る",
                  k,
                  n >= k && !f["atlasGift" + k],
                  n < k || !!f["atlasGift" + k],
                ),
            ),
          )
          .join("") +
        panel(
          "<b>風景手帳</b><p>地方を選び、風景の観察場所を確認できます。</p>" +
            sights
              .map((o) =>
                btn("world", (f["sight" + o.r] ? "◆ " : "◇ ") + o.name, o.r),
              )
              .join(""),
        ),
    );
  }
  H.handlers.push((a, i) => {
    if (a === "awards") {
      rewards();
      return true;
    }
    if (a !== "award") return false;
    let award = readyAwards().find(([k]) => k === +i);
    if (!award) return true;
    let [k, title, b, m] = award;
    S.fl["atlasGift" + k] = 1;
    S.fl.berries = (S.fl.berries ?? 3) + b;
    S.medal += m;
    save();
    rewards("「" + title + "」　木の実＋" + b + "・メダル＋" + m);
    return true;
  });
  Object.assign(H, {
    awardsButton,
    readyAwards,
    sights,
    activeSight: active,
    observe,
    survey,
  });
})(Horizon);
