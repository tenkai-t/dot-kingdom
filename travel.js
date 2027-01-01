// Mounts are display state, separate from party species, color, and position.
((H) => {
  const { zone, btn, id, land } = H,
    open = (v = zone()) => v && !v.town && !v.ocean && !v.cave;
  const ride = () =>
    zone()?.ocean ? "ship" : S.fl.rideMap === MAP ? S.fl.ride : "";
  const flies = () => ["air", "wing"].includes(ride());
  const flyer = () =>
    Ranch.pets().find(
      (c) =>
        [K.dragon, K.pegasus, K.tenshi].includes(SP(c)) &&
        Ranch.bond(c) >= 50 &&
        Ranch.form(c) &&
        c !== S.fl.scout,
    );
  const pass = (x, y) =>
    land(x, y) ||
    (flies() &&
      open() &&
      x > 0 &&
      y > 0 &&
      x < zone().w - 1 &&
      y < zone().h - 1);
  const speed = () =>
    ({ horse: 1.55, air: 1.9, wing: 1.75, ship: S.fl.sails ? 1.8 : 1.3 })[
      ride()
    ] || 1;
  let last = 0;
  function park() {
    S.fl.ride = "";
    S.fl.rideMap = "";
    TRAIL = [];
  }
  H.visits.push((m) => {
    if (S?.fl && m !== S.fl.rideMap && S.fl.ride) park();
    last = 0;
  });
  function restore() {
    let v = zone();
    if (!v) return;
    if (H.blocked(MAP)) {
      setMap("village", 9, 12, "u");
      return;
    }
    if (
      !open() ||
      (ride() === "wing" && !flyer()) ||
      (ride() === "air" && !S.fl.airship)
    )
      park();
    if (!pass(P.x, P.y) || entAt(P.x, P.y) || tile(MAP, P.x, P.y) === "S") {
      let a = Object.values(WARP)
        .flat()
        .find((w) => w.to === MAP);
      setMap(MAP, a.tx, a.ty, "d");
    }
  }
  function mount(g, L, cx, cy, t) {
    let kind = ride();
    if (!kind || !H.ready()) return false;
    let air = flies(),
      x = Math.round(P.fx * 16 + 8 - cx),
      y = Math.round(P.fy * 16 + 16 - cy);
    L.push({
      y: air ? 1e6 : P.fy * 16,
      f: () => {
        let h = air ? Math.min(1, (performance.now() - last) / 420) * 11 : 0;
        let q = t * 0.006,
          b = Math.round(
            -h +
              (S.quiet
                ? 0
                : Math.sin(q) * (kind === "horse" ? (P.mv ? 2 : 0) : 1.4)),
          );
        g.save();
        g.translate(x, y);
        if (air) {
          g.fillStyle = "#14132662";
          g.beginPath();
          g.ellipse(0, -3, 12, 4, 0, 0, 7);
          g.fill();
        }
        g.translate(0, b);
        if (kind === "wing") {
          let c = flyer();
          if (c)
            FieldArt.draw(g, SP(c), 0, 0, t, {
              pet: c,
              shiny: S.inst[c].sh,
              title: true,
              d: P.d,
              moving: true,
            });
        } else {
          if (P.d === "l") g.scale(-1, 1);
          let n = kind === "air" ? 14 : kind === "horse" ? 12 : 13,
            w = kind === "air" ? 37 : kind === "ship" ? 32 : 23;
          H.sprite(g, n, 0, 2, w, w * 0.95);
          if (kind === "ship") {
            g.fillStyle = ["#fff7cd", "#f05252", "#44e7de", "#ffcf35"][
              S.fl.flag || 0
            ];
            g.fillRect(-4, -26, 7, 3);
            g.fillRect(3, -25, 3, 2);
            if (P.mv) {
              g.fillStyle = "#bdf2ff";
              for (let k = 0; k < 3; k++)
                g.fillRect(-10 - k * 3, Math.sin(k + q) * 2, 2, 1);
            }
          }
        }
        g.restore();
        if (kind === "horse" || kind === "wing") {
          let c = S.party[0];
          FieldArt.draw(g, SP(c), x, y + b - (air ? 14 : 8), t, {
            d: P.d,
            pet: c >= 1000 ? c : 0,
            shiny: S.inst[c]?.sh,
          });
        }
      },
    });
    return true;
  }
  function travel(msg = "") {
    let v = zone(),
      f = S.fl,
      k = ride(),
      bird = flyer(),
      ship = v?.ocean;
    let a = panel(
      '<div class="heroRow"><b>旅支度　' +
        H.mood() +
        "</b><em>" +
        MAPS[MAP].n +
        "</em></div><p>" +
        (msg ||
          (f.harbor || v?.i === 9 || (v?.i === 2 && !f["settler" + v.r])
            ? H.hint()
            : "世界地図で目的地を選ぶと、足元の金色の点が曲がり角を案内します。")) +
        "</p>" +
        button("mv", "世界地図", "map", true) +
        button("mv", "開拓と交易", "frontier") +
        button("mv", "牧場探検隊", "safari"),
    );
    a += H.portCard();
    if (ship)
      a += panel(
        "<b>蒼海航路　東西 " +
          P.x +
          " ／ 南北 " +
          P.y +
          "</b><p>十字キーか海面タップで移動。港を選ぶと自動で航行します。戦闘後は選び直せます。</p>" +
          H.ports
            .map(([x, y], r) =>
              btn(
                "sail",
                H.regions[r].names[1] +
                  "　" +
                  (H.blocked(id(r, 1))
                    ? "封印中"
                    : "Lv." + H.lev[r] + "〜　" + x + "・" + y),
                r,
                false,
                !!H.blocked(id(r, 1)),
              ),
            )
            .join(""),
      );
    else
      a += panel(
        "<b>乗り物</b>　" +
          (k ? btn("ride", "降りる", "", true, !land(P.x, P.y)) : "") +
          "<p>" +
          (flies()
            ? "道か草地で着陸できます。飛行中は敵を回避。"
            : open()
              ? "大陸の屋外で騎乗できます。"
              : "新大陸の草原や丘で騎乗できます。") +
          "</p>" +
          btn(
            "ride",
            f.stable ? "馬で駆ける" : "牧場で厩舎を建てよう",
            "horse",
            false,
            !f.stable || !open() || flies(),
          ) +
          btn(
            "ride",
            f.airship ? "飛空艇で飛ぶ" : "赤熱の火山で技師を救出",
            "air",
            false,
            !open() || !f.airship,
          ) +
          btn(
            "ride",
            bird
              ? Ranch.name(bird) + "で飛ぶ"
              : "竜・ペガサス・天使を進化＋なかよし50",
            "wing",
            false,
            !open() || !bird,
          ) +
          "<p>" +
          (f.harbor
            ? "港の南から出航できます。"
            : "港を復興すると船が使えます。") +
          "</p>" +
          (f.airship
            ? btn("sky", "天空の造船街へ飛ぶ", "", true, !WARPOK[MAP])
            : ""),
      );
    a += panel(
      "<b>野営と表示</b><p>90歩ごとに朝・昼・夕・夜が移ります。野営は時間だけが進みます。</p>" +
        btn("time", "次の時間帯へ", "", false, !!k || v?.cave || !WARPOK[MAP]) +
        btn(
          "mode",
          "遭遇　" +
            ["新地域はシンボル", "全域シンボル", "ランダム"][f.encMode || 0],
        ) +
        btn("lite", "軽量表示　" + (f.lite ? "入" : "切")),
    );
    ov(mhead() + a);
  }
  function barrier(w) {
    let v = zone(w.to);
    if (w.kind === "bridge" && !S.fl["road" + v.r])
      return "橋が落ちている。開拓と交易で修復しよう。北の原野を通って迂回もできる。";
    if (w.kind === "seal" && (!S.fl["rune" + v.r] || !S.fl["slain" + v.r]))
      return "古代の碑文を解読し、この地の守り手に勝とう。";
    if (w.kind === "rock" && !S.fl.pickaxe)
      return "岩壁が道を塞いでいる。開拓と交易でつるはしを作ろう。";
    if (w.kind === "falls" && v.r === 4 && !H.night())
      return "滝の奥から歌が聞こえるのは夜だけだ。";
    return "";
  }
  H.acts.push(() => {
    if (flies()) {
      note("旅支度から着陸しよう");
      return true;
    }
  });
  H.handlers.push((a, i) => {
    let f = S.fl;
    switch (a) {
      case "ride":
        if (!land(P.x, P.y) && (!i || i === "horse")) return true;
        if (
          i &&
          (!open() ||
            !(
              (i === "horse" && f.stable) ||
              (i === "air" && f.airship) ||
              (i === "wing" && flyer())
            ))
        )
          return true;
        park();
        last = performance.now();
        f.ride = i;
        f.rideMap = i ? MAP : "";
        cl2();
        resetInput();
        save();
        snd(690, 0.12);
        return true;
      case "sail": {
        if (!zone()?.ocean || H.blocked(id(+i, 1))) return true;
        let path = bfs(...H.ports[i]);
        if (!path) {
          travel("航路を確認してください。");
          return true;
        }
        cl2();
        resetInput();
        PATH = path;
        GOAL = null;
        return true;
      }
      case "sky":
        if (f.airship && WARPOK[MAP]) {
          cl2();
          setMap(id(6, 1), ...WINGD[id(6, 1)], "d");
          save();
        }
        return true;
      case "time":
        if (!ride() && !zone()?.cave && WARPOK[MAP])
          f.sundial = ((f.sundial || 0) + 90) % 360;
        break;
      case "mode":
        f.encMode = ((f.encMode || 0) + 1) % 3;
        H.resetMobs?.();
        break;
      case "lite":
        f.lite = f.lite ? 0 : 1;
        break;
      default:
        return false;
    }
    fieldGuide.key = null;
    save();
    travel();
    return true;
  });
  Object.assign(H, {
    restore,
    pass,
    ride,
    speed,
    flies,
    mount,
    travel,
    barrier,
    flyer,
  });
})(Horizon);
