// All timings use the combat clock. Pausing, fast forward and reduced effects share the same path.
const Theatre = (() => {
  const { PI, sin, cos, max, min, round: r, floor } = Math;
  const kind = (b) => {
    if (b.side || !D(b.c)) return "";
    let key = D(b.c).e.w || "",
      name = EQ[key]?.n || "";
    return /杖/.test(name) || key === "wand"
      ? "staff"
      : /斧/.test(name)
        ? "axe"
        : /槍/.test(name)
          ? "lance"
          : /刀|月影/.test(name)
            ? "iai"
            : /剣|ブレード/.test(name)
              ? "blade"
              : "";
  };
  function motion(b, p, x, y, h) {
    let v = sin(p * PI);
    switch (kind(b)) {
      case "staff":
        return [x - r(4 * v), y, h + 9 * v];
      case "lance":
        return [x + r(8 * v * v), y, h * 0.25];
      case "axe":
        return [x, y, h + 17 * sin(min(1, p * 1.9) * PI)];
      case "iai":
        return [
          x + r(15 * sin(PI * p) * Math.max(0, sin(p * PI * 1.4))),
          y,
          h * 0.3,
        ];
      case "blade":
        return [x, y, h + 4 * v];
    }
    return [x, y, h];
  }
  function weapon(g, o) {
    const b = o.b,
      w = kind(b),
      p = o.phase;
    if (
      !w ||
      b.an !== "atk" ||
      !b.tg ||
      p < 0.09 ||
      p > 0.87 ||
      b.dead ||
      S.quiet
    )
      return;
    let x = o.x,
      y = o.m,
      t = b.tg,
      u = t.x,
      v = t.y - 17;
    let c = {
      blade: "#ffcb6c",
      staff: "#b493ff",
      axe: "#ff8364",
      iai: "#fff8ad",
      lance: "#78eeff",
    }[w];
    g.save();
    g.globalAlpha = min(1, 6 * (p - 0.09), 4 * (0.87 - p));
    if (w === "staff") {
      let a = min(1, max(0, (p - 0.17) * 3));
      for (let i = 0; i < 12; i++) {
        let k = max(0, a - i * 0.026);
        box(
          g,
          i < 3 ? "#ffffff" : c,
          x + (u - x) * k,
          y + (v - y) * k - 22 * sin(k * PI) + sin(k * 21) * 4,
          3,
          3,
        );
      }
    } else if (w === "lance" || w === "iai") {
      for (let j = 0; j < 4; j++)
        ray(
          g,
          j === 0 ? "#ffffff" : c,
          x - 5,
          y + j * 2,
          u + 20,
          v + (w === "iai" ? -19 : 0) + j * 2,
          1,
        );
    } else {
      let a = -2.8 + min(1, p * 1.7) * 3;
      for (let i = 0; i < 28; i++) {
        let q = a - i * 0.04,
          xx = u + cos(q) * 24,
          yy = v + sin(q) * 24;
        ray(
          g,
          i < 4 ? "#fff7c3" : c,
          xx,
          yy,
          u + cos(q - 0.06) * 24,
          v + sin(q - 0.06) * 24,
          i < 15 ? 3 : 1,
        );
      }
      if (w === "axe")
        for (let j = -3; j <= 3; j++)
          ray(g, c, u, v + 15, u + 7 * j, v + 8 - absVal(j) * 5, 2);
    }
    g.restore();
  }
  const absVal = Math.abs;
  function ko(g, b) {
    if (!b.dead || !b.side || S.quiet || b.at > 0.85) return;
    let q = b.at / 0.85;
    for (let j = 0; j < 36; j++) {
      let x = b.x + ((j % 6) - 2.5) * (3 + q * 9),
        y = b.y - 4 - floor(j / 6) * 5 - q * (12 + ((j * 13) % 30));
      box(
        g,
        j % 3 === 0 ? "#ffde86" : j % 2 ? "#ffe6c4" : "#91bfff",
        x,
        y,
        1 + r(2 * (1 - q)),
        2,
      );
    }
  }
  function cut(b, n) {
    if (!S.quiet && !FAST && BT) BT.cut = { at: BT.t, b, n };
  }
  function gauge(g, B) {
    const b = B.bs.find((b) => b.side && b.boss && !b.hid);
    if (!b || B.done) return;
    const v = min(1, max(0, b.hp / b.mhp)),
      x = 10,
      y = 213;
    box(g, "#15132f", x - 2, y - 2, 176, 11);
    box(g, "#ffd482", x - 1, y - 1, 174, 9);
    box(g, "#37213e", x, y, 172, 7);
    box(g, v > 0.25 ? "#da3b60" : "#ff7826", x, y, r(v * 172), 7);
    box(g, "#ffad89", x, y, r(v * 172), 2);
    for (let i = 1; i < 8; i++) box(g, "#19183588", x + r(i * 21.5), y, 1, 7);
  }
  function stage(g, B) {
    gauge(g, B);
    if (S.quiet) return;
    let c = B.cut;
    if (c && B.t - c.at < 0.89) {
      let q = (B.t - c.at) / 0.89;
      let dx = r(192 * (max(0, 1 - q * 5) - max(0, q * 5 - 4)));
      g.save();
      g.translate(dx, 0);
      box(g, "#100f30ed", 0, 83, 192, 55);
      for (let j = 0; j < 19; j++)
        box(
          g,
          j % 2 ? "#663172" : "#2d3b84",
          ((j * 87 + q * 330) % 287) - 80,
          85 + j * 2.6,
          53,
          1,
        );
      box(g, "#ffcd64", 0, 82, 192, 2);
      box(g, "#ffcd64", 0, 137, 192, 2);
      g.save();
      g.translate(39, 132);
      g.scale(0.96, 0.96);
      FieldArt.battle(g, SP(c.b.c), B.t, {
        phase: q * 0.8,
        pain: 0,
        stride: 0,
        guard: 0,
        form: c.b.form,
      });
      if (!c.b.side) Ranch.blit(g, c.b.c, B.t);
      g.restore();
      g.textAlign = "center";
      g.font = "bold 8px sans-serif";
      g.fillStyle = "#95eaff";
      g.fillText(c.b.name, 120, 104, 121);
      g.font = "bold 11px sans-serif";
      g.fillStyle = "#ffdd87";
      g.fillText(c.n, 120, 122, 125);
      g.restore();
    }
    if (B.winAt != null) {
      for (let j = 0; j < 40; j++)
        box(
          g,
          ["#ffec7e", "#fffcd8", "#95ebff", "#fe9cc5"][j % 4],
          (j * 47) % 192,
          (j * 13 + (B.t - B.winAt) * 77) % 220,
          2,
          3,
        );
    }
  }
  return { weapon, motion, stage, cut, ko, kind };
})();
