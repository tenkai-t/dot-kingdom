// Small animated details share the field's two art pixels per logical dot.
// The scenic sprites have no collision and stay clear of quest and encounter data.
((H) => {
  const { sin, cos, PI, round: R, floor: F, abs: A, max, min } = Math;
  const { R: box, oval, stamp, lamp, sparkle } = KingdomArt;
  const cycle = 2 * PI;
  const cloth = [
    "#d43847",
    "#238e9e",
    "#4886d0",
    "#bb4c24",
    "#974f9d",
    "#038594",
    "#586fd7",
    "#684697",
  ];
  const wheels = new Map();
  function mill(g, x, y, q, n, r) {
    const b = (c, u, v, w, h) => box(g, c, x + u, y + v, w, h);
    const dark = "#482539",
      wood = "#9f5730",
      shine = "#ffd482";
    for (let k = 0; k < 12; k++) {
      let f = (q * 1.1 + k * 0.31) % 1;
      b("#d8fbff", k * 6 - 27, 34 + f * 34, 2 + (k % 6), 2);
    }
    for (let i of [-1, 1]) {
      b(dark, i * 21 - 4, -7, 9, 55);
      b(wood, i * 21 - 2, -6, 5, 53);
      b(shine, i * 21 - 3, 34, 7, 3);
    }
    b(dark, -35, -4, 71, 10);
    b(shine, -33, -3, 66, 2);
    // Cache rotation frames, omitting the surrounding water and flags.
    const frame = F((((q * 0.79) % (cycle / 10)) * 24) / (cycle / 10));
    if (!wheels.has(frame)) {
      let canvas = document.createElement("canvas");
      canvas.width = canvas.height = 80;
      let g = canvas.getContext("2d"),
        q = (frame * (cycle / 10)) / 24 / 0.79,
        x = 40,
        y = 40;
      const b = (c, u, v, w, h) => box(g, c, x + u, y + v, w, h);
      const p = (angle, dist, c, w) =>
        b(c, cos(angle) * dist - w / 2, sin(angle) * dist - w / 2, w, w);
      for (let i = 0; i < 10; i++) {
        let a = (i * cycle) / 10 + q * 0.79;
        for (let j = 2; j < 32; j++) p(a, j, dark, 5);
        for (let j = 2; j < 32; j++) p(a, j, wood, 3);
        for (let k = -4; k <= 4; k++) p(a + k * 0.038, 33, dark, 7);
        for (let k = -4; k <= 4; k++) p(a + k * 0.038, 33, shine, 4);
      }
      for (let [d, w, c] of [
        [26, 8, dark],
        [26, 5, "#b96b32"],
        [25, 2, shine],
      ])
        for (let k = 0; k < 160; k++) p((k * cycle) / 160, d, c, w);
      for (let i = 0; i < 10; i++) p((i * cycle) / 10 + q * 0.79, 26, dark, 3);
      for (let [d, c] of [
        [10, dark],
        [7, "#ffc052"],
        [4, wood],
        [2, shine],
      ])
        oval(g, c, x, y, d, d);
      wheels.set(frame, canvas);
    }
    g.drawImage(wheels.get(frame), x - 40, y - 40);
    // Heraldry, carved bridge rails, lanterns and glints on the current.
    for (let k of [-1, 1]) {
      let a = k * 47;
      b(dark, a - 4, -43, 8, 86);
      b(wood, a - 3, -38, 5, 79);
      b(shine, a - 2, -38, 1, 78);
      b(dark, a - 4, -46, 9, 6);
      b(shine, a - 3, -45, 7, 3);
      for (let j = 0; j < 15; j++) {
        const h = j < 9 ? 20 : 20 - (j - 9),
          s = R(sin(q * 3 - j * 0.33) * 2);
        b(cloth[r], a + 4 + j, -40 + s, 1, h);
        b("#ffdc80", a + 4 + j, -40 + s, 1, 2);
        b("#ffdc80", a + 4 + j, -42 + s + h, 1, 2);
        if (j >= 4 && j <= 10)
          b("#fff7c7", a + 4 + j, -34 + A(7 - j) + s, 1, 7 - 2 * A(7 - j));
      }
    }
    for (let j of [83, 146]) {
      b(dark, -56, j - 5, 112, 7);
      b(shine, -56, j - 4, 112, 2);
      b(wood, -56, j - 2, 112, 3);
      for (let a of [-54, -22, 22, 54]) {
        b(dark, a - 4, j - 9, 9, 16);
        b(wood, a - 2, j - 8, 5, 13);
        b(shine, a - 3, j - 8, 7, 3);
        if (A(a) > 40) {
          b(dark, a - 5, j - 22, 11, 15);
          b("#ffac3c", a - 3, j - 20, 7, 10);
          b("#fff5af", a - 1, j - 19, 3, 7);
          b(dark, a - 6, j - 23, 13, 3);
          if (n >= 2) lamp(g, x + a, y + j - 15, 27, "#ffb42da1");
        }
      }
    }
    for (let k = 0; k < 30; k++) {
      let u = (k % 2 ? -1 : 1) * (46 + 6 * sin(k * 13)),
        v = ((k * 77) % 277) - 102;
      if (v > 62 && v < 163) continue;
      oval(g, "#17583e", x + u, y + v, 6, 4);
      oval(g, "#69a742", x + u, y + v - 2, 5, 3);
      box(g, k % 3 ? "#ffb3d7" : "#ffdb5c", x + u - 2, y + v - 4, 4, 4);
    }
  }
  function town(g, v, x, y, q, n) {
    const { w, r, cy } = v;
    for (let u of [5, w - 6])
      for (let j of [cy - 4, cy + 7]) {
        let a = u * 32 + 16,
          d = j * 32 + 32;
        if (a < x - 125 || a > x + 505 || d < y - 55 || d > y + 610) continue;
        if (n >= 2)
          for (let dir of [-1, 1]) {
            lamp(g, a + dir * 22, d - 20, 21, "#ffca609b");
            box(g, "#ffcc50", a + dir * 22 - 4, d - 26, 8, 9);
            box(g, "#fff8b9", a + dir * 22 - 2, d - 25, 3, 6);
          }
        if (S.fl.lite) continue;
        if (u === 5) {
          // Laundry is strung to the side of a house, above the grass.
          let l = a + 52,
            h = d - 24;
          for (let k of [0, 54]) {
            box(g, "#563036", l + k, h - 4, 4, 29);
            box(g, "#d79350", l + k + 1, h - 3, 1, 25);
          }
          for (let k = 0; k < 54; k++)
            box(g, "#76523a", l + k, h + sin((k * PI) / 54) * 4, 1, 2);
          for (let j = 0; j < 3; j++)
            for (let k = 0; k < 13; k++) {
              let o = k + j * 16 + 5,
                p = h + sin((o * PI) / 54) * 4;
              let a = 10 + R(1.6 * sin(q * 3 + j + k * 0.3));
              box(g, ["#fbebc8", cloth[r], "#a5e4f8"][j], l + o, p, 1, a);
              box(g, "#fff5df", l + o, p + a - 2, 1, 1);
            }
        }
        for (let k = 0; k < 4; k++) {
          let f = (q * 0.32 + k * 0.25 + u) % 1;
          oval(
            g,
            "#f9e7cc68",
            a + 20 + sin(q * 1.4 + k) * 5 + f * 11,
            d - 82 - f * 33,
            3 + F(4 * f),
            3 + F(f * 2),
          );
        }
      }
    if (v.border) {
      mill(g, 24 * 32 + 16, cy * 32 - 83, q, n, r);
    }
  }
  // Hand-drawn fawn, songbird, white hare, and fiddler crab.
  const ink = {
    x: "#39223c",
    b: "#a95832",
    o: "#e68b45",
    w: "#fff0c9",
    c: "#83dafa",
    a: "#3977bc",
    r: "#da4935",
    p: "#ffbda4",
    g: "#efaf42",
  };
  const beasts = [
    [
      "..x..x.........",
      ".xx.xx.........",
      "..xbxx..x......",
      "..xbbbxbx......",
      ".xowxbobx......",
      "xwowbbbx....xwx",
      "xwwoobxxxxxxwox",
      ".xxwobooooooox.",
      "...xwoowowobbox",
      "...xwwwobbbbbox",
      "....xbbxxxxbbx.",
    ],
    [
      ".....xxxx...",
      "....xcccax..",
      ".gggxwxccx..",
      "...xwwwcax.x",
      "...xwwaaaxax",
      "....xxxxx.x.",
    ],
    [
      "...xx.xx....",
      "...xwxwx....",
      "...xwxpx....",
      "..xwwwwxxx..",
      ".xwxwwwwwwx.",
      "xpowwwwwpwwx",
      ".xxwwwpwwwwx",
      "...xxxxxx.x.",
    ],
    [
      "x.x..x..x..x.x",
      "xrx.xwxxwx.xrx",
      "xrx.xxxxx..xrx",
      ".xxrrorrrroxx.",
      "...xrrrrrrx...",
      "..x.xxxxx.xx..",
    ],
  ];
  function animal(g, i, x, y, q, face) {
    const s = beasts[i],
      k = i === 1 ? 1 : 2,
      u = R(x) - F((s[0].length * k) / 2);
    let h =
      i === 2 ? max(0, sin(q * 4)) * 7 : i === 1 ? max(0, sin(q * 3)) * 2 : 0;
    oval(g, "#26193253", x, y, (s[0].length * k) / 2, 2);
    let bottom = y - h - (i === 0 ? 7 : 2);
    for (let [j, row] of s.entries())
      for (let m = 0; m < row.length; m++) {
        let col = ink[row[m]];
        if (col)
          box(
            g,
            col,
            u + (face ? row.length - 1 - m : m) * k,
            bottom + (j - s.length) * k,
            k,
            k,
          );
      }
    for (let j of i === 1 ? [4, 7] : [3, 5, 9, 11]) {
      let l = face ? s[0].length - 1 - j : j;
      box(
        g,
        "#522a35",
        u + l * k + sin(q * 6 + j) * 2,
        bottom - 1,
        k,
        i === 0 ? 7 + R(1.5 * cos(q * 6 + j)) : 3,
      );
    }
  }
  function details(g, v, x, y, q, n) {
    if (v.cave) return;
    let r = v.r;
    if (v.town) town(g, v, x, y, q, n);
    if (S.fl.lite) return;
    if (n === 3) {
      for (let k = 1; k < 25; k++) {
        let a = x + ((k * 73) % 384),
          b = y + ((k * 191) % 91);
        if (sin(k * 6.4 + q * 2) > 0.65)
          sparkle(g, a, b, "#ffefb3", 1 + (k % 2));
      }
      let phase = (q + v.i * 2) % 11;
      if (phase < 1.4)
        for (let j = 0; j < 14; j++)
          box(
            g,
            j < 3 ? "#fffeda" : "#a9e5ff9c",
            x + 374 - phase * 252 + j * 4,
            y + 12 + phase * 94 - j * 1.5,
            j < 3 ? 4 : 3,
            j < 3 ? 3 : 1,
          );
    }
    let birds = 0;
    for (let j = F(y / 32); j < min(v.h, F(y / 32) + 15); j++)
      for (let u = F(x / 32); u < min(v.w, F(x / 32) + 13); u++) {
        let k = u * 103 + j * 67,
          t = v.g[j][u],
          a = u * 32 + 16,
          b = j * 32 + 19;
        if (t === "~" && (!v.border || j > v.cy + 2) && k % 3 === 0) {
          let f = (k / 9 + q * 0.68) % 1;
          box(
            g,
            r === 3 && !v.town ? "#ffd276" : "#c4ffff9c",
            a - 8 + sin(k) * 3,
            b + f * 25 - 16,
            10,
            2,
          );
          if (f > 0.7) box(g, "#fff5d0af", a - 4, b + f * 25 - 12, 8, 1);
        }
        if (
          (r === 0 || r === 5 || r === 6 || (r === 4 && S.fl.boss5)) &&
          !v.ocean
        ) {
          if (t === "." || t === "e") {
            if (k % 4 === 0) {
              for (let l = 0; l < 4; l++) {
                let o = sin(q * 2 + k + l * 0.35) * 2;
                box(g, "#448638", a + l * 3 - 4, b, 2, 4);
                box(g, "#90c85c", a + l * 3 - 4 + o, b - 3 + (l % 2), 2, 4);
              }
            }
            if (n < 2 && v.i === 6 && k % 3 === 0)
              for (let l = 0; l < 4; l++)
                oval(
                  g,
                  "#fff8ac41",
                  a + sin(k + l) * 10 + sin(q) * 4,
                  b + cos(l * 6.7 + k) * 9,
                  6 - l,
                  2,
                );
          }
          if (t === "T" && n < 2 && k % 11 === 0 && birds++ < 2)
            animal(g, 1, a, b - 21, q, u % 2);
        }
      }
    if (n !== 3 && !v.town && r === 0 && [0, 2, 6].includes(v.i)) {
      let f = q * 0.5 + v.i,
        a = v.cx * 32 + sin(f) * 79,
        b = v.cy * 32 + 59;
      if (A(a - x - 192) < 235 && A(b - y - 224) < 272)
        animal(g, v.i === 6 ? 0 : 2, a, b, q, cos(f) > 0);
    }
    if (v.quay)
      animal(
        g,
        3,
        v.cx * 32 - 108 + sin(q * 1.4) * 56,
        v.quay * 32 - 5,
        q,
        cos(q * 1.4) > 0,
      );
  }
  H.details = details;
})(Horizon);
