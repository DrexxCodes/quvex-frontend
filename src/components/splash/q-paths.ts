/**
 * The Quvex Q as vector paths (viewBox 0 0 722 690), traced from public/brand/quvex-mark.png so it stays razor sharp while it zooms 60x.
 * RING is the navy C-shaped letter (the gap where the leaf passes is part of the path). LEAF is the emerald swoosh.
 */
export const Q_VIEWBOX = '0 0 722 690';
export const RING = 'M293.5 607.3C204.8 602.6 129.8 566.8 74.1 502.5C23.6 444.3 1.7 384.4 1.6 304.5C1.4 203.2 42.7 119.1 121.0 61.3C176.2 20.5 237.6 1.6 315.5 1.5C411.4 1.4 483.9 29.7 545.6 91.4C604.0 149.8 631.6 222.3 629.7 311.8C628.3 377.7 611.7 429.2 576.3 477.8L568.8 488.0L559.1 475.1C531.7 439.0 508.6 416.0 481.8 397.8C476.9 394.6 473.0 391.8 473.0 391.6C473.0 391.4 474.5 388.0 476.4 383.9C499.9 332.7 498.1 261.9 472.1 210.1C422.3 111.2 284.5 85.9 198.3 160.0C117.7 229.1 118.2 379.8 199.3 450.1C231.1 477.7 265.1 490.1 310.4 490.6C336.7 491.0 333.4 489.5 349.4 508.0C362.1 522.7 412.9 591.5 413.0 594.1C413.0 594.5 409.5 595.7 405.2 596.9C373.9 605.3 331.1 609.3 293.5 607.3Z';
export const LEAF = 'M613.5 687.4C534.1 678.8 496.3 652.8 431.6 562.0C391.3 505.4 377.9 488.7 353.1 464.0C318.7 429.8 292.7 414.2 258.6 407.4C248.0 405.3 248.4 404.9 265.5 400.1C347.5 377.1 421.4 389.5 479.5 435.9C501.7 453.6 523.0 478.4 553.2 521.7C621.0 619.1 650.3 646.6 705.2 664.4C712.5 666.8 718.6 669.2 718.7 669.7C719.6 672.4 685.9 682.5 666.0 685.5C655.8 687.0 621.7 688.3 613.5 687.4Z';

/** Centre of the Q's opening in viewBox units: the zoom flies into this point, and the final resting Q is nudged so it sits on the screen centre. */
export const OPENING = { x: 315, y: 303, rx: 174, ry: 184 } as const;

const { x, y, rx, ry } = OPENING;
const ellipse = `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
/** A wall of 24000 units with the opening cut out (even-odd). Same colour as the splash background, so swapping it in is invisible. */
export const WALL_WITH_HOLE = `M${x - 12000} ${y - 12000}h24000v24000h-24000Z${ellipse}`;
/** Just the opening, as a veil that fades away so the home page eases in through the window instead of popping. */
export const OPENING_VEIL = ellipse;
