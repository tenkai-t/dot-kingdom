// Journey, storage and input. Keep v1 compatible and preserve the five slot IDs.
const cleanName = (v) =>
  String(v)
    .replace(/[<>"'&]/g, (x) => "＜＞＂＇＆"["<>\"'&".indexOf(x)])
    .slice(0, 6);
const button = (a, n, i = "", gold = false, disabled = false) =>
  `<button class="btn ${gold ? "" : "g"}" data-a="${a}" data-i="${i}" ${disabled ? "disabled" : ""}>${n}</button>`;
const panel = (t) => '<section class="card">' + t + "</section>";
const wait = (ms) =>
  FAST
    ? Promise.resolve()
    : mode === "battle" && BT
      ? battleDelay(ms)
      : new Promise((r) => setTimeout(r, ms));
let warnTimer,
  importing,
  route = "",
  backStack = [],
  slotMode,
  slotCancel;
function warn(s) {
  const el = $("#alert");
  el.hidden = false;
  el.textContent = s;
  clearTimeout(warnTimer);
  warnTimer = setTimeout(() => (el.hidden = true), 5200);
}
function validDaily(b) {
  return (
    b &&
    typeof b.date == "string" &&
    Array.isArray(b.qs) &&
    b.qs.length == 3 &&
    b.qs.every(
      (q) =>
        Number.isInteger(q.sp) &&
        CH[q.sp] &&
        Number.isInteger(q.n) &&
        Number.isFinite(q.base) &&
        Number.isFinite(q.rw) &&
        (!q.item || IT[q.item]),
    )
  );
}
function restoreExtras(s, o) {
  for (const c of Object.keys(o.own || {}))
    if (Number.isInteger(+c) && CH[c] && o.own[c]) s.own[c] = 1;
  for (const v of Object.values(s.inst)) s.own[v.sp] = 1;
  s.guide = o.guide !== false;
  s.quiet = !!o.quiet;
  s.locks = {};
  s.team = {};
  for (const c of [...s.party, ...s.res]) {
    if (o.locks?.[c])
      s.locks[c] = String(o.locks[c])
        .replace(/[^wax]/g, "")
        .slice(0, 3);
    if (o.team?.[c]) s.team[c] = cl(o.team[c] | 0, 0, 999);
  }
  if (validDaily(o.daily)) s.daily = o.daily;
  if (!s.daily && o.daily === null) s.daily = null;
  Ranch.restore(s, o);
  Journal.restore(s, o);
  return s;
}
function rawSlot(i) {
  try {
    return ST.getItem("dk_s" + i);
  } catch {
    return "unavailable";
  }
}
function storeSlot(i, source = S, fresh = false) {
  if (!source || !P) return false;
  if (!persistent) {
    warn("端末に保存できません。セーブ画面から書き出してください。");
    return false;
  }
  try {
    const copy = { ...source, ts: Date.now() };
    if (source === S) {
      Journal.mark();
      copy.explore = S.explore;
    }
    if (source === S) copy.pos = { m: MAP, x: P.x, y: P.y, d: P.d };
    if (fresh && !copy.daily) copy.daily = null;
    if (!("daily" in copy)) {
      try {
        const b = JSON.parse(ST.getItem("dk_dq" + cur));
        if (validDaily(b)) copy.daily = b;
      } catch {}
    }
    ST.setItem("dk_s" + i, JSON.stringify(copy));
    Object.assign(source, copy);
    try {
      ST.setItem("dk_cur", i);
      if (copy.daily) ST.setItem("dk_dq" + i, JSON.stringify(copy.daily));
      else ST.removeItem("dk_dq" + i);
    } catch {
      warn("保存済み。日替わり記録はセーブ内に保持しました。");
    }
    return true;
  } catch {
    warn("保存できません。空き容量を確認し、ファイルに書き出してください。");
    return false;
  }
}
function slotLabel(i) {
  const d = rd(i);
  return (
    "<b>冒険 " +
    (i + 1) +
    "</b>　" +
    (d
      ? MAPS[d.pos.m].n +
        "　Lv" +
        Math.max(...d.party.map((c) => (d.ch[c] || d.inst[c]).lv)) +
        "<br><small>" +
        (d.ts ? new Date(d.ts).toLocaleString("ja-JP") : "日時不明") +
        " ／ " +
        d.gold +
        "G</small>"
      : rawSlot(i) == null
        ? "空き"
        : "読み込み不可・保護中")
  );
}
function slots(kind, msg = "") {
  slotMode = kind;
  const ids = [0, 1, 2, 3, 4],
    free = ids.find((i) => rawSlot(i) == null);
  const write = kind === "new" || kind === "import",
    manual = kind === "save";
  const top = manual ? menuHeader() : "";
  ov(
    top +
      panel(
        "<h3>" +
          {
            new: "はじめから",
            continue: "つづきから",
            save: "冒険の書",
            import: "読み込み先を選ぶ",
          }[kind] +
          "</h3>" +
          msg +
          (write
            ? free != null
              ? "空いている冒険 " + (free + 1) + " がおすすめです。"
              : "空きがありません。上書き前に確認します。"
            : "") +
          ids
            .map((i) => {
              const valid = !!rd(i),
                used = rawSlot(i) != null;
              return (
                '<div class="row"><span>' +
                slotLabel(i) +
                (manual && cur == i ? " <em>使用中</em>" : "") +
                "</span><span>" +
                (kind !== "continue"
                  ? button(
                      write ? "slot" : "sv",
                      manual ? "保存" : used ? "選ぶ" : "ここから",
                      i,
                      write ? i == free : i == cur,
                      used && !valid,
                    )
                  : "") +
                (!write
                  ? button(
                      manual ? "ld" : "tsl",
                      manual ? "読込" : "再開",
                      i,
                      !manual && valid,
                      !valid,
                    )
                  : "") +
                "</span></div>"
              );
            })
            .join("") +
          (manual ? "" : button("slotback", "キャンセル")),
      ) +
      (manual
        ? panel(
            "<h3>バックアップ</h3>" +
              button("xf", "ファイルに書き出す") +
              '<p>ファイルから読み込む</p><input type="file" id="xfile" accept=".json,.txt,application/json,text/plain"><div id="xm"></div>',
          )
        : ""),
  );
}
function confirmSlot(i, kind) {
  if (rawSlot(i) == null || (kind === "save" && i === cur))
    return writeTo(i, kind);
  slotMode = kind;
  ov(
    panel(
      "次の冒険を上書きしますか？<p>" +
        slotLabel(i) +
        "</p>前の記録は消えます。<br>" +
        button("undoSlot", "キャンセル", "", true) +
        button("replaceSlot", "上書きする", i),
    ),
  );
}
function writeTo(i, kind) {
  if (kind === "new") {
    const prev = S;
    newGame();
    setMap("village", 9, 12, "u");
    lastEnc = 0;
    if (!storeSlot(i, S, true)) {
      S = prev;
      return;
    }
    cur = i;
    startGame(true);
    return;
  }
  const d = kind === "import" ? importing : S;
  if (!storeSlot(i, d, kind === "import")) return;
  cur = i;
  if (kind === "import") {
    loadSlot(i);
    importing = null;
  }
  saveV("冒険 " + (i + 1) + " に保存しました");
}
function saveFile() {
  save();
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob(
      [
        JSON.stringify({
          app: "dot-kingdom",
          v: 1,
          t: Date.now(),
          d: { ...S, pos: { m: MAP, x: P.x, y: P.y, d: P.d } },
        }),
      ],
      { type: "application/json" },
    ),
  );
  link.download = "dot-kingdom-" + (cur + 1) + "-" + dqKey() + ".json";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
