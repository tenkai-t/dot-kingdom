/* Star lanterns · Dot Kingdom field cast. One 32×32 pixel grid per world tile. */
const FieldArt = ((player) => {
  "use strict";
  const K = "#211c37",
    PI = Math.PI,
    tau = PI * 2,
    { cos, sin, round, abs, floor, sqrt } = Math;
  const p = {
    k: K,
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
      for (let i = 0; i < row.length; ) {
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
  const both = [-1, 1];
  const catalog = [
    [2, "mahoutsukai", "魔法使い", "星降りの杖", 1.35, "JVZ", "ALUw", "Vc"],
    [3, "kishi", "騎士", "蒼天の盾", 1.48, "BAL", "dbau", "cC"],
    [6, "yumitsukai", "弓使い", "風切りの矢", 1.64, "GeT", "baoX", "eE"],
    [4, "ninja", "忍者", "流星手裏剣", 1.92, "IJV", "kNAL", "VZ"],
    [20, "dwarf", "ドワーフ", "大地割り", 1.38, "baY", "baoY", "eT"],
    [21, "samurai", "サムライ", "紅葉一閃", 1.55, "vRh", "kNAL", "aY"],
    [22, "witch", "魔女", "三日月の魔法", 1.38, "DVZ", "DqPF", "VZ"],
    [45, "elf", "エルフ", "森の祝福", 1.42, "GeE", "mYgy", "eT"],
    [63, "bard", "吟遊詩人", "旅立ちの旋律", 1.53, "GSc", "baou", "cC"],
    [34, "king", "王様", "王家の紋章", 1.22, "vrh", "ALUw", "cC"],
    [59, "rabbit", "ウサギ", "月への跳躍", 1.85],
    [18, "kinoko", "キノコ", "虹色の胞子", 1.53],
    [26, "bat", "コウモリ", "月夜の音波", 1.74],
    [14, "obake", "おばけ", "鬼火の輪", 1.26],
    [48, "wolf", "オオカミ", "銀月の遠吠え", 1.64],
    [25, "goblin", "ゴブリン", "石つぶて", 1.64],
    [49, "mimic", "ミミック", "宝箱の一噛み", 1.36],
    [29, "golem", "ゴーレム", "水晶の鉄拳", 1.04],
    [81, "ogre", "オーガ", "巨岩砕き", 1.16],
    [9, "maou", "魔王", "宵闇の翼", 1.13],
  ].map(([id, key, name, skill, rate, fabric, hair, eyes], i) => ({
    id,
    key,
    name,
    skill,
    rate,
    fabric,
    hair,
    eyes,
    group: i < 10 ? 0 : 1,
  }));
  // Starlit costumes. Colors run from shadow to highlight. Gear and motion belong to the species.
  const wardrobe = {
    5: "vrh kNAL cC cutlass sash 潮風の一閃",
    7: "LUw dbau aY pan apron ふわふわオムレツ",
    8: "ALw kNAL cC flag tank 星への一歩",
    10: "IGT GSeT qP bone torn 亡者の手",
    11: "LUw mYgy cC harp long robe wings 天上の調べ",
    17: "ALU ALUw VZ bone rib 骨の舞",
    24: "GSe dbou eE dagger mask 藤色の煙幕",
    30: "tvr KJVL rP glass cape 真紅の契り",
    31: "LUw ALUw eE flask coat 星屑の実験",
    32: "Gey bmou aY rake apron 豊穣の芽",
    33: "vrh kNAL vq fan long robe 紅白の祈り",
    35: "QqP NVZl eE veil long robe 花びらの舞",
    36: "bmX mYgy cC rope sash 投げ縄",
    37: "baY baou aY axe fur 岩砕き",
    38: "mYX bmou eE lens pack 遺跡調査",
    39: "QPw DqPF Ge firstaid long apron 花の手当て",
    40: "VcC tvRh VZ clubs coat 虹色ジャグリング",
    41: "QqP DqPF VZ star long robe 星のリボン",
    42: "KAL kNAL gY claw fur 銀の爪",
    43: "INV ALUw qP scythe robe 冥界の刃",
    44: "BcC moXy cC punch cape 流星拳",
    46: "tvR NVZl rY fork wings 紅蓮の炎",
    60: "BcC ALUw cC lance plate 飛竜突き",
    61: "kNA ALUw VZ dagger mask 影走り",
    62: "IVZ NVZl qP orb robe 魂の灯火",
    64: "vRY kNAL aY punch sash 気功の一撃",
    65: "BJL dbau cC baton coat 星の合図",
    66: "vRY kNAL cC spray tank 放水",
    67: "bmY baou eE plane sash 紙飛行機",
    68: "IAL dbou cC book pack 知恵のひらめき",
    69: "baY ALUw aY hammer apron 星鉄の鍛錬",
    70: "ALw mYgy Ge lance long wings plate 光の槍",
    71: "cCl kJAL cC flake long robe 雪の結晶",
    72: "GeT GSeE gY cucumber shell 水の輪",
    73: "NKV ALUw rY leaf wings 山の突風",
    74: "vrh NVZl gY club fur 雷の一撃",
    75: "tvh kNAL cC sabre cape 大海の号令",
    76: "vRh ALUw cC gift coat 星の贈り物",
    77: "eTE DqPF Ge wand long wings robe 妖精の花粉",
    78: "INL ALUw cC tea long apron お茶の時間",
    79: "DqP kNVZ qP kunai sash long 花影手裏剣",
    80: "moY baou qP club fur 大地の震動",
    100: "vRh baoX aY bread apron child 焼きたてパン",
    101: "BcC dbau eE kite pack child 風の凧",
  };
  const wild = {
    12: "星のレーザー",
    15: "ねこパンチ",
    19: "笹の舞",
    27: "氷すべり",
    28: "大跳躍",
    47: "虹の角",
    50: "銀糸の網",
    52: "蜜のしずく",
    53: "墨の煙幕",
    54: "火の粉の渦",
    55: "包帯の舞",
    56: "花のとげ",
    57: "雪つぶて",
    58: "はばたき",
    82: "天空の羽",
    83: "森の力",
    84: "砂けむり突進",
    85: "綿雲の夢",
    86: "夜空の羽音",
    87: "波のしずく",
    88: "はさみ打ち",
    89: "甲羅の守り",
    90: "石翼の咆哮",
    91: "大地の歌",
    92: "角の突進",
    93: "七つ星の舞",
    94: "水光の傘",
    95: "魔眼の光",
    96: "太古の息吹",
    97: "きつね火",
    98: "お手",
    99: "ひまわりの種",
  };
  const roster = [
    [0, "yuusha", "勇者"],
    [1, "hime", "お姫様"],
    [2, "mahoutsukai", "魔法使い"],
    [3, "kishi", "騎士"],
    [4, "ninja", "忍者"],
    [5, "kaizoku", "海賊"],
    [6, "yumitsukai", "弓使い"],
    [7, "cook", "コック"],
    [8, "uchuu", "宇宙飛行士"],
    [9, "maou", "魔王"],
    [10, "zombie", "ゾンビ"],
    [11, "tenshi", "天使"],
    [12, "robot", "ロボット"],
    [13, "slime", "スライム"],
    [14, "obake", "おばけ"],
    [15, "neko", "ねこ"],
    [16, "dragon", "ドラゴン"],
    [17, "gaikotsu", "ガイコツ"],
    [18, "kinoko", "キノコ"],
    [19, "panda", "パンダ"],
    [20, "dwarf", "ドワーフ"],
    [21, "samurai", "サムライ"],
    [22, "witch", "魔女"],
    [23, "priest", "僧侶"],
    [24, "thief", "盗賊"],
    [25, "goblin", "ゴブリン"],
    [26, "bat", "コウモリ"],
    [27, "penguin", "ペンギン"],
    [28, "frog", "カエル"],
    [29, "golem", "ゴーレム"],
    [30, "vampire", "ヴァンパイア"],
    [31, "scientist", "博士"],
    [32, "farmer", "農夫"],
    [33, "miko", "巫女"],
    [34, "king", "王様"],
    [35, "dancer", "踊り子"],
    [36, "cowboy", "カウボーイ"],
    [37, "barbarian", "バーバリアン"],
    [38, "explorer", "探検家"],
    [39, "nurse", "ナース"],
    [40, "clown", "ピエロ"],
    [41, "magicgirl", "魔法少女"],
    [42, "werewolf", "狼男"],
    [43, "reaper", "死神"],
    [44, "hero", "ヒーロー"],
    [45, "elf", "エルフ"],
    [46, "devil", "悪魔"],
    [47, "unicorn", "ユニコーン"],
    [48, "wolf", "オオカミ"],
    [49, "mimic", "ミミック"],
    [50, "spider", "クモ"],
    [51, "snake", "ヘビ"],
    [52, "bee", "ミツバチ"],
    [53, "octopus", "タコ"],
    [54, "flame", "ほのお"],
    [55, "mummy", "ミイラ"],
    [56, "cactus", "サボテン"],
    [57, "snowman", "雪だるま"],
    [58, "chick", "ヒヨコ"],
    [59, "rabbit", "ウサギ"],
    [60, "dragoon", "竜騎士"],
    [61, "assassin", "暗殺者"],
    [62, "necromancer", "死霊術師"],
    [63, "bard", "吟遊詩人"],
    [64, "monk", "武闘家"],
    [65, "police", "警察官"],
    [66, "firefighter", "消防士"],
    [67, "pilot", "パイロット"],
    [68, "student", "学生"],
    [69, "blacksmith", "鍛冶屋"],
    [70, "valkyrie", "ヴァルキリー"],
    [71, "yukionna", "雪女"],
    [72, "kappa", "河童"],
    [73, "tengu", "天狗"],
    [74, "oni", "鬼"],
    [75, "captain", "海賊船長"],
    [76, "santa", "サンタ"],
    [77, "fairy", "妖精"],
    [78, "maid", "メイド"],
    [79, "kunoichi", "くのいち"],
    [80, "cyclops", "サイクロプス"],
    [81, "ogre", "オーガ"],
    [82, "pegasus", "ペガサス"],
    [83, "bear", "くま"],
    [84, "pig", "ブタ"],
    [85, "sheep", "ヒツジ"],
    [86, "owl", "フクロウ"],
    [87, "fish", "サカナ"],
    [88, "crab", "カニ"],
    [89, "turtle", "カメ"],
    [90, "gargoyle", "ガーゴイル"],
    [91, "mandrake", "マンドラゴラ"],
    [92, "beetle", "カブトムシ"],
    [93, "ladybug", "テントウムシ"],
    [94, "jelly", "クラゲ"],
    [95, "eyeball", "目玉"],
    [96, "dino", "恐竜"],
    [97, "fox", "キツネ"],
    [98, "dog", "イヌ"],
    [99, "hamster", "ハムスター"],
    [100, "bakerChild", "パン屋の子"],
    [101, "villageBoy", "村の少年"],
  ];
  for (const [n, key, name] of roster) {
    if (wardrobe[n]) {
      const [fabric, hair, eyes, gear, ...detail] = wardrobe[n].split(" ");
      const skill = detail.pop();
      catalog.push({
        id: n,
        key,
        name,
        skill,
        fabric,
        hair,
        eyes,
        gear,
        detail,
        rate: [37, 43, 69, 80].includes(n)
          ? 1.21
          : [24, 61, 79, 101].includes(n)
            ? 1.88
            : 1.43 + (n % 5) * 0.06,
      });
    } else if (wild[n])
      catalog.push({
        id: n,
        key,
        name,
        skill: wild[n],
        rate: 1.26 + (n % 7) * 0.1,
      });
  }
  let outfit;
  function has(tag) {
    return outfit.detail.includes(tag);
  }

  const indexById = new Map(catalog.map((o) => [o.id, o]));
  let A,
    B,
    C,
    t,
    id,
    side,
    back,
    walk,
    cast,
    step,
    beat,
    shut,
    ph,
    act,
    hit,
    v,
    lift,
    F,
    Y,
    hero,
    girl,
    eyes;
  const steel = false;
  // The portrait layer uses the same costumes as the field. Attack time follows
  // the battle clock independently of idle animation and footfall timing.
  let duel = null;
  function renderActor(
    g,
    i,
    x,
    b,
    time,
    mode = "idle",
    dir = "front",
    pose = null,
  ) {
    duel = pose;
    const o = indexById.get(i);
    if (!o) return false;
    outfit = o;
    t = time;
    id = i;
    side = dir === "right" || dir === "left";
    back = dir === "back";
    walk = mode === "walk";
    cast = mode === "cast" && !back;
    hero = o.gear ? !has("long") : ![6, 22, 45].includes(i);
    girl = !hero;
    eyes = o.eyes;
    p.k = "#1b193e";
    p.s =
      {
        10: "#88cda5",
        17: "#e5f3fe",
        30: "#ffe7de",
        42: "#8e9bc1",
        46: "#e9b6fc",
        71: "#ffefef",
        72: "#54c693",
        73: "#ff694c",
        74: "#fa6954",
        80: "#ffbc73",
      }[i] || "#ffe2c0";
    if (o.fabric) {
      [A, B, C] = o.fabric.split("");
      for (let n = 1; n <= 4; n++) p[n] = p[o.hair[n - 1]];
    }
    step = t * tau * o.rate;
    v = walk ? sin(step) : 0;
    beat = walk ? step : ((t * tau) / 3.6) * (i % 3 === 0 ? 2 : 1);
    ph = cast ? (t % 2.4) / 2.4 : 0;
    act = pulse(ph, 0.025, 0.91);
    hit = pulse(ph, 0.28, 0.73);
    lift = walk ? -round(abs(v) * 1.6) : sin(beat * 2) > 0.65 ? -1 : 0;
    Y = lift;
    F = side ? 2 : 0;
    shut = (t + 0.55 + ((i * 0.52) % 2.48)) % 3.6 < 0.16;
    if (pose) {
      ph = pose.phase;
      cast = ph > 0;
      act = pulse(ph, 0.025, 0.91);
      hit = pulse(ph, 0.28, 0.73);
      v = pose.stride * sin(t * 25);
      shut = pose.pain > 0.34 || (!cast && shut);
      F = side ? 2 : 1;
      Y += round(pose.pain * 1.7 + pose.guard * 1.2 - abs(v) * 1.8);
    }
    G = g;
    g.save();
    g.translate(round(x), round(b));
    if (pose && o.fabric)
      g.translate(round(hit * 1.6 - pose.pain * 2 - pose.guard), 0);
    if (dir === "left") g.scale(-1, 1);
    if (o.gear) citizen();
    else if (o.fabric) human();
    else if (monsters[i]) monsters[i]();
    else wildActor();
    g.restore();
    return true;
  }
  function attach(x, b, draw) {
    G.save();
    G.translate(round(x), round(b));
    draw();
    G.restore();
  }
  function outline(col, a, b, x, y, n = 3) {
    L("k", a, b, x, y, n + 2);
    L(col, a, b, x, y, n);
  }
  function gem(x, z, c = "C") {
    diamond("k", x, z, 2, 3);
    diamond(c, x, z, 1, 2);
    R("w", x, z - 1);
  }
  function spike(x, y, i, h, src = "U", shine = "w") {
    P("k", [
      [x - 3, y + 2],
      [x - 1, y - 1],
      [x + i, y - h - 1],
      [x + 2, y - 1],
      [x + 3, y + 2],
    ]);
    L(src, x, y, x + i, y - h, 2);
    L(shine, x - 1, y - 1, x + i, y - h);
  }
  function mote(x, b, n, r, c) {
    for (let j = 0; j < n; j++) {
      let a = (j * tau) / n + t * 2,
        dx = x + r * act * cos(a),
        z = b + r * 0.56 * act * sin(a);
      if (j % 2) star(dx, z, round(2 * act), c);
      else diamond(c, dx, z, 1, round(2 * act));
    }
  }
  function sparkRing(x, z, r, c = "E") {
    for (let j = 0; j < 26; j++) {
      let a = t * 4 + (j * tau) / 26;
      R(j % 6 === 0 ? "w" : c, x + r * cos(a), z + r * 0.36 * sin(a), 2);
    }
  }
  function arc(x, z, r, c, j = 1, angle = 0) {
    if (hit < 0.03) return;
    for (let n = 0; n < 31 * hit; n++) {
      const a = angle + 0.38 - n * 0.07;
      R(n % 4 ? c : "w", x + j * r * cos(a), z + r * sin(a), 2, 2);
      if (n % 2 === 0) R("w", x + j * (r - 2) * cos(a), z + (r - 2) * sin(a));
    }
  }
  function smash(x) {
    if (hit < 0.1) return;
    const r = round(10 * hit);
    for (let j of both)
      for (let n = 0; n < 3; n++) {
        let u = x + j * (r * 0.9 + 3 * n),
          z = -1 - (5 - n) * hit * 1.5;
        diamond("b", u, z, 2, 2);
        diamond("u", u, z - 1, 1, 1);
        L(
          "y",
          x + j * 2,
          -1,
          x + j * (4 + n * 3),
          -round(hit * (8 - 2 * n)),
          1,
        );
      }
  }

  function mirror(j, cb) {
    G.save();
    G.scale(j, 1);
    cb();
    G.restore();
  }
  function pin(x, b, c = "r") {
    diamond("j", x, b, 2, 2);
    diamond("g", x, b, 1, 2);
    R(c, x, b, 1, 2);
    R("w", x - 1, b - 1);
  }
  function oval(x, b, w, h, col, bright) {
    D("k", x, b, w, h);
    D(col, x, b, w - 1, h - 1);
    if (bright) D(bright, x - 1, b - 1, w - 2, h - 2);
  }
  function box(x, b, w, h, col, hl) {
    R("k", x - 1, b - 1, w + 2, h + 2);
    R(col, x, b, w, h);
    if (hl) {
      R(hl, x, b, w);
      R(hl, x, b, 1, h);
    }
  }
  function mitt(x, b, far = false) {
    D("k", x, b, 2);
    R(far ? "m" : hero && steel ? "a" : "f", x - 1, b - 1, 3, 3);
    R(hero && steel ? "u" : "s", x - 1, b - 1, 3, 2);
    R("i", x - 1, b - 1, 2);
  }
  function boots(j) {
    const z = -round(max(0, side ? (walk ? -j * cos(step) : 0) : j * v) * 3);
    const x = side
      ? round(j * v * (steel ? 5 : 4))
      : j * (duel ? 4 + round(hit) : 3);
    R("k", x - 2, z - 7, 5, 7);
    R(A, x - 1, z - 7, 3, 5);
    R("k", x - 2, z - 3, side ? 6 : 5, 3);
    R(hero && !steel ? "b" : "A", x - 1, z - 4, 3, 3);
    R(steel ? "L" : "g", x - 1, z - 4, 3);
    R(steel ? "L" : hero ? "m" : B, x - 1, z - 2, side ? 4 : 3);
    R(steel ? "w" : "X", x - 1, z - 2);
  }
  const bangs = [
    [
      "......kk..kk...",
      "...kkk44kk3k...",
      "..k444433333kk.",
      ".k344433433333k",
      "k3433323433223k",
      "k3333233323322k",
      "k2322332123321k",
      "k2213321..1322k",
      ".11231.....122k",
      ".1.11.......11.",
    ],
    [
      "..kk...kk...kk.",
      "..k3kkk32kkk2k.",
      "kk23333433322k.",
      "k2343332222233k",
      ".k322232322122k",
      "k2321332211211k",
      "k32112321..112k",
      "k21..121....12k",
      ".1...11......1.",
    ],
    [
      "....kk...kk....",
      "..kk34kkk43kk..",
      ".k33444433323k.",
      "k3443332344333k",
      "k3333233323332k",
      "k2322333221223k",
      "k22132221.1232k",
      "k2112211...122k",
      "k1.121......12k",
      ".1.11........1.",
    ],
  ];
  const fringe = [
    [
      "k2333333343322k",
      "k3344433433333k",
      "k3333333323322k",
      "k2323323223332k",
      "k23221121.1322k",
      "k21..112...112k",
      "k2....1......1k",
    ],
    [
      "k3444344333322k",
      "k3333333233333k",
      "k3233332233322k",
      "k2323321212322k",
      "k22121..1..122k",
      "k21.1.......12k",
      "k1...........1k",
    ],
    [
      "k3334443334432k",
      "k3433333333333k",
      "k3333233323322k",
      "k2323332213322k",
      "k22113221.1232k",
      "k21..121...122k",
      "k1....1.....12k",
    ],
  ];
  function locks(H, foreground) {
    const sw = round(sin(beat * 1.26) * (walk ? 1.35 : 0.65));
    for (let j of both) {
      if ((side && j > 0) || (foreground && side)) continue;
      const x = j * (side ? 5 : 7);
      let end = girl ? Y - (steel ? 10 : 6) : Y - 13;
      if (foreground) end = Y - (girl ? 12 : 13);
      let tip = x + sw - (side ? (walk ? 6 : 3) : 0);
      if (!side) tip = min(7, max(-7, tip));
      if (!foreground) {
        L("k", x, H - 1, tip, end, 5);
        L("1", x, H - 1, tip, end, 3);
        L("2", x - 1, H, tip - 1, end - 1);
        L("3", x, H + 1, tip, end - 2);
        if (steel && girl)
          for (let q = 0; q < 4; q++) {
            let a = x + j * ((q % 2) - 1),
              b = H + 2 + q * 3;
            D("1", a, b, 2);
            D("3", a, b, 1);
            R("4", a - 1, b);
          }
      } else {
        L("1", x, H, x - j, end, 3);
        L("3", x - j, H, x - j, end - 1);
        R("4", x - j, H + 2, 1, 2);
        if (id === 45) R("l", x, H + 4, 1, 3);
        R("2", x - j, end - 1, 1, 2);
      }
    }
  }
  function crown(H) {
    if (outfit.gear) return regalia(H);
    const shift = side ? 1 : 0;
    attach(shift, H, () => {
      const band = (w, a, c, h) => {
        R("k", -w, a - 1, 2 * w + 1, 4);
        R(c, -w + 1, a, 2 * w - 1, 2);
        R(h, -w + 1, a, 2 * w - 1);
      };
      switch (id) {
        case 2:
        case 22: {
          const wiz = id === 2,
            w = wiz ? 10 : 11;
          const u = round(sin(beat * 1.5));
          const tip = wiz ? 5 : -6;
          const row = wiz
            ? [
                [-8, -2],
                [-5, -7],
                [4, -11],
                [9, -9],
                [3, -8],
                [7, -2],
              ]
            : [
                [-8, -2],
                [-2, -8],
                [-8, -11],
                [-2, -11],
                [5, -8],
                [8, -2],
              ];
          P("k", row);
          path("k", row, 2);
          P(wiz ? "J" : "N", row);
          L(wiz ? "V" : "V", -6, -4, wiz ? 2 : -2, -9, 3);
          L("Z", -5, -6, wiz ? 2 : -2, -9);
          R(wiz ? "C" : "q", -6, -5, 13, 2);
          R("y", -6, -4, 13);
          band(w, -3, wiz ? "V" : "D", wiz ? "Z" : "V");
          for (let j of both) R("k", w * j - 1, -1, 3);
          if (!back) pin(0, -3, wiz ? "C" : "q");
          if (wiz) {
            R("w", -3, -7);
            R("Z", -5, -6);
            R("y", 6, -9, 1, 2);
            D("g", 7, -7 + u, 1);
          } else {
            D("y", 3, -7, 2);
            D("N", 4, -8, 1);
            R("y", -7, -10, 1, 3);
            R("q", -7, -7 + u, 2, 2);
          }
          break;
        }
        case 3:
        case 20:
        case 21: {
          const dwarf = id === 20,
            sam = id === 21;
          if (id === 3) {
            const n = round(sin(beat * 1.5) * 1.3);
            path(
              "k",
              [
                [0, -6],
                [-1, -10],
                [-6, -10],
                [-9, -7 + n],
              ],
              5,
            );
            path(
              "v",
              [
                [0, -6],
                [-1, -10],
                [-6, -10],
                [-9, -7 + n],
              ],
              3,
            );
            path(
              "r",
              [
                [0, -8],
                [-1, -11],
                [-6, -11],
                [-9, -8 + n],
              ],
              2,
            );
            R("h", -6, -11, 5);
          }
          if (dwarf)
            for (let j of both) {
              path(
                "k",
                [
                  [j * 6, -3],
                  [j * 10, -4],
                  [j * 11, -8],
                ],
                4,
              );
              path(
                "X",
                [
                  [j * 6, -3],
                  [j * 10, -4],
                  [j * 11, -8],
                ],
                2,
              );
              R("i", j * 11, -8, 1, 3);
            }
          oval(
            0,
            -2,
            8,
            6,
            sam ? "I" : dwarf ? "b" : "A",
            sam ? "J" : dwarf ? "m" : "L",
          );
          R(sam ? "A" : dwarf ? "u" : "U", -4, -6, 6);
          R("w", -5, -5, 3);
          R(sam ? "r" : dwarf ? "Y" : "U", -1, -7, 3, 5);
          if (dwarf) {
            band(8, -3, "m", "g");
            for (let x = -6; x < 7; x += 4) R("i", x, -3);
          } else band(8, -3, sam ? "v" : "L", sam ? "r" : "w");
          for (let j of both) {
            let u = j * 7;
            box(
              u - 1,
              -1,
              3,
              6,
              sam ? "v" : dwarf ? "m" : "A",
              sam ? "r" : dwarf ? "Y" : "U",
            );
            R(sam ? "g" : dwarf ? "g" : "U", u - 1, 3, 3);
            if (sam) {
              R("k", u - 2, 1, 5);
              R("k", u - 2, 4, 5);
              if (!back) {
                L("j", 0, -2, j * 8, -8, 3);
                L("g", 0, -3, j * 8, -9, 2);
                L("y", j * 5, -7, j * 8, -9);
              }
            }
          }
          if (!back) {
            R("s", side ? 1 : -5, 0, side ? 6 : 11, 5);
            for (let j of side ? [1] : both) {
              let x = side ? 4 : j * 3;
              if (!shut) {
                R("k", x - 1, 1, 3, 3);
                R(eyes[0], x, 2, 2, 2);
                R(eyes[1], x, 3);
                R("w", x - 1, 1);
              } else R("k", x - 1, 2, 3);
              L("d", x - j, 1, x + j, 0);
            }
            if (!side) R("d", -1, 5, 2);
            pin(0, -3, sam ? "r" : dwarf ? "g" : "C");
          }
          break;
        }
        case 4: {
          D("I", -1, -4, 6, 3);
          R("V", -5, -5, 4);
          band(8, -3, "J", "V");
          if (!back) {
            box(-4, -4, 8, 3, "A", "U");
            R("U", -3, -3, 6);
            R("J", 0, -3, 2);
            R("k", -6, 4, 13, 3);
            R("I", -6, 4, 12, 2);
            R("J", -5, 4, 7);
            R("r", -5, 6, 10);
          }
          break;
        }
        case 6:
        case 63: {
          let bard = id === 63;
          P("k", [
            [-9, -3],
            [-6, -7],
            [2, -9],
            [8, -5],
            [9, -2],
            [-8, -1],
          ]);
          P(bard ? "G" : "#28675d", [
            [-8, -3],
            [-6, -6],
            [2, -8],
            [7, -5],
            [8, -3],
          ]);
          R(bard ? "T" : "#6bc47f", -5, -6, 6);
          band(8, -3, "G", bard ? "Y" : "e");
          if (bard) {
            R("k", 5, -4, 5, 3);
            R("T", 5, -4, 4);
          } else {
            R("k", -10, -3, 4, 3);
            R("S", -9, -3, 5);
          }
          outline(bard ? "r" : "y", -5, -3, -9, -9, 2);
          L(bard ? "h" : "w", -6, -5, -9, -9);
          R(bard ? "R" : "w", -9, -7, 2);
          pin(-5, -3, bard ? "g" : "e");
          break;
        }
        case 45: {
          for (let j of both) {
            P("k", [
              [6 * j, 4],
              [11 * j, -1],
              [12 * j, -4],
              [6 * j, -2],
            ]);
            L("s", j * 7, 1, j * 10, -2, 2);
            L("i", j * 7, 0, j * 11, -3);
            R("g", j * 8, 1, 1, 3);
            R("E", j * 8, 4);
            L("j", 0, -2, j * 6, -4, 2);
            L("y", 0, -3, j * 6, -5);
            R("e", j * 5, -5, 2, 2);
            R("E", j * 5, -6);
          }
          pin(0, -2, "e");
          break;
        }
        case 34: {
          art(
            [
              ".......k.......",
              "..kk..kgk..kk..",
              "..kgkkgygkkgk..",
              "kkgygkgygkgygkk",
              "kygyggywyggygyk",
              "kggrggCCCggrggk",
              "kyggggClCggggyk",
              ".kjggggCggggjk.",
              ".kyyyyyyyyyyyk.",
              "..kkkkkkkkkkk..",
            ],
            -7,
            -11,
          );
          for (let j of both) {
            R("y", j * 6, -6);
            R("g", j * 6, -8);
          }
          break;
        }
      }
      if (!back && (id === 2 || id === 20 || id === 34)) {
        let h = id === 20 ? 6 : 5;
        for (let j of both) {
          let x = side && j < 0 ? -3 : j * 4;
          L("k", x, 5, F + j, 5 + h, 5);
          L("2", x, 5, F + j, 5 + h, 3);
          L("3", x, 4, F + j, 4 + h, 2);
          L("4", x, 4, F + j, 5);
          R("4", x, 7, 1, 2);
          if (id === 20) R("g", j * 2 + F, 10, 2);
        }
        R("f", F - 1, 4, 3, 2);
        R("s", F - 1, 4, 2);
        R("d", F - 1, 6, 2);
      }
    });
  }

  function top() {
    const H = Y - (girl ? 22 : 21);

    D("k", 0, H, 8, 7);
    R("k", -7, H, 15, 6);
    D("1", 0, H - 1, 7, 6);
    D("3", -1, H - 2, 6, 4);
    if (!back) {
      let x = F;
      D("f", x, H + 1, 6, 5);
      R("s", x - 5, H - 1, 11, 6);
      R("s", x - 4, H + 5, 9);
      R("s", x - 2, H + 6, 5);
      R("i", x - 2, H + 4, 4);
      if (!side) {
        art(hero ? bangs[id % 3] : fringe[id % 3], -7, H - (hero ? 7 : 5));
        if (!hero) locks(H, true);
      } else {
        art(
          hero ? bangs[id % 3].slice(0, 5) : fringe[id % 3].slice(0, 3),
          -7,
          H - (hero ? 7 : 5),
        );
        D("1", -3, H + 1, 4, 5);
        D("2", -3, H - 1, 4, 5);
        D("3", -3, H - 2, 4, 4);
        L("1", 0, H - 2, 2, H + 1, 3);
        L("3", 0, H - 4, 3, H, 2);
        L("2", 3, H - 3, 7, H, 3);
        L("3", 3, H - 4, 7, H - 1, 2);
        D("f", -1, H + 2, 1, 2);
        R("s", -2, H + 1, 2, 2);
        R("4", -4, H - 4, 3);
      }
      const wink = shut || (id === 2 && act > 0.6) || (girl && act > 0.5);
      const e = H + 1;
      const colors =
        eyes || (hero ? ["c", "C"] : girl ? ["G", "T"] : ["V", "Z"]);
      for (let j of side ? [1] : both) {
        const u = side ? 5 : (j < 0 ? -4 : 2) + (duel ? 1 : 0);
        if (wink) {
          R("d", u, e + 1, 3);
          if (act > 0.35) R("d", u + j, e);
        } else {
          R("k", u, e, 3, 3);
          R("k", u + (j < 0 ? -1 : 1), e, 3);
          R(colors[0], u + (j < 0 ? 1 : 0), e + 1, 2, 2);
          R("w", u, e);
          if (!steel || !hero) {
            R(colors[1], u + 1, e + 2);
            R("k", u + (j < 0 ? 2 : 0), e + 1);
          }
          if (steel && hero) {
            L("k", u - j, e - 1, u + j, e - 2);
            R("w", u, e);
            R("C", u + 1, e + 2);
          }
        }
        if (!hero) R("#ff9c8b", u + (j < 0 ? -1 : 1), H + 4, 2);
      }
      if (!side) {
        R(hero ? "d" : "#ad4b56", duel ? 0 : -1, H + 5, 2);
        if (act > 0.62 && hero) R("v", 0, H + 6);
      }
    } else {
      if (!hero) {
        for (let i = -2; i <= 2; i++) {
          const x = i * 3,
            end =
              Y -
              (girl ? 6 : 11) +
              floor(sin(beat + i)) -
              (abs(i) === 2 ? 1 : 0);
          const tip = x + round(sin(beat + i * 0.4) * (walk ? 1.6 : 0.75));
          L("k", x, H, tip, end, 4);
          L("2", x, H - 1, tip, end - 1, 3);
          L("3", x - 1, H - 2, tip - 1, end - 3);
          R("4", x - 1, H + 1, 2);
        }
      } else
        for (let i = -2; i < 3; i++) {
          let q = i * 3;
          L("2", q, H, q - 1, H + 4 - abs(i % 2), 2);
          R("1", q - 1, H + 5 - abs(i % 2));
        }
      R("4", -4, H - 4, 4);
      R("4", 2, H - 3, 2);
    }
    crown(H);
    if (back && !hero) {
      for (let j of both) diamond(girl ? "C" : "U", j * 2, H + 4, 3, 2);
      pin(0, H + 4, steel ? "g" : "C");
    }
  }

  function mantle() {
    const len = id === 34 ? 15 : id === 3 ? 14 : id === 45 ? 13 : 11;
    let colors = {
      3: ["v", "r", "h"],
      34: ["M", "r", "h"],
      45: ["G", "e", "T"],
      63: ["G", "c", "C"],
    }[id] || [A, B, C];
    for (let k = 0; k < len; k++) {
      let f = k / (len - 1),
        x = round(
          f *
            ((side ? (walk ? -7 : -3) : 0) + sin(beat * 1.5 - k * 0.32) * 1.3),
        );
      const z = Y - 16 + k,
        w = round((side ? 4 : 5) + f * (id === 34 ? 5 : 4));
      R("k", x - w, z, 2 * w + 1, 2);
      R(colors[0], x - w + 1, z, w * 2 - 1);
      R(colors[1], x - w + 2, z, w * 2 - 4);
      R(colors[2], x - w + 2, z, 2);
      R(colors[0], x + 2, z);
      if (k === len - 2) R(id === 34 ? "w" : "g", x - w + 1, z, w * 2 - 1);
    }
    if (back) pin(0, Y - 10, "C");
  }
  function torso() {
    const robe = [2, 22, 34, 45].includes(id),
      armor = [3, 20, 21].includes(id);
    if (robe) {
      for (let n = 0; n < 14; n++) {
        const z = Y - 16 + n,
          m = n / 13,
          x = round(m * ((side ? -2 : 0) + sin(beat - n * 0.3))),
          w = round(4 + m * m * 4);
        R("k", x - w, z, 2 * w + 1, 2);
        R(A, x - w + 1, z, 2 * w - 1);
        R(B, x - w + 2, z, 2 * w - 3);
        const d = round(m * 3);
        R(id === 22 ? "D" : "U", x - d, z, d * 2 + 1);
        R(id === 22 ? "V" : "w", x - d, z, d + 1);
        R(id === 45 ? "E" : "g", x - d - 1, z);
        R(id === 45 ? "E" : "g", x + d + 1, z);
        if (n === 12) R(id === 22 ? "P" : "g", x - w + 1, z, 2 * w - 1);
      }
    } else {
      const w = id === 20 ? 7 : 5;
      box(-w, Y - 15, 2 * w + 1, 10, A);
      R(B, -w + 1, Y - 15, 2 * w - 1, 9);
      R(C, -3, Y - 14, 4, 7);
      if (armor)
        for (let j of both)
          for (let n = 0; n < 3; n++) {
            L("k", F, Y - 9 + n * 2, 5 * j, Y - 11 + n * 2);
            L(
              id === 3 ? "U" : id === 21 ? "r" : "Y",
              F,
              Y - 10 + n * 2,
              5 * j,
              Y - 12 + n * 2,
            );
          }
      else {
        L("b", -4, Y - 14, 5, Y - 9, 3);
        L("m", -4, Y - 15, 5, Y - 10);
        R("g", 0, Y - 12, 2);
      }
    }
    R("k", -5, Y - 9, 11, 2);
    R("g", F - 1, Y - 9, 3, 2);
    R("b", F, Y - 9);
    if (id === 34) {
      for (let j of both) {
        L("U", 0, Y - 10, 6 * j, Y - 14, 4);
        L("w", 0, Y - 11, 6 * j, Y - 15, 2);
      }
    }
    if (id === 4 || id === 63) {
      R("v", -5, Y - 15, 11, 3);
      R("r", -5, Y - 15, 11);
    }
    if (!back) pin(F, Y - 13, id === 45 ? "e" : id === 22 ? "q" : "C");
  }
  function hand(j, x, z) {
    const u = side ? 0 : j * 5,
      b = Y - 13;
    outline(B, u, b, x, z, 3);
    L(C, u - 1, b, x - 1, z - 1);
    if ([3, 21, 20].includes(id)) {
      box(u - 2, b - 1, 5, 3, id === 3 ? "L" : A, id === 3 ? "w" : C);
      R("g", u - 2, b + 1, 5);
    }
    R("g", x - 1, z - 2, 3);
    mitt(x, z);
  }
  function wand(j) {
    let x = side ? 12 : j * (id === 45 ? 13 : 11),
      z = Y - 8 - round(act * 5),
      b = z - (id === 34 ? 11 : 14);
    hand(j, x - j, z);
    outline(id === 22 ? "m" : "g", x, z + 6, x, b + 1, 1);
    R("y", x, b + 2, 1, 3);
    attach(x, b, () => {
      if (id === 2) {
        oval(0, 0, 3, 3, "V", "C");
        R("E", -1, -2, 2, 2);
        R("w", -1, -2);
        for (const a of both) L("g", 0, 3, a * 3, 1);
        R("w", 1, 1);
      } else if (id === 34) {
        art(
          [
            "...k...",
            "..kgk..",
            "kkgygkk",
            "kygrgyk",
            "kgygygk",
            ".kgggk.",
            "..kyk..",
          ],
          -3,
          -4,
        );
      } else if (id === 45) {
        for (let k of both) {
          outline("e", k, 2, k * 4, -2, 1);
          R("E", k * 3, -1, 1, 2);
        }
        gem(0, -2, "g");
      } else {
        oval(0, 0, 4, 4, "j", "y");
        D("k", 1, -1, 2);
        R("q", 2, -2);
        star(3, -2, 1, "P");
      }
    });
    if (act < 0.08) return;
    if (id === 2) {
      for (let k = 0; k < 5; k++) {
        const u = (ph * 2.4 + k * 0.2) % 1,
          a = round((side ? 7 : 0) + cos(k * 2.5) * 15 + 7 * u),
          z = -37 + u * 31;
        L("V", a - 3, z - 6, a, z, 3);
        L("l", a - 3, z - 6, a, z);
        star(a, z, 2, "E");
      }
    } else if (id === 22) {
      let q = side ? 10 : 0,
        m = Y - 28 - 9 * act;
      D("j", q, m, 5);
      D("y", q, m, 4);
      D("V", q + 2, m - 1, 3);
      star(q + 4, m - 2, 1, "P");
      mote(q, -20, 7, 17, "Z");
    } else if (id === 45) {
      sparkRing(0, -3, 14 * act);
      for (let j = 0; j < 7; j++) {
        let a = beat + j * 2.45,
          u = (j / 7 + ph * 1.4) % 1,
          dx = round(cos(a) * 16),
          z = -5 - 32 * u;
        L("G", dx - 1, z + 1, dx + 1, z - 1, 3);
        L("T", dx - 1, z + 1, dx + 1, z - 1);
        R("y", dx, z - 1);
      }
    } else {
      const k = -33 - round(5 * act);
      art(
        [
          ".....y.....",
          "g...gyg...g",
          "gg.ggggg.gg",
          "ygygglggygy",
          ".ggggggggg.",
          ".yyyyyyyyy.",
        ],
        -5,
        k - 4,
      );
      mote(0, -18, 8, 18, "y");
    }
    star(x, b, round(3 * act), id === 2 ? "l" : "y");
  }
  function swing(j) {
    const axe = id === 20,
      sam = id === 21,
      u = pulse(ph, 0.12, 0.69),
      q =
        sin(0.5 * PI * min(1, max(0, (ph - 0.26) / 0.24))) -
        min(1, max(0, (ph - 0.58) / 0.23));
    const x = side ? 10 : j * (axe ? 11 : 9),
      z = Y - 8 + round(v * 1.6) - round(4 * act);
    const a = (sam ? -1.19 : -1.39) - u * 0.64 + q * (axe ? 2.3 : 2.19);
    const pt = (d, e = 0) => [
      round(x + j * (cos(a) * d - sin(a) * e)),
      round(z + sin(a) * d + cos(a) * e),
    ];
    hand(j, x, z);
    if (axe) {
      outline("m", ...pt(-4), ...pt(12), 2);
      const [xx, zz] = pt(11);
      for (let k of both) {
        let pts = [
          pt(10),
          pt(14, k * 4),
          pt(13, k * 6),
          pt(8, k * 6),
          pt(7, k * 4),
          pt(10),
        ];
        P("A", pts);
        path("k", pts);
        L("U", ...pt(13, k * 5), ...pt(8, k * 5));
      }
      pin(xx, zz);
      smash(side || duel ? 16 : -13);
    } else {
      const r = sam ? 17 : 14;
      outline(sam ? "U" : "L", ...pt(2), ...pt(r), sam ? 1 : 2);
      L("w", ...pt(4), ...pt(r));
      if (sam) L("l", ...pt(r - 3), ...pt(r + 1, -1));
      outline("g", ...pt(1, -3), ...pt(1, 3), 1);
      gem(...pt(1), "C");
      if (act > 0.1) arc(x, z, r + 2, sam ? "h" : "C", j);
      if (sam && hit > 0.16)
        for (let k = 0; k < 6; k++) {
          let f = (t * 0.7 + k / 6) % 1,
            dx = round(cos(k * 4 + f) * 16),
            b = -32 + 29 * f;
          R(k % 2 ? "r" : "o", dx, b, 2, 2);
          R("y", dx + 1, b - 1);
        }
    }
    if (!sam && !back && !axe) {
      let dx = duel ? -7 : side ? -3 : 7,
        b = Y - 10 - round(act * 4 + v);
      art(
        [
          "...kkk...",
          ".kkUwUkk.",
          "kULccCLUk",
          "kUccgCcLk",
          "kLcgygcAk",
          "kLcgygcAk",
          "kLccgcCAk",
          ".kAcycAk.",
          ".kAcgcAk.",
          "..kALAk..",
          "...kUk...",
          "....k....",
        ],
        dx - 4,
        b - 4,
      );
      if (act > 0.32) {
        for (let i = 0; i < 12; i++) {
          let a = t * 3 + (i * PI) / 6;
          R(i % 2 ? "l" : "C", dx + 8 * cos(a), b + 10 * sin(a), 2, 2);
        }
      }
    }
  }
  function bow(j) {
    const x = side ? 9 : j * 9,
      b = Y - 11 - round(act * 2),
      r = act * 4;
    const pts = [
      [x - j * 2, b - 9],
      [x + j * 2, b - 5],
      [x + j * 3, b],
      [x + j * 2, b + 5],
      [x - j * 2, b + 9],
    ];
    path("k", pts, 3);
    path("Y", pts);
    const mid = x - j * (2 + round(r));
    path("w", [pts[0], [mid, b], pts[4]]);
    hand(j, x, b);
    if (act > 0.06) {
      const q = min(1, max(0, (ph - 0.43) * 4)),
        a = mid + j * (11 + q * 11);
      if (q < 1) {
        L("j", a - j * 11, b, a, b, 2);
        L("y", a - j * 11, b, a, b);
        diamond("l", a, b, 3, 2);
        R("E", a - 1, b);
      }
      if (hit > 0.18) {
        for (let n = 0; n < 3; n++) {
          let u = x + j * (8 + n * 2);
          L("E", u, b - 3 + n * 3, u - j * 6, b - 3 + n * 3);
        }
      }
    }
  }
  function lute() {
    const x = side ? 5 : 0,
      z = Y - 9;
    outline("b", x, z, x + 8, z - 7, 2);
    L("y", x, z, x + 8, z - 7);
    oval(x - 2, z, 5, 4, "b", "o");
    D("y", x - 3, z - 1, 2);
    D("b", x - 1, z, 1);
    L("w", x - 3, z + 1, x + 8, z - 7);
    mitt(x + 6, z - 4);
    mitt(x - 3, z + round(sin(beat * (cast ? 5 : 2)) * (cast ? 2 : 1)));
    if (act > 0.08)
      for (let n = 0; n < 4; n++) {
        let q = (t * 0.71 + n / 4) % 1,
          m = (n % 2 ? 1 : -1) * 12 + round(sin(q * 8) * 3),
          u = z - 26 * q;
        D("k", m, u, 2);
        D(n % 2 ? "y" : "C", m, u, 1);
        R("w", m + 1, u - 4, 1, 5);
        R("w", m + 2, u - 4, 2);
      }
  }
  function shuriken(j) {
    const kick = pulse(ph, 0.2, 0.7);
    const x = j * (8 + 18 * kick),
      b = Y - 11 - 4 * act;
    hand(j, j * (7 + 3 * act), b);
    if (kick > 0.15)
      for (let q = 0; q < 3; q++)
        L("Z", x - j * 4, b + q * 2 - 2, x - j * 10, b + q * 2 - 2);
    for (let a = 0; a < 4; a++) {
      let w = a * PI * 0.5 + t * (cast ? 12 : 1.1);
      outline("U", x, b, x + 3 * cos(w), b + 3 * sin(w), 1);
    }
    D("k", x, b, 1);
    R("C", x, b);
  }
  function human() {
    const cape = [3, 34, 45, 63].includes(id);
    if (id === 20) Y += 1;
    if (id === 4) Y -= round(hit);
    if ([3, 21, 20].includes(id)) Y += round(hit);
    if (cape && !back) mantle();
    if (id === 4) {
      const h = Y - 15,
        n = round(3 * sin(beat * 2)),
        x = side ? -17 : -14;
      for (let j of both) {
        const pts = [
          [0, h],
          [-8, h + 1],
          [x + 2, h + j * 2 + n],
          [x - 2, h + j * 2 + n - 1],
        ];
        path("k", pts, 4);
        path(j > 0 ? "r" : "v", pts, 2);
        R("h", x - 1, h + j * 2 + n - 2, 2);
      }
    }
    if (girl && !back) locks(Y - 22, false);
    for (let j of both) boots(j);
    torso();
    if (duel)
      hand(
        -1,
        -6 + round(duel.guard * 6),
        Y - 9 - round(act * 3 + duel.guard * 3),
      );
    else if (side) hand(-1, round(v * 3) - 1, Y - 9);
    else for (let j of both) hand(j, j * 6, Y - 9 + round(v * 2) * j);
    if (back && cape) mantle();
    top();
    const j = side || back || duel ? 1 : -1;
    if ([2, 22, 34, 45].includes(id)) wand(j);
    else if (id === 6) bow(j);
    else if (id === 4) shuriken(j);
    else if (id === 63) {
      if (!back) lute();
      else {
        outline("b", 6, Y - 17, -5, Y - 6, 2);
        oval(-4, Y - 7, 4, 3, "m", "o");
      }
    } else swing(j);
  }

  function pupils(x, b, w = 3, c = "c", angry = false) {
    if (back) return;
    for (let j of side ? [1] : both) {
      let u = x + w * j;
      if (shut) {
        R("k", u - 1, b, 3);
        continue;
      }
      R("k", u - 1, b - 2, 3, 4);
      R(c, u, b, 2, 2);
      R("w", u - 1, b - 2);
      if (angry) L("k", u - j, b - 1, u + j * 2, b - 3);
    }
  }
  function feet(x, y, w, col = "U", tip = "w") {
    for (let j of both) {
      let dx = side ? round(v * j * w) : j * w,
        h = y - round(max(0, v * j) * 3);
      box(x + dx - 2, h - 3, side ? 5 : 4, 2, col, tip);
    }
  }
  function rabbit() {
    const lift = round(walk ? max(0, v) * 5 : hit * 13),
      q = round(sin(beat * 2)),
      z = -7 - lift;
    const x = side ? 3 : 0,
      b = z - 8 + q;
    if (side) oval(-7, z, 3, 3, "U", "w");
    feet(0, -lift, 4);
    oval(0, z, 6, 6, "L", "w");
    D("U", 0, z, 4, 4);
    D("w", 0, z - 1, 4, 4);
    for (let j of both) {
      let a = x + 3 * j - (side ? 2 : 0),
        u = a + round((side ? -3 : 1 * j) + j * sin(beat * 2) + v * -2);
      outline("w", a, b - 3, u, b - 11 + q, 4);
      D("k", u, b - 11 + q, 2, 3);
      D("w", u, b - 11 + q, 1, 2);
      L("U", a + 1, b - 4, u + 1, b - 11 + q);
      if (!back) L("P", a, b - 5, u, b - 10 + q, 2);
    }
    oval(x, b, 8, 6, "L", "w");
    D("w", x, b - 1, 7, 4);
    if (back) {
      oval(0, z + 2, 3, 3, "L", "w");
      return;
    }
    pupils(x + F, b, 3, "V");
    R("q", x + F * 2 - 1, b + 1, 2);
    if (!side) {
      R("d", -1, b + 2, 3);
      R("P", -6, b + 2, 2);
      R("P", 4, b + 2, 2);
    }
    R("c", -4, z - 3, 9, 2);
    pin(F, z - 2, "C");
    for (let j of side ? [-1] : both)
      oval(j * 4, z - round(3 * hit), 2, 2, "U", "w");
    if (hit > 0.06) {
      mote(0, z, 9, 15, "z");
      star(-10, z - 8, 2, "E");
    }
  }
  function kinoko() {
    const q = round(1.5 * sin(beat * 2)),
      z = Y - 8 + q - round(4 * hit);
    feet(0, 0, 5, "b", "o");
    oval(0, z + 1, 7, 7, "m", "i");
    R("s", -4, z + 4, 8);
    R("i", -4, z, 9, 4);
    const x = round(side ? 2 * v : sin(beat));
    attach(x, z - 6, () => {
      oval(0, -3, 11, 6, "v", "r");
      D("h", -3, -4, 6, 3);
      R("k", -10, 1, 21, 5);
      R("j", -9, 1, 19, 4);
      R("y", -9, 2, 19, 2);
      for (let i = -3; i <= 3; i++) R("o", 2 * i + 1, 3, 1, 2);
      D("w", -4, -4, 2);
      D("F", 4, -3, 2);
      R("w", 3, -4, 2);
      D("s", -8, -1, 1);
      R("w", 0, -7, 3);
      if (!back) pin(F, 1, "E");
    });
    if (!back) {
      for (let j of side ? [1] : both) {
        let u = F + j * 3;
        R("k", u - 1, z + 1, 2, shut ? 1 : 3);
        if (!shut) R("w", u - 1, z + 1);
      }
      R("b", F - 1, z + 4, 2);
    }
    if (act > 0.07)
      for (let i = 0; i < 13; i++) {
        let a = (t * 0.82 + i / 13) % 1,
          k = round(sin(i * 2.4 + t) * (7 + 11 * a)),
          h = -17 - a * 22;
        D(["Z", "P", "E", "y"][i % 4], k, h, 1);
        R("w", k, h);
      }
  }
  function bat() {
    const s = sin(beat * (walk ? 2 : 4)),
      b = -15 - round(s * 2 + hit * 3),
      q = round(6 * s);
    for (let j of side ? [-1] : both)
      mirror(j, () => {
        let a = [4, b + 1],
          el = [11, b - 6 - q],
          tip = [20, b - 5 - q],
          notch = [14, b + 2 - q];
        let pts = [
          a,
          el,
          tip,
          [18, b + 3 - q],
          notch,
          [12, b + 6 - q],
          [9, b + 3 - q],
          [6, b + 7],
          a,
        ];
        P("V", pts);
        path("k", pts, 2);
        path("A", [a, el, tip]);
        L("Z", ...el, ...notch);
        L("D", ...el, 10, b + 4 - q);
        R("w", el[0] - 1, el[1], 2);
      });
    oval(0, b + 4, 5, 6, "I", "N");
    for (let j of both) {
      let x = j * 5;
      spike(x, b - 4, j * 2, 6, "V", "Z");
      L("P", x, b - 4, x + j, b - 7);
      R("y", j * 2 - 1, b + 9, 2);
    }
    oval(F, b, 7, 6, "I", "J");
    if (back) {
      R("A", -3, b - 3, 4);
      return;
    }
    pupils(F, b, 3, "q", true);
    pin(F, b + 6, "q");
    let x = F * 2;
    R("k", x - 3, b + 2, 7, 2 + round(hit * 2));
    R("P", x - 1, b + 3, 3);
    for (let j of both) R("w", x + j * 2, b + 2, 1, 2);
    if (act > 0.12)
      for (let j = 0; j < 3; j++) {
        const u = (ph * 2 + j / 3) % 1;
        for (let n = 0; n <= 10; n++) {
          let a = n * 0.2 - 1,
            r = 3 + u * 10;
          R(
            j % 2 ? "Z" : "P",
            x + (side ? 1 : 0) * u * 13 + (side ? cos(a) : sin(a)) * r,
            b + 2 + (side ? sin(a) : cos(a)) * r,
            2,
          );
        }
      }
  }
  function ghost() {
    const b = -16 + round(2 * sin(beat * 2)),
      x = round(sin(beat) * 1.5);
    for (let j = 0; j < 7; j++) {
      const u = j / 6,
        k = round(x * (1 - u) - u * 6 + sin(beat * 2 + u * 4) * u * 4);
      D("k", k, b + j * 2, round(9 - 7 * u), 3);
      D("Z", k, b + j * 2 - 1, round(8 - 7 * u), 3);
      D("U", k, b + j * 2 - 1, round(6 - 5 * u), 2);
    }
    oval(x, b, 9, 9, "Z", "U");
    D("w", x, b - 1, 7, 7);
    for (let j of side ? [-1] : both) {
      let k = x + j * 8,
        z = b + round(3 * sin(beat + j) - 4 * act) + 5;
      oval(k, z, 3, 3, "Z", "w");
    }
    if (!back) {
      pupils(x + F, b, 4, "V");
      D("I", x + F, b + 3, 1, 2);
      R("P", x + F, b + 4);
      R("H", x - 6 + F, b + 2, 2);
      R("H", x + 5 + F, b + 2, 2);
      star(x + F, b - 5, 2, "C");
    }
    if (act > 0.06)
      for (let j = 0; j < 4; j++) {
        let a = t * 3 + (j * PI) / 2,
          k = round(16 * cos(a)),
          z = b + round(12 * sin(a));
        D("V", k, z, 3);
        D("C", k, z, 2);
        L("C", k, z, k + round(2 * sin(beat + j)), z - 5);
        R("w", k - 1, z, 2, 2);
      }
  }
  function wolf() {
    const b = Y - 10,
      z = b - 8 - round(5 * hit),
      x = side ? 7 : 0;
    function tail() {
      const k = round(4 * sin(beat * 2));
      outline("A", -4, b + 2, -13, b + k, 6);
      outline("L", -13, b + k, -17, b - 4 + k, 4);
      L("w", -14, b - 1 + k, -18, b - 5 + k, 2);
    }
    if (!back) tail();
    for (let j of both)
      for (let d of side ? both : [1]) {
        let k = (side ? 6 : 5) * j + round(side ? v * 3 * d * j : 0),
          h = -round(max(0, v * j * d) * 4);
        outline(d === -1 ? "I" : "A", k, h - 2, (side ? 6 : 5) * j, b, 3);
        box(k - 2, h - 3, 5, 2, "L", "U");
      }
    oval(0, b, side ? 10 : 8, 7, "I", "A");
    R("L", -5, b - 5, 10);
    for (let j of both)
      for (let n = 0; n < 3; n++) {
        L("k", x, b - 4, x + j * (7 - n * 2), b + 2 + n * 2, 4);
        L(n === 0 ? "L" : "U", x, b - 4, x + j * (7 - n * 2), b + 1 + n * 2, 3);
      }
    for (let j of both) {
      spike(x + 5 * j, z - 4, 2 * j, 6, "A", "U");
      L("P", x + 5 * j, z - 4, x + 6 * j, z - 7);
    }
    oval(x, z, 8, 6, "I", "A");
    D("L", x + F, z + 1, 6, 4);
    if (back) {
      tail();
      return;
    }
    pupils(x + F, z - 1, 4, "g", true);
    if (!shut)
      for (let j of side ? [1] : both) {
        R("y", x + F + 4 * j - 1, z - 1, 3);
        R("k", x + F + 4 * j, z - 1);
      }
    let dx = x + 2 * F,
      h = z + 2 - round(hit * 3);
    oval(dx, h, 3, 2, "U", "w");
    R("k", dx - 1, h - 1, 3, 2);
    R("k", dx - 2, h + 2, 5, 1 + round(hit * 3));
    if (hit > 0.25) {
      R("q", dx - 1, h + 4, 3);
      R("w", dx + 2, h + 2, 1, 2);
    }
    pin(x, b + 1, "C");
    if (act > 0.2) {
      D("y", -13, -31, 5);
      D("A", -11, -33, 4);
      star(-10, -29, 1, "w");
      mote(x, z, 6, 14, "l");
    }
  }

  function brute() {
    const big = id === 81,
      s = big ? 1 : -1,
      b = Y - (big ? 14 : 10),
      z = b - (big ? 10 : 7) + round(2 * hit);
    const d = big ? "#713448" : "#225352",
      m = big ? "#cc594c" : "#4e9b65",
      l = big ? "#ffa968" : "#99d86c",
      w = big ? 9 : 7;
    for (let j of both) {
      let x = side ? round(j * v * 5) : j * (big ? 6 : 4),
        h = -round(max(v * j, 0) * 3);
      outline(d, x, h - 2, x, b + 3, big ? 6 : 4);
      box(x - 2, h - 3, big ? 6 : 4, 2, "b", "m");
    }
    oval(0, b, w, big ? 10 : 7, d, m);
    L("k", -5, b - 4, 6, b + 3, 4);
    L("b", -5, b - 4, 6, b + 3, 2);
    R("k", 1 - w, b + 3, w * 2 - 1, 4);
    R("m", 2 - w, b + 4, w * 2 - 3, 2);
    R("g", F - 2, b + 4, 5, 2);
    R("b", F - 1, b + 4, 3);
    for (let j of side ? [-1] : both) {
      let h = b + round(3 * v * j + 1);
      outline(d, j * (w - 1), b - 3, j * (w + 1), h, big ? 6 : 4);
      oval(j * (w + 1), h, big ? 4 : 3, big ? 4 : 3, d, m);
      R(l, j * (w + 1) - 1, h - 1, 2);
      if (big) {
        box(j * w - 4, b - 7, 8, 5, "A", "L");
        spike(j * w, b - 8, j * 2, 3);
      }
    }
    for (let j of both) {
      let x = j * w;
      P("k", [
        [x - j * 4, z + 4],
        [x + 5 * j, z - 4],
        [x - j * 5, z - 3],
      ]);
      L(l, x - j * 3, z + 1, x + 3 * j, z - 3, 2);
      R("g", x + j, z, 1, 3);
      if (big) spike(x - j * 3, z - 5, j * 3, 7, "X", "i");
    }
    oval(0, z, w, 7, d, m);
    R(l, -4, z - 5, 7);
    R(l, -6, z - 4, 4);
    if (!big) {
      L("k", -5, z - 4, 2, z - 8, 4);
      L("h", -5, z - 4, 2, z - 8, 2);
      R("r", -2, z - 7, 4);
      R("b", -7, z - 4, 15, 2);
      R("Y", -5, z - 4, 8);
    } else
      for (let j of both) {
        L("k", 0, z - 3, j * 4, z - 5, 3);
        L("A", 0, z - 3, j * 4, z - 5);
      }
    if (!back) {
      pupils(F, z, w - 4, "g", true);
      let k = F;
      D(d, k, z + 2, 2, 1);
      R(l, k - 1, z + 1, 2);
      R("k", k - 4, z + 4, 8, 1 + round(2 * hit));
      for (let j of both) {
        R("i", k + 3 * j - 1, z + 3, 2, 3);
        R("w", k + 3 * j - 1, z + 2);
      }
    }
    if (back) return;
    if (big) {
      let j = side || duel ? 1 : -1,
        x = j * 12,
        h = b + 1 - round(4 * act),
        q = 1.87 * hit;
      let a = x + j * (6 + 6 * sin(q)),
        k = h - 14 * cos(q);
      outline("b", x, h, a, k, 3);
      L("o", x, h, a, k);
      oval(a, k, 6, 7, "n", "A");
      R("L", a - 4, k - 4, 6);
      R("g", a - 4, k + 3, 9);
      for (let j of both) {
        diamond("k", a + j * 5, k, 3, 2);
        diamond("U", a + j * 5, k, 2, 1);
      }
      oval(x, h, 4, 4, d, m);
      if (ph > 0.34) smash(j * 18);
    } else {
      let dx = side || duel ? 1 : -1,
        sx = dx * (8 + 4 * hit),
        h = b - 1 - 5 * act;
      outline(m, dx * 5, b, sx, h, 3);
      oval(sx, h, 2, 2, d, l);
      if (ph < 0.69) {
        const u = max(0, (ph - 0.33) / 0.36);
        const a = sx + dx * (3 + 16 * u),
          k = h - 3 - sin(u * PI) * 10 + 4 * u;
        oval(a, k, 3, 3, "A", "L");
        R("w", a - 1, k - 1, 2);
        if (u > 0.1) L("y", a - dx * 3, k, a - dx * 6, k + 2);
      } else if (ph < 0.81) star(dx * 28, -12, 3, "y");
    }
  }
  function mimic() {
    const q = round(walk ? max(0, v) * 5 : act * 2),
      gape = round(
        3 +
          sin(beat * 2) * 1.4 +
          11 * pulse(ph, 0.08, 0.51) +
          5 * pulse(ph, 0.53, 0.74),
      );
    const b = -q - 6,
      w = side ? 10 : 12,
      h = b - gape;
    box(-w + 1, b, 2 * w - 1, 5, "b", "o");
    R("g", -w + 1, b + 3, 2 * w - 1);
    box(-w + 1, h, 2 * w - 1, gape, "k");
    if (!back) {
      for (let j of side ? [1] : both) {
        let x = side ? 6 : j * 6;
        if (!shut) L("y", x - j * 2, h + 2, x + j * 2, h + 1, 2);
      }
      if (gape > 4) {
        let x = side ? 11 : 1,
          z = b + round(4 * sin(beat * 3));
        outline("q", F, b - 3, x + F * 3, z, 3);
        R("P", x + F * 3 - 1, z - 1, 3);
        for (let j = -2; j <= 2; j++) {
          let x = 4 * j + F;
          R("U", x - 1, h, 2, 3);
          R("w", x, h + 2, 1, 2);
          R("i", x - 1, b - 2, 2, 2);
          R("w", x, b - 3);
        }
      }
    }
    box(-w, h - 6, 2 * w, 6, "b", "Y");
    R("o", -w + 1, h - 5, 2 * w - 3, 3);
    box(-w + 2, h - 8, 2 * w - 4, 2, "m", "X");
    R("g", -w, h - 1, 2 * w);
    for (let j of both) {
      R("j", j * (w - 3) - 1, h - 7, 3, 7);
      R("y", j * (w - 3), h - 7, 1, 6);
      R("g", j * (w - 3) - 1, b, 3, 4);
      R("i", j * (w - 3), b + 1);
    }
    if (!back) {
      box(2 * F - 2, h - 3, 5, 5, "Y", "y");
      R("k", 2 * F, h - 2, 1, 3);
      R("k", 2 * F - 1, h - 2, 3);
    }
    if (ph > 0.43 && ph < 0.6) for (let j of both) star(j * 15, b - 4, 2, "y");
    if (gape > 7) mote(0, h - 7, 6, 13, "g");
  }
  function stone(x, b, w, h) {
    box(x - w, b - h, 2 * w + 1, 2 * h + 1, "A", "L");
    R("N", x - w + 1, b + h - 1, 2 * w, 2);
    R("U", x - w + 1, b - h, 3);
    R("N", x + w - 1, b - h + 1, 2, 2 * h - 2);
    R("L", x - w + 2, b - h + 2, 3);
    R("k", x - w, b + h);
    R("k", x + w, b - h);
  }
  function golem() {
    const b = Y - 16 + round(2 * hit);
    for (let j of both) {
      let x = side ? round(j * 6 * v) : j * 6,
        h = -round(max(j * v, 0) * 4);
      stone(x, h - 6, 4, 4);
      stone(x, h - 3, 5, 2);
    }
    stone(0, b, 9, 7);
    stone(0, b - 7, 7, 5);
    if (!back) {
      let x = F * 2;
      R("k", x - 5, b - 8, 10, 3);
      R("E", x - 4, b - 7, 8);
      R("w", x - 1, b - 7, 2);
      diamond("I", F, b + 1, 5, 6);
      diamond("c", F, b + 1, 4, 5);
      diamond("E", F, b + 1, 2, 4);
      R("w", F, b - 1, 1, 3);
    }
    for (let j of side ? [1] : both) {
      const k = side ? 1 : j;
      let u = side ? -2 : j * 12,
        x = u + round(k * (2 + (side ? 17 : 9) * hit)),
        z = b + 3 + round(3 * j * v - 4 * hit);
      outline("N", u, b - 4, x, z, 5);
      stone(u, b - 3, 5, 5);
      R("E", u - 2, b - 5, 5);
      R("E", u, b - 5, 1, 4);
      spike(u, b - 8, j * 2, 4, "c", "E");
      stone(x, z, 5 + round(hit * 2), 5 + round(hit * 2));
      for (let n = -1; n < 2; n++) R("I", x + n * 3, z + 1, 1, 4);
      R("T", x - 3, z - 2, 7);
      if (hit > 0.2) {
        sparkRing(x, z, 9 * hit);
        star(x, z - 2, 2, "E");
      }
    }
  }

  function royalWings(form, b, wave) {
    for (const j of both)
      mirror(j, () => {
        if (form === 1) {
          const points = [
            [4, b],
            [11, b - 5],
            [15, b + 4],
            [17 + round(2 * sin(t * 6)), b + 17],
            [9, b + 15],
            [4, b + 11],
            [4, b],
          ];
          P("v", points);
          path("k", points, 2);
          path("j", points.slice(1, 4));
          L("q", 11, b + 3, 15, b + 14);
          L("r", 6, b + 1, 10, b + 14);
        } else if (form === 2) {
          let v = round(3 * sin(t * 5) + act * 3),
            el = [17, b - 11 - v],
            end = [30, b - 20 - v],
            pts = [
              [5, b],
              el,
              end,
              [28, b - 9 - v],
              [30, b + 3 - v],
              [23, b - v],
              [21, b + 6 - v],
              [16, b + 4 - v],
              [12, b + 10 - v],
              [5, b],
            ];
          P("#631455", pts);
          path("k", pts, 2);
          P("#bd2059", [el, [27, b - 16 - v], [23, b - v]]);
          P("Q", [el, [21, b + 5 - v], [15, b + 3 - v]]);
          for (let i of [3, 4, 5, 6, 7]) L("D", ...el, ...pts[i]);
          path("V", pts.slice(0, 3), 2);
          path("Z", pts.slice(0, 3));
          spike(...el, 1, 4, "g", "y");
          L("P", 21, b - 10 - v, 27, b - 15 - v);
          gem(16, b - 9 - v, "q");
        } else {
          for (let l = 2; l >= 0; l--) {
            let a = round(4 * sin(t * 4 - l * 0.6) + act * 2),
              h = b - 25 + 14 * l - a,
              u = 28 - l * 2;
            let pts = [
              [4, b + 1],
              [15, b - 9 + 6 * l - a],
              [u, h],
              [u - 1, h + 7],
              [u - 6, h + 13],
              [17, b + 3 + 4 * l],
              [5, b + 9],
              [4, b + 1],
            ];
            P(l === 1 ? "#b72236" : "#6d1437", pts);
            path("k", pts, 2);
            for (let j = 0; j < 4; j++) {
              let x = u - 3 * j,
                y = h + 5 + j;
              P(j % 2 ? "#ffc463" : "#f75331", [
                [10, b + 6],
                [x - 2, y - 6],
                [x, y],
                [x - 1, y + 4],
              ]);
              L("y", x - 2, y - 4, x, y);
            }
            path("Y", pts.slice(0, 3), 2);
            path("z", pts.slice(0, 3));
            for (let j = 0; j < 4; j++) {
              let a = (t * 1.4 + j * 0.291) % 1;
              R(j % 2 ? "y" : "h", 19 + j * 3, h + 6 - a * 12, 1, 2);
            }
          }
        }
      });
  }
  function royalArmor(form, b, z) {
    if (form === 1) {
      let a =
        -1.24 + 2.05 * pulse(ph, 0.26, 0.8) - 0.41 * pulse(ph, 0.05, 0.36);
      let x = 12,
        y = b + 3,
        h = x + round(cos(a) * 21),
        v = y + round(sin(a) * 21);
      L("k", x, y, h, v, 5);
      L("L", x, y, h, v, 3);
      L("w", x - 1, y - 2, h, v - 1);
      L("C", x + 1, y, h, v);
      for (const j of both)
        L("g", x, y, x + round(-sin(a) * 5 * j), y + round(cos(a) * 5 * j), 2);
      gem(x, y, "r");
    }
    if (form >= 2) {
      const fire = form === 3;
      for (const j of both) {
        const x = j * 9;
        path(
          "k",
          [
            [x, b - 2],
            [j * 14, b - 6],
            [j * 13, b + 4],
            [j * 6, b + 3],
            [x, b - 2],
          ],
          3,
        );
        path(
          fire ? "Y" : "Z",
          [
            [x, b - 2],
            [j * 14, b - 6],
            [j * 13, b + 1],
            [j * 6, b + 3],
          ],
          2,
        );
        L("g", j * 3, b + 7, j * 8, b + 4, 2);
        if (fire) {
          path(
            "j",
            [
              [j * 6, z],
              [j * 12, z - 6],
              [j * 13, z - 14],
            ],
            3,
          );
          path("y", [
            [j * 6, z],
            [j * 12, z - 6],
            [j * 13, z - 14],
          ]);
          L("z", j * 5, b + 1, j * 8, b + 12);
          star(j * 16, z - 9 + sin(t * 7) * 2, 1, "u");
        }
      }
      let y = z - 9 - round(1.5 * sin(t * 4));
      for (let j = -1; j <= 1; j++)
        spike(
          j * 4,
          y + 1,
          1,
          fire ? 6 - abs(j) * 2 : 4 - abs(j) * 2,
          "g",
          "z",
        );
      R("j", -6, y + 1, 13, 3);
      R("y", -6, y + 1, 12);
      gem(0, y + 1, fire ? "r" : "q");
      diamond("g", F, b + 3, 4, 5);
      diamond(fire ? "r" : "D", F, b + 3, 3, 4);
      star(F, b + 3, 2, fire ? "z" : "P");
      if (fire)
        for (let j of both) {
          L("Y", j * 2 + F, z + 1, j * 5 + F, z, 2);
          R("w", j * 4 + F, z, 2);
        }
    }
  }

  function maou() {
    const b = Y - 18 - round(3 * act),
      z = b - 7,
      wave = round(4 * sin(beat * 2) + act * 4);
    if (duel?.form) royalWings(duel.form, b, wave);
    else
      for (let j of side ? [-1] : both)
        mirror(j, () => {
          const a = [5, b],
            el = [14, b - 8 - wave],
            tip = [24, b - 10 - wave],
            end = [24, b + 7 - wave],
            m = [17, b + 2 - wave];
          let pts = [
            a,
            el,
            tip,
            end,
            m,
            [15, b + 8 - wave],
            [12, b + 4 - wave],
            [9, b + 10],
            a,
          ];
          P("D", pts);
          path("k", pts, 2);
          P("v", [el, [22, tip[1] + 2], m]);
          L("q", ...el, ...m);
          path("V", [a, el, tip]);
          spike(14, el[1], 2, 3, "Z", "w");
          R("P", 18, tip[1] + 2, 3);
        });
    for (let j of both) {
      let x = side ? round(v * j * 5) : j * 5;
      box(x - 2, -6 - round(max(0, j * v) * 3), 5, 5, "I", "V");
    }
    for (let i = 0; i < 15; i++) {
      const w = round(5 + i * 0.43),
        x = round(sin(beat - i * 0.4) * (i / 8));
      R("k", x - w, b + i, w * 2 + 1, 2);
      R("I", x - w + 1, b + i, w * 2 - 1);
      R("V", x - w + 2, b + i, 2);
      R("v", x + w - 4, b + i, 3);
      if (!back) {
        R("g", F - 3, b + i);
        R("g", F + 3, b + i);
        R("D", F - 2, b + i, 5);
      }
    }
    for (let j of side ? [-1] : both) {
      let x = j * (side ? 3 : 9),
        h = b + 4 - round(7 * act) + round(v * 2 * j);
      outline("N", x, b, x, h, 4);
      oval(x, h, 3, 3, "J", "Z");
      diamond("k", x, b - 1, 5, 5);
      diamond("V", x, b - 2, 4, 3);
      R("g", x - 3, b - 2, 7);
      R("y", x - 2, b - 2, 2);
    }
    for (let j of both) {
      path(
        "k",
        [
          [j * 5, z - 2],
          [j * 10, z - 5],
          [j * 12, z - 10],
        ],
        5,
      );
      path(
        "Y",
        [
          [j * 5, z - 2],
          [j * 10, z - 5],
          [j * 12, z - 10],
        ],
        3,
      );
      L("y", j * 10, z - 5, j * 12, z - 10);
      R("w", j * 12, z - 10);
    }
    oval(0, z, 9, 8, "I", "N");
    for (let j of both) {
      L("k", j * 6, z - 4, j * 8, z + 6, 4);
      L("L", j * 6, z - 4, j * 8, z + 6, 2);
      R("U", j * 7, z, 1, 4);
    }
    if (!back) {
      D("k", F, z + 1, 6, 4);
      for (let j of side ? [1] : both) {
        let x = F + 4 * j;
        L("q", x - j * 2, z + 2, x + j, z, shut ? 1 : 2);
        if (!shut) R("y", x - 1, z + 1, 2);
      }
      gem(F, z - 4, "q");
      pin(F, b + 1, "q");
    }
    if (duel?.form) royalArmor(duel.form, b, z);
    if (act > 0.1) {
      sparkRing(0, -3, 18 * act, "Z");
      for (let j of both) {
        let x = j * 14 + F * 2,
          k = b - 3 + round(4 * sin(t * 6));
        D("I", x, k, 5);
        D("V", x, k, 4);
        D("D", x, k, 3);
        star(x, k, 2, "P");
      }
      mote(0, -18, 8, 23, "P");
    }
  }
  const monsters = {
    59: rabbit,
    18: kinoko,
    26: bat,
    14: ghost,
    48: wolf,
    25: brute,
    49: mimic,
    29: golem,
    81: brute,
    9: maou,
  };

  function regalia(H) {
    const i = id,
      j = side ? 1 : 0,
      flutter = round(sin(beat * 2));
    attach(j, H, () => {
      const band = (c, hi = "y", w = 7, z = -3) => {
        box(-w, z, w * 2 + 1, 2, c, hi);
      };
      const cap = (c, a, w = 8) => {
        oval(0, -3, w, 5, c, a);
        R("w", -4, -6, 3);
      };
      const crest = (x = 0, c = "C") => {
        if (!back) pin(x, -3, c);
      };
      const horns = (c = "X") => {
        for (const j of both) {
          spike(j * 6, -4, j * 4, 6, c, "i");
          R("Y", j * 7, -6, 1, 2);
        }
      };
      const bloom = (x, y, c = "q", a = "P") => {
        for (const [u, v] of [
          [-2, 0],
          [0, -2],
          [2, 0],
          [0, 2],
        ])
          D(c, x + u, y + v, 1);
        D(a, x, y, 2);
        R("y", x - 1, y - 1, 2, 2);
        R("w", x - 1, y - 1);
      };
      const bow = (x, y, c = "r", l = "h") => {
        for (let j of both) {
          diamond("k", x + j * 3, y, 3, 3);
          diamond(c, x + j * 3, y, 2, 2);
          R(l, x + j * 3 - 1, y - 1, 2);
        }
        R("g", x - 1, y - 1, 3, 2);
      };
      if (i === 5 || i === 75) {
        cap(i === 5 ? "v" : "I", i === 5 ? "r" : "J");
        if (i === 75) {
          for (let j of both) {
            outline("I", j * 4, -4, j * 10, -7, 4);
            L("g", j * 3, -4, j * 10, -8);
          }
          outline("r", -5, -5, -9, -11 + flutter, 2);
          R("h", -9, -10 + flutter, 3);
        } else {
          L("v", -6, -3, -10, 1 + flutter, 3);
          R("g", -9, 1 + flutter, 2);
          R("y", -4, -5, 2);
        }
        band(i === 5 ? "r" : "N", "g", 8);
        if (!back) {
          art([".www.", "wwwww", "wkwkw", ".w.w."], F - 2, -6);
          if (!side) {
            D("k", -3, 2, 2);
            L("k", -5, 1, 0, -1);
            R("L", -4, 1);
          }
          if (i === 75) {
            L("b", -3, 5, 4, 5, 2);
            R("X", 0, 5);
          }
        }
      } else if (i === 7 || i === 100) {
        if (i === 7) {
          for (let j of [-1, 1, 0]) oval(5 * j, j ? -6 : -8, 4, 4, "U", "w");
          R("w", -7, -7, 15, 4);
          R("U", -3, -7, 1, 3);
          R("U", 4, -7, 1, 4);
        } else {
          cap("a", "o");
          R("y", -5, -5, 2);
          R("y", -1, -6, 2);
          R("y", 3, -5, 2);
        }
        band("U", "w", 7);
        R("r", -6, -2, 3);
      } else if (i === 8) {
        oval(0, 0, 10, 9, "A", "U");
        if (!back) {
          oval(F, 0, 8, 7, "B", "G");
          D("I", F, 1, 6, 4);
          L("C", F - 5, -2, F + 2, -4, 2);
          R("w", F - 4, -3, 3);
          R("T", F, 4, 4);
          star(F + 4, 0, 1, "y");
        } else {
          box(-5, -2, 10, 4, "L", "w");
          R("c", -2, -1, 6);
        }
        for (let j of side ? [-1] : both) {
          box(j * 9 - 1, -1, 3, 5, "L", "w");
          R("r", j * 9, 0, 1, 3);
        }
      } else if (i === 11) {
        let u = -10 + flutter;
        D("j", 0, u, 7, 2);
        D("y", 0, u - 1, 7, 2);
        D("g", 0, u - 1, 5, 1);
        R("w", -5, u - 2, 4);
        for (let j of both) {
          L("L", j * 6, -2, j * 10, -6, 3);
          L("w", j * 6, -2, j * 10, -6);
          R("g", j * 7, -1);
        }
      } else if ([24, 43, 61, 62].includes(i)) {
        for (let j of both) {
          let a = [
            [0, -7],
            [j * 7, -3],
            [j * 7, 5],
          ];
          path("k", a, 5);
          path(B, a, 3);
          path(i === 62 ? "g" : C, [
            [0, -8],
            [j * 7, -4],
            [j * 8, 4],
          ]);
        }
        if (back) {
          D(A, 0, 0, 7, 6);
          L(B, 0, -6, -4, 2, 2);
          gem(0, 2, "V");
        } else if (i === 62) crest(0, "q");
      } else if (i === 30 || i === 46) {
        if (i === 46) horns("r");
        else {
          L("N", -6, -4, 0, 0, 3);
          L("J", 5, -5, 0, 0, 2);
        }
        for (let j of side ? [-1] : both) {
          L("k", j * 5, 2, j * 11, -2, 4);
          L("Z", j * 5, 2, j * 10, -1, 2);
          R("y", j * 7, 2, 1, 3);
        }
      } else if (i === 31 || i === 69 || i === 64 || i === 79) {
        if (i === 31)
          for (let a = -2; a <= 2; a++) {
            outline("U", a * 3, -5, a * 4, -8 + abs(a), 2);
            R("w", a * 4 - 1, -8 + abs(a), 2);
          }
        else {
          band(
            i === 69 ? "b" : i === 79 ? "Q" : "v",
            i === 69 ? "u" : i === 79 ? "P" : "r",
          );
          if (i === 79) {
            box(-3, -4, 7, 3, "A", "U");
            R("y", 0, -3);
            bloom(-6, -5);
          }
          if (i === 64) outline("r", -6, -3, -12, -5 + flutter, 1);
        }
        if (!back && i === 31)
          for (let j of side ? [1] : both) {
            let x = side ? 4 : j * 3;
            D("k", x, 2, 3);
            D("l", x, 2, 2);
            R("w", x - 1, 1, 2);
            R("G", x, 3, 2);
          }
      } else if ([32, 36, 38].includes(i)) {
        cap(i === 36 ? "b" : "m", i === 36 ? "m" : "X");
        R(i === 32 ? "G" : i === 38 ? "a" : "d", -7, -4, 15, 2);
        band(i === 36 ? "m" : "X", i === 36 ? "X" : "y", 10, -2);
        if (i === 36) {
          for (let j of both) outline("m", 7 * j, -1, 10 * j, -4, 1);
          crest(0, "Y");
        }
        if (i === 32) {
          L("G", -5, -3, -9, -7, 3);
          L("T", -5, -3, -8, -7);
          R("y", -8, -7);
        }
        if (i === 38) {
          R("y", -1, -7, 2, 4);
          for (let x of [-5, 4]) R("b", x, -5, 1, 2);
        }
      } else if ([33, 35, 41, 71, 77, 78].includes(i)) {
        if (i === 33) {
          if (back) bow(0, 2);
          else bow(-5, -5);
          L("r", -7, -4, -9, 4 + flutter, 2);
        }
        if (i === 35) {
          band("j", "g");
          crest(0, "q");
          bloom(-6, -4, "D", "P");
          R("y", 7, 1, 1, 5);
        }
        if (i === 41) {
          for (let j of both) {
            oval(j * 7, -4, 4, 4, "q", "P");
            star(j * 7, -5, 1, "w");
            R("F", 7 * j, 0, 1, 4);
          }
          crest(0, "q");
        }
        if (i === 71) {
          bloom(-6, -4, "c", "l");
          R("l", -7, -1, 1, 5);
          R("C", -7, 4, 2);
        }
        if (i === 77) {
          for (let j = -2; j <= 2; j++)
            bloom(j * 3, -7 + abs(j), j % 2 ? "S" : "Y", j % 2 ? "E" : "w");
        }
        if (i === 78) {
          for (let j = -3; j <= 3; j++)
            oval(j * 2, -7 + round(j * j * 0.44), 2, 2, "L", "w");
          R("w", -4, -6, 9);
          bow(-6, -3, "N", "V");
        }
      } else if (i === 37 || i === 74) {
        if (i === 37) {
          cap("b", "m");
          band("m");
          horns();
          crest(0, "r");
        } else {
          horns("g");
          for (let j of [-1, 0, 1]) D("V", j * 3, -5, 2);
        }
      } else if (i === 39) {
        box(-6, -7, 12, 5, "U", "w");
        R("w", -4, -8, 9, 4);
        R("q", -2, -6, 5);
        R("q", 0, -8, 1, 5);
      } else if (i === 40) {
        for (let j of both) {
          oval(7 * j, -1, 4, 5, "v", "r");
          D("h", 7 * j - 1, -3, 2);
        }
        box(-4, -9, 9, 6, "B", "c");
        band("c", "Y", 6);
        bloom(-5, -5, "Y", "y");
        if (!back) D("r", F, 4, 1);
      } else if (i === 42) {
        for (let j of both) {
          spike(j * 5, -4, j * 2, 6, "A", "L");
          R("P", j * 6, -7, 1, 3);
        }
        if (!back) {
          D("U", F, 4, 4, 2);
          R("k", F - 1, 3, 3, 2);
        }
      } else if (i === 44 || i === 60 || i === 66 || i === 70) {
        cap(A, B);
        band(A, C, 8);
        for (let j of both) {
          if (i === 60 || i === 70) {
            for (let n = 0; n < 3; n++) {
              outline(
                i === 70 ? "w" : "C",
                j * 6,
                -2 + n,
                j * (11 - n),
                -8 + n * 3,
                1,
              );
            }
            R("g", j * 7, -1, 1, 5);
          } else box(j * 7 - 1, -2, 2, 6, A, C);
        }
        if (i === 60) {
          L("C", 0, -4, -5, -10, 3);
          L("l", 0, -4, -4, -10);
        }
        if (i === 66) {
          R("Y", -1, -8, 3, 6);
          R("y", -5, -1, 10);
        }
        if (!back && i === 44) {
          box(-6, 0, 13, 3, "I", "C");
          L("l", 0, 2, 5, 0);
          R("w", -4, 1, 3);
        }
        crest(0, i === 66 ? "r" : "C");
      } else if ([65, 68, 101].includes(i)) {
        cap(A, B);
        band(A, i === 101 ? "C" : "L", 7);
        R("k", side ? 4 : -5, -1, side ? 7 : 11);
        if (i !== 101) crest(0, i === 65 ? "Y" : "r");
      } else if (i === 67) {
        cap("b", "m");
        band("b", "a");
        for (let j of both) {
          box(j * 3 - 2, -5, 4, 3, "G", "l");
          R("C", j * 3, -4, 2);
        }
      } else if (i === 72) {
        D("G", 0, -5, 8, 3);
        D("X", 0, -6, 6, 2);
        R("E", -4, -7, 9);
        R("w", -3, -7, 3);
        if (!back) R("Y", F - 3, 4, 7, 2);
      } else if (i === 73) {
        box(-3, -8, 6, 3, "v", "r");
        R("h", -2, -9, 4);
        if (!back) {
          outline("r", F, 3, F + (side ? 8 : 4), 4, 2);
          R("h", F, 2, 4);
        }
      } else if (i === 76) {
        cap("v", "r");
        band("U", "w", 8);
        L("r", 0, -6, -8, -5 + flutter, 4);
        oval(-9, -4 + flutter, 3, 3, "U", "w");
      } else if (i === 80) {
        spike(0, -5, 0, 6, "X", "i");
        if (!back) {
          R("o", -5, 0, 11, 5);
          oval(F, 2, 5, 4, "i", "w");
          D("d", F, 2, 2, shut ? 0 : 2);
          R("r", F, 3);
          R("w", F - 1, 1);
        }
      } else if (i === 10) {
        L("U", -5, -4, 5, -1, 2);
        R("v", -3, -4, 1, 3);
      }
      if (back) return;
      if ([17, 43, 62].includes(i)) {
        D(i === 17 ? "U" : "k", F, 2, 6, 5);
        if (i === 17) {
          D("U", 0, -2, 7, 4);
          R("w", -4, -4, 6);
        }
        for (let j of side ? [1] : both) {
          let x = side ? 5 : j * 3;
          D("k", x, 2, 2);
          R(i === 17 ? "V" : "q", x - 1, 2, 2, shut ? 1 : 2);
          R("y", x, 2);
        }
        for (let j = -1; j < 2; j++) R("w", F + 2 * j, 5, 1, 2);
      }
      if (i === 69 || i === 76) {
        D("2", F, 7, 6, 4);
        D("3", F, 7, 5, 3);
        R("4", F - 4, 6, 9);
        R("b", F - 1, 6, 3);
        R("4", F - 2, 9, 4);
      }
      if ([10, 30, 42, 46, 74].includes(i))
        for (let j of both) R("i", F + j * 2, 5, 1, 2);
      if (has("mask")) {
        R("I", F - 5, 4, 11, 3);
        R("J", F - 4, 4, 7);
      }
    });
  }
  function plumage(c) {
    const insect = c === 77,
      dark = [46, 73, 90].includes(c);
    for (let sign of side ? [-1] : both)
      mirror(sign, () => {
        const wave = round(sin((walk ? 2 : 3) * beat) * 5 + act * 4),
          z = Y - 20 - wave;
        if (insect) {
          oval(11, z + 3, 5, 7, "c", "E");
          oval(11, z + 10, 4, 4, "V", "l");
          D("w", 12, z + 1, 2);
        } else if (c === 46 || c === 90) {
          let pts = [
            [4, Y - 14],
            [12, z],
            [18, z - 1],
            [17, z + 10],
            [13, z + 7],
            [11, z + 12],
            [7, z + 9],
          ];
          P(c === 46 ? "v" : "A", pts);
          path("k", pts, 2);
          L(c === 46 ? "r" : "L", 12, z, 16, z + 6);
          L("Z", 6, Y - 14, 12, z);
        } else
          for (let m = 0; m < 4; m++) {
            const x = 18 - m * 2,
              h = z + m * 4;
            outline(dark ? "N" : "L", 4, Y - 11, x, h, 4);
            L(dark ? "A" : "w", 4, Y - 12, x, h - 1, 2);
            R(dark ? "V" : "U", x - 1, h, 2);
          }
      });
  }

  function equipment(j) {
    const i = id,
      kind = outfit.gear;
    const reach = kind === "punch" || kind === "claw" ? round(8 * hit) : 0;
    const x = j * ((side ? 11 : 10) + reach),
      z = Y - 9 + round(v * j * 1.5 - 4 * act);
    const rod = (c = "m", r = 11) => {
      outline(c, 0, -r, 0, 5, 1);
      R("g", 0, 2, 1, 2);
    };
    const pieces = (color, count = 8) => {
      glitter(x, z - 4, t * 1.18, count, 14, color);
    };
    hand(j, x - j, z);
    attach(x, z, () => {
      switch (kind) {
        case "cutlass":
        case "sabre":
        case "dagger":
        case "baton":
        case "lance":
        case "fork":
        case "scythe":
        case "axe":
        case "hammer":
        case "club":
        case "rake":
        case "bone":
        case "cucumber": {
          const long = ["lance", "fork", "scythe"].includes(kind),
            tool = ["club", "axe", "hammer", "rake"].includes(kind);
          const len = long
            ? 17
            : tool
              ? 12
              : kind === "dagger" || kind === "bone" || kind === "cucumber"
                ? 7
                : 11;
          const angle =
            -1.38 - 0.42 * pulse(ph, 0, 0.39) + (tool ? 1.97 : 1.63) * hit;
          const pt = (n, q = 0) => [
            round(j * (n * cos(angle) - q * sin(angle))),
            round(n * sin(angle) + q * cos(angle)),
          ];
          const metal =
            kind === "fork"
              ? "Y"
              : kind === "baton"
                ? "c"
                : kind === "cucumber"
                  ? "e"
                  : "U";
          outline(tool || long ? "m" : metal, ...pt(-3), ...pt(len), 2);
          if (tool) {
            if (kind === "rake") {
              for (let n of [-3, 0, 3])
                outline("L", ...pt(len, n), ...pt(len + 4, n), 1);
              outline("U", ...pt(len, -3), ...pt(len, 3), 1);
            } else if (kind === "club") {
              outline("b", ...pt(4), ...pt(len), 5);
              L("m", ...pt(4, -1), ...pt(len, -1));
              for (let n = 0; n < 3; n++)
                D("U", ...pt(5 + 3 * n, n % 2 ? 2 : -2), 1);
            } else if (kind === "hammer") {
              outline("A", ...pt(len - 1, 4), ...pt(len - 1, -4), 5);
              L("U", ...pt(len + 1, 4), ...pt(len + 1, -4));
              L("L", ...pt(len - 1, 2), ...pt(len - 1, -3), 2);
            } else {
              for (const q of both) {
                const pts = [
                  pt(len),
                  pt(len + 2, 5 * q),
                  pt(len - 4, 5 * q),
                  pt(len - 2),
                ];
                P("A", pts);
                path("k", pts);
                L("w", ...pt(len + 1, 4 * q), ...pt(len - 3, 4 * q));
              }
            }
          } else if (kind === "fork") {
            for (const n of [-3, 0, 3])
              outline("Y", ...pt(len - 5, n), ...pt(len, n), 1);
            L("g", ...pt(len - 5, -3), ...pt(len - 5, 3), 2);
          } else if (kind === "scythe") {
            const pts = [pt(12, -3), pt(16), pt(16, 4), pt(14, 7), pt(8, 9)];
            path("k", pts, 4);
            path("L", pts, 2);
            path("l", pts);
          } else if (kind === "lance") {
            outline("g", ...pt(len - 4), ...pt(len + 1), 3);
            L("w", ...pt(len - 4), ...pt(len + 3));
            gem(...pt(len - 4), i === 60 ? "C" : "y");
          } else if (kind === "bone") {
            for (let n of [-2, len]) for (let q of both) D("w", ...pt(n, q), 1);
          } else if (kind === "cucumber") {
            L("T", ...pt(0), ...pt(len), 3);
            R("G", ...pt(5));
          } else {
            L("w", ...pt(2, 1), ...pt(len, 1));
            outline("g", ...pt(2, -3), ...pt(2, 3), 1);
            if (kind === "sabre" || kind === "cutlass")
              L("l", ...pt(len), ...pt(len + 2, -2), 2);
          }
          break;
        }
        case "harp": {
          path(
            "k",
            [
              [0, 2],
              [-4, -7],
              [2, -9],
              [4, -5],
              [0, 2],
            ],
            3,
          );
          path("g", [
            [0, 2],
            [-4, -7],
            [2, -9],
            [4, -5],
            [0, 2],
          ]);
          for (let k of [-2, 0, 2]) R(k ? "i" : "y", k, -7, 1, 6);
          break;
        }
        case "veil":
        case "fan":
        case "leaf": {
          for (let n = -2; n <= 2; n++) {
            let a = n * (2 + act),
              b = -8 + abs(n);
            L(
              kind === "leaf" ? "e" : kind === "fan" ? "r" : "q",
              0,
              0,
              a,
              b,
              3,
            );
            L(n % 2 ? "w" : "y", 0, 0, a, b);
            R(kind === "leaf" ? "l" : "X", a - 1, b, 2);
          }
          break;
        }
        case "flask":
        case "glass": {
          box(-1, -8, 3, 6, "U", "w");
          oval(0, -4, 4, 4, "A", i === 31 ? "e" : "v");
          R(i === 31 ? "E" : "P", -2, -5, 4);
          R("w", -2, -6, 2);
          break;
        }
        case "pan":
        case "lens": {
          outline("b", 0, 0, j * 2, -5, 2);
          oval(j * 2, -6, 4, 4, "I", kind === "pan" ? "A" : "C");
          if (kind === "pan") {
            D("w", j * 2, -6 - round(12 * hit), 3, 2);
            D("g", j * 2, -6 - round(12 * hit), 1);
          } else R("w", j * 2 - 2, -8, 3);
          break;
        }
        case "flag":
        case "orb":
        case "wand":
        case "star":
        case "flake": {
          rod(i === 62 ? "A" : "g");
          if (kind === "flag") {
            box(j > 0 ? 0 : -7, -12, 8, 5, "U", "w");
            D("r", 4 * j, -10, 1);
          } else if (kind === "orb") {
            oval(0, -12, 4, 4, "V", "D");
            gem(0, -12, "Z");
          } else {
            star(0, -11, 4, kind === "flake" ? "l" : "y");
            diamond(i === 41 ? "q" : "C", 0, -11, 2, 2);
            R("w", 0, -12);
          }
          break;
        }
        case "firstaid":
        case "gift":
        case "book": {
          if (i === 76) bowGift();
          box(
            -4,
            -5,
            8,
            7,
            i === 39 ? "U" : i === 76 ? "e" : "J",
            i === 68 ? "C" : "w",
          );
          R(i === 39 ? "r" : "g", -3, -3, 6, 2);
          R(i === 39 ? "r" : "g", -1, -4, 2, 5);
          if (i === 68 && act > 0.1) {
            R("w", -5, -5, 11, 5);
            R("Y", 0, -5, 1, 6);
            L("l", 0, -4, round(sin(beat * 5) * 5), -8, 2);
          }
          break;
        }
        case "bread":
          art(
            [
              "..kkkkk..",
              ".kYiyiyk.",
              "kYiyiyiYk",
              "koXXXXXok",
              ".kmaaaak.",
              "..kkkkk..",
            ],
            -4,
            -5,
          );
          break;
        case "tea":
          art(
            [
              ".kkkkk..",
              "kwiwwwkk",
              "kwUUUkUk",
              ".kUUUkk.",
              "kyyyyyyk",
              "kkkkkkkk",
            ],
            -4,
            -5,
          );
          break;
        case "rope": {
          let a = 4 + round(hit * 5),
            b = -5 + round(sin(beat * 2) * 2);
          D("k", 0, b, a + 1, 4);
          D("X", 0, b, a, 3);
          D("b", 0, b, a - 1, 2);
          R("g", 0, b + 3, 1, 4);
          break;
        }
        case "plane":
        case "kite": {
          let u = j * round(14 * hit),
            q = -4 - round(12 * act);
          if (i === 101) {
            L("w", 0, 0, u, q);
            diamond("k", u, q, 4, 5);
            diamond("r", u, q, 3, 4);
            R("y", u, q - 3, 1, 6);
          } else {
            P("U", [
              [u + 6 * j, q],
              [u - 4 * j, q - 3],
              [u - 2 * j, q + 3],
            ]);
            L("w", u - 3 * j, q - 2, u + 5 * j, q);
            R("r", u, q);
          }
          break;
        }
        case "kunai": {
          let dx = j * round(16 * hit);
          for (let k = 0; k < 4; k++)
            outline(
              "U",
              dx,
              -2,
              dx + 4 * cos(t * 9 + (k * PI) / 2),
              -2 + 4 * sin(t * 9 + (k * PI) / 2),
              1,
            );
          R("q", dx, -2);
          break;
        }
        case "clubs": {
          for (let k = 0; k < 3; k++) {
            let u = (k * tau) / 3 + t * 5,
              b = -5 - abs(sin(u)) * act * 21;
            oval(
              round((act ? 11 : 3) * cos(u)) - j * round(act * 9),
              b,
              2,
              2,
              ["r", "c", "o"][k],
              ["P", "l", "y"][k],
            );
          }
          break;
        }
        case "spray":
          outline("I", -2, 1, 4, -5, 3);
          R("L", 1, -5, 4);
          break;
        case "claw":
          for (let n = -1; n < 2; n++)
            outline("U", 0, n * 2, j * 5, n * 2 - 3, 1);
          break;
        case "punch":
          oval(j, -1, 3, 3, "v", "r");
          R("y", -1, -2, 3);
          break;
      }
    });
    if (act < 0.09) return;
    switch (kind) {
      case "hammer":
      case "axe":
      case "club":
        smash(j * 14);
        break;
      case "cutlass":
      case "sabre":
      case "scythe":
      case "dagger":
      case "claw":
      case "lance":
      case "baton":
        arc(
          x,
          z,
          kind === "lance" ? 21 : 15,
          i === 43 ? "Z" : i === 75 ? "y" : "l",
          j,
        );
        if (hit > 0.5) star(x + j * 13, z - 2, 3, i === 61 ? "Z" : "E");
        break;
      case "rake":
        for (let n = 0; n < 3; n++) {
          let h = round((5 + n * 2) * hit);
          if (h < 2) continue;
          let a = j * (11 + n * 4);
          L("G", a, 0, a, -h, 2);
          L("T", a, -h + 2, a - 3, -h, 2);
          L("e", a, -h + 1, a + 3, -h - 2, 2);
        }
        break;
      case "spray":
        for (let n = 0; n < 19; n++) {
          let u = n / 19;
          R(
            n % 3 ? "C" : "l",
            x + u * 19,
            z - 6 - round(7 * sin(PI * u)) + 4 * u + sin(t * 22 + n),
            2,
            2,
          );
        }
        break;
      case "punch":
        if (hit > 0.15) {
          star(x + j * 4, z, round(hit * 6), "y");
          L("h", x - j * 5, z + 4, x + j * 6, z + 4);
        }
        break;
      case "harp":
      case "fan":
      case "leaf":
      case "veil":
      case "glass":
      case "fork":
      case "firstaid":
      case "cucumber":
      case "flake":
      case "orb":
      case "star":
      case "wand": {
        const c = {
          harp: "y",
          fan: "P",
          leaf: "E",
          veil: "P",
          glass: "r",
          fork: "h",
          firstaid: "P",
          cucumber: "C",
          flake: "l",
          orb: "Z",
          star: "P",
          wand: "y",
        }[kind];
        for (let n = 0; n < 7; n++) {
          const a = (n * tau) / 7 + t * 2,
            u = round(15 * cos(a)),
            k = round(-17 + 13 * sin(a));
          if (i === 39) {
            L("q", u - 2, k, u + 2, k, 2);
            L("q", u, k - 2, u, k + 2, 2);
            R("w", u, k);
          } else if (i === 11) {
            D("y", u, k, 1);
            R("y", u + 1, k - 4, 1, 5);
            R("w", u + 1, k - 4, 2);
          } else if (i === 73 || i === 35 || i === 33) {
            L(c, u - 1, k + 1, u + 2, k - 1, 2);
            R("w", u, k);
          } else star(u, k, round(2.5 * act), c);
        }
        if (i !== 11) sparkRing(0, -4, 14 * act, c);
        break;
      }
      case "tea":
      case "bread":
      case "pan":
        for (let q = 0; q < 3; q++)
          R(
            "w",
            x + sin(beat * 3 + q) * 3,
            z - 8 - ((t * 12 + q * 4) % 11),
            2,
            2,
          );
        break;
      default:
        pieces(i === 10 ? "T" : i === 31 ? "E" : "y");
    }
  }
  function bowGift() {
    for (let j of both) diamond("r", j * 2, -6, 2, 2);
  }
  function citizen() {
    const i = id,
      robe = has("robe"),
      armored = has("plate"),
      j = side || back || duel ? 1 : -1;
    const hover = has("wings") || i === 43 || i === 71;
    if (hover) G.translate(0, -3 - round(1.5 * sin(beat * 2)));
    if (has("child")) Y += 3;
    if (i === 80 || i === 74) Y -= 2;
    if (i === 10) Y += 1 + round(sin(beat));
    if (has("wings")) plumage(i);
    if (!back && has("cape")) mantle();
    if (girl && !back) locks(Y - 22, false);
    if (has("sash")) {
      const end = -13 - round(abs(v) * 3),
        z = Y - 12 + round(2 * sin(beat * 2));
      path(
        "k",
        [
          [-3, Y - 13],
          [-9, Y - 12],
          [end, z],
        ],
        5,
      );
      path(
        i === 79 ? "q" : "r",
        [
          [-3, Y - 13],
          [-9, Y - 12],
          [end, z],
        ],
        3,
      );
    }
    for (let sign of both) boots(sign);
    const w = has("fur") ? 7 : has("child") ? 4 : 5;
    for (let n = 0; n < 14; n++) {
      const b = Y - 16 + n,
        u = n / 13;
      if ((!robe && n > 10) || b > -3) break;
      const a = round(w + (robe ? 4 * u * u : 0)),
        x = round((robe ? 1 : 0.4) * sin(beat * 2 - u * 3) * u);
      R("k", x - a, b, a * 2 + 1, 2);
      R(A, x - a + 1, b, a * 2 - 1);
      R(B, x - a + 2, b, a * 2 - 3);
      R(C, x - a + 2, b, 2);
      if (robe || has("coat")) {
        const d = 1 + round(u * 2);
        R(
          [43, 62].includes(i) ? "N" : i === 33 && n > 5 ? "r" : "U",
          x - d,
          b,
          2 * d + 1,
        );
        R(
          [43, 62].includes(i) ? "V" : i === 33 && n > 5 ? "v" : "w",
          x - d,
          b,
          d,
        );
        R(i === 71 ? "E" : "g", x + d + 1, b);
        if (n === 12) R(i === 71 ? "l" : "g", x - a + 1, b, 2 * a - 1);
      }
      if (has("apron") && n > 3) R(i === 69 ? "m" : "w", -3, b, 7);
      if (armored && n % 3 === 0) R("U", x - a + 1, b, a * 2 - 1);
      if (i === 17) {
        R("I", -3, b, 7);
        if (n % 2 === 0) R("U", -3, b, 7);
        R("w", 0, b);
      }
      if (i === 66 && n === 8) R("y", -4, b, 9);
    }
    if (!back) {
      R(A, -5, Y - 10, 11, 2);
      R("g", F - 1, Y - 10, 3, 2);
      if (has("sash")) R(i === 79 ? "q" : "r", -5, Y - 14, 11, 3);
      if (has("fur"))
        for (let k = -2; k < 3; k++)
          D(k % 2 ? "X" : "i", k * 2, Y - 14 + abs(k), 1, 2);
      pin(F, Y - 13, i === 43 ? "q" : "C");
    }
    if (has("cape") && back) mantle();
    if (back || side) {
      const dx = side ? -5 : 0;
      if (has("shell")) oval(dx, Y - 10, 6, 6, "G", "e");
      if (has("pack") || has("tank")) {
        box(
          dx - 4,
          Y - 14,
          9,
          8,
          has("tank") ? "A" : "b",
          has("tank") ? "U" : "m",
        );
        R("g", dx - 1, Y - 11, 3, 2);
      }
    }
    if (duel)
      hand(
        -1,
        -w - 1 + round(duel.guard * 6),
        Y - 9 - round(duel.guard * 3 + v * 2 + act * 2),
      );
    else if (!side) hand(-j, -j * (w + 1), Y - 9 + round(v * 2));
    else hand(-1, round(v * 3) - 2, Y - 8);
    top();
    equipment(j);
  }

  // Small animals: articulated paws, a separate ear layer, and a tail that passes behind the body.
  function companion() {
    const [shade, fur, light, eye] = {
      15: "mYXe",
      19: "LUwC",
      83: "bmoY",
      84: "qPFC",
      85: "LUwe",
      97: "aoXg",
      98: "moXc",
      99: "mYXa",
    }[id];
    const panda = id === 19,
      fox = id === 97,
      bear = id === 83,
      lamb = id === 85,
      cat = id === 15,
      dog = id === 98,
      pig = id === 84,
      ham = id === 99;
    const w = ham ? 7 : bear ? 10 : 8,
      h = ham ? 6 : bear ? 9 : 7,
      sw = round(sin(beat * 2)),
      fl = round(hit * (pig ? 4 : 2)),
      x = F + fl,
      b = Y - h - (ham ? 4 : bear ? 9 : 7) - round(act * 2),
      paw = panda ? "N" : pig ? "q" : fur;
    function tail() {
      const u = back ? 1 : -1,
        z = Y - 6 + sw;
      if (fox) {
        for (let j = 0; j < (cast ? 3 : 1); j++) {
          const a = cast ? (j - 1) * 0.79 : 0,
            e = round(10 * cos(a) + sin(beat) * 2),
            f = round(8 * sin(a));
          mirror(j === 2 ? 1 : -1, () => {
            outline(shade, 3, z, e, z - 6 - f, 6);
            oval(e, z - 5 - f, 5, 5, "a", "o");
            spike(e + 1, z - 7 - f, 3, 6, "X", "i");
            L("i", e, z - 8 - f, e + 3, z - 10 - f, 2);
          });
        }
      } else if (dog || cat) {
        let a = -11 + round(sin(beat * 3) * 2);
        outline(fur, -3, z, -10, z - 1, 3);
        outline(fur, -10, z - 1, a, z - 8, 3);
        R("i", a - 1, z - 9, 3, 3);
        if (cat) R("a", a - 1, z - 6, 3, 1);
      } else if (pig) {
        D("k", u * 8, z, 3);
        D("P", u * 8, z, 2);
        R("Q", u * 8, z, 2);
      } else oval(back ? 0 : -6, z + 1, 3, 3, shade, light);
    }
    if (!back) tail();
    feet(0, 0, bear ? 5 : 3, paw, panda ? "A" : "i");
    oval(0, Y - h + 1, w - 2, h - 1, panda ? "k" : shade, panda ? "N" : fur);
    if (!back) D("i", F, Y - h + 2, w - 4, h - 4);
    for (const j of both) {
      const lifts = j === 1 && [15, 98, 83].includes(id) ? hit * 8 : act * 2;
      const dx = j * (w - 2) + F + round(side ? v * j * 2 : 0);
      oval(dx, Y - h + 1 - lifts + v * j * 2, 2, 3, paw, panda ? "A" : light);
      if (lifts > 3) D("P", dx, Y - h + 1 - lifts, 1);
      mirror(j, () => {
        const a = w - 2 + x * j,
          z = b - h + 2 + sw * (j > 0 ? 1 : 0);
        if (cat || fox || pig) {
          const pts = [
            [a - 5, z + 2],
            [a + 2, z - (fox ? 8 : 5)],
            [a + 3, z + 6],
          ];
          P(fur, pts);
          path("k", pts, 2);
          L(fox ? "N" : "H", a, z + 1, a + 1, z - (fox ? 4 : 2), 2);
        } else if (dog || lamb) {
          oval(a + 1, z + (lamb ? 3 : 5), 3, lamb ? 3 : 6, "b", "m");
        } else
          oval(
            a,
            z,
            ham ? 3 : 4,
            ham ? 3 : 4,
            panda ? "I" : shade,
            panda ? "N" : ham ? "P" : light,
          );
      });
    }
    if (!back) {
      R(cat || dog ? "r" : "G", F - w + 3, b + h - 1, w * 2 - 5, 2);
      pin(F, b + h + 1, fox ? "C" : "Y");
    }
    oval(x, b, w, h, lamb ? "U" : fur, lamb ? "w" : light);
    if (lamb) {
      if (!back) D("m", x + F, b + 1, 6, 5);
      for (let j = -2; j <= 2; j++)
        oval(x + j * 3, b - h + 1 + abs(j), 3, 3, "U", "w");
    }
    if (back) return;
    const a = x + F,
      ey = b + 1;
    if (!lamb && !pig) D("i", a, b + 3, fox ? 6 : 4, 3);
    for (let j of side ? [1] : both) {
      if (panda) D("N", a + j * 4, ey, 3, 3);
      if (fox) L("v", a + j * 4, ey, a + j * 6, ey - 2, 2);
      if (cat || ham || pig) R("H", a + 5 * j - 1, ey + 2, 3);
      if (cat)
        for (let n = 0; n < 2; n++)
          L("b", a + 5 * j, ey + 1 + n, a + 9 * j, ey + n * 3);
    }
    pupils(a, ey, ham || lamb ? 3 : 4, eye, fox);
    if (!shut && (panda || lamb))
      for (let j of side ? [1] : both)
        R("w", a + j * (lamb ? 3 : 4) - 1, ey - 2, 2, 2);
    if (pig) {
      oval(a + F, b + 3, 4, 3, "q", "H");
      for (let j of both) R("Q", a + F + j * 2, b + 2, 1, 2);
    } else {
      R(ham ? "Q" : "k", a + F - 1, ey + 1, 3);
      R("k", a + F, ey + 2);
      R("a", a + F - 1, ey + 3, 3);
    }
    if (cat || fox)
      for (let j of [-1, 0, 1])
        R(shade, x - 1 + j * 3, b - h + 2, 2, j ? 2 : 3);
    if (panda) {
      outline("G", -8, b + 10, -12, b - 2 - hit * 5, 2);
      for (let j of both)
        L("e", -11, b + 1 - hit * 5, -11 + 5 * j, b - 3 - hit * 5, 2);
    }
    if (ham) {
      oval(0, Y - 4, 2, 3, "b", "A");
      L("i", 0, Y - 6, 0, Y - 3);
    }
    if (act > 0.08) {
      mote(x, b + 2, 7, 15, fox ? "E" : panda ? "T" : lamb ? "w" : "z");
      if (cat || bear)
        for (let i = 0; i < 3; i++) arc(x + 4, b + i * 3, 12, "y");
      if (fox)
        for (let j of both) {
          oval(14 * j, b + 4 * sw, 3, 4, "c", "E");
          L("l", 14 * j, b + 4 * sw, 14 * j + sw, b + 4 * sw - 6);
        }
      if (lamb || pig)
        for (let j of both)
          D(lamb ? "w" : "X", j * 14 * act, -3 - hit * 4, round(hit * 3));
    }
  }
  function bird() {
    const owl = id === 86,
      ch = id === 58,
      coat = ch ? "g" : owl ? "m" : "B",
      lit = ch ? "y" : owl ? "o" : "J";
    const jump = round(hit * (owl ? 7 : ch ? 5 : 2) + (walk ? abs(v) * 2 : 0)),
      z = Y - (ch ? 8 : 11) - jump,
      x = F,
      w = ch ? 7 : 9;
    feet(0, -jump, 3, "o", "g");
    if (ch) outline("g", x, z - 4, x - 3 + v, z - 9, 2);
    if (owl) for (let j of both) spike(6 * j, z - 6, 3 * j, 5, "b", "X");
    oval(0, z, w, ch ? 7 : 10, coat, lit);
    for (let j of both) {
      let a = round(sin(beat * (ch ? 5 : 2)) * 2 + act * 8),
        u = j * (w + 1 + round(act * 4));
      outline(coat, j * (w - 2), z, u, z + 4 - a, 3);
      L(lit, j * (w - 2), z - 1, u, z + 3 - a);
      if (owl) R("X", u - 1, z + 4 - a, 2);
    }
    if (!back) {
      D(ch ? "i" : "w", x, z + 3, w - 4, ch ? 3 : 6);
      if (!ch)
        for (let j of side ? [1] : both) {
          D(owl ? "i" : "U", x + j * 3, z - 2, 4, 5);
          D("w", x + j * 3, z - 2, 3, 4);
        }
      pupils(x, z - 2, 3, owl ? "g" : "c", owl);
      diamond("a", x + F, z, 3, 2);
      R("Y", x + F - 2, z - 1, 5);
      R("g", x + F - 1, z - 1, 2);
      if (!ch) {
        R(owl ? "a" : "r", x - 5, z + 3, 11, 2);
        pin(x, z + 4, owl ? "C" : "z");
      }
    }
    if (act > 0.1) {
      mote(0, z, 7, 16, ch ? "y" : "l");
      if (id === 27)
        for (let m = -2; m <= 2; m++) diamond("C", m * 6, -2, 4, 1 + hit);
    }
  }
  function steed() {
    let wing = id === 82,
      z = Y - 11 - round(hit * (wing ? 7 : 4)),
      x = side ? 7 : 0,
      b = z - 8,
      sw = round(sin(beat * 2) * 2),
      mane = wing ? "C" : "V",
      glow = wing ? "l" : "P";
    for (let j of both)
      for (let n of both) {
        const a = j * (side ? 6 : 4) + n * 2 * v * j,
          h = z + 10 - (n === 1 ? 0 : 2) - max(0, n * j * v) * 3;
        outline(n < 0 ? "L" : "U", j * 4, z, a, h, 3);
        R("g", a - 1, h - 1, 3, 2);
      }
    function maneTail() {
      for (let j = 0; j < 3; j++)
        outline(
          j === 1 ? glow : mane,
          side ? -6 : 0,
          z - 3 + j,
          side ? -14 + sw : 4 + sw,
          z + 5 + j,
          2,
        );
    }
    if (!back) maneTail();
    oval(0, z, side ? 9 : 7, 6, "L", "w");
    outline("U", x, z, x, b, 7);
    if (wing) attach(0, z - Y + 11, () => plumage(82));
    else if (hit > 0.08)
      for (let j = 0; j < 4; j++) arc(0, z, 18 + j, "PglE"[j], -1, 0.8);
    for (let j of both) spike(x + 4 * j, b - 5, j * 2, 5, "U", "P");
    for (let j = 0; j < 4; j++)
      oval(x - (side ? 5 : 4) + sw, b - 2 + j * 3, 4, 4, mane, glow);
    oval(x, b, 7, 7, "U", "w");
    for (let j = -1; j <= 1; j++)
      L(mane, x + j * 2, b - 6, x + j * 2 - 4 + sw, b - 3, 3);
    if (!wing) spike(x + F, b - 5, F * 2, 9, "Y", "z");
    if (back) {
      maneTail();
      return;
    }
    oval(x + F, b + 4, 4, 3, "L", "U");
    R("A", x + F - 1, b + 4, 3);
    pupils(x + F, b, 3, wing ? "c" : "V");
    pin(x + F, b - 4, wing ? "C" : "q");
    if (act > 0.08) mote(x, b, 8, 16, wing ? "l" : "z");
  }
  function wildActor() {
    if ([15, 19, 83, 84, 85, 97, 98, 99].includes(id)) companion();
    else if ([27, 58, 86].includes(id)) bird();
    else if ([47, 82].includes(id)) steed();
    else if ([12, 55, 90].includes(id)) sentinel();
    else if ([50, 52, 88, 92, 93, 95].includes(id)) arthropod();
    else if ([53, 87, 89, 94].includes(id)) marine();
    else elemental();
  }
  // Machine, mummy and stone guardian share a pivot but different joints and attacks.
  function sentinel() {
    const bot = id === 12,
      rock = id === 90,
      x = F,
      b = Y - 20 - round(2 * act),
      z = Y - 9;
    const c = bot ? "A" : rock ? "N" : "L",
      h = bot ? "U" : rock ? "A" : "i",
      gemColor = bot ? "E" : rock ? "r" : "g";
    if (rock) plumage(id);
    feet(0, 0, 4, c, h);
    box(-6, z - 5, 13, 11, c, h);
    box(-4, z - 4, 9, 6, h, rock ? "L" : "w");
    for (let j of both) {
      const u = j * (8 + round(hit * 4)) + round(side ? v * j * 3 : 0),
        end = z + 2 + j * v * 3 - 9 * act;
      outline(c, j * 5, z - 3, u, end, 4);
      box(u - 2, end - 2, 5, 4, h, rock ? "L" : "w");
      if (!bot && !rock) {
        const points = [
          [u, end],
          [u + j * 4, end - 2],
          [u + j * (5 + 7 * act), end + 2 * sin(beat * 4)],
          [u + j * (5 + 12 * act), end - 6 * act],
        ];
        path("A", points, 3);
        path("i", points, 2);
      }
    }
    if (!back) gem(F, z - 1, gemColor);
    if (bot) {
      outline("L", x, b - 5, x + v, b - 10, 1);
      oval(x + v, b - 10, 2, 2, "r", "y");
      box(x - 10, b - 2, 21, 6, "c", "l");
      box(x - 8, b - 6, 17, 12, "L", "w");
      box(x - 7 + F, b - 3, 14, 6, "I", "A");
      if (!back)
        for (let j of side ? [1] : both)
          R("E", x + F + 3 * j - 1, b - (shut ? 0 : 2), 2, shut ? 1 : 4);
      else for (let j = -3; j < 4; j += 3) R("L", j, b - 1, 1, 4);
      if (hit > 0.1) {
        const a = side || duel ? 1 : -1;
        L("C", x, z, x + a * 29 * hit, z - 3, 4);
        L("w", x, z, x + a * 29 * hit, z - 3, 2);
        star(x + a * 29 * hit, z - 3, 3);
      }
    } else if (rock) {
      for (let j of both) {
        spike(x + j * 6, b - 4, j * 5, 8, "A", "L");
        spike(x + j * 8, b, j * 5, 3, "A", "L");
      }
      oval(x, b, 9, 8, "N", "A");
      if (!back) {
        oval(x + F, b + 3, 6, 3, "N", "L");
        R("k", x + F - 4, b + 3, 9, 2 + hit * 2);
        for (let j of both) R("w", x + F + 3 * j, b + 3, 1, 2);
        pupils(x + F, b - 1, 4, "r", true);
        gem(x + F, b - 5, "R");
      }
      if (act > 0.1) sparkRing(F, b + 5, 22 * act, "Z");
    } else {
      oval(x, b, 8, 8, "L", "i");
      for (let a = -4; a <= 5; a += 3) L("L", x - 6, b + a, x + 6, b + a - 2);
      if (!back) {
        box(x - 6 + F, b - 2, 12, 4, "N");
        pupils(x + F, b, 3, "g");
        L("s", x + F - 6, b - 2, x + F + 3, b + 3, 2);
      }
      if (act > 0.1) mote(x, b, 7, 18, "y");
    }
  }
  function arthropod() {
    const spider = id === 50,
      bee = id === 52,
      crab = id === 88,
      beetle = id === 92,
      lady = id === 93,
      eye = id === 95;
    const hover = bee || eye || lady,
      z =
        Y -
        (hover ? 13 : 8) +
        round(hover ? 2 * sin(beat * 2) : 0) -
        round(hit * 3);
    const c = spider
        ? "N"
        : bee
          ? "g"
          : crab
            ? "r"
            : beetle
              ? "I"
              : lady
                ? "R"
                : "V",
      lit = spider
        ? "V"
        : bee
          ? "y"
          : crab
            ? "h"
            : beetle
              ? "A"
              : lady
                ? "h"
                : "Z";
    if (eye) {
      for (let j of both)
        mirror(j, () => {
          let u = z + round(4 * sin(beat * 3));
          let a = [
            [6, z],
            [12, u - 5],
            [16, u - 4],
            [14, u + 3],
            [11, u + 1],
            [9, u + 5],
            [6, z],
          ];
          P("V", a);
          path("k", a, 2);
          R("Z", 12, u - 3, 3);
        });
      oval(0, z, 9, 10, c, lit);
      if (!back) {
        const a = F + round(2 * cos(beat)),
          h = shut ? 1 : 7;
        D("w", F, z, 7, h);
        D("R", a, z, 5, min(6, h));
        D("k", a, z, 2, min(5, h));
        if (!shut) R("w", a - 2, z - 4, 3, 3);
        if (hit > 0.05) {
          sparkRing(a, z, 18 * hit, "P");
          star(a, z, round(hit * 6), "y");
        }
      }
      return;
    }
    for (let j of both)
      mirror(j, () => {
        if (bee || (lady && act > 0.2)) {
          const lift = round(4 * sin(beat * 6));
          oval(7, z - 6 - lift, 5, 6, "C", "l");
          L("w", 5, z - 4, 9, z - 9 - lift);
        } else
          for (let n = 0; n < (spider ? 4 : 3); n++) {
            let a = 7 + n * 2,
              h = z + 3 - n * 2 + round(sin(beat * 2 + n * PI) * j * 2);
            let pts = [
              [4, z + 2],
              [a, h],
              [a + 2, h + 4],
            ];
            path("k", pts, 3);
            path(lit, pts, 1);
          }
        if (crab) {
          let dx = 13 - round(hit * 6),
            b = z - 6 - act * 4;
          outline("R", 6, z, dx, b, 3);
          oval(dx, b, 4, 4, "R", "h");
          spike(dx - 2, b - 2, -1 + hit * 3, 4, "r", "X");
          spike(dx + 2, b - 2, 1 - hit * 3, 5, "r", "X");
        }
      });
    if (bee) {
      outline("N", -3, z, side ? -13 : 0, side ? z + 3 : z + 10, 2);
      if (side) {
        oval(-4, z, 8, 6, "Y", "g");
        for (let j = -9; j <= -2; j += 4) R("N", j, z - 4, 2, 9);
      } else {
        oval(0, z + 3, 6, 7, "o", "g");
        R("N", -5, z + 3, 11, 2);
        R("N", -4, z + 7, 9, 2);
      }
    } else
      oval(side ? -3 : 0, z - 2, lady ? 9 : 8, crab ? 4 : lady ? 8 : 7, c, lit);
    if (lady) {
      L("k", 0, z - 8, 0, z + 3);
      for (let j of both)
        for (let n = 0; n < 3; n++)
          D("k", j * (n % 2 ? 6 : 4), z - 6 + 3 * n, 1);
      D("k", 0, z - 7, 1);
      R("i", -3, z - 8, 2);
    }
    if (spider) diamond("P", side ? -4 : 0, z - 6, 3, 3);
    if (beetle) {
      R("L", -5, z - 7, 4);
      L("A", -4, z - 6, -4, z + 2);
    }
    const x = side ? 5 : 0,
      b = z + (crab ? -1 : bee ? -3 : lady ? 4 : 2);
    if (!back) {
      if (bee || lady)
        for (let j of both)
          outline("N", x + j * 2, b - 4, x + j * 6, b - 10 + sin(beat) * 2, 1);
      oval(
        x,
        b,
        crab ? 9 : lady ? 6 : 7,
        crab || lady ? 5 : 6,
        lady ? "I" : crab ? "R" : bee ? "Y" : "k",
        lady ? "N" : bee ? "g" : crab ? "h" : "N",
      );
      if (beetle) {
        outline("I", x, b - 4, x + F * 3, b - 14, 3);
        for (let j of both)
          outline("A", x + F * 3, b - 14, x + F * 3 + j * 3, b - 17, 2);
        L("U", x - 1, b - 5, x + F * 3 - 1, b - 14);
      }
      if (crab) for (let j of both) oval(x + j * 4, b - 4, 3, 3, "U", "w");
      pupils(
        x,
        b - (crab ? 4 : 0),
        crab ? 4 : 3,
        spider ? "P" : beetle ? "T" : "c",
        beetle,
      );
      if (spider || beetle)
        for (let j of both) diamond("i", x + 2 * j, b + 3, 1, 2);
      if (bee || lady) {
        R("H", x - 1, b + 2, 3);
        if (!shut)
          for (let j of side ? [1] : both) R("w", x + 3 * j - 1, b - 2, 2, 2);
      }
    }
    if (act > 0.1) {
      if (spider) {
        for (let j = 0; j < 8; j++)
          L(
            "l",
            0,
            z,
            18 * act * cos((j * PI) / 4),
            z + 10 * act * sin((j * PI) / 4),
          );
        sparkRing(0, z, 16 * act, "w");
      } else if (bee) diamond("Y", x, b + 8, 3, 4);
      else if (crab) for (let j of both) arc(0, b, 15, "y", j);
      else mote(0, z, 7, 16, lady ? "z" : "C");
    }
  }
  function marine() {
    const fish = id === 87,
      jelly = id === 94,
      turtle = id === 89;
    const sw = round(2 * sin(beat * 2)),
      z = Y - (turtle ? 8 : 13) + (turtle ? 0 : sw) - round(hit * 3),
      x = F;
    if (turtle) {
      feet(0, 0, 6, "G", "T");
      oval(-F, z, 10, 8, "G", "e");
      for (let j = -1; j < 2; j++)
        diamond("G", -F + j * 5, z - 3 + (j ? 1 : 0), 3, 4);
      R("Y", -F - 8, z + 4, 17, 2);
      L("T", -F - 6, z - 5, -F - 2, z - 7);
      R("E", -F - 4, z - 6, 3);
      if (!back) {
        const a = x + (side ? 6 : 0),
          b = z + 1 - hit * 3;
        oval(a, b + 1, 6 - round(hit * 3), 5 - round(hit * 3), "e", "T");
        if (hit < 0.5) {
          D("i", a + F, b + 2, 4, 2);
          pupils(a + F, b, 3, "G");
          R("G", a + F - 1, b + 2, 3);
        }
      }
      if (act > 0.1) {
        sparkRing(0, z, 17 * act, "E");
        gem(0, z - 3, "z");
      }
      return;
    }
    if (fish) {
      for (let j of side ? [-1] : both)
        mirror(j, () => {
          const a = [
            [4, z],
            [13 + sw, z - 6],
            [11 + sw, z],
            [13 + sw, z + 5],
            [4, z],
          ];
          P("o", a);
          path("k", a, 2);
          L("X", 7, z, 11 + sw, z - 3, 2);
        });
      spike(-2, z - 5, -4, 4, "o", "g");
      oval(0, z, 9, 7, "c", "C");
      D("l", x, z + 3, 6, 3);
      for (let j of both) diamond("w", j * 5, z - 3, 1, 2);
      if (!back) {
        pupils(x, z, 4, "B");
        R("h", x + (side ? 6 : 0) - 1, z + 2, 3, 2);
      }
      if (act > 0.1)
        for (let k = 0; k < 6; k++) {
          let a = (ph * 2 + k / 6) % 1;
          oval(12 * sin(3 * k) + a * 7, z - a * 16, 2, 2, "C", "w");
        }
      return;
    }
    const base = jelly ? "V" : "v",
      lit = jelly ? "C" : "R",
      shine = jelly ? "l" : "h";
    for (let j = -3; j <= 3; j++) {
      let a = round(2 * sin(beat * 3 + j * 2)),
        b = z + 9 + round(2 * cos(beat * 2 + j));
      let bends = [
        [2 * j, z + 2],
        [j * 3 + a, z + 6],
        [j * 3 - a, b],
        [4 * j, b - 2],
      ];
      path("k", bends, 4);
      path(j % 2 === 0 ? lit : base, bends, 2);
      R(shine, 4 * j, b - 3, 2);
    }
    oval(0, z - 1, 9 + (jelly ? sw : 0), 8, base, lit);
    D(shine, -3, z - 6, 3, 1);
    if (jelly) {
      R("E", -8, z + 2, 17, 2);
      for (let j = -2; j <= 2; j++) diamond("l", j * 4, z + 2, 2, 2);
      star(3, z - 5, 2);
    }
    if (!back) {
      pupils(x, z - 1, 4, jelly ? "V" : "B");
      if (!jelly) {
        oval(x + F, z + 2, 3, 3, "q", "P");
        D("v", x + F, z + 2, 1);
      }
    }
    if (act > 0.08) {
      if (jelly) {
        sparkRing(0, z, 16 * act, "E");
        mote(0, z, 7, 15, "l");
      } else
        for (let j = 0; j < 7; j++) {
          let u = (ph * 2 + j / 7) % 1;
          D(
            j % 2 ? "N" : "I",
            (side || duel ? 1 : -1) * (6 + 15 * u),
            z + 3 + sin(j * 2) * u * 9,
            round(act * (4 - u * 2)),
          );
        }
    }
  }
  function elemental() {
    const frog = id === 28,
      fire = id === 54,
      cactus = id === 56,
      snow = id === 57,
      root = id === 91,
      dino = id === 96;
    let a = F,
      z = Y - (frog ? 8 : dino ? 15 : 11) - round(hit * (frog ? 12 : 3)),
      sw = round(sin(beat * 2) * 2);
    if (fire) {
      z += sw;
      for (let j of [-1, 1, 0]) {
        const x = j * 5,
          b = z - 13 + abs(j) * 7 + sw * j,
          s = sin(beat * 3 + j) * 3;
        const pts = [
          [x - 5, z + 3],
          [x + s - 2, b + 6],
          [x + s + 1, b],
          [x + 3, b + 8],
          [x + 5, z + 2],
        ];
        P("R", pts);
        path("k", pts);
        L("O", x, z, x + s, b + 4, 3);
      }
      oval(0, z + 3, 9, 7, "R", "O");
      D("g", 0, z + 4, 6, 4);
      diamond("z", -2, z + 2, 3, 5);
      pupils(a, z + 3, 3, "v", true);
      for (let j = 0; j < 5; j++) {
        let u = (t * 1.5 + j * 0.2) % 1;
        diamond("Y", 7 * sin(j * 8 + u), z - 9 - 10 * u, 1, 2);
      }
      if (act > 0.1) for (let j of both) arc(0, z, 15, "Y", j, t * 4);
      return;
    }
    if (dino) {
      const tail = [
        [0, z + 6],
        [-10, z + 9],
        [-15, z + 4 + sw],
        [-13, z + 12],
        [-5, z + 14],
        [0, z + 11],
      ];
      P("e", tail);
      path("k", tail, 2);
      feet(0, 0, 5, "G", "T");
      oval(0, z + 7, 7, 7, "G", "e");
      if (!back) D("i", F, z + 8, 4, 5);
      for (let j of both) {
        spike(j * 3 + a, z - 6, j * 2, 5, "R", "o");
        oval(6 * j + a, z + 6 - v * 2 * j, 2, 3, "G", "T");
      }
      oval(a, z, 9, 8, "e", "T");
      if (!back) {
        oval(a + F, z + 3, 7, 4, "G", "e");
        R("k", a + F - 5, z + 3, 11, 1 + hit * 3);
        for (let j of both) {
          R("w", a + F + j * 3, z + 3, 1, 2);
          R("G", a + F + j * 2, z + 1);
        }
        pupils(a + F, z - 2, 4, "Y", true);
        if (hit > 0.1)
          for (let j = 0; j < 5; j++)
            oval(
              a + F + (side || duel ? 1 : -1) * (7 + j * 4) * hit,
              z + 3 + sin(beat * 6 + j) * 2,
              3,
              3,
              "O",
              "y",
            );
      } else for (let j = -1; j < 3; j++) diamond("o", 0, z + 4 * j, 2, 3);
      return;
    }
    if (frog) {
      for (let j of both) {
        oval(j * 7, z + 4 + v * j, 4, 3, "G", "e");
        oval(j * 5, z - 4, 4, 4, "G", "T");
      }
      oval(0, z + 1, 8, 6, "G", "T");
      D("i", 0, z + 4, 5, 2);
      if (!back) {
        for (let j of side ? [1] : both) D("w", 5 * j, z - 4, 3);
        pupils(0, z - 4, 5, "G");
        path("k", [
          [-4 + a, z],
          [-2 + a, z + 2],
          [a + 2, z + 2],
          [a + 4, z],
        ]);
      }
      if (act > 0.1) mote(0, z + 5, 8, 15, "E");
      return;
    }
    if (snow) {
      for (let j of both)
        outline("b", j * 5, z + 4, 12 * j, z - 2 + sw * j - 5 * act, 2);
      oval(0, Y - 7, 8, 7, "L", "w");
      if (!back) for (let j = 0; j < 2; j++) R("B", F - 1, Y - 6 + j * 3, 2, 2);
      box(-6, z - 1, 13, 3, "v", "r");
      box(-6 + sw, z + 1, 3, 6, "r", "h");
      oval(0, z - 7, 7, 7, "U", "w");
      box(-6, z - 16, 12, 4, "c", "C");
      box(-8, z - 13, 16, 2, "B", "c");
      star(-3, z - 14, 2);
      if (!back) {
        pupils(a, z - 7, 3, "B");
        L("o", a, z - 5, a + 3, z - 5, 2);
      }
      if (act > 0.1) {
        mote(0, z - 4, 8, 18, "l");
        oval(12, z - 2 - 12 * hit, 3, 3, "U", "w");
      }
      return;
    }
    feet(0, 0, 3, root ? "m" : "G", root ? "X" : "T");
    if (cactus) {
      for (let j of both) {
        let pts = [
          [j * 4, z + 4],
          [j * 10, z + 2],
          [j * 10, z - 4 + sw * j - 4 * act],
        ];
        path("k", pts, 6);
        path("e", pts, 4);
        R("T", j * 10 - 1, pts[2][1] - 1, 2);
      }
      oval(0, z, 7, 10, "G", "e");
      for (let j of [-4, 0, 4]) L("T", j, z - 7, j, z + 6);
      for (let j of both)
        for (let n = 0; n < 3; n++) R("y", j * 5, z + 4 - n * 4, 2);
      for (let j = 0; j < 5; j++)
        D("q", 3 + 3 * sin(j * 1.26), z - 10 + 3 * cos(j * 1.26), 2);
      star(3, z - 10, 2);
    } else {
      for (let j of both) {
        outline("m", j * 4, z + 2, j * 10, z + sin(beat * 3) * j * 4, 2);
        oval(j * 6 + sw, z - 10, 6, 3, "G", "e");
        L("T", 0, z - 7, 10 * j + sw, z - 11);
      }
      oval(sw, z - 13, 3, 6, "G", "T");
      oval(0, z, 7, 8, "m", "X");
      R("i", -4, z - 5, 6);
    }
    if (!back) {
      pupils(a, z - 1, 3, root ? "a" : "G");
      D("b", a, z + 2, 1, 1 + 2 * hit);
    }
    if (act > 0.1) {
      mote(0, z, 8, 18, root ? "z" : "P");
      if (root)
        for (let j of both) {
          const b = z - 5 - j * sw;
          D("Z", j * 13, b, 2);
          R("Z", j * 13 + 1, b - 6, 1, 7);
          R("P", j * 13 + 1, b - 6, 3, 2);
        }
    }
  }
  // The six original starlit characters share their pixel shapes and palette
  // between both scenes. The optional pose adds battle-specific articulation.
  const originals = (() => {
    let fighting = false;
    const ink = ["#261b54", "#10162f", "#1b193e"];
    const hair = [
      [
        ["#574699", "#988edc", "#d4dbff", "#fffcff"],
        ["#4553ac", "#698afb", "#94eaff", "#f4fcff"],
        ["#604194", "#9b71d4", "#e2b8ff", "#fff2fd"],
      ],
      [
        ["#141e3a", "#273a68", "#45669a", "#94c8e7"],
        ["#795637", "#ba8960", "#f0d4a1", "#fffdef"],
        ["#202451", "#455589", "#8498ca", "#e4eef9"],
      ],
      [
        ["#38477c", "#758cc0", "#c3dcfc", "#ffffff"],
        ["#365698", "#479ddd", "#8eeaff", "#e6ffff"],
        ["#514583", "#8e76bb", "#d7b6f5", "#fff2fd"],
      ],
    ];
    const cloth = [
      [
        "#44338a #7065dc #c4ecff",
        "#7146b4 #b791ff #fff9ff",
        "#554498 #9784ec #fffaff",
      ],
      [
        "#192953 #265daa #93bdde",
        "#223160 #294d9b #729de6",
        "#161d47 #314680 #b4d0ef",
      ],
      [
        "#354478 #709ad2 #e0f5ff",
        "#3368b0 #6bd9ff #f8ffff",
        "#21295c #395296 #ecf5ff",
      ],
    ].map((row) => row.map((s) => s.split(" ")));
    let A,
      B,
      C,
      t,
      theme,
      id,
      side,
      back,
      walk,
      cast,
      step,
      beat,
      shut,
      ph,
      act,
      hit,
      v,
      lift,
      F,
      Y,
      hero,
      girl,
      monk;
    function setup(m, i, sec, mode, d) {
      theme = m;
      id = i;
      t = sec;
      side = d === "left" || d === "right";
      back = d === "back";
      walk = mode === "walk";
      cast = mode === "cast";

      hero = i === 0;
      girl = i === 1;
      monk = i === 2;
      p.k = ink[m];
      p.s = "#ffe2c0";
      if (i < 3) {
        [A, B, C] = cloth[m][i];
        [p[1], p[2], p[3], p[4]] = hair[m][i];
      }
      beat = t * 3.08;
      step = t * tau * ([1.66, 1.3, 1.32, 1.72, 1.44, 1.18][i] + 0);
      v = walk ? sin(step) : 0;
      ph = cast ? (t % 2.4) / 2.4 : 0;
      act = pulse(ph, 0.02, 0.9);
      hit = pulse(ph, 0.29, 0.68);
      lift = walk ? -round(abs(v) * 1.65) : sin(beat) > 0.61 ? -1 : 0;
      Y =
        lift +
        (hero && cast
          ? round(2 * pulse(ph, 0.08, 0.33) - 2 * pulse(ph, 0.32, 0.54))
          : 0);
      shut = (t + i * 0.71 + 0.33) % 3.42 < 0.13;
      F = side ? 2 : 0;
    }

    function paint(g, i, x, b, time, mode, dir) {
      fighting = false;
      pain = 0;
      stride = 0;
      guard = 0;
      G = g;
      setup(2, i, time, mode, dir);
      g.save();
      g.translate(round(x), round(b));
      if (dir === "left") g.scale(-1, 1);
      if (i < 3) person();
      else if (i === 3) slime();
      else if (i === 4) serpent();
      else dragon();
      g.restore();
    }
    function mirror(j, cb) {
      G.save();
      G.scale(j, 1);
      cb();
      G.restore();
    }
    function pin(x, b, c = "r") {
      diamond("j", x, b, 2, 2);
      diamond("g", x, b, 1, 2);
      R(c, x, b, 1, 2);
      R("w", x - 1, b - 1);
    }
    function oval(x, b, w, h, col, bright) {
      D("k", x, b, w, h);
      D(col, x, b, w - 1, h - 1);
      if (bright) D(bright, x - 1, b - 1, w - 2, h - 2);
    }
    function box(x, b, w, h, col, hl) {
      R("k", x - 1, b - 1, w + 2, h + 2);
      R(col, x, b, w, h);
      if (hl) {
        R(hl, x, b, w);
        R(hl, x, b, 1, h);
      }
    }
    function mitt(x, b, far = false) {
      D("k", x, b, 2);
      R(far ? "m" : "f", x - 1, b - 1, 3, 3);
      R("s", x - 1, b - 1, 3, 2);
      R("i", x - 1, b - 1, 2);
    }
    function boots(j) {
      const z = -round(max(0, side ? (walk ? -j * cos(step) : 0) : j * v) * 3);
      const x = side ? round(j * v * 4) : j * 3;
      R("k", x - 2, z - 7, 5, 7);
      R(A, x - 1, z - 7, 3, 5);
      R("k", x - 2, z - 3, side ? 6 : 5, 3);
      R(hero ? "b" : "A", x - 1, z - 4, 3, 3);
      R("g", x - 1, z - 4, 3);
      R(hero ? "m" : B, x - 1, z - 2, side ? 4 : 3);
      R("X", x - 1, z - 2);
    }
    const bangs = [
      [
        "......kk..kk...",
        "...kkk44kk3k...",
        "..k444433333kk.",
        ".k344433433333k",
        "k3433323433223k",
        "k3333233323322k",
        "k2322332123321k",
        "k2213321..1322k",
        ".11231.....122k",
        ".1.11.......11.",
      ],
      [
        "..kk...kk...kk.",
        "..k3kkk32kkk2k.",
        "kk23333433322k.",
        "k2343332222233k",
        ".k322232322122k",
        "k2321332211211k",
        "k32112321..112k",
        "k21..121....12k",
        ".1...11......1.",
      ],
      [
        "....kk...kk....",
        "..kk34kkk43kk..",
        ".k33444433323k.",
        "k3443332344333k",
        "k3333233323332k",
        "k2322333221223k",
        "k22132221.1232k",
        "k2112211...122k",
        "k1.121......12k",
        ".1.11........1.",
      ],
    ];
    const fringe = [
      [
        "k2333333343322k",
        "k3344433433333k",
        "k3333333323322k",
        "k2323323223332k",
        "k23221121.1322k",
        "k21..112...112k",
        "k2....1......1k",
      ],
      [
        "k3444344333322k",
        "k3333333233333k",
        "k3233332233322k",
        "k2323321212322k",
        "k22121..1..122k",
        "k21.1.......12k",
        "k1...........1k",
      ],
      [
        "k3334443334432k",
        "k3433333333333k",
        "k3333233323322k",
        "k2323332213322k",
        "k22113221.1232k",
        "k21..121...122k",
        "k1....1.....12k",
      ],
    ];
    function locks(H, foreground) {
      const sw = round(sin(beat * 1.26) * (walk ? 1.35 : 0.65));
      for (let j of both) {
        if ((side && j > 0) || (foreground && side)) continue;
        const x = j * (side ? 5 : monk ? 6 : 7);
        let end = girl ? Y - 6 : Y - 13;
        if (foreground) end = Y - (girl ? 12 : 13);
        let tip = x + sw - (side ? (walk ? 6 : 3) : 0);
        if (fighting) tip -= round(3 + 2 * act + 2 * sin(beat));
        else if (!side) tip = min(monk ? 6 : 7, max(monk ? -6 : -7, tip));
        if (!foreground) {
          L("k", x, H - 1, tip, end, 5);
          L("1", x, H - 1, tip, end, 3);
          L("2", x - 1, H, tip - 1, end - 1);
          L("3", x, H + 1, tip, end - 2);
          {
          }
        } else {
          L("1", x, H, x - j, end, 3);
          L("3", x - j, H, x - j, end - 1);
          R("4", x - j, H + 2, 1, 2);
          {
          }
          R("2", x - j, end - 1, 1, 2);
        }
      }
    }
    function crown(H) {
      if (hero) {
        {
          let x = side ? -5 : -6;
          R("k", x - 1, H - 1, 3, 2);
          R("g", x - 1, H - 1, 3);
          if (!back) {
            R("3", 2, H - 3, 1, 3);
            R("2", 2, H);
            L("2", -4, H - 1, -7, H + 1);
            R("4", -3, H - 4, 2);
          }
        }
      } else if (girl) {
        G.save();
        G.translate(side ? 1 : 0, H);
        {
        }
        {
        }
        {
          art(
            [
              "......k......",
              "..k..kyk..k..",
              ".kykkywykkyk.",
              "kgwygCCCgywgk",
              "kyggClwlCggyk",
              ".jgygCECgygj.",
              "...jjgCgjj...",
              ".....jgj.....",
            ],
            -6,
            -9,
          );
          R("w", -4, -6, 2);
          R("w", 0, -5);
          for (let j of both) {
            R("y", j * 7, -3, 1, 4);
            D("k", j * 7, 1, 1);
            R("l", j * 7, 1);
          }
        }
        G.restore();
      } else {
        G.save();
        G.translate(side ? 1 : 0, H);
        {
        }
        {
        }
        {
          art(
            [
              "....kkkkk....",
              "..kkwwwwwkk..",
              ".kwwwwwwwUUk.",
              "kwUUgggggUUwk",
              "kUgghlClhggUk",
              "kg...gCg...gk",
              "......g......",
            ],
            -6,
            -8,
          );
          for (let j of both) {
            R("y", j * 7, -3, 1, 6);
            diamond("J", j * 7, 4, 1, 2);
            R("C", j * 7, 4);
          }
        }
        G.restore();
      }
    }
    function top() {
      const H = Y - (girl ? 22 : 21);

      D("k", 0, H, 8, 7);
      R("k", -7, H, 15, 6);
      D("1", 0, H - 1, 7, 6);
      D("3", -1, H - 2, 6, 4);
      if (!back) {
        let x = F;
        D("f", x, H + 1, 6, 5);
        R("s", x - 5, H - 1, 11, 6);
        R("s", x - 4, H + 5, 9);
        R("s", x - 2, H + 6, 5);
        R("i", x - 2, H + 4, 4);
        if (!side) {
          art(hero ? bangs[theme] : fringe[theme], -7, H - (hero ? 7 : 5));
          if (!hero) locks(H, true);
        } else {
          art(
            hero ? bangs[theme].slice(0, 5) : fringe[theme].slice(0, 3),
            -7,
            H - (hero ? 7 : 5),
          );
          D("1", -3, H + 1, 4, 5);
          D("2", -3, H - 1, 4, 5);
          D("3", -3, H - 2, 4, 4);
          L("1", 0, H - 2, 2, H + 1, 3);
          L("3", 0, H - 4, 3, H, 2);
          L("2", 3, H - 3, 7, H, 3);
          L("3", 3, H - 4, 7, H - 1, 2);
          D("f", -1, H + 2, 1, 2);
          R("s", -2, H + 1, 2, 2);
          R("4", -4, H - 4, 3);
        }
        const wink = shut || (monk && act > 0.46) || (girl && act > 0.5);
        const e = H + 1;
        const colors = hero ? ["c", "C"] : girl ? ["G", "T"] : ["V", "Z"];
        for (let j of side ? [1] : both) {
          const u = side ? 5 : (j < 0 ? -4 : 2) + (fighting ? 1 : 0);
          if (wink) {
            R("d", u, e + 1, 3);
            if (act > 0.35) R("d", u + j, e);
          } else {
            R("k", u, e, 3, 3);
            R("k", u + (j < 0 ? -1 : 1), e, 3);
            R(colors[0], u + (j < 0 ? 1 : 0), e + 1, 2, 2);
            R("w", u, e);
            {
              R(colors[1], u + 1, e + 2);
              R("k", u + (j < 0 ? 2 : 0), e + 1);
            }
            {
            }
          }
          if (!hero) R("#ff9c8b", u + (j < 0 ? -1 : 1), H + 4, 2);
        }
        if (!side) {
          R(hero ? "d" : "#ad4b56", fighting ? 0 : -1, H + 5, 2);
          if (act > 0.62 && hero) R("v", 0, H + 6);
        }
      } else {
        if (!hero) {
          for (let i = -2; i <= 2; i++) {
            const x = i * 3,
              end =
                Y -
                (girl ? 6 : 11) +
                floor(sin(beat + i)) -
                (abs(i) === 2 ? 1 : 0);
            const tip = x + round(sin(beat + i * 0.4) * (walk ? 1.6 : 0.75));
            L("k", x, H, tip, end, 4);
            L("2", x, H - 1, tip, end - 1, 3);
            L("3", x - 1, H - 2, tip - 1, end - 3);
            R("4", x - 1, H + 1, 2);
          }
        } else
          for (let i = -2; i < 3; i++) {
            let q = i * 3;
            L("2", q, H, q - 1, H + 4 - abs(i % 2), 2);
            R("1", q - 1, H + 5 - abs(i % 2));
          }
        R("4", -4, H - 4, 4);
        R("4", 2, H - 3, 2);
      }
      crown(H);
      if (back && !hero) {
        for (let j of both) diamond(girl ? "C" : "U", j * 2, H + 4, 3, 2);
        pin(0, H + 4, "C");
      }
    }

    function mantle() {
      const length = hero ? 15 : girl ? 12 : 13;
      const [d, c, h] = hero
        ? ["#7f1538", "#d52643", "#ff6546"]
        : !hero && girl
          ? ["1", "2", "3"]
          : [A, B, C];
      for (let i = 0; i < length; i++) {
        const u = i / (length - 1),
          z = Y - 17 + i - (fighting ? round(4 * u * u * stride) : 0);
        const x = round(
          (fighting ? -(6 + stride * 8) : side ? -(walk ? 8 : 4) : 0) * u +
            sin(beat * 1.4 - i * 0.27) *
              u *
              (walk ? 1.5 : hero && !side ? 0.42 : 0.7),
        );
        let w = round((side ? 4 : 5) + u * (side ? 1 : 3));
        if (hero) w = round((side ? 4 : 5) + u * (side ? 1 : 5));
        R("k", x - w, z, w * 2 + 1, 2);
        R(d, x - w + 1, z, w * 2 - 1);
        R(c, x - w + 2, z, w * 2 - 4);
        R(h, x - w + 2, z, 2);
        R(d, x + round(w * 0.4), z);
        R(h, x - round(w * 0.32), z);
        if (hero && i === length - 2) R("h", x - w + 1, z, w * 2 - 1);
        if (!side && hero && i > 8) {
          let k = round(cos(beat) * 0.8 * u);
          R("r", x - w + 1, z, 2);
          R("h", x - w + 1, z);
          R(k > 0 ? "v" : "r", x + w - 2, z, 2);
        }
      }
      if (back && hero) {
        let x = side ? -3 : 0,
          z = Y - 10;
        diamond(d, x, z, 3, 4);
        diamond("g", x, z, 2, 3);
        diamond(c, x, z, 1, 2);
        star(x, z, 1, "w");
      }
    }
    function garb() {
      const z = Y - 16;
      if (!hero) {
        for (let i = 0; i < 14; i++) {
          const a = i / 13,
            w = round((side ? 3 : 4) + a * a * (girl ? 5 : 3));
          let x = round(
            a *
              (sin(beat * 1.55 - i * 0.33) * (walk ? 1.2 : 0.56) -
                (side && walk ? 2 : 0)),
          );
          if (!side && !walk) x = 0;
          const b = z + i,
            u = round(a * (girl ? 4 : 3));
          R("k", x - w, b, 2 * w + 1, 2);
          R(A, x - w + 1, b, 2 * w - 1);
          R(B, x - w + 2, b, 2 * w - 3);
          R("U", x - u, b, u * 2 + 1);
          R("w", x - u, b, u + 1);
          for (let j of both) {
            R(monk ? "g" : C, x + j * (u + 1), b);
            if (i > 9 && girl) R("E", x + j * (w - 2), b);
            if (i === 10) R("w", x + j * (u + 2), b, 1, 2);
          }
          if (i === 12) R(monk ? "g" : "w", x - w + 1, b, w * 2 - 1);
        }
        if (!back) {
          R(A, -5, Y - 10, 11, 2);
          R("g", -5, Y - 10, 11);
          R(monk ? "C" : "y", F - 1, Y - 10, 3, 2);
          if (girl && !side) {
            {
              for (let j of both) {
                L("l", j * 2, Y - 7, j * 5, Y - 5);
                R("C", j * 3, Y - 5);
              }
              R("E", -5, Y - 4, 11);
              R("l", -2, Y - 5, 5);
              R("w", -2, Y - 4, 5);
            }
          }
          if (monk) {
            R(C, -4, Y - 14, 9, 3);
            L(A, -3, Y - 14, F, Y - 10);
            L(A, 4, Y - 14, F, Y - 10);
          }
          pin(F, Y - 13, "e");
        }
      } else {
        box(-5, z, 11, 12, A);
        R(B, -4, z + 1, 8, 9);
        for (let j of both) {
          L("A", F, Y - 10, j * 4, Y - 13, 3);
          L(C, F, Y - 11, j * 4, Y - 14, 2);
          L("w", F, Y - 12, j * 4, Y - 14);
          {
          }
          R(C, j * 4 - 1, Y - 7, 2, 2);
        }
        if (!back) {
          R("U", -3, Y - 12, 7);
          R("L", -2, Y - 11, 5);
          R("w", -1, Y - 12, 2);
          R("C", 0, Y - 13, 1, 3);
        }
        R("k", -4, Y - 9, 9, 2);
        R("g", F - 1, Y - 9, 3, 2);
        R("j", F, Y - 9);
      }
    }
    function arm(j, x, z) {
      const sx = side ? 0 : j * 5,
        b = Y - 13;
      L("k", sx, b, x, z, 5);
      L(B, sx, b, x, z, 3);
      L(C, sx - 1, b - 1, x - 1, z - 1);
      const q = girl ? "w" : C;
      oval(sx, b, 3, 2, A, q);
      R(q, sx - 2, b - 1, 4);
      R("w", sx - 2, b - 1, 2);
      R("g", x - 1, z - 2, 3);
      mitt(x, z);
    }
    function shield() {
      const x = side ? -2 : 7,
        z = Y - 10 + round(v);
      G.save();
      G.translate(x, z);
      {
        art(
          [
            ".kkkkk.",
            "kUwwULk",
            "kUcccAk",
            "kLcgcAk",
            "kLgygAk",
            "kAcgcAk",
            ".kAcAk.",
            "..kUk..",
            "...k...",
          ],
          -3,
          -3,
        );
      }
      G.restore();
    }
    function blade() {
      const j = side || back ? 1 : -1,
        swing =
          min(1, max(0, (ph - 0.25) / 0.18)) -
          min(1, max(0, (ph - 0.54) / 0.24));
      const a = -1.34 - 0.81 * pulse(ph, 0.04, 0.5) + 1.89 * swing;
      const u = cos(a),
        v1 = sin(a),
        len = 14 + (act > 0.23 ? 1 : 0);
      const x = j * 8,
        z = Y - 8 - round(4 * act) + round(v * 1.6);
      const pt = (i, r = 0) => [
        round(x + j * (i * u - r * v1)),
        round(z + i * v1 + r * u),
      ];
      const c = "y";
      arm(j, x, z);
      L("k", ...pt(-2), ...pt(len), 3);
      L("k", ...pt(2, -3), ...pt(2, 3), 3);
      L("g", ...pt(2, -3), ...pt(2, 3), 2);
      L("y", ...pt(2, -3), ...pt(2, 3));
      L("k", ...pt(4), ...pt(len - 2), 4);
      L("L", ...pt(4), ...pt(len - 1), 3);
      L("l", ...pt(4, 1), ...pt(len - 1, 1));
      L("w", ...pt(5), ...pt(len));
      {
      }
      R("C", ...pt(2));
      R("s", x - 1, z, 2);
      if (hit > 0.01) {
        for (let i = 0; i < 33 * hit; i++) {
          let r = len + 1 + sin(i / 10) * 2,
            q = a - i * 0.052;
          R(i % 4 ? c : "w", x + j * cos(q) * r, z + sin(q) * r, 2, 2);
          if (i % 3 === 0)
            R("h", x + j * cos(q) * (r - 3), z + sin(q) * (r - 3), 2);
          {
          }
        }
        if (hit > 0.25) {
          for (let i = 0; i < 3; i++)
            star(x + j * (9 + i * 4), z + round(4 * hit) + (i % 2), 1, "y");
        }
        star(...pt(len), floor(4 * hit), c);
        glitter(x, z, t, 8, len, c);
      }
    }

    function grimoire() {
      const j = side || back ? 1 : -1,
        x = fighting ? 12 + round(2 * act) : (side ? 10 : 8) * j,
        z = fighting
          ? Y - 11 - round(5 * act + sin(beat * 1.8))
          : Y - 12 - round(3 * act + sin(beat * 1.8));
      G.save();
      G.translate(x, z);
      const spread = round(3 * act);
      for (let sign of both)
        mirror(sign, () => {
          const w = 4 + spread;
          P("k", [
            [0, -2],
            [w, -4],
            [w, 3],
            [0, 5],
          ]);
          R("J", 0, 0, w, 3);
          R("g", 1, 2, w - 1);
          L("L", 0, -1, w - 1, -2, 3);
          L("w", 0, -2, w - 1, -3, 2);
          R("U", 1, -1, w - 1);
          R("V", 1, -1, w - 2);
        });
      R("j", 0, -1, 1, 4);
      R("y", 0, 0);
      R("r", 2, 3, 1, 2);
      if (cast && act > 0.1) {
        const u = sin(beat * 4);
        P("w", [
          [0, -1],
          [round(6 * u), -2],
          [round(6 * u), -5 - abs(cos(beat * 4)) * 2],
          [0, -4],
        ]);
        star(0, -6 - round(act * 2), round(act * 3), "E");
      } else if (sin(beat * 2) > 0.42) star(0, -5, 1, "y");
      G.restore();
    }
    function blessing() {
      if (act < 0.08) return;
      const q = "E",
        base = side ? 7 : 0;
      {
        const r = 14 + 3 * hit;
        for (let k = 0; k < 42; k++) {
          const a = (k / 42) * tau + t * 2,
            x = base + r * cos(a),
            z = Y - 5 - hit * (girl ? 14 : 8) + 4 * sin(a);
          R(k % 2 ? "l" : monk ? "Z" : "C", x, z);
          if (k % 7 === 0) star(x, z, round(act * 2), k % 2 ? "E" : "y");
        }
        if (monk) {
          const b = Y - 29 - 7 * act;
          diamond("V", base, b, 3, 5);
          diamond("Z", base, b, 2, 4);
          star(base, b, round(3 * act), "E");
        } else
          for (let j of both)
            for (let i = 0; i < 3; i++) {
              let a = (t * 0.85 + i * 0.33) % 1;
              star(
                base + j * (12 + 4 * sin(beat + a * 3)),
                Y - 6 - 30 * a,
                round((1 - a) * 2),
                "y",
              );
            }
      }
      glitter(base, Y - 14, t * 0.84, 10, 16, q);
    }
    function person() {
      if (!back || monk) mantle();
      for (const j of both) boots(j);
      garb();
      if (!hero && !back) locks(Y - (girl ? 22 : 21), false);
      if (!side)
        for (const j of both) {
          {
          }
          let x = j * 6,
            z = Y - 9 + round(v * 2) * j;
          if (girl && cast) {
            x += round(2 * act * j);
            z -= round(5 * act);
          }
          arm(j, x, z);
        }
      if (back && (hero || girl)) mantle();
      top();
      if (side)
        arm(
          -1,
          round(v * 3) - 1 + (girl ? round(6 * act) : 0),
          Y - 9 - (girl ? round(5 * act) : 0),
        );
      if (hero) {
        if (!back) {
          for (let j of side ? [-1] : both) {
            let u = side ? -2 : j * 5;
            R("k", u - 3, Y - 15, 7, 4);
            R("A", u - 2, Y - 14, 5, 2);
            R("U", u - 2, Y - 15, 5);
            R("w", u - 2, Y - 15, 2);
            R("g", u - 2, Y - 12, 4);
          }
          R("v", F - 3, Y - 15, 7, 2);
          R("r", F - 2, Y - 15, 5);
          R("y", F + 2, Y - 15, 2);
          shield();
        }
        blade();
      } else {
        if (monk) {
          grimoire();
        }
        if (cast) blessing();
      }
    }

    const gels = [
      ["#51348e", "#8056cc", "#b88bed", "#edb6ff", "#fff2fd"],
      ["#132048", "#203d73", "#2e6eaf", "#6ca8e3", "#dff6ff"],
      ["#18459b", "#1675d1", "#24b6ec", "#64f3f3", "#d4fffa"],
    ];
    function bubble(x, y, r) {
      D("#2865c6", x, y, r + 1);
      D("#68f6f5", x, y, r);
      if (r > 1) D("#2798d7", x, y + 1, r - 1);
      R("w", x - 1, y - r + 1, r);
      R("E", x + 1, y);
    }
    function slime() {
      const [lo, dark, mid, lit, top] = gels[theme];
      const u = fighting
        ? (t * 0.68) % 1
        : walk
          ? (t * 1.68) % 1
          : cast
            ? (ph * 2) % 1
            : (t * 0.68) % 1;
      const leap = windowed(ph, 0.245, 0.37, 0.47, 0.555);
      const jump = fighting
        ? cast
          ? leap
          : 0
        : walk || cast
          ? max(0, sin(min(1, max(0, (u - 0.145) / 0.68)) * PI))
          : 0;
      const squash =
        fighting && cast
          ? 0.98 * bell(ph, 0.08, 0.27) +
            1.25 * bell(ph, 0.48, 0.65) +
            0.45 * bell(ph, 0.69, 0.89)
          : !fighting && (walk || cast)
            ? max(0, cos((u - 0.06) * tau) * 1.9 - 0.95)
            : 0.45 * sin(tau * u);
      const y = fighting
        ? -round(cast ? 3 * bell(ph, 0.62, 0.79) : 2 * max(0, sin(beat * 1.5)))
        : -round(jump * (cast ? 9 : 6));
      const h = 17 + round(2 * jump - 4 * squash - 4 * pain),
        w = 10 + round(3 * squash - 1.4 * jump + 3 * pain);
      const pivot = fighting
        ? round(1 + 4 * leap)
        : side
          ? round(1 + 2 * jump)
          : 0;
      {
      }
      G.save();
      {
      }
      for (let j = 0; j <= h; j++) {
        const n = j / h;
        let half = [
          0.06, 0.16, 0.19, 0.26, 0.35, 0.46, 0.63, 0.75, 0.85, 0.95, 1, 1, 1,
          0.98, 0.94, 0.86, 0.77, 0.65,
        ];
        const width = round(half[round(n * 17)] * w),
          x = round(pivot * (1 - n)),
          z = y - h + j;
        R("k", x - width, z, 2 * width + 1);
        if (j === 0 || j === h) continue;
        const i = max(0, width - 1);
        R(n > 0.84 ? lo : dark, x - i, z, i * 2 + 1);
        if (i > 1 && n < 0.88) R(mid, x - i, z, i * 2 - 1);
        if (n < 0.63 && i > 1) R(lit, x - i + 1, z, max(1, i * 1.6));
        if (i >= 3 && n < 0.52) R(top, x - i + 1, z, max(1, i * 0.72));
        if (n > 0.66 && n < 0.94 && width > 4) R(lit, x + width - 3, z, 2);
      }
      let z = y - round(h * 0.51);
      {
        R("w", -4, z - 2, 2, 2);
        R(top, -6, z, 2);
        R("w", 5, z, 2);
        path("E", [
          [-7, y - 4],
          [-4, y - 3],
          [0, y - 3],
          [4, y - 4],
          [7, y - 4],
        ]);
        const cx = round(sin(beat)),
          k = z - 1 - round(sin(beat * 1.57));
        diamond("#2154b6", cx, k, 3, 4);
        diamond("#a3fff9", cx, k, 2, 3);
        diamond("#3ca2e6", cx, k, 1, 2);
        R("w", cx, k - 2, 1, 3);
        R("w", cx - 1, k - 1);
        if (sin(beat * 1.7) > 0.58) star(cx + 1, k - 2, 2, "w");
        R("l", -7, y - 5);
        R("l", 6, y - 7);
      }
      if (!back) {
        const ex = side ? 5 : 0,
          b = y - round(h * 0.32);
        for (const j of side ? [1] : both) {
          const x = side ? ex : (fighting ? 1 : 0) + 4 * j;
          if (shut) {
            R("k", x - 1, b, 3);
            if (!shut) R("k", x, b - 1, 1, 2);
          } else {
            R("k", x - 1, b - 1, 3, 3);
            R("w", x - 1, b - 1);
            R("J", x, b + 1);
          }
          R("l", x + (j < 0 ? -2 : 0), b + 2, 2);
        }
        if (side) R("k", ex + 1, b + 2, 2);
        else if (jump > 0.42) {
          R("k", -1, b + 1, 3, 3);
          R("q", -1, b + 3, 3);
        } else {
          R("k", -1, b + 2, 3);
          {
            R("k", -2, b + 1);
            R("k", 2, b + 1);
          }
        }
      }
      G.restore();
      if (walk || cast)
        for (let j of both)
          if (squash > 0.26) D(mid, j * (w + 1), -3 - round(squash * 4), 1);
      if (cast && (!fighting || act > 0.15)) {
        for (let n = 0; n < 6; n++) {
          let q = (t * 0.8 + n * 0.33) % 1;
          bubble(
            (n % 2 ? -1 : 1) * (12 + 3 * sin(n + beat)),
            y - 3 - 19 * q,
            1 + (n % 2),
          );
        }
      }
    }
    const scales = [
      ["#462868", "#8252b9", "#c698f4", "#fff7ff", "#ffefac"],
      ["#111c3d", "#273b61", "#486e99", "#cee2ff", "#c2d4e8"],
      ["#0d324d", "#086970", "#13a99e", "#82fbda", "#b4f5cc"],
    ];

    function serpent() {
      const [lo, dark, mid, lit, belly] = scales[theme];
      const bite = fighting
          ? windowed(ph, 0.37, 0.485, 0.52, 0.66)
          : pulse(ph, 0.36, 0.62),
        coil = fighting ? bell(ph, 0.09, 0.47) : pulse(ph, 0.08, 0.48),
        s = sin(beat * 1.32),
        mov = walk ? 1 : 0;
      const q = mov ? step : beat;
      const x =
        round(sin(beat * 0.82) * 1.7) +
        round(
          F * 1.5 +
            (fighting ? 10 * bite - 4 * coil - pain * 4 : 8 * bite - 2 * coil),
        );
      const b =
        -14 +
        round(
          1.15 * s +
            (fighting ? -4 * coil + 2 * bite + pain * 2 : -3 * coil + 5 * bite),
        );
      const points = [];
      // Tail to neck. Radii taper into a curled tail.
      for (let n = 0; n <= 44; n++) {
        let u = n / 44,
          a = PI * (2.2 * u - 0.3);
        let a1 = 5.8 * cos(a) + 1.6 * sin(beat + n * 0.25) * (1 - u);
        let z = -3 + 2 * sin(a) - u * 1.5;
        if (mov) {
          a1 = side ? u * 18 - 13 : 7 * cos(u * 6.5 + q);
          z = -4 + (side ? 2 * sin(8 * u + q) : 2.5 * cos(u * 4));
        }
        points.push([round(a1), round(z), round(1 + 2 * min(1, u * 2.5))]);
      }
      let [xx, yy] = points.at(-1);
      for (let n = 1; n <= 18; n++) {
        const u = n / 18;
        points.push([
          round(
            xx * (1 - u) +
              x * u -
              sin(u * PI) * (side ? 3 : 4) +
              mov * sin(2 * step + u * 5),
          ),
          round(yy * (1 - u) + u * (b + 1)),
          3,
        ]);
      }
      for (let pass = 0; pass < 3; pass++)
        for (let n = 0; n < points.length; n++) {
          const [a, z, r] = points[n],
            rad = r - pass;
          if (rad < 0) continue;
          D(
            pass === 0 ? "k" : pass === 1 ? dark : mid,
            a,
            z - (pass === 2 ? 1 : 0),
            rad,
          );
          if (pass === 2) {
            if (n % 6 < 2) R(lit, a, z - 2, 2);
            if (n % 9 === 0) {
              R("E", a - 1, z - 1, 2);
              R("e", a, z);
            }
            {
            }
            {
            }
            if (n >= 46 && !back) {
              R(n % 5 === 0 ? "u" : belly, a + 1, z, 2);
            }
          }
        }
      for (let i of [6, 13, 18, 25, 32, 40]) {
        let [u, z, r] = points[i];
        if (z >= -5 && r > 1) {
          R(lo, u - 1, z, 2);
          R(lit, u - 1, z - 1, 2);
          R("e", u, z + 1);
        }
      }
      {
        for (let j of both) {
          let a = x + 6 * j;
          L("k", x + j * 3, b + 1, a, b - 3, 3);
          L("E", x + j * 3, b + 1, a, b - 3);
          L("G", x + j * 4, b, a + j, b - 1);
          R("y", a, b - 3);
        }
      }
      const tongue = sin(beat * 2.6) > 0.54 || bite > 0.05;
      if (!back && tongue) {
        const u = x + (side ? 5 : 0),
          z = b + 3,
          len = 3 + round(2 * sin(t * 17));
        if (side) {
          R("r", u, z, len + 1);
          R("r", u + len + 1, z - 1);
          R("r", u + len + 1, z + 1);
        } else {
          R("r", u, z, 1, len + 1);
          R("r", u - 1, z + len + 1);
          R("r", u + 1, z + len + 1);
        }
      }
      oval(x, b, 6, 4, lo, mid);
      R(lit, x - 3, b - 3, 6);
      R("w", x - 3, b - 3, 2);
      {
      }
      {
      }
      {
        for (let j = -1; j <= 1; j++)
          diamond(j === 0 ? "E" : dark, x + 2 * j, b - 2, 1, 1);
      }
      if (back) {
        D(mid, x, b + 1, 4, 2);
        return;
      }
      R(belly, x - 4 + F, b + 2, 9);
      R("i", x - 3 + F, b + 3, 6);
      for (const j of side && !fighting ? [1] : both) {
        let a = x + (side ? (fighting ? 1 + 3 * j : 3) : 3 * j);
        if (shut) R("k", a - 1, b, 3);
        else {
          L("k", a - j, b, a + j, b - 1, 3);
          R("g", a - 1, b, 3);
          R("y", a - j, b);
          R("k", a, b, 1, 2);
        }
      }
      if (!side) {
        R("k", x - 1, b + 2, 2);
        R("i", x - 2, b + 2, 1, 2);
        R("i", x + 2, b + 2, 1, 2);
      }
      if (bite > 0.4) {
        box(x - 3 + F, b + 1, 7, 3, "v");
        R("w", x - 2 + F, b + 1, 1, 2);
        R("w", x + 2 + F, b + 1, 1, 2);
        R("P", x - 1 + F, b + 3, 3);
        star(x + 5 + F, b + 3, 2);
      }
      if (cast && act > 0.15) {
        for (let j = 0; j < 6; j++) {
          let u = (t * 1.5 + j / 6) % 1;
          diamond("G", x + round(sin(j * 5) * 11), -u * 23, 1, 2);
          R("E", x + round(sin(j * 5) * 11), -u * 23);
        }
      }
    }

    const drakes = [
      [
        "#393272",
        "#7361bb",
        "#b2a2f8",
        "#fbf7ff",
        "#ffecab",
        "#564ea9",
        "#6fbeff",
        "#ffc6ff",
      ],
      [
        "#101833",
        "#233768",
        "#3265b2",
        "#89c6f9",
        "#ffbf4b",
        "#131d45",
        "#314780",
        "#5076a4",
      ],
      [
        "#16193f",
        "#292965",
        "#42449d",
        "#91a2fa",
        "#e0f4ff",
        "#37338d",
        "#697deb",
        "#52dedf",
      ],
    ];
    function dragon() {
      const [lo, dark, mid, lit, gold, shade, mem, ray] = drakes[theme];
      const beatW = fighting ? t * 3.13 + ph * 6.28 : t * (walk ? 9.1 : 3.13);
      const flap = sin(beatW),
        inhale = fighting ? bell(ph, 0.03, 0.49) : pulse(ph, 0.01, 0.43),
        breath = fighting
          ? windowed(ph, 0.36, 0.46, 0.675, 0.805)
          : pulse(ph, 0.32, 0.9);
      const y = -round(walk ? 1.9 * abs(v) : 0.76 * sin(beat)),
        sway = round(1.4 * sin(beat * 0.82));
      const body = y - 13;
      const hx = round(
        (side ? 8 : 0) +
          (side ? 1 : -1) * (-inhale * 3 + breath * 2 - pain * 3),
      );
      const hz = y - 24 - round(inhale * 5) + round(breath * 3 + pain * 3);
      function tail() {
        let path = [],
          sgn = back ? 1 : -1;
        for (let n = 0; n <= 26; n++) {
          const u = n / 26;
          const x = sgn * round((side ? 3 : 0) + u * (side ? 21 : 21));
          const z =
            y -
            8 +
            round(
              4 * sin(u * PI) + sin(beat * 1.7 + u * 6) * u * 3 - u ** 3 * 5,
            );
          path.push([x, z, round(4 - 3 * u)]);
        }
        for (let k = 0; k < 3; k++)
          for (let [x, z, r] of path)
            if (r >= k)
              D(
                k === 0 ? "k" : k === 1 ? lo : mid,
                x,
                z - (k === 2 ? 1 : 0),
                r - k,
              );
        for (let j = 3; j < path.length; j += 4) {
          const [x, z, r] = path[j];
          diamond(dark, x, z - r, 2, 2);
          R(lit, x, z - r - 1, 1, 2);
        }
        let [x, z] = path[26];
        {
          diamond("k", x, z, 3, 4);
          diamond(gold, x, z, 2, 3);
          R("w", x - 1, z - 1);
        }
      }
      function wing(j, far) {
        G.save();
        G.translate(0, body);
        G.scale(j, 1);
        let dz = -round(flap * (walk ? 6 : 4) + inhale * 4);
        let bend = round((1 - cos(beatW)) * 1.5);
        const a = [4, -3],
          el = [13 + round(flap), -10 + floor(dz * 0.6)],
          tip = [27 - bend, -13 + dz],
          base = [6, 4];
        const tint = far ? shade : mem;
        {
          const spike = [15, -16 + floor(dz * 0.61)],
            hook = [20, -14 + floor(dz * 0.8)];
          let end = [26 - bend, 5 + dz],
            notch = [21 - bend, 1 + dz],
            v1 = [18 - bend, 6 + dz],
            v2 = [14, 2 + dz],
            v3 = [11, 6 + dz];
          {
            end = [26 - bend, dz];
            notch = [20 - bend, -6 + dz];
            v1 = [18 - bend, 4 + dz];
            v2 = [15, dz];
            v3 = [12, 8 + dz];
            hook[1] -= 1;
            tip[1] -= 1;
          }
          {
          }
          const edges = [tip, end, notch, v1, v2, v3, base];
          const outline = [a, el, hook, ...edges, a];
          P("k", outline);
          path("k", outline);
          P(tint, [
            a,
            el,
            [hook[0], hook[1] + 1],
            [tip[0] - 1, tip[1] + 1],
            ...edges.slice(1).map(([x, z]) => [x - 1, z - 1]),
            base,
          ]);
          P(shade, [el, [end[0] - 1, end[1] - 2], notch, v1]);
          P(ray, [el, [hook[0], hook[1] + 2], [tip[0] - 2, tip[1] + 1], notch]);
          for (let point of [end, v1, v3]) {
            L(lo, ...el, ...point, 2);
            L(mid, el[0], el[1] - 1, point[0] - 1, point[1] - 1);
          }
          path("k", [a, el, hook, [tip[0] - 1, tip[1]]], 3);
          path(mid, [a, el, hook, [tip[0] - 1, tip[1]]], 2);
          L(lit, 6, -6, ...el);
          L(lit, ...el, ...hook);
          L("k", ...el, ...spike, 3);
          L(gold, ...el, ...spike);
          {
            L("w", ...spike, 14, spike[1] + 2);
            L("l", ...hook, tip[0] - 1, tip[1]);
            L("E", el[0], el[1], v1[0] - 1, v1[1] - 2);
            P("#7de7fc", [
              el,
              [hook[0], hook[1] + 3],
              [tip[0] - 3, tip[1] + 2],
              notch,
            ]);
            P("#629edc", [el, notch, [end[0] - 1, end[1] - 1]]);
            L("A", ...hook, ...notch);
            L("l", hook[0] + 1, hook[1] + 2, notch[0] + 1, notch[1]);
            L("l", el[0], el[1], notch[0], notch[1]);
            diamond("E", ...hook, 1, 2);
            for (let i = 0; i < 4; i++) {
              let x = 16 + i * 2 - bend,
                z = dz - 7 - (i % 2) * 2;
              if (i === floor(t * 3) % 4) star(x, z, 1, "w");
              else R("l", x, z);
            }
          }
        }
        G.restore();
      }
      function leg(j, near) {
        const x = side ? j * 6 + round(v * j * 4) : j * 7,
          z = y * 0 - round(max(0, j * v) * 3);
        oval(x, z - 5, 4, 5, lo, near ? mid : dark);
        box(x - 3, z - 3, 7, 4, near ? mid : dark, lit);
        for (let i = -1; i <= 1; i++) {
          let u = x + i * 3;
          R("k", u - 1, z - 1, 3, 3);
          R(gold, u - 1, z, 2);
          R("w", u, z - 1);
        }
      }
      if (!back) tail();
      if (fighting) {
        G.save();
        G.translate(3, -1);
        wing(1, true);
        G.restore();
      } else if (side) wing(-1, true);
      else for (let j of both) wing(j, false);
      leg(1, false);
      let w = 8;
      oval(0, body, w, 11, lo, mid);
      if (!back) {
        const x = side ? 4 : 0;
        oval(x, body + 2, 6, 8, dark, gold);
        for (let j = 0; j < 3; j++) {
          let a = body + 1 + j * 3;
          R("V", x - 4, a, 9);
          R("l", x - 3, a - 1, 6);
        }
      } else
        for (let j = 0; j < 4; j++) {
          diamond(lo, 0, body - 3 + 4 * j, 3, 3);
          diamond(lit, 0, body - 4 + 4 * j, 2, 2);
        }
      leg(-1, true);
      if (side) wing(-1, false);
      for (let j of side ? [1] : both) {
        let x = j * (side ? 4 : 8) + round(j * v * 1.5),
          z = body + 2 + round(1.5 * j * v - 3 * inhale);
        L("k", j * 7, body - 3, x, z, 6);
        L(dark, j * 7, body - 3, x, z, 4);
        L(mid, j * 7 - 1, body - 4, x - 1, z, 3);
        {
        }
        {
          R("C", x - 1, z - 2, 3);
          R("l", x, z - 2);
        }
        R(lit, x - 2, z - 3, 2);
        R("k", x - 2, z, 5, 3);
        R("w", x - 2, z, 1, 2);
        R(gold, x + 1, z, 1, 2);
      }
      G.save();
      G.translate(hx, hz);
      // Each dragon has its own crest, horns and ear fins.
      for (let j of both) {
        {
          P("k", [
            [j * 3, -3],
            [j * 12, -9],
            [j * 8, -2],
            [j * 5, 0],
          ]);
          L("L", j * 4, -4, j * 10, -7, 3);
          L("w", j * 5, -5, j * 11, -8);
          R("w", j * 10, -8);
          for (let n = 0; n < 3; n++) {
            const q = j * (12 - n);
            L("k", j * 5, 2 + n, q, 3 * n - 4, 3);
            L(n % 2 ? "C" : mid, j * 5, 2 + n, q, 3 * n - 4);
          }
        }
      }
      oval(0, 0, 9, 7, lo, mid);
      P(lit, [
        [-7, -3],
        [-2, -6],
        [5, -4],
        [0, -1],
      ]);
      {
        diamond("k", 0, -4, 3, 5);
        diamond("C", 0, -4, 2, 4);
        R("w", 0, -6, 1, 3);
        for (let j of both) {
          diamond(dark, j * 4, -4, 1, 2);
          R("l", j * 4, -5);
        }
      }
      if (back) {
        for (let i = 0; i < 3; i++) {
          diamond(dark, 0, -3 + i * 4, 3, 2);
          diamond(gold, 0, -4 + i * 4, 1, 2);
        }
        G.restore();
        tail();
        return;
      }
      const dx = side ? (fighting ? 5 : 6) : 0;
      for (let j of side && !fighting ? [1] : both) {
        const x = side ? (fighting ? 2 + 4 * j : 4) : j * 5;
        {
          L("k", x - j, 1, x + 2 * j, -1, 4);
          if (!shut) {
            L("E", x - j, 1, x + 2 * j, -1, 2);
            R("k", x, -1, 1, 3);
            R("w", x + j, -1);
          }
          L(lo, x - 2 * j, 0, x + j * 2, -3, 2);
          R(lit, x - j, -2, 2);
          {
          }
        }
      }
      const snout = side ? 7 : 5;
      oval(dx, 5, snout, 3, lo, lit);
      for (let x of [-2, 2]) R("k", dx + x + F, 4, 1, 1);
      {
        R(lit, dx - 4, 5, 9, 2);
        R("k", dx - 2 + F, 5);
        R("k", dx + 2 + F, 5);
      }
      R("k", dx - 3, 7, 7);
      R("w", dx - 3, 7, 1, 2);
      R("w", dx + 3, 7, 1, 2);
      {
      }
      if (breath > 0.04) {
        D("k", dx, 7, 4, 1 + round(breath * 2));
        D("v", dx, 7, 3, round(breath * 2));
        R("P", dx - 2, 8, 4);
      }
      G.restore();
      const x = hx + dx + (side ? 5 : 0),
        z = hz + 7;
      if (inhale > 0.42) glitter(x, z, t, 6, 7, gold);
      if (breath > 0.02) {
        const n = round((side ? (fighting ? 8 : 11) : 15) * breath);
        for (let i = n; i >= 0; i--) {
          const u = i / max(n, 1),
            ox = x + (side ? i : round(sin(i * 0.3 + beat * 3) * 3 * u)),
            oz = z + (side ? round(3 * u * sin(i * 0.5 + beat * 3)) : i);
          let r = round((2 + u * 3 + sin(beat * 4 - i * 0.81)) * breath);
          D("J", ox, oz, r + 1);
          D("V", ox, oz, r);
          D("E", ox, oz, max(0, r - 2));
          {
          }
        }
        for (let j = 0; j < 7; j++) {
          let u = (t * 1.8 + j * 0.1428) % 1,
            s = round(6 * sin(4 * j)),
            a = x + (side ? 12 * u : s),
            b = z + (side ? s : 16 * u);
          star(a, b, 1, "w");
        }
      } else if (sin(beat) > 0.74) {
        for (let j = 0; j < 3; j++) {
          let u = (t * 1.2 + j * 0.34) % 1;
          R("l", x + (side ? u * 5 : sin(j) * 4), z - u * 8, 2);
        }
      }
    }

    let pain = 0,
      stride = 0,
      guard = 0;
    const smooth = (v, a, b) => {
      let q = min(1, max(0, (v - a) / (b - a)));
      return q * q * (3 - 2 * q);
    };
    const windowed = (v, a, b, c, d) => smooth(v, a, b) - smooth(v, c, d);
    const bell = (x, a, b) => sin(PI * max(0, min(1, (x - a) / (b - a))));
    function sabre() {
      const prep = windowed(ph, 0.06, 0.37, 0.39, 0.52),
        slash = windowed(ph, 0.38, 0.53, 0.59, 0.83);
      let reach = round(4 * slash + 2 * guard),
        x = 10 + reach,
        z = Y - 10 - round(6 * prep + 2 * slash);
      const ang =
        -1.14 +
        0.05 * sin(beat) -
        0.68 * prep +
        1.53 * slash +
        0.18 * pain +
        0.23 * guard;
      const at = (l, w = 0) => [
        x + round(l * cos(ang) - w * sin(ang)),
        z + round(l * sin(ang) + w * cos(ang)),
      ];
      arm(1, x - 1, z);
      for (let c of ["k", "B"]) L(c, ...at(-4), ...at(4), c === "k" ? 4 : 2);
      const pts = [
        at(3, -2),
        at(13, -2),
        at(18),
        at(13, 2),
        at(3, 2),
        at(3, -2),
      ];
      P("U", pts);
      path("k", pts);
      L("w", ...at(4, -1), ...at(14, -1));
      L("L", ...at(4, 1), ...at(13, 1));
      L("C", ...at(6), ...at(14));
      R("w", ...at(16));
      if (prep > 0.25 || slash > 0.12) L("y", ...at(5), ...at(15));
      L("k", ...at(3, -4), ...at(3, 4), 3);
      L("g", ...at(3, -4), ...at(3, 4), 2);
      L("y", ...at(3, -4), ...at(3, 4));
      pin(...at(3), "C");
      R("y", ...at(-4), 2, 2);
      mitt(x, z);
      let cut = windowed(ph, 0.39, 0.495, 0.5, 0.62);
      if (cut > 0) {
        for (let k = 0; k < round(37 * cut); k++) {
          let a = ang - k * 0.054,
            r = 19 + sin(k / 10) * 2;
          R(k % 4 ? "y" : "w", x + r * cos(a), z + r * sin(a), 2, 2);
          R("o", x + (r - 3) * cos(a), z + (r - 3) * sin(a));
        }
      }
      if (act > 0.1) star(...at(18), round(1 + 2 * act));
    }
    function stance() {
      const lunge = windowed(ph, 0.3, 0.46, 0.58, 0.77);
      const channel = windowed(ph, 0.07, 0.41, 0.64, 0.93);
      if (hero) {
        Y = Y + round(2 * bell(ph, 0.1, 0.39) + lunge);
      }
      if (!hero) Y = Y - round(act * 2);
      const lean = round(
        (hero ? 3 * lunge - bell(ph, 0.08, 0.33) : channel) - pain * 3,
      );
      mantle();
      for (let j of both) {
        const x = round(j * (hero ? 4 + lunge * 2 : 3) + v * j * 2),
          h = -round(max(0, j * v) * 3);
        L("k", j * 2, Y - 7, x, h - 2, 5);
        L(A, j * 2, Y - 7, x, h - 2, 3);
        box(x - 2, h - 4, j > 0 ? 6 : 5, 3, hero ? "m" : "A", hero ? "b" : "L");
        R("g", x - 2, h - 4, 4);
        R("X", x + 1, h - 3, 2);
      }
      G.save();
      G.translate(lean, 0);
      if (!hero) locks(Y - (girl ? 22 : 21), false);
      if (!hero) {
        let d = round(8 * channel);
        arm(1, 8 + round(3 * channel), Y - 10 - d);
      }
      garb();
      if (hero) {
        arm(-1, -6 + round(14 * guard), Y - 8 - round(guard * 4));
        R("v", -6, Y - 15, 12, 2);
        R("r", -4, Y - 15, 9);
        R("y", 3, Y - 15);
        for (let j of both) {
          box(5 * j - 2, Y - 15, 5, 3, "A", "U");
          R("w", j * 5 - 1, Y - 15, 2);
          R("g", j * 5 - 1, Y - 12, 3);
        }
      }
      top();
      if (hero) {
        sabre();
        G.save();
        G.translate(-14 + round(15 * guard), round(sin(beat) - 3 * guard));
        shield();
        G.restore();
      } else {
        let ax = round(-6 + 12 * channel),
          az = Y - 9 - round(4 * channel);
        arm(-1, ax, az);
        if (monk) grimoire();
        if (girl) {
          if (channel > 0.06) {
            const u = round(15 + sin(beat * 3)),
              z = Y - 18 - round(4 * act);
            diamond("B", u, z, 4, 6);
            diamond("C", u, z, 3, 5);
            diamond("l", u - 1, z - 1, 2, 3);
            star(u, z, round(channel * 3));
          }
        }
        if (cast) blessing();
      }
      G.restore();
    }
    function draw(g, i, sec, phase = 0, stun = 0, running = 0, defense = 0) {
      fighting = true;
      guard = defense;
      G = g;
      setup(2, i, sec, "idle", i > 3 ? "right" : "front");
      pain = stun;
      ph = phase;
      cast = phase > 0;
      stride = running;
      act = windowed(ph, 0.03, 0.44, 0.57, 0.94);
      hit = bell(ph, 0.33, 0.74);
      if (i === 0) {
        v = running * sin(t * 25);
        Y += round(stun * 1.4) - round(2 * abs(v));
      }
      if (stun > 0.38) shut = true;
      if (cast && hero) shut = false;
      if (i < 3) stance();
      else if (i === 3) slime();
      else if (i === 4) serpent();
      else dragon();
    }

    return { paint, draw };
  })();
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
  const enchanted = new Set([
    1, 2, 9, 11, 22, 23, 30, 33, 41, 43, 45, 46, 47, 62, 71, 77, 82, 94,
  ]);
  let blessing = -Infinity;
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
        grimoire(11, z + 2, s);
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
  const first = [0, 1, 23, 13, 51, 16];
  const initialSkills = [
    "暁の一閃",
    "星灯りの舞",
    "星の魔導書",
    "水晶のしずく",
    "翡翠の牙",
    "星雲の息",
  ];
  const fieldCatalog = roster.map(([i, key, name]) => ({
    id: i,
    key,
    name: i === 23 ? "王宮僧侶" : name,
    skill: indexById.get(i)?.skill || initialSkills[first.indexOf(i)],
  }));
  const direction = { d: "front", u: "back", l: "left", r: "right" };
  function paint(
    g,
    i,
    sec,
    d = "d",
    moving = false,
    special = 0,
    quiet = false,
  ) {
    const dir = direction[d] || "front";
    const mode = moving
      ? "walk"
      : special > 0 && !quiet && dir !== "back"
        ? "cast"
        : "idle";
    const time = mode === "cast" ? min(0.999999, special) * 2.4 : sec;
    const n = first.indexOf(i);
    if (n >= 0) originals.paint(g, n, 0, 0, time, mode, dir);
    else renderActor(g, i, 0, 0, time, mode, dir);
  }

  // Local coordinates face the opposing side. Flip the full pose only once.
  function battle(g, i, sec, pose) {
    const n = first.indexOf(i);
    if (n >= 0)
      originals.draw(g, n, sec, pose.phase, pose.pain, pose.stride, pose.guard);
    else {
      const profile = [47, 48, 82, 87, 89, 96].includes(i);
      renderActor(g, i, 0, 0, sec, "idle", profile ? "right" : "front", pose);
    }
  }
  // Only use an isolated sprite canvas. Apply after evolution and before world overlays.
  function applyShiny(g) {
    // Shift saturated pigments while preserving eyes, outlines and highlights.
    const im = g.getImageData(0, 0, g.canvas.width, g.canvas.height),
      a = im.data;
    for (let j = 0; j < a.length; j += 4)
      if (a[j + 3]) {
        const r = a[j],
          v = a[j + 1],
          z = a[j + 2];
        if (
          Math.max(r, v, z) - Math.min(r, v, z) > 48 &&
          Math.max(r, v, z) > 100
        ) {
          a[j] = 0.28 * r + 0.72 * v;
          a[j + 1] = 0.28 * v + 0.72 * z;
          a[j + 2] = 0.28 * z + 0.72 * r;
        }
      }
    g.putImageData(im, 0, 0);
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
      pet = 0,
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
    const phase =
      sec % ((enchanted.has(i) || boss || i === 0 ? 10 : 15) + (i % 5) * 0.85);
    const special =
      !quiet && !moving && d !== "u" && !title && !world && phase < 2.4
        ? phase / 2.4
        : 0;
    const key = [
      i,
      d,
      +moving,
      +!!special,
      seed,
      pet ? Ranch.form(pet) : 0, pet ? Horizon.sig(pet) : -1,
      +!!shiny,
    ].join("/");
    let frame = frames.get(key);
    if (!frame) {
      if (frames.size >= 72) frames.delete(frames.keys().next().value);
      const tile = document.createElement("canvas");
      tile.width = 88;
      tile.height = 64;
      const ctx = tile.getContext("2d", { willReadFrequently: !!shiny });
      ctx.translate(44, 52);
      ctx.imageSmoothingEnabled = false;
      frame = { tile, ctx };
      frames.set(key, frame);
    }
    if (frame.tick !== tick) {
      frame.ctx.clearRect(-44, -52, 88, 64);
      paint(frame.ctx, i, sec, d, moving, special, quiet);
      if (pet) {
        Ranch.tint(frame.ctx, pet);
        Ranch.blit(frame.ctx, pet, sec);
      }
      if (shiny) applyShiny(frame.ctx);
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
            pet: c >= 1000 ? c : 0,
            shiny: S.inst?.[c]?.sh,
            heal: true,
            seed: index * 1.65 + 2.45,
          }),
      });
    }
  }
  return {
    catalog: fieldCatalog,
    applyShiny,
    battle,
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
