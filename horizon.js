// Stable area and object IDs. Extend the five original exits without moving saved coordinates.
const Horizon = (() => {
  const { floor: F, round: R, sin, cos, abs: A, max, min } = Math;
  const zones = {},
    original = {},
    id = (r, i) => "w" + r + "x" + i,
    zone = (m = MAP) => zones[m],
    get = (r, i) => zone(id(r, i));
  const gates = [
    "",
    "boss1",
    "boss2",
    "boss3",
    "boss4",
    "harbor",
    "airship",
    "boss5",
  ];
  const locks = [
    "",
    "洞くつのオーガ討伐",
    "遺跡のドラゴン討伐",
    "氷の雪女討伐",
    "地底のゴーレム討伐",
    "港の復興",
    "飛空艇の完成",
    "魔王の討伐",
  ];
  const blocked = (m) => {
    let v = zone(m);
    return v && v.r && !S?.fl?.[gates[v.r]] ? locks[v.r] + "が必要です。" : "";
  };
  const lock = (w) => blocked(w.to) || api.barrier?.(w) || "";
  const handlers = [],
    layers = [],
    visits = [],
    acts = [];
  const handle = (a, i, t) =>
    a.startsWith("wx-") && handlers.some((fn) => fn(a.slice(3), i, t));
  const btn = (a, n, i = "", on = false, off = false) =>
    button("wx-" + a, n, i, on, off);
  const enter = (m) => visits.forEach((fn) => fn(m)),
    actors = (...a) => layers.forEach((fn) => fn(...a)),
    action = (...a) => acts.some((fn) => fn(...a));
  const land = (x, y) => !!TCH[tile(MAP, x, y)] && !TCH[tile(MAP, x, y)][1];
  const api = {
    zones,
    original,
    id,
    zone,
    get,
    gates,
    blocked,
    lock,
    handlers,
    layers,
    visits,
    acts,
    handle,
    btn,
    enter,
    actors,
    action,
    land,
    pass: land,
    step: () => false,
    target: () => false,
    restore() {},
    special: () => false,
    mount: () => false,
    speed: () => 1,
    sig: () => -1,
    element: () => "",
    aspect: () => "",
    paddock() {},
    targetRoute: () => null,
  };
  api.migrate = (m, s, now) => {
    let a = original[m];
    if (s.length !== a.length || /[^01]/.test(s)) return "";
    let seen = new Set(a.filter((k, i) => s[i] === "1"));
    return now.map((k) => (seen.has(k) ? 1 : 0)).join("");
  };
  function extend(m, y, wall, t, n) {
    let g = MAPS[m].g,
      w = g[0].length,
      h = g.length,
      seen = new Set(),
      q = KingdomArt.seed(h + y * 122);
    g.forEach((row, j) =>
      row.forEach((a, x) => {
        if (!TCH[a][1]) seen.add((x >> 2) + 100 * (j >> 2));
      }),
    );
    original[m] = [...seen];
    for (let j = 0; j < h; j++) {
      for (let x = w; x < w + n; x++)
        g[j].push(
          !j || j === h - 1 || x === w + n - 1
            ? wall
            : A(j - y) > 2 && q() < 0.12
              ? wall
              : t,
        );
      if (j && j < h - 1) {
        g[j][w + 3] = g[j][w + n - 4] = t;
        if (
          (m === "field1" || m === "desert") &&
          A(j - y) > 1 &&
          j > 1 &&
          j < h - 2
        ) {
          let x = w + 7 + R(sin(j * 0.4) * 1.6);
          g[j][x] = g[j][x + 1] = "~";
        }
      }
    }
    for (let j = y - 1; j <= y + 1; j++)
      for (let i = w - 3; i < w + n - 1; i++)
        g[j][i] = m === "field1" && j === y ? "p" : t;
    (CHEST[m] ??= []).push({
      x: w + n - 5,
      y: 3,
      fl: "outcrop_" + m,
      it: { [m === "field1" ? "wildherb" : "shard"]: 2 },
    });
    g[3][w + n - 5] = t;
    return [m, w + n - 1, y, w + n - 2, y];
  }
  const origins = [
    extend("field1", 10, "T", ".", 18),
    extend("desert", 9, "C", "s", 17),
    extend("snow1", 14, "o", "I", 16),
    extend("under1", 20, "#", "m", 16),
    ["camp", 0, 10, 1, 10],
    null,
    null,
    extend("abyss1", 10, "#", "e", 16),
  ];
  const regions = [
    [
      "アルヴァ",
      "翠風の大草原 青帆の港ミナト 風車と花の丘 湖底の水門 ひつじ飼いの村 滝裏の水晶洞 妖精の森 樹海の石廊 牧童の抜け穴 大樹の聖域 湖畔の宝物庫",
      "slime bee frog kinoko snake rabbit sheep mandrake fairy",
      "elf",
      "大樹の守り手",
      "風切り杉",
      "森の大工",
      "丘の西で滝の奥に水晶が光る。",
    ],
    [
      "サハリア",
      "黄金の大砂丘 香辛料の交易都市 月のオアシス 古王のピラミッド 水売りの町 蛇神の地下水脈 化石の砂海 砂に沈んだ王宮 盗賊団の隠れ家 太陽の祭壇 砂時計の金庫",
      "cactus mummy beetle spider gaikotsu snake dino mimic thief",
      "dragon",
      "砂海の番竜",
      "琥珀の砂",
      "香辛料商",
      "砂漠を潤す水はオアシスの西から流れてくる。",
    ],
    [
      "フロスティア",
      "霜花の大雪原 湯けむり温泉街 鏡の凍結湖 氷河の裂け目 雪だるまの村 青氷の隠し湯 星見の雪山 氷晶の神殿 白狼の巣 オーロラの峰 星降る氷室",
      "penguin wolf snowman bear fox rabbit owl yukionna santa",
      "yukionna",
      "冬夜の精霊",
      "白銀の氷晶",
      "雪の飼育員",
      "凍結湖の西、氷の下に温泉がある。",
    ],
    [
      "ヴォルガ",
      "火口の高原 鉄の港と大鍛冶場 赤熱の火山 黒鉄の鉱山 ドワーフ地下都市 地底湖の鉱脈 竜の生息地 古代の機械都市 水晶の隠し洞 竜王の炉心 歯車の宝物殿",
      "flame golem beetle mandrake dragon dino cyclops gargoyle oni",
      "dragon",
      "溶岩の古竜",
      "浮遊鉱石",
      "飛空艇技師",
      "鉱山の東で岩を砕くと水晶が光る。",
    ],
    [
      "グリムヘイム",
      "赤月の荒野 廃都の船着場 呪われた枯れ森 黒薔薇の砦 魔王城下の隠れ里 夜泣きの泉 沈黙の毒沼 巨人の墓地 地下牢の隠し路 失われた玉座 黒き王の霊廟",
      "zombie obake vampire bat werewolf gargoyle devil eyeball necromancer",
      "vampire",
      "廃都の吸血公",
      "黒曜の煉瓦",
      "種を守る人",
      "夜だけ枯れ森の西で泉の歌が聞こえる。",
    ],
    [
      "蒼海諸島",
      "潮騒の群島 真珠の港コーラル 潮引きの無人島 海賊のアジト 人魚の王国 宝島の入江 珊瑚礁の浅瀬 海底神殿 沈没船の船倉 大渦の祭壇 海王の黄金庫",
      "crab octopus jelly fish turtle kappa kaizoku frog captain",
      "octopus",
      "深海の大蛸",
      "虹色真珠",
      "海図職人",
      "海賊のアジトの東に船が沈んでいる。",
    ],
    [
      "天空浮遊群島",
      "雲海の庭園 飛空艇の造船街 虹の架け橋 風読みの塔 天翼の村 雲の奥の庵 白亜の空中庭園 古代文明の遺跡 彗星の隠れ家 天空城 星詠みの書庫",
      "pegasus unicorn fairy owl tenshi dragon tengu jelly magicgirl",
      "pegasus",
      "天駆ける翼",
      "天絹",
      "星の織り手",
      "風読みの塔の東に彗星が落ちてきた。",
    ],
    [
      "深淵世界",
      "星蝕の裂け目 宵闇の避難港 紫炎の氷湖 反転する迷宮 夢渡りの集落 深淵の裏庭 虚ろな星の森 忘却の回廊 幽霊船の墓場 奈落の心臓 白夜の武器庫",
      "devil tengu oni eyeball dino gargoyle dragon necromancer cyclops",
      "reaper",
      "時喰いの影",
      "宵闇の結晶",
      "夜の鍛冶師",
      "心臓の東に伝説の武器が眠る。",
    ],
  ].map(([name, names, pool, boss, title, material, worker, rumor], r) => ({
    r,
    name,
    names: names.split(" "),
    pool: pool.split(" "),
    boss: K[boss],
    title,
    material,
    worker,
    rumor,
  }));
  const lev = [2, 11, 22, 36, 50, 16, 48, 75],
    dims = [
      [56, 52],
      [26, 22],
      [42, 38],
      [36, 32],
      [26, 22],
      [27, 25],
      [44, 40],
      [38, 34],
      [27, 25],
      [34, 32],
      [28, 26],
      [64, 54],
      [36, 26],
    ];
  function build(region, i) {
    let { r } = region,
      m = id(r, i),
      [w, h] = dims[i],
      cx = w >> 1,
      cy = h >> 1,
      q = KingdomArt.seed(32181 + 411 * r + 23 * i),
      roll = (n) => F(q() * n);
    let cave = [3, 5, 7, 8, 9, 10].includes(i),
      town = i === 1 || i === 4 || i === 12,
      ocean = i === 11,
      wall = cave || ocean ? "#" : "TCo#KTT#"[r],
      floor = cave ? "m" : ".sIme..e"[r];
    let g = Array.from({ length: h }, (_, y) =>
      Array.from({ length: w }, (_, x) =>
        !y || !x || x === w - 1 || y === h - 1 || cave ? wall : floor,
      ),
    );
    MAPS[m] = {
      n: ocean ? "蒼海航路" : region.names[i],
      g,
      bgm: town ? "town" : cave ? "dungeon" : MAPS.field1.bgm,
      wx: -1,
    };
    NPC[m] = [];
    CHEST[m] = [];
    GATH[m] = [];
    WARP[m] = [];
    let keep = [],
      v = (zones[m] = {
        m,
        w,
        h,
        r,
        i,
        cx,
        cy,
        g,
        q,
        roll,
        cave,
        town,
        ocean,
        wall,
        region,
        keep,
      });
    function rect(x, y, a, b, t) {
      for (let u = max(x, 1); u < min(w - 1, x + a); u++)
        for (let j = max(y, 1); j < min(h - 1, y + b); j++) g[j][u] = t;
    }
    function blob(x, y, a, b, t) {
      for (let j = -b; j <= b; j++)
        for (let k = -a; k <= a; k++)
          if ((k * k) / a / a + (j * j) / b / b < 0.86 + q() * 0.27)
            rect(x + k, y + j, 1, 1, t);
    }
    function path(x, y, a, b, t = cave ? floor : "p", l = 2) {
      let n = max(A(x - a), A(y - b), 1);
      for (let j = 0; j <= n; j++)
        rect(R(x + ((a - x) * j) / n), R(y + ((b - y) * j) / n), l, l, t);
    }
    if (cave) {
      let rooms = [];
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 3; k++) {
          let x = F(((k + 0.5) * w) / 3) + roll(3) - 1,
            y = F(((j + 0.5) * h) / 3) + roll(3) - 1,
            a = 3 + roll(3),
            b = 3 + roll(3);
          rooms.push([x, y]);
          if ((r + i) % 2) blob(x, y, a, b, floor);
          else rect(x - a, y - b, a * 2, b * 2, floor);
        }
      let order = roll(2)
        ? [0, 3, 6, 7, 4, 1, 2, 5, 8]
        : [2, 1, 0, 3, 4, 5, 8, 7, 6];
      for (let k = 1; k < 9; k++)
        path(...rooms[order[k - 1]], ...rooms[order[k]]);
      for (let k of [1, 3, 4, 5, 7]) path(...rooms[k], cx, cy);
      if (i === 9) rect(cx - 5, cy - 5, 11, 11, "f");
    } else if (town) {
      rect(1, cy, w - 2, 2, "p");
      rect(cx, 6, 2, h - 7, "p");
      rect(3, cy - 2, w - 6, 6, "p");
      for (let x of [5, w - 6])
        for (let y of [cy - 4, cy + 7]) rect(x - 1, y - 2, 3, 3, "h");
      rect(cx - 2, 2, 5, 4, "h");
      for (let j = 1; j < h - 1; j++)
        for (let x of [1, w - 2])
          if (j % 5 !== 0 && A(j - cy) > 1) rect(x, j, 1, 1, wall);
    } else if (!ocean) {
      for (let a = 0; a < (w * h) / 90; a++)
        blob(roll(w), roll(h), 2 + roll(4), 1 + roll(4), wall);
      for (let a = 0; a < 5; a++)
        blob(
          3 + roll(w - 6),
          3 + roll(h - 6),
          2 + roll(4),
          2 + roll(4),
          [3, 4, 7].includes(r) ? "#" : "~",
        );
      let axis = (r + i) % 2;
      for (let j = 1; j < (axis ? w : h) - 1; j++) {
        let z = R(
          (axis ? h : w) * 0.32 +
            sin(j * 0.22 + i) * 3 +
            cos(j * 0.1 + r) * 1.4,
        );
        for (let k = 0; k < 3; k++)
          rect(axis ? j : z + k, axis ? z + k : j, 1, 1, "~");
      }
      let ring = [
        [7, 8],
        [cx - 3, 6],
        [w - 8, 8],
        [w - 6, cy + 3],
        [w - 9, h - 7],
        [cx + 2, h - 6],
        [6, h - 8],
        [5, cy - 2],
      ];
      for (let j = 0; j < 8; j++)
        path(...ring[j], ...ring[(j + 1) % 8], floor, 3);
      rect(cx - 5, cy - 4, 11, 9, floor);
      if (i === 0) rect(cx - 2, cy - 5, 5, 4, "h");
    }
    v.gate = (d) => {
      let [x, y, dx, dy] = {
        n: [town ? 9 : cx, 0, 0, 1],
        s: [cx, h - 1, 0, -1],
        w: [0, cy, 1, 0],
        e: [w - 1, cy, -1, 0],
      }[d];
      let a = x + dx,
        b = y + dy;
      if (town) {
        path(a, b, a, cy);
        path(a, cy, cx, cy);
      } else {
        let u = dx
            ? F((a + cx) / 2)
            : i === 0 && dy > 0
              ? cx + 5
              : cx + roll(9) - 4,
          j = dx ? cy + roll(9) - 4 : F((b + cy) / 2);
        path(a, b, u, j);
        path(u, j, cx, cy);
      }
      keep.push([a, b]);
      return [m, x, y, a, b];
    };
    Object.assign(v, { rect, blob });
    return v;
  }
  function link([m, x, y, tx, ty], [n, a, b, u, v], kind = "road") {
    MAPS[m].g[y][x] = MAPS[n].g[b][a] = "S";
    WARP[m].push({ x, y, to: n, tx: u, ty: v, kind });
    WARP[n].push({
      x: a,
      y: b,
      to: m,
      tx,
      ty,
      kind: kind === "sea" ? "port" : "return",
    });
  }
  for (let z of regions) {
    let r = z.r;
    for (let i = 0; i < 11; i++) build(z, i);
    let gate = (a, d, b, k, kind) =>
      link(get(r, a).gate(d), get(r, b).gate(k), kind);
    if (origins[r]) link(origins[r], get(r, 0).gate("w"));
    gate(0, "s", 1, "n");
    gate(0, "n", 2, "s");
    gate(0, "e", 3, "w");
    gate(1, "e", 4, "w", "bridge");
    gate(2, "w", 5, "e", "falls");
    gate(2, "n", 6, "s");
    gate(6, "e", 4, "n");
    gate(6, "n", 7, "s");
    gate(3, "n", 7, "e");
    gate(3, "e", 8, "w", "rock");
    gate(7, "n", 9, "s");
    gate(9, "e", 10, "w", "seal");
  }
  link(["village", 0, 9, 1, 9], get(0, 1).gate("w"));
  link(get(3, 1).gate("w"), get(6, 1).gate("w"), "sky");
  const sea = build(regions[5], 11),
    ports = [
      [13, 21],
      [46, 35],
      [40, 7],
      [53, 18],
      [10, 42],
      [30, 26],
    ];
  ports.forEach(([x, y], r) => {
    sea.blob(x - 3, y - 3, 4, 3, "#");
    sea.rect(x - 1, y, 3, 3, ".");
    link(get(r, 1).gate("s"), [sea.m, x, y, x, y + 1], "sea");
  });
  for (let [x, y] of [
    [6, 10],
    [28, 40],
    [47, 28],
    [31, 13],
    [56, 44],
    [20, 33],
  ])
    sea.blob(x, y, 3, 2, "#");
  const goods = [
    "wildherb",
    "spice",
    "silverore",
    "mithrilore",
    "shard",
    "pearl",
    "gem",
    "biggem",
  ];
  function populate(v) {
    let {
      m,
      g,
      w,
      h,
      cx,
      cy,
      r,
      i,
      region: z,
      town,
      cave,
      keep,
      roll,
      wall,
    } = v;
    let queue = [[cx, cy]],
      seen = new Set([cy * w + cx]);
    for (let [x, y] of queue)
      for (let [dx, dy] of Object.values(DIR)) {
        let a = x + dx,
          b = y + dy,
          k = b * w + a;
        if (
          a < 0 ||
          a >= w ||
          b < 0 ||
          b >= h ||
          seen.has(k) ||
          TCH[g[b][a]][1]
        )
          continue;
        seen.add(k);
        queue.push([a, b]);
      }
    for (let y = 1; y < h - 1; y++)
      for (let x = 1; x < w - 1; x++)
        // Only close unreachable floor. Lakes, rivers and house walls already have collision.
        if (!TCH[g[y][x]][1] && !seen.has(y * w + x)) g[y][x] = wall;
    if (!cave) WARPOK[m] = 1;
    if (v.ocean) {
      MAPS[m].enc = {
        r: 1,
        pool: ["fish", "crab", "octopus", "jelly", "turtle"],
        lv: [14, 21],
        grp: [1, 2],
        hm: 1.12,
        am: 1.15,
        t: ".",
        rate: 0.04,
      };
      FISH[m] = FISH.field1;
      return;
    }
    function spot(a, b, road = false) {
      for (let d = 0; d < max(w, h); d++)
        for (let y = max(2, b - d); y <= min(h - 3, b + d); y++)
          for (let x = max(2, a - d); x <= min(w - 3, a + d); x++) {
            if (
              A(x - a) + A(y - b) !== d ||
              (!road && g[y][x] === "p") ||
              keep.some(([u, j]) => A(u - x) + A(j - y) < 3)
            )
              continue;
            if (
              ![-1, 0, 1].every((u) =>
                [-1, 0, 1].every((j) => !TCH[g[y + j][x + u]][1]),
              )
            )
              continue;
            if ((x % 4 === 0 || x % 4 === 3) && (y % 4 === 0 || y % 4 === 3))
              continue;
            keep.push([x, y]);
            return { x, y };
          }
      throw Error("No placement " + m);
    }
    function node(x, y, c, t, n, data = {}) {
      NPC[m].push({ ...spot(x, y, true), c, t, n, ...data });
    }
    let tier = [0, 1, 1, 2, 3, 1, 3, 4][r];
    if (town) {
      TOWNS[m] = 1;
      WINGD[m] = [cx, cy + 1];
      keep.push(WINGD[m]);
      node(5, cy - 3, K.nurse, "inn", "宿のおかみ", { price: 15 + lev[r] * 2 });
      node(w - 6, cy - 3, K.maid, "shop", "市の商人", {
        list: [
          "potion",
          "hipotion",
          "ether",
          "revive",
          "wing",
          "salt",
          "spice",
          r % 2 ? "silverore" : "wildherb",
        ],
      });
      node(5, cy + 8, K.bard, "tavern", "旅の吟遊詩人");
      node(
        cx + 3,
        cy,
        [
          K.captain,
          K.dancer,
          K.santa,
          K.dwarf,
          K.kishi,
          K.kaizoku,
          K.pilot,
          K.miko,
        ][r],
        "voyager",
        i === 1 ? "港の案内役" : "支部の世話役",
        { job: i === 1 ? "dock" : "branch" },
      );
      node(w - 6, cy + 8, K.farmer, "talk", "旅の商人", {
        text: [v.border?.rumor || z.rumor],
      });
      if (v.border)
        node(
          20,
          cy + 2,
          [K.cook, K.dancer, K.santa, K.blacksmith, K.miko][r],
          "voyager",
          "橋守の依頼",
          { job: "keeper" },
        );
    } else {
      let lo =
        lev[r] + [0, 0, 1, 3, 0, 2, 4, 5, 5, 7, 8][i] * (r === 7 ? 2 : 1);
      MAPS[m].enc = {
        r: tier,
        lv: [lo, min(lo + 4, 100)],
        rate: cave ? 0.064 : 0.044,
        t: ".msIfep",
        hm: 1.05 + r * 0.035,
        am: 1.05 + r * 0.028,
        pool: Array.from({ length: 5 }, (_, k) => z.pool[(i * 2 + k) % 9]),
        grp: r ? [1, 2, 2, 3] : [1, 1, 2],
      };
      if (i === 0)
        node(cx - 3, cy + 1, K.explorer, "talk", "測量士", {
          text: [
            "北に原野、南に町、東に迷宮。北の原野にいる" +
              z.worker +
              "を助けよう。",
            z.rumor,
          ],
        });
      if (i === 2)
        node(
          cx + 1,
          cy - 1,
          [
            K.blacksmith,
            K.dancer,
            K.santa,
            K.dwarf,
            K.bard,
            K.captain,
            K.pilot,
            K.miko,
          ][r],
          "voyager",
          z.worker,
          { job: "rescue", hide: "settler" + r },
        );
      if (i === 7)
        node(cx - 1, cy - 1, -1, "voyager", "古代の碑文", { job: "rune" });
      if (i === 6)
        node(cx + 2, cy, K.fairy, "voyager", "空を読む妖精", { job: "omen" });
      if (i === 9)
        node(cx, cy - 2, z.boss, "voyager", z.title, {
          job: "giant",
          hide: "slain" + r,
        });
      if ([0, 2, 3, 6, 7].includes(i))
        node(cx - 3, cy + 4, -1, "voyager", z.material, { job: "supply" });
    }
    for (
      let j = 0;
      j < (town ? 1 : [5, 8, 10].includes(i) ? 3 : i === 0 ? 4 : 2);
      j++
    ) {
      let place = spot(3 + roll(w - 6), 3 + roll(h - 6));
      CHEST[m].push({
        ...place,
        fl: "loot_" + m + "_" + j,
        ...(i === 10 && !j
          ? {
              eq: [
                "steel_sword",
                "silver_sword",
                "mithril_armor",
                "dragon_sword",
                "moon_staff",
                "sage_staff",
                "holy_armor",
                "arch_staff",
              ][r],
            }
          : j % 2
            ? { g: 60 + lev[r] * 7 + i * 11 }
            : { it: { [j === 2 ? "megaether" : goods[r]]: i === 5 ? 3 : 1 } }),
      });
    }
    if (!town) {
      for (let j = 0; j < (cave ? 3 : 6); j++)
        GATH[m].push({
          ...spot(4 + roll(w - 8), 4 + roll(h - 8)),
          t: "gather",
          kind: ["herb", "ore", "crystal"][(i + j + r) % 3],
          tier: min(3, tier),
          key: m + "_" + j,
          c: -1,
        });
      if (![3, 4, 7].includes(r)) FISH[m] = r === 1 ? FISH.desert : FISH.field1;
    }
  }
  // Border towns sit on new branches. Existing town exits use border walls
  // within already walkable survey sectors, so previous sector IDs stay valid.
  const crossings = [
    [
      "水車の宿場ルッカ",
      "西の森から運んだ材木で水車を組んだよ。東の橋はサハリアへ。",
    ],
    [
      "月砂の織物市",
      "昼に砂を払って、夜の涼しいうちに布を織るんだ。東は雪の国。",
    ],
    [
      "白樺の湯宿",
      "温かい湯を水路に流すから、雪の日でも水車が回るんだ。東は火の国だよ。",
    ],
    [
      "熔岩の鍛冶町",
      "浮遊鉱石は赤熱の火山にあるよ。東へ渡るなら魔族の砦に気をつけて。",
    ],
    ["月影の呪われた村", "魔王の呪いが解けたら、橋の先に星の道が戻るんだ。"],
  ];
  for (let [r, [name, rumor]] of crossings.entries()) {
    let region = regions[r],
      next = r === 4 ? 7 : r + 1;
    region.names[12] = name;
    let v = build(region, 12);
    v.border = { next, rumor };
    for (let y = 1; y < v.h - 1; y++)
      v.rect(23, y, 3, 1, y === v.cy || y === v.cy + 1 ? "p" : "~");
    const town = get(r, 4),
      dest = get(next, 4);
    link([town.m, 25, 11, 24, 11], v.gate("w"), "crossing");
    link(v.gate("e"), [dest.m, 13, 21, 13, 20], "border");
    WARP[dest.m].at(-1).kind = "crossing";
    FISH[v.m] = r === 1 ? FISH.desert : FISH.field1;
  }
  for (let v of Object.values(zones)) populate(v);
  // Extend the view south of the original quay. No walkable cells or event IDs move.
  const coast = [
    ["funa", 35, 42],
    ["koi", 25, 32],
    ["eel", 25, 28],
    ["pearl", 15, 17],
  ];
  for (let r = 0; r < ports.length; r++) {
    const v = get(r, 1);
    v.quay = v.h - 1;
    v.g[v.quay] = Array.from({ length: v.w }, (_, x) =>
      x === v.cx ? "S" : "~",
    );
    for (let i = 0; i < 3; i++) v.g.push(Array(v.w).fill("~"));
    v.h = v.g.length;
    FISH[v.m] = coast;
  }
  for (const i of [0, 2, 6]) FISH[id(5, i)] = coast;
  return Object.assign(api, { regions, lev, ports, sea, goods, origins });
})();
