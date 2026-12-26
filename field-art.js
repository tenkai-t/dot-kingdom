/* Dot Kingdom • field sprites, native grid 32 dots per tile. */
const FieldArt = ((player) => {
  "use strict";
  const outline = "#211c37",
    PI = Math.PI,
    tau = PI * 2,
    { cos, sin, round, abs, floor, sqrt } = Math;
  const p = {
    k: outline,
    n: "#322442",
    d: "#4a2840",
    b: "#74373c",
    a: "#ac5035",
    o: "#e57b40",
    u: "#ffb659",
    s: "#ffdbac",
    f: "#e48466",
    i: "#fff3ca",
    g: "#ffcd4b",
    z: "#fff988",
    j: "#bb6224",
    y: "#ffeb89",
    w: "#fffdf2",
    r: "#ed374c",
    h: "#ff7953",
    v: "#971f47",
    t: "#591f4e",
    B: "#263274",
    c: "#3472c5",
    C: "#54bcff",
    l: "#baf2ff",
    N: "#393569",
    L: "#859ac5",
    U: "#d6e4f4",
    e: "#16b2ae",
    E: "#93fff0",
    A: "#415177",
    P: "#ff96b1",
    q: "#e44880",
    Q: "#aa346d",
    F: "#ffd5ca",
    m: "#b66538",
    Y: "#ffa645",
    X: "#db8134",
    H: "#fc98a3",
    T: "#65daca",
  };
  let G;
  function rect(c, x, y, w = 1, h = 1) {
    G.fillStyle = p[c] || c;
    G.fillRect(round(x), round(y), round(w), round(h));
  }
  function art(arr, x, y) {
    for (let j = 0; j < arr.length; j++) {
      const row = arr[j];
      for (let i = 0; i < row.length;) {
        let e = i + 1;
        while (row[e] === row[i]) e++;
        if (row[i] !== ".") rect(row[i], x + i, y + j, e - i);
        i = e;
      }
    }
  }
  function line(c, x, y, X, Y, w = 1) {
    let a = round(x),
      b = round(y),
      u = round(X),
      v = round(Y),
      dx = abs(u - a),
      dy = -abs(v - b),
      sx = a < u ? 1 : -1,
      sy = b < v ? 1 : -1,
      err = dx + dy;
    for (;;) {
      rect(c, a - floor(w / 2), b - floor(w / 2), w, w);
      if (a === u && b === v) break;
      let e = 2 * err;
      if (e >= dy) {
        err += dy;
        a += sx;
      }
      if (e <= dx) {
        err += dx;
        b += sy;
      }
    }
  }
  function path(c, pts, w = 1) {
    for (let i = 1; i < pts.length; i++) line(c, ...pts[i - 1], ...pts[i], w);
  }
  function disc(c, x, y, a, b = a) {
    a = round(a);
    b = round(b);
    if (b <= 0) return rect(c, x - a, y, 2 * a + 1);
    for (let i = -b; i <= b; i++) {
      let w = round(a * sqrt(1 - (i * i) / ((b + 0.13) * (b + 0.13))));
      rect(c, x - w, y + i, w * 2 + 1);
    }
  }
  function poly(c, pts) {
    const ys = pts.map((v) => v[1]),
      top = Math.min(...ys),
      end = Math.max(...ys);
    for (let j = Math.ceil(top); j <= end; j++) {
      const cross = [];
      for (let i = 0; i < pts.length; i++) {
        const [x, y] = pts[i],
          [a, b] = pts[(i + 1) % pts.length];
        if ((y <= j && b > j) || (y > j && b <= j))
          cross.push(x + ((j - y) * (a - x)) / (b - y));
      }
      cross.sort((a, b) => a - b);
      for (let n = 0; n + 1 < cross.length; n += 2)
        rect(c, round(cross[n]), j, round(cross[n + 1]) - round(cross[n]) + 1);
    }
  }
  function star(x, y, r, c = "z") {
    if (r <= 0) return;
    line(c, x - r, y, x + r, y);
    line(c, x, y - r, x, y + r);
    rect("w", x, y);
  }
  function glitter(x, y, t, n, r, clr = "z") {
    for (let i = 0; i < n; i++) {
      let j = (t + i * 0.618) % 1;
      if (j < 0) continue;
      let a = i * 2.4;
      let xx = x + r * cos(a) * (0.55 + 0.45 * j),
        yy = y + r * 0.52 * sin(a) - j * 9;
      if (j < 0.62) star(xx, yy, round(sin(j * 5) * 1.6), clr);
    }
  }
  function shoe(x, y, side, front, id) {
    const color = id === 1 ? "Q" : id === 2 ? "A" : "b";
    rect("k", x - 2, y - 6, 5, 6);
    rect("N", x - 1, y - 6, 3, 3);
    rect(color, x - 1, y - 4, 3, 3);
    rect(id === 0 ? "u" : "g", x - 1, y - 4, 3);
    rect("k", x - 2, y - 2, side ? 6 : 5, 2);
    rect(front ? (id === 1 ? "q" : "a") : color, x - 1, y - 2, side ? 4 : 3);
  }
  function hand(x, y, id, far) {
    disc("k", x, y, 2, 2);
    rect(far ? "b" : "f", x - 1, y - 1, 3, 3);
    rect(id === 0 ? "a" : "s", x - 1, y - 1, 3, 2);
    rect(id === 0 ? "u" : "i", x, y - 1);
  }

  const R = rect,
    D = disc,
    L = line,
    P = poly,
    { max, min } = Math;
  const diamond = (c, x, y, w, h) =>
    P(c, [
      [x - w, y],
      [x, y - h],
      [x + w, y],
      [x, y + h + 1],
    ]);
  const pulse = (a, b, c) => sin(min(1, max(0, (a - b) / (c - b))) * PI);
  Object.assign(p, {
    I: "#192049",
    J: "#394188",
    V: "#835abc",
    Z: "#bf9ff9",
    O: "#ff6b23",
    W: "#ffefda",
    M: "#982749",
    G: "#126184",
    S: "#34b2b9",
    A: "#566fa2",
    X: "#ffcc7c",
    R: "#dc2d40",
    D: "#6e2660",
    K: "#393054",
  });
  let t, side, back, walk, cast, beat, act, ph, v, y, f, hit, id, shut;
  const hairColors = [
    ["#50243a", "#974330", "#d5713f", "#ffb866"],
    ["#aa5133", "#e39344", "#ffd566", "#fff89e"],
    ["#684395", "#9572ce", "#d8adfa", "#fff3ff"],
  ];
  const fringe = [
    "....k..kk.......",
    "...k2kk32k..kk..",
    ".kk2323432kk2k..",
    "k233334433232k..",
    ".k344333343332k.",
    "k23322333223432k",
    "k22123233232132k",
    ".k213313221112k.",
    "k211321121..12k.",
    "k11.21..1....1k.",
    "k1..1........1k.",
  ];
  function jewel(x, b, r = 2) {
    diamond("B", x, b, r, r + 1);
    diamond("V", x, b, r - 1, r);
    R("E", x, b - r + 1, 1, r);
    R("w", x - 1, b - 1);
    R("C", x, b + 1);
  }
  function arcGlow(x, b, time, r) {
    for (let i = 0; i < 9; i++) {
      let a = i * 0.698 + time * 2,
        x1 = x + cos(a) * r,
        z = b + sin(a) * r * 0.39;
      if (i % 3 === 0) star(x1, z, 1, "E");
      else R(i % 2 ? "Z" : "C", x1, z, 2);
    }
  }
  function newHead() {
    const hero = id === 0,
      princess = id === 1,
      priest = id === 2;
    const b = y - 28,
      center = side ? 2 : 0;
    let colors = hairColors[id];
    Object.assign(p, {
      1: colors[0],
      2: colors[1],
      3: colors[2],
      4: colors[3],
    });

    D("k", -1, b + 7, 7, 6);
    D("k", 0, b + 7, 7, 6);
    R("k", -8, b + 5, 16, 5);
    D("1", 0, b + 7, 7, 5);
    D("2", -1, b + 6, 6, 5);
    R("3", -5, b + 3, 9, 3);
    if (!back) {
      const sx = side ? 2 : 0;
      D("f", sx, b + 8, side ? 5 : 6, 5);
      D("s", sx, b + 9, side ? 5 : 6, 4);
      R("#ffe0b5", sx - 4, b + 8, 9, 4);
      R("s", sx - 2, b + 12, 5, 2);
      if (!hero) R("#ffe6be", sx - 2, b + 11, 5, 2);
      if (!side) {
        R("s", -6, b + 10, 12, 2);
        R("#ffe1b9", -4, b + 10, 8, 2);
      }
    } else {
      D("3", -1, b + 6, 6, 4);
      for (let j = 0; j < 6; j++) {
        let x = -6 + j * 2;
        L("2", x, b + 9, x + 1, b + 11 + (j % 2), 2);
        R("1", x, b + 11 + (j % 2));
      }
      R("4", -4, b + 4, 3);
      R("4", 1, b + 5, 3);
    }
    if (hero) {
      if (!back && !side) {
        art(fringe, -8, b);
        {
        }
      } else {
        art(fringe.slice(0, 5), -8, b);
        if (side) {
          art(
            [
              "k2333443333322k.",
              "k23433322333221k",
              "k13333213123112k",
              "k21232131.11.11.",
              "k1232121..1.....",
              ".k21121.........",
              "k211.1..........",
              ".kk.............",
            ],
            -8,
            b + 5,
          );
          D("f", -1, b + 10, 1);
          R("s", -1, b + 9);
        }
      }
    } else {
      D("2", 0, b + 5, 6, 4);
      D("3", -1, b + 5, 6, 3);
      if (!back) {
        const bangs = princess
          ? [
              "k23334433333332k",
              "k23333323323332k",
              "k13223212231232k",
              "k12.21..12..121k",
              "k12.1....1....1k",
            ]
          : [
              "k23334433334332k",
              "k23333332333322k",
              "k12323221321321k",
              "k12..12...1.121k",
              "k11...1......11k",
            ];
        if (side) {
          art(
            [
              "k23344433333322k",
              "k23332333332222k",
              "k12333232221132k",
              "k122332121..112k",
              "k12322121....11.",
              "k1232211........",
              "k122321.........",
              ".k1221..........",
            ],
            -8,
            b + 5,
          );
        } else art(bangs, -8, b + 4);
      } else {
        R("4", -5, b + 4, 4);
        R("4", 2, b + 4, 2);
      }
      for (let j of side ? [-1] : [-1, 1]) {
        const u = j === 1 ? 6 : -7,
          lock = round(0.99 * sin(beat * 1.1 + j)) * (side ? 1 : 0);
        let end = b + 13;
        L("k", u, b + 7, u + lock, end, 3);
        L("2", u, b + 7, u + lock, end, 2);
        L("3", u, b + 7, u + lock, end - 1);
        R("4", u, b + 8);
      }
      if (princess) {
        let a = side ? 1 : 0;
        {
          art(
            [
              "....k....",
              ".k.kyk.k.",
              "kykgygkyk",
              "kgggqgggk",
              ".kgyyygk.",
              "..jjjjj..",
            ],
            a - 4,
            b - 2,
          );
        }
      } else {
        {
          {
            art(
              [
                ".....kkkkkk.....",
                "...kkwwwwwwkk...",
                "..kwwwwwwwwWUk..",
                ".kwwwwUggUwwWUk.",
                "kUwwwggyyggWWUUk",
                "kUWggF3333fggWUk",
                "kWg3334343333gUk",
              ],
              -8,
              b,
            );
            for (let j of side ? [-1] : [-1, 1]) {
              let x = j < 0 ? -7 : 6;
              R("U", x, b + 5, 2, 8);
              R("g", x, b + 6, 1, 6);
              R("w", x, b + 7, 1, 2);
            }
          }
        }
      }
    }
    if (!back) {
      for (let x of side ? [4] : [-4, 2]) {
        const z = b + 9;
        const eye = hero ? "c" : priest ? "e" : "c";
        if (shut || (id === 2 && act > 0.56)) {
          R("d", x, z + 1, 3);
          if (act > 0.5) R("d", x + 1, z);
        } else {
          {
            R("k", x, z - 1, 2, 4);
            R(eye, x, z + 1, 2, 2);
            R("w", x, z - 1);
            R("k", x + 1, z + 2);
            if (princess) R("d", x + (x < 0 ? -1 : 2), z - 1);
          }
        }
        if (!hero) R("H", side ? 2 : x + (x < 0 ? -1 : 1), b + 12, 2);
      }
      if (!side) {
        R("s", -3, b + 12, 6);
        R("d", -1, b + 12, 2);
        {
        }
      }
    }
  }

  function trail() {
    const cape = id === 0;
    let n = cape ? 11 : 12;
    for (let j = 0; j < n; j++) {
      let a = j / (n - 1),
        x = round(
          (side ? -3 : 0) +
            sin(t * (walk ? 7 : 4) - j * 0.34) * a * (walk ? 1.6 : 1) -
            (side && walk ? 4 * a : 0),
        ),
        z = y + (cape ? -15 : -17) + j;
      let w = cape ? round((side ? 3 : 5) + 3 * a) : side ? 5 : 7;
      let palette = cape ? ["t", "v", "r", "h"] : hairColors[1];
      R("k", x - w - 1, z, w * 2 + 2, 2);
      R(palette[0], x - w, z, w * 2);
      R(palette[1], x - w + 1, z, w * 2 - 3);
      R(palette[2], x - w + 1, z, w - 1);
      R(palette[2], x + 1, z, 2);
      R(palette[3], x - w + 1, z);
      if (cape && j === n - 2) R("g", x - w + 1, z, w * 2 - 2);
    }
    if (back && !cape) {
      {
        art(["qP...Pq", "qPPgPPq", "QqqyqqQ", ".q...q."], -4, y - 14);
      }
    }
  }
  function swordArm(arm) {
    const sign = side || back ? 1 : -1,
      x = side ? 5 + round(v * 1.4) : sign * 8,
      b = -8 + y - round(3 * hit);
    let bend =
      min(1, max(0, (ph - 0.24) / 0.18)) - min(1, max(0, (ph - 0.47) / 0.14));
    const a = -1.1 + v * 0.1 - 0.82 * pulse(ph, 0, 0.51) + 2.05 * bend,
      u = cos(a) * sign,
      w = sin(a);
    const pt = (i, r = 0) => [
      round(x + i * u - r * w * sign),
      round(b + i * w + r * u),
    ];
    arm(sign, x, b - 1);
    L("k", ...pt(-3), ...pt(13), 3);
    L("k", ...pt(2, -2), ...pt(2, 2), 3);
    L("j", ...pt(2, -2), ...pt(2, 2), 2);
    L("z", ...pt(2, -2), ...pt(2, 2));
    L("L", ...pt(3), ...pt(12), 2);
    L("w", ...pt(4), ...pt(12));
    R("r", ...pt(2));
    R("y", ...pt(-3));
    if (ph > 0.24 && ph < 0.55) {
      const m = sin((PI * (ph - 0.24)) / 0.31);
      for (let j = 0; j < 28 * m; j++) {
        let ang = a - j * 0.052,
          r = 14 + sin(j * 0.14) * 1.5;
        R(j % 3 ? "y" : "w", x + sign * r * cos(ang), b + r * sin(ang), 2, 2);
      }
      star(...pt(13), 2, "z");
      glitter(x, b, ph * 2, 9, 12, "E");
    }
  }
  function cleric(arm) {
    const s = side || back ? 1 : -1,
      x = s * 10,
      b = -7 + y - round(4 * act),
      h = b - 10;
    arm(s, x - s, b - 1);
    L("k", x, b + 6, x, h, 3);
    L("j", x, b + 5, x, h);
    R("g", x, b - 2);
    {
      {
        {
          art(
            [
              "...k...",
              "..kyk..",
              ".kgCgk.",
              "kgEwCgk",
              "kjCccjk",
              ".kygyk.",
              "..kyk..",
            ],
            x - 3,
            h - 4,
          );
        }
      }
    }
    if (act > 0.1) {
      const c = "E";
      glitter(x, h, ph * 1.7, 11, 10, c);
      star(x, h, round(act * 3), c);
      for (let j = 0; j < 16; j++) {
        let a = t * 2 + (j * PI) / 8;
        R(j % 2 ? "w" : c, 13 * cos(a), -2 - round(5 * act) + sin(a) * 3, 2);
      }
    }
  }
  function person() {
    const hero = id === 0,
      girl = id === 1;
    let colors = hero
      ? ["B", "c", "C"]
      : girl
        ? ["Q", "P", "F"]
        : ["j", "U", "w"];
    let [bg, mid, lit] = colors;
    if (!back && id < 2) trail();
    for (let j of [-1, 1])
      shoe(
        side ? j * round(v * 4) : j * 3,
        -round(
          max(0, side ? (walk ? -j * cos(sw) : 0) : j * v) * (side ? 2 : 3),
        ),
        side,
        j === 1,
        id,
      );
    if (!hero) {
      for (let i = 0; i < 9; i++) {
        let w =
            round((girl ? 3.4 : 3) + i * (girl ? 0.62 : 0.39)) - (side ? 1 : 0),
          x =
            round(
              ((walk ? 1 : 0.55) * sin(t * (walk ? 8 : 3) - i * 0.24) * i) / 8,
            ) - (side && walk ? round(i * 0.2) : 0),
          b = -11 + min(0, y) + i;
        R("k", x - w - 1, b, 2 * w + 2, 2);
        R(bg, x - w, b, w * 2);
        R(mid, x - w + 1, b, w * 2 - 2);
        if (girl) {
          let n = round(1 + i * 0.43);
          R(lit, x - n, b, n * 2);
          R("w", x - n, b, n);
          if (i === 6 || i === 3)
            for (let j of [-1, 1]) R("g", x + j * (w - 2) - 1, b, 2);
          if (i === 7) {
            R("w", x - w + 1, b, w * 2 - 2);
            R("w", x - w + 2, b, 2);
          }
          {
          }
        } else {
          R(lit, x - w + 2, b, w * 2 - 4);
          R("g", x - 1, b, 2);
          if (i % 3 === 0) R("z", x, b);
          if (i === 7) R("g", x - w + 1, b, w * 2 - 2);
        }
      }
    } else {
      R("k", -5, y - 14, 11, 10);
      R(bg, -4, y - 13, 9, 8);
      for (let j of [-1, 1]) L(mid, j * 2, y - 10, j * 4, y - 5, 2);
      R("Y", -3, y - 6, 6);
      {
      }
    }
    R("k", -5, y - 15, 11, 8);
    R(bg, -4, y - 14, 9, 6);
    R(mid, -3, y - 13, 6, 5);
    R(lit, -2 + f, y - 13, 3, 4);
    R(hero ? "d" : bg, -5, y - 9, 11, 2);
    R("g", f - 1, y - 10, 3, 3);
    R(girl ? "q" : "a", f, y - 9);
    if (id === 2 || girl) {
      for (let j of [-1, 1]) L("w", j * 4, y - 14, f, y - 11, 2);
    }
    function arm(j, x, b) {
      let a = side ? 0 : j * 5;
      L("k", a, y - 12, x, b, 5);
      L(mid, a, y - 12, x, b, 3);
      L(lit, a, y - 13, x, b - 1);
      if (hero) {
        let u = side ? -1 : a;
        D("k", u, y - 12, 3, 2);
        D("L", u, y - 12, 2, 2);
        R("w", u - 1, y - 13, 3);
        R("U", u - 2, y - 12, 3);
      } else if (girl) {
        D(bg, a, y - 12, 2, 2);
        D("w", a, y - 12, 2, 1);
      }
      R("g", x - 1, b - 1, 3);
      hand(x, b + 1, id, false);
    }
    if (!side)
      for (let j of [-1, 1]) {
        if (!girl && j === (back ? 1 : -1)) continue;
        arm(j, j * 6, y - 9 + round(j * v * 1.5));
      }
    if (side && girl) arm(-1, -1 + round(v * 2), y - 9);
    if (back && id < 2) trail();
    if (!back && !hero) {
      diamond("g", f, y - 13, 2, 2);
      R(girl ? "q" : "C", f, y - 13);
    }
    if (!back && hero) {
      D("v", 0, y - 14, 6, 1);
      R("r", -4, y - 14, 8);
      R("g", f, y - 14, 2, 2);
    }
    newHead();

    if (hero) swordArm(arm);
    if (id === 2) cleric(arm);
    if (girl && act > 0.01) {
      {
        {
          {
            let s = side ? 1 : -1;
            arm(s, side ? round(3 * act) : s * 6, y - 9 - round(10 * act));
            if (act > 0.76) star(side ? -3 : 8, y - 21, 1, "z");
          }
        }
      }
    }
  }
  let sw;
  function slime() {
    const act = cast;
    const u = (t * (walk ? 1.68 : act ? 1 / 1.2 : 0.67)) % 1;
    const jump = act || walk ? Math.max(0, sin(((u - 0.16) * PI) / 0.69)) : 0;
    const squash =
      act || walk
        ? Math.max(0, cos((u - 0.04) * tau) * 2 - 1)
        : sin(u * tau) * 0.39;
    const y = -round(jump * (act ? 15 : 7)),
      a = round(9 + 2.8 * squash - jump * 1.4),
      b = round(7 - 2.5 * squash + jump);
    const cx = side ? 1 : 0;

    const colors = ["#1653a7", "#1b99d9", "#55daef", "#a4fff2"];
    const peak = y - 2 * b,
      h = y - b;
    for (let j = -3; j < 2 * b; j++) {
      let k = (j + 3) / (2 * b + 2),
        w = round(
          a *
            sqrt(1 - ((k - 0.64) / 0.65) ** 2) *
            (0.65 + 0.35 * min(1, k * 1.6)),
        );
      if (j === -3) w = 1;

      let z = peak + j,
        x = round(cx * max(0, 1 - 2 * k));
      R("k", x - w - 1, z, 2 * w + 3, 2);
      R(colors[0], x - w, z, 2 * w + 1);
      if (j >= 2 * b - 2) continue;
      R(colors[1], x - w + 1, z, max(1, 2 * w - 1));
      if (j < b + 3) {
        R(colors[2], x - w + 1, z, max(1, round(1.56 * w)));
        if (j < b - 1) R(colors[3], x - w + 1, z, max(1, w));
      }
    }
    R("w", -a + 4, peak + 2, 3, 2);
    R("w", -a + 3, peak + 4);
    R("E", a - 3, peak + 6, 1, 2);
    {
      {
        {
          for (let i = 0; i < 3; i++) {
            const x = round(sin(i * 2 + beat) * 1.5) + (i === 1 ? 5 : -5),
              z = y - 3 - round(((t * 0.74 + i * 0.24) % 1) * b);
            R("l", x, z, 2);
            R("w", x, z - 1);
          }
          R("T", -4, y - 2, 6);
        }
      }
    }
    if (!back) {
      const ey = h + 1;
      for (let x of side ? [0, 5] : [-4, 3]) {
        if (shut || jump > 0.5 || squash > 0.66) {
          R("k", x - 1, ey, 3);
          if (jump > 0.5) R("k", x, ey - 1);
        } else {
          {
            R("k", x - 1, ey, 3, 2);
            R("k", x, ey - 1, 2, 3);
            R("w", x, ey - 1);
          }
        }
      }
      let x = side ? 3 : 0;
      R("k", x - 1, ey + 2, 2);
      if (jump > 0.48) {
        R("k", x - 1, ey + 2, 2, 2);
        R("P", x - 1, ey + 3, 2);
        R("k", x - 2, ey + 1);
        R("k", x + 1, ey + 1);
      }
    }
    if ((walk || act) && squash > 0.2)
      for (let j of [-1, 1]) {
        D(colors[2], j * (a + 2), y - 2 - round(squash * 4), 1);
        R("w", j * (a + 1), y - 4);
      }
    if (act) {
      {
        for (let i = 0; i < 6; i++) {
          let r = (t + i * 0.177) % 1,
            x = round(sin(i * 5) * 13),
            z = -3 - r * 18;
          D("C", x, z, 1);
          R("w", x, z - 1);
        }
      }
    }
  }
  function tube(pts, radii, c, offset = 0, dy = 0) {
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      const r = round(radii[i] + offset);
      if (r >= 0) disc(c, x, y + dy, r);
    }
  }
  function snake() {
    const act = cast,
      move = walk;
    const d = t * 4.3,
      phase = (t % 2.4) / 2.4;
    const bite = act ? Math.max(0, 1 - abs(phase - 0.48) * 8) : 0,
      coil = act ? Math.max(0, sin(Math.min(1, phase * 2.2) * PI)) : 0;
    const Y = -14 + round(1.12 * sin(d) - coil * 3 + bite * 5);
    const X = round(
      sin(d * 0.55) * 1.6 + (side ? 3 : 0) + bite * 7 - coil * 1.6,
    );
    let pts = [],
      rr = [];
    for (let i = 0; i <= 40; i++) {
      const v = i / 40;
      let x =
        move && side
          ? -14 + v * 17
          : move
            ? sin(v * tau * 1.3 - d) * 6
            : sin(v * tau * 1.1 - 1.6) * (6.5 + sin(d) * 1.25);
      let y =
        move && side
          ? -4 + sin(v * tau * 1.6 - d) * 2
          : move
            ? -11 + v * 8
            : -4 + cos(v * tau * 1.1 - 1.6) * 1.7;
      pts.push([x, y]);
      rr.push(1 + Math.min(v * 6, 2.3));
    }
    for (let j = 0; j <= 16; j++) {
      let v = j / 16;
      pts.push([
        pts[40][0] * (1 - v) + X * v - (side ? 4 : 2) * sin(v * PI),
        pts[40][1] * (1 - v) + (Y + 1) * v,
      ]);
      rr.push(3);
    }

    let [lo, med, light, spots] = ["#124957", "#10896a", "#55cf70", "#cfec78"];
    tube(pts, rr, "k");
    tube(pts, rr, lo, -0.7);
    tube(pts, rr, med, -1, -1);
    for (let i = 1; i < pts.length; i++) {
      const [x, b] = pts[i];
      if (i < 42) {
        R(light, x, b - 2, 2);
        if (i % 8 === 4) {
          {
            D(lo, x, b - 1, 1);
          }
          R(spots, x, b - 2);
        }
      } else if (!back)
        R(i % 5 === 1 ? "Y" : "i", x + (side ? 1 : -1), b, side ? 2 : 3);
    }
    if (!back && (sin(t * 8) > 0.42 || bite > 0.05)) {
      const x = X + (side ? 5 : 0),
        b = Y + 3,
        q = 3 + round(2 * sin(t * 15)),
        c = "r";
      if (side) {
        L(c, x, b, x + q + 1, b);
        R(c, x + q + 2, b + 1);
        R(c, x + q + 2, b - 1);
      } else {
        L(c, x, b, x, b + q);
        R(c, x - 1, b + q + 1);
        R(c, x + 1, b + q + 1);
      }
    }
    Object.assign(p, { 1: lo, 2: med, 3: light, 4: spots });
    art(
      back
        ? [
            "...kkkkkk...",
            "..k233332k..",
            ".k33244233k.",
            "k2344224432k",
            "k2223443222k",
            ".k12233221k.",
            "..k111111k..",
            "...kkkkkk...",
          ]
        : side
          ? [
              "..kkkkkkkk...",
              ".k33334432k..",
              "k234222233kk.",
              "k23222222223k",
              "k12221113322k",
              ".k122222iiiiK",
              "..k1iiiiiyykk",
              "...kkkkkkkk..",
            ]
          : [
              "...kkkkkk...",
              "..k333333k..",
              ".k23433432k.",
              "k2322332232k",
              "k1223223221k",
              "k1133ii3311k",
              ".kiiyyyyiiK.",
              "..kkkkkkkk..",
            ],
      X - 6,
      Y - 4,
    );
    if (!back) {
      for (let j of side ? [1] : [-1, 1]) {
        let x = X + j * (side ? 2 : 3);
        if (shut) R("k", x - 1, Y, 3);
        else {
          R("k", x - 1, Y - 1, 3, 3);
          R("g", x, Y, 2);
          R("w", x, Y - 1);
          R("k", x, Y, 1, 2);
        }
      }
      if (!side) {
        R("k", X - 1, Y + 2, 2);
        R("w", X - 2, Y + 2);
        R("w", X + 1, Y + 2);
      }
    }

    if (bite > 0.35) {
      let x = X + (side ? 8 : 1);
      R("M", x - 3, Y + 2, 6, 3);
      R("w", x - 2, Y + 2, 1, 2);
      R("w", x + 1, Y + 2, 1, 2);
      star(x + 2, Y + 3, 2, "z");
    }
  }

  function wing(j, x, b, flap, fold, near) {
    G.save();
    G.translate(round(x), round(b));
    G.scale(j, 1);
    let k = round(flap * 6),
      w = fold ? 1 : 5;
    const a = [0, 0],
      o = [7 + w, -11 - k],
      m = [14 + w, -7 - k],
      d = [21 + w, 2 - k],
      e = [12 + w, 1 - k],
      h = [7 + w, 6 - round(k * 0.52)],
      q = [4, 5],
      tip = [o[0] - 1, o[1] - 4];
    const contour = [a, o, m, d, e, h, q, a];
    P("k", contour);
    path("k", contour, 3);
    {
      {
        P(near ? "#82223c" : "t", contour);
        P("D", [o, m, d, e]);
        P("#b83344", [o, e, h, q]);
        P("t", [a, o, q]);
        for (let v of [e, h]) {
          L("k", ...o, ...v, 2);
          L("R", ...o, ...v);
        }
        path("k", [a, o, m, d], 4);
        path("V", [a, o, m, d], 2);
        path("O", [a, o, m]);
      }
    }
    L("k", ...o, ...tip, 3);
    L("i", ...o, ...tip);
    R("z", ...tip);
    G.restore();
  }
  function dragonFace(x, b, ing, blast) {
    G.save();
    G.translate(x, b);
    const mx = side ? 6 : 0;
    for (let j of side ? [-1] : [-1, 1]) {
      let a = j * 6;
      {
        {
          const branch = [
            [a - j, 7],
            [a + j * 2, 5],
            [a + j * 3, 1],
          ];
          path("k", branch, 3);
          path("y", branch, 2);
          L("i", a + j, 5, a + j * 3, 1);
          P("k", [
            [a, 8],
            [a + j * 7, 4],
            [a + j * 5, 10],
            [a, 12],
          ]);
          L("V", a, 8, a + j * 5, 6, 2);
        }
      }
    }
    D("k", 0, 9, 10, 7);
    D("D", 0, 9, 9, 6);
    D("R", 0, 8, 9, 6);
    D("V", -1, 7, 7, 5);

    {
      {
        P("D", [
          [-6, 6],
          [0, 0],
          [6, 6],
        ]);
        P("R", [
          [-4, 5],
          [0, 1],
          [4, 5],
        ]);
        R("O", -1, 2, 2, 3);
      }
    }

    if (back) {
      for (let i = 0; i < 4; i++) diamond("i", 0, 4 + i * 3, 2, 2);
      G.restore();
      return;
    }
    D("k", mx, 13, side ? 6 : 7, 3);
    D("J", mx, 13, side ? 5 : 6, 2);
    D("V", mx, 12, 5, 1);
    R("D", mx - 3, 12, 2);
    R("D", mx + 2, 12, 1);
    R("k", mx - 3, 14, 7);
    for (let j of side ? [1] : [-1, 1]) {
      let eye = j * (side ? 2 : 6);
      if (shut) {
        L("k", eye - 2 * j, 10, eye + 2 * j, 9);
        continue;
      }
      {
        {
          L("k", eye - 2 * j, 10, eye + 2 * j, 8, 4);
          R("g", eye - 1, 9, 3, 2);
          R("w", eye + j, 9);
          R("k", eye, 10);
          L("O", eye - 2 * j, 8, eye + 2 * j, 6, 2);
        }
      }
    }
    if (blast > 0.08 || ing > 0.5) {
      R("k", mx - 4, 14, 9, 3);
      R("r", mx - 2, 15, 5);
      R("w", mx - 3, 14, 1, 2);
      R("w", mx + 3, 14, 1, 2);
    }
    G.restore();
  }

  function foot(x, y, side, front) {
    disc("k", x, y - 5, 4, 5);
    disc(front ? "R" : "D", x, y - 6, 3, 4);
    rect("k", x - 3, y - 4, side ? 9 : 7, 5);
    rect(front ? "V" : "R", x - 2, y - 4, 6, 3);
    for (let j = 0; j < 3; j++) {
      rect("k", x - 3 + 3 * j + (side ? 1 : 0), y - 2, 3, 3);
      rect("y", x - 2 + 3 * j + (side ? 1 : 0), y - 2, 1, 2);
    }
  }

  function dragon() {
    const before = { ...p };
    Object.assign(p, {
      D: "#6b163c",
      R: "#bd2242",
      V: "#f34742",
      O: "#ff9357",
      J: "#b66536",
    });
    const act = cast,
      phase = ph;

    const step = walk ? sin(t * tau * 1.2) : 0,
      flap = sin(t * (walk ? 10 : act ? 7 : 3.2)),
      inhale = act ? sin(PI * Math.min(1, phase / 0.39)) : 0;
    const blast = act
      ? Math.max(0, sin(PI * Math.max(0, Math.min(1, (phase - 0.32) / 0.55))))
      : 0;
    const Y = -round(
      (walk ? 2.2 * abs(step) : 0.75 * sin(t * 3.2)) + inhale * 2,
    );
    const tail = [],
      rr = [];
    for (let i = 0; i < 23; i++) {
      const v = i / 22,
        sgn = back ? 1 : -1;
      tail.push([
        sgn * ((side ? 4 : 0) + v * (side ? 21 : 18)),
        Y - 8 + sin(v * PI) * 5 + 4 * sin(v * 4 + t * 4) * v - v * v * 4,
      ]);
      rr.push(1 + 3 * (1 - v));
    }
    function drawTail() {
      tube(tail, rr, "k");
      tube(tail, rr, "D", -0.8);
      tube(tail, rr, "V", -1, -1);
      for (let i = 9; i < 20; i += 4)
        rect("g", tail[i][0], tail[i][1] - round(rr[i]) - 1, 2, 2);
      const [x, y] = tail[22];
      disc("k", x, y, 3, 3);
      disc("O", x, y - 1, 2, 2);
      rect("z", x - 1, y - 2, 2, 2);
    }
    if (!back) drawTail();
    if (side) {
      wing(-1, -2, Y - 17, flap + 0.65, false, false);
    } else for (let s of [-1, 1]) wing(s, s * 4, Y - 17, flap, true, true);
    foot(
      side ? 7 - round(step * 5) : 6,
      -round(Math.max(0, -step) * 3),
      side,
      false,
    );
    disc("k", 0, Y - 11, 10, 10);
    disc("D", 0, Y - 11, 9, 9);
    disc("R", 1, Y - 13, 8, 8);
    if (!back) {
      let x = side ? 5 : 0;
      disc("J", x, Y - 11, side ? 4 : 6, 8);
      for (let i = 0; i < 4; i++) {
        let a = side ? 3 : 5;
        rect("g", x - a, Y - 16 + i * 3, a * 2, 2);
        rect("i", x + 1, Y - 16 + i * 3, 2, 1);
      }
    }
    foot(
      side ? -3 + round(step * 5) : -6,
      -round(Math.max(0, step) * 3),
      side,
      true,
    );
    if (side) wing(-1, -1, Y - 15, flap, true, true);
    for (let s of [-1, 1]) {
      if (side && s === -1) continue;
      const x = side ? 4 : s * 7,
        y = Y - 10 + round(s * step);
      line("k", x, Y - 14, x + s * 2, y, 6);
      line("V", x, Y - 14, x + s * 2, y, 4);
      rect("O", x - 1, Y - 14, 2, 3);
      for (let j = 0; j < 2; j++) {
        rect("k", x + s * 2 - 2 + j * 3, y, 3, 3);
        rect("i", x + s * 2 - 1 + j * 3, y, 1, 2);
      }
    }
    const hx = (side ? 7 : 0) - round(3 * inhale) + round(2 * blast),
      hy = Y - 33 - round(inhale * 2) + round(blast * 2);

    dragonFace(hx, hy, inhale, blast);
    if (back) {
      for (let i = 0; i < 6; i++) {
        D("k", 0, hy + 13 + i * 3, 2);
        D("i", 0, hy + 13 + i * 3, 1);
      }
      drawTail();
    } else {
      const ix = hx + (side ? 6 : 0),
        iy = hy + 15;
      if (blast > 0.07) {
        const n = round(15 * blast);
        for (let j = n; j >= 0; j--) {
          let u = j / n,
            x = ix + (side ? j : round(2 * u * sin(t * 16 - j * 0.49))),
            b = iy + (side ? round(sin(t * 16 - j * 0.4) * 2 * u) : j);
          let r = round(blast * (2 + 2 * sqrt(1 - u) + sin(t * 16 - j * 0.57)));
          D("r", x, b, r + 1);
          D("O", x, b, r);
          D("z", x, b, max(0, r - 2));
        }
        for (let i = 0; i < 7; i++) {
          let u = (t * 2 + i * 0.38) % 1,
            x = ix + (side ? 14 * u : sin(i * 7) * 6),
            b = iy + (side ? sin(6 * u + i) * 6 : 14 * u);
          {
            R(i % 2 ? "z" : "h", x, b, 2);
          }
        }
      } else if (!still && sin(t * 4) > 0.53) {
        for (let i = 0; i < 3; i++) {
          let a = (t * 1.35 + i * 0.33) % 1;
          G.globalAlpha = (1 - a) * 0.81;
          D("U", ix + (side ? a * 6 : sin(i * 4) * 4), iy - a * 8, 1);
          G.globalAlpha = 1;
        }
      }
    }
    Object.assign(p, before);
  }

  // Costume definitions: fabric ramp, hair ramp, silhouette, held prop, decorative layers.
  // Hats and hair share a brow line, so the head can turn independently of the feet.
  const outfits = {
    2: "JVZ silver wizard orb robe beard",
    3: "ALU brown helm blade plate plume",
    4: "IBJ black ninja knife scarf mask",
    5: "vRh black pirate cutlass patch",
    6: "GeE gold ranger bow ears",
    7: "LUw brown chef pan apron",
    8: "LUw black space flag tank",
    9: "DVZ silver horn trident robe mantle",
    10: "KGe green torn bone undead",
    11: "Uwi gold halo harp robe hair wings",
    17: "KLU silver skull bone",
    20: "vRh ginger helm axe beard",
    21: "IRh black samurai blade plate",
    22: "IVZ purple witch wand hair robe",
    24: "GSe brown hood knife mask",
    25: "amY green gob club ears orc",
    30: "tvr black count goblet mantle",
    31: "LUw silver wild potion glasses coat",
    32: "GYy brown straw rake",
    33: "vRh black bow fan hair robe white",
    34: "vrh silver crown sceptre mantle beard",
    35: "QqP purple circlet fan hair",
    36: "bmY gold west gun scarf",
    37: "baY ginger horn axe beard",
    38: "moX brown safari glass bag",
    39: "FPw pink nurse kit hair",
    40: "VcE red clown balloon",
    41: "QPw pink twin wand robe",
    42: "KAL black wolf claw fur",
    43: "KJV black hood scythe robe skull",
    44: "Bcl gold visor fist mantle",
    45: "GeE gold circlet bow hair ears",
    46: "tvR purple horn trident devil",
    60: "BcC silver drake spear plate plume",
    61: "KnL silver hood knife scarf",
    62: "DVZ purple cult orb robe skull",
    63: "GeE ginger bard lute",
    64: "vRY black band fist",
    65: "Bcl black cop baton",
    66: "vRh brown fire axe",
    67: "bmu brown goggles flag scarf",
    68: "KAL black school book bag",
    69: "baY silver band hammer apron beard",
    70: "ALw gold helm spear hair wings",
    71: "cCl black snow frost hair robe white",
    72: "GeT green pond cucumber water",
    73: "NKU silver tengu fan tenguFace wings",
    74: "aoY purple horn club red",
    75: "vrg black captain cutlass coat patch",
    76: "vrh silver santa sack beard",
    77: "eTE pink petals wand hair fairy",
    78: "KNw silver maid tea apron hair",
    79: "QqP black ninja star scarf hair",
    80: "moX brown cyclops club giant",
    81: "GSe green tusk club orc giant",
    100: "vRY ginger chef loaf apron child",
    101: "Bcl brown cap toy child",
  };
  for (const i of Object.keys(outfits)) outfits[i] = outfits[i].split(" ");
  const locks = {
    brown: "dbau",
    silver: "ALUw",
    black: "kNKL",
    gold: "mYgy",
    red: "tvRh",
    ginger: "baoY",
    pink: "DQPF",
    purple: "NVZl",
    green: "GSeE",
  };
  const green = ["#24614c", "#49ae61", "#a7e778", "#edffad"];
  function trim(x, b, a, h, col) {
    R("k", x - 1, b - 1, a + 2, h + 2);
    R(col, x, b, a, h);
  }
  function plumage(b, kind) {
    const flutter = sin(t * (walk ? 12 : 6));
    for (const j of [-1, 1]) {
      if (side && j === 1) continue;
      G.save();
      G.scale(j, 1);
      G.translate(side ? 1 : 5, b);
      const top = -7 - round(4 * flutter);
      if (kind === "fairy") {
        D("B", 5, top + 1, 4, 6);
        D("C", 5, top, 3, 5);
        D("E", 5, top - 1, 2, 3);
        D("l", 4, 0, 3, 3);
        R("Z", 4, -1, 2, 2);
      } else {
        const dark = kind === "devil" || kind === "tengu";
        for (let n = 0; n < 4; n++) {
          let x = 8 - n,
            a = top + n * 3;
          L("k", 0, 0, x, a, 4);
          L(dark ? "V" : "U", 0, 0, x, a, 2);
          L(dark ? "Z" : "w", 1, -1, x, a - 1);
        }
      }
      G.restore();
    }
  }
  function hat(kind, b, h, c) {
    const [dark, mid, light] = c;
    const brim = (w, col = "m", edge = "g") => {
      trim(-w, b - 2, w * 2, 2, col);
      R(edge, -w + 1, b - 2, w * 2 - 3);
    };
    const band = (col = "r") => {
      R("k", -8, b - 3, 16, 4);
      R(col, -7, b - 2, 14, 2);
      R("w", -6, b - 2, 4);
    };
    const gem = () => {
      if (!back) {
        diamond("j", f, b - 2, 2, 2);
        diamond("g", f, b - 2, 1, 2);
        R("E", f, b - 3, 1, 2);
      }
    };
    const dome = (col = mid, shine = light) => {
      D("k", 0, b - 2, 8, 5);
      D(col, 0, b - 2, 7, 4);
      D(shine, -2, b - 4, 4, 1);
      R("w", -4, b - 5, 3);
    };
    const horn = (j, x = 6) => {
      L("k", j * x, b - 3, j * (x + 3), b - 8, 4);
      L("X", j * x, b - 3, j * (x + 3), b - 8, 2);
      L("y", j * (x + 1), b - 5, j * (x + 3), b - 8);
    };
    switch (kind) {
      case "wizard":
      case "witch":
      case "bard":
      case "ranger": {
        const col = kind === "witch" ? "K" : mid;
        P("k", [
          [-8, b],
          [-6, b - 5],
          [3, b - 10],
          [8, b - 6],
          [4, b - 6],
          [7, b],
        ]);
        P(col, [
          [-7, b],
          [-5, b - 4],
          [3, b - 9],
          [5, b - 7],
          [2, b - 7],
          [6, b],
        ]);
        L(light, -5, b - 4, 2, b - 8);
        brim(10, col, light);
        R("g", -6, b - 4, 12, 2);
        gem();
        if (kind === "bard" || kind === "ranger") {
          L("n", -6, b - 2, -9, b - 9, 3);
          L(kind === "bard" ? "h" : "y", -6, b - 2, -9, b - 9, 2);
          R("w", -9, b - 8, 1, 4);
        } else star(7, b - 6, 1, "z");
        break;
      }
      case "horn":
      case "tusk":
      case "tengu":
      case "cyclops":
        for (const j of [-1, 1]) if (kind !== "cyclops") horn(j);
        if (kind === "cyclops") horn(1, 0);
        if (kind === "tengu") trim(-3, b - 8, 6, 3, "r");
        if (kind === "horn") gem();
        break;
      case "helm":
      case "drake":
      case "samurai":
      case "fire": {
        const col = kind === "fire" ? "R" : kind === "samurai" ? "I" : mid;
        dome(col, kind === "samurai" ? "A" : light);
        brim(8, col, kind === "fire" ? "y" : light);
        for (const j of [-1, 1]) {
          trim(j * 7 - 1, b, 3, 6, col);
          R(light, j * 7 - 1, b, 1, 5);
        }
        if (h.includes("plume")) {
          L("k", 0, b - 7, -5, b - 8, 4);
          L("r", 0, b - 7, -5, b - 8, 3);
          R("h", -6, b - 9, 5);
          R("v", -8, b - 8, 2, 4);
        }
        if (kind === "samurai" || kind === "drake")
          for (const j of [-1, 1]) {
            L("j", 0, b - 1, j * 7, b - 7, 3);
            L(kind === "drake" ? "C" : "y", 0, b - 1, j * 7, b - 7, 2);
          }
        gem();
        break;
      }
      case "ninja":
      case "band":
      case "visor":
        band(kind === "ninja" ? "V" : "r");
        if (kind === "ninja") {
          trim(-3 + f, b - 3, 6, 2, "L");
          R("w", f - 2, b - 3, 3);
        }
        break;
      case "pirate":
      case "captain":
        dome(kind === "pirate" ? "r" : "K", kind === "pirate" ? "h" : "N");
        brim(8, kind === "pirate" ? "v" : "n", "Y");
        if (kind === "captain")
          for (const j of [-1, 1]) {
            L("k", j * 5, b - 2, j * 10, b - 5, 4);
            L("g", j * 4, b - 2, j * 10, b - 5);
          }
        if (!back) art([".www.", "wwwww", "wkwkw", ".w.w."], f - 2, b - 5);
        break;
      case "chef":
        trim(-6, b - 4, 12, 4, "U");
        for (const j of [-1, 1, 0]) {
          let z = b - (j ? 5 : 7);
          D("k", 5 * j, z, 4, 3);
          D("w", 5 * j, z, 3, 2);
        }
        R("w", -6, b - 5, 13, 4);
        R("L", -6, b, 12);
        R("U", 1, b - 4, 1, 3);
        break;
      case "space":
        D("k", 0, b, 10, 9);
        D("U", 0, b, 9, 8);
        if (!back) {
          D("B", f, b, 7, 6);
          D("G", f, b + 1, 6, 4);
          D("C", f - 2, b - 3, 4, 1);
          R("w", f - 4, b - 3, 3);
          R("T", f, b + 4, 3);
        }
        trim(-9, b - 1, 2, 4, "r");
        break;
      case "halo":
        D("j", 0, b - 9, 7, 2);
        D("y", 0, b - 10, 7, 2);
        D("g", 0, b - 10, 5, 1);
        R("w", -3, b - 11, 5);
        break;
      case "hood":
      case "cult":
        for (const j of [-1, 1]) {
          L("k", 0, b - 6, j * 7, b - 2, 5);
          L(mid, 0, b - 6, j * 7, b - 2, 3);
          L("k", j * 7, b - 2, j * 7, b + 5, 4);
          L(mid, j * 7, b - 2, j * 7, b + 5, 2);
          L(light, 0, b - 7, j * 7, b - 3);
        }
        if (back) {
          D(mid, 0, b, 7, 6);
          R(dark, -4, b + 4, 8);
        }
        if (kind === "cult") gem();
        break;
      case "straw":
      case "west":
      case "safari":
        dome(kind === "west" ? "m" : "X", "y");
        band(kind === "straw" ? "e" : "b");
        brim(10, kind === "west" ? "m" : "X", "y");
        if (kind === "west") gem();
        break;
      case "crown":
        art(
          [
            "k.....k.....k",
            "kgk..kyk..kgk",
            "kygkkygykkgyk",
            "kjyygyrgyyyjk",
            "kggcgggggcggk",
            ".kjyyyyyyyjk.",
            "..kkkkkkkkk..",
          ],
          -6,
          b - 7,
        );
        break;
      case "twin":
      case "bow":
      case "petals":
      case "maid":
      case "circlet":
      case "snow":
        if (kind === "maid") {
          for (let j = -3; j <= 3; j++) {
            const z = b - 6 + round(j * j * 0.5);
            D("A", 2 * j, z, 2);
            D("w", 2 * j, z, 1);
          }
        } else if (kind === "circlet") {
          band("g");
          gem();
        } else
          for (const j of [-1, 1]) {
            const x = j * 6;
            if (kind === "twin") {
              D("k", x, b - 5, 4);
              D("P", x, b - 5, 3);
              R("w", x - 2, b - 7, 3);
            }
            diamond(kind === "snow" ? "c" : "v", x, b - 2, 3, 3);
            diamond(
              kind === "snow" ? "l" : kind === "petals" ? "y" : "q",
              x,
              b - 2,
              2,
              2,
            );
            R("w", x - 1, b - 3, 2);
          }
        break;
      case "nurse":
        trim(-5, b - 6, 10, 5, "w");
        L("r", 0, b - 5, 0, b - 2, 2);
        R("r", -3, b - 4, 5, 2);
        break;
      case "clown":
        for (const j of [-1, 1]) {
          D("k", j * 7, b, 4);
          D("r", j * 7, b, 3);
          D("h", j * 7 - 1, b - 1, 1);
        }
        trim(-4, b - 8, 8, 4, "B");
        brim(6, "c");
        break;
      case "cap":
      case "cop":
      case "school":
        dome();
        brim(8, dark, "L");
        if (kind === "cop") gem();
        break;
      case "goggles":
        band("b");
        if (!back)
          for (const j of [-1, 1]) {
            trim(j * 3 - 2, b - 4, 4, 3, "C");
            R("w", j * 3 - 1, b - 4, 2);
          }
        break;
      case "pond":
        D("G", 0, b - 5, 7, 2);
        D("X", 0, b - 6, 6, 2);
        R("y", -4, b - 7, 8);
        break;
      case "santa":
        dome("r", "h");
        brim(8, "w", "U");
        D("w", -8, b - 4, 2);
        break;
      case "wolf":
        for (const j of [-1, 1]) {
          L("k", j * 5, b - 4, j * 7, b - 8, 4);
          L("A", j * 5, b - 4, j * 7, b - 8, 2);
        }
        break;
      case "wild":
      case "torn":
      case "gob":
      case "count":
        for (let j = 0; j < 3; j++) {
          L("k", j * 4 - 6, b - 3, j * 4 - 3, b - 7, 3);
          L(
            kind === "wild" ? "w" : kind === "count" ? "N" : "G",
            j * 4 - 6,
            b - 3,
            j * 4 - 3,
            b - 7,
            2,
          );
        }
        break;
    }
  }

  function accessory(type, x, b) {
    G.save();
    G.translate(x, b);
    const handle = (top = -9, end = 5) => {
      L("k", 0, top, 0, end, 3);
      L("m", 0, top, 0, end);
      R("g", 0, top + 2, 1, 3);
    };
    switch (type) {
      case "axe":
      case "hammer":
      case "rake":
      case "trident":
      case "orb":
      case "sceptre":
      case "wand":
      case "scythe":
      case "spear":
      case "club":
        handle();
        if (type === "club") {
          trim(-2, -10, 5, 8, "b");
          R("m", -1, -10, 2, 7);
          for (let i = 0; i < 3; i++) R("U", i % 2 ? 2 : -2, -9 + i * 3, 2);
        } else if (type === "hammer") {
          trim(-4, -10, 9, 5, "A");
          R("U", -4, -10, 8);
          R("L", -3, -9, 3, 3);
        } else if (type === "axe")
          art(
            [".kkk.k", "kUwkkk", "kUUUgg", "kULAAk", "kLAkkk", ".kkk.."],
            -4,
            -11,
          );
        else if (type === "spear")
          art([".k.", "kwk", "kUk", "kLk", "kgk"], -1, -13);
        else if (type === "scythe")
          art(
            [
              "....kkkkk",
              "..kkwwwwg",
              ".kwULLkkk",
              "kwLkkk...",
              "kLk......",
              "kk.......",
            ],
            -8,
            -12,
          );
        else if (type === "rake" || type === "trident") {
          for (let j = -1; j <= 1; j++) {
            trim(j * 3, -11, 1, 4, type === "rake" ? "L" : "g");
          }
          R("g", -3, -7, 7);
        } else if (type === "wand") {
          star(0, -9, 4, "g");
          diamond("y", 0, -9, 2, 2);
          R("w", -1, -10, 2, 2);
        } else {
          D("k", 0, -9, 3);
          D("g", 0, -9, 2);
          D(type === "orb" ? "V" : "R", 0, -9, 1);
          R("w", -1, -10);
        }
        break;
      case "blade":
      case "cutlass":
      case "knife":
      case "baton":
      case "cucumber":
      case "claw":
        {
          const u = type === "knife" || type === "claw" ? 5 : 9;
          const c = type === "cucumber" ? "e" : type === "baton" ? "A" : "U";
          L("k", 0, 0, -3, -u, 4);
          L(c, 0, 0, -3, -u, 2);
          L(c === "U" ? "w" : "T", -2, -3, -4, -u);
          if (c === "U") R("g", -3, -2, 6, 2);
          if (type === "cutlass") R("w", -3, -u - 2, 1, 3);
          if (type === "claw") L("U", 2, 0, 0, -5);
        }
        break;
      case "bow":
        path(
          "k",
          [
            [1, -9],
            [-3, -5],
            [-4, 0],
            [-3, 4],
            [1, 7],
          ],
          3,
        );
        path("g", [
          [1, -9],
          [-3, -5],
          [-4, 0],
          [-3, 4],
          [1, 7],
        ]);
        R("U", 1, -8, 1, 15);
        break;
      case "lute":
      case "harp":
        L("k", 1, 0, -3, -8, 3);
        L("g", 1, 0, -3, -8);
        D("k", 1, -1, 4, 5);
        D("Y", 1, -1, 3, 4);
        D("d", 1, -2, 2);
        R("y", 0, -6, 1, 8);
        R("w", 2, -5, 1, 6);
        break;
      case "pan":
      case "glass":
        L("k", 0, 0, -2, -6, 3);
        D("k", -2, -6, 4);
        D(type === "pan" ? "A" : "C", -2, -6, 3);
        R("l", -4, -8, 3);
        if (type === "pan") D("y", -2, -6, 1);
        break;
      case "flag":
        handle();
        trim(-5, -9, 5, 4, "w");
        D("r", -3, -8, 1);
        break;
      case "balloon":
        L("w", 0, 1, -2, -10);
        D("k", -2, -10, 4, 5);
        D("r", -2, -10, 3, 4);
        R("P", -4, -12, 2, 2);
        break;
      case "goblet":
      case "potion":
        trim(-1, -7, 3, 5, "l");
        D("k", 0, -3, 3);
        D(type === "potion" ? "T" : "v", 0, -3, 2);
        R("w", -1, -4);
        break;
      case "fan":
        for (let j = -2; j <= 2; j++) {
          L("j", 0, 0, j * 2, -6 + abs(j), 2);
          L(j % 2 ? "y" : "r", 0, -2, j * 2, -7 + abs(j), 2);
        }
        break;
      case "star":
      case "frost":
        star(0, -4, 4, type === "star" ? "L" : "l");
        diamond("C", 0, -4, 2, 2);
        R("w", 0, -4);
        break;
      case "kit":
      case "book":
        trim(-3, -2, 7, 6, type === "kit" ? "w" : "J");
        R("r", -2, 0, 5, 2);
        R(type === "kit" ? "r" : "g", 0, -1, 2, 4);
        break;
      case "sack":
        D("k", 0, 0, 5, 6);
        D("X", 0, 0, 4, 5);
        R("b", -2, -4, 5);
        break;
      case "bone":
        art(["w.w", "www", ".U.", ".w.", ".U.", "www", "w.w"], -1, -6);
        break;
      case "gun":
        trim(-5, -4, 6, 2, "A");
        R("m", 0, -1, 2, 2);
        break;
      case "loaf":
        art(
          [".kkkkkk.", "kYiyiyYk", "kYXYXYXk", "kmaaaamk", ".kkkkkk."],
          -3,
          -3,
        );
        break;
      case "tea":
        art([".kwwwkU", ".kUUUkU", "kgwwwgk", "kkkkkkk"], -3, -4);
        break;
      case "toy":
        diamond("r", 0, -5, 4, 4);
        L("m", 0, -4, 0, 1);
        star(0, -5, 2);
        break;
    }
    G.restore();
  }
  function costumed(i) {
    const [c, hair, kind, prop, ...extra] = outfits[i];
    const has = (k) => extra.includes(k);
    const [lo, mid, hi] = c,
      [h0, h1, h2, h3] = locks[hair];
    const small = has("child") || i === 20 || i === 25,
      wide = has("giant"),
      long = has("hair");
    const skin = has("orc")
      ? green[1]
      : has("red") || has("tenguFace")
        ? "R"
        : has("undead")
          ? "T"
          : has("fur")
            ? "A"
            : i === 72
              ? "e"
              : i === 30 || i === 71
                ? "W"
                : i === 9
                  ? "Z"
                  : "s";
    const b = y - 22 + (small ? 3 : 0) - (wide ? 2 : 0);
    const float = has("wings") || has("fairy") || has("devil") || i === 43;
    G.save();
    if (float) G.translate(0, -2 - round(sin(beat) * 1.5));
    const shift = round(1.5 * sin(beat) + v * 1.5);
    const tail = () => {
      for (let n = 0; n < 12; n++) {
        let x = round((n * (shift - (side ? 4 : 0))) / 11),
          w = side ? 4 : 6 + floor(n / 5);
        const z = b + 6 + n;
        R("k", x - w - 1, z, w * 2 + 3, 2);
        R(long ? h0 : lo, x - w, z, w * 2 + 1);
        R(long ? h2 : mid, x - w + 1, z, w - 1);
        R(long ? h1 : hi, x + 1, z, 2);
        if (!long && n === 10) R("g", x - w + 1, z, w * 2 - 1);
      }
    };
    if (!back && (long || has("mantle"))) tail();
    if (has("scarf"))
      for (let j = 0; j < 2; j++) {
        let z = b + 8 + j * 2;
        L("k", -3, z, -12, z + shift + j * 2, 3);
        L(j ? "v" : "r", -3, z, -12, z + shift + j * 2, 2);
      }
    if (float && i !== 43)
      plumage(b + 10, has("fairy") ? "fairy" : has("devil") ? "devil" : kind);
    for (let j of [-1, 1]) {
      const x = side ? round(j * v * 4) : j * (wide ? 4 : 3);
      shoe(
        x,
        -round(3 * max(0, j * (side && walk ? cos(sw) : v))),
        side,
        true,
        2,
      );
    }
    for (let n = 0; n < 15; n++) {
      const z = b + 7 + n;
      if (z > -4 + y) break;
      const w =
        (wide ? 7 : 5) + (has("robe") ? floor(n * 0.34) : 0) - (side ? 1 : 0);
      const x = has("robe") ? round((shift * n) / 15) : 0;
      R("k", x - w - 1, z, w * 2 + 3, 2);
      R(lo, x - w, z, w * 2 + 1);
      R(mid, x - w + 1, z, w * 2 - 2);
      R(hi, x - w + 2, z, 2);
      if (
        (has("white") && n < 6) ||
        (has("apron") && n > 2) ||
        (has("coat") && abs(n - 4) < 5)
      )
        R("w", x - 3, z, 7);
      if (has("robe")) R(hi, x + 1, z, 2);
      if (has("robe") && n === 10) R("g", x - w + 1, z, 2 * w - 1);
      if (n === 6 || n === 7) {
        R("d", x - w, z, w * 2 + 1);
        R("g", x + f - 1, z, 3);
      }
      if (has("plate") && n % 3 === 0 && n !== 6) R("U", x - w, z, w * 2);
    }
    if (back && (long || has("mantle"))) tail();
    if (back && (has("tank") || has("bag") || has("water"))) {
      trim(-4, b + 8, 9, 7, has("water") ? "G" : "m");
      R("g", -3, b + 10, 7);
      R("y", 0, b + 10, 2, 2);
    }
    const arm = (j) => {
      const equip = j === (back ? 1 : -1),
        a = side ? 0 : j * (wide ? 7 : 5),
        x = side ? round(v * 3) + 2 : j * (wide ? 9 : 7),
        z = b + 13 + round(j * v * 2) - round(act * (equip ? 4 : 1));
      L("k", a, b + 9, x, z, 5);
      L(mid, a, b + 9, x, z, 3);
      L(hi, a - 1, b + 8, x - 1, z - 1);
      if (has("plate")) {
        D("k", a, b + 9, 3, 2);
        D("L", a, b + 9, 2, 1);
        R("l", a - 2, b + 8, 4);
      }
      if (equip && prop !== "fist")
        accessory(prop, x + (side ? 4 : back ? 2 : -2), z);
      hand(x, z, skin === "s" ? 1 : 0, false);
    };
    if (!side) arm(back ? -1 : 1);
    if (has("scarf")) {
      R("v", -5, b + 7, 11, 2);
      R("r", -5, b + 7, 10);
    } else if (!back) {
      diamond("g", f, b + 8, 2, 2);
      R(hi, f, b + 8);
    }
    const w = wide ? 9 : 7;
    D("k", 0, b, w + 1, 7);
    D(h0, 0, b, w, 6);
    D(h1, -1, b - 1, w - 1, 5);
    D(h2, -1, b - 3, w - 2, 3);
    if (!back) {
      D(has("skull") || i === 17 ? "n" : "f", f, b + 2, w - 1, 5);
      D(has("skull") ? "K" : i === 17 ? "U" : skin, f, b + 2, w - 1, 4);
      if (kind !== "skull" && !has("skull")) {
        for (let j = -2; j < 3; j++) {
          const a = j * 3 + (side ? -2 : 0);
          L(h0, a, b - 3, a - 1, b + (j % 2 ? 0 : 1), 3);
          L(h2, a, b - 4, a - 1, b + (j % 2 ? -1 : 0), 2);
          R(h3, a - 1, b - 3, 2);
        }
        if (side) {
          D(h1, -4, b, 4, 5);
          D(h2, -5, b - 2, 2, 2);
        }
      }
      if (has("ears"))
        for (const j of side ? [-1] : [-1, 1]) {
          L("k", j * 6, b + 2, j * 10, b, 3);
          L(skin, j * 6, b + 2, j * 10, b, 2);
        }
      if (kind === "cyclops") {
        D("w", 0, b + 2, 4, 3);
        D("d", f, b + 2, 2);
        R("r", f, b + 3, 2);
        R("w", f, b + 1);
        if (shut) R(skin, -4, b, 9, 4);
      } else
        for (const x of side ? [4] : [-4, 2]) {
          if (has("glasses")) {
            D("k", x, b + 2, 3);
            D("l", x, b + 2, 2);
          }
          if (shut) R("k", x, b + 3, 3);
          else if (has("patch") && x < 0) {
            D("k", x, b + 2, 2);
            L("k", x, b + 2, x + 4, b - 2);
          } else {
            R("k", x, b + 1, 2, 4);
            R(
              has("skull") || has("orc") || i === 9 || i === 30 ? "r" : "c",
              x,
              b + 3,
              2,
              2,
            );
            R("w", x, b + 1);
            R("k", x + 1, b + 4);
            if (long || small) R("H", x + (x < 0 ? -1 : 1), b + 5, 2);
          }
          if (has("orc") || i === 9 || has("fur"))
            L("k", x + (x < 0 ? -1 : 2), b, x + 1, b + 1);
        }
      R("d", f - 1, b + 5, 2);
      if (i === 100 || i === 101) R("P", f - 1, b + 6, 2);
      if (i === 17) {
        for (let q of side ? [4] : [-3, 3]) {
          D("k", q, b + 2, 2);
          R("V", q, b + 2);
        }
        R("k", f - 3, b + 5, 7, 2);
      }
      if (i === 17 || has("skull"))
        for (let j = -2; j <= 2; j += 2) R("w", f + j, b + 5, 1, 2);

      if (has("beard")) {
        D(h1, f, b + 7, 5, 3);
        D(h2, f - 1, b + 7, 4, 2);
        R(h3, f - 3, b + 5, 6, 2);
        R("f", f - 1, b + 5, 3);
        R(h3, f - 2, b + 9, 3);
      }
      if (has("mask")) {
        R("K", -5 + f, b + 5, 11, 2);
        R("A", -4 + f, b + 5, 4);
      }
      if (has("orc") || has("red") || i === 30 || i === 42) {
        R("d", f - 3, b + 5, 7, 2);
        R("w", f - 3, b + 4, 1, 3);
        R("w", f + 2, b + 4, 1, 3);
      }
      if (has("tenguFace")) {
        L("v", f, b + 4, f + 5, b + 5, 3);
        R("h", f, b + 3, 6);
      }
      if (i === 40) D("r", f, b + 4, 1);
      if (i === 72) R("Y", f - 2, b + 5, 6, 2);
    } else {
      R(h3, -4, b - 4, 6);
      R(h1, -4, b + 2, 8, 2);
    }
    hat(
      kind,
      b -
        ([
          "space",
          "wolf",
          "crown",
          "clown",
          "ninja",
          "bow",
          "twin",
          "snow",
          "circlet",
          "band",
          "petals",
          "visor",
          "horn",
        ].includes(kind)
          ? 0
          : 1),
      extra,
      c,
    );
    if (
      (kind === "wizard" ||
        kind === "witch" ||
        kind === "helm" ||
        kind === "fire" ||
        kind === "samurai" ||
        kind === "drake") &&
      !back
    ) {
      R("g", f - 1, b - 2, 3);
      R(kind === "wizard" ? "E" : "r", f, b - 3, 1, 2);
    }
    if (has("devil")) for (let j of [-1, 1]) hornTip(j, b);
    arm(back ? 1 : -1);
    G.restore();
  }
  function hornTip(j, b) {
    L("r", j * 7, b - 2, j * 9, b - 6, 2);
  }

  // Creature families share joint motion. Silhouettes, ear shapes, tails and markings vary by species.
  const ball = (x, z, a, b, c, d, light) => {
    D("k", x, z, a, b);
    D(c, x, z, a - 1, b - 1);
    D(d, x - 1, z - 1, max(0, a - 2), max(0, b - 2));
    if (light)
      R(light, x - floor(a * 0.55), z - b + 2, max(1, floor(a * 0.72)));
  };
  function peepers(x, z, w = 3, col = "B") {
    if (back) return;
    for (const j of side ? [1] : [-1, 1]) {
      const u = x + j * w;
      if (shut) {
        R("k", u - 1, z, 3);
        continue;
      }
      R("k", u - 1, z - 2, 3, 4);
      R(col, u, z, 2);
      R("w", u - 1, z - 2);
    }
  }
  const coat = {
    15: "mYyi",
    19: "ALww",
    27: "kIBw",
    28: green,
    47: "LUwZ",
    48: "KALU",
    58: "oYyi",
    59: "LUwP",
    82: "LlwC",
    83: "dbmX",
    84: "QHPF",
    85: "LUwi",
    86: "bmoX",
    96: green,
    97: "aoYi",
    98: "ambX",
    99: "mXYi",
  };
  function animal(i) {
    const [dark, mid, lit, tint] = coat[i];
    const pony = i === 47 || i === 82,
      quad = pony || [15, 48, 84, 85, 97, 98].includes(i),
      bird = [27, 58, 86].includes(i);
    const small = [58, 99].includes(i);
    const hop = i === 28 || i === 59,
      flap = i === 86 || i === 82;
    const jump =
      hop && walk
        ? round(5 * max(0, sin(sw)))
        : flap
          ? 3 + round(sin(beat) * 1.8)
          : 0;
    const z = y - jump - (small ? 6 : pony ? 11 : 8),
      a = quad && side ? 9 : small ? 6 : i === 83 ? 8 : 7;
    const wag = round(3 * sin(beat * 1.7));
    const x = side ? (quad ? 6 : 2) : 0,
      b = z - (pony ? 9 : quad && side ? 4 : small ? 4 : 7);
    const tail = () => {
      let start = side ? -6 : 0,
        tip = side ? -13 : -8;
      if (i === 84) {
        D("Q", start - 2, z, 2);
        R("P", start - 3, z, 3);
        R("Q", start - 4, z + 1, 1, 3);
      } else if (i === 59 || i === 85) ball(start - 1, z, 3, 3, "U", "w");
      else if (i === 15 || i === 98) {
        path(
          "k",
          [
            [start, z],
            [tip, z - 2],
            [tip + 1 + wag, z - 7],
          ],
          4,
        );
        path(
          mid,
          [
            [start, z],
            [tip, z - 2],
            [tip + 1 + wag, z - 7],
          ],
          2,
        );
        R("i", tip + wag, z - 8, 2, 2);
      } else if (quad || i === 96) {
        let end = z + wag - (pony ? -3 : 3),
          m = pony ? tint : mid;
        L("k", start, z, tip, end, 7);
        L(m, start, z, tip, end, 5);
        L(pony ? "l" : lit, start, z - 1, tip, end - 1, 2);
        L("k", tip, end, tip - 3, end - 2, 4);
        L("i", tip, end, tip - 3, end - 2, 2);
      }
    };
    if (side) tail();
    if (!side && !back && (i === 97 || i === 48 || i === 15 || i === 98))
      tail();
    if (flap) plumage(z - 2, i === 86 ? "owl" : "pony");
    for (const j of [-1, 1])
      for (const h of side && quad ? [-1, 1] : [1]) {
        const u =
          (quad && side ? j * 5 : j * 4) + round(side ? v * h * j * 2 : 0);
        const r = -jump - round(max(0, v * j * h) * 3);
        if (!small) {
          L("k", u, r - 2, u, z + 1, 5);
          L(h < 0 ? dark : mid, u, r - 2, u, z + 1, 3);
        }
        trim(u - 2, r - 3, 4, 2, bird ? "Y" : pony ? "A" : lit);
      }
    ball(0, z, a, small ? 5 : quad ? 6 : 8, dark, mid, lit);
    if (!back && !quad) D(i === 28 ? "y" : "i", f, z + 2, 4, 4);
    if (i === 85)
      for (let j = 0; j < 7; j++)
        D(j % 2 ? "U" : "w", round(a * 0.8 * cos(j)), z + round(4 * sin(j)), 3);
    if (i === 96)
      for (let j = 0; j < 4; j++) diamond("r", -7, z + 1 - j * 4, 3, 3);
    if (!quad && i !== 86)
      for (const s of side ? [-1] : [-1, 1]) {
        const ax = side ? -2 : s * 6;
        L("k", ax, z - 1, ax + s * 2, z + 2 + round(v * 2 * s), 4);
        L(mid, ax, z - 1, ax + s * 2, z + 2 + round(v * 2 * s), 2);
      }
    const ear = i === 19 || i === 85 ? "K" : dark;
    for (const j of [-1, 1]) {
      let e = x + j * 5 - (side ? 3 : 0);
      if (i === 59) {
        let tip = e + j * 2 + round(sin(beat + j) * 1.5);
        L("k", e, b - 3, tip, b - 12, 5);
        L("w", e, b - 3, tip, b - 12, 3);
        L("P", e, b - 4, tip, b - 10);
      } else if ([19, 83, 85, 99].includes(i))
        ball(e, b - 5, 4, 4, ear, i === 19 ? "K" : i === 85 ? "m" : "P");
      else if (!bird && i !== 28 && i !== 96) {
        P("k", [
          [e - 4, b - 2],
          [e + j * 2, b - 10],
          [e + 4, b - 1],
        ]);
        P(i === 97 ? "K" : "P", [
          [e - 2, b - 3],
          [e + j * 2, b - 8],
          [e + 2, b - 2],
        ]);
      }
    }
    ball(x, b, small ? 7 : 8, 7, dark, lit, lit === "w" ? "l" : "i");
    if (i === 28)
      for (let j of [-1, 1]) {
        ball(x + 4 * j, b - 4, 4, 4, mid, "w");
        if (!back) D("k", x + 4 * j + f, b - 4, 1);
      }
    if (i === 98)
      for (let j of [-1, 1]) {
        let q = x + j * 7;
        L("k", q, b - 3, q + j, b + 1 + round(v * j), 5);
        L("b", q, b - 3, q + j, b + 1 + round(v * j), 3);
      }
    if (i === 58) art([".Y.", "YgY", "ggg"], x - 1, b - 8);
    if (pony) {
      for (let j = 0; j < 3; j++) D(tint, x - 5 + j * 2, b - 4, 3);
      if (i === 47) {
        L("k", x + f, b - 4, x + f + 2, b - 12, 3);
        L("g", x + f, b - 4, x + f + 2, b - 12, 2);
        R("w", x + f + 1, b - 10, 1, 4);
      }
    }
    if (back) {
      tail();
      return;
    }
    let q = x + f;
    if (i === 28) {
      R("k", q - 3, b + 2, 7);
      R("q", q - 1, b + 3, 3);
      return;
    }
    if (i === 85) D("b", q, b + 1, 5, 5);
    if (i === 48 || i === 97 || i === 15 || i === 96 || i === 98) {
      for (const j of [-1, 1]) {
        const u = q + 4 * j;
        L(i === 15 ? "m" : dark, u, b - 4, u + j * 2, b - 2, 2);
      }
      if (i === 15) R("m", q - 1, b - 5, 2, 3);
      if (i === 96) {
        D(green[2], q + f, b + 2, 5, 3);
        R("k", q + f - 3, b + 3, 7);
        R("w", q + f - 2, b + 4);
        R("w", q + f + 2, b + 4);
      }
    }
    for (const j of side ? [1] : [-1, 1]) {
      if (i === 19) D("K", q + 3 * j, b, 3);
      if (bird || i === 48 || i === 97) D("i", q + 3 * j, b + 1, 3, 4);
      if (i === 86) {
        D("y", q + j * 4, b, 3);
        L("d", q + j, b - 2, q + 6 * j, b - 4, 2);
      }
      if (i === 15 || i === 99) {
        R("P", q + 4 * j - 1, b + 2, 3);
        R("b", q + 6 * j, b + 3, 2);
      }
    }
    if (i !== 96 && !bird) {
      D(i === 84 ? "Q" : "i", q + f, b + 3, 4, 2);
      if (i === 84) {
        R("P", q + f - 3, b + 2, 7, 3);
        R("d", q + f - 2, b + 3);
        R("d", q + f + 2, b + 3);
      } else {
        R("k", q + f - 1, b + 2, 3, 2);
        if (i === 98) R("q", q + f, b + 4, 2, 2);
      }
    } else if (bird) diamond("Y", q + f, b + 3, 3, 2);
    peepers(q, b, i === 86 ? 4 : 3, i === 48 ? "g" : "c");
    if (i === 15) (R("r", x - 4, b + 6, 9, 2), R("y", x, b + 7, 2, 2));
  }
  function giant(i) {
    const robot = i === 12,
      statue = i === 90,
      mummy = i === 55,
      b = round(y * 1.5) + round(sin(beat));
    const [a, c, h] = robot ? "ALU" : statue ? "NAL" : mummy ? "LYi" : "dbm";
    if (statue) {
      for (const j of [-1, 1]) {
        P("k", [
          [j * 4, b - 12],
          [j * 11, b - 24],
          [j * 17, b - 26],
          [j * 15, b - 11],
        ]);
        P("A", [
          [j * 6, b - 13],
          [j * 12, b - 23],
          [j * 16, b - 25],
          [j * 14, b - 13],
        ]);
        L("N", j * 10, b - 17, j * 15, b - 23, 2);
      }
    }
    for (const j of [-1, 1]) {
      const x = side ? round(j * v * 4) : j * 5,
        z = -round(max(0, v * j) * 3);
      trim(x - 3, z - 8, 6, 7, a);
      trim(x - 3, z - 4, 7, 3, c);
      R(h, x - 2, z - 4, 4);
    }
    trim(-7, b - 18, 15, 12, a);
    trim(-6, b - 17, 13, 8, c);
    R(h, -5, b - 17, 10, 2);
    diamond("k", f, b - 13, 4, 4);
    diamond(robot ? "c" : "G", f, b - 13, 3, 3);
    diamond(sin(beat) > 0.2 ? "E" : "C", f, b - 13, 2, 2);
    if (mummy)
      for (let n = 0; n < 5; n++)
        L("U", -6, b - 18 + n * 2, 6, b - 16 + n * 2, 2);
    if (robot) {
      L("k", 0, b - 26, 0, b - 32, 2);
      D("r", 0, b - 32, 2);
      R("y", 0, b - 33);
    }
    if (statue)
      for (const j of [-1, 1]) L("K", j * 6, b - 25, j * 8, b - 31, 3);
    trim(-7, b - 28, 15, 10, a);
    R(c, -7, b - 28, 14, 9);
    R(h, -6, b - 28, 11, 2);
    if (i === 29) {
      R("m", 0, b - 26, 6);
      L("d", -4, b - 28, -2, b - 25);
      R("d", 2, b - 28, 1, 3);
      R("a", -4, b - 20, 7);
    }
    if (!back) {
      trim(f - 5, b - 24, 10, 3, "k");
      for (const j of side ? [1] : [-1, 1])
        R(
          robot ? "E" : mummy ? "g" : "h",
          f + 3 * j - 2,
          b - 24,
          3,
          shut ? 1 : 2,
        );
    }
    if (mummy) {
      L("i", -7, b - 27, 7, b - 25, 2);
      L("w", -6, b - 20, 6, b - 22, 2);
      L("i", -6, b - 25, -10, b - 14 + v * 2, 2);
    }
    for (const j of side ? [-1] : [-1, 1]) {
      const x = (side ? -3 : j * 10) + round(side ? v * 4 : 0),
        z = b - 10 + round(j * v * 3);
      trim(x - 3, b - 18, 7, 7, a);
      R(h, x - 3, b - 18, 6, 2);
      trim(x - 3, z - 3, 7, 7, c);
      R(h, x - 2, z - 3, 5, 2);
      R(a, x - 2, z + 1, 1, 3);
      R(a, x + 1, z + 1, 1, 3);
    }
  }
  function swarm(i) {
    const bat = i === 26,
      bee = i === 52,
      fly = bat || bee || i === 95,
      crab = i === 88,
      bug = i === 93;
    const b = y - (fly ? 16 : 8) + round(sin(beat) * (fly ? 2 : 1)),
      w = round(sin(t * 15) * 4);
    for (const j of [-1, 1]) {
      if (bat) {
        const pts = [
          [j * 3, b],
          [j * 8, b - 6 + w],
          [j * 16, b - 7 + w],
          [j * 13, b + w + 2],
          [j * 9, b - 1 + w],
          [j * 6, b + 3],
        ];
        P("k", pts);
        P(
          "V",
          pts.map(([x, z]) => [x * 0.88, z + 1]),
        );
        L("n", j * 8, b - 5 + w, j * 12, b + w + 1, 2);
      } else if (bee) {
        ball(j * 5, b - 5 + w, 5, 5, "C", "l", "w");
      } else if (!fly)
        for (let n = 0; n < 3; n++) {
          let x = j * (10 + n),
            z = b - 4 + n * 4 + round(sin(beat * 2 + n + j) * 1.6);
          path(
            "k",
            [
              [j * 3, b + n],
              [x, z],
              [x + j * 2, z + 4],
            ],
            3,
          );
          path(crab ? "R" : "A", [
            [j * 3, b + n],
            [x, z],
            [x + j * 2, z + 4],
          ]);
        }
      if (crab) {
        const z = b - 7 + round(j * sin(beat) * 2);
        ball(j * 10, z, 4, 4, "R", "h");
        R("k", j * 10 - 1, z - 4, 2, 3);
      }
      if (bat || bee) {
        L("k", j * 3, b - 4, j * 5, b - 9, bat ? 4 : 2);
        R(bee ? "Y" : "Z", j * 5 - 1, b - 9, 2, 2);
      }
    }
    const c = bee ? "Y" : crab || bug ? "R" : i === 95 ? "U" : "N",
      h = bee ? "y" : crab || bug ? "h" : i === 95 ? "w" : "A";
    ball(0, b, 8, crab ? 6 : 8, c, h, "w");
    if (bee) for (let n of [-3, 2]) R("k", n, b - 6, 2, 11);
    if (bug) {
      R("k", 0, b - 7, 1, 13);
      for (const j of [-1, 1]) for (let a of [-3, 2]) D("k", j * 4, b + a, 1);
    }
    if (i === 92) {
      L("k", f, b - 5, f, b - 14, 4);
      for (let j of [-1, 1]) L("k", f, b - 13, f + j * 3, b - 16, 3);
      R("L", f - 1, b - 14, 1, 6);
    }
    if (back) return;
    if (i === 95) {
      const x = round(2 * sin(beat)) + f;
      D("r", x, b, 5, shut ? 1 : 5);
      D("k", x, b, 3, shut ? 1 : 4);
      R("w", x - 2, b - 2, 2, 2);
      return;
    }
    if (!crab) D(bee ? "Y" : "K", f, b + (bug || i === 92 ? 4 : 2), 6, 4);
    peepers(f, b + (bug || i === 92 ? 4 : 2), 3, bat ? "R" : "C");
    if (bat || i === 50) {
      R("w", f - 2, b + 4, 1, 2);
      R("w", f + 2, b + 4, 1, 2);
    }
  }
  function strange(i) {
    let b = y - 10 + round(sin(beat));
    if (i === 49) {
      trim(-9, b + 1, 19, 8, "b");
      R("m", -8, b + 2, 16, 4);
      const open = round(2 + max(0, sin(beat)) * 5);
      trim(-9, b - open, 19, open + 3, "k");
      if (!back) {
        for (let j = -7; j < 9; j += 4) {
          diamond("w", j, b + 1, 1, 2);
          diamond("w", j, b - open + 1, 1, 2);
        }
        if (open > 4) R("r", -2, b, 5, 6);
        peepers(f, b - open + 2, 3, "r");
      }
      trim(-9, b - open - 5, 19, 5, "b");
      R("Y", -9, b - open - 2, 19, 2);
      for (const j of [-1, 1]) R("g", j * 7, b - open - 5, 2, 5);
      trim(-2, b - open - 2, 5, 4, "g");
      R("d", 0, b - open - 1, 1, 2);
      return;
    }
    if (i === 87) {
      b -= 4;
      const x = side ? 4 : 0,
        fin = side ? -9 : round(sin(beat) * 3);
      diamond("B", fin, b + round(sin(beat) * 3), 5, 7);
      diamond("C", fin, b + round(sin(beat) * 3), 4, 5);
      ball(0, b, 10, 7, "c", "C", "l");
      D("l", 1, b + 3, 6, 2);
      L("B", -2, b - 6, 3, b - 9, 3);
      if (!back) {
        peepers(x, b);
        R("P", x + f - 1, b + 2, 3);
      } else {
        diamond("B", fin, b + 1, 6, 4);
        diamond("C", fin, b + 1, 5, 3);
        R("l", fin - 2, b, 5);
      }
      return;
    }
    if (i === 89) {
      for (let j of [-1, 1])
        ball(j * 6, b + 6 - round(j * v * 2), 3, 3, "G", "e");
      ball(0, b, 10, 8, "G", green[1], green[2]);
      diamond("G", 0, b - 3, 4, 4);
      R("y", -9, b + 3, 18, 2);
      if (!back) {
        ball(f * 3, b + 2, 6, 5, "e", green[2]);
        peepers(f * 3, b + 3);
      }
      return;
    }
    if ([14, 53, 94].includes(i)) {
      const c = i === 53 ? "r" : i === 14 ? "U" : "C",
        h = i === 53 ? "h" : i === 14 ? "w" : "l";
      b -= i === 53 ? 2 : 7;
      for (let j = -2; j <= 2; j++) {
        const x = j * 3 + round(2 * sin(t * 5 + j)),
          z = b + 9 + round(2 * cos(t * 5 + j));
        L("k", j * 3, b + 1, x, z, 5);
        L(c, j * 3, b + 1, x, z, 3);
        R(h, x - 1, z - 1, 2);
      }
      ball(0, b, 9, 8, c, h, "w");
      if (i === 94) {
        R("V", -9, b + 4, 18, 2);
        R("Z", -8, b + 4, 15);
      }
      if (!back) {
        peepers(f, b + 1);
        if (i === 53) ball(f, b + 4, 3, 2, "v", "P");
        else R("q", f - 1, b + 3, 2);
      }
      return;
    }
    if (i === 54) {
      for (let j of [-1, 0, 1]) {
        let x = j * 5 + round(sin(beat * 2 + j) * 2),
          z = b - 12 + abs(j) * 5 + round(3 * sin(beat * 3 + j));
        P("v", [
          [j * 5 - 5, b + 1],
          [x, z - 3],
          [j * 5 + 5, b + 2],
        ]);
        P("h", [
          [j * 5 - 4, b + 2],
          [x, z],
          [j * 5 + 4, b + 2],
        ]);
      }
      ball(0, b + 1, 9, 9, "R", "O");
      D("y", 0, b + 4, 6, 5);
      peepers(f, b + 3);
      return;
    }
    for (const j of [-1, 1])
      ball(j * 4, b + 6 - round(j * v * 2), 3, 3, "b", "m");
    if (i === 57) {
      ball(0, b + 1, 8, 8, "L", "w");
      R("r", -7, b - 5, 14, 3);
      R("v", 3, b - 4, 3, 6);
      ball(0, b - 10, 7, 6, "U", "w");
      trim(-5, b - 19, 10, 4, "B");
      trim(-7, b - 16, 14, 1, "c");
      peepers(f, b - 9);
      if (!back) R("Y", f, b - 8, 5);
      return;
    }
    if (i === 56) {
      for (const j of [-1, 1]) {
        const z = b - 5 + round(sin(beat + j) * 3);
        L("k", j * 8, b, j * 8, z, 6);
        L(green[1], j * 8, b, j * 8, z, 4);
        R("G", j * 8 - 2, b, 5, 2);
      }
      ball(0, b - 2, 6, 10, "G", green[1], green[2]);
      D("q", 2, b - 12, 3);
      D("g", 2, b - 12, 1);
      peepers(f, b - 2);
      return;
    }
    if (i === 18) {
      ball(0, b, 7, 7, "X", "i");
      ball(0, b - 8, 11, 7, "v", "r");
      R("i", -9, b - 5, 18, 2);
      for (let j of [-1, 0, 1]) D("w", j * 7, b - 10 + abs(j) * 2, 2);
      peepers(f, b + 1);
      return;
    }
    if (i === 91) {
      ball(0, b, 7, 8, "m", "X", "y");
      for (let j of [-1, 0, 1]) {
        let x = j * 7 + round(2 * sin(beat + j));
        L("G", 0, b - 6, x, b - 15 + 3 * abs(j), 6);
        L(green[2], 0, b - 6, x, b - 15 + 3 * abs(j), 3);
      }
      peepers(f, b);
      if (!back) D("d", f, b + 3, 2);
      return;
    }
  }
  function creature(i) {
    if (coat[i]) animal(i);
    else if ([12, 29, 55, 90].includes(i)) giant(i);
    else if ([26, 50, 52, 88, 92, 93, 95].includes(i)) swarm(i);
    else strange(i);
  }

  // Spell layers use the separate H palette, leaving the costume and base bounds intact.
  const enchanted = new Set([
    1, 2, 9, 11, 22, 23, 30, 33, 41, 43, 45, 46, 47, 62, 71, 77, 82, 94,
  ]);
  let still = false,
    blessing = -Infinity;
  function grimoire(a, z, s) {
    art(
      [
        ".kkk...kkk.",
        "kwwwkkkwwwk",
        "kyyywwwyyyk",
        "kwyywwyyywk",
        "kwwwywwwwwk",
        "kVVVVcVVVVk",
        ".kkkgEgkkk.",
      ],
      a - 5,
      z - 5,
    );
    P("l", [
      [a, z - 1],
      [a, z - 6],
      [a + 4 * cos(s * 5), z - 4 - round(4 * abs(sin(s * 5)))],
      [a + 4 * cos(s * 5), z - 1],
    ]);
    R("g", a, z - 1, 1, 3);
    star(a, z - 8, 2, "E");
  }
  function aura(i, s, power) {
    if (power <= 0.02) return;
    G.save();
    G.globalAlpha = power;
    const r = 10 + 4 * power;
    arcGlow(0, -3, s, r);
    for (const j of [-1, 1]) {
      let x = j * round(11 + 2 * sin(s * 4 + j)),
        z = -15 + round(4 * sin(s * 3 + j));
      if (j === 1 && (i === 2 || i === 23 || i === 22 || i === 62))
        grimoire(side ? -10 : 11, z + 2, s);
      else jewel(x, z, 2);
    }
    glitter(0, -13, s * 0.9, 10, 16, "E");
    star(0, -32 - round(2 * sin(s * 4)), round(2 * power), "Z");
    G.restore();
  }
  function spell(g, x, b, s, i, u = 1) {
    G = g;
    g.save();
    g.translate(round(x), round(b));
    g.scale(u, u);
    aura(i, s, 0.95);
    g.restore();
  }
  const chosen = [0, 1, 23, 13, 51, 16];
  function paint(g, i, sec, d, moving, special = 0, quiet = false) {
    G = g;
    g.save();
    side = d === "l" || d === "r";
    back = d === "u";
    walk = moving;
    cast = special > 0;
    still = quiet;
    if (d === "l") g.scale(-1, 1);
    id = chosen.indexOf(i);
    t = sec;
    p.k = "#171934";
    sw = t * tau * ([1.64, 1.39, 1.28, 1, 1, 1.2][id] || 1.5 + (i % 4) * 0.08);
    beat = t * 3.35 + (id >= 0 ? id : i);
    v = walk ? sin(sw) : 0;
    ph = special;
    act = pulse(ph, 0.04, 0.8);
    hit = id === 0 ? max(0, 1 - abs(ph - 0.34) * 6) : 0;
    y = (walk ? -round(abs(v) * 1.48) : sin(beat) > 0.52 ? -1 : 0) + round(hit);
    f = side ? 2 : 0;
    shut = (t + 0.47 + (id >= 0 ? id : i) * 0.68) % 3.35 < 0.14;
    if (id < 0) {
      if (outfits[i]) costumed(i);
      else creature(i);
    } else if (id < 3) person();
    else if (id === 3) slime();
    else if (id === 4) snake();
    else dragon();
    if (!quiet && enchanted.has(i)) aura(i, sec, act);
    g.restore();
  }
  // Cache native-resolution poses. World placement and camera movement are still done every frame.
  const frames = new Map();
  function draw(
    g,
    i,
    x,
    b,
    ms,
    {
      d = "d",
      moving = false,
      seed = 0,
      shiny = false,
      boss = false,
      world = false,
      title = false,
      heal = false,
      quiet = S?.quiet,
    } = {},
  ) {
    if (!Number.isInteger(i) || i < 0 || i > 101) return;
    if (!title && !world && (x < -23 || x > 215 || b < -5 || b > 251)) return;
    const age = ms * 0.001 + seed;
    const tick = floor(age * (moving ? 24 : 16));
    const sec = tick / (moving ? 24 : 16);
    const phase = sec % (8.4 + (i % 4) * 0.8);
    const special =
      !quiet &&
      !moving &&
      (enchanted.has(i) || i === 16 || i === 0) &&
      phase < 2.4
        ? phase / 2.4
        : 0;
    const key = [i, d, +moving, +!!quiet, seed].join("/");
    let frame = frames.get(key);
    if (!frame) {
      if (frames.size >= 72) frames.delete(frames.keys().next().value);
      const tile = document.createElement("canvas");
      tile.width = 88;
      tile.height = 64;
      const ctx = tile.getContext("2d");
      ctx.translate(44, 52);
      ctx.imageSmoothingEnabled = false;
      frame = { tile, ctx };
      frames.set(key, frame);
    }
    if (frame.tick !== tick) {
      frame.ctx.clearRect(-44, -52, 88, 64);
      paint(frame.ctx, i, sec, d, moving, special, quiet);
      frame.tick = tick;
    }
    g.save();
    g.translate(round(x), round(b));
    if (!title) g.scale(0.5, 0.5);
    g.imageSmoothingEnabled = false;
    G = g;
    D("#1018295c", 0, -1, i === 16 ? 18 : i === 13 ? 9 : 8, 2);
    if (boss) {
      D("#80163870", 0, -1, i === 16 ? 17 : 11, 3);
      if (!quiet) arcGlow(0, -2, sec, 13);
    }
    g.drawImage(frame.tile, -44, -52);
    if (shiny) {
      diamond("g", 8, -23, 2, 3);
      R("w", 8, -24, 1, 2);
      if (!quiet) glitter(0, -10, sec, 7, 15, "z");
    }
    const dt = (ms - blessing) / 1650;
    if (heal && !quiet && dt >= 0 && dt < 1) {
      aura(i, sec, sin(PI * dt));
      arcGlow(0, -28 * dt, sec, 14);
    }
    g.restore();
  }
  function resident(g, e, cx, cy, ms) {
    const hero = player(),
      dx = hero.x - e.x,
      dy = hero.y - e.y;
    const boss = e.t === "boss";
    const near = abs(dx) + abs(dy) === 1;
    const d =
      near && !boss ? (dx > 0 ? "r" : dx < 0 ? "l" : dy < 0 ? "u" : "d") : "d";
    // Quest data can name the target species instead of the speaker.
    const i =
      e.t === "quiz" && e.n === "学生"
        ? 68
        : e.t === "qst" && e.n === "村の少年"
          ? 101
          : e.c;
    draw(g, i, e.x * 16 + 8 - cx, e.y * 16 + 16 - cy, ms, {
      d,
      boss,
      seed: ((e.x * 13 + e.y * 7) % 43) * 0.17,
    });
  }
  // Trails store one point per step. Followers interpolate along the same tile edges
  // as the leader regardless of display refresh rate, including after a turn.
  function party(g, list, cx, cy, ms) {
    const hero = player(),
      moving = hero.mv > 0,
      origin = hero.from;
    if (!TRAIL.length && moving && origin) TRAIL.push({ ...origin, d: hero.d });
    if (!TRAIL.length || TRAIL[0].x !== hero.x || TRAIL[0].y !== hero.y) {
      if (
        TRAIL.length &&
        abs(TRAIL[0].x - hero.x) + abs(TRAIL[0].y - hero.y) > 1
      )
        TRAIL.length = 0;
      TRAIL.unshift({ x: hero.x, y: hero.y, d: hero.d });
      if (TRAIL.length > 10) TRAIL.length = 10;
    }
    const placed = [];
    for (
      let index = 0;
      index < S.party.length && index < TRAIL.length;
      index++
    ) {
      const c = S.party[index],
        a = TRAIL[index],
        prev = TRAIL[index + 1] || a;
      const x = index ? a.x + (prev.x - a.x) * hero.mv : hero.fx;
      const z = index ? a.y + (prev.y - a.y) * hero.mv : hero.fy;
      if (placed.some((p) => abs(p.x - x) < 0.63 && abs(p.z - z) < 0.63))
        continue;
      placed.push({ x, z });
      const d = index ? a.d : hero.d;
      list.push({
        y: z * 16 - index * 0.001,
        f: () =>
          draw(g, SP(c), x * 16 + 8 - cx, z * 16 + 16 - cy, ms, {
            d,
            moving: moving && (!index || prev !== a),
            shiny: S.inst?.[c]?.sh,
            heal: true,
            seed: index * 1.65 + 2.45,
          }),
      });
    }
  }
  return {
    draw,
    paint,
    party,
    resident,
    spell,
    bless() {
      blessing = performance.now();
    },
  };
})(() => P);
