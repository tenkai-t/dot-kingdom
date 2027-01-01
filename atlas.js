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
    let f = S.fl,
      previous = { pin: f.pin, pinx: f.pinx, piny: f.piny };
    f.pin = m;
    f.pinx = x;
    f.piny = y;
    fieldGuide.key = null;
    if (m && m !== MAP && !nextGate()) {
      Object.assign(f, previous);
      fieldGuide.key = null;
      warn("まだ通れる道がありません。封印や乗り物の条件を確認しよう。");
      return;
    }
    f.sightPin = "";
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
  // Trace the same grid the player walks. Treat other exits as stops, and
  // finish next to a character or a pick-up rather than under its sprite.
  let routeCache;
  function course(goal = nextGate()) {
    if (!goal || !P || !S?.party) return [];
    const { x, y } = goal,
      g = MAPS[MAP].g,
      w = g[0].length,
      h = g.length;
    if (!Number.isInteger(x) || !Number.isInteger(y) || g[y]?.[x] === undefined)
      return [];
    const key = [
      MAP,
      P.x,
      P.y,
      x,
      y,
      S.steps,
      H.ride(),
      S.fl.scout,
      S.fl.herd_page,
      Object.keys(S.fl).length,
    ].join("/");
    if (routeCache?.key === key && routeCache.save === S)
      return routeCache.cells;
    let start = P.x + P.y * w,
      finish = x + y * w,
      obstacles = new Set(ents(MAP).map((e) => e.y * w + e.x));
    const adjacent = obstacles.has(finish) || !H.pass(x, y);
    for (let gate of WARP[MAP] || []) {
      let i = gate.x + gate.y * w;
      if (i !== finish) obstacles.add(i);
    }
    let previous = new Int32Array(w * h).fill(-1),
      queue = [start],
      cells = [];
    previous[start] = start;
    for (let here of queue) {
      let a = here % w,
        b = F(here / w);
      if (here === finish || (adjacent && A(x - a) + A(y - b) === 1)) {
        for (let k = here; k !== start; k = previous[k])
          cells.push({ x: k % w, y: F(k / w) });
        cells.reverse();
        break;
      }
      for (let [dx, dy] of moves) {
        let u = a + dx,
          v = b + dy,
          k = u + v * w;
        if (
          u < 0 ||
          v < 0 ||
          u >= w ||
          v >= h ||
          previous[k] !== -1 ||
          obstacles.has(k) ||
          !H.pass(u, v)
        )
          continue;
        previous[k] = here;
        queue.push(k);
      }
    }
    routeCache = { key, save: S, cells };
    return cells;
  }
  const moves = Object.values(DIR);
  H.visits.push(() => {
    routeCache = null;
  });
  function trail(g, goal, cx, cy, ts) {
    if (
      !pin() ||
      S.guide === false ||
      MSG ||
      journeyScene ||
      childRun ||
      mode !== "field" ||
      !goal
    )
      return;
    const points = course(goal);
    let pulse = S.quiet || S.fl.lite ? -1 : F(ts / 170) % 7;
    for (let i = 0; i < Math.min(points.length, 6); i++) {
      let { x, y } = points[i];
      if (x === goal.x && y === goal.y) break;
      let a = x * 16 + 8 - cx,
        b = y * 16 + 9 - cy;
      if (a < 3 || a > 189 || b < 3 || b > 221) continue;
      const d = i === pulse ? 2 : 1;
      g.fillStyle = "#442435d9";
      g.fillRect(a - d - 1, b - d, 2 * d + 3, 2 * d + 1);
      g.fillRect(a - d, b - d - 1, 2 * d + 1, 2 * d + 3);
      g.fillStyle = i === pulse ? "#fffbd0" : "#ffd35d";
      g.fillRect(a - d, b - d, 2 * d + 1, 2 * d + 1);
    }
  }
  function portCard() {
    const f = S.fl,
      amount = H.mats(0);
    if (f.harbor && (f.vis_w5x1 || H.zone()?.ocean)) return "";
    if (f.harbor)
      return panel(
        '<div class="heroRow"><b>初めての航海</b><em>真珠の港</em></div>' +
          "<p>青帆の港の南から出航しよう。海の魔物はLv.14〜21。</p>" +
          btn("way", "桟橋を案内", "w5x1", true),
      );
    const rows = [
      [!!f.settler0, "森の大工"],
      [!!f.boss1, "オーガ討伐"],
      [amount >= 4, "風切り杉 " + amount + "/4"],
      [S.gold >= 120, "資金 " + Math.min(S.gold, 120) + "/120G"],
    ];
    let action = "",
      help = "";
    if (!f.settler0) {
      action = btn("way", "大工を案内", id(0, 2), true);
      help =
        "村の西から青帆の港へ。港の北にある大草原を抜けると、風車と花の丘。";
    } else if (amount < 4) {
      let sites = [2, 0, 6, 3, 7].map((i) => id(0, i));
      sites.sort((a, b) => Number(b === MAP) - Number(a === MAP));
      let area = sites.find((m) => !(f["pick_" + m] > S.steps));
      if (area) {
        help = MAPS[area].n + "の光る結晶を調べよう。";
        action = btn("material", "風切り杉を案内", area, true);
      } else
        help =
          "採取場所が回復するまであと" +
          Math.min(...sites.map((m) => f["pick_" + m] - S.steps)) +
          "歩。牧場探検隊も素材を持ち帰るよ。";
    } else if (!f.boss1) {
      action = btn("ogre", "オーガを案内", "", true);
      help = "村の南、草原の先のゴブリンの洞くつでオーガを倒そう。";
    } else if (S.gold < 120)
      help =
        "あと" + (120 - S.gold) + "G。宝箱を探すか、魔物と戦って集めよう。";
    else {
      help = "準備が整った！　開拓と交易で造船所を建てよう。";
      action = button("mv", "造船所を建てに行く", "frontier", true);
    }
    return panel(
      '<div class="heroRow"><b>青帆の港の復興</b><em>' +
        rows.filter((a) => a[0]).length +
        ' / 4</em></div><div class="docklist">' +
        rows
          .map(
            ([ok, name]) =>
              '<span class="' +
              (ok ? "done" : "") +
              '">' +
              (ok ? "✓ " : "◇ ") +
              name +
              "</span>",
          )
          .join("") +
        "</div><p>" +
        help +
        "</p>" +
        action +
        (pin() ? btn("clear", "印を外す") : ""),
    );
  }
  function material(m) {
    let e = NPC[m]?.find((e) => e.job === "supply");
    if (!e || H.blocked(m)) return;
    if (S.fl["pick_" + m] > S.steps) {
      warn("ここで再び採れるまであと" + (S.fl["pick_" + m] - S.steps) + "歩。");
      return;
    }
    setPin(m, e.x, e.y);
  }
  function arrived(e) {
    if (pin() !== MAP) return;
    let f = S.fl;
    if (f.pinx >= 0 ? f.pinx !== e.x || f.piny !== e.y : e.job !== "rescue")
      return;
    f.pin = "";
    f.pinx = f.piny = -1;
    fieldGuide.key = null;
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
          regions[i].names.some((_, j) => known(id(i, j))) ||
          known(id(i, 12)) ||
          regionOf(MAP) === i ||
          i === 0,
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
                    ? "#896749"
                    : "#c6ab74"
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
        // The unexplored coastline reads as a faded, ink-hatched chart.
        g.fillStyle = "#855f385e";
        for (let k = -4; k <= 4; k++)
          for (let j = -3; j <= 3; j++)
            if (k * k + j * j < 16)
              g.fillRect(x + (k * rx) / 6 + j * 1.5, y + (j * ry) / 6, 3, 1);
        g.fillStyle = "#50331e";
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
    if (pin() && S.guide !== false) {
      let path = course();
      if (path.length) {
        g.save();
        g.beginPath();
        g.moveTo(l + u * (P.x + 0.5), t + u * (P.y + 0.5));
        for (let a of path) g.lineTo(l + u * (a.x + 0.5), t + u * (a.y + 0.5));
        g.lineJoin = "round";
        g.lineCap = "round";
        g.strokeStyle = "#35223e";
        g.lineWidth = 6;
        g.stroke();
        g.strokeStyle = "#ffe178";
        g.lineWidth = 3;
        g.stroke();
        g.restore();
      }
    }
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
      if (e.job === "supply" && !(S.fl["pick_" + MAP] > S.steps))
        mark(e, "#8aff83");
      else if (e.t === "voyager" && e.job !== "supply") mark(e, "#efa9fd");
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
          ? "白は出口、紫は人物、緑は開拓素材、橙は宝箱。タップで目印を設定。"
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
        H.awardsButton() +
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
        btn("branch", "開拓と交易", r) +
        (r < 5
          ? btn(
              "way",
              f["road" + r] ? "国境の町へ" : "橋の修復で国境へ",
              id(r, 12),
              false,
              !f["road" + r] || !!H.blocked(id(r, 12)),
            )
          : "") +
        (here?.r === r && NPC[MAP].some((e) => e.job === "supply")
          ? btn(
              "material",
              z.material + "を案内",
              MAP,
              true,
              S.fl["pick_" + MAP] > S.steps,
            )
          : ""),
    );
    let places = Object.keys(MAPS).filter(
      (m) =>
        regionOf(m) === r &&
        (known(m) ||
          (zone(m) &&
            ([0, 1, 2, 4].includes(zone(m).i) ||
              (zone(m).border && f["road" + r])) &&
            !H.blocked(m))),
    );
    let rows = places
      .map((m) => {
        let v = zone(m),
          e = MAPS[m].enc;
        return (
          '<div class="portrow"><div><b>' +
          (MAP === m ? "◆ " : "") +
          (v?.quay ? "⚓ " : v?.town ? "町・" : v?.cave ? "洞・" : "") +
          MAPS[m].n +
          "</b><br><small>" +
          (known(m) ? Journal.report(m) : "未訪問") +
          (known(m) && e
            ? "<br>Lv." +
              e.lv.join("〜") +
              "　" +
              e.pool.map((k) => CH[K[k]].n).join("・")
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
        H.survey(r) +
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
      case "ogre":
        if (!S.fl.boss1) setPin("cave1", BOSS.cave1.x, BOSS.cave1.y);
        break;
      case "material":
        material(i);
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
  Object.assign(H, {
    markSite: setPin,
    atlas,
    targetRoute,
    course,
    trail,
    portCard,
    arrived,
  });
})(Horizon);
