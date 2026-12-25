// Pixel scenery. One static layer per encounter, animated water, leaves and weather on top.
function pixelCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
function box(g, c, x, y, w = 1, h = 1) {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function dotOval(g, c, x, y, w, h) {
  for (let i = -h; i <= h; i++) {
    const l = Math.round(w * Math.sqrt(1 - (i * i) / h / h));
    box(g, c, x - l, y + i, l * 2 + 1, 1);
  }
}
function ray(g, c, x, y, X, Y, width = 1) {
  const steps = Math.max(1, Math.ceil(Math.hypot(X - x, Y - y)));
  for (let i = 0; i <= steps; i++)
    box(
      g,
      c,
      x + ((X - x) * i) / steps,
      y + ((Y - y) * i) / steps,
      width,
      width,
    );
}
function glow(g, x, y, r, c) {
  const grad = g.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, c);
  grad.addColorStop(1, "transparent");
  g.fillStyle = grad;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}
function shine(g, x, y, c, r = 2) {
  box(g, c, x - r, y, 2 * r + 1);
  box(g, c, x, y - r, 1, 2 * r + 1);
  box(g, "#fff8cf", x, y);
}
function band(g, y, h, cols) {
  const s = g.createLinearGradient(0, y, 0, y + h);
  cols.forEach((c, i) => s.addColorStop(i / (cols.length - 1), c));
  box(g, s, 0, y, 320, h);
}
function sceneType(m) {
  if (m === "field1" || m === "village") return "meadow";
  if (/snow|ice/.test(m)) return "ice";
  if (/desert|ruins|oasis/.test(m)) return "sand";
  if (/abyss/.test(m)) return "void";
  if (/cave|dark|under|rock|depth/.test(m)) return "stone";
  return "court";
}
function pine(g, x, y, h, c, l) {
  box(g, c, x - 1, y - h, 3, h);
  for (let j = 0; j < 4; j++) {
    const t = y - h + j * h * 0.17;
    for (let k = 0; k < h * 0.29; k++) {
      const w = Math.floor(k * (0.4 + j * 0.105)) + (k % 4 === 0 ? 1 : 0);
      box(g, c, x - w, t + k, w * 2 + 1);
      if (l && w > 1) box(g, l, x - w, t + k, w * 0.75 + 1);
    }
  }
}
function mountains(g, y, scale, c, lit, r) {
  let last = y;
  for (let x = 0; x < 320; x++) {
    const z = Math.round(
      y +
        scale *
          (Math.sin(x * 0.052) +
            0.34 * Math.sin(x * 0.16) +
            0.16 * Math.cos(x * 0.45)) +
        0.9 * r(),
    );
    box(g, c, x, z, 1, Math.max(0, y + scale * 2 - z + 3));
    if (lit && last >= z) box(g, lit, x, z, 1, 1 + Math.floor(r() * 3));
    last = z;
  }
}
function tuft(g, x, y, c, hi) {
  box(g, c, x - 2, y, 5);
  box(g, c, x - 1, y - 2, 1, 2);
  box(g, hi, x + 1, y - 3, 1, 3);
  box(g, hi, x + 2, y - 4);
  box(g, hi, x - 2, y - 2);
}
function tower(g, x, y, w, h, wall, shade, roof, lit) {
  box(g, shade, x - w, y - h, 2 * w + 1, h);
  box(g, wall, x - w + 1, y - h, w + 1, h);
  for (let i = 0; i <= w + 1; i++)
    box(g, roof, x - i, y - h - 2 * (w + 1 - i), 2 * i + 1, 2);
  box(g, shade, x, y - h - w * 2 - 6, 1, 5);
  box(g, "#e87148", x + 1, y - h - w * 2 - 6, 4, 2);
  for (let j = 0; j < h / 7 - 1; j++)
    box(g, lit, x - 1, y - h + 3 + 7 * j, 2, 3);
}
function crystal(g, x, y, h, c, light) {
  const w = Math.ceil(h * 0.2);
  for (let j = 0; j < h; j++) {
    let a = Math.min(w, Math.ceil(j * 0.62));
    box(g, c, x - a, y - h + j, 2 * a + 1);
    box(g, light, x - a, y - h + j, a);
    if (j < h * 0.32) box(g, "#e9fcff", x, y - h + j, a);
  }
}
function foliage(g, x, y, w, r, pal) {
  dotOval(g, pal[0], x, y, w, Math.ceil(w * 0.68));
  for (let i = 0; i < 35; i++) {
    const a = r() * 6.28,
      b = r() * w;
    const xx = x + b * Math.cos(a),
      yy = y + b * 0.59 * Math.sin(a);
    dotOval(g, pal[yy < y - 3 ? 2 : 1], xx, yy, 2 + r() * 3, 2);
    if (yy < y) box(g, pal[3], xx - 1, yy - 2, 2);
  }
}
function flame(g, x, y, t, blue = false) {
  const s = Math.sin(t * 0.018 + x);
  glow(g, x, y, 20, blue ? "#54e6ff77" : "#ffab3766");
  dotOval(g, blue ? "#4e9cfc" : "#ec5033", x, y, 3, 4);
  ray(g, blue ? "#6eefff" : "#ffae3a", x - 1, y, x + s * 2, y - 6 + s * 2, 2);
  dotOval(g, "#fff1a4", x, y + 1, 1, 2);
  box(g, "#fff9db", x + s * 3, y - 5 - ((t / 94 + x) % 9));
}
function landscape(type) {
  const canvas = pixelCanvas(192, 224),
    g = canvas.getContext("2d"),
    r = RNG(723);
  const grass = type === "meadow",
    ice = type === "ice",
    sand = type === "sand",
    deep = type === "void",
    cave = type === "stone",
    court = type === "court";
  const pal = ice
    ? ["#213858", "#365885", "#709ebb", "#c0edf4"]
    : ["#10293c", "#15434b", "#21605a", "#4b8b6c"];
  if (grass || ice) {
    band(
      g,
      0,
      90,
      ice
        ? ["#334476", "#86b4e4", "#ffdfcb"]
        : ["#344f78", "#77a1b5", "#f2dcbc"],
    );
    for (let i = 0; i < 54; i++)
      dotOval(
        g,
        "#ecf6fa31",
        r() * 192,
        r() * 44,
        5 + r() * 27,
        1 + Math.floor(r() * 3),
      );
    mountains(g, 43, 9, ice ? "#7297c6" : "#6d91a6", "#d0e5ed", r);
    mountains(g, 52, 6, ice ? "#557aaa" : "#486e85", null, r);
    for (let i = 0; i < 5; i++)
      tower(
        g,
        93 + (i - 2) * 6,
        53,
        3,
        i === 2 ? 19 : 10 + (i % 2) * 3,
        "#94afc1",
        "#607b9e",
        "#465982",
        "#fce5a3",
      );
    for (let i = 0; i < 100; i++)
      pine(g, r() * 192, 65, 10 + r() * 15, "#305571", "#41687f");
    for (let i = 0; i < 65; i++)
      pine(g, r() * 192, 71, 9 + r() * 17, pal[1], pal[2]);
    band(
      g,
      65,
      160,
      ice
        ? ["#9bc2d7", "#6997be", "#415c90"]
        : ["#6a996b", "#498068", "#28605b", "#1c3f47"],
    );
    for (let x = 0; x < 192; x++) {
      const y = 65 + Math.sin(x * 0.12) * 1.5;
      box(g, ice ? "#bfecff" : "#91ae62", x, y, 1, 2 + r() * 2);
    }
    for (let y = 67; y < 201; y++) {
      const x = 92 + Math.sin(y * 0.052 - 3) * 15,
        w = 4 + (y - 67) * 0.34 + r() * 4;
      box(g, ice ? "#d5f8ff37" : "#b8ac784d", x - w, y, 2 * w);
      box(g, "#ffdf9128", x - w, y, 5 + r() * 7);
    }
    for (let i = 0; i < 1800; i++) {
      let x = r() * 192,
        y = 67 + r() * 154;
      box(g, i % 3 ? "#0b34431c" : "#d3ffa232", x, y, 1 + r() * 3);
    }
    for (let i = 0; i < 18; i++) {
      const x = 12 + r() * 171,
        y = 80 + r() * 131;
      dotOval(g, ice ? "#264d8855" : "#12445066", x, y, 4 + r() * 10, 2);
      box(g, "#91e1de88", x - 5, y + 1, 6 + r() * 8);
    }
    for (const side of [0, 1]) {
      g.save();
      if (side) {
        g.translate(192, 0);
        g.scale(-1, 1);
      }
      for (let i = 0; i < 5; i++)
        pine(g, 8 + i * 7, 71 + (i % 3), 67 - i * 8, pal[0], pal[1]);
      for (let j = 0; j < 8; j++) {
        box(g, pal[0], j * 2, 0, 1, 78 - j * 2);
        box(g, pal[1], j * 2 + 1, 0, 1, 79 - j);
      }
      for (let i = 0; i < 7; i++)
        foliage(g, i * 8, 5 + r() * 10, 19 - i, r, pal);
      for (let i = 0; i < 7; i++) foliage(g, i * 4, 77 - i * 2, 10 - i, r, pal);
      for (let i = 0; i < 20; i++)
        foliage(g, r() * 45, 207 + r() * 27, 8 + r() * 14, r, pal);
      g.restore();
    }
    for (let i = 0; i < 235; i++) {
      const x = r() * 192,
        y = 76 + r() * 148;
      if (x > 20 && x < 172 && y < 203 && r() < 0.88) continue;
      tuft(g, x, y, pal[1], ice ? "#cbf5ff" : "#83bb76");
      if (i % 5 === 0)
        box(g, i % 3 ? "#ffe780" : "#ffd7dd", x + 2, y - 4, 2, 2);
    }
  } else {
    const sky = sand
      ? ["#92556c", "#ffac65", "#ffe8a5"]
      : deep
        ? ["#100f30", "#342956", "#a55e92"]
        : court
          ? ["#171830", "#533561", "#df7a71"]
          : ["#0b1226", "#183049", "#416779"];
    const ground = sand
      ? ["#e69d5b", "#c6804e", "#7b4650"]
      : deep
        ? ["#503670", "#22294e", "#0b142c"]
        : court
          ? ["#69506b", "#493753", "#221831"]
          : ["#536073", "#374858", "#152639"];
    const dark = sand ? "#744050" : deep ? "#141333" : "#10182b",
      mid = sand ? "#af6151" : deep ? "#2b2751" : "#27314b",
      rim = sand ? "#f9b569" : deep ? "#9264b6" : "#475278";
    band(g, 0, 89, sky);
    if (!cave) {
      dotOval(g, sand ? "#fff5ae" : "#fff2bf", 97, 38, 13, 13);
      glow(g, 97, 38, 36, "#ffdf9b55");
      mountains(g, 58, 7, mid, rim, r);
    }
    if (sand)
      for (const [x, y] of [
        [68, 20],
        [117, 28],
        [142, 12],
      ])
        for (let j = 0; j < y; j++) {
          box(g, "#c07857", x - j, 64 - y + j, 2 * j);
          box(g, "#ed9963", x - j, 64 - y + j, j);
        }
    if (cave) {
      for (let i = 0; i < 192; i++) {
        box(g, dark, i, 0, 1, 19 + Math.sin(i * 0.09) * 6 + 8 * r());
        box(g, mid, i, 0, 1, 12 + r() * 5);
      }
      for (let i = 0; i < 30; i++)
        crystal(
          g,
          r() * 192,
          76,
          5 + Math.floor(r() * 23),
          "#1c798e",
          "#50ccc4",
        );
    }
    for (const x of [0, 30, 145, 175]) {
      const y = sand ? 17 + Math.floor(r() * 28) : 0;
      for (let j = 0; j < 9; j++) {
        box(g, dark, x, y + j * 9, 18, 9);
        box(g, mid, x + 1, y + j * 9, 15, 8);
        box(g, rim, x < 90 ? x + 15 : x + 1, y + j * 9, 2, 8);
        box(g, dark, x + 4 + r() * 7, y + 2 + j * 9, 2, 1);
      }
      for (let j = 0; j < 2; j++) {
        box(g, dark, x - 3, 64 + 6 * j, 24, 6);
        box(g, rim, x - 3, 64 + 6 * j, 24, 1);
      }
      if (court) {
        box(g, "#942d58", x + 2, 0, 14, 46);
        for (let i = 0; i < 7; i++)
          box(g, "#942d58", x + 2 + i, 46 + i, 14 - 2 * i);
        for (let i = 0; i < 4; i++)
          ray(g, "#ffc569", x + 9, 21 + i, x + 13 - i, 29, 1);
      }
    }
    band(g, 76, 150, ground);
    for (let y = 76; y < 224; y += 13) {
      box(g, "#15132e3b", 0, y, 192, 1);
      for (let x = -10; x < 192; x += 28) {
        const u = x + (y % 2) * 14;
        box(g, "#17173344", u, y, 1, 13);
        box(g, "#ffddba2e", u + 1, y + 1, 26, 1);
      }
    }
    for (let i = 0; i < 800; i++)
      box(
        g,
        i % 2 ? "#ffb7871b" : "#08132624",
        r() * 192,
        76 + r() * 148,
        1 + 3 * r(),
        1,
      );
    if (court) {
      box(g, "#8d2544a8", 67, 76, 58, 148);
      for (const x of [68, 72, 119, 123]) box(g, "#e4af7199", x, 76, 1, 148);
    }
    for (let i = 0; i < 36; i++) {
      const x = i % 2 ? r() * 24 : 192 - r() * 24,
        y = 80 + r() * 144;
      dotOval(g, dark, x, y, r() * 10, 3);
      box(g, mid, x - 4, y - 3, 7, 3);
      if (i % 3 === 0 && (cave || deep))
        crystal(
          g,
          x,
          y,
          Math.floor(5 + r() * 12),
          deep ? "#9554bc" : "#228ea7",
          deep ? "#f291d7" : "#91f3f0",
        );
    }
    for (let i = 0; i < 85; i++) box(g, "#ffe4c69c", r() * 192, r() * 62);
  }
  return canvas;
}
function paintLand(g, ts, B) {
  if (!B.land) {
    B.region = sceneType(MAP);
    B.land = landscape(B.region);
  }
  g.drawImage(B.land, 0, 0);
  const type = B.region;
  if (type === "meadow" || type === "ice") {
    for (let i = 0; i < 16; i++)
      tuft(
        g,
        i * 13 + 2 * Math.sin(ts * 0.003 + i),
        220 - (i % 4),
        "#234457",
        "#71af7f",
      );
    if (MAPS[MAP].wx === 0)
      for (let i = 0; i < 64; i++) {
        const y = (ts * 0.123 + i * 73) % 224,
          x = (i * 39 + 210 - y * 0.18) % 192;
        box(g, "#d3f5ff7a", x, y, 1, 3);
        box(g, "#c1f1ff66", x + 1, y - 2, 1, 2);
        if (i % 4 === 0) {
          const f = (i * 7 + ts * 0.007) % 6;
          box(
            g,
            "#aae1e8ac",
            ((i * 47) % 184) - f,
            102 + ((i * 7) % 98),
            f * 2,
          );
        }
      }
    if (type === "ice")
      for (let i = 0; i < 72; i++)
        box(
          g,
          "#ffffffaf",
          ((i * 47) % 192) + 4 * Math.sin(ts * 0.002 + i),
          (i * 37 + ts * 0.025) % 224,
          1 + (i % 2),
        );
  } else {
    for (const x of [39, 153]) {
      box(g, "#32203b", x - 2, 50, 5, 22);
      box(g, "#efa564", x - 4, 51, 9, 2);
      flame(g, x, 47, ts, type === "void");
    }
    for (let i = 0; i < 36; i++) {
      const y = (ts * 0.042 + 29 * i) % 224;
      if (type === "sand")
        box(g, "#ffd99077", (i * 31 + ts * 0.06) % 192, y, 5);
      else
        box(
          g,
          "#ffbd788c",
          ((i * 37) % 192) + Math.sin(i + ts * 0.003) * 3,
          224 - y,
        );
    }
    if (type === "void")
      for (let i = 0; i < 64; i++)
        box(
          g,
          "#ebbaff56",
          ((i * 31) % 192) + Math.sin(ts * 0.004 + i) * 6,
          150 + i,
          10,
          1,
        );
  }
}