async function impFile(file) {
  if (!file) return;
  try {
    if (file.size > 2e6) throw 0;
    const o = JSON.parse(await file.text());
    if (o.app !== "dot-kingdom" || o.v !== 1) throw 0;
    importing = sanitize(o.d);
    slots("import");
  } catch {
    warn("ファイルを読み込めません。元の冒険の書は変更されていません。");
  }
}
const groups = [
  [
    "冒険",
    [
      ["quest", "クエスト"],
      ["map", "マップ"],
      ["travel", "旅支度"],
    ],
  ],
  [
    "仲間",
    [
      ["party", "パーティ"],
      ["equip", "装備"],
      ["link", "連携技"],
    ],
  ],
  [
    "持ち物",
    [
      ["item", "アイテム"],
      ["cook", "りょうり"],
    ],
  ],
  [
    "記録",
    [
      ["best", "ずかん"],
      ["rec", "きろく"],
      ["ach", "実績"],
    ],
  ],
  [
    "王国",
    [
      ["realm", "復興"],
      ["ranch", "牧場"],
      ["tower", "試練"],
    ],
  ],
  ["設定", [["set", "設定"]]],
];
function navigate(key, back = false) {
  if (!back && route && key !== route) backStack.push(route);
  route = key;
  const actions = {
    realm: () => Council.town(),
    ranch: () => Ranch.menu(),
    tower: () => Spire.menu(),
    party: partyV,
    equip: () => equipV(S.party[0]),
    quest: questV,
    map: mapV,
    travel: () => Horizon.travel(),
    frontier: () => Horizon.frontier(),
    safari: () => Horizon.safari(),
    item: () => itemV(),
    cook: cookV,
    best: () => bestV(),
    rec: recV,
    ach: achV,
    set: setV,
    save: saveV,
    link: () => linkBook(),
  };
  actions[key]();
}
function menuHeader() {
  const group = groups.find((g) => g[1].some((x) => x[0] === route));
  return panel(
    '<div class="tabs">' +
      groups
        .map(([name, links]) =>
          button("mv", name, links[0][0], links === group?.[1]),
        )
        .join("") +
      button("mv", "セーブ", "save", route === "save") +
      '</div><div class="subtabs">' +
      (group && group[1].length > 1
        ? group[1].map(([k, n]) => button("mv", n, k, k === route)).join("")
        : "") +
      '<span style="flex:1"></span>' +
      button("goback", "B 戻る") +
      button("cl", "閉じる") +
      "</div>",
  );
}
function goBack() {
  if (BT?.paused) return unpause();
  if ($("#ov").style.display != "flex") return;
  if ($("#nm_in")) return window.__nmno();
  if ($("#fk")) return window.__fh();
  if ($("#ov [data-a=ch]")) return;
  if ($("#ov [data-a=undoSlot]")) return slots(slotMode);
  if ($("#ov [data-a=slotback]"))
    return slotMode === "import" ? slots("save") : cl2();
  if ($("#ov [data-a=it]") || $("#ov [data-a=wing]")) return itemV();
  if ($("#ov [data-a=approve]"))
    return equipV(+$("#ov [data-a=approve]").dataset.i);
  if ($('#ov [data-a="evolve"]'))
    return Ranch.pet(+$('#ov [data-a="evolve"]').dataset.i.split(":")[0]);
  if ($('#ov [data-a="post"]')) return Ranch.menu();
  if ($('#ov [data-a="nggo"],#ov [data-a="ngpick"]')) return Spire.menu();
  if ($('#ov [data-a="fund"]')) return Council.town();
  if (backStack.length) return navigate(backStack.pop(), true);
  cl2();
}
function keyboard(ev) {
  if ((childRun || journeyScene) && !MSG) return;
  if (
    ev.target.matches("input,textarea,select") ||
    ev.altKey ||
    ev.metaKey ||
    ev.ctrlKey
  )
    return;
  const k = ev.key,
    d = { ArrowUp: "u", ArrowDown: "d", ArrowLeft: "l", ArrowRight: "r" }[k];
  if (k == "Escape" || k == "x") {
    if (MSG) MSG();
    else if ($("#ov").style.display == "flex") goBack();
    else if (mode == "field") navigate("quest");
    else if (mode === "battle" && BT.pend) mainCmd();
    return;
  }
  if (k === "Enter" || k === " " || k === "z") {
    if (
      k != "z" &&
      ev.target.matches("button") &&
      ev.target.closest("#ov,#ttl,#cmd,#commandBar")
    )
      return;
    ev.preventDefault();
    if (MSG) MSG();
    else if (mode === "field" && $("#ov").style.display !== "flex") interact();
    return;
  }
  if (d && mode === "field" && !MSG && $("#ov").style.display !== "flex") {
    ev.preventDefault();
    HOLD = d;
    PATH = [];
    GOAL = null;
    walk(d);
  }
}
function resetInput() {
  HOLD = "";
  PATH = [];
  GOAL = null;
}
window.addEventListener("blur", resetInput);
document.addEventListener("visibilitychange", resetInput);
function preferences() {
  return (
    button(
      "watch",
      "オート中の大技 " + (S.fl.command_watch ? "自分で指示" : "自動で対処"),
    ) +
    button("guide", "道しるべ " + (S.guide === false ? "OFF" : "ON")) +
    button("quiet", "光・揺れを抑える " + (S.quiet ? "ON" : "OFF")) +
    "<br>"
  );
}
function handleAction(a, i, t) {
  if (Horizon.handle(a, i, t)) return true;
  if (Council.act(a, i) || Ranch.act(a, i) || Spire.act(a, i)) return true;
  if (a === "watch") {
    S.fl.command_watch = S.fl.command_watch ? 0 : 1;
    save();
    setV();
  } else if (a === "slot") confirmSlot(+i, slotMode);
  else if (a === "replaceSlot") writeTo(+i, slotMode);
  else if (a === "undoSlot") slots(slotMode);
  else if (a === "goback" || a === "slotback") goBack();
  else if (a === "guide" || a === "quiet") {
    S[a] = a === "guide" ? S.guide === false : !S.quiet;
    save();
    setV();
  } else if (a === "arc") {
    cl2();
    runArena(+i);
  } else if (typeof battleAction === "function" && battleAction(a, i, t)) {
  } else if (typeof partnerAction === "function" && partnerAction(a, i, t)) {
  } else return false;
  return true;
}

