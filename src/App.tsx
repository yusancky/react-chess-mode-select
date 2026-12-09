import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bot, History, Users, type LucideIcon } from "lucide-react";

import {
  ConfirmRow,
  ModeCard,
  type CardGeometry,
} from "@/components/stage/ModeCard";
import {
  buildGameOptions,
  writeGameOptions,
  type EngineSettings,
  type ModeId,
} from "@/lib/game-options";
import { cn } from "@/lib/utils";

const STAGE_W = 1200;
const WAVE_SPEED = 1100;

const IDLE = { cardW: 280, cardH: 560, gap: 40, top: 120 } as const;
const PICKED = { cardW: 320, cardH: 450, gap: 30, top: 80 } as const;

const CONFIRM_ROW_WIDTH = 300;
const ROW_LEFT = (STAGE_W - CONFIRM_ROW_WIDTH) / 2;
const ROW_TOP = PICKED.top + PICKED.cardH + 36;
const ROW_HEIGHT = 40;
const CONFIRM_W = 76;

type ModeItem = {
  id: ModeId;
  title: string;
  icon: LucideIcon;
};

const MODES: readonly ModeItem[] = [
  {
    id: "pvp",
    title: "双人对弈",
    icon: Users,
  },
  {
    id: "pve",
    title: "人机对弈",
    icon: Bot,
  },
  {
    id: "replay",
    title: "棋谱复盘",
    icon: History,
  },
];

export default function App() {
  const [selected, setSelected] = useState<ModeId | null>(null);
  const [stage, setStage] = useState<"live" | "exiting" | "gone">("live");
  const [engine, setEngine] = useState<EngineSettings>({
    model: "pikafish",
    effort: "Medium",
    fast: true,
  });
  const [error, setError] = useState<string | null>(null);
  const [origin, setOrigin] = useState({
    x: STAGE_W / 2,
    y: ROW_TOP + ROW_HEIGHT / 2,
  });

  const stageRef = useRef<HTMLDivElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  const exiting = stage === "exiting";

  const geometryFor = useCallback(
    (index: number): CardGeometry => {
      const g = selected ? PICKED : IDLE;
      const groupWidth = 3 * g.cardW + 2 * g.gap;
      const groupLeft = (STAGE_W - groupWidth) / 2;
      return {
        left: groupLeft + index * (g.cardW + g.gap),
        top: g.top,
        width: g.cardW,
        height: g.cardH,
      };
    },
    [selected],
  );

  const exitFor = useCallback(
    (index: number) => {
      const g = geometryFor(index);
      const cx = g.left + g.width / 2;
      const cy = g.top + g.height / 2;
      const vx = cx - origin.x;
      const vy = cy - origin.y;
      const dist = Math.hypot(vx, vy) || 1;
      return {
        delay: dist / WAVE_SPEED,
        x: (vx / dist) * 46,
        y: (vy / dist) * 46,
      };
    },
    [geometryFor, origin.x, origin.y],
  );

  const handleConfirm = useCallback(() => {
    if (!selected || exiting) return;

    const button = confirmRef.current?.getBoundingClientRect();
    const host = stageRef.current?.getBoundingClientRect();
    if (button && host) {
      setOrigin({
        x: button.left - host.left + button.width / 2,
        y: button.top - host.top + button.height / 2,
      });
    }

    const result = writeGameOptions(buildGameOptions(selected, engine));
    if (!result.ok) {
      setError(result.error);
      return;
    }

    setError(null);
    setStage("exiting");
  }, [selected, exiting, engine]);

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (stage !== "live") return;
      if (event.key === "Escape") {
        if (document.querySelector('[role="dialog"]')) return;
        setSelected(null);
        return;
      }
      if (
        event.key === "Enter" &&
        selected &&
        !(document.activeElement instanceof HTMLButtonElement)
      ) {
        event.preventDefault();
        handleConfirm();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stage, selected, handleConfirm]);

  const toggle = (mode: ModeId) => {
    if (exiting) return;
    setError(null);
    setSelected((prev) => (prev === mode ? null : mode));
  };

  return (
    <div
      ref={stageRef}
      data-popover-bounds
      className={cn("stage", exiting && "pointer-events-none")}
    >
      {stage !== "gone" && (
        <motion.div
          className="absolute inset-0"
          onClick={(event) => {
            if (event.target !== event.currentTarget || !selected) return;
            setSelected(null);
            setError(null);
          }}
          initial={false}
          animate={
            exiting
              ? { opacity: 0, scale: 1.04, filter: "blur(10px)" }
              : { opacity: 1, scale: 1, filter: "none" }
          }
          transition={{ duration: exiting ? 1.5 : 0.2, ease: [0.4, 0, 0.2, 1] }}
        >
          {MODES.map((mode, index) => (
            <ModeCard
              key={mode.id}
              mode={mode.id}
              index={index}
              title={mode.title}
              icon={mode.icon}
              geometry={geometryFor(index)}
              selected={selected === mode.id}
              anySelected={selected !== null}
              exiting={exiting}
              exit={exitFor(index)}
              onSelect={() => toggle(mode.id)}
            />
          ))}

          <AnimatePresence>
            {selected && (
              <ConfirmRow
                key="confirm-row"
                mode={selected}
                engine={engine}
                onEngineChange={(patch) =>
                  setEngine((prev) => ({ ...prev, ...patch }))
                }
                onConfirm={handleConfirm}
                exiting={exiting}
                error={error}
                left={ROW_LEFT}
                top={ROW_TOP}
                width={CONFIRM_ROW_WIDTH}
                confirmWidth={CONFIRM_W}
                buttonRef={confirmRef}
              />
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
