import type { Material, MonsterPartKind } from './types.js';
/**
 * Hand-drawn sprites for 8-bit mode, drawn for the right-hand side of the body.
 *   o base   + light   - shade   # outline   w white   s grey   r mouth   p tongue   . empty
 * The renderer adds the one-pixel outline around the fill, so the art below only holds the fill.
 */
export interface PixelArt {
  rows: string[];
  /** Attachment point, measured in pixels from the top-left corner. */
  ax: number; ay: number;
  /** First row and number of rows of a straight section that can be repeated to change the length. */
  grow?: readonly [start: number, count: number];
  /** The same part drawn pointing up and to the right, for 45 degree angles. */
  diagonal?: PixelArt;
  /** Symmetrical drawing for a part that points straight up from the top of the body. */
  crest?: PixelArt;
  /** Smaller drawing, used when the part is scaled below 1. */
  small?: PixelArt;
  /** Art that already contains its own outline. */
  outlined?: boolean;
}
const art = (ax: number, ay: number, drawing: string, extra: Partial<PixelArt> = {}): PixelArt => ({ rows: drawing.trim().split(/\s+/), ax, ay, ...extra });

export const PIXEL_PARTS: Partial<Record<MonsterPartKind, Record<string, PixelArt>>> = {
  eye: {
    round: art(3, 3.5, `
      .oooo.
      oooooo
      ow##oo
      o####o
      o####o
      -o##o-
      .----.`, { small: art(3, 2.5, `
      .oooo.
      ow##oo
      oo##oo
      -o##o-
      .----.`) }),
    oval: art(2, 4, `
      .oo.
      oooo
      ow#o
      o##o
      o##o
      o##o
      -oo-
      .--.`, { small: art(2, 3, `
      .oo.
      ow#o
      o##o
      o##o
      -oo-
      .--.`) }),
    slit: art(3, 3.5, `
      .oooo.
      oo##oo
      oo##oo
      oo##oo
      oo##oo
      -oooo-
      .----.`, { small: art(3, 2.5, `
      .oooo.
      oo##oo
      oo##oo
      oo##oo
      .----.`) }),
    star: art(3, 3.5, `
      .oooo.
      oo##oo
      oo##oo
      ######
      oo##oo
      -o##o-
      .----.`, { small: art(3, 2.5, `
      .o##o.
      oo##oo
      ######
      -o##o-
      .-##-.`) }),
  },
  mouth: {
    smile: art(5, 1, `
      r........r
      rr......rr
      .rrrrrrrr.
      ..rppppr..
      ...pppp...`),
    grin: art(7, 1.5, `
      r............r
      rwswwswwswwswr
      rwswwswwswwswr
      .rrrrrrrrrrrr.
      ...rrrrrrrr...`),
    open: art(3, 2, `
      .rrrr.
      rrrrrr
      rrrrrr
      rrrrrr
      rrpprr
      rppppr
      .pppp.`),
    frown: art(5, 1, `
      ...rrrr...
      .rrrrrrrr.
      rrr....rrr
      r........r`),
  },
  tooth: {
    point: art(1, 0, `
      ##
      ww
      s#
      #.`, { outlined: true }),
    fang: art(1, 0, `
      ##
      ws
      ws
      ws
      w#
      #.`, { outlined: true }),
    square: art(1, 0, `
      ##
      ws
      ws
      ##`, { outlined: true }),
  },
  arm: {
    stubby: art(1, 2, `
      ++oo...
      +oooo..
      +ooooo.
      .-oooo+
      ..-oooo
      ...oooo
      ...-oo-`),
    long: art(1, 1, `
      +oo.......
      +ooo......
      .-oo+.....
      ..-oo+....
      ...-o+....
      ...-o+....
      ...-o+....
      ...-o+....
      ..+ooo+...
      ..ooooo...
      ..oo-oo...
      ..o-.-o...`, { grow: [4, 4] }),
    jointed: art(1, 1, `
      oo...++..
      ooo.+ooo.
      -ooooooo.
      .-ooooo-.
      ...-oo-..
      ....oo...
      ....oo...
      ....oo...
      ...+ooo..
      ...oooo+.
      ...o-.o-.`, { grow: [5, 3] }),
    clawed: art(1, 1, `
      ++oo......
      +oooo.....
      .-oooo....
      ..-ooo+...
      ...-oo+...
      ...-oo+...
      ..+oooo+..
      ..oooooo..
      ..w.ww.w..
      ..w.ww.w..
      ..s..s.s..`, { grow: [4, 2] }),
  },
  leg: {
    stubby: art(2, 1, `
      +ooo..
      +ooo..
      +ooo..
      +ooo..
      +oooo.
      ooooo+
      -ooooo`, { grow: [1, 3] }),
    long: art(1, 1, `
      +oo....
      +oo....
      +oo....
      +oo....
      .+oo...
      .+oo...
      .+oo...
      .+oo...
      .+oo...
      .+ooo+.
      .oooooo
      .------`, { grow: [4, 5] }),
    jointed: art(1, 1, `
      oo.......
      ooo......
      -ooo.++..
      .-oooooo.
      ..-ooooo.
      ....-oo-.
      ....oo...
      ...+oo...
      ...+oo...
      ...+ooo+.
      ...-----.`, { grow: [7, 2] }),
    clawed: art(2, 1, `
      +ooo.....
      +ooo.....
      +ooo.....
      .+ooo....
      .+ooo....
      .+oooo...
      +oooooo..
      ooooooo-.
      w.w.w.ww.
      s.s.s..s.`, { grow: [3, 2] }),
  },
  wing: {
    bat: art(1, 9, `
      ............+...
      ..........++o...
      ........++oo-o..
      ......++ooo-oo..
      ....++oooo-oooo.
      ..++ooooo-ooo-o.
      .+oooooo-oooo-oo
      +ooooo--ooooo-oo
      oooo--oooooo-ooo
      oo-oooo-oooo-ooo
      -ooooo-ooooo-.oo
      .-ooo.-o.ooo...o
      ..-o...-..oo....
      ...o.......o....`),
    feather: art(1, 8, `
      ........++++++..
      ......++oooooo+.
      ....++ooooo----.
      ...+ooooo-ooooo+
      ..+oooo--oooooo.
      .+ooooo-oo-----.
      +ooooo-oooooo+..
      oooooo-ooooo-...
      ooooo-oo----....
      -oooo-oooo+.....
      .-ooo-ooo-......
      ..--oo--........`),
    insect: art(1, 8, `
      ..........++++.
      .......+++oo+o+
      .....++oo-ooo+o
      ...++o-ooo-oooo
      ..+ooo-oo-oooo.
      .+oo-oo-ooo--..
      +ooo-o-o---....
      oo--o--........
      ooo............
      .-oo+oo++......
      ..-oo-ooooo+...
      ...-oo-oo-oo...
      ....--ooooo-...`),
  },
  tail: {
    spade: art(1, 1, `
      oo...........
      ooo..........
      -ooo.........
      .-ooo........
      ..-ooo.......
      ...-ooo....+.
      ....-ooo..+o.
      .....-ooo+oo.
      ......-ooooo.
      .....+oooooo.
      ....+oooooo-.
      .....---oo-..
      ........--...`),
    pointed: art(1, 1, `
      ooo..........
      oooo.........
      -oooo........
      .-oooo.......
      ..-oooo......
      ...-ooo+.....
      ....-ooo+....
      .....-ooo+...
      ......-oo+...
      .......-oo+..
      ........-o+..
      .........-o+.
      ..........-o.`),
    club: art(1, 1, `
      oo............
      ooo...........
      -ooo..........
      .-ooo.........
      ..-ooo........
      ...-ooo++++...
      ....-o++oooo..
      .....++ooooooo
      .....+oooooooo
      .....oooooooo-
      .....ooooooo--
      ......ooooo--.
      .......----...`),
    fin: art(1, 1, `
      oo............
      ooo...........
      -ooo..........
      .-ooo......++.
      ..-ooo...++oo.
      ...-ooo++oo-..
      ....-oooo-oo..
      .....-oooo....
      .....+oo-o....
      .....+o-ooo...
      .....+oo-oo...
      .....+oo-o....
      ......oo......`),
  },
  horn: {
    curved: art(2.5, 7, `
      .....++
      ....+o.
      ...+oo.
      ..+oo-.
      .+ooo-.
      .+oo-..
      +ooo-..
      +ooo-..
      +ooo-..`, { diagonal: art(2, 7, `
      ......+..
      .....+o..
      .....+oo.
      .....ooo.
      ..++oooo.
      .+oooo-..
      +oooo-...
      oooo-....
      .oo-.....`) }),
    straight: art(2, 7, `
      ..+.
      ..o.
      .+o.
      .+o-
      .+o-
      +oo-
      +oo-
      +oo-
      +oo-`, { diagonal: art(2, 6, `
      .......+
      .....++o
      ....+oo.
      ..++oo-.
      .+ooo-..
      +oooo-..
      oooo-...
      .oo-....`) }),
    spiral: art(2.5, 8, `
      ....+.
      ...+o.
      ...--.
      ..+oo.
      ..---.
      .+ooo.
      .----.
      +oooo.
      +oooo.
      +oooo.`, { diagonal: art(2, 7, `
      ........+
      ......+o.
      .....+-..
      ....+o-o.
      ..+o-oo..
      .+ooo-...
      ++-ooo...
      ooo-o....
      .ooo.....`) }),
  },
  tentacle: {
    curl: art(1.5, 1, `
      +oo.........
      +oo.........
      +oo.........
      +oo.........
      -oo+........
      .-oo+...++..
      .-ooo+.+ooo.
      ..-oooo-.oo+
      ...-ooo..-oo
      .........-oo
      ....+...+oo-
      ....oooooo-.
      .....----...`, { grow: [0, 4] }),
    sucker: art(1.5, 1, `
      +ooo...
      +ooo...
      .+ooo..
      .+ows..
      .+ooo..
      .+oows.
      ..+ooo.
      ..+ows.
      ..+ooo.
      ..+ws-.
      ..+oo-.
      ..+w-..
      ...o-..`),
    tapered: art(2, 1, `
      +oooo...
      +oooo...
      +oooo...
      .+ooo...
      .+ooo-..
      .+ooo-..
      ..+oo-..
      ..+oo-..
      ...+oo..
      ...+oo-.
      ....+oo.
      .....+oo
      ......+o`, { grow: [3, 3] }),
  },
  spike: {
    thorn: art(2, 4, `
      ....+
      ...+o
      ..+o.
      .+oo.
      .+oo.
      +oo-.
      +oo-.`, { diagonal: art(1.5, 4.5, `
      .....+
      ....oo
      ..+oo-
      .+ooo.
      +ooo-.
      .oo-..`) }),
    cone: art(3, 4, `
      ..++..
      ..+o..
      .+oo-.
      .+oo-.
      +oooo-
      +oooo-`, { diagonal: art(1.5, 5.5, `
      .....++
      ...++oo
      .++ooo-
      +ooooo.
      .oooo-.
      ..oo-..
      ...-...`) }),
    crystal: art(2.5, 6, `
      ..+..
      .++-.
      .++-.
      +++--
      +++--
      ++o--
      .+o-.
      .+o-.`, { diagonal: art(2, 6, `
      ....+++
      ..++++-
      .++++--
      .+++o--
      ++oo--.
      .oo--..
      ..o-...`) }),
  },
  fin: {
    sail: art(1, 6, `
      ...+++...
      ..+oooo..
      .+o-ooo+.
      +oo-oo-oo
      ooo-oo-oo
      oo-oo-ooo
      oo-oo-oo-
      -o-oo-o-.
      .-ooo--..`, { crest: art(5, 7, `
      ....++....
      ...+oo+...
      ..+-oo-+..
      ..o-oo-o..
      .+o-oo-o+.
      .oo-oo-oo.
      +oo-oo-oo+
      ooo-oo-ooo
      ooo-oo-ooo`) }),
    ray: art(1, 7, `
      ...+.......
      ...oo...+..
      ..+o-..+o..
      ..oo-.+o-..
      .+oo-+o-..+
      .ooo-oo-+oo
      ooo-oo-oo-.
      oo-oo-oo-..
      oooo-oo-...
      .-ooo--....`, { crest: art(6, 7, `
      .....++.....
      .....oo.....
      .+...oo...+.
      .oo.+oo+.oo.
      .-o+-oo-+o-.
      +.oo-oo-oo.+
      oo-o-oo-o-oo
      -oo-oooo-oo-
      .-oooooooo-.
      ..oooooooo..`) }),
    round: art(1, 5, `
      ...++++..
      .++ooooo.
      +ooo--ooo
      ooo-oo-oo
      ooo-oo-oo
      ooo--ooo-
      .-ooooo-.
      ...----..`, { crest: art(5, 6, `
      ...++++...
      ..+oooo+..
      .+oo--oo+.
      +oo-oo-oo+
      oo-oooo-oo
      oo-oooo-oo
      -oo-oo-oo-
      .-oooooo-.`) }),
  },
};
/** Drawn for kinds that have no art of their own yet. */
export const PIXEL_FALLBACK = art(2, 2, `
  .++.
  +ooo
  ooo-
  .--.`);

/** Eight-pixel tiles stamped on the body. Only + (light) and - (shade) are drawn. */
export const PIXEL_TEXTURES: Partial<Record<Material, string[]>> = {
  fur: art(0, 0, `
    ........
    .-......
    .--.....
    ........
    ........
    .....-..
    .....--.
    ........`).rows,
  scale: art(0, 0, `
    -.....-.
    .-...-..
    ..---...
    ........
    ..-...-.
    .-.....-
    -.......
    ........`).rows,
  gel: art(0, 0, `
    ........
    ..++....
    ..+.....
    ........
    ........
    ......+.
    ........
    ........`).rows,
  feather: art(0, 0, `
    ........
    .-...-..
    ..---...
    ........
    ........
    -....-..
    .-....--
    ........`).rows,
  stone: art(0, 0, `
    ........
    .---....
    ...-....
    ...--...
    ........
    ......-.
    -....--.
    ........`).rows,
  metal: art(0, 0, `
    .......+
    ......+.
    .....+..
    ........
    ........
    ........
    ........
    ........`).rows,
};
