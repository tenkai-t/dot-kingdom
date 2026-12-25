// Portraits share a pixel grid and a grounded baseline. Robes, horns and
// hand-held props animate separately from the feet.
const battlerPortraits = {
  [K.priest]: [
    "#fcf6dd",
    "#9eb1d4",
    "#465180",
    "#ffd264",
    [
      "....kkkkkk....",
      "...kwwwwwwk...",
      "..kwwwwwywwk..",
      "..kwdwwyyywk..",
      "..kddwwwywwk..",
      "..kddyyyyyyk..",
      "..kdkwssssk...",
      "..kdkwssksk...",
      "..kdkfssksk...",
      "..kddkfffkk...",
    ],
  ],
  [K.hime]: [
    "#ff99ad",
    "#d74e79",
    "#8c355e",
    "#fff0a1",
    [
      "....k..k..k...",
      "....kyyyryk...",
      "...klyyyyyyk..",
      "..klyyyylyyyk.",
      "..klyylylyyyk.",
      "..klyyssyssk..",
      "..klyksssksk..",
      "..klykfssksk..",
      "..klyyfffsk...",
      "..klyyykkk....",
    ],
  ],
  [K.mahoutsukai]: [
    "#ab87e7",
    "#7951ad",
    "#41346e",
    "#f6ce74",
    [
      "........kkk...",
      "......kkwwk...",
      ".....kwddk....",
      "....kwddwk....",
      "...kwddddwk...",
      "...kyyyyyyk...",
      ".kkwwwwwwwwkk.",
      "kdddbbbbbbdddk",
      "..kkkbbbybk.k.",
      "...kbllbbkk...",
      "...kblwllk....",
    ],
  ],
  [K.kishi]: [
    "#c4e3f4",
    "#778bb6",
    "#394780",
    "#ffd767",
    [
      "....krrrk.....",
      "...krkkkkk....",
      "..kkkwwwwwk...",
      "..kddwwllwwk..",
      "..kdwwyyyyyk..",
      "..kddbbbbbkk..",
      "..kddbbblbk...",
      "..kddwyyyyk...",
      "...kddwdwdk...",
      "....kddwwk....",
    ],
  ],
  [K.goblin]: [
    "#c77e49",
    "#874232",
    "#513047",
    "#f8cd69",
    [
      "....kkkkkk....",
      ".k.kggggggk...",
      ".kkgghhggggk..",
      ".kgggggbbggk..",
      "..kgdggrkgk...",
      "..kddggggggk..",
      "...kddglbkk...",
      "....kgggggk...",
    ],
  ],
  [K.yukionna]: [
    "#fbfdff",
    "#58caef",
    "#296ba6",
    "#ddfbff",
    [
      "....kkkkkk....",
      "...kdwwllwk...",
      "..kdwwwllwwk..",
      "..kdwwwwwwwwk.",
      "..kywywswssk..",
      ".kyyywsssksk..",
      "..kywwsssksk..",
      "..kddwsffsk...",
      "..kddwwkkk....",
      "..kddwwwwk....",
    ],
  ],
  [K.vampire]: [
    "#bb4756",
    "#622d5c",
    "#341d41",
    "#ffbd72",
    [
      "...kkk...kk...",
      "..kbbbkkkbbk..",
      "..kbddbbbbbk..",
      "..kbbblbbllk..",
      "...kbllblllk..",
      ".kkkblbblbrk..",
      ".kylblflrlk...",
      "..kbbllfllk...",
      ".kwkbbklkk.wk.",
      "..kwkbbbbkwk..",
    ],
  ],
  [K.maou]: [
    "#ae4d8a",
    "#582c6c",
    "#311732",
    "#ffd678",
    [
      ".k.........k..",
      ".kyk..yy..kyk.",
      ".kyykkrrkkyyk.",
      "..kybddwddyk..",
      "...kdwwydwwk..",
      "...kyyyryyyk..",
      "..kwbbbbbbbk..",
      "..kdwbrbbrbk..",
      "..kddbbllbbk..",
      "...kdybbbbk...",
      "....kwwwyk....",
    ],
  ],
  [K.reaper]: [
    "#7562aa",
    "#382560",
    "#201738",
    "#8feedd",
    [
      ".....kkkk.....",
      "....kwwddkk...",
      "...kwwwwdddk..",
      "..kwddwwwddk..",
      "..kwddbbbbbdk.",
      "..kdddbllllbk.",
      "..kdwdblybybk.",
      "..kdddbllblk..",
      "..kdddbblblbk.",
      "...kdddbbbbk..",
    ],
  ],
};
const robe = [
  "..kwwwwwyywk..",
  ".kwddwwwwyyk..",
  ".kwkdwddwwkk..",
  ".kdkdwddwssk..",
  "..kkbyyyyyk...",
  "..kddwwdwwk...",
  "..kdwwwdwwwk..",
  ".kddwwwdwwwk..",
  ".kyyyyyyyyyyk.",
  ".kkkkkkkkkkkk.",
];
const boots = [
  "..kwwwwwyywk..",
  ".kwddwwwwyyk..",
  ".kwkdwddwwkk..",
  ".kdkdwddwssk..",
  "..kkbyyyyyk...",
  "...kddbbddk...",
  "..kddkkkdddk..",
  "..kkkkkkkkkk..",
];
const drake = [
  "...........k......k...",
  "....k.....kyk....kyk..",
  "...kyk...kyykkkkkyyk..",
  "....kykkkddrrhhrrrk...",
  "...kkdddrhrrrrrbbrkk..",
  "..kdrrrdrdrrrdykyrhrk.",
  ".krbbdrdddrdrrrrrrrrk.",
  "krbbrkddrddrrlyylkkk..",
  "kdbrkddkdrddrrrkk.....",
  "kdrkkbbkrddyyyk.......",
  "kk.kbrrkdrdyhyk.......",
  "..kbrkrddrrdyyyrk.....",
  ".kbk.krhrrdyyyyrk.....",
  ".kk.kkrrrrddyyyrrkk...",
  "k..kdrrrddrkkddyylk...",
  "kdddrddrddrkkddkkk....",
  ".kkkkyyylkk.kyylk.....",
  "....kkkkkk..kkkkk.....",
];
const titan = [
  "....kkkkkkkkkk....",
  "...kwwwwwddwwwk...",
  "...kwddwwwwwddk...",
  "...kdbbbbbbbbbk...",
  "...kddbyyybyyyk...",
  "..kkwdddbbbbddkk..",
  ".kwwkddwwwwwdkwdk.",
  "kddwwkkddddkkwwwdk",
  "kdddkwwkbbkwwkdddk",
  "kwwdkdwbrrbwdkwwwk",
  "kdddkddbyybddkdddk",
  "kwwwkkddbbddkkwwwk",
  "kdddk.kddddk.kdddk",
  ".kkk.kwwkkwwk.kkk.",
  "....kdddkdddk.....",
  "...kwwwwkwwwwk....",
  "...kkkkkkkkkkk....",
];
function portrait(g, c, b, B, u, beat, wind, reach, cast) {
  const shiny = b.sh,
    art = battlerPortraits[c],
    a = -1.34 - wind * 0.85 + reach * 1.85 + beat * 0.045;
  const palette = {
    ...green,
    k: ink,
    b: "#221d37",
    l: "#fffeed",
    f: "#e79478",
    s: "#ffe2b7",
    h: "#ffa35c",
    r: "#da4856",
    y: sun,
  };
  if (c === K.dragon || c === K.golem) {
    Object.assign(
      palette,
      c === K.dragon
        ? { d: "#803154", y: "#ffbd50" }
        : { w: "#d39763", d: "#885251" },
    );
    if (shiny)
      Object.assign(palette, { r: "#ffe264", w: "#ffef91", d: "#c28135" });
    pixelArt(g, c === K.dragon ? drake : titan, palette, 0, 0, u);
    if (c === K.golem && B.breaking) {
      glow(g, u, -7 * u, 10 * u, "#ffe07d");
      shine(g, u, -7 * u, "#fffc92", 8);
    }
    if (c === K.dragon && B.plan?.kind === "fire")
      glow(g, 9 * u, -11 * u, 6 * u, "#ffa343c7");
    return;
  }
  const [w, d, deep, y, head] = art;
  Object.assign(palette, { w, d, b: deep, y, h: "#a8f174" });
  if (shiny)
    Object.assign(palette, { w: "#ffec83", d: "#e4944b", y: "#ddffff" });
  const body = [K.goblin, K.kishi].includes(c) ? boots : robe;
  let h = body.length;
  if ([1, 71, 9, 30, 43].includes(c))
    for (let i = 0; i < 9; i++) {
      const z = -5 * u - i * 0.4 + Math.sin(beat + i * 0.4) * i * 0.24;
      box(g, ink, z - 1, (-h + i) * u, 4 * u, u + 1);
      box(g, c === 1 ? "#d69147" : palette.d, z, (-h + i) * u, 4 * u, u);
    }
  pixelArt(g, body, palette, 0, 0, u);
  pixelArt(g, head, palette, 0, -h * u + Math.round(beat * 0.55), u);
  const x = 6 * u,
    z = -5 * u;
  const tipX = x + Math.cos(a) * u * 9,
    tipY = z + Math.sin(a) * u * 9 - (cast ? u : 0);
  ray(g, ink, x - 1, z - 1, tipX - 1, tipY - 1, 4);
  ray(
    g,
    [3, 25, 9, 43].includes(c) ? "#f0efff" : "#bd783f",
    x,
    z,
    tipX,
    tipY,
    2,
  );
  if (c === 43) {
    for (let i = 0; i < 8; i++)
      box(g, "#dbf6fe", tipX + i * u, tipY + i * i * 0.1 * u, u, u * 1.5);
  } else if ([3, 25, 9].includes(c)) {
    ray(g, sun, x - 3, z - 2, x + 4, z - 2, 2);
  } else {
    dotOval(g, ink, tipX, tipY, 2 * u, 2 * u);
    dotOval(g, y, tipX, tipY, 1.6 * u, 1.6 * u);
    if (cast || beat > 0.66) shine(g, tipX, tipY, "#ffffee", cast ? 5 : 2);
  }
}
