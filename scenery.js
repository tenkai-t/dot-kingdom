// Render on a 32-pixel tile grid. Cache only local 8 x 8 chunks; include crowns from adjacent chunks.
((H) => {
  const { floor: F, round: R, sin, cos, min, max, abs: A, PI } = Math;
  const {
    stamp,
    seed,
    patch,
    tuft,
    flower,
    oval,
    sparkle,
    R: B,
    lamp,
  } = KingdomArt;
  const atlas = new Image();
  atlas.src = "voyage.webp?v=500";
  const ready = () => !!atlas.naturalWidth;
  const light = () => F(((S.steps || 0) + (S.fl.sundial || 0)) / 90) % 4,
    night = () => light() === 3,
    mood = () => ["朝", "昼", "夕", "夜"][light()];
  const weather = (r = H.zone()?.r || 0) =>
    (F((S.steps + (S.fl.sundial || 0)) / 45) + r * 3) % 5 === 3;
  const emblems = [8, 1, 2, 3, 5, 6, 7, 5],
    trees = [8, 11, 9, 10, 10, 11, 8, 10];
  const colors = [
    "#298ed1",
    "#1291ab",
    "#608dd5",
    "#ea5429",
    "#8353ad",
    "#177eb8",
    "#5698cb",
    "#7745b7",
  ];
  function sprite(g, id, x, y, w, h = w) {
    if (!ready()) return;
    let s = atlas.naturalWidth / 4;
    g.drawImage(
      atlas,
      (id % 4) * s + 2,
      F(id / 4) * s + 2,
      s - 4,
      s - 4,
      R(x - w / 2),
      R(y - h),
      R(w),
      R(h),
    );
  }
  const cache = new Map();
  function block(v, k, j, n) {
    let { r, i, w, h, cx, cy, cave, ocean, town, g: a } = v,
      alive = r === 4 && S.fl.boss5;
    let land = alive
      ? "pine"
      : i === 6 && r === 0
        ? "pine"
        : [
            "meadow",
            "sand",
            "snow",
            "under",
            "onyx",
            "pine",
            "meadow",
            "abyss",
          ][r];
    let rock = [
      "rock",
      "dune",
      "snowRock",
      "coal",
      "black",
      "walls",
      "royal",
      "black",
    ][r];
    let c = document.createElement("canvas");
    c.width = c.height = 256;
    let g = c.getContext("2d");
    g.imageSmoothingEnabled = false;
    g.translate(-k * 256, -j * 256);
    let at = (x, y) => a[y]?.[x],
      water = (x, y) => (ocean ? !TCH[at(x, y)]?.[1] : at(x, y) === "~");
    let decor = [];
    for (let b = max(0, j * 8 - 2); b < min(h, j * 8 + 11); b++)
      for (let u = max(0, k * 8 - 2); u < min(w, k * 8 + 10); u++) {
        let x = u * 32,
          y = b * 32,
          t = at(u, b),
          q = seed((b * 101 + u + 71 * r + 13 * i) * 71933),
          roll = (z) => F(q() * z);
        let wet = water(u, b),
          hill = TCH[t][1] && t !== "h",
          green = ["meadow", "pine"].includes(land);
        if (wet) {
          B(g, v.quay ? "#1c81ac" : colors[r], x, y, 32, 32);
          if (v.quay && b > v.quay)
            B(g, b === v.quay + 1 ? "#136599" : "#115589", x, y, 32, 32);
          for (let l = 0; l < 11; l++)
            B(
              g,
              r === 3 && !town
                ? l % 3
                  ? "#ffad3577"
                  : "#85111b80"
                : l % 3
                  ? "#99dafa55"
                  : "#13216935",
              x + roll(23),
              y + roll(30),
              3 + roll(7),
              2,
            );
          for (let [dx, dy] of Object.values(DIR))
            if (!water(u + dx, b + dy)) {
              let xx = x + (dx > 0 ? 29 : 0),
                yy = y + (dy > 0 ? 29 : 0);
              B(
                g,
                r === 3 && !town ? "#ffc558" : "#d5fff3",
                xx,
                yy,
                dx ? 3 : 32,
                dy ? 3 : 32,
              );
              B(
                g,
                "#ffffff50",
                xx - dx * 4,
                yy - dy * 4,
                dx ? 5 : 32,
                dy ? 5 : 32,
              );
            }
        } else if (hill && (cave || r === 3 || r === 7) && !ocean) {
          patch(g, x, y, rock, "cliff");
          if (!TCH[at(u, b + 1)]?.[1]) {
            B(g, "#15102a99", x, y + 26, 32, 7);
            if (q() < 0.25)
              decor.push(() =>
                stamp(g, 11 + ((r + i) % 3), x + 16, y + 30, 26),
              );
          }
        } else if (t === "p" || t === "f" || t === "S" || t === "h") {
          let bridge =
            t === "p" &&
            ((water(u - 1, b) && (water(u + 1, b) || water(u + 2, b))) ||
              (water(u - 2, b) && water(u + 1, b)) ||
              (water(u, b - 1) && (water(u, b + 1) || water(u, b + 2))) ||
              (water(u, b - 2) && water(u, b + 1)));
          patch(
            g,
            x,
            y,
            bridge
              ? "wood"
              : cave
                ? "slate"
                : town
                  ? "trail"
                  : r === 4
                    ? "slate"
                    : "path",
            bridge ? "plank" : cave ? "tile" : "brick",
          );
        } else if (cave)
          patch(
            g,
            x,
            y,
            r === 2 ? "royal" : r === 7 ? "abyss" : r === 3 ? "under" : "onyx",
            "brick",
          );
        else {
          patch(g, x, y, land, "land");
          if (hill) {
            let big = q() < 0.28,
              size = big ? 48 : 32 + roll(6);
            decor.push(() => {
              oval(g, "#1c112958", x + 16, y + 27, 14, 5);
              if (big && !alive) sprite(g, trees[r], x + 16, y + 31, size);
              else
                stamp(
                  g,
                  alive ? 0 : [0, 3, 2, 4, 4, 1, 0, 12][r],
                  x + 16,
                  y + 32,
                  size,
                  36,
                );
            });
          } else if (green && q() < 0.44)
            (q() < 0.3 ? flower : tuft)(
              g,
              x + 10 + roll(12),
              y + 13 + roll(17),
              q,
            );
          else if (r === 1 && q() < 0.12) tuft(g, x + 15, y + 18, q, false);
        }
      }
    decor.forEach((fn) => fn());
    let x = cx * 32 + 16,
      y = (town ? 6 : cy - 1) * 32;
    if (town || i === 0) {
      oval(g, "#291c364a", x, y - 6, 79, 15);
      sprite(
        g,
        town && i === 1 ? [0, 1, 2, 4, 5, 6, 7, 5][r] : emblems[r],
        x,
        y + 1,
        157,
        146,
      );
      for (let dx of [-72, 72]) stamp(g, 15, x + dx, y + 4, 22, 39);
    }
    if (town)
      for (let u of [5, w - 6])
        for (let b of [cy - 4, cy + 7]) {
          let a = u * 32 + 16,
            d = b * 32 + 32;
          stamp(g, 5 + ((u + b + r) % 5), a, d, 104, 101);
          stamp(g, 18, a + 43, d, 20, 32);
        }
    if (ocean)
      H.ports.forEach(([u, b], r) =>
        sprite(g, r === 5 ? 6 : 0, u * 32 - 51, b * 32, 100, 93),
      );
    if (i === 2 && r === 0) {
      stamp(g, 8, x - 46, cy * 32, 71, 66);
      stamp(g, 15, x - 45, cy * 32, 25, 58);
    }
    // Adjust the background palette without obscuring actors or putting mist over the map.
    if (n !== 1) {
      g.globalCompositeOperation = "multiply";
      B(
        g,
        ["#fff3ee", "#ffffff", "#ffd2ac", "#8ea8ea"][n],
        k * 256,
        j * 256,
        256,
        256,
      );
    }
    return c;
  }
  function draw(g, cx, cy, t) {
    let v = H.zone(),
      { m, g: a, r, i, w, h, cave, town, ocean } = v,
      x = cx * 2,
      y = cy * 2,
      q = S.quiet || S.fl.lite ? 0 : t / 1000,
      n = cave ? 1 : light();
    g.save();
    g.scale(0.5, 0.5);
    g.translate(-x, -y);
    g.imageSmoothingEnabled = false;
    for (let j = F(y / 256); j <= F((y + 447) / 256); j++)
      for (let k = F(x / 256); k <= F((x + 383) / 256); k++) {
        let key = [m, k, j, n, !!S.fl.boss5, ready(), KingdomArt.ready()].join(
          ":",
        );
        if (!cache.has(key)) {
          if (cache.size >= (S.fl.lite ? 12 : 28))
            cache.delete(cache.keys().next().value);
          cache.set(key, block(v, k, j, n));
        }
        g.drawImage(cache.get(key), k * 256, j * 256);
      }
    if (!S.fl.lite)
      for (let b = F(y / 32); b < min(h, F(y / 32) + 15); b++)
        for (let u = F(x / 32); u < min(w, F(x / 32) + 13); u++) {
          let z = a[b][u],
            px = u * 32 + 16,
            py = b * 32 + 16;
          if (z === "~" || (ocean && z === ".")) {
            B(
              g,
              r === 3 && !town ? "#ffca76" : "#b6eeff",
              px - 6 + sin(q * 2 + u) * 5,
              py + sin(q + u + b) * 7,
              9,
              2,
            );
            if ((u + b * 3) % 8 === 0 && sin(q + u) > 0)
              sparkle(g, px + 7, py + 7, "#fff8b6", 2);
            if ((u * 5 + b) % 17 === 0 && (r !== 3 || town) && FISH[m]) {
              oval(g, "#11426899", px + R(6 * sin(q)), py - 7, 5, 2);
              B(g, "#0f5275", px - 6 + 6 * sin(q), py - 10, 2, 6);
            }
          }
          if (
            cave &&
            TCH[z][1] &&
            !TCH[a[b + 1]?.[u]]?.[1] &&
            (u + 2 * b) % 6 === 1
          ) {
            stamp(g, 24, px, py + 10, 21, 28);
            lamp(g, px, py - 10, 49 + sin(q * 6) * 5, "#ff9d4980");
          }
        }
    let xx = v.cx * 32 + 16,
      yy = v.cy * 32;
    H.details(g, v, x, y, q, n);
    if (v.quay) drawQuay(g, xx, v.quay * 32, v.r, n, q);
    if (r === 0 && i === 2) {
      g.save();
      g.translate(xx - 45, yy - 47);
      for (let k = 0; k < 4; k++) {
        g.rotate(k ? PI / 2 : q * 0.62);
        B(g, "#743729", -3, -51, 7, 52);
        B(g, "#9a4932", -3, -52, 14, 39);
        for (let b = 0; b < 5; b++) B(g, "#ffe9ad", 0, -50 + b * 7, 10, 5);
      }
      oval(g, "#683a37", 0, 0, 6, 6);
      oval(g, "#ffdc86", 0, 0, 3, 3);
      g.restore();
    }
    if (i === 9) {
      g.strokeStyle = "#ffdd7999";
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(xx, yy - 30, 96, 42, 0, 0, 7);
      g.stroke();
      for (let k = 0; k < 8; k++)
        sparkle(
          g,
          xx + 96 * cos(q * 0.33 + (k * PI) / 4),
          yy - 30 + 42 * sin(q * 0.33 + (k * PI) / 4),
          "#ffdf83",
          4,
        );
    }
    if (town && n >= 2)
      for (let u of [5, w - 6])
        for (let b of [v.cy - 4, v.cy + 7])
          lamp(g, u * 32 + 16, b * 32, 59, "#ffb44d96");
    if (!S.fl.lite) {
      if (!cave && r === 2 && n === 3)
        for (let j = 0; j < 192; j++)
          B(
            g,
            j % 7 === 0 ? "#9affa74e" : "#69efd12b",
            x + j * 2,
            y + 30 + sin(q * 0.6 + j * 0.05) * 16,
            2,
            12 + R(sin(j * 0.09) * 10),
          );
      for (let k = 0; k < 22; k++) {
        let a = x + ((k * 197 + sin(k + q) * 9 + 400) % 375),
          b = y + ((k * 63 + q * (r === 2 ? 25 : 15)) % 445);
        if (r === 3 || r === 7)
          sparkle(
            g,
            a,
            2 * y + 448 - b,
            r === 3 ? "#ff974c" : "#ce8df7",
            k % 3,
          );
        else if (!cave && (r === 2 || weather()))
          B(g, r === 2 ? "#fff" : "#bfeefa", a, b, 2, r === 2 ? 3 : 7);
        else if (!cave && r === 0 && k < 6) {
          B(g, "#473057", a, b, 2, 6);
          for (let j of [-1, 1])
            B(
              g,
              k % 2 ? "#ffafdd" : "#ffff98",
              a + j * (2 + sin(q * 11) * 2),
              b - 2,
              3,
              5,
            );
        }
      }
    }
    g.restore();
  }
  // A working dock replaces the broken piles when the carpenter has finished.
  function drawQuay(g, x, y, r, n, q) {
    const open = !!S.fl.harbor;
    g.save();
    g.translate(x, y);
    const timber = (a, b, w, h) => {
      B(g, "#3d2935", a - 1, b - 2, w + 2, h + 4);
      B(g, "#a86032", a, b, w, h);
      B(g, "#f7bb72", a, b, w, 2);
      B(g, "#d78b41", a + 5, b + 4, w - 15, 1);
      for (let d of [a + 3, a + w - 5]) B(g, "#693b28", d, b + 3, 2, 2);
    };
    const post = (a, b) => {
      oval(g, "#11294180", a, b + 4, 10, 4);
      B(g, "#4f2c2f", a - 5, b - 18, 11, 21);
      B(g, "#ab6337", a - 3, b - 18, 6, 20);
      B(g, "#fbb667", a - 3, b - 17, 2, 16);
      for (let j of [0, 3]) B(g, "#dbc17d", a - 6, b - 10 + j, 13, 2);
      oval(g, "#542c26", a, b - 17, 6, 4);
      oval(g, "#ffcf87", a, b - 18, 5, 3);
    };
    for (let u = -13; u <= 12; u++) {
      timber(32 * u - 16, -9, 31, 8);
      if ((u + 12) % 3 === 0 && u !== 0) post(32 * u, 4);
    }
    B(g, "#0e3154aa", -16, 0, 32, open ? 56 : 29);
    for (let i = 0; i < (open ? 6 : 3); i++) timber(-16, i * 8, 32, 7);
    for (let d of [-1, 1]) {
      post(16 * d, 13);
      post(16 * d, open ? 50 : 31);
    }
    if (!open) {
      timber(-17, 12, 34, 7);
      for (let a = -14; a <= 10; a += 10) B(g, "#ffc84e", a, 13, 5, 5);
      for (let j = 0; j < 3; j++) {
        g.save();
        g.translate(-70 + j * 26, 63 + R(sin(q * 2 + j) * 2));
        g.rotate(0.17 - j * 0.29);
        timber(-10, 0, 25, 5);
        g.restore();
      }
    } else {
      let dy = R(sin(q * 2) * 2);
      for (let j = 0; j < 5; j++)
        B(
          g,
          "#80d3ff90",
          32 + sin(j + q * 2) * 5,
          71 + j * 4 + dy,
          57 - j * 7,
          2,
        );
      sprite(g, 13, 64, 78 + dy, 91, 85);
      B(
        g,
        ["#fff7cd", "#ef5856", "#42eff0", "#ffc04a"][S.fl.flag || 0],
        53,
        7 + dy,
        16,
        6,
      );
      for (let j of [0, 1]) {
        let h = -102 + j * 35;
        B(g, "#19283b", h, 12, 3, 51);
        B(g, "#ffcf7b", h, 12, 1, 51);
        B(g, "#fff4aa", h - 2, 14, 7, 10);
        B(g, "#bd4a31", h - 2, 18, 7, 4);
      }
      if (n >= 2) lamp(g, 56, 49, 56, "#ffcf589c");
    }
    for (let j = 0; j < 6; j++) {
      let a = R(144 + sin(q * 0.7 + j) * 19 + j * 6),
        b = R(53 + cos(q + j) * 14);
      B(g, "#74d9ef", a, b, 7, 2);
      B(g, "#ccf8ff", a + 1, b + 2, 3, 1);
    }
    g.restore();
  }
  function label(g, s, x, y, c = "#ffe1a0", exit) {
    g.save();
    g.font = "bold 7px sans-serif";
    g.textAlign = "center";
    let w = Math.ceil(g.measureText(s).width) + 6;
    // Keep the entrance and the arriving party in view, even on narrow paths.
    if (exit) {
      const { vertical, px, py } = exit,
        gap = w / 2 + 13,
        side = x <= 96 ? 1 : -1;
      if (vertical) {
        x += side * gap;
        y += 2;
      } else y += y < 24 ? 21 : -18;
      const left = cl(x, w / 2 + 1, 191 - w / 2);
      if (A(left - px) < gap && y + 4 > py - 15 && y - 8 < py + 10)
        y = py < 38 ? py + 21 : py - 22;
    }
    x = R(cl(x, w / 2 + 1, 191 - w / 2));
    y = R(cl(y, 10, 218));
    B(g, "#101c35ed", x - w / 2, y - 8, w, 11);
    B(g, c, x - w / 2, y + 3, w, 1);
    g.fillStyle = c;
    g.fillText(s, x, y);
    g.restore();
  }
  function overlay(g, cx, cy, t) {
    let v = H.zone(),
      q = S.quiet ? 0 : t / 1000;
    for (let w of WARP[MAP] || []) {
      if (!v && !H.zone(w.to)) continue;
      let x = w.x * 16 + 8 - cx,
        y = w.y * 16 + 8 - cy;
      if (x < 0 || x > 192 || y < 0 || y > 224) continue;
      if (["rock", "falls", "seal"].includes(w.kind) && !S.fl["vis_" + w.to]) {
        if (w.kind === "falls")
          for (let j = 0; j < 15; j++) {
            B(g, j % 2 ? "#69ccea" : "#bdf2fc", x - 7 + j, y - 18, 1, 26);
            B(g, "#fff", x - 7 + j, y - 17 + ((j * 3 + q * 34) % 21), 1, 4);
          }
        else stamp(g, w.kind === "rock" ? 4 : 12, x, y + 7, 18);
        sparkle(g, x, y - 7, "#ffed86", 2);
      } else {
        if (
          w.kind !== "sea" &&
          !(H.flies() && A(P.fx - w.x) < 1.6 && A(P.fy - w.y) < 3.3)
        ) {
          B(g, "#311e37", x - 7, y - 5, 14, 10);
          for (let l = 0; l < 3; l++)
            B(g, "#deb577", x - 6 + l, y - 4 + l * 3, 12 - l * 2, 2);
        }
        if (w.kind === "sea") {
          label(
            g,
            S.fl.harbor ? "乗船　蒼海航路" : "船着場　要復興",
            x,
            y + 33,
            S.fl.harbor ? "#ffe09e" : "#ffbd91",
          );
          continue;
        }
        if (
          ["bridge", "crossing"].includes(w.kind) &&
          !S.fl["road" + H.zone(w.to).r]
        )
          stamp(g, 4, x, y + 7, 18);
        label(g, MAPS[w.to].n, x, y, H.lock(w) ? "#ffaf98" : "#ffe09e", {
          vertical:
            w.kind === "port" || w.y === 0 || w.y === MAPS[MAP].g.length - 1,
          px: P.fx * 16 + 8 - cx,
          py: P.fy * 16 + 8 - cy,
        });
      }
    }
  }
  function special(g, L, e, cx, cy, t) {
    if (e.t !== "voyager") return false;
    let x = e.x * 16 + 8 - cx,
      y = e.y * 16 + 16 - cy,
      v = H.zone(),
      r = v.r,
      f = S.fl;
    if (x < -18 || x > 210 || y < 0 || y > 250) return true;
    if (e.job === "giant")
      L.push({
        y: e.y * 16,
        f: () => FieldArt.draw(g, e.c, x, y, t, { title: true, boss: true }),
      });
    else if (e.c >= 0)
      L.push({ y: e.y * 16, f: () => FieldArt.resident(g, e, cx, cy, t) });
    else {
      let s = e.job === "supply";
      stamp(g, s ? 11 + (r % 3) : 21, x, y - 1, 15, s ? 14 : 18);
      if (s ? !(f["pick_" + MAP] > S.steps) : !f["rune" + r])
        sparkle(g, x, y - 16 - R(sin(t / 240)), "#fffba8", 3);
    }
    if (
      (e.job === "keeper" && !f["offering" + r]) ||
      e.job === "rescue" ||
      (e.job === "rune" && !f["rune" + r]) ||
      (e.job === "dock" && !f.harbor)
    )
      label(g, "！", x, y - 23);
    if (A(P.x - e.x) + A(P.y - e.y) < 3)
      label(g, e.n, x, y - (e.job === "giant" ? 19 : 6), "#ffe1a0", {
        px: P.fx * 16 + 8 - cx,
        py: P.fy * 16 + 8 - cy,
        vertical: false,
      });
    return true;
  }
  H.layers.push((g, L, cx, cy, t) => {
    let v = H.zone(),
      q = S.quiet ? 0 : t / 1000;
    if (!v || v.cave || v.ocean || S.fl.lite) return;
    if (v.r === 2 || v.r === 1)
      for (let p of TRAIL.slice(1, 8))
        for (let d of [-2, 2])
          B(
            g,
            v.r === 2 ? "#3260a068" : "#b2672455",
            p.x * 16 + 8 + d - cx,
            p.y * 16 + 13 + d - cy,
            2,
            2,
          );
    if (v.town) {
      let people = night() ? [K.kishi, K.neko] : [K.farmer, 100, K.dog, K.maid];
      people.forEach((c, k) => {
        let a = q * (k === 2 ? 0.58 : 0.27) + k * 3.5 + v.r,
          y = v.cy + [2, -1, -1, 1][k],
          x = v.cx + sin(a) * (v.cx - 4);
        if (v.border && x > 22 && x < 26 && y !== v.cy + 1) return;
        if (A(P.fx - x) + A(P.fy - y) < 0.85) return;
        L.push({
          y: y * 16,
          f: () =>
            FieldArt.draw(g, c, x * 16 + 8 - cx, y * 16 + 16 - cy, t, {
              moving: A(cos(a)) > 0.17,
              d: cos(a) > 0 ? "r" : "l",
              seed: k,
            }),
        });
      });
    } else if (!night() && v.r !== 3 && v.r !== 7)
      for (let j = 0; j < 4; j++) {
        let x = ((q * 12 + 83 * j + v.r * 48 - cx + 1800) % 340) - 70,
          y = 18 + 17 * j + sin(q + j) * 6,
          d = sin(q * 6 + j) * 2;
        B(g, "#263352", x, y, 2, 1);
        B(g, "#263352", x - 2, y + d, 2, 1);
        B(g, "#263352", x + 2, y + d, 2, 1);
      }
  });
  Object.assign(H, {
    label,
    special,
    overlay,
    draw,
    light,
    night,
    mood,
    weather,
    sprite,
    ready,
    emblems,
  });
})(Horizon);