// Derive the next leg from actual warp connections. Never grant access from the guide.
function journey() {
  const f = S.fl;
  if (!f.boss1 && !f.royal && !f.vis_field1 && !f.j_priest && !f.j_hime) {
    if (MAP === "castle")
      return [
        "castle",
        "玉座の王様と話そう。途中で王宮僧侶（そうりょ）も仲間にできるよ。",
        { x: 10, y: 2 },
      ];
    return ["castle", "村の北の道から、ドット王城へ行こう。"];
  }
  const targets = [
    ["cave1", "村の南の草原を抜け、ゴブリンの洞くつへ。"],
    ["ruins", "洞くつの奥から、さばくの遺跡（いせき）へ。"],
    ["ice2", "遺跡を抜け、雪原の先の氷の洞窟（どうくつ）へ。"],
    ["under2", "氷の洞窟から地底の奥へ進もう。"],
    ["castle3", "地底を抜け、野営地から魔王城の奥へ。"],
    ["throne", "玉座へ向かい、魔王の封印を解こう。"],
    ["abyss2", "玉座の奥、深淵（しんえん）の果てへ。"],
  ];
  for (const [m, txt] of targets) {
    const b = BOSS[m];
    if (f[b.fl]) continue;
    if (m === "throne" && MAP === m && !f.maou_open)
      return [
        m,
        "四つの燭台（しょくだい）に火を灯そう。",
        NPC[m].find((e) => e.t === "brazier" && !f[e.fl]),
      ];
    if (MAP === "castle" && !f.j_priest && !f.j_hime && !f.boss1)
      return [m, "王宮僧侶を誘えるよ。南の村を通って草原へ。"];
    return [m, MAP === m ? b.n + "に挑もう！" : txt, b];
  }
  return ["village", "王国に平和が戻った！ 村の祝祭を見に行こう。"];
}
function nextGate() {
  const [dest, , point] = Horizon.targetRoute() || journey();
  if (dest === MAP) return point;
  const todo = [[MAP, null]],
    seen = new Set([MAP]);
  for (const [m, gate] of todo)
    for (const w of Horizon.zone(dest)
      ? [...(WARP[m] || [])].sort(
          (a, b) => Number(!!Horizon.zone(b.to)) - Number(!!Horizon.zone(a.to)),
        )
      : WARP[m] || []) {
      if (seen.has(w.to) || Horizon.lock(w) || (w.need && !S.fl[w.need]))
        continue;
      if (w.to === dest) return gate || w;
      seen.add(w.to);
      todo.push([w.to, gate || w]);
    }
}
function objectiveCard() {
  const count = [1, 2, 3, 4].filter((i) => S.fl["boss" + i]).length;
  return panel(
    '<div class="heroRow"><b>いまの目的</b><em>封印の鍵　' +
      count +
      " / 4</em></div><p>" +
      journey()[1] +
      "</p>" +
      (typeof ledger === "function" ? ledger() : "") +
      button("mv", "地図を見る", "map", true) +
      button("mv", "旅支度", "travel") +
      button("mv", "王国 Lv." + Hearth.lv(), "realm") +
      button("mv", "牧場", "ranch"),
  );
}
function fieldGuide(g, cx, cy, ts) {
  if (S.guide === false || MSG || journeyScene || childRun || mode !== "field")
    return;
  const key =
    MAP +
    ":" +
    Object.keys(S.fl).length +
    ":" +
    !!S.fl.royal +
    ":" +
    Horizon.light() +
    ":" +
    S.fl.pin;
  if (key !== fieldGuide.key || fieldGuide.save !== S) {
    fieldGuide.key = key;
    fieldGuide.save = S;
    fieldGuide.goal = nextGate();
  }
  const gate = fieldGuide.goal;
  if (!gate) return;
  Horizon.trail(g, gate, cx, cy, ts);
  const dx = gate.x * 16 + 8 - cx,
    dy = gate.y * 16 - cy - 7;
  const x = cl(dx, 9, 183),
    y = cl(dy, 10, 214),
    a = dx < 9 ? -Math.PI / 2 : dx > 183 ? Math.PI / 2 : dy < 10 ? 0 : Math.PI;
  g.save();
  g.translate(x, y + (S.quiet ? 0 : Math.round(1.6 * Math.sin(ts / 240))));
  g.rotate(a);
  g.fillStyle = "#462337";
  g.fillRect(-3, -4, 7, 9);
  g.fillRect(-6, -2, 13, 3);
  for (let i = 0; i < 6; i++) {
    g.fillStyle = "#462337";
    g.fillRect(-i - 1, i - 7, i * 2 + 3, 2);
    g.fillStyle = "#ffe467";
    g.fillRect(-i, i - 6, i * 2 + 1, 1);
  }
  g.fillStyle = "#ffe467";
  g.fillRect(-2, 0, 5, 4);
  g.restore();
}
function drawAtlas() {
  const gate = nextGate(),
    m = MAPS[MAP],
    dir = gate
      ? Math.abs(gate.y - P.y) >= Math.abs(gate.x - P.x)
        ? gate.y < P.y
          ? "北"
          : "南"
        : gate.x < P.x
          ? "西"
          : "東"
      : "";
  ov(
    mhead() +
      Journal.travelInfo() +
      panel(
        "<h3>現在地　" +
          m.n +
          '</h3><canvas id="atlas" width="288" height="170"></canvas><small>水色 ◆ 現在地　金色 ◆ ' +
          (gate ? dir + "の目印" : "目的地") +
          "</small><p>" +
          journey()[1] +
          "</p>",
      ) +
      panel(
        "<b>ワールドマップ</b>　<small>" +
          (WARPOK[MAP] ? "訪れた町へワープ" : "ここではワープ不可") +
          '</small><canvas id="world" width="288" height="120"></canvas>' +
          WMG.map(
            ([g, ms]) =>
              "<h4>" +
              g +
              "</h4>" +
              ms
                .filter((m) => S.fl["vis_" + m])
                .map(
                  (m) =>
                    '<div class="row">' +
                    (MAP === m ? "◆ " : "") +
                    "<span>" +
                    MAPS[m].n +
                    "<br><small>" +
                    Journal.report(m) +
                    "</small></span>" +
                    (TOWNS[m] && WINGD[m] && WARPOK[MAP]
                      ? button("wp", "ワープ", m, true)
                      : "") +
                    "</div>",
                )
                .join(""),
          ).join(""),
      ),
  );
  const ctx = $("#atlas").getContext("2d"),
    n = Math.min(
      10,
      Math.floor(Math.min(278 / m.g[0].length, 160 / m.g.length)),
    );
  const ox = Math.floor((288 - m.g[0].length * n) / 2),
    oy = Math.floor((170 - m.g.length * n) / 2);
  ctx.imageSmoothingEnabled = false;
  m.g.forEach((r, y) =>
    r.forEach((v, x) => {
      const id = TL[TCH[v][0]];
      ctx.drawImage(
        IM.t,
        (id % 8) * 16,
        (id >> 3) * 16,
        16,
        16,
        ox + x * n,
        oy + y * n,
        n,
        n,
      );
    }),
  );
  for (const [p, c] of [
    [gate, "#ffe65a"],
    [P, "#52ffff"],
  ])
    if (p) {
      ctx.save();
      ctx.translate(ox + p.x * n + n / 2, oy + p.y * n + n / 2);
      ctx.rotate(0.785);
      ctx.fillStyle = "#101733";
      ctx.fillRect(-5, -5, 10, 10);
      ctx.fillStyle = c;
      ctx.fillRect(-3, -3, 6, 6);
      ctx.restore();
    }
  const w = $("#world").getContext("2d");
  w.font = "11px sans-serif";
  w.textAlign = "center";
  let j = 0;
  for (const [label, ms] of WMG) {
    let X = 7;
    w.fillStyle = "#dddffb";
    w.fillText(label, 52, 14 + 20 * j);
    for (const m of ms) {
      const x = 108 + (X++ - 7) * 24,
        y = j * 20,
        known = S.fl["vis_" + m];
      w.fillStyle = known ? "#8dcbba" : "#525b81";
      if (known) {
        const id = TOWNS[m] ? TL.house_wall : TL.grass;
        w.drawImage(
          IM.t,
          (id % 8) * 16,
          (id >> 3) * 16,
          16,
          16,
          x,
          y + 2,
          16,
          16,
        );
      }
      w.strokeStyle =
        MAP === m ? "#58faff" : gate?.to === m ? "#ffdf69" : w.fillStyle;
      w.lineWidth = 2;
      w.strokeRect(x + 1, y + 3, 14, 14);
    }
    j++;
  }
}
let prizeTimer;
function celebrate(message) {
  const prize = $("#prize");
  prize.hidden = false;
  prize.textContent = message;
  clearTimeout(prizeTimer);
  prizeTimer = setTimeout(() => (prize.hidden = true), 2400);
}
