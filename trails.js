// Hand-authored paths use the original movement, fishing, encounters and treasure systems.
const Trails = (() => {
  const img = new Image();
  img.src = "hearth.webp?v=400";
  const { sin, cos, round, floor, PI } = Math;
  const ready = () => img.naturalWidth > 0;
  function art(g, id, x, y, w, h = w) {
    if (!ready()) return;
    g.drawImage(
      img,
      (id % 4) * 128,
      Math.floor(id / 4) * 128,
      128,
      128,
      round(x - w / 2),
      round(y - h),
      w,
      h,
    );
  }
  function area(key, name, w, h, base, edge, music = "town") {
    const g = Array.from({ length: h }, (_, y) =>
      Array.from({ length: w }, (_, x) =>
        x * y === 0 || x === w - 1 || y === h - 1 ? edge : base,
      ),
    );
    MAPS[key] = { n: name, g, bgm: music, wx: -1 };
    NPC[key] = [];
    CHEST[key] = [];
    WARP[key] = [];
    return g;
  }
  function link(m, x, y, to, tx, ty, backX, backY, landX, landY) {
    WARP[m].push({ x, y, to, tx, ty });
    WARP[to].push({ x: backX, y: backY, to: m, tx: landX, ty: landY });
    MAPS[m].g[y][x] = MAPS[to].g[backY][backX] = "S";
  }
  function rect(a, x, y, w, h, v) {
    for (let j = y; j < y + h; j++) a[j].fill(v, x, x + w);
  }
  // A clear north-south avenue; the apothecary and both return squares move together.
  let v = MAPS.village.g;
  rect(v, 5, 2, 4, 1, "R");
  rect(v, 5, 3, 4, 2, "h");
  v[4][7] = "d";
  rect(v, 9, 1, 2, 4, "p");
  v[2][11] = v[3][11] = v[4][11] = ".";
  WARP.village.find((w) => w.to === "village_shop").x = 7;
  for (let w of WARP.village_shop) w.tx = 7;
  // The old entrance chamber had no way to reach the first warp puzzle.
  MAPS.maze.g[8][4] = "S";
  WARP.maze.push({ x: 4, y: 8, to: "maze", tx: 2, ty: 4 });
  const a = MAPS.field1.g;
  a[1][4] = ".";
  rect(a, 9, 9, 8, 1, ".");
  rect(a, 16, 10, 1, 5, ".");
  for (let [x, y] of [
    [9, 9],
    [10, 9],
    [10, 10],
    [11, 10],
    [12, 10],
    [13, 10],
    [13, 9],
    [14, 9],
    [15, 9],
    [15, 10],
    [15, 11],
    [16, 11],
    [17, 11],
    [17, 12],
    [17, 13],
    [16, 13],
    [16, 14],
    [16, 15],
  ])
    a[y][x] = "p";
  rect(a, 1, 8, 8, 1, "~");
  rect(a, 4, 8, 2, 1, "p");
  rect(a, 4, 9, 1, 1, "p");
  rect(a, 1, 12, 2, 1, "p");
  rect(a, 1, 2, 3, 2, "h");
  const f = area("grove", "木もれびの森", 22, 18, ".", "T", MAPS.field1.bgm);
  MAPS.grove.enc = { ...MAPS.field1.enc, rate: 0.046 };
  for (let i = 1; i <= 20; i++)
    for (let j = 1; j < 17; j++) if ((i * 43 + j * 19) % 11 < 2) f[j][i] = "T";
  rect(f, 1, 6, 20, 1, ".");
  rect(f, 2, 7, 18, 1, "~");
  rect(f, 3, 8, 17, 1, "~");
  rect(f, 1, 9, 20, 2, ".");
  rect(f, 14, 6, 2, 4, "p");
  rect(f, 4, 1, 2, 6, ".");
  rect(f, 6, 1, 1, 6, "T");
  f[3][6] = ".";
  rect(f, 7, 3, 10, 1, ".");
  rect(f, 14, 2, 2, 4, ".");
  rect(f, 18, 10, 2, 4, ".");
  rect(f, 18, 12, 3, 1, ".");
  rect(f, 9, 2, 3, 4, "h");
  rect(f, 4, 12, 3, 3, "h");
  rect(f, 2, 10, 2, 6, ".");
  link("field1", 0, 12, "grove", 20, 12, 21, 12, 1, 12);
  CHEST.grove.push({ x: 2, y: 15, it: { ether: 2 }, fl: "gr_ether" });
  NPC.grove.push({
    x: 16,
    y: 11,
    c: K.fairy,
    t: "talk",
    n: "森の案内人",
    text: [
      "木橋の先を西へ。木の葉が金色に光るところを調べてね。",
      "谷の奥には昔の王国の宝物庫があるの。",
    ],
  });
  let c = area("ravine", "星しずくの地底湖", 18, 16, "m", "#", MAPS.cave1.bgm);
  rect(c, 1, 5, 16, 6, "~");
  rect(c, 8, 5, 2, 6, "m");
  rect(c, 2, 2, 3, 2, "#");
  rect(c, 12, 11, 4, 2, "#");
  link("grove", 4, 1, "ravine", 8, 13, 8, 15, 4, 2);
  CHEST.ravine.push({ x: 15, y: 2, it: { shard: 2 }, fl: "rv_gem" });
  let t = area("vault", "忘れられた宝物庫", 14, 14, "f", "#", MAPS.cave1.bgm);
  rect(t, 6, 2, 2, 11, "a");
  for (let x of [3, 10]) for (let y of [4, 7, 10]) t[y][x] = "P";
  link("ravine", 8, 0, "vault", 6, 11, 6, 13, 8, 1);
  CHEST.vault.push(
    { x: 3, y: 2, it: { silverore: 2 }, fl: "vt_ore" },
    { x: 6, y: 2, sp: "starseed", spn: "星の種", fl: "vt_star" },
    { x: 10, y: 2, g: 380, fl: "vt_gold" },
  );
  NPC.vault.push({
    x: 9,
    y: 10,
    t: "sign",
    c: -1,
    n: "古代の碑文",
    text: [
      "星の種は、絆を深めた魔物を星の姿へ導く。",
      "一度手にすれば、何度でも使える。",
    ],
  });
  // Reserve small scenery footprints on open, unoccupied ground.
  const scenes = {
    desert: [
      [10, 9, 8, 3, 1],
      [11, 11, 11, 3, 2],
    ],
    snow1: [
      [12, 6, 6, 3, 2],
      [13, 16, 8, 1, 1],
    ],
    castle3: [[14, 4, 4, 1, 1]],
  };
  for (let [m, rows] of Object.entries(scenes))
    for (let row of rows) {
      let [id, x, y, w, h] = row;
      const g = MAPS[m].g;
      const blocked = [
        ...(NPC[m] || []),
        ...(CHEST[m] || []),
        ...(GATH[m] || []),
        ...WARP[m],
        ...Object.values(WARP)
          .flat()
          .filter((v) => v.to === m)
          .map((v) => ({ x: v.tx, y: v.ty })),
      ];
      if (
        blocked.some((o) => o.x >= x && o.x < x + w && o.y >= y && o.y < y + h)
      ) {
        row.skip = true;
        continue;
      }
      rect(g, x, y, w, h, m === "castle3" ? "K" : "h");
    }
  function bridge(g, x, y, len) {
    for (let j = 0; j < len; j += 8) {
      box(g, "#412432", x, y + j, 64, 8);
      box(g, "#c68046", x + 1, y + j + 1, 62, 6);
      box(g, "#ffcb76", x + 1, y + j + 1, 61);
      for (let i of [4, 58]) box(g, "#593433", x + i, y + j + 3, 2, 2);
    }
    for (let i of [x + 1, x + 59]) {
      box(g, "#472636", i, y - 9, 5, len + 12);
      box(g, "#e4a666", i + 1, y - 8, 2, len + 8);
      for (let j = 0; j <= len; j += 32) {
        box(g, "#432338", i - 2, y + j - 14, 9, 15);
        box(g, "#986039", i - 1, y + j - 12, 7, 11);
        box(g, "#ffd586", i - 1, y + j - 13, 7, 3);
      }
    }
  }
  function landscape(g, m) {
    if (m === "field1") {
      art(g, 8, 80, 128, 99, 105);
      bridge(g, 128, 256, 32);
    }
    if (m === "grove") {
      art(g, 9, 335, 190, 150, 155);
      art(g, 9, 181, 476, 145);
      bridge(g, 448, 224, 64);
    }
    if (m === "ravine") {
      bridge(g, 256, 160, 192);
      art(g, 12, 105, 182, 102);
      art(g, 15, 448, 412, 96);
    }
    if (m === "desert")
      for (let j = 0; j < 8; j++)
        for (let i = 0; i < 44; i++)
          box(
            g,
            i % 3 ? "#ffdd81" : "#eed283",
            j * 72 + 34 + i,
            42 + (j % 3) * 96 - round(sin((i / 43) * PI) * 10),
            1,
            2,
          );
    for (let p of scenes[m] || [])
      if (!p.skip) {
        let [id, x, y, w, h] = p;
        art(
          g,
          id,
          (x + w / 2) * 32,
          (y + h) * 32,
          w * 32 + 6,
          id === 10 ? 65 : w * 32 + 6,
        );
      }
  }
  function animate(g, m, ts) {
    let t = S.quiet ? 0 : ts / 1000;
    if (m === "field1") {
      g.save();
      g.translate(80, 68);
      g.rotate(t * 0.52);
      for (let i = 0; i < 4; i++) {
        g.rotate(PI / 2);
        box(g, "#572a28", -2, 0, 4, 47);
        box(g, "#ffe7a7", -10, 11, 10, 34);
        for (let j = 12; j < 46; j += 7) box(g, "#97613b", -10, j, 12, 2);
      }
      box(g, "#e29c42", -4, -4, 8, 8);
      g.restore();
      sparkleDot(g, 15, 392, t);
    }
    if (m === "grove") {
      for (let j = 0; j < 11; j++) {
        let x = (j * 119) % 670,
          y = (j * 47) % 405;
        for (let n = 0; n < 28; n++)
          box(g, "#ffffa319", x - n + round(sin(t + j) * 3), y + n * 3, 10, 4);
      }
      for (let i = 0; i < 6; i++)
        sparkleDot(g, 185 + 4 * i, 108 + sin(i + t) * 6, t + i);
    }
    if ((m.startsWith("castle") && /\d/.test(m)) || m === "throne") {
      if (m !== "throne") {
        let x = MAPS[m].en.x * 32 + 83,
          y = MAPS[m].en.y * 32 - 50;
        for (let j = -18; j <= 18; j++)
          box(
            g,
            j < 0 ? "#ff714c" : "#c83248",
            x - Math.sqrt(324 - j * j),
            y + j,
            2 * Math.sqrt(324 - j * j) + 1,
            1,
          );
      }
      const b = BOSS[m];
      if (b && !S.fl[b.fl])
        for (let i = 0; i < 40; i++) {
          let a = i * 0.157 + t * 0.5;
          box(
            g,
            "#ff779b",
            b.x * 32 + 16 + 39 * cos(a),
            b.y * 32 + 26 + 14 * sin(a),
            3,
            2,
          );
        }
    }
    if (m.startsWith("abyss")) {
      const grid = MAPS[m].g;
      for (let j = 2; j < grid.length - 2; j += 5)
        for (let i = 2; i < grid[0].length - 2; i += 5)
          if (
            grid[j][i] === "#" &&
            grid[j - 1][i] === "#" &&
            grid[j][i + 1] === "#"
          ) {
            let x = i * 32 + 14,
              y = j * 32 + 25;
            art(g, 15, x, y + round(sin(i + t) * 4), 50);
            for (let a = 0; a < 14; a++)
              box(g, "#d682f8", x - 16 + sin(a * 2) * 3, y + a * 2, 2, 3);
          }
    }
  }
  function sparkleDot(g, x, y, t) {
    let q = round(3 + sin(3 * t) * 2);
    box(g, "#ffe052", x - q, y, q * 2 + 1, 2);
    box(g, "#fff9bd", x, y - q, 2, 2 * q + 1);
  }
  function relocate() {
    if (passable(P.x, P.y)) return;
    if (
      !["village", "desert", "snow1", "castle3", "field1"].includes(MAP) ||
      !TCH[tile(MAP, P.x, P.y)]?.[1]
    )
      return;
    for (let r = 1; r <= 5; r++)
      for (let i = -r; i <= r; i++)
        for (let j = -r; j <= r; j++)
          if (
            Math.abs(i) + Math.abs(j) === r &&
            passable(P.x + i, P.y + j) &&
            !WARP[MAP].some((w) => w.x === P.x + i && w.y === P.y + j)
          )
            return setMap(MAP, P.x + i, P.y + j, P.d);
  }
  return { art, ready, area, link, rect, landscape, animate, relocate };
})();
