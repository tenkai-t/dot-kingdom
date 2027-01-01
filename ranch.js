// Keep base species and instance IDs stable. A branch is a form, never a replacement character.
const Ranch = (() => {
  const { floor, round: r, max, min, sin, cos, PI } = Math;
  const zone = Trails.area("pasture", "星の牧場", 19, 17, ".", "T");
  Trails.rect(zone, 8, 4, 3, 12, "p");
  Trails.rect(zone, 1, 10, 17, 1, "p");
  Trails.rect(zone, 7, 1, 5, 3, "h");
  Trails.rect(zone, 13, 2, 4, 3, "~");
  for (const [x, y] of [
    [3, 3],
    [4, 3],
    [5, 3],
    [2, 13],
    [16, 13],
  ])
    zone[y][x] = "T";
  WINGD.pasture = [9, 14];
  WARPOK.pasture = 1;
  TOWNS.pasture = 1;
  WMG.at(-1)[1].push("pasture");
  WARP.pasture.push({ x: 9, y: 16, to: "capital", tx: 4, ty: 18 });
  zone[16][9] = "S";
  NPC.pasture.push({ x: 9, y: 4, t: "keeper", n: "牧場番", c: K.farmer });
  const flavors = [
    ["勇敢", "atk", "攻撃"],
    ["おだやか", "def", "防御"],
    ["好奇心旺盛", "mat", "魔力"],
    ["せっかち", "spd", "速さ"],
    ["食いしんぼう", "mhp", "HP"],
  ];
  const colors = ["", "#ffcc47", "#f87336", "#a2f7ff", "#ab83ff", "#ffce58"];
  const branches = [
    null,
    [
      "キング",
      "大地の盾",
      "mhp",
      "HPと防御",
      "みんなの盾",
      { k: "b", b: "du", tg: "A", mp: 6 },
    ],
    [
      "フレア",
      "炎の牙",
      "atk",
      "攻撃と魔力",
      "火炎乱舞",
      { k: "p", m: 1.35, h: 2, tg: "e", mp: 8 },
      "fire",
    ],
    [
      "エンジェル",
      "空の祈り",
      "mat",
      "魔力とMP",
      "天使の息吹",
      { k: "h", m: 1.7, tg: "A", mp: 8, rg: 1 },
      "holy",
    ],
    [
      "シャドウ",
      "月影",
      "spd",
      "速さと攻撃",
      "影縫い",
      { k: "p", m: 1.85, tg: "e", mp: 7, stun: 0.6, dd: 1 },
      "dark",
    ],
    [
      "スター",
      "星の導き",
      "mat",
      "全能力",
      "流星群",
      { k: "m", m: 2.05, tg: "E", mp: 13 },
      "holy",
    ],
  ];
  const stats = [
    {},
    { mhp: 0.2, def: 0.22 },
    { atk: 0.21, mat: 0.12 },
    { mat: 0.2, mmp: 0.25 },
    { spd: 0.24, atk: 0.13 },
    { mhp: 0.14, mmp: 0.14, atk: 0.14, mat: 0.14, def: 0.14, spd: 0.14 },
  ];
  const pets = () =>
    [...S.party, ...S.res].filter((c) => c >= 1000 && S.inst[c]);
  const form = (c) => (c >= 1000 && S?.inst?.[c]?.branch) || 0;
  const bond = (c) => (c >= 1000 ? S.inst[c]?.love || 0 : 0);
  const spirit = (c) =>
    flavors[S.inst[c].nature ?? (c * 7 + SP(c)) % flavors.length];
  const name = (c, f = form(c)) => (branches[f]?.[0] || "") + CH[SP(c)].n;
  const element = (c) => branches[form(c)]?.[6] || CH[SP(c)].e;
  function restore(s, o) {
    for (let k in s.inst) {
      let d = s.inst[k],
        x = o.inst?.[k] || {};
      d.love = cl(x.love | 0, 0, 100);
      d.branch = cl(x.branch | 0, 0, 5);
      d.nature = Number.isInteger(x.nature)
        ? cl(x.nature, 0, 4)
        : (+k * 7 + d.sp) % 5;
      for (let key of ["petAt", "lessonAt"])
        if (Number.isInteger(x[key]))
          d[key] = cl(x[key], 0, Math.max(0, s.steps));
    }
    return s;
  }
  function bonus(c, v, f = form(c)) {
    if (c < 1000 || !S.inst[c]) return v;
    let k = spirit(c)[1];
    for (let a of ["atk", "def", "mat", "mhp", "mmp", "spd"]) {
      let pct = (stats[f]?.[a] || 0) + (k === a ? 0.035 + bond(c) * 0.0006 : 0);
      if (pct) {
        if (k === a) v[a] += Math.ceil(v[a] * (0.035 + bond(c) * 0.0006));
        if (stats[f]?.[a]) v[a] += Math.ceil(v[a] * stats[f][a]);
      }
    }
    const aspect = Horizon.aspect(c);
    if (aspect) v[aspect] += Math.ceil(v[aspect] * 0.08);
    return v;
  }
  function unique(c) {
    if (c < 1000) return [];
    const list = [],
      f = form(c);
    if (Horizon.element(c))
      list.push({
        n: Horizon.element(c) + "の波動",
        k: "m",
        m: 1.8,
        mp: 12,
        tg: "E",
      });
    if (bond(c) >= 20)
      list.push({ n: "心のしっぽ", k: "p", m: 1.5, mp: 3, tg: "e", dd: 1 });
    if (bond(c) >= 45)
      list.push({ n: "相棒のエール", k: "b", b: "as", mp: 8, tg: "A" });
    if (f) list.push({ ...branches[f][5], n: branches[f][4] });
    if (f === 3)
      list.push({ n: "天使の帰還", k: "rv", m: 0.6, mp: 13, tg: "d" });
    return list.map((s) => ({ ...s, rite: !!f && s.n === branches[f][4] }));
  }
  function pairs() {
    const all = S.party.filter((c) => c >= 1000),
      out = [];
    for (let j = 0; j < all.length; j++)
      for (let l = j + 1; l < all.length; l++) {
        const a = all[j],
          b = all[l],
          same = element(a) === element(b),
          star = form(a) === 5 || form(b) === 5;
        out.push({
          a,
          b: -1,
          id: b,
          key: "mon_" + a + "_" + b,
          n: star ? "星降りの約束" : same ? "共鳴の双牙" : "虹色クロス",
          mp: 6,
          label: NM(b),
          need: min(bond(a), bond(b)) >= 25 ? "" : "２匹ともなつき25で解放",
          color: star ? "#ffdc63" : "#89ecff",
          lines: ["合図は今だ！", "ふたりの力を一つに！"],
          info:
            "２匹で追撃 ＋ " +
            (star ? "全員にバリア" : same ? "防御低下" : "速さアップ"),
          effect: star ? "star" : same ? "duo" : "haste",
        });
      }
    return out;
  }
  function battleEnd(B) {
    for (let b of B.bs)
      if (!b.side && b.c >= 1000) {
        let d = D(b.c);
        d.love = min(100, bond(b.c) + (B.rite ? 6 : 2));
      }
  }
  // A six-pen page. Party members keep walking in the party instead of appearing twice.
  const spots = [
    [4, 6],
    [14, 6],
    [5, 9],
    [13, 9],
    [5, 13],
    [13, 13],
  ];
  const herd = () =>
    S.res
      .filter((c) => c >= 1000 && S.fl.scout !== c)
      .sort((a, b) =>
        S.fl.paddock === undefined
          ? 0
          : +Horizon.harmony(b, S.fl.paddock) -
            Horizon.harmony(a, S.fl.paddock),
      );
  function visitors(m) {
    if (m !== "pasture") return [];
    let list = herd(),
      start = (S.fl.herd_page || 0) * 6;
    if (start >= list.length) start = 0;
    return list.slice(start, start + 6).map((c, j) => ({
      x: spots[j][0],
      y: spots[j][1],
      t: "companion",
      c,
      n: NM(c),
    }));
  }
  function ground(g, m) {
    if (m !== "pasture") return;
    Trails.art(g, 1, 304, 129, 158, 131);
    for (let x of [39, 370])
      for (let y of [151, 335, 467]) {
        box(g, "#603735", x, y, 196, 9);
        box(g, "#efac5b", x, y + 1, 196, 4);
        for (let i = 0; i <= 6; i++) {
          let a = x + i * 31;
          box(g, "#5b3233", a, y - 6, 10, 21);
          box(g, "#cf7942", a + 1, y - 4, 8, 17);
          box(g, "#ffde83", a + 1, y - 5, 8, 5);
          box(g, "#602d34", a + 3, y + 3, 3, 2);
        }
      }
    for (let j = 0; j < 3; j++) {
      box(g, "#6f3a2a", 36 + j * 55, 280, 27, 22);
      box(g, "#eca953", 37 + j * 55, 281, 25, 20);
      for (let k = 0; k < 3; k++)
        box(g, "#bb672b", 38 + j * 55, 286 + k * 5, 23, 2);
    }
  }
  function animate(g, m, t) {
    if (m !== "pasture") return;
    if (S.quiet) t = 0;
    Horizon.paddock(g, t);
    for (let j = 0; j < 7; j++) {
      let x = 45 + ((j * 71) % 190),
        y = 87 + sin(j + t * 0.001) * 20;
      box(g, "#fff59f", x, y, 2, 3);
      box(g, "#fff4c0", x - 2, y, 6, 1);
    }
    let duty = S.party.filter((c) => c >= 1000).length;
    if (!herd().length && !duty)
      FieldArt.draw(g, 13, 165, 239, t, { title: true, moving: true });
  }
  function draw(g, e, cx, cy, t) {
    let a = S.quiet ? 0 : t * 0.002 + e.c * 1.61,
      x = e.x * 16 + 8 - cx + r(sin(a) * 5),
      y = e.y * 16 + 16 - cy;
    FieldArt.draw(g, SP(e.c), x, y, t, {
      moving: !S.quiet && Math.abs(cos(a)) > 0.32,
      seed: e.c % 10,
      d: cos(a) > 0 ? "r" : "l",
      shiny: D(e.c).sh,
      pet: e.c,
    });
    if (bond(e.c) >= 45) {
      box(g, "#d13a63", x - 2, y - 23, 5, 2);
      box(g, "#ff7792", x - 2, y - 24, 2, 3);
      box(g, "#ff7792", x + 1, y - 24, 2, 3);
      box(g, "#e32461", x, y - 21, 1, 2);
    }
  }
  function blit(g, c, t, battle = false, formId) {
    const f = formId || form(c);
    if (!f) return;
    const z = SP(c) === 13 ? -15 : SP(c) === 16 ? -36 : -29;
    const h = r(sin(t * 5)),
      cc = colors[f];
    const px = (col, x, y, w = 1, d = 1) => {
      g.fillStyle = col;
      g.fillRect(r(x), r(y), w, d);
    };
    const ink = "#221934";
    if (Horizon.sig(c) >= 0) {
      for (let j = 0; j < 3; j++) {
        let x = Math.cos(t * 3 + 2 * j) * 18,
          y = z + 6 + Math.sin(t * 3 + 2 * j) * 9;
        px(Horizon.tones[Horizon.sig(c)], x - 3, y, 7, 2);
        px("#fffdd4", x, y - 3, 2, 7);
      }
    }
    if (f === 1) {
      px(ink, -8, z - 6, 16, 7);
      px("#ec921a", -7, z - 5, 14, 5);
      for (let x of [-6, 0, 6]) {
        let y = z - (x ? 9 : 12);
        px(ink, x - 2, y, 5, 6);
        px("#ffe16a", x - 1, y + 1, 3, 6);
        px("#ff6173", x, y + 2, 1, 2);
      }
      px("#ffec7c", -7, z - 2, 14, 2);
      px("#9e225b", -2, z - 4, 4, 3);
    }
    for (let s of [-1, 1]) {
      if (f === 3 || f === 4) {
        for (let j = 0; j < 4; j++) {
          let x = s * (9 + 2 * j),
            y = z * 0.55 - j * 2 + h;
          px(ink, x - 2, y - 3, 5, 9);
          px(f === 3 ? "#9ad9fa" : "#7441b0", x - 1, y - 2, 3, 7);
          px(f === 3 ? "#fffdeb" : "#d894ff", x - 1, y - 2, 2, 5);
        }
        if (f === 3) {
          px("#ffdb54", -6, z - 6 + h, 12);
          px("#fff4ac", -6, z - 4 + h, 12);
          px("#fff6b8", s * 6, z - 5 + h);
        } else {
          for (let j = 0; j < 6; j++)
            px(j > 3 ? "#ca62ea" : "#592785", s * (6 + j * 0.5), z - j, 3, 3);
        }
      }
      if (f === 2)
        for (let j = 0; j < 4; j++) {
          let x = s * (8 + j * 2),
            y = z * 0.48 + sin(t * 6 + j) * 2;
          let n = 7 + 2 * h + j;
          px("#a52437", x - 2, y - n, 5, n + 4);
          px("#fa6123", x - 1, y - n + 2, 3, n + 1);
          px("#ffe669", x - 1, y - 3, 2, 5);
        }
      if (f === 5 || f === 2) {
        let x = sin(t * 2.8) * 14 * s,
          y = z * 0.55 + s * cos(t * 2.8) * 10;
        px(cc, x - 3, y, 7);
        px(cc, x, y - 3, 1, 7);
        px("#fff", x, y);
      }
    }
    if (f === 5) {
      for (let i = 0; i < 10; i++) {
        let y = z - 11 + h + i,
          w = [1, 1, 2, 5, 4, 3, 3, 4, 3, 2][i];
        px("#fc9422", -w, y, w * 2 + 1, 1);
        px("#ffed79", 1 - w, y, w * 2 - 1);
      }
      px("#fff", 0, z - 7 + h, 2, 2);
    }
  }
  // The pigments of each form are applied once per cached animation frame.
  function tint(g, c, formId) {
    let f = formId || form(c);
    if (!f || SP(c) !== 13) return;
    let canvas = g.canvas,
      im = g.getImageData(0, 0, canvas.width, canvas.height),
      a = im.data;
    const rgb = [
      [0],
      [0.25, 0.45, 1],
      [1, 0.34, 0.1],
      [0.64, 0.91, 1],
      [0.55, 0.18, 0.83],
      [1, 0.77, 0.14],
    ][f];
    for (let i = 0; i < a.length; i += 4)
      if (a[i + 3] && a[i + 2] > a[i] + 25 && a[i + 2] > 70) {
        let v = a[i + 2],
          q = max(0, a[i] - 65) * 0.6;
        for (let k = 0; k < 3; k++) a[i + k] = min(255, r(v * rgb[k] + q));
      }
    g.putImageData(im, 0, 0);
  }

  const badge = (id, size = 54) =>
    `<canvas width="76" height="61" style="width:${size}px" data-pet="${id}"></canvas>`;
  function waiting(d, k, n) {
    return d[k] == null ? 0 : max(0, d[k] + n - S.steps);
  }
  const berry = () => S.fl.berries ?? 3;
  function menu(msg = "", page = 0) {
    let list = pets(),
      n = herd(),
      size = 6;
    page = cl(page, 0, max(0, Math.ceil(list.length / size) - 1));
    let wait = waiting(S.fl, "berry_at", 45);
    let more =
      n.length > 6
        ? button(
            "herd",
            "放牧エリア " +
              ((S.fl.herd_page || 0) + 1) +
              "／" +
              Math.ceil(n.length / 6),
          )
        : "";
    let intro = `<div class="heroRow"><b>星の牧場　${list.length}匹</b><em>木の実 × ${berry()}</em></div>${button("hg", "牧場へ行く", "pasture", true, !Hearth.open())}${button("harvest", wait ? "あと" + wait + "歩" : "木の実を摘む", "", false, !!wait)}${more}<br><small>控えの魔物は柵の中で遊びます。いっしょに戦うと、勝つたびになつき度が上がります。</small>`;
    if (!S.fl.adopted && list.filter((c) => SP(c) === 13).length < 3)
      intro +=
        "<p>迷子のスライムが、こちらを見ている。</p>" +
        button("adopt", "スライムを迎える", "", true);
    if (msg) intro += '<p class="sun">' + msg + "</p>";
    let cards = list
      .slice(page * size, page * size + size)
      .map(
        (c) =>
          `<button class="animal" data-a="pet" data-i="${c}">${badge(c, 67)}<span><strong>${NM(c)}</strong>　Lv.${D(c).lv}　${S.party.includes(c) ? "冒険中" : S.fl.scout === c ? "探検中" : "牧場"}<br><small>${spirit(c)[0]}　♥ ${bond(c)} ／ 100</small><i class="love"><i style="width:${bond(c)}%"></i></i></span> ›</button>`,
      )
      .join("");
    ov(
      mhead() +
        panel(
          intro +
            button("mv", "牧場探検隊", "safari", true) +
            button("mv", "開拓と交易", "frontier"),
        ) +
        panel(
          (cards ||
            "草原で出会った魔物が、戦闘後に仲間になることがあります。") +
            (list.length > size
              ? button("pets", "前へ", page - 1, false, page === 0) +
                button(
                  "pets",
                  "次へ",
                  page + 1,
                  false,
                  page * size + size >= list.length,
                )
              : ""),
        ),
    );
  }
  function canEvolve(c, f) {
    let d = D(c),
      star = f === 5;
    return (
      !form(c) &&
      d.lv >= (star ? 20 : 8) &&
      bond(c) >= (star ? 80 : 35) &&
      (!star || S.fl.starseed)
    );
  }
  function evoList(c) {
    if (form(c))
      return panel("◆ " + name(c) + "　" + branches[form(c)][4] + "を習得済み");
    const row = branches
      .slice(1)
      .map(([a, b, k, d, n], j) => {
        let f = j + 1;
        return `<button class="animal" data-a="evo" data-i="${c}:${f}"><canvas width="76" height="61" data-pet="${c}" data-form="${f}"></canvas><span><strong>${name(c, f)}</strong><br>${n} ／ ${d}↑<br><small>${canEvolve(c, f) ? "進化できる！" : f === 5 ? "Lv.20・♥80・星の種" : "Lv.8・♥35"}</small></span> ›</button>`;
      })
      .join("");
    return panel("<b>分岐進化</b>　<small>姿を選んで確認</small>" + row);
  }
  function pet(c, msg = "") {
    let d = D(c),
      a = cst(c),
      f = form(c),
      love = bond(c),
      pat = waiting(d, "petAt", 24),
      lesson = waiting(d, "lessonAt", 40);
    let price = 20 + d.lv * 2;
    ov(
      mhead() +
        panel(
          `<div class="animal portrait">${badge(c, 96)}<span><strong>${NM(c)}　Lv.${d.lv}</strong><br>${name(c)} ／ ${EL[element(c)]}属性<br>${spirit(c)[0]}（${spirit(c)[2]}↑）<br>♥ ${love} ／ 100　木の実 ${berry()}個</span></div><div class="meter"><i style="width:${love}%"></i></div>${msg ? '<p class="sun">' + msg + "</p>" : ""}<small>HP ${d.hp}/${a.mhp}　MP ${d.mp}/${a.mmp}　攻 ${a.atk}　防 ${a.def}　魔 ${a.mat}　速 ${a.spd}</small><br>${button("pat", pat ? "なでる あと" + pat + "歩" : "なでる ♥+6", c, true, !!pat || love >= 100)}${button("feed", "木の実 ♥+9", c, true, berry() <= 0 || love >= 100)}${button("train", lesson ? "訓練 あと" + lesson + "歩" : "訓練 " + price + "G", c, false, !!lesson || S.gold < price || d.lv >= 100)}${button("post", S.party.includes(c) ? "牧場で休む" : "冒険に連れる", c, false, S.party.includes(c) && S.party.length <= 1)}${button("petname", "名前をつける", c)}${button("pets", "一覧へ", floor(pets().indexOf(c) / 6))}<p>${love >= 20 ? "◆" : "◇"} ♥20 心のしっぽ　${love >= 45 ? "◆" : "◇"} ♥45 相棒のエール<br><small>なつき25以上の魔物２匹をパーティに入れると連携技が使えます。</small>${pairs()
            .filter((p) => (p.a === c || p.id === c) && !p.need)
            .map((p) => "<br>◆ " + p.n + " ／ " + NM(p.a === c ? p.id : p.a))
            .join("")}</p>`,
        ) +
        Horizon.parkPanel(c) +
        evoList(c) +
        Horizon.petInfo(c),
    );
  }
  function preview(c, f) {
    let a = cst(c),
      d = D(c),
      b = { ...a },
      branch = branches[f];
    for (let k in stats[f]) b[k] = a[k] + Math.ceil(a[k] * stats[f][k]);
    const labels = {
      mhp: "HP",
      mmp: "MP",
      atk: "攻撃",
      mat: "魔力",
      spd: "速さ",
      def: "防御",
    };
    ov(
      mhead() +
        panel(
          `<div class="heroRow"><b>${name(c, f)}</b><em>${EL[branch[6] || CH[SP(c)].e]}属性</em></div><div class="evolve">${badge(c, 94)} → <canvas width="76" height="61" data-pet="${c}" data-form="${f}"></canvas></div>${Object.keys(
            stats[f],
          )
            .map((k) => labels[k] + " " + a[k] + " → " + b[k])
            .join(
              "　",
            )}<p>覚える技　${branch[4]}${f === 3 ? "・天使の帰還" : ""}</p>${f === 5 ? "Lv.20・♥80・星の種（森の奥の宝物庫または図鑑50％）" : "Lv.8・♥35"}<br>${canEvolve(c, f) ? "名前・装備・成長・色違いを引き継ぎます。進化後の姿は戻せません。" : "まだ進化の条件を満たしていません。"}<br>${button("evolve", "進化を決定", c + ":" + f, true, !canEvolve(c, f))}${button("pet", "戻る", c)}`,
        ),
    );
  }
  function send(c, switchId) {
    if (c === S.fl.scout)
      return pet(c, "探検中です。探検隊で帰還を確認しよう。");
    let back = S.party.includes(c);
    if (back && S.party.length <= 1) return;
    if (!back && S.party.length === 4) {
      if (!switchId && switchId !== 0) {
        ov(
          mhead() +
            panel(
              "交代する仲間を選んでください。<br>" +
                S.party
                  .map((b) => button("exchange", NM(b), c + ":" + b))
                  .join("") +
                button("pet", "戻る", c),
            ),
        );
        return;
      }
      if (!S.party.includes(switchId)) return;
      S.res[S.res.indexOf(c)] = switchId;
      S.party[S.party.indexOf(switchId)] = c;
    } else {
      const dest = back ? S.res : S.party,
        src = back ? S.party : S.res;
      dest.push(c);
      src.splice(src.indexOf(c), 1);
    }
    TRAIL = [];
    save();
    pet(c, back ? "牧場に戻りました。" : "いっしょに冒険に出よう！");
  }
  function act(a, i) {
    if (a === "harvest") {
      if (!waiting(S.fl, "berry_at", 45)) {
        S.fl.berry_at = S.steps;
        S.fl.berries =
          berry() + (Hearth.built(0) ? 2 : 1) + (S.fl.orchard ? 2 : 0);
        if (S.fl.orchard) S.inv.spice = (S.inv.spice | 0) + 1;
        save();
        menu("木の実が採れました。");
      }
      return true;
    }
    if (a === "adopt") {
      if (!S.fl.adopted && pets().filter((c) => SP(c) === 13).length < 3) {
        S.fl.adopted = 1;
        let c = joinMon(13, Math.min(10, avgLv()), 0);
        save();
        pet(c, "新しい仲間が増えました！");
      }
      return true;
    }
    if (a === "herd") {
      S.fl.herd_page =
        ((S.fl.herd_page || 0) + 1) % max(1, Math.ceil(herd().length / 6));
      save();
      menu();
      return true;
    }
    if (a === "pets") {
      menu("", +i);
      return true;
    }
    if (
      ![
        "pet",
        "petname",
        "pat",
        "feed",
        "train",
        "post",
        "exchange",
        "evo",
        "evolve",
      ].includes(a)
    )
      return false;
    const [c, f] = i.split(":").map(Number);
    if (!pets().includes(c)) return true;
    const d = D(c),
      l = bond(c);
    if (a === "petname") {
      nameV(c, () => pet(c));
      return true;
    }
    if (a === "post" || a === "exchange") {
      send(c, f);
      return true;
    }
    if (a === "evo" && branches[f] && !d.branch) {
      preview(c, f);
      return true;
    }
    let msg = "",
      reveal = false;
    if (a === "evolve" && branches[f] && canEvolve(c, f)) {
      let old = cst(c);
      d.branch = f;
      let now = cst(c);
      if (d.hp > 0) d.hp += now.mhp - old.mhp;
      d.mp += now.mmp - old.mmp;
      msg = "◆ " + name(c) + " に進化した！";
      reveal = true;
      FieldArt.bless();
    } else if (a === "pat" && !waiting(d, "petAt", 24) && l < 100) {
      d.petAt = S.steps;
      d.love = min(100, l + 6);
      msg = NM(c) + "がうれしそうに寄り添った。";
    } else if (a === "feed" && berry() > 0 && l < 100) {
      S.fl.berries = berry() - 1;
      d.love = min(100, l + 9);
      msg = "おいしそうに食べている！";
    } else if (
      a === "train" &&
      !waiting(d, "lessonAt", 40) &&
      d.lv < 100 &&
      S.gold >= 20 + 2 * d.lv
    ) {
      S.gold -= 20 + 2 * d.lv;
      d.lessonAt = S.steps;
      let xp = Math.ceil(expNeed(d.lv) * ((Hearth.built(2) ? 0.45 : 0.3)+(S.fl.dojopark?0.1:0)));
      let dead = d.hp <= 0;
      addExp(c, xp, 1);
      if (dead) d.hp = 0;
      d.love = min(100, l + 4);
      msg = "訓練成功！ 経験値 +" + xp + "　なつき +" + (d.love - l);
    }
    if (msg) {
      snd(810, 0.12);
      save();
    }
    pet(c, msg);
    if (reveal && !S.quiet) {
      let cv = document.querySelector("#ov .portrait canvas");
      cv.dataset.reveal = String(performance.now() * 0.001);
      cv.style.background =
        "radial-gradient(ellipse at bottom,#504988,#15183f)";
    }
    return true;
  }
  function portrait(canvas, t) {
    let c = +canvas.dataset.pet,
      d = D(c);
    if (!d) return;
    let g = canvas.getContext("2d", { willReadFrequently: true });
    g.clearRect(0, 0, 76, 61);
    g.save();
    g.imageSmoothingEnabled = false;
    g.translate(38, 52);
    let f = +canvas.dataset.form || form(c);
    const age = t - Number(canvas.dataset.reveal);
    const reveal = !S.quiet && age >= 0 && age < 2.6;
    if (reveal) {
      if (age < 0.93) f = 0;
      g.translate(0, -Math.round(6 * sin((PI * age) / 2.6)));
    }
    FieldArt.paint(g, SP(c), t, "d", false, 0, !!S.quiet);
    if (f) {
      tint(g, c, f);
      blit(g, c, t, false, f);
    }
    if (d.sh) FieldArt.applyShiny(g);
    if (reveal) {
      let bloom = max(0, 1 - Math.abs(age - 0.93) * 4);
      if (bloom) {
        g.save();
        g.globalCompositeOperation = "source-atop";
        g.globalAlpha = bloom;
        box(g, "#fff9c2", -38, -53, 76, 64);
        g.restore();
      }
      for (let j = 0; j < 16; j++) {
        let a = (j * PI) / 8 + age * 2,
          dist = age < 0.93 ? (1 - age / 0.93) * 29 + 5 : (age - 0.93) * 24 + 5;
        let x = r(cos(a) * dist),
          y = r(-16 + sin(a) * dist * 0.77),
          q = j % 3 === 0 ? 2 : 1;
        box(g, j % 2 ? "#fffcc9" : colors[form(c)], x - q, y, q * 2 + 1, 1);
        box(g, "#fff6b7", x, y - q, 1, 2 * q + 1);
      }
    }
    if (d.sh) {
      box(g, "#fff89e", 13, -33, 3, 9);
      box(g, "#ffdc48", 10, -30, 9, 3);
    }
    g.restore();
  }
  return {
    form,
    element,
    bond,
    pets,
    restore,
    name,
    bonus,
    unique,
    pairs,
    battleEnd,
    ground,
    animate,
    visitors,
    draw,
    blit,
    tint,
    menu,
    pet,
    act,
    portrait,
  };
})();
