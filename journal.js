// Map discovery is saved as compact sector flags. Old saves gain coverage as they travel.
const Journal = (() => {
  const cache = new Map(),
    bar = document.getElementById("band");
  let last = null,
    snapshot = "",
    place = "",
    previous = null,
    tick = -1;
  function cells(m) {
    if (cache.has(m)) return cache.get(m);
    const v = MAPS[m],
      a = new Set();
    for (let y = 0; y < v.g.length; y++)
      for (let x = 0; x < v.g[y].length; x++)
        if (!TCH[v.g[y][x]][1]) a.add(key(x, y));
    const out = [...a];
    cache.set(m, out);
    return out;
  }
  const key = (x, y) => Math.floor(x / 4) + Math.floor(y / 4) * 100;
  function mark() {
    if (!S?.party || !MAPS[MAP] || !P) return;
    let x = P.x,
      y = P.y,
      n = key(x, y);
    if (previous === S && place === MAP + n) return;
    place = MAP + n;
    previous = S;
    S.explore ??= {};
    const list = cells(MAP),
      i = list.indexOf(n);
    if (i >= 0) {
      let s = S.explore[MAP] || "0".repeat(list.length);
      S.explore[MAP] = s.slice(0, i) + "1" + s.slice(i + 1);
    }
  }
  function restore(s, o) {
    s.explore = {};
    for (let m of Object.keys(MAPS)) {
      let x = o.explore?.[m];
      if(typeof x==="string" && Horizon.original[m] && x.length!==cells(m).length)x=Horizon.migrate(m,x,cells(m));
      if (
        typeof x === "string" &&
        x.length === cells(m).length &&
        /^[01]+$/.test(x)
      )
        s.explore[m] = x;
    }
  }
  function report(m) {
    let a = CHEST[m] || [],
      n = a.filter((j) => S.fl[j.fl]).length;
    const cs = cells(m),
      seen = (S.explore?.[m] || "").split("1").length - 1;
    return (
      "探索 " +
      Math.floor((100 * seen) / Math.max(1, cs.length)) +
      "％　宝箱 " +
      n +
      "／" +
      a.length
    );
  }
  function paint(t) {
    if (mode !== "field" || !S?.party) return;
    mark();
    if (t - tick < 120) return;
    tick = t;
    const placeName = Hearth.location();
    if ($("#b1").textContent !== placeName) $("#b1").textContent = placeName;
    let key =
      MAP +
      ":" +
      S.party
        .map((c) =>
          [
            c,
            D(c).hp,
            D(c).mp,
            D(c).lv,
            +!!D(c).sh,
            Ranch.bond(c),
            Ranch.form(c),
            ...Object.values(D(c).e),
          ].join("/"),
        )
        .join(",") +
      Hearth.key();
    if (key !== snapshot || last !== S) {
      last = S;
      snapshot = key;
      bar.innerHTML =
        S.party
          .map((c) => {
            const d = D(c),
              z = cst(c);
            return `<button data-a="mv" data-i="party" aria-label="${NM(c)} HP ${d.hp} MP ${d.mp}"><canvas width="48" height="48" data-pet="${c}"></canvas><span><i>${d.hp}</i><b><u style="width:${Math.min(100, (100 * d.hp) / z.mhp)}%;background:${d.hp < z.mhp * 0.25 ? "#ff846a" : "#73e096"}"></u></b><i>${d.mp}</i><b><u style="width:${Math.min(100, (100 * d.mp) / Math.max(1, z.mmp))}%;background:#59cfff"></u></b></span></button>`;
          })
          .join("") +
        `<button class="closer" data-a="mv" data-i="realm">王国<br>Lv.${Hearth.lv()}</button>`;
    }
    for (let cv of document.querySelectorAll(
      "#band [data-pet],#ov [data-pet]",
    )) {
      if (cv.closest("#ov") && $("#ov").style.display !== "flex") continue;
      if (cv.width === 48) {
        let c = +cv.dataset.pet;
        if (!D(c)) continue;
        let g = cv.getContext("2d", { willReadFrequently: !!D(c).sh });
        g.clearRect(0, 0, 48, 48);
        g.save();
        g.translate(24, 43);
        FieldArt.paint(
          g,
          SP(c),
          S.quiet ? 0 : t * 0.001,
          "d",
          !S.quiet && P.mv > 0,
        );
        if (c >= 1000) {
          Ranch.tint(g, c);
          Ranch.blit(g, c, S.quiet ? 0 : t * 0.001);
          if (D(c).sh) FieldArt.applyShiny(g);
        }
        g.restore();
      } else Ranch.portrait(cv, S.quiet ? 0 : t * 0.001);
    }
  }
  function travelInfo() {
    return panel(
      "<b>" +
        report(MAP) +
        "</b><br><small>探索率は歩いた区画を記録します。旧版の記録は再訪時から集計します。</small>",
    );
  }
  return { paint, restore, mark, report, travelInfo };
})();
