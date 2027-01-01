// The two small lots at the capital fountain and the six original pens
// remain at the same coordinates. Only known flags are added to old saves.
((H) => {
  const { R: b, oval, sparkle } = KingdomArt;
  const { sin, cos, round: R } = Math;
  const winter = (sp) =>
    [K.penguin, K.snowman, K.yukionna, K.santa].includes(sp) ||
    (H.zone()?.r === 2 && H.regions[2].pool.some((k) => K[k] === sp));
  function welcome(sp) {
    if (!S.fl.snowPark && winter(sp)) {
      S.fl.snowPark = 1;
      celebrate("牧場に雪原が誕生！ 雪国への探検が速くなった");
    }
  }
  function rehome() {
    const f = S.fl;
    if (
      !f.snowPark &&
      Ranch.pets().some(
        (c) =>
          [K.penguin, K.snowman, K.yukionna, K.santa].includes(SP(c)) ||
          ((f.vis_w2x0 || f.vis_w2x1 || f.vis_snow1) && H.harmony(c, 2)),
      )
    )
      f.snowPark = 1;
  }
  function workshop(x, y) {
    if (y < 13 || y > 14) return "";
    if (x >= 8 && x <= 9 && S.fl.settler0) return "王立造船所";
    if (x >= 13 && x <= 14 && (S.fl.settler3 || S.fl.airship))
      return S.fl.airship ? "王立飛空艇発着場" : "飛空艇工房";
    return "";
  }
  function workshopArt(g, t) {
    let f = S.fl;
    for (let x of [288, 448]) {
      const dock = x === 288;
      if (!workshop(x / 32, 14)) continue;
      g.save();
      g.translate(x, 480);
      b(g, "#412439", -36, -49, 72, 49);
      for (let j = 0; j < 8; j++) {
        b(g, dock ? "#9f5932" : "#575783", -34, -47 + j * 6, 68, 5);
        b(g, dock ? "#d78b44" : "#9195bf", -34, -47 + j * 6, 68, 2);
      }
      if (dock) {
        b(g, "#145381", -26, -42, 52, 34);
        for (let k = 0; k < 4; k++)
          b(
            g,
            "#57c8fc",
            -24 + ((k * 13) % 34) + sin(t * 0.003 + k) * 3,
            -38 + k * 8,
            13,
            2,
          );
      } else {
        g.strokeStyle = "#ffdc88";
        g.lineWidth = 2;
        g.beginPath();
        g.ellipse(0, -25, 25, 17, 0, 0, Math.PI * 2);
        g.stroke();
        for (let a of [-1, 1]) b(g, "#ffda94", a * 9 - 1, -36, 3, 21);
        b(g, "#ffda94", -9, -27, 18, 3);
      }
      for (let a of [-31, 26]) {
        b(g, "#4b2633", a, -65, 6, 64);
        b(g, "#e8bb6a", a + 1, -64, 2, 61);
        b(g, "#ffac31", a - 1, -55, 8, 9);
        b(g, "#fff8bd", a, -54, 6, 6);
      }
      if (dock ? f.harbor : f.airship)
        H.sprite(g, dock ? 13 : 14, 0, -12 + sin(t * 0.003) * 2, 58, 56);
      else {
        b(g, "#45263a", -20, -22, 40, 8);
        b(g, "#fab457", -18, -22, 36, 3);
        for (let j of [-18, -9, 0, 9, 18])
          b(g, "#ffe18c", j - 2, -39 + 7 * cos(j * 0.1), 4, 13);
        sparkle(g, 14, -31, "#fff4b2", 3 + R(sin(t * 0.009) * 2));
      }
      b(g, "#261b33", -30, -7, 60, 14);
      g.fillStyle = "#ffdb81";
      g.textAlign = "center";
      g.font = "bold 11px sans-serif";
      g.fillText(dock ? "造船所" : f.airship ? "発着場" : "工房", 0, 4);
      g.restore();
    }
  }
  function parkArt(g, t) {
    const f = S.fl,
      r = f.paddock || 0;
    if (f.snowPark || r === 2)
      for (let i = 0; i < (r === 2 ? 6 : 1); i++) {
        let x = i % 2 ? 469 : 132,
          y = [207, 207, 302, 302, 428, 428][i];
        for (let j = -31; j <= 31; j++) {
          const z = R(Math.sqrt(1 - (j * j) / 1024) * 82),
            left = x - z + R(5 * cos(0.24 * j + i)),
            w = 2 * z + R(3 * sin(0.48 * j));
          b(g, "#83bbd7", left, y + j + 6, w, 3);
          b(g, j < -24 ? "#ffffff" : "#dbf3ff", left, y + j + 3, w, 3);
        }
        for (let k = 0; k < 7; k++)
          oval(
            g,
            "#eafaff",
            x - 66 + k * 21,
            y + 16 + 6 * sin(k * 5),
            13 + k,
            7,
          );
        for (let k = 0; k < 3; k++) {
          let a = x + (i % 2 ? 1 : -1) * (40 + 14 * k),
            d = y - 4 - (k % 2) * 14;
          b(g, "#6c4434", a - 2, d - 6, 5, 10);
          for (let j = 0; j < 3; j++)
            for (let l = 0; l < 8; l++) {
              let w = l + j + 1;
              b(
                g,
                l > 5 ? "#247486" : l > 3 ? "#67b9bb" : "#f7fcff",
                a - w,
                d - 30 + j * 8 + l,
                w * 2,
                2,
              );
            }
        }
        for (let j = 0; j < 29; j++) {
          let a = x + sin(j * 357) * 66,
            c = y + cos(j * 47) * 19;
          b(g, j % 3 ? "#fbfdff" : "#a4d5f1", a, c, 3 + (j % 7), 2);
          if (j % 6 === 0)
            b(g, "white", a, c - 33 + ((j * 3 + t * 9) % 49), 3, 3);
        }
        if (i === 0) {
          oval(g, "#9ec9e9", 86, 222, 14, 5);
          oval(g, "white", 86, 211, 11, 11);
          oval(g, "#f8fcff", 86, 195, 8, 8);
          b(g, "#ae374b", 76, 201, 21, 4);
          b(g, "#372749", 82, 192, 2, 3);
          b(g, "#372749", 89, 192, 2, 3);
          b(g, "#e28820", 85, 197, 5, 2);
          b(g, "#325389", 79, 182, 15, 6);
          b(g, "#5f9add", 77, 187, 19, 3);
        }
      }
    if (f.playyard) {
      let x = 413,
        y = 300;
      oval(g, "#31472c62", x, y + 11, 17, 4);
      y -= Math.abs(sin(t * 2.6)) * 26;
      for (let [col, z] of [
        ["#47253d", 13],
        ["#d03e5a", 11],
      ])
        oval(g, col, x, y, z, z);
      b(g, "#ffcc49", x - 11, y - 3, 23, 6);
      b(g, "#ffcc49", x - 3, y - 11, 6, 23);
      b(g, "#fffada", x - 6, y - 6, 5, 3);
    }
    if (f.dojopark)
      for (let x of [81, 175]) {
        for (let a of [-15, 15]) {
          b(g, "#553343", x + a, 429, 6, 25);
          b(g, "#f8c566", x + a + 1, 430, 3, 22);
        }
        b(g, "#532835", x - 19, 435, 43, 8);
        for (let j = 0; j < 6; j++)
          b(g, j % 2 ? "#ffdea1" : "#d54b45", x - 18 + j * 7, 436, 7, 5);
      }
  }
  const waitBall = () => Math.max(0, (S.fl.playAgain || 0) - S.steps);
  function parkPanel(c) {
    let f = S.fl;
    if (!f.playyard && !f.dojopark) return "";
    let a = f.playyard
      ? H.btn(
          "ball",
          waitBall() ? "次の遊びまで " + waitBall() + "歩" : "ボール遊び ♥＋5",
          c,
          true,
          !!waitBall() || f.scout === c || Ranch.bond(c) >= 100,
        )
      : "";
    return panel(
      "<b>牧場の広場</b><p>" +
        (f.dojopark
          ? "障害物コースで訓練の経験値アップ。"
          : "30歩ごとに１匹と遊べます。") +
        "</p>" +
        a,
    );
  }
  H.handlers.push((a, i) => {
    if (a !== "ball") return false;
    let c = +i;
    if (
      S.fl.playyard &&
      Ranch.pets().includes(c) &&
      !waitBall() &&
      S.fl.scout !== c &&
      Ranch.bond(c) < 100
    ) {
      const n = Math.min(5, 100 - Ranch.bond(c));
      D(c).love = Ranch.bond(c) + n;
      S.fl.playAgain = S.steps + 30;
      save();
      Ranch.pet(c, NM(c) + "がボールを追って駆け回った！ ♥＋" + n);
    }
    return true;
  });
  Object.assign(H, {
    workshop,
    workshopArt,
    welcome,
    rehome,
    parkArt,
    parkPanel,
  });
})(Horizon);
