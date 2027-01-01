// Campaign and opt-in trial encounters. The script and its monsters exist for one fight;
// no phase, summons or new save keys are written to the player.
const Crown = (() => {
  "use strict";
  const { round: r, max, min, sin, cos, PI, floor } = Math;
  const stages = ["", "魔王", "覚醒魔王", "終焉の魔王"];
  const spec = {
    guardian0: ["club", 1.48, 4],
    guardian1: ["fire", 1.64, 4],
    guardian2: ["ice", 1.84, 4],
    guardian3: ["shell", 1.92, 4],
    guardian4: ["drain", 1.8, 5],
    guardian5: ["ice", 1.68, 4],
    guardian6: ["wing", 2.1, 4],
    guardian7: ["dusk", 2.4, 5],
    boss1: ["club", 1.05, 4],
    boss2: ["fire", 2.2, 4],
    boss3: ["ice", 3.75, 4],
    boss4: ["shell", 2.65, 4],
    bossv: ["drain", 3.59, 5],
    boss5: ["sword", 2.05, 4],
    boss6: ["dusk", 4.55, 6],
  };
  const life = [0, 2.18, 2.24, 2.78];
  const names = {
    club: "地割れの大振り",
    fire: "双炎の息",
    ice: "氷葬の吹雪",
    shell: "岩盤崩し",
    drain: "真紅の吸血",
    sword: "暗黒剣",
    wing: "黒翼の嵐",
    end: "終焉の星",
    dusk: "死の宣告",
  };
  const traits = {
    club: ["thunder", "st"],
    fire: ["ice", "fz"],
    ice: ["fire", "bn"],
    shell: ["thunder", "dd"],
    drain: ["holy", "bn"],
    sword: ["holy", "dd"],
    wing: ["ice", "fz"],
    end: ["holy", "dd"],
    dusk: ["holy", "dd"],
  };
  function factor(b, t) {
    const z = BT?.rite;
    if (t === z?.b && z && traits[z.kind][0] === b.el) return 1.55;
    return elMul(b.el, t.el);
  }
  function status(t, k) {
    let z = BT?.rite;
    return z && t === z.b && traits[z.kind][1] === k ? 1.6 : 1;
  }
  function detail(B) {
    const z = B.rite,
      [e, a] = traits[z.kind];
    return (
      (z.fury ? "猛攻中　" : "") +
      "弱点 " +
      EL[e] +
      "　有効 " +
      { bn: "火傷", fz: "凍結", st: "スタン", dd: "防御低下" }[a]
    );
  }
  function start(B) {
    const data = B.opts.boss,
      rule = spec[data?.fl],
      b = B.bs.find((x) => x.boss && x.side && !x.hid);
    if (
      !rule ||
      (!B.opts.story && !B.opts.ritual) ||
      B.opts.arena ||
      !b ||
      b.c !== data.c
    )
      return;
    let [kind, scale, interval] = rule;
    let n = alive(0).length;
    let base =
      b.mhp *
      (n < 4
        ? kind === "club"
          ? n < 3
            ? 0.54
            : 1
          : [0.5, 0.53, 0.7, 0.86][n]
        : 1);
    B.rite = { b, base, kind, interval, age: 0, vulnerable: 0 };
    if (kind === "sword") b.form = 1;
    b.hp = b.mhp = r(base * scale);
  }
  function cleanup(B, end) {
    let boss = B.rite.b;
    B.bs = B.bs.filter((x) => !x.shade || (!end && !x.dead));
    if (!end && B.rite.curse?.soul.dead) freeSoul(B);
    if (end) {
      B.plan = null;
      B.rite.curse = null;
      B.order = [];
    }
    bstat();
  }
  async function ascend(B) {
    let z = B.rite,
      b = z.b;
    B.cur = null;
    B.plan = null;
    B.breaking = 0;
    B.order = [];
    B.bs = B.bs.filter((x) => !x.shade);
    z.age = 0;
    z.fury = false;
    z.vulnerable = 0;
    z.curse = null;
    for (const ally of alive(0)) {
      // The seals gained on the journey restore magic between forms, not health.
      ally.mp = min(ally.mmp, ally.mp + Math.ceil(ally.mmp * 0.32));
      ally.st.shd = (ally.st.shd || 0) + r(ally.mhp * 0.14);
    }
    z.transform = B.t || 0.001;
    await note(
      b.form === 1
        ? "王の鎧に、亀裂が走る……"
        : "翼が砕け、空に黒い太陽が昇る……",
      630,
    );
    b.form++;
    b.name = stages[b.form];
    b.hp = b.mhp = r(z.base * life[b.form]);
    b.dead = 0;
    b.st = {};
    b.buff = {};
    b.an = "idle";
    b.at = 0;
    b.def2 = 0;
    z.kind = b.form === 2 ? "wing" : "end";
    B.fx = [];
    B.pp = [];
    B.land = null;
    bstat();
    await note(
      b.form === 2 ? "第２形態　覚醒魔王！" : "最終形態　終焉の魔王！",
      1100,
    );
    z.transform = null;
    Theatre.cut(b, b.form === 2 ? "黒翼の覚醒" : "終焉の太陽");
  }
  async function summon(B, sp, name, hp) {
    let z = B.rite,
      b = z.b;
    let e = mkEn(sp, b.lv, 0, 1, 0, 0);
    e.shade = true;
    e.name = name;
    e.hp = e.mhp = max(20, r(z.base * hp));
    e.atk = r(b.atk * 0.36);
    e.mat = r(b.mat * 0.34);
    B.bs.push(e);
    bstat();
    fxOn(14, e);
    await note(name + "が現れた！", 440);
    return e;
  }
  async function round(B) {
    let z = B.rite,
      { kind, b } = z;
    z.age++;
    B.plan = null;
    if (z.vulnerable) z.vulnerable--;
    if (!z.fury && b.hp <= b.mhp * 0.48) {
      z.fury = true;
      await note(b.name + "が攻勢に出た！", 480);
    }
    const spawn = (z.age - 1) % z.interval === 0;
    if (kind === "wing" && z.age === 1 && !B.bs.some((x) => x.shade))
      await summon(B, 46, "闇の眷属", 0.18);
    if (kind === "drain" && spawn && z.age <= 6 && !B.bs.some((x) => x.shade))
      await summon(B, 26, "吸血コウモリ", 0.28);
    if (kind === "dusk" && spawn && alive(0).length) {
      const soul = await summon(B, 14, "囚われた魂", z.fury ? 0.33 : 0.25);
      let team = alive(0);
      z.curse = {
        target: team[floor((z.age - 1) / z.interval) % team.length],
        soul,
        left: z.fury ? 2 : 3,
      };
    }
    if (kind === "dusk" && !z.curse) return;
    if (kind === "dusk" ? z.curse.left !== 1 : !spawn) return;
    const n = alive(0).length;
    B.plan = {
      boss: b,
      kind,
      goal: kind === "ice" && n >= 3 ? 2 : 1,
      count: 0,
      start: b.hp,
    };

    bstat();
  }
  const marked = (p) => p.start - p.boss.hp >= p.boss.mhp * 0.065;
  function hint(B) {
    const p = B.plan,
      z = B.rite,
      b = z.b,
      c = z.curse;
    if (z.transform) return "封印の鍵が輝く　MP回復・バリア";
    if (c && !c.soul.dead)
      return p?.count
        ? "灯りを守った！"
        : "死の宣告 " +
            c.left +
            "　" +
            c.target.name +
            "を守れ！ " +
            (p ? "灯りを守る" : "魂を倒そう");
    if (p)
      return (
        {
          club: "大振り！ 半数以上が防御で反撃の隙",
          fire: marked(p)
            ? "炎が弱まった！ 着地が狙い目"
            : "飛翔！ 弓と魔法で炎を弱めるか防御",
          ice:
            p.count === p.goal
              ? "氷柱を破壊！ 吹雪が弱まった"
              : "氷柱を壊して吹雪を弱めよう　" + p.count + "／" + p.goal,
          shell: p.count
            ? "装甲を破壊！ 弱点を狙おう"
            : "装甲を砕き、核を狙え！",
          drain: "吸血！ 防御で吸収を阻止",
          sword: "暗黒剣！ 防御で軽減",
          wing: "黒翼の嵐！ 眷属を倒すと弱まる",
          end: p.count ? "星の結界が発動！" : "終焉の星！ 結界を張って防御",
        }[p.kind] || ""
      );
    if (z.vulnerable) return "弱点が露出！ 攻撃のチャンス";
    if (b.form)
      return [
        "",
        "第１形態　剣と闇の魔法",
        "第２形態　闇の眷属を呼ぶ",
        "最終形態　終焉の星に備えよう",
      ][b.form];
    return "";
  }
  function buttonFor(B) {
    let p = B.plan,
      tag = {
        ice: "氷柱を壊す",
        shell: "装甲を砕く",
        dusk: "灯りを守る",
        end: "星の結界",
      }[p?.kind];
    return tag && p.count < p.goal ? button("counter", tag, "", true) : "";
  }
  async function counter(B, b) {
    let p = B.plan;
    if (!p || p.count >= p.goal) return;
    p.count++;
    b.def2 = 1;
    b.an = "cast";
    b.at = 0;
    bstat();
    fxOn(p.kind === "shell" ? 0 : 5, p.kind === "shell" ? p.boss : b);
    await note(
      b.name +
        {
          ice: "が氷柱を砕いた！",
          shell: "が装甲を砕いた！",
          dusk: "が灯りを守った！",
          end: "が結界を張った！",
        }[p.kind],
      475,
    );
    b.an = "idle";
  }
  function auto(B, b) {
    const p = B.plan;
    if (p) {
      if (p.kind === "fire" && b.hp < b.mhp * 0.58 && b.ro !== 2)
        return { k: "def" };
      if (["ice", "shell", "end", "dusk"].includes(p.kind) && p.count < p.goal)
        return { k: "counter" };
      if (
        ["club", "sword", "drain"].includes(p.kind) &&
        b.hp < b.mhp * (p.kind === "club" ? 1.1 : 0.88)
      )
        return { k: "def" };
      if (
        (p.kind === "wing" && alive(1).length > 1 && b.hp < b.mhp * 0.5) ||
        (p.kind === "end" && b.hp < b.mhp * 0.5)
      )
        return { k: "def" };
    }
  }
  function ai(B, b) {
    const { kind, age } = B.rite;
    let t = pick(alive(0));
    if (
      !b.shade &&
      B.rite.fury &&
      age % 2 === 1 &&
      !["fire", "end", "dusk", "drain", "sword", "wing"].includes(kind)
    ) {
      return {
        k: "skl",
        t,
        s: {
          n: {
            club: "薙ぎ払い",
            ice: "氷の花",
            shell: "震脚",
            drain: "紅の渦",
            sword: "闇の刃",
            wing: "影の羽根",
          }[kind],
          k: kind === "ice" || kind === "drain" ? "m" : "p",
          tg: "E",
          mp: 0,
          m: kind === "club" ? 0.69 : 1.02,
        },
      };
    }
    if (b.shade || kind === "club") return { k: "atk", t };
    if (kind === "sword" && age % 2 === 0) return { k: "atk", t };
    let magic = b.mat > b.atk;
    const attack = {
      sword: "闇の波動",
      wing: "黒翼斬",
      end: "星喰らい",
      ice: "氷の針",
      shell: "剛腕",
      fire: "竜の牙",
      dusk: "魂刈り",
      drain: "血の鎌",
    }[kind];
    if (age % 2 === 1 && kind !== "sword" && kind !== "end")
      return { k: "atk", t };
    return {
      k: "skl",
      t,
      s: {
        n: attack,
        k: kind === "sword" || magic ? "m" : "p",
        m: kind === "sword" ? 2.8 : kind === "end" ? 1.15 : 1.22,
        mp: 0,
        tg: kind === "end" && age % 2 ? "E" : "e",
        stun: kind === "ice" ? 0.32 : 0,
      },
    };
  }
  function damage(B, actor, t, d) {
    let p = B.plan,
      z = B.rite;
    if (t === z.b) {
      if (p?.kind === "shell") d *= p.count ? 1.32 : 0.25;
      if (
        p?.kind === "fire" &&
        actor &&
        !([2, 3, 4].includes(actor.ro) || [6, 4, 79].includes(SP(actor.c)))
      )
        d *= 0.63;
      if (z.vulnerable) d *= 1.24;
      // Diminishing returns on an exceptionally large hit, with no hard immunity.
      let v = t.mhp * (t.form ? 0.117 : z.kind === "drain" ? 0.068 : 0.155);
      if (d > v) d = v + (d - v) * 0.52;
    }
    if (actor?.side && !t.side && p?.firing && z.kind === "wing")
      d = min(d, r(t.mhp * 0.36));
    if (actor?.side && !t.side && !p?.firing) {
      if (z.fury && !actor.shade)
        d *= ["fire", "drain", "end", "wing", "sword", "dusk"].includes(z.kind)
          ? 1.035
          : 1.12;
      d = min(
        d,
        t.mhp *
          (actor.shade
            ? 0.135
            : z.kind === "fire"
              ? 0.38
              : z.kind === "end"
                ? 0.31
                : actor.form
                  ? 0.54
                  : 0.55),
      );
      if (z.kind === "dusk" && B.round % 4 === 0) d *= 1.17;
      if (t.def2) d *= 0.54;
    }
    return max(1, r(d));
  }
  function freeSoul(B) {
    B.rite.curse = null;
    B.plan = null;
    for (let t of alive(0)) t.mp = min(t.mmp, t.mp + Math.ceil(t.mmp * 0.16));
  }
  async function release(B) {
    let p = B.plan,
      z = B.rite;
    if (z.curse && z.curse.soul.dead) {
      freeSoul(B);
      await note("魂を解放！ 宣告解除・MP回復", 510);
      return;
    }
    if (!p) {
      if (z.curse) z.curse.left--;
      return;
    }
    let { kind: k, boss: b } = p;
    if (b.dead) return;
    const guard = alive(0).filter((x) => x.def2).length;
    const success = {
      club: guard >= ceilHalf(alive(0).length),
      fire: marked(p),
      ice: p.count === p.goal,
      shell: p.count > 0,
      drain: guard === alive(0).length,
      sword: guard > 0,
      wing: !alive(1).some((x) => x.shade),
      end: !!p.count,
      dusk: !!p.count,
    }[k];
    let power = {
      club: 1.22,
      fire: 0.6,
      ice: 1.24,
      shell: 0.9,
      drain: 0.93,
      sword: 0.72,
      wing: 0.66,
      end: 1.34,
      dusk: 1.16,
    }[k];
    if (k === "ice") power *= 1 - (0.74 * p.count) / p.goal;
    if (success)
      power *=
        { fire: 0.27, shell: 0.43, wing: 0.42, end: 0.19, dusk: 0.39 }[k] || 1;
    let gain = 0;
    for (let hit = 0; hit < (k === "fire" ? 2 : 1); hit++) {
      p.firing = B.t || 0.01;
      await note(
        names[k] + (k === "fire" ? "　" + (hit + 1) + "撃目" : "") + "！",
        k === "club" ? 245 : 490,
      );
      B.shake = 0.11;
      for (let t of alive(0)) {
        const raw =
          (max(b.atk, b.mat) * power - t.def * 0.27) *
          (t.def2 ? 0.18 : 1) *
          (1 - sigEf(t.c, "guard"));
        const hit = dmg(b, t, {
          d: max(1, min(r(raw), r(t.mhp * (k === "fire" ? 0.24 : 0.72)))),
        });
        fxOn({ fire: 3, ice: 4, shell: 0, club: 0, drain: 14 }[k] ?? 14, t);
        if (!t.def2) gain += hit;
        if (k === "ice" && !success && !t.def2) t.st.fz = 3;
      }
      await wait(290);
    }
    if (k === "drain" && gain > 0) {
      let h = min(b.mhp - b.hp, r(gain * 0.55));
      b.hp += h;
      if (h) pop(b, "+" + h, "#92ffac");
    }
    if (k === "dusk" && z.curse) {
      let { target, soul } = z.curse;
      if (!success && !target.dead) {
        if (target.def2) dmg(b, target, { d: r(target.mhp * 0.25) });
        else {
          target.hp = 0;
          target.dead = 1;
          target.an = "ko";
          target.at = 0;
          pop(target, "死の宣告", "#eb81ff");
        }
      }
      soul.dead = true;
      z.curse = null;
    }
    if (success && ["club", "fire", "ice", "shell", "end", "drain"].includes(k))
      for (let t of alive(0)) {
        let q = min(
          t.mmp - t.mp,
          Math.ceil(t.mmp * (k === "fire" ? 0.34 : 0.13)),
        );
        t.mp += q;
        if (q) pop(t, "MP+" + q, "#94edff");
      }
    if (success && ["club", "shell", "fire", "wing", "ice"].includes(k))
      z.vulnerable = 2;
    B.plan = null;
    bstat();
    await note(
      success
        ? z.vulnerable
          ? "隙ができた！ 次のターンに反撃！"
          : "大技をしのいだ！"
        : k === "drain"
          ? "生命力を奪われた！"
          : k === "ice"
            ? "吹雪で凍結！"
            : "大技が炸裂した！",
      510,
    );
  }
  function ceilHalf(n) {
    return Math.ceil(n / 2);
  }

  // Visual effects run on the same battle clock as actions, including pause and speed changes.
  const gold = "#ffdb73",
    ivory = "#fff8cd",
    wine = "#ee437c",
    mint = "#60ffdf",
    violet = "#c69aff";
  function backdrop(g, B) {
    let z = B.rite,
      { b } = z;
    if (!b.form || b.form === 1) return;
    let t = S.quiet ? 0 : B.t,
      final = b.form === 3;
    if (!z.sky || z.skyStage !== b.form) {
      let c = pixelCanvas(192, 224),
        h = c.getContext("2d"),
        q = final
          ? ["#0c0b22", "#221132", "#581645", "#9d2240", "#ec4642", "#ff9352"]
          : ["#050827", "#1e1453", "#4f2872", "#692d83", "#a03d93", "#ce82ad"];
      for (let j = 0; j < 6; j++) box(h, q[j], 0, j * 20, 192, 21);
      for (let i = 0; i < 155; i++) {
        let x = rnd(i * 27) * 192,
          y = rnd(i * 63) * 112;
        box(h, q[floor(y / 20)], x, y - 5, 8 + 12 * rnd(i * 33), 6);
        if (i % 4 === 0) box(h, ivory, x, y);
      }
      glow(h, 96, 58, 49, final ? "#ff7027ee" : "#dc82ffd9");
      dotOval(h, final ? "#ff9a44" : "#eaa1f2", 96, 58, 24, 24);
      dotOval(h, final ? "#fff8af" : "#fff4ff", 96, 58, 21, 21);
      dotOval(
        h,
        q[0],
        final ? 96 : 103,
        final ? 58 : 54,
        final ? 19 : 18,
        final ? 19 : 17,
      );
      for (let i = 0; i < 14; i++) {
        const x = i * 16 - 8,
          y = 89 + 32 * rnd(i * 17);
        tower(h, x, y + 21, 6, 25 + rnd(i) * 18, q[1], q[0], q[0], q[5]);
        box(h, q[0], x - 9, y + 8, 18, 35);
      }
      for (let j = 0; j < 10; j++) {
        let y = 121 + j * 10;
        box(h, q[0], 0, y, 192, 11);
        for (let i = -1; i < 10; i++) {
          let x = i * 23 + (j % 2) * 12;
          box(h, final ? "#402135" : "#312554", x, y, 22, 9);
          box(h, final ? "#603148" : "#524372", x, y, 22, 1);
          box(h, q[2], x + 3, y + 3, 4, 1);
        }
      }
      for (let j = 0; j < 4; j++) {
        let x = [4, 22, 169, 187][j],
          y = 124 + (j % 2) * 6;
        crystal(h, x, y, 61 - (j % 2) * 22, q[2], q[4]);
        glow(h, x, y - 12, 17, q[4] + "71");
      }
      if (final)
        for (let k = 0; k < 8; k++) {
          let x = 18 + 23 * k;
          for (let j = 0; j < 12; j++) {
            let u = x + sin(k + j) * 6,
              h1 = 121 + j * 9;
            ray(h, "#aa2a49", u, h1, x + sin(j + 1 + k) * 6, h1 + 9, 2);
            if (j % 3 === 0) box(h, "#ff8b56", u, h1, 2);
          }
        }
      z.skyStage = b.form;
      z.sky = c;
    }
    g.drawImage(z.sky, 0, 0);
    if (!S.quiet) {
      for (let j = 0; j < 32; j++) {
        let a = t * 0.5 + j * 1.76,
          s = 25 + sin(t * 3 + j * 7) * 2;
        box(g, j % 3 ? gold : ivory, 96 + s * cos(a), 58 + s * sin(a));
        box(
          g,
          final ? "#ff8561" : "#a595f9",
          ((j * 71) % 192) + 4 * sin(t + j),
          205 - ((t * 18 + j * 29) % 145),
          1,
          (j % 2) + 1,
        );
      }
    }
  }
  function layer(g, B) {
    let z = B.rite,
      p = B.plan,
      t = S.quiet ? 0 : B.t,
      b = z.b;
    if (!p) return;
    let x = b.x,
      y = b.y - 65;
    if (p.kind === "ice") {
      for (let i = p.count; i < p.goal; i++)
        crystal(g, 84 + i * 13, 146, 37, "#359ecc", "#91faff");
    }
    if (p.kind === "shell" && !p.count)
      for (let j = 0; j < 5; j++)
        crystal(
          g,
          x - 27 + j * 13,
          b.y,
          17 + 9 * (j % 2),
          "#493551",
          "#9e899a",
        );
    if (p.kind === "fire")
      for (let j = 0; j < (marked(p) ? 1 : 3); j++)
        flame(g, x - 36 + j * 7, y + 21, t * 1000 + 200 * j);
    if (p.kind === "drain" || p.kind === "end") {
      let c = p.kind === "drain" ? wine : p.count ? mint : gold;
      for (let j = 0; j < 2; j++) {
        let u = 41 + 12 * j,
          a;
        for (let i = 0; i < 60; i++) {
          a = (i / 60) * PI * 2 + t * (j ? 1 : -1);
          box(
            g,
            c,
            96 + u * cos(a),
            113 + u * 0.36 * sin(a),
            i % 10 ? 1 : 3,
            1,
          );
        }
      }
    }
    if (!p.firing || S.quiet) return;
    let f = min(1, (B.t - p.firing) / (p.kind === "club" ? 0.245 : 0.49));
    for (let a of alive(0)) {
      const xx = a.x,
        yy = a.y - 12;
      if (p.kind === "drain") {
        for (let i = 0; i < 8; i++) {
          let k = (f + i * 0.07) % 1;
          box(
            g,
            wine,
            xx + (x - xx) * k,
            yy + (y + 30 - yy) * k + 8 * sin(k * 8),
            2,
            2,
          );
        }
      } else if (p.kind === "end" || p.kind === "ice") {
        for (let i = 0; i < 4; i++) {
          let x1 = xx + i * 10 - 14,
            y1 = yy - 123 * (1 - f) + sin(i * 7) * 11,
            c = p.kind === "ice" ? "#96e8ff" : gold;
          ray(g, c, x1, y1, x1 + 13, y1 - 30, 3);
          ray(g, ivory, x1, y1, x1 + 4, y1 - 15, 2);
          shine(g, x1, y1, c);
        }
      } else {
        let c =
          p.kind === "fire"
            ? "#ff7135"
            : p.kind === "club" || p.kind === "shell"
              ? gold
              : violet;
        let u = x + (xx - x) * f,
          v = y + 35 + (yy - y - 35) * f;
        ray(g, c, u, v, u + 13, v - 5, 4);
        shine(g, u, v, ivory, 3);
      }
    }
  }
  function front(g, B) {
    let z = B.rite,
      b = z.b,
      t = S.quiet ? 0 : B.t,
      c = z.curse;
    if (c && !c.soul.dead && !c.target.dead) {
      let x = c.target.x + 18,
        y = c.target.y - 22;
      dotOval(g, "#2e103d", x, y, 7, 7);
      g.fillStyle = "#ffd39a";
      g.font = "bold 9px sans-serif";
      g.textAlign = "center";
      g.fillText(String(c.left), x, y + 3);
    }
    if (b.form) {
      for (let j = 0; j < 3; j++) {
        let x = 77 + j * 19;
        box(g, "#161626", x, 24, 17, 4);
        box(
          g,
          j + 1 === b.form ? gold : j + 1 < b.form ? "#bd4658" : "#46456f",
          x + 1,
          25,
          15,
          2,
        );
        if (j + 1 === b.form) shine(g, x + 8, 26, ivory, 2);
      }
    }
    if (B.plan && !B.plan.firing) {
      let x = b.x - 30,
        y = max(38, b.y - 85);
      if (b.form) y = 39;
      if (!b.form && B.bs.filter((n) => n.side).length > 1) y = 38;
      dotOval(g, "#581129", x, y, 7, 7);
      box(g, gold, x - 1, y - 5, 3, 6);
      box(g, ivory, x - 1, y + 3, 3, 2);
    }
    if (z.transform && !S.quiet) {
      const u = min(1, max(0, (B.t - z.transform) / 1.65)),
        a = sin(PI * u),
        x = 130,
        y = 101;
      g.save();
      g.globalAlpha = a;
      glow(g, x, y, 62, ivory + "db");
      for (let j = 0; j < 32; j++) {
        let w = (j / 32) * PI * 2 + u * 1.7,
          k = 18 + 84 * Math.abs(u - 0.38),
          s = k + a * (7 + (16 * (j % 4)) / 4);
        ray(
          g,
          j % 2 ? gold : violet,
          x + k * cos(w),
          y + k * sin(w),
          x + s * cos(w),
          y + s * sin(w),
          2,
        );
        if (j % 4 === 0) shine(g, x + s * cos(w), y + s * sin(w), ivory, 2);
      }
      g.restore();
    }
  }

  return {
    start,
    factor,
    status,
    detail,
    cleanup,
    ascend,
    round,
    hint,
    buttonFor,
    auto,
    counter,
    ai,
    damage,
    release,
    layer,
    backdrop,
    front,
  };
})();
