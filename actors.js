// R / Star lanterns. Nothing in these render records is saved with the party.
// Units are battle tiles (192 × 224). Facing +1 means a target to the right.
const BattleArt = (() => {
  "use strict";
  const { min, max, round, abs, PI, sin, cos, floor } = Math;
  const tau = PI * 2;
  const clamp = (x) => min(1, max(0, x));
  function ease(x) {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  }
  const ramp = (x, l, r) => ease((x - l) / (r - l));
  const pulse = (x, l, r) => sin(PI * clamp((x - l) / (r - l)));
  const gate = (x, a, b, c, d) => ramp(x, a, b) - ramp(x, c, d);
  const lerp = (a, b, k) => a + (b - a) * k;
  const colors = {
    fire: "#ff9350",
    ice: "#8eeaff",
    thunder: "#ffe676",
    dark: "#d9a0ff",
    holy: "#fcf2a1",
    heal: "#84ffcf",
  };
  const motions = new WeakMap(),
    frames = new WeakMap();
  const bows = new Set([
    4, 6, 8, 12, 25, 31, 36, 39, 54, 57, 65, 66, 67, 68, 79, 94, 95,
  ]);
  const casters = new Set([
    1, 2, 9, 11, 14, 16, 22, 23, 30, 33, 34, 35, 41, 43, 45, 46, 47, 62, 63, 71,
    76, 77, 82, 91,
  ]);
  const big = new Set([9, 16, 29, 81]);
  const high = new Set([
    2, 9, 11, 16, 22, 37, 43, 46, 47, 60, 62, 70, 71, 73, 74, 77, 80, 81, 82,
    90,
  ]);
  const low = new Set([
    13, 14, 15, 18, 19, 25, 26, 27, 28, 48, 49, 50, 51, 52, 53, 54, 58, 84, 85,
    86, 87, 88, 89, 92, 93, 94, 95, 97, 98, 99,
  ]);
  const gold = "#ffdc73",
    white = "#fffde5",
    mint = "#86ffe0",
    sky = "#9aefff",
    ink = "#141d39";
  const attackTint = (i, b) =>
    ({
      0: gold,
      1: sky,
      2: "#cf9aff",
      13: sky,
      16: "#afa0ff",
      23: mint,
      51: "#8dffbe",
      70: gold,
    })[i] ||
    colors[b.el] ||
    gold;
  const atHeight = (i) =>
    i === 13 ? 8 : low.has(i) ? 11 : big.has(i) ? 16 : 14;

  // Keep references to the actual targets. No rolls, resources or combat flags
  // are read back from this table by the game logic.
  function beginCast(b, skill, target, B) {
    const side = skill.tg === "E" ? 1 - b.side : b.side;
    const targets =
      skill.tg === "E" || skill.tg === "A"
        ? B.bs.filter((x) => x.side === side && !x.dead)
        : [skill.tg === "s" ? b : target || b];
    motions.set(b, { kind: skill.k, targets, started: B.t });
  }
  function arrange(B) {
    for (let side = 0; side < 2; side++) {
      const group = B.bs.filter((b) => b.side === side),
        n = group.length;
      group.forEach((b, index) => {
        const i = SP(b.c),
          boss = b.boss && n === 1;
        const y =
          n === 1
            ? 139
            : n === 2
              ? 97 + 83 * index
              : n === 3
                ? 77 + 60 * index
                : n === 5
                  ? 50 + 37 * index
                  : 64 + round((134 * index) / (n - 1));
        const offset = n === 1 ? (big.has(i) ? 55 : 45) : index % 2 ? 56 : 39;
        let k = boss
          ? big.has(i)
            ? 1.78
            : 1.87
          : n === 1
            ? 1.57
            : n === 2
              ? 1.41
              : n === 3
                ? 1.21
                : n === 4
                  ? 1
                  : 0.86;
        if (n > 1 && low.has(i)) k += 0.09;
        if (n >= 3 && high.has(i)) k -= 0.1;
        if (n >= 4 && side)
          k = min(
            k,
            (n === 4 ? 29 : 19) / (high.has(i) ? 36 : low.has(i) ? 24 : 30),
          );
        if (i === 16 || i === 29) k = min(k, (offset - 3) / 29);
        if (b.form) k = n === 1 ? [0, 1.75, 1.69, 1.85][b.form] : 1.34;
        b.size = k;
        b.x = b.form ? 130 : side ? 192 - offset : offset;
        b.y = y;
      });
    }
  }
  function state(b, B) {
    const i = SP(b.c),
      sign = b.side ? -1 : 1,
      k = b.size;
    const attack = b.an === "atk",
      cast = b.an === "cast",
      hurt = b.an === "hurt";
    const time = B.t,
      at = b.at,
      plan = B.plan?.boss === b ? B.plan : null,
      link = B.link;
    const preparing = plan && !plan.firing && !hurt && !b.dead;
    const firing = plan?.firing && !hurt && !b.dead;
    const linked = cast && link && (link.u === b || link.v === b);
    const stored = cast && !linked ? motions.get(b) : null;
    const skill =
      stored && abs(time - stored.started - at) < 0.1 ? stored : null;
    const supporting = skill && ["h", "rv", "b"].includes(skill.kind);
    const ranged =
      Theatre.kind(b) === "staff" ||
      (!Theatre.kind(b) && (casters.has(i) || bows.has(i)));
    let phase = 0,
      v = 0,
      reach = 0,
      lift = 0,
      trail = 0,
      x = b.x,
      y = b.y,
      targets = [],
      impact = 0;
    const pain = hurt ? gate(at, -0.03, 0.035, 0.067, 0.29) : 0;
    const guard = !b.dead && b.def2 ? 1 : 0;
    if (!b.dead) {
      if (attack && b.tg) {
        targets = [b.tg];
        impact = 0.26;
        phase =
          at <= 0.26
            ? 0.49 * clamp(at / 0.26)
            : 0.49 + 0.51 * clamp((at - 0.26) / 0.3);
      } else if (cast) {
        if (linked) {
          phase = 0.32 * ramp(at, 0, 0.4) + 0.035 * sin(at * 7);
        } else {
          targets = skill?.targets || [];
          impact = 0.4;
          phase =
            at <= 0.4
              ? 0.52 * clamp(at / 0.4)
              : 0.52 + 0.48 * clamp((at - 0.4) / (supporting ? 0.25 : 0.42));
        }
      } else if (firing) {
        const f = time - plan.firing;
        impact = plan.kind === "club" ? 0.245 : 0.5;
        phase = 0.21 + 0.29 * clamp(f / impact);
        targets = B.bs.filter((o) => !o.side && !o.dead);
      } else if (preparing) {
        phase = 0.16 + 0.028 * sin(time * 4);
      }
      if (attack && b.tg && !ranged) {
        const contact =
          i === 13
            ? 13
            : i === 51
              ? 20
              : i === 0
                ? 28
                : i === 6
                  ? 22
                  : big.has(i)
                    ? 24
                    : 17;
        const gap = max(0, abs(b.tg.x - b.x) - contact * k);
        reach = gate(phase, i === 51 ? 0.325 : 0.22, 0.48, 0.524, 0.845);
        x += sign * (gap * reach - 4 * pulse(phase, 0.05, 0.245));
        y = lerp(y, b.tg.y, reach);
        v = pulse(phase, 0.21, 0.44) + pulse(phase, 0.56, 0.83);
        lift =
          k *
          ((i === 13 ? 20 : i === 51 ? 1 : 5) * pulse(phase, 0.215, 0.5) +
            (i === 13 ? 9 : 3) * pulse(phase, 0.54, 0.825));
        trail = pulse(phase, 0.28, 0.49);
      } else if (cast || (ranged && attack) || firing) {
        lift = (casters.has(i) ? 2.4 : 1) * k * pulse(phase, 0.04, 0.81);
        x +=
          sign *
          (3 * gate(phase, 0.32, 0.5, 0.63, 0.78) -
            2 * pulse(phase, 0.08, 0.32));
      }
      x -= sign * pain * 4 * k;
      lift += pain * 1.3 * k;
    }
    // The ogre's club and the regional warning symbols use the original boss clock.
    const light = !!S.quiet;
    let tint = supporting
      ? skill.kind === "b"
        ? sky
        : mint
      : attackTint(i, b);
    if (firing)
      tint =
        {
          fire: "#ffae56",
          ice: sky,
          drain: "#ff7397",
          shell: "#ffbf7b",
          dusk: "#c592ff",
        }[plan.kind] || gold;
    if (B.rite?.b === b && plan?.kind === "fire" && !b.dead) {
      lift += 18 + 4 * sin(time * 5);
      if (plan.firing) lift -= min(15, 18 * (time - plan.firing));
    }
    if (b.form === 2 || b.form === 3) lift += 4 + sin(time * 3) * 2;
    if (!S.quiet && !b.dead) {
      if (attack) [x, y, lift] = Theatre.motion(b, phase, x, y, lift);
      if (!b.side && B.winAt != null) {
        lift += 12 * abs(sin((B.t - B.winAt) * 6 + b.x * 0.4));
        phase = 0.15;
      }
    }
    const z = round(y - lift);
    return {
      i,
      b,
      sign,
      x: round(x),
      y: z,
      ground: round(y),
      k,
      m: z - atHeight(i) * k,
      time: time + b.x * 0.043 + b.y * 0.023,
      phase,
      pain,
      stride: v,
      guard,
      targets,
      tint,
      age: (firing ? time - plan.firing : at) - impact,
      trail,
      light,
      attack,
      cast,
      linked,
      preparing,
      firing,
      plan,
      supporting,
    };
  }

  // Cache pose pixels by combatant; when a battle finishes the weak keys expire.
  function frame(o) {
    const { i, b, phase, pain, stride, guard } = o;
    let f = frames.get(b);
    if (!f) {
      const tile = pixelCanvas(100, 78),
        ctx = tile.getContext("2d", { willReadFrequently: !!b.sh });
      ctx.translate(50, 64);
      ctx.imageSmoothingEnabled = false;
      f = { tile, ctx };
      frames.set(b, f);
    }
    let rate = phase || pain ? 40 : 18;
    const tick = floor(o.time * rate);
    const key = [
      i,
      tick,
      rate,
      round(phase * 80),
      round(pain * 9),
      round(stride * 10),
      guard,
      b.dead,
      b.form,
      !!b.sh,
    ].join("/");
    if (f.key !== key) {
      const g = f.ctx;
      g.clearRect(-50, -64, 100, 78);
      FieldArt.battle(g, i, tick / rate, {
        phase,
        form: b.form,
        pain: b.dead ? 1 : pain,
        stride,
        guard,
      });
      if (!b.side && b.c >= 1000) {
        Ranch.tint(g, b.c);
        Ranch.blit(g, b.c, tick / rate, true);
      }
      if (b.sh) {
        // Shift saturated pigments while preserving eyes, outlines and highlights.
        const im = g.getImageData(0, 0, 100, 78),
          a = im.data;
        for (let j = 0; j < a.length; j += 4)
          if (a[j + 3]) {
            const r = a[j],
              v = a[j + 1],
              z = a[j + 2];
            if (max(r, v, z) - min(r, v, z) > 48 && max(r, v, z) > 100) {
              a[j] = 0.28 * r + 0.72 * v;
              a[j + 1] = 0.28 * v + 0.72 * z;
              a[j + 2] = 0.28 * z + 0.72 * r;
            }
          }
        g.putImageData(im, 0, 0);
      }
      if (pain > 0.62 || b.dead) {
        g.save();
        g.globalCompositeOperation = "source-atop";
        g.fillStyle = b.dead ? "#2d34548c" : "#ffefc280";
        g.fillRect(-50, -64, 100, 78);
        g.restore();
      }
      f.key = key;
    }
    return f.tile;
  }
  function rune(g, x, y, r, c, t) {
    for (let n = 0; n < 48; n++) {
      let a = t + (tau * n) / 48,
        xx = x + r * cos(a),
        yy = y + 0.27 * r * sin(a);
      if (!(n % 8)) {
        shine(g, xx, yy, c, 1);
        ray(
          g,
          c,
          xx,
          yy,
          x + r * cos(a + tau / 3),
          y + 0.27 * r * sin(a + tau / 3),
        );
      } else box(g, n % 3 ? c : white, xx, yy);
    }
  }
  function body(g, o, B) {
    const {
      b,
      i,
      x,
      y,
      ground,
      k,
      sign,
      time,
      guard,
      pain,
      tint,
      phase,
      light,
    } = o;
    if (b.dead && b.side && b.at > 0.62) return;
    g.save();
    const radius = round((big.has(i) ? 14 : 9) * k);
    dotOval(g, "#0c162f65", x, ground + 1, radius, max(1, round(1.7 * k)));
    if (!b.dead && (b.st.shd > 0 || guard)) {
      dotOval(
        g,
        "#83e8ff3b",
        x,
        o.m,
        round(radius * 1.42),
        round((atHeight(i) + 3) * k),
      );
      for (let n = 0; n < 26; n++) {
        const a = n * 0.095 - 1.18;
        box(
          g,
          n % 4 ? sky : white,
          x + sign * (radius + 3) * cos(a),
          o.m + k * (atHeight(i) + 2) * sin(a),
          1,
          2,
        );
      }
    }
    if (!light && !b.dead && phase > 0.035) {
      if (o.cast || o.preparing || o.firing || casters.has(i)) {
        glow(g, x, o.m, 25 * k, tint + "63");
        rune(g, x, y - 2, radius + 5, tint, time * 2);
      } else if (o.trail > 0.05) {
        for (let n = 0; n < 7; n++)
          box(
            g,
            n % 2 ? tint : white,
            x - sign * (14 + 3 * n),
            o.m + 9 * sin(time * 7 + n * 6.8),
            sign * 5 * o.trail,
          );
      }
    }
    if (
      B.rite?.b === b &&
      !b.dead &&
      B.plan?.kind === "shell" &&
      !B.plan.count
    ) {
      dotOval(g, "#b1f9fb50", x, o.m, radius * 2, 32);
    }
    const tile = frame(o);
    const draw = (offset = 0) => {
      g.save();
      g.translate(x + offset, y);
      g.scale(sign, 1);
      if (b.dead) {
        if (b.side) g.globalAlpha = 1 - clamp(b.at / 0.62);
        else {
          g.globalAlpha = 0.79;
          g.translate(round(-6 * k), -round(6 * k));
          g.rotate((PI / 2) * ease(b.at / 0.28));
          g.translate(0, 5 * k);
        }
      }
      const w = round(100 * k),
        h = round(78 * k);
      g.drawImage(tile, -round(w * 0.5), -round((h * 64) / 78), w, h);
      g.restore();
    };
    if (!light && o.trail > 0.2) {
      g.globalAlpha = 0.22 * o.trail;
      draw(-sign * 10);
      g.globalAlpha = 1;
    }
    draw();
    if (b.sh && !b.dead) {
      shine(
        g,
        x - sign * radius,
        y -
          round((atHeight(i) * 2 + 2) * k) +
          (light ? 0 : round(sin(time * 5) * 2)),
        gold,
      );
    }
    g.restore();
  }

  function effects(g, o) {
    Theatre.ko(g, o.b);
    Theatre.weapon(g, o);
    if (o.light || o.b.dead || o.phase <= 0 || !o.targets.length) return;
    const { i, b, k, sign: f, time: t, phase: p, age, tint: c, targets } = o;
    const x = o.x,
      y = o.m;
    for (let target of targets) {
      const tx = target.x,
        ty = target.y - round(atHeight(SP(target.c)) * target.size);
      if (o.supporting) {
        const a = gate(p, 0.28, 0.55, 0.7, 0.98);
        if (a > 0) {
          g.save();
          g.globalAlpha = a;
          rune(g, tx, target.y - 1, target.size * 14, c, t * 2);
          for (let n = 0; n < 7; n++) {
            let j = (t * 1.65 + n * 0.221) % 1;
            shine(
              g,
              tx + cos(n * 5.4 + t) * 12 * target.size,
              target.y - j * 28 * target.size,
              n % 3 ? c : white,
              n % 3 ? 1 : 2,
            );
          }
          g.restore();
        }
        continue;
      }
      if (i === 16 && p > 0.32 && p < 0.84) {
        // Draw from the moving muzzle towards the actual combat target(s).
        const mx = x + f * 19 * k,
          my = round(o.y - k * (17 - 3 * gate(p, 0.36, 0.46, 0.675, 0.805)));
        const u = ramp(p, 0.32, 0.49),
          v = ramp(p, 0.67, 0.84);
        let len = max(1, round(Math.hypot(tx - mx, ty - my)));
        for (let j = round(v * len); j <= len * u; j++) {
          const a = j / len,
            xx = lerp(mx, tx, a),
            yy = lerp(my, ty, a) + sin(a * 14 - t * 29) * (1 + a) * k;
          const r = (2.2 + a * 2.5 + sin(t * 25 - a * 13)) * k;
          dotOval(g, o.firing ? "#a33952" : "#5540ae", xx, yy, r + 1, r + 1);
          dotOval(g, o.firing ? c : "#b28afb", xx, yy, r, r);
          dotOval(g, o.firing ? "#fff099" : mint, xx, yy, r * 0.6, r * 0.6);
          box(g, white, xx, yy, 2, 2);
        }
        for (let j = 0; j < 9; j++) {
          let a = (j * 0.239 + t * 2.5) % 1;
          if (a >= v && a <= u)
            shine(
              g,
              lerp(mx, tx, a),
              lerp(my, ty, a) + sin(j * 11 + a * 3) * 9 * k,
              sky,
              1,
            );
        }
      } else if (i === 1) {
        for (let j = 0; j < 3; j++) {
          const a = (p - 0.245 - j * 0.045) / 0.26;
          if (a < 0 || a > 1) continue;
          for (let n = 5; n >= 0; n--) {
            const u = max(0, a - n * 0.04),
              xx = lerp(x + 14 * f * k, tx, u),
              yy =
                lerp(y - 7 * k, ty, u) - (4 + 12 * (1 - j)) * k * sin(PI * u);
            if (n) box(g, n % 3 ? c : white, xx, yy, 2, 2);
            else {
              for (let r = -6; r <= 6; r++)
                box(
                  g,
                  c,
                  xx - round((6 - abs(r)) * 0.6),
                  yy + r,
                  1 + round((6 - abs(r)) * 0.6) * 2,
                );
              shine(g, xx, yy, white, 4);
            }
          }
        }
      } else if (
        (o.cast || casters.has(i) || bows.has(i)) &&
        p > 0.24 &&
        p < 0.59
      ) {
        const u = clamp((p - 0.24) / 0.26);
        let ox = x + f * k * 10,
          oy = y - 4 * k;
        if (i === 6 || i === 79 || i === 4) {
          let ax = lerp(ox, tx, u),
            ay = lerp(oy, ty, u);
          if (i === 6) {
            ray(
              g,
              gold,
              ax,
              ay,
              lerp(ox, tx, u - 0.14),
              lerp(oy, ty, u - 0.14),
              2,
            );
            shine(g, ax, ay, white, 2);
          } else
            for (let n = 0; n < 4; n++) {
              let a = t * 22 + (n * PI) / 2;
              ray(
                g,
                n % 2 ? sky : white,
                ax,
                ay,
                ax + 5 * cos(a),
                ay + 5 * sin(a),
                2,
              );
            }
        } else {
          for (let n = 7; n >= 0; n--) {
            const a = max(0, u - n * 0.037),
              xx = lerp(ox, tx, a),
              yy = lerp(oy, ty, a) - sin(a * PI) * 8;
            dotOval(g, n % 2 ? white : c, xx, yy, 4 - n * 0.45, 4 - n * 0.45);
            if (!n) shine(g, xx, yy, white, 4);
          }
        }
      }
      if (age < -0.045 || age > 0.17) continue;
      let ageN = clamp((age + 0.045) / 0.215);
      if (i === 51) {
        for (let j of [-1, 1]) {
          let xx = tx + j * 5;
          for (let q = 0; q < 11; q++)
            box(
              g,
              q % 2 ? mint : white,
              xx + j * (q / 6 - 1),
              ty - 9 + q,
              3 - q * 0.2,
            );
        }
      } else if (i === 0 || [3, 5, 21, 24, 60, 61, 75].includes(i)) {
        for (let j = 0; j < 21; j++) {
          let u = ageN * 1.9 - j / 34;
          if (u < 0 || u > 1) continue;
          let a = tx + f * (u * 30 - 15),
            h = ty + 34 * u - 18;
          box(g, j % 4 ? c : white, a, h, 3, 3);
          box(g, white, a + f * 2, h);
        }
      }
      if (age < 0) continue;
      let a = age / 0.17;
      for (let n = 0; n < 10; n++) {
        let q = n * 2.399,
          d = 6 + ease(a) * (11 + (n % 3) * 3),
          xx = tx + cos(q) * d,
          yy = ty + sin(q) * d * 0.72 + 7 * a * a;
        if (i === 13) {
          dotOval(g, sky, xx, yy, 2, 2);
          box(g, white, xx - 1, yy - 1);
        } else
          ray(
            g,
            n % 3 ? c : white,
            xx,
            yy,
            xx - (1 - a) * 7 * cos(q),
            yy - (1 - a) * 7 * sin(q),
            1,
          );
      }
    }
  }
  function overlay(g, o, B) {
    const { b } = o;
    if (b.dead) return;
    const yy = b.y + 4;
    box(g, ink, b.x - 15, yy, 30, 4);
    box(
      g,
      b.side ? "#ff7362" : "#65ecab",
      b.x - 14,
      yy + 1,
      28 * (b.hid ? 1 : b.hp / b.mhp),
      2,
    );
    if (b === B.cur) {
      for (let j = 0; j < 4; j++)
        box(g, gold, b.x - 2 + j, yy + 5 + j, 6 - 2 * j, 1);
      box(g, gold, b.x - 15, yy - 1, 30);
    }
  }
  function paint(g, B) {
    const sorted = B.bs
      .map((b) => state(b, B))
      .sort(
        (a, b) =>
          Number(a.attack || a.cast) - Number(b.attack || b.cast) ||
          a.ground - b.ground,
      );
    for (let o of sorted) body(g, o, B);
    for (let o of sorted) effects(g, o);
    for (let o of sorted) {
      overlay(g, o, B);
      if (o.b.an === "hurt" && o.b.at > 0.3) o.b.an = "idle";
    }
  }
  return { arrange, beginCast, paint };
})();
