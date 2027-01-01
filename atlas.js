// The world plate and local survey have separate zoom transforms and use the live warp graph.
((H) => {
  const { regions, zone, btn, id, seen } = H,
    { floor: F, round: R, abs: A, sin, cos, hypot } = Math;
  const pos = [
    [109, 145],
    [419, 238],
    [339, 54],
    [476, 119],
    [81, 283],
    [269, 186],
    [123, 49],
    [283, 301],
  ];
  const tint = [
    "#91c464",
    "#f5c783",
    "#def5ff",
    "#be7561",
    "#a381aa",
    "#69d1b7",
    "#aec6fb",
    "#aa8add",
  ];
  const known = (m) => S.fl["vis_" + m] || MAP === m;
  const regionOf = (m) =>
    zone(m)?.r ??
    (m.startsWith("abyss")
      ? 7
      : Math.max(
          0,
          WMG.findIndex(([, ms]) => ms.includes(m.split("_")[0])),
        ));
  const pin = () => (Object.hasOwn(MAPS, S.fl.pin) ? S.fl.pin : null);
  function targetRoute() {
    let m = pin();
    if (!m) return null;
    let v = zone(m),
      p =
        S.fl.pinx >= 0
          ? { x: S.fl.pinx, y: S.fl.piny }
          : ents(m).find((e) => e.t === "voyager" && e.job !== "supply") || {
              x: v?.cx ?? MAPS[m].g[0].length >> 1,
              y: v?.cy ?? MAPS[m].g.length >> 1,
            };
    return [m, MAPS[m].n, p];
  }
  function setPin(m, x = -1, y = -1) {
    let f = S.fl;
    f.pin = m;
    f.pinx = x;
    f.piny = y;
    fieldGuide.key = null;
    if (m && m !== MAP && !nextGate()) {
      f.pin = "";
      fieldGuide.key = null;
      warn("まだ通れる道がありません。封印や乗り物の条件を確認しよう。");
      return;
    }
    save();
    cl2();
    resetInput();
    if (m)
      celebrate(
        "目的地　" +
          MAPS[m].n +
          (S.guide === false ? "　設定で道案内をオンにしよう" : ""),
      );
    else celebrate("本編の道案内に戻りました");
  }
  const palette = [
    "#457051",
    "#877241",
    "#708aaa",
    "#723c47",
    "#462957",
    "#187e87",
    "#726eac",
    "#42265e",
  ];
  function paintWorld(g, r) {
    const q = KingdomArt.seed(734);
    let gr = g.createLinearGradient(0, 0, 90, 354);
    gr.addColorStop(0, "#112b50");
    gr.addColorStop(0.65, "#1a5475");
    gr.addColorStop(1, "#102441");
    g.fillStyle = gr;
    g.fillRect(0, 0, 560, 354);
    for (let j = 0; j < 680; j++) {
      let x = F(q() * 556),
        y = F(q() * 350);
      g.fillStyle = j % 8 ? "#80dcf12d" : "#b6edf555";
      g.fillRect(x, y, 2 + F(q() * 7), 1);
      if (j % 4 === 0) g.fillRect(x + 3, y - 1, 6, 1);
    }
    g.strokeStyle = "#98d5dd15";
    g.beginPath();
    for (let x = 0; x < 560; x += 35) {
      g.moveTo(x, 0);
      g.lineTo(x, 354);
    }
    for (let y = 0; y < 354; y += 35) {
      g.moveTo(0, y);
      g.lineTo(560, y);
    }
    g.stroke();
    g.save();
    g.setLineDash([3, 5]);
    g.lineWidth = 2;
    for (let i of [0, 1, 2, 3, 4]) {
      g.beginPath();
      g.moveTo(...pos[i]);
      g.lineTo(...pos[5]);
      g.strokeStyle =
        S.fl.harbor && !H.blocked(id(i, 1)) ? "#f9d88e" : "#9ac8dc60";
      g.stroke();
    }
    g.restore();
    pos.forEach(([x, y], i) => {
      let visit =
          known(id(i, 1)) || known(id(i, 0)) || regionOf(MAP) === i || i === 0,
        rx = [74, 80, 74, 63, 62, 62, 64, 68][i],
        ry = [52, 53, 39, 45, 48, 43, 35, 37][i];
      for (let d of [7, 4, 2, 0, -6]) {
        g.fillStyle =
          d === 7
            ? "#4cc4c855"
            : d === 4
              ? "#123954"
              : d === 2
                ? "#e6cd94"
                : !visit
                  ? d === 0
                    ? "#557784"
                    : "#78929a"
                  : d === 0
                    ? palette[i]
                    : tint[i];
        g.beginPath();
        for (let a = 0; a <= 126; a++) {
          let v = a * 0.05,
            h =
              1 +
              0.11 * sin(v * 7 + i) +
              0.07 * cos(v * 13 - i) +
              0.08 * cos(v * 4 + 3 * i);
          let X = R((x + cos(v) * (rx + d) * h) / 2) * 2,
            Y = R((y + sin(v) * (ry + d) * h) / 2) * 2;
          if (a === 0) g.moveTo(X, Y);
          else g.lineTo(X, Y);
        }
        g.closePath();
        g.fill();
      }
      if (visit) {
        for (let a = 0; a < 15; a++) {
          let z = a * 2.4 + i,
            dx = cos(z) * rx * (0.4 + q() * 0.36),
            dy = sin(z) * ry * 0.58;
          if (i === 2 || i === 4 || i === 5 || i === 0)
            KingdomArt.stamp(
              g,
              [0, 3, 2, 4, 12, 1, 2, 12][i],
              x + dx,
              y + dy,
              16,
            );
          else {
            g.fillStyle = palette[i];
            g.beginPath();
            g.moveTo(x + dx - 7, y + dy);
            g.lineTo(x + dx, y + dy - 13);
            g.lineTo(x + dx + 7, y + dy);
            g.fill();
          }
        }
        H.sprite(g, H.emblems[i], x, y + 10, 52);
      } else {
        g.fillStyle = "#cedddd";
        g.textAlign = "center";
        g.font = "bold 23px serif";
        g.fillText("？", x, y);
      }
      let s = regions[i].name;
      g.font = "bold 15px sans-serif";
      g.textAlign = "center";
      let w = R(g.measureText(s).width) + 17;
      g.fillStyle = "#0e2039ed";
      g.fillRect(x - w / 2, y + 9, w, 22);
      g.fillStyle = i === r ? "#ffda78" : visit ? "#f5e7ba" : "#bbced7";
      g.fillText(s, x, y + 26);
      if (i === r) {
        g.strokeStyle = "#ffdc84";
        g.lineWidth = 2;
        g.strokeRect(x - w / 2, y + 9, w, 22);
      }
      if (i === regionOf(MAP)) marker(g, x - 28, y - 20, "#65fff0");
      if (pin() && regionOf(pin()) === i) marker(g, x + 28, y - 20, "#ffce57");
    });
    g.save();
    g.translate(508, 44);
    for (let j = 0; j < 8; j++) {
      g.rotate(Math.PI / 4);
      g.fillStyle = j % 2 ? "#b69369" : "#efd49a";
      g.beginPath();
      g.moveTo(-4, 1);
      g.lineTo(0, j % 2 ? -21 : -13);
      g.lineTo(4, 1);
      g.fill();
    }
    g.fillStyle = "#ffe5a5";
    g.font = "bold 14px serif";
    g.textAlign = "center";
    g.fillText("N", 0, -24);
    g.restore();
    if (S.fl.harbor) H.sprite(g, 13, 175, 230, 41);
    if (S.fl.airship) H.sprite(g, 14, 225, 85, 46);
    g.strokeStyle = "#f7d897";
    g.lineWidth = 2;
    g.strokeRect(4, 4, 552, 346);
  }
  function marker(g, x, y, c) {
    g.save();
    g.translate(x, y);
    g.rotate(0.7854);
    g.fillStyle = "#171b38";
    g.fillRect(-7, -7, 14, 14);
    g.fillStyle = c;
    g.fillRect(-5, -5, 10, 10);
    g.restore();
  }
  function geometry() {
    let a = MAPS[MAP].g,
      u = Math.min(26, F(Math.min(528 / a[0].length, 326 / a.length)));
    return {
      a,
      u,
      l: F((560 - u * a[0].length) / 2),
      t: F((354 - u * a.length) / 2),
    };
  }
  function paintLocal(g) {
    let { a, u, l, t } = geometry(),
      v = zone(),
      r = regionOf(MAP);
    g.fillStyle = "#101e33";
    g.fillRect(0, 0, 560, 354);
    let sectors = new Set();
    a.forEach((row, j) =>
      row.forEach((z, k) => {
        if (!TCH[z][1]) sectors.add((k >> 2) + 100 * (j >> 2));
      }),
    );
    let explored = new Set(
      [...sectors].filter((k, i) => S.explore?.[MAP]?.[i] === "1"),
    );
    a.forEach((row, j) =>
      row.forEach((z, k) => {
        let x = l + u * k,
          y = t + u * j;
        g.fillStyle = v?.ocean
          ? z === "#"
            ? "#91b675"
            : "#2276ad"
          : z === "~"
            ? "#2c84b6"
            : z === "h"
              ? "#bc6945"
              : TCH[z][1]
                ? palette[r]
                : z === "p"
                  ? "#f6d599"
                  : v?.cave
                    ? "#927aa9"
                    : tint[r];
        g.fillRect(x, y, u, u);
        if (!explored.has((k >> 2) + 100 * (j >> 2))) {
          g.fillStyle = "#13223e64";
          g.fillRect(x, y, u, u);
        }
      }),
    );
    let mark = (p, c) => marker(g, l + u * (p.x + 0.5), t + u * (p.y + 0.5), c);
    for (let w of WARP[MAP] || [])
      if (!["falls", "rock", "seal"].includes(w.kind) || known(w.to))
        mark(w, H.lock(w) ? "#f08481" : "#ffffff");
    for (let e of ents(MAP)) {
      if (
        e.t === "chest" &&
        !S.fl[e.fl] &&
        (explored.has((e.x >> 2) + 100 * (e.y >> 2)) ||
          (S.fl.treasure && r === 5))
      )
        mark(e, "#ffa859");
      if (e.t === "voyager" && e.job !== "supply") mark(e, "#efa9fd");
    }
    let p = nextGate();
    if (p) mark(p, "#ffe65b");
    mark(P, "#52ffed");
  }
  let zoomBy;
  function chart(r, local) {
    let canvas = $("#chart"),
      g = canvas.getContext("2d"),
      zoom = 1,
      x = 0,
      y = 0,
      points = new Map(),
      moved = false,
      pinch = 0;
    let cache = document.createElement("canvas");
    cache.width = 1120;
    cache.height = 708;
    let c = cache.getContext("2d");
    c.scale(2, 2);
    c.imageSmoothingEnabled = false;
    if (local) paintLocal(c);
    else paintWorld(c, r);
    function redraw() {
      x = cl(x, 560 * (1 - zoom), 0);
      y = cl(y, 354 * (1 - zoom), 0);
      g.setTransform(2 * zoom, 0, 0, 2 * zoom, 2 * x, 2 * y);
      g.drawImage(cache, 0, 0, 560, 354);
    }
    zoomBy = (factor, a = 280, b = 177) => {
      let next = cl(zoom * factor, 1, 4);
      x = a - ((a - x) * next) / zoom;
      y = b - ((b - y) * next) / zoom;
      zoom = next;
      redraw();
    };
    const loc = (e) => {
      let b = canvas.getBoundingClientRect();
      return [
        ((e.clientX - b.left) * 560) / b.width,
        ((e.clientY - b.top) * 354) / b.height,
      ];
    };
    const dist = () => {
      let [[a, b], [c, d]] = [...points.values()];
      return hypot(a - c, b - d);
    };
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId);
      points.set(e.pointerId, loc(e));
      moved = points.size > 1;
      if (moved) pinch = dist();
    };
    canvas.onpointermove = (e) => {
      if (!points.has(e.pointerId)) return;
      let [a, b] = loc(e),
        [u, v] = points.get(e.pointerId);
      if (!moved && hypot(a - u, b - v) < 5) return;
      moved = true;
      points.set(e.pointerId, [a, b]);
      if (points.size === 2) {
        let d = dist();
        if (pinch > 0 && d > 0) zoomBy(d / pinch, a, b);
        pinch = d;
      } else {
        x += a - u;
        y += b - v;
        redraw();
      }
    };
    canvas.onpointercancel = (e) => {
      points.delete(e.pointerId);
      moved = true;
    };
    canvas.onpointerup = (e) => {
      points.delete(e.pointerId);
      if (moved) return;
      let [u, v] = loc(e),
        a = (u - x) / zoom,
        b = (v - y) / zoom;
      if (local) {
        let { a: rows, u: unit, l, t } = geometry(),
          i = F((a - l) / unit),
          j = F((b - t) / unit);
        if (rows[j]?.[i] && !TCH[rows[j][i]][1]) setPin(MAP, i, j);
        else warn("歩ける場所をタップしてください。");
      } else {
        let index = pos.findIndex(
          ([x, y]) => hypot((a - x) / 77, (b - y) / 49) < 1,
        );
        if (index >= 0) atlas(index, false);
      }
    };
    canvas.onwheel = (e) => {
      e.preventDefault();
      zoomBy(e.deltaY > 0 ? 0.8 : 1.25, ...loc(e));
    };
    redraw();
  }
  function atlas(r = regionOf(MAP), local = false) {
    let z = regions[r],
      f = S.fl,
      total = Object.keys(MAPS).filter(known).length,
      here = zone();
    let current = panel(
      '<div class="heroRow"><b>七つの航路</b><em>発見 ' +
        total +
        " ／ " +
        Object.keys(MAPS).length +
        '</em></div><div class="chartbar">' +
        btn("world", "世界", r, !local) +
        btn("detail", "現在地", r, local) +
        btn("zoom", "−", -1) +
        btn("zoom", "＋", 1) +
        btn("zoom", "全体", 0) +
        '</div><canvas width="1120" height="708" id="chart" aria-label="旅の地図"></canvas><small>' +
        (local
          ? "白は出口、紫は人物、橙は宝箱。歩ける位置をタップして目印を設定。"
          : "大陸をタップして選択。２本指で拡大、ドラッグで移動。") +
        "</small><p>◆ " +
        MAPS[MAP].n +
        "　" +
        H.mood() +
        "　" +
        (here && !here.cave && H.weather() ? "天候変化中" : "") +
        "<br>" +
        Journal.report(MAP) +
        "</p>" +
        (pin()
          ? '<span class="sun">目的地　' +
            MAPS[pin()].n +
            "</span> " +
            btn("clear", "印を外す")
          : "") +
        btn("classic", "従来の地図") +
        button("mv", "旅支度", "travel"),
    );
    let treasure = f.treasure
      ? panel(
          "<b>海賊の宝の地図</b><p>無人島の西に宝島、アジトの東に沈没船。蒼海の現在地図に未開封の宝箱を表示。</p>" +
            btn("way", "宝島を案内", id(5, 5)) +
            btn("way", "沈没船を案内", id(5, 8), false, !f.pickaxe),
        )
      : "";
    let detail = local
      ? panel(
          "<b>この場所の出口</b><p>" +
            WARP[MAP].map(
              (w) =>
                (["falls", "rock", "seal"].includes(w.kind) && !known(w.to)
                  ? "隠し道"
                  : MAPS[w.to].n) +
                "　" +
                (H.lock(w) || (w.need && !f[w.need] ? "封印中" : "通行可")),
            ).join("<br>") +
            "</p>",
        )
      : "";
    let info = panel(
      '<div class="heroRow"><b>' +
        z.name +
        "</b><em>推奨 Lv." +
        H.lev[r] +
        "〜</em></div><p>" +
        (H.blocked(id(r, 0)) || z.rumor) +
        "</p>" +
        regions.map((o) => btn("world", o.name, o.r, o.r === r)).join("") +
        "<p>" +
        z.material +
        " × " +
        H.mats(r) +
        "　" +
        z.worker +
        (f["settler" + r] ? " 救出済" : " 捜索中") +
        "</p>" +
        btn("branch", "開拓と交易", r),
    );
    let places = Object.keys(MAPS).filter(
      (m) =>
        regionOf(m) === r &&
        (known(m) ||
          (zone(m) && [0, 1, 2, 4].includes(zone(m).i) && !H.blocked(m))),
    );
    let rows = places
      .map((m) => {
        let v = zone(m),
          e = MAPS[m].enc;
        return (
          '<div class="portrow"><div><b>' +
          (MAP === m ? "◆ " : "") +
          MAPS[m].n +
          "</b><br><small>" +
          (known(m) ? Journal.report(m) : "未訪問") +
          (known(m) && e
            ? "<br>Lv." +
              e.lv.join("〜") +
              "　" +
              e.pool
                .slice(0, 3)
                .map((k) => CH[K[k]].n)
                .join("・")
            : "") +
          "</small></div><div>" +
          btn("way", "案内", m, false, !!H.blocked(m) || m === "pasture") +
          (WINGD[m] && known(m)
            ? button("wp", "ワープ", m, true, !WARPOK[MAP] || !destOk(m))
            : "") +
          "</div></div>"
        );
      })
      .join("");
    let towns = Object.keys(WINGD)
      .filter((m) => known(m) && destOk(m))
      .map((m) => button("wp", MAPS[m].n, m, false, !WARPOK[MAP] || m === MAP))
      .join("");
    ov(
      mhead() +
        current +
        detail +
        treasure +
        info +
        panel(rows || "この地域にはまだ足を踏み入れていません。") +
        panel(
          "<b>訪れた町へワープ</b><p>" +
            (WARPOK[MAP] ? "目的地を選ぼう。" : "ここではワープできません。") +
            "</p>" +
            towns,
        ),
    );
    chart(r, local);
  }
  H.handlers.push((a, i) => {
    switch (a) {
      case "classic":
        drawAtlas();
        break;
      case "way":
        if (Object.hasOwn(MAPS, i) && !H.blocked(i)) setPin(i);
        break;
      case "clear":
        setPin("");
        break;
      case "world":
        atlas(+i, false);
        break;
      case "detail":
        atlas(regionOf(MAP), true);
        break;
      case "zoom":
        zoomBy(+i === 0 ? 0.1 : +i > 0 ? 1.4 : 1 / 1.4);
        break;
      default:
        return false;
    }
    return true;
  });
  Object.assign(H, { atlas, targetRoute });
})(Horizon);
