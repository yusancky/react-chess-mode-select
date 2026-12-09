import { motion } from "motion/react";

const SQUARE = 30;
const COLS = 8;
const ROWS = 4;
const BOARD_X = 2;
const BOARD_Y = 6;

export function Board() {
  const squares: { x: number; y: number }[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if ((r + c) % 2 === 0)
        squares.push({ x: BOARD_X + c * SQUARE, y: BOARD_Y + r * SQUARE });
    }
  }
  return (
    <g>
      <rect
        x={BOARD_X}
        y={BOARD_Y}
        width={COLS * SQUARE}
        height={ROWS * SQUARE}
        rx={10}
        fill="rgba(255,255,255,0.35)"
        stroke="rgba(120,72,16,0.14)"
      />
      {squares.map((s, i) => (
        <rect
          key={i}
          x={s.x}
          y={s.y}
          width={SQUARE}
          height={SQUARE}
          fill="rgba(120,72,16,0.09)"
        />
      ))}
    </g>
  );
}

export function WhitePiece({
  cx,
  cy,
  r = 12,
}: {
  cx: number;
  cy: number;
  r?: number;
}) {
  return (
    <g>
      <circle cx={cx} cy={cy + 1.5} r={r} fill="rgba(120,72,16,0.28)" />
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="#ffffff"
        stroke="rgba(120,72,16,0.35)"
        strokeWidth={1}
      />
      <circle
        cx={cx}
        cy={cy}
        r={r - 4}
        fill="none"
        stroke="rgba(120,72,16,0.35)"
        strokeWidth={1.2}
      />
    </g>
  );
}

export function BlackPiece({
  cx,
  cy,
  r = 12,
}: {
  cx: number;
  cy: number;
  r?: number;
}) {
  return (
    <g>
      <circle cx={cx} cy={cy + 1.5} r={r} fill="rgba(120,72,16,0.32)" />
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="#3a2714"
        stroke="rgba(255,255,255,0.45)"
        strokeWidth={1.4}
      />
      <circle
        cx={cx}
        cy={cy}
        r={r - 4}
        fill="none"
        stroke="rgba(255,255,255,0.25)"
        strokeWidth={1.2}
      />
    </g>
  );
}

export function Chip({
  cx,
  cy,
  active,
}: {
  cx: number;
  cy: number;
  active: boolean;
}) {
  const half = 13;
  const pins = [-7, 0, 7];
  return (
    <g>
      {pins.map((p) => (
        <g key={p} stroke="#ED6C00" strokeWidth={1.6} strokeLinecap="round">
          <line x1={cx - half - 5} y1={cy + p} x2={cx - half} y2={cy + p} />
          <line x1={cx + half} y1={cy + p} x2={cx + half + 5} y2={cy + p} />
          <line x1={cx + p} y1={cy - half - 5} x2={cx + p} y2={cy - half} />
          <line x1={cx + p} y1={cy + half} x2={cx + p} y2={cy + half + 5} />
        </g>
      ))}
      <rect
        x={cx - half}
        y={cy - half}
        width={half * 2}
        height={half * 2}
        rx={6}
        fill="rgba(237,108,0,0.16)"
        stroke="#ED6C00"
        strokeWidth={1.4}
      />
      <motion.rect
        x={cx - 4.5}
        y={cy - 4.5}
        width={9}
        height={9}
        rx={2.5}
        fill="#ED6C00"
        animate={active ? { opacity: [0.45, 1, 0.45] } : { opacity: 0.8 }}
        transition={
          active
            ? { duration: 1.8, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.3 }
        }
      />
    </g>
  );
}
