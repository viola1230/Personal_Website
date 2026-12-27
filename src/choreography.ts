import tokens from "./tokens.json";
// Times are in desktop milliseconds. Mobile uses the same beats on a shorter clock.
export const timeline = 6000;
export const timing = {
  desktopDuration: 6000,
  mobileDuration: 2800,
  mobileWidth: tokens.grid.breakpoint,
  threshold: 0.3,
};
type Target =
  "paper" | "copy" | "first" | "create" | "ai" | "slot" | "second" | "film2" | "third" | "word" | "help";
export type Anchor = [target: Target, x: number, y: number, dx?: number, dy?: number];
// Coordinates are fractions of the target rect, then optional pixel offsets.
// Handles describe the departing and arriving tangents in CSS pixels.
export type Waypoint = [ms: number, anchor: Anchor, handles?: [number, number, number, number]];
type Agent = {
  name: string;
  color: string;
  mobile: boolean;
  path: Waypoint[];
  exit: Waypoint;
  mobileRest?: Anchor;
};
const grab: Anchor = ["paper", 0, 0.58, -100];
const initialSize = 0.68;
const drop: Anchor = ["slot", initialSize / 2, initialSize / 2];
const resize: Anchor = ["slot", initialSize, initialSize];
const resized: Anchor = ["slot", 1, 1];

export const research = {
  target: "first",
  drag: [330, 1170],
  clear: 1420,
} as const;
export const strategy = {
  changes: [
    { target: "create", start: 1090, end: 1420 },
    { target: "ai", start: 1580, end: 1950 },
  ],
} as const;
export const direction = {
  target: "slot",
  from: grab,
  to: drop,
  move: [1500, 2220],
  handles: [145, -125, -115, 24],
  size: initialSize,
  scale: [2500, 2920],
  clear: 3280,
} as const;
export const creation = {
  line: "second",
  reveal: [2530, 3420],
  window: "film2",
  fade: [2900, 3660],
  play: 3410,
} as const;
export const editing = {
  line: "third",
  reveal: [3500, 4020],
  target: "word",
  highlight: "help",
  select: [3990, 4290],
  erase: 4360,
  type: [4420, 4930],
  clear: 5320,
} as const;

export const agents = {
  researcher: {
    name: "researcher",
    color: tokens.palette.researcher,
    mobile: true,
    path: [
      [0, ["paper", 0, 0.32, -112]],
      [research.drag[0], ["first", 0, 0.55], [110, 45, -44, -35]],
      [research.drag[1], ["first", 1, 0.55]],
      [1310, ["first", 1, 0.56, -5, 4]],
      [1920, ["copy", 0.13, 0, 0, -76], [-60, -116, 97, 38]],
      [3170, ["copy", 0.13, 0, 10, -80]],
      [5000, ["copy", 0.13, 0, 3, -78]],
    ],
    exit: [5830, ["paper", 0, 0.1, -110], [28, -60, 25, 65]],
  },
  strategist: {
    name: "strategist",
    color: tokens.palette.strategist,
    mobile: false,
    path: [
      [600, ["paper", 0.86, 0, 0, -55]],
      [1090, ["create", 1, 0.9], [-90, 135, 54, -46]],
      [1420, ["create", 0, 0.86]],
      [1580, ["ai", 0, 0.63], [45, 52, -45, 48]],
      [1900, ["ai", 1, 0.65]],
      [1990, ["ai", 1, 0.7, -3, 2]],
      [2480, ["copy", 0.76, 0, 0, -77], [110, 5, -32, 0]],
      [4420, ["copy", 0.76, 0, 9, -72]],
      [5000, ["copy", 0.76, 0, 7, -78]],
    ],
    exit: [5950, ["paper", 0.93, 0, 0, -52], [94, -34, -52, 40]],
  },
  director: {
    name: "director",
    color: tokens.palette.director,
    mobile: true,
    mobileRest: ["copy", 0.06, 1, 0, 16],
    path: [
      [direction.move[0], grab],
      [direction.move[1], drop, [...direction.handles]],
      [direction.scale[0], resize, [29, -5, -16, 6]],
      [direction.scale[1], resized],
      [3050, resized],
      [3670, ["first", 0, 0.6, -119, 0], [-96, 66, 50, 37]],
      [4920, ["first", 0, 0.6, -112, -5]],
    ],
    exit: [5790, ["paper", 0, 0.52, -114], [-38, -20, 22, -75]],
  },
  creator: {
    name: "creator",
    color: tokens.palette.creator,
    mobile: false,
    path: [
      [2400, ["paper", 1, 0.64, 30]],
      [2920, ["film2", 0.12, 0.5], [-100, -80, 97, -14]],
      [3290, ["film2", 0.92, 0.75], [47, 39, -31, -4]],
      [3450, ["film2", 0.85, 0.8]],
      [3920, ["second", 1, 0.29, 10], [65, -23, -38, 51]],
      [5000, ["second", 1, 0.28, 14]],
    ],
    exit: [5860, ["paper", 1, 0.7, 40], [42, 59, -46, -86]],
  },
  editor: {
    name: "editor",
    color: tokens.palette.editor,
    mobile: true,
    path: [
      [3500, ["paper", 0.43, 1, 0, 60]],
      [editing.select[0], ["word", 0, 0.74], [25, -141, -72, 37]],
      [editing.select[1], ["word", 1, 0.74]],
      [4420, ["word", 0.92, 0.9]],
      [4990, ["third", 0.76, 1, 0, 16], [-20, 40, 24, 14]],
    ],
    exit: [6000, ["paper", 0.68, 1, 0, 20], [60, 40, -54, -40]],
  },
} satisfies Record<string, Agent>;
