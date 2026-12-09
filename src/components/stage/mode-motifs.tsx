import { motion } from "motion/react";

import {
  BlackPiece,
  Chip,
  WhitePiece,
} from "@/components/stage/board-primitives";

export function PvpMotif() {
  return (
    <g>
      <line
        x1={84}
        y1={66}
        x2={160}
        y2={66}
        stroke="rgba(237,108,0,0.8)"
        strokeWidth={1.4}
        strokeDasharray="3 4"
        strokeLinecap="round"
      />
      <path
        d="M88 61 L81 66 L88 71"
        fill="none"
        stroke="#ED6C00"
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M156 61 L163 66 L156 71"
        fill="none"
        stroke="#ED6C00"
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <WhitePiece cx={62} cy={66} />
      <BlackPiece cx={182} cy={66} />
    </g>
  );
}

export function PveMotif({ active }: { active: boolean }) {
  return (
    <g>
      <line
        x1={84}
        y1={66}
        x2={152}
        y2={66}
        stroke="rgba(237,108,0,0.8)"
        strokeWidth={1.4}
        strokeDasharray="3 4"
        strokeLinecap="round"
      />
      <path
        d="M88 61 L81 66 L88 71"
        fill="none"
        stroke="#ED6C00"
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M148 61 L155 66 L148 71"
        fill="none"
        stroke="#ED6C00"
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <WhitePiece cx={62} cy={66} />
      <Chip cx={184} cy={66} active={active} />
    </g>
  );
}

export function ReplayMotif({ active }: { active: boolean }) {
  return (
    <g>
      <polyline
        points="50,96 100,42 150,88 194,40"
        fill="none"
        stroke="rgba(237,108,0,0.7)"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="4 4"
      />
      <path
        d="M186 38 L196 38 L195 48"
        fill="none"
        stroke="#ED6C00"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <BlackPiece cx={50} cy={96} r={9} />
      <WhitePiece cx={100} cy={42} r={9} />
      <BlackPiece cx={150} cy={88} r={9} />
      <motion.circle
        cx={194}
        cy={40}
        r={9}
        fill="#ED6C00"
        animate={active ? { scale: [1, 1.18, 1] } : { scale: 1 }}
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
        transition={
          active
            ? { duration: 1.8, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.3 }
        }
      />
      <motion.circle
        cx={194}
        cy={40}
        r={14}
        fill="none"
        stroke="rgba(237,108,0,0.5)"
        strokeWidth={1.2}
        animate={
          active
            ? { scale: [0.9, 1.35], opacity: [0.7, 0] }
            : { scale: 1, opacity: 0.4 }
        }
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
        transition={
          active
            ? { duration: 1.8, repeat: Infinity, ease: "easeOut" }
            : { duration: 0.3 }
        }
      />
    </g>
  );
}
