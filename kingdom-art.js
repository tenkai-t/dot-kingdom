// Star lanterns • 32 dots per map square, 2 dots per world unit.
// Only the current map is rasterized. Its collision grid and actors stay in the game.
const KingdomArt = (() => {
  "use strict";
  const { abs, sin, cos, round: r, floor: f, ceil, min, max, PI, sqrt } = Math,
    T = 32;
  const pic = new Image();
  pic.src = "kingdom-atlas.webp?v=340";
  let live = null,
    lastStep = "",
    prints = [];
  const atlas = () => pic.complete && pic.naturalWidth > 0;
  const canvas = (w, h) => {
    let c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  };
  function pen(c) {
    let p = c.getContext("2d");
    p.imageSmoothingEnabled = false;
    return p;
  }
  function R(g, c, x, y, w = 1, h = 1) {
    g.fillStyle = c;
    g.fillRect(r(x), r(y), r(w), r(h));
  }
  function oval(g, c, x, y, a, b) {
    for (let j = -b; j <= b; j++) {
      let w = r(a * sqrt(1 - (j * j) / b / b));
      R(g, c, x - w, y + j, 2 * w + 1);
    }
  }
  function seed(n) {
    return () => {
      n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
      return n / 4294967296;
    };
  }
  function poly(g, c, points) {
    // Step polygon edges on the sprite grid.
    let top = min(...points.map((p) => p[1])),
      bot = max(...points.map((p) => p[1]));
    for (let y = top; y < bot; y++) {
      let a = Infinity,
        b = -Infinity;
      for (let j = 0; j < points.length; j++) {
        let [x1, y1] = points[j],
          [x2, y2] = points[(j + 1) % points.length];
        if (y1 > y === y2 > y) continue;
        let x = r(x1 + ((x2 - x1) * (y - y1)) / (y2 - y1));
        a = min(a, x);
        b = max(b, x);
      }
      if (a <= b) R(g, c, a, y, b - a + 1);
    }
  }
  function beam(g, x, y, a, c, b) {
    for (let k = 0; k < 3; k++) R(g, [a, c, b][k], x + k, y, 1, 32);
  }
  function stamp(g, n, x, y, w, h = w) {
    if (!atlas()) return;
    let u = pic.naturalWidth / 5;
    g.drawImage(
      pic,
      (n % 5) * u,
      f(n / 5) * u,
      u,
      u,
      r(x - w * 0.5),
      r(y - h),
      r(w),
      r(h),
    );
  }
  function sparkle(g, x, y, c, q = 2) {
    R(g, c, x - q, y, q * 2 + 1);
    R(g, c, x, y - q, 1, q * 2 + 1);
    R(g, "#fffbe7", x, y);
  }
  function lamp(g, x, y, s, c) {
    let gr = g.createRadialGradient(x, y, 0, x, y, s);
    gr.addColorStop(0, c);
    gr.addColorStop(1, c.slice(0, 7) + "00");
    g.fillStyle = gr;
    g.fillRect(x - s, y - s, s * 2, s * 2);
  }
  const pal = {
    meadow: "418039 509437 68ab34 74b838 7cbe39 93cf44 afdf4b",
    pine: "244e4a 366a4d 45834a 579745 6faa44 88bc4c 9bcd56",
    sand: "c4854c dca35f e4ae69 efba74 f1c57f f4cc85 fadd9d",
    gold: "733b1c 9c500e cc7614 f19b1c fbc74d ffe493 fffab0",
    snow: "9bb9ea a9cbf7 bcd8fd d1e7ff def1ff e9f9ff ffffff",
    ice: "5383c8 6fa3db 83b9ec 96cffc abddff bbeeff ddffff",
    trail: "88604a bc895d d3a574 e9c695 f1d4a7 f6dfb8 fff0c5",
    path: "946a51 b58a61 d0a275 e3bd8d edcfa4 f3d8ae fff1c7",
    dune: "854136 ab5c37 c67b41 da9659 e1a664 e7b674 ffd695",
    slate: "373052 504566 665a7d 75688d 817399 8c7ea1 9f93b5",
    under: "302339 513344 69465c 7f5660 89616a 976e70 b68a80",
    royal: "69698d 8684a7 b1b2cf d1d5e7 e1e5ef eceaf4 fffdf2",
    onyx: "16122e 282142 382e54 493a64 503f70 604e83 77639d",
    abyss: "100d25 241633 341942 442050 52255c 612c6a 86417b",
    wood: "4a2631 77402e 996149 af7450 c08553 d29965 f2b377",
    hall: "302242 523153 734164 915a71 96657b a57185 cc92a6",
    rock: "110e26 1e193c 28254c 363366 45477c 5f649a 939dd5",
    coal: "170f27 2a192e 422439 593445 754853 905969 a57478",
    snowRock: "1b386a 295288 3675b3 539ad4 8fc9ef bdecff eeffff",
    walls: "211732 352a4c 4b4469 625881 736a92 8f87aa b5accd",
    black: "0c0923 17132e 221a3e 302253 3f3062 57447e 8269ac",
    red: "531235 7f1731 9e1636 b71d3c ce2942 ef5762 ffe297",
    plum: "310e36 541440 781455 921b5a aa2766 c93972 ffc268",
    jade: "0b3941 0f505f 106d75 147e86 17878c 159497 ffdb80",
    blue: "17245c 253775 2547a1 2755ae 2764ca 3b7bde ffd483",
  };
  for (let k in pal) pal[k] = pal[k].split(" ").map((s) => "#" + s);
  const patterns = new Map();
  function texture(k, kind) {
    const name = k + kind;
    if (patterns.has(name)) return patterns.get(name);
    const c = canvas(256, 256),
      g = pen(c),
      p = pal[k],
      q = seed(19 + k.length + kind.length);
    const n = (a) => f(q() * a),
      d = (x, y, w, h, t) => R(g, p[t], x, y, w, h);
    R(g, p[3], 0, 0, 256, 256);
    if (kind === "land") {
      for (let j = 0; j < 850; j++) {
        let x = n(256),
          y = n(256),
          a = q() < 0.46 ? 2 : 4;
        for (let i = 0; i < 6; i++)
          d(x + n(19) - 10, y + n(14) - 7, 2 + n(9), 1 + n(4), a);
      }
      for (let j = 0; j < 5300; j++) {
        let x = n(256),
          y = n(256);
        d(x, y, n(k === "sand" ? 5 : 3) + 1, n(2) + 1, 1 + n(5));
      }
      if (k === "ice")
        for (let i = 0; i < 55; i++) {
          let x = n(256),
            y = n(256);
          for (let j = 0; j < 5 + n(22); j++)
            d(x - j, y + j, 3 + n(4), 1, 4 + n(3));
        }
      if (k === "sand")
        for (let j = 0; j < 70; j++) {
          let x = n(256),
            y = n(256);
          for (let i = 0; i < 22; i++)
            d(x + i, y + r(sin(i / 7) * 2), 1, 1, i < 14 ? 5 : 4);
        }
    } else if (kind === "cliff") {
      R(g, p[0], 0, 0, 256, 256);
      for (let y = -27; y <= 290; y += 25) {
        for (let x = -32; x <= 274; ) {
          const w = 14 + n(34),
            h = 10 + n(18),
            z = y + n(14),
            a = x + n(7),
            l = x + f(w * 0.48),
            t = z - h - 13;
          poly(g, p[0], [
            [a, t + 8],
            [l, t - 2],
            [x + w, t + 3],
            [x + w + 2, z + 10],
            [l, z + 17],
            [x - 3, z + 10],
          ]);
          poly(g, p[1 + n(2)], [
            [a, t + 9],
            [l, t + 11],
            [l - 1, z + 15],
            [x, z + 8],
          ]);
          poly(g, p[n(2)], [
            [l, t + 14],
            [x + w - 1, t + 7],
            [x + w - 3, z + 6],
            [l, z + 15],
          ]);
          poly(g, p[3 + n(2)], [
            [a, t + 6],
            [l, t],
            [x + w - 3, t + 4],
            [x + w - 1, t + 8],
            [l, t + 14],
            [a, t + 10],
          ]);
          for (let j = 0; j < w * 0.43; j++)
            d(a + j, t + 6 - f((j * 12) / w), 1, 1 + n(2), 5);
          d(a, t + 10, 2, 2 + n(10), 3);
          d(l - 1, t + 14, 1, 7 + n(14), 2);
          for (let i = 0; i < 8; i++)
            d(l - 4 + n(10), t + 5 + n(4), 1 + n(4), 1, 3 + n(3));
          x += w;
        }
      }
    } else {
      const plank = kind === "plank",
        flag = kind === "flag",
        square = kind === "tile",
        small = kind === "brick";
      R(g, p[0], 0, 0, 256, 256);
      let h = plank ? 8 : square ? 32 : small ? 8 : flag ? 16 : 12;
      for (let y = 0; y < 256; y += h) {
        for (let x = square ? 0 : -n(19); x < 256; ) {
          const w = plank
              ? 68 + n(44)
              : square
                ? 32
                : small
                  ? 13 + n(10)
                  : flag
                    ? 18 + n(22)
                    : 10 + n(15),
            b = plank || small ? 0 : 1 + n(flag ? 5 : 3),
            v = q() > 0.8 ? 4 : 3;
          for (let z = 0; z < h - 1; z++) {
            const j = plank || square ? 0 : max(0, b - min(z, h - 2 - z)),
              u = (j + 1) >> 1;
            d(
              x + u,
              y + z,
              w - 1 - 2 * u,
              1,
              z === 0 ? (flag ? 4 : 5) : z === h - 2 ? 2 : v,
            );
            if (z > 0 && z < h - 2 && !plank) {
              d(x + u, y + z, 1, 1, 4);
              d(x + w - 2 - u, y + z, 1, 1, 2);
            }
          }
          for (let a = 0; a < (plank ? 8 : 6); a++)
            d(
              x + b + n(w - 2 * b - 5),
              y + 1 + n(h - 4),
              1 + n(plank ? 16 : 4),
              1,
              q() > 0.35 ? 4 : 2,
            );
          if (q() > 0.52) d(x + b + 1, y, 2 + n(6), 1, flag ? 5 : 6);
          if (plank) {
            d(x + 1, y + 3, 1, 1, 1);
            d(x + 1, y + 5, 1, 1, 1);
          } else if (!square && q() < 0.25) {
            let j = x + 4 + n(w - 8);
            for (let a = 1; a < h / 2; a++) {
              d(j, y + a, 1, 1, 1);
              d(j + 1, y + a, 1, 1, 4);
              j += n(3) - 1;
            }
          }
          x += w;
        }
      }
    }
    patterns.set(name, c);
    return c;
  }
  function patch(g, x, y, k, kind, ox = 0, oy = 0) {
    let c = texture(k, kind);
    g.drawImage(c, (x + ox) & 255, (y + oy) & 255, 32, 32, x, y, 32, 32);
  }
  function tuft(g, x, y, q, green = true) {
    const a = green
      ? ["#184333", "#27683c", "#58a630", "#cff053"]
      : ["#894737", "#c87742", "#e7a33f", "#ffe287"];
    oval(g, a[0] + "82", x, y, 6, 1);
    for (let i = -2; i <= 2; i++) {
      let h = 3 + f(q() * 6),
        u = x + i * 2;
      for (let j = 0; j < h; j++) {
        let k = u + r(j * i * 0.34);
        R(g, a[1], k - 1, y - j, 3);
        R(g, a[j > h / 2 ? 3 : 2], k, y - j);
      }
    }
  }
  function flower(g, x, y, q) {
    const c = ["#fffefa", "#ffe545", "#93e5ff", "#ff9e75", "#fffdfa"][
      f(q() * 5)
    ];
    tuft(g, x, y, q);
    for (let j = 0; j < 3; j++) {
      let u = x + j * 5 - 5,
        z = y - 4 - f(q() * 5);
      R(g, "#34592e", u, z, 1, 4);
      R(g, "#607936", u - 2, z, 5, 3);
      R(g, c, u - 2, z, 5, 2);
      R(g, c, u, z - 2, 2, 5);
      R(g, "#fb9221", u, z, 2, 2);
    }
  }
  function block(g, x, y, w, h, p) {
    R(g, p[0], x, y, w, h);
    R(g, p[1], x + 1, y + 1, w - 2, h - 2);
    R(g, p[3], x + 1, y + 1, w - 3, h - 3);
    R(g, p[5], x + 1, y + 1, w - 3, 1);
    R(g, p[4], x + 1, y + 2, 1, h - 4);
    R(g, p[2], x + w - 3, y + 2, 1, h - 4);
    R(g, p[6], x + 2, y + 1, 3);
  }
  function starTile(g, x, y, c) {
    for (let i = -7; i <= 7; i++) {
      let j = 7 - abs(i);
      R(g, c, x + i, y - j);
      R(g, c, x + i, y + j);
    }
    sparkle(g, x, y, c, 3);
  }
  function carpet(g, x, y, k, same) {
    let p = pal[k];
    R(g, p[3], x, y, 32, 32);
    for (let j = 0; j < 32; j += 4)
      for (let i = 0; i < 32; i += 4)
        R(g, p[(((i + j) / 4) % 2) + 2], x + i, y + j, 2, 2);
    for (let d = 0; d < 4; d++)
      if (!same[d]) {
        g.save();
        g.translate(x + 16, y + 16);
        g.rotate((d * PI) / 2);
        g.translate(-16, -16);
        for (let n = 0; n < 6; n++) R(g, p[[0, 6, 1, 2, 6, 2][n]], 0, n, 32, 1);
        for (let j = 4; j <= 28; j += 8) R(g, p[6], j, 2, 2, 2);
        g.restore();
      }
    if ((!same[1] && !same[3]) || ((x + y) % 96 === 0 && same.every(Boolean)))
      starTile(g, x + 16, y + 16, p[5]);
  }

  const dirs = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ];
  function pond(g, x, y, edge, q, motion) {
    // Non-rectangular shallow shelves. Collision still follows the original bank.
    let colors = [
      "#5b3a3e",
      "#8d5a45",
      "#d18e55",
      "#583e40",
      "#146580",
      "#26d5ca",
      "#1ac4d3",
      "#179ddc",
      "#1586d5",
      "#156bc5",
      "#0e59b1",
      "#104fa6",
    ];
    for (let j = 0; j < 32; j++)
      for (let i = 0; i < 32; i++) {
        let a = 0;
        for (let d = 0; d < 4; d++)
          if (edge[d]) {
            let k = [j, 31 - i, 31 - j, i][d],
              z = d % 2 === 0 ? x + i : y + j;
            a +=
              max(0, 15 - k + r(2.8 * sin(z * 0.15) + 1.5 * sin(z * 0.52))) **
              2;
          }
        let h = min(11, max(0, f((15 - sqrt(a)) * 0.78 + q() * 0.89)));
        if (h < 2 && q() > 0.2) R(g, h ? "#477932" : "#81b437", x + i, y + j);
        else R(g, colors[h], x + i, y + j);
      }
    if (edge[3]) {
      for (let j = 0; j < 4; j++) {
        let w = 4 + f(q() * 5),
          a = x + r(2.8 * sin(0.15 * (y + j * 7))) + 1,
          b = y + 7 * j + 4;
        oval(g, "#15426b", a + 2, b + 3, w, 5);
        oval(g, "#5b392f", a, b, w, 5);
        oval(g, "#ae7350", a - 1, b - 1, w - 1, 4);
        R(g, "#efbf81", a - 4, b - 3, 6);
        if (j % 2 === 0) tuft(g, a - 4, b - 2, q);
      }
    }
    if (edge[0] || edge[3]) {
      for (let i = 0; i < 3; i++) {
        let a = x + (edge[3] ? 5 + f(q() * 6) : f(q() * 30)),
          b = y + (edge[0] ? 6 + f(q() * 4) : f(q() * 31));
        oval(g, "#176197", a, b, 4, 2);
        oval(g, i === 1 ? "#58b9b8" : "#369da5", a, b - 1, 3, 2);
        R(g, "#94e0c2", a - 1, b - 2, 2);
      }
    }
    for (let j = 0; j < 4; j++)
      motion.push(["water", x + 9 + q() * 14, y + 9 + q() * 15, q() * 6]);
    if (q() < 0.21 || (edge[3] && y % 96 === 0)) {
      oval(g, "#155d68", x + 13, y + 17, 6, 4);
      oval(g, "#accf3e", x + 13, y + 15, 6, 4);
      R(g, "#e9f565", x + 10, y + 12, 6);
      R(g, "#25778b", x + 14, y + 16, 6, 2);
      oval(g, "#14556d", x + 24, y + 12, 4, 3);
      oval(g, "#89ba33", x + 24, y + 11, 4, 3);
      R(g, "#d9f76c", x + 23, y + 9, 4);
      if (edge[3]) {
        oval(g, "#ee5492", x + 13, y + 12, 4, 2);
        R(g, "#fff6fe", x + 11, y + 9, 5, 4);
        R(g, "#fff6fe", x + 10, y + 10, 7, 2);
        R(g, "#ffbe36", x + 12, y + 11, 3, 2);
      }
    }
    if (edge[0] && q() < 0.5)
      for (let j = 0; j < 4; j++) {
        let a = x + 12 + j * 3,
          b = y + 6;
        R(g, "#35552a", a, b - 18 + j, 2, 20 - j);
        R(g, "#aed13b", a, b - 17 + j, 1, 17 - j);
        if (j % 2) R(g, "#9c5030", a - 1, b - 17 + j, 3, 7);
      }
  }
  function vines(g, x, y, h, q) {
    for (let j = 0; j < 4; j++) {
      let l = r(h * (0.4 + 0.6 * q())),
        u = x + 5 * j;
      R(g, "#17243a", u, y, 2, l);
      for (let k = 0; k < l; k += 4) {
        let a = u + (k % 8 ? -2 : 0);
        R(g, "#244339", a, y + k, 4, 5);
        R(g, k > l * 0.5 ? "#38723b" : "#598239", a, y + k, 3, 3);
        R(g, "#94bd4c", a + 1, y + k, 2);
      }
    }
  }
  function relic(g, x, y, q) {
    const p = pal.walls;
    oval(g, "#13102c", x, y - 25, 31, 32);
    R(g, "#12102c", x - 26, y - 26, 52, 30);
    for (let j of [-1, 1]) {
      for (let i = 0; i < 3; i++)
        block(g, x + j * 24 - 6, y - 11 - i * 10, 13, 11, p);
      block(g, x + j * 24 - 8, y - 4, 17, 6, p);
      block(g, x + j * 24 - 8, y - 31, 17, 6, p);
    }
    for (let i = 0; i < 11; i++) {
      let a = (PI * (i + 0.5)) / 11;
      g.save();
      g.translate(r(x + cos(a) * 24), r(y - 26 - sin(a) * 24));
      g.rotate(PI / 2 - a);
      block(g, -4, -6, 9, i === 5 ? 19 : 13, p);
      R(g, p[5], -2, -4, 4);
      g.restore();
    }
    for (let j = 0; j < 3; j++)
      block(g, x - 16 + j * 2, y - 3 - j * 3, 32 - j * 4, 4, p);
    vines(g, x - 25, y - 47, 27, q);
    vines(g, x + 11, y - 41, 13, q);
  }
  function timber(g, x, y) {
    oval(g, "#38272e63", x, y + 1, 14, 4);
    block(g, x - 11, y - 21, 22, 23, pal.wood);
    block(g, x - 9, y - 19, 18, 19, pal.wood);
    for (let j = 0; j < 15; j++)
      for (let k of [-1, 1]) {
        R(g, "#6b3a2b", x - 7 + j, y - 9 + k * (7 - j), 2, 2);
        R(g, "#f0b06b", x - 7 + j, y - 11 + k * (7 - j), 2, 2);
      }
    for (let j of [-8, 8])
      for (let k of [-18, -3]) R(g, "#ffe297", x + j, y + k, 2, 2);
  }
  function pot(g, x, y, q) {
    oval(g, "#50342780", x, y, 11, 3);
    block(g, x - 7, y - 12, 15, 14, pal.dune);
    block(g, x - 9, y - 14, 19, 5, pal.wood);
    oval(g, "#1b3831", x, y - 16, 10, 6);
    oval(g, "#328034", x, y - 18, 10, 5);
    for (let j = 0; j < 8; j++) {
      let a = x + r(q() * 17) - 9,
        v = y - 17 - r(q() * 7);
      R(g, "#74be33", a, v, 5, 3);
      R(g, "#cff15a", a, v, 3);
      if (j > 4) {
        R(g, "#f75674", a, v, 5, 4);
        R(g, "#ffcfbf", a + 1, v - 1, 3, 3);
      }
    }
  }
  function grove(g, x, y, q) {
    oval(g, "#16463d54", x, y - 1, 21, 6);
    for (let i = 0; i < 12; i++) {
      let a = x + r(q() * 40) - 20,
        b = y - 4 - r(10 * q());
      oval(g, "#226238", a, b, 6, 4);
      oval(g, "#52a32a", a, b - 2, 6, 4);
      R(g, "#aadb2d", a - 3, b - 5, 7, 2);
      R(g, "#d5f747", a - 2, b - 6, 4);
      if (i % 3 === 0) sparkle(g, a, b, "#ffdf8a");
    }
  }

  function build(m) {
    let map = MAPS[m],
      a = map.g,
      H = a.length,
      W = a[0].length,
      c = canvas(W * T, H * T),
      g = pen(c);
    const at = (i, j) => a[j]?.[i] || "",
      motion = [],
      q = seed([...m].reduce((n, l) => 33 * n + l.charCodeAt(0), 7)),
      n = (h) => f(q() * h);
    const inn = m.includes("_"),
      home = m.split("_")[0],
      court = m === "castle",
      sand = /^(desert|oasis|ruins)/.test(m),
      snow = /^(snow|ice)/.test(m),
      mine = /^(under|depth|rock)/.test(m),
      dusk = /^(castle\d|throne)/.test(m),
      abyss = m.startsWith("abyss"),
      dungeon = /^(ice|under|cave|dark|ravine|vault|abyss|maze|castle\d)/.test(
        m,
      );
    const soil = sand
      ? "sand"
      : snow
        ? "snow"
        : /camp|shrine|grove/.test(m)
          ? "pine"
          : "meadow";
    const rock = snow
      ? "snowRock"
      : mine
        ? "coal"
        : abyss || dusk
          ? "black"
          : sand
            ? "dune"
            : court
              ? "royal"
              : inn
                ? "wood"
                : dungeon
                  ? "rock"
                  : "walls";
    const floor = inn
      ? mine
        ? "under"
        : "wood"
      : court
        ? "royal"
        : abyss
          ? "abyss"
          : dusk
            ? "onyx"
            : mine
              ? "under"
              : sand
                ? "dune"
                : m === "arena"
                  ? "hall"
                  : "slate";
    const runner =
      m === "rock"
        ? "gold"
        : abyss || dusk || mine
          ? "plum"
          : home === "camp" && inn
            ? "jade"
            : m === "shrine" ||
                (m.endsWith("shop") && !m.endsWith("wshop")) ||
                m === "ruins"
              ? "jade"
              : snow || m === "arena"
                ? "blue"
                : "red";
    const wall = (h) => h === "#" || h === "K" || h === "L",
      edgeLand = (v) =>
        [".", '"', ",", "I", "s", "r", "R", "T", "o", "d", "h", "C"].includes(
          v,
        );
    function all(fn) {
      for (let j = 0; j < H; j++)
        for (let i = 0; i < W; i++) {
          let h = at(i, j),
            x = i * T,
            y = j * T,
            d = dirs.map(([dx, dy]) => at(i + dx, j + dy));
          fn(h, x, y, d, i, j);
        }
    }
    all((h, x, y, d, i, j) => {
      if (wall(h)) {
        patch(
          g,
          x,
          y,
          rock,
          dungeon && (!dusk || !d.some((v) => v && !wall(v)))
            ? "cliff"
            : "brick",
        );
        return;
      }
      if (h === "~") {
        pond(
          g,
          x,
          y,
          d.map((v) => v !== "~"),
          q,
          motion,
        );
        return;
      }
      if (h === "i") {
        patch(g, x, y, "ice", "land");
        if (q() < 0.24)
          motion.push(["glint", x + 7 + n(18), y + 9 + n(16), q() * 6]);
      } else if (h === "p")
        patch(
          g,
          x,
          y,
          sand ? "dune" : snow ? "royal" : mine ? "wood" : "path",
          mine ? "plank" : "road",
        );
      else if (edgeLand(h) && !inn) {
        patch(g, x, y, soil, "land");
        if (!["h", "R", "r", "d"].includes(h)) {
          if (h === "," || q() < (sand || snow ? 0 : 0.084))
            flower(g, x + 10 + n(12), y + 16 + n(14), q);
          else if (!snow && (h === '"' || q() < (sand ? 0.08 : 0.41)))
            tuft(g, x + 6 + n(20), y + 10 + n(21), q, !sand);
          if (snow && q() < 0.25) {
            oval(g, "#a7cbf6", x + 14, y + 21, 8, 3);
            oval(g, "#f2fcff", x + 14, y + 19, 9, 3);
          }
          for (let j = 0; j < 4; j++) {
            let u = x + 3 + n(22),
              v = y + 3 + n(24);
            R(g, pal[soil][1], u, v, 3);
            R(g, pal[soil][6], u, v - 1, 2);
          }
        }
      } else if (h === "a")
        carpet(
          g,
          x,
          y,
          runner,
          d.map((v) => v === "a"),
        );
      else {
        patch(
          g,
          x,
          y,
          floor,
          inn && !mine ? "plank" : court || dusk || sand ? "tile" : "flag",
        );
        if ((court || dusk || sand) && h === "f" && i % 3 === 1 && j % 3 === 0)
          starTile(
            g,
            x + 16,
            y + 16,
            dusk ? "#79628a" : court ? "#b7a475" : "#a6673a",
          );
        if (dungeon && q() < 0.22)
          for (let k = 0; k < 3; k++) {
            let a = x + 8 + n(16),
              b = y + 8 + n(16);
            oval(g, pal[floor][1], a, b, 2, 1);
            R(g, pal[floor][5], a - 1, b - 1, 3);
          }
      }
      if (h === "p" || h === "i") {
        d.forEach((v, b) => {
          if (v === h || !v || v === "S") return;
          g.save();
          g.translate(x + 16, y + 16);
          g.rotate((b * PI) / 2);
          g.translate(-16, -16);
          R(g, h === "p" ? "#73483e" : "#659cce", 0, 0, 32, 2);
          R(g, h === "p" ? "#ffeabc" : "#ddffff", 0, 2, 32);
          if (edgeLand(v))
            for (let j = 0; j < 10; j++) {
              let l = n(31);
              R(g, pal[soil][2 + n(3)], l, 0, 1 + n(3), 1 + n(4));
            }
          g.restore();
        });
      }
      if (h === "S") {
        R(g, "#19172c", 1 + x, 1 + y, 30, 30);
        for (let j = 0; j < 4; j++)
          block(g, x + 3, y + 3 + j * 7, 26, 7, pal[j > 1 ? "walls" : "onyx"]);
        for (let k of [0, 29]) R(g, "#f6c578", x + k, y + 2, 3, 28);
        motion.push(["glint", x + 6, y + 6, q() * 6]);
      }
    });
    // Static edges, projecting cornices and the shadow on the floor beneath.
    all((h, x, y, d, i, j) => {
      if (!wall(h)) return;
      let p = pal[dungeon && !dusk && !snow && !mine ? "walls" : rock];
      for (let b = 0; b < 4; b++) {
        if (wall(d[b]) || !d[b]) continue;
        g.save();
        g.translate(x + 16, y + 16);
        g.rotate((b * PI) / 2);
        g.translate(-16, -16);
        const depth = b === 2 ? 15 : 7;
        R(g, "#110f3260", 0, -3, 32, 5);
        R(g, "#0e0a2a25", 0, -6, 32, 3);
        block(g, 0, 0, 32, depth, p);
        if (b === 2) {
          block(g, 0, depth - 6, 16, 6, p);
          block(g, 16, depth - 6, 16, 6, p);
        }
        R(g, p[5], 0, depth - 2, 31);
        R(g, p[0], 0, depth, 32);
        if (
          i % 3 === 0 &&
          dungeon &&
          !snow &&
          !abyss &&
          !dusk &&
          !mine &&
          b === 2
        ) {
          for (let k = 2; k < 7; k++) {
            let h = 2 + n(14);
            R(g, "#264139", k * 2, -h, 2, h + 6);
            R(g, "#659337", k * 2 - 1, -h, 2, 4);
            R(g, "#96bf44", k * 2, -h + 1, 1, 2);
          }
        }
        g.restore();
      }
      if ((inn && j === 0) || (m === "arena" && j === 0)) {
        if (i > 0 && i < W - 1) {
          if ([2, 9].includes(i))
            motion.push(["flame", x + 16, y + 15, q() * 6]);
          else if ([1, 4, 7, 10].includes(i))
            stamp(g, m.endsWith("_wshop") ? 18 : 23, x + 16, y + 34, 35, 36);
          else {
            block(g, x + 3, y + 1, 26, 29, pal.wood);
            R(g, "#ffcc68", x + 6, y + 5, 20, 19);
            R(g, "#7c3c32", x + 15, y + 5, 2, 20);
            R(g, "#93432a", x + 5, y + 12, 22, 2);
            lamp(g, x + 16, y + 13, 30, "#ffb72d59");
          }
        }
      }
      if (dungeon && !d.some((v) => v && !wall(v)) && q() < 0.15) {
        let u = x + 14,
          v = y + 28;
        stamp(
          g,
          snow ? 10 : mine ? 13 : dusk || abyss ? 12 : 11,
          u,
          v,
          24 + n(14),
          18 + n(11),
        );
        motion.push(["glint", u, v - 16, q() * 6]);
      }
      if (
        h === "L" ||
        (dungeon && m !== "cave1" && d[2] && !wall(d[2]) && i % 5 === 1)
      ) {
        motion.push([
          dusk || abyss ? "violet" : "flame",
          x + 16,
          y + 15,
          q() * 6,
        ]);
      } else if (dusk && d[2] && !wall(d[2]) && i % 5 === 3)
        stamp(g, 19, x + 16, y + 34, 25, 34);
    });
    if (m === "cave1") {
      for (let y of [2, 5, 8, 11])
        for (let x of y === 5 || y === 8 ? [5, 8] : [1, 12])
          motion.push(["flame", x * T + 16, y * T + 10, q() * 6]);
      for (let x of [4, 9]) stamp(g, 18, x * T + 16, 39, 30, 40);
      relic(g, 110, 232, q);
      g.save();
      g.translate(335, 255);
      g.rotate(0.36);
      for (let b = 0; b < 5; b++) block(g, -12, -b * 12, 24, 12, pal.walls);
      block(g, -15, -54, 30, 12, pal.walls);
      block(g, -16, -57, 32, 6, pal.walls);
      for (let x of [-7, 0, 7]) R(g, "#4a4462", x, -42, 2, 53);
      g.restore();
      for (let x of [5, 8]) {
        for (let j = 0; j < 6; j++)
          block(g, x * T + 6, 128 + j * T, 20, 32, pal.walls);
        for (let j = 0; j <= 6; j++)
          block(g, x * T + 3, 128 + j * T - 4, 26, 9, pal.walls);
      }
      for (let [x, y] of [
        [115, 130],
        [153, 131],
        [295, 132],
        [374, 137],
        [95, 274],
        [321, 272],
      ])
        vines(g, x, y, 21, q);

      for (let [i, j] of [
        [2, 6],
        [10, 7],
        [1, 4],
        [12, 4],
      ])
        stamp(g, 11, i * T, j * T + 24, 41, 34);
    }
    if (court || m === "throne") {
      for (let x of court ? [3, 7, 12, 16] : [2, 4, 9, 11])
        stamp(g, court ? 18 : 19, x * T + 16, 44, 34, 46);
      if (court) {
        stamp(g, 16, 320, 84, 70, 79);
        for (let x of [6, 13]) stamp(g, 15, x * T + 16, 63, 40, 59);
      } else {
        stamp(g, 17, 208, 107, 82, 84);
        for (let i of [2, 11]) motion.push(["violet", i * T + 16, 76, 2]);
      }
    }
    all((h, x, y, d, i, j) => {
      const u = x + 16,
        v = y + 31;
      if (h === "T" || h === "C" || h === "o" || h === "P") {
        let id =
          h === "P"
            ? sand
              ? 21
              : dusk || dungeon
                ? 22
                : 15
            : h === "C"
              ? 3
              : h === "o"
                ? snow
                  ? (i * 13 + j) % 4
                    ? 2
                    : 10
                  : 4
                : m === "field1" && i && i < W - 1 && j && j < H - 1
                  ? 1
                  : 0;
        const size =
          id === 1
            ? 40
            : id === 0 || id === 2
              ? 44 + n(8)
              : h === "P"
                ? 39
                : 36;
        oval(g, "#11143168", u + 2, v - 3, 16, 5);
        if (id <= 2) motion.push(["leaf", u, v + 2, q() * 6, id, size]);
        else
          stamp(
            g,
            id,
            u,
            v + 1,
            size,
            h === "P" ? 47 : id === 4 || id === 10 ? 31 : size,
          );
      }
      if (h === "d") {
        let id = i === 3 ? 5 : i === 10 || i === 7 ? 6 : 7,
          xx = u - 7;
        oval(g, "#18153365", xx + 2, v, 64, 5);
        if (snow) {
          stamp(g, 9, xx, v + 5, 131, 116);
          g.drawImage(
            pic,
            (id % 5) * 128 + 39,
            128 + 46,
            50,
            32,
            xx - 32,
            v - 70,
            41,
            26,
          );
        } else {
          stamp(g, id, xx, v + 4, 132, 114);
          if (mine || sand || m === "camp") {
            for (let a of [-1, 1]) {
              stamp(g, mine ? 13 : sand ? 3 : 0, xx + 52 * a, v, 33, 33);
              if (mine) motion.push(["flame", xx + a * 45, v - 48, q() * 6]);
            }
          }
        }
        block(g, u - 15, v - 2, 30, 6, pal.trail);
        R(g, "#ffe69d", u - 9, v + 2, 18);
        motion.push(["window", xx - 37, v - 27, q() * 6]);
      }
    });
    if (m === "village") {
      stamp(g, 8, 176, 292, 106, 104);
      timber(g, 123, 282);
      timber(g, 112, 289);
      pot(g, 220, 285, q);
      pot(g, 204, 291, q);
      for (let x of [389, 455]) {
        pot(g, x, 158, q);
        if (x === 455) timber(g, x - 19, 158);
      }
      for (let x of [80, 512]) {
        for (let y of [257, 429]) {
          R(g, "#603f2d", x, y - 11, 40, 6);
          R(g, "#f6ce8b", x, y - 11, 40, 3);
          for (let j = 0; j < 3; j++)
            block(g, x + 18 * j, y - 17, 6, 18, pal.trail);
          flower(g, x + 17, y + 1, q);
        }
      }
      if (!S.fl.boss1) R(g, "#2d204161", 158, 250, 36, 33);
      else motion.push(["window", 153, 265, 3]);
      for (let y of [37, 451]) sign(g, 268, y, "gate");
    }
    if (inn || m === "arena") {
      let tag = m.split("_")[1];
      for (let i of [2, 9]) {
        let u = i * 32 + 16;
        stamp(
          g,
          tag === "wshop" ? 22 : tag === "shop" ? 23 : 15,
          u,
          98,
          35,
          45,
        );
        if (tag === "inn") stamp(g, 18, u, 47, 24, 36);
        if (inn) {
          let decor = snow
            ? 11
            : mine
              ? 13
              : sand
                ? 21
                : home === "camp"
                  ? 0
                  : tag === "wshop"
                    ? 24
                    : tag === "shop"
                      ? 23
                      : 1;
          stamp(g, decor, u, 96, 29, 27);
        }
      }
      for (let x of [12, W * 32 - 13])
        for (let y of [116, 208])
          motion.push([tag === "wshop" ? "violet" : "flame", x, y, q() * 6]);
    }
    if (m === "shrine")
      for (let x of [6, 9]) stamp(g, 15, x * 32 + 16, 34, 36, 46);
    if (m === "field1" || m === "village") {
      const decor = seed(98635);
      all((h, x, y, d, i, j) => {
        if (h === "T") {
          if (j === 0 || j === H - 1 || i === 0 || i === W - 1) {
            if (j !== H - 1) grove(g, x + 16, y + 35, decor);
            if (j !== 0 && j !== H - 1) grove(g, x + 14, y + 7, decor);
            if (j === 0 && i % 3 === 0) flower(g, x + 12, y + 44, decor);
          } else {
            for (let a of [-1, 1]) tuft(g, x + 16 + a * 15, y + 29, decor);
          }
        }
        if (h === "p" && m === "field1") {
          for (let b = 0; b < 4; b++) {
            if (![".", ",", '"'].includes(d[b])) continue;
            g.save();
            g.translate(x + 16, y + 16);
            g.rotate((b * PI) / 2);
            if (decor() < 0.56) tuft(g, -11 + decor() * 20, -14, decor);
            if (decor() < 0.24) {
              oval(g, "#69513a", 8, -18, 4, 3);
              oval(g, "#c0a77c", 8, -19, 4, 2);
              R(g, "#ffe6b2", 6, -20, 3);
            }
            g.restore();
          }
        }
      });
    }
    if (m === "field1") stamp(g, 20, 16 * T + 16, 17 * T - 1, 54, 45);
    Trails.landscape(g, m);
    Hearth.ground(g, m, stamp);
    Ranch.ground(g, m);
    return {
      m,
      c,
      motion,
      key: [m, atlas(), Trails.ready(), !!S.fl.boss1, Hearth.key()].join("/"),
    };
  }

  function sign(g, x, y, t) {
    R(g, "#4f2e33", x - 2, y - 14, 5, 15);
    R(g, "#cb864b", x - 1, y - 13, 2, 12);
    block(g, x - 14, y - 28, 28, 19, pal.wood);
    if (t === "save") {
      R(g, "#1d3453", x - 10, y - 25, 20, 13);
      starTile(g, x, y - 19, "#ffe786");
    } else if (t === "gate") {
      R(g, "#ffdf83", x - 7, y - 20, 14, 6);
      for (let z of [-6, 0, 6]) R(g, "#ffdf83", x + z - 1, y - 24, 3, 5);
    } else
      for (let k = 0; k < 2; k++)
        R(g, "#71322e", x - 9, y - 22 + k * 5, 18 - k * 5, 2);
  }
  function fire(g, x, y, t, purple = false) {
    let c = purple
      ? ["#9315ff", "#f374ff", "#fffffc"]
      : ["#ee4a13", "#ffb212", "#fff59a"];
    lamp(g, x, y, 32 + 3 * sin(t), c[1] + "6a");
    block(g, x - 4, y, 9, 15, pal.wood);
    block(g, x - 7, y + 1, 15, 6, pal.dune);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 15 - i * 4; j++) {
        let k = f((15 - i * 4 - j) * 0.32),
          u = x + r(j * 0.19 * sin(t + i + j * 0.25));
        R(g, c[i], u - k, y + 1 - j, 2 * k + 1, 2);
      }
    R(g, c[2], x + sin(t * 0.6) * 4, y - 12 - r((t * 4) % 11), 1, 2);
  }
  function draw(g, cx, cy, ts) {
    const key = [MAP, atlas(), Trails.ready(), !!S.fl.boss1, Hearth.key()].join(
      "/",
    );
    if (live?.key !== key) {
      live = build(MAP);
      prints = [];
      lastStep = "";
    }
    const map = live.c;
    g.save();
    g.scale(0.5, 0.5);
    g.translate(-2 * cx, -2 * cy);
    g.imageSmoothingEnabled = false;
    R(g, "#111531", cx * 2, cy * 2, 384, 448);
    if (map.height < 448) {
      for (let i = -64; i < map.width + 64; i += 32)
        for (let j = -64; j < 448; j += 32)
          if (j < 0 || j >= map.height) patch(g, i, j, "rock", "cliff");
    }
    g.drawImage(map, 0, 0);
    const t = S.quiet ? 0 : ts;
    for (let [type, x, y, u, id, w] of live.motion) {
      if (
        x < cx * 2 - 48 ||
        x > cx * 2 + 430 ||
        y < cy * 2 - 8 ||
        y > cy * 2 + 510
      )
        continue;
      let a = t * 0.003 + u;
      if (type === "leaf") {
        // Only the crown sways; the trunk stays rooted at the same map coordinate.
        let h = id === 1 ? 39 : w,
          dx = r(sin(a) * 0.9);
        if (atlas()) {
          g.drawImage(
            pic,
            id * 128,
            0,
            128,
            82,
            r(x - w / 2) + dx,
            y - h,
            w,
            r(h * 0.64),
          );
          g.drawImage(
            pic,
            id * 128,
            82,
            128,
            46,
            r(x - w / 2),
            y - h + r(h * 0.64),
            w,
            h - r(h * 0.64),
          );
        }
      }
      if (type === "glint" && sin(a) > 0.61)
        sparkle(g, x, y, "#c1ffff", 1 + r(2 * sin(a)));
      if (type === "window") lamp(g, x, y, 21 + sin(a), "#ffad3839");
      if (type === "water") {
        let z = 2 + sin(a) * 2;
        R(
          g,
          z > 2 ? "#87eff7" : "#439ef1",
          x + cos(a) * 4,
          y + sin(a) * 2,
          3 * z + 1,
          1,
        );
        if (z > 3.6) R(g, "#d4fcff", x + cos(a) * 4 + 2, y + 1, 4);
      }
      if (type === "flame" || type === "violet")
        fire(g, x, y, t * 0.009 + u, type === "violet");
    }
    Trails.animate(g, MAP, ts);
    Hearth.animate(g, MAP, ts);
    Ranch.animate(g, MAP, ts);
    if (MAP === "snow1" || MAP === "snowvil") {
      let k = P.x + "-" + P.y;
      if (lastStep !== k) {
        if (lastStep && P.from && tile(MAP, P.from.x, P.from.y) === "I")
          prints.push([P.from.x * 32 + 17, P.from.y * 32 + 28, t]);
        lastStep = k;
      }
      prints = prints.slice(-14).filter((p) => t - p[2] < 5400);
      if (!S.quiet)
        for (let [x, y, z] of prints) {
          g.globalAlpha = max(0, min(1, (5400 - t + z) / 2400));
          for (let j of [-1, 1]) {
            oval(g, "#88afd9", x + j * 4, y + j * 4, 2, 3);
            R(g, "#f5ffff", x + j * 4 - 1, y + j * 4 + 2, 3);
          }
        }
      g.globalAlpha = 1;
    }
    g.restore();
  }
  function object(g, e, cx, cy, t) {
    let x = e.x * 32 + 16,
      y = e.y * 32 + 31,
      k = e.t,
      lit = e.fl && S.fl[e.fl];
    if (
      k === "bread" ||
      (k !== "chest" &&
        k !== "gather" &&
        !(e.c < 0) &&
        ![
          "lever",
          "sign",
          "brazier",
          "rock",
          "rockreset",
          "stone",
          "istone",
          "rush",
          "save",
        ].includes(k))
    )
      return false;
    g.save();
    g.scale(0.5, 0.5);
    g.translate(-cx * 2, -cy * 2);
    if (S.quiet) t = 0;
    oval(g, "#19182959", x, y - 1, 12, 3);
    if (k === "chest") {
      if (!lit) stamp(g, 14, x, y + 1, 37, 32);
      else {
        block(g, x - 13, y - 19, 27, 18, pal.wood);
        R(g, "#361f28", x - 11, y - 15, 23, 8);
        R(g, "#cd9351", x - 13, y - 7, 27, 2);
      }
    } else if (k === "gather") {
      if (e.kind === "herb") {
        flower(g, x, y - 2, seed(e.x * 37 + e.y));
        tuft(g, x - 3, y - 1, seed(e.y));
      } else stamp(g, e.kind === "ore" ? 13 : 11, x, y, 29, 25);
      sparkle(g, x + 5, y - 22, "#fff3a6", 2 + r(sin(t / 210 + e.x)));
    } else if (k === "brazier") {
      if (lit) {
        stamp(g, 24, x, y, 27, 31);
        fire(g, x, y - 17, t * 0.01);
      } else {
        block(g, x - 7, y - 16, 14, 17, pal.walls);
        block(g, x - 10, y - 21, 20, 9, pal.walls);
        R(g, "#29182f", x - 7, y - 19, 14, 4);
      }
    } else if (k === "rock") stamp(g, 4, x, y + 1, 34, 31);
    else if (k === "lever" || k === "rockreset") {
      block(g, x - 10, y - 10, 20, 11, pal.walls);
      let u = lit ? 7 : -6;
      ray(g, "#271a32", x, y - 7, x + u, y - 24, 4);
      oval(g, lit ? "#9bf795" : "#ff6252", x + u + 1, y - 23, 5, 5);
    } else if (["stone", "rush", "istone"].includes(k)) {
      block(g, x - 10, y - 27, 21, 28, pal.walls);
      block(g, x - 13, y - 6, 27, 7, pal.walls);
      const col = ["#ffd457", "#b1efff", "#fbc8ff"][e.ord] || "#ffdf85";
      if (e.ord === 0) oval(g, col, x, y - 16, 5, 5);
      else if (e.ord === 1) {
        oval(g, col, x, y - 16, 6, 6);
        oval(g, pal.walls[3], x + 3, y - 18, 5, 5);
      } else starTile(g, x, y - 16, col);
    } else sign(g, x, y, k);
    g.restore();
    return true;
  }
  function weather(g, t) {
    if (S.quiet || !["field1", "desert", "snow1"].includes(MAP)) return;
    for (let i = 0; i < 20; i++) {
      let z = ((t * 0.012 + i * 47) % 240) - 8,
        x = (i * 61 + sin(i + z / 36) * 6 + 192) % 192;
      if (MAP === "snow1") box(g, "#ffffffcc", x, z, (i % 2) + 1, 1);
      if (MAP === "desert" && i < 8)
        box(g, "#ffe796a6", (t * 0.04 + i * 53) % 192, (i * 37) % 222, 4, 1);
      if (MAP === "field1" && i < 7) box(g, "#fff6aaae", x, 221 - z, 1, 1);
    }
  }
  return { draw, object, weather, ready: atlas,stamp,patch,tuft,flower,oval,sparkle,seed,R,lamp };
})();
