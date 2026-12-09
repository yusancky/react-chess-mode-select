import type { RefObject } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  EffortPicker,
  type ModelOption,
} from "@/components/ai/model-picker-effort";
import { BoardMotif } from "@/components/stage/BoardMotif";
import {
  ENGINE_MODELS,
  type EngineSettings,
  type ModeId,
} from "@/lib/game-options";
import { cn } from "@/lib/utils";

export const cardSpring = {
  type: "spring",
  stiffness: 240,
  damping: 28,
  mass: 0.9,
} as const;

export type CardGeometry = {
  left: number;
  top: number;
  width: number;
  height: number;
};

type ModeCardProps = {
  mode: ModeId;
  index: number;
  title: string;
  icon: LucideIcon;
  geometry: CardGeometry;
  selected: boolean;
  anySelected: boolean;
  exiting: boolean;
  exit: { delay: number; x: number; y: number };
  onSelect: () => void;
};

export function ModeCard({
  mode,
  index,
  title,
  icon: Icon,
  geometry,
  selected,
  anySelected,
  exiting,
  exit,
  onSelect,
}: ModeCardProps) {
  const dimmed = anySelected && !selected;

  return (
    <motion.div
      className="absolute"
      initial={false}
      animate={geometry}
      transition={cardSpring}
    >
      <motion.div
        className="h-full w-full"
        initial={{ opacity: 0, scale: 1, x: 0, y: 0, filter: "none" }}
        animate={
          exiting
            ? {
              opacity: 0,
              scale: 0.88,
              x: exit.x,
              y: exit.y,
              filter: "blur(18px)",
            }
            : {
              opacity: 1,
              scale: 1,
              x: 0,
              y: 0,
              filter: "none",
            }
        }
        transition={
          exiting
            ? { duration: 0.75, delay: exit.delay, ease: [0.32, 0, 0.2, 1] }
            : {
              opacity: { duration: 0.18 },
              scale: { duration: 0.18 },
              x: { duration: 0.18 },
              y: { type: "spring", stiffness: 400, damping: 30 },
              filter: { duration: 0.18 },
            }
        }
        whileHover={exiting ? undefined : { y: -6 }}
      >
        <motion.div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 rounded-[28px]",
            selected ? "card-glow" : dimmed ? "card-dim" : "card-rest",
          )}
          initial={false}
          animate={{ opacity: exiting ? 0 : dimmed ? 0.62 : 1 }}
          transition={{
            duration: exiting ? 0.75 : 0.18,
            delay: exiting ? exit.delay : 0,
          }}
        />
        <Button
          type="button"
          variant="outline"
          aria-pressed={selected}
          onClick={onSelect}
          className={cn(
            "group relative h-full w-full flex-col items-stretch justify-between gap-5 rounded-[28px] border-0 bg-transparent p-6 text-left shadow-none whitespace-normal",
            "transition-colors duration-300",
            "focus-visible:ring-2 focus-visible:ring-[#ED6C00]/50",
          )}
        >
          <div className="flex w-full items-center justify-between">
            <span className="flex items-center gap-2">
              <Badge
                variant="outline"
                className={cn(
                  "h-5 rounded-md px-1.5 font-sans text-[10.5px] tracking-wider transition-colors duration-300",
                  selected
                    ? "border-[#ED6C00]/40 bg-[#ED6C00]/14 text-[#C25600]"
                    : "border-[#8a6d4a]/20 bg-white/50 text-[#9a7b55]",
                )}
              >
                {`0${index + 1}`}
              </Badge>
              <Icon
                className={cn(
                  "size-4 transition-colors duration-300",
                  selected
                    ? "text-[#ED6C00]"
                    : "text-[#9a7b55] group-hover:text-[#6b543a]",
                )}
              />
            </span>
            <span className="grid size-6 place-items-center rounded-full border border-[#8a6d4a]/25">
              {selected && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="size-2.5 rounded-full bg-[#ED6C00] shadow-[0_0_12px_2px_rgba(237,108,0,0.55)]"
                  transition={{ type: "spring", stiffness: 520, damping: 34 }}
                />
              )}
            </span>
          </div>

          <div className="flex w-full flex-1 flex-col justify-center gap-4">
            <span
              className={cn(
                "grid size-14 place-items-center rounded-2xl border transition-colors duration-300",
                selected
                  ? "border-[#ED6C00]/45 bg-gradient-to-br from-[#ED6C00]/25 via-[#ED6C00]/12 to-[#ED6C00]/5"
                  : "border-[#8a6d4a]/15 bg-gradient-to-br from-white/80 to-white/40 group-hover:border-[#8a6d4a]/30",
              )}
            >
              <Icon
                className={cn(
                  "size-6 transition-colors duration-300",
                  selected ? "text-[#ED6C00]" : "text-[#6b543a]",
                )}
              />
            </span>
            <span className="text-[26px] leading-tight font-semibold tracking-tight text-[#2b1d0e]">
              {title}
            </span>
          </div>

          <BoardMotif mode={mode} active={selected} />
        </Button>
      </motion.div>
    </motion.div>
  );
}

type ConfirmRowProps = {
  mode: ModeId;
  engine: EngineSettings;
  onEngineChange: (patch: Partial<EngineSettings>) => void;
  onConfirm: () => void;
  exiting: boolean;
  error: string | null;
  left: number;
  top: number;
  width: number;
  confirmWidth: number;
  buttonRef: RefObject<HTMLButtonElement | null>;
  isModelDisabled?: (model: ModelOption) => boolean;
};

export function ConfirmRow({
  mode,
  engine,
  onEngineChange,
  onConfirm,
  exiting,
  error,
  left,
  top,
  width,
  confirmWidth,
  buttonRef,
  isModelDisabled,
}: ConfirmRowProps) {
  const withPicker = mode === "pve";

  return (
    <motion.div
      className="absolute"
      style={{ left, top, width }}
      initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
      animate={
        exiting
          ? { opacity: 0, scale: 0.9, filter: "blur(12px)" }
          : { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }
      }
      exit={{ opacity: 0, y: 14, filter: "blur(8px)" }}
      transition={
        exiting
          ? { duration: 0.45, ease: [0.4, 0, 0.2, 1] }
          : { type: "spring", stiffness: 320, damping: 30 }
      }
    >
      <div className="flex w-full items-center gap-1.5">
        <AnimatePresence initial={false} mode="popLayout">
          {withPicker && (
            <motion.div
              key="picker"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
              className="min-w-0 flex-1"
            >
              <EffortPicker
                className="w-full"
                models={ENGINE_MODELS.map((m) => ({
                  ...m,
                  disabled: isModelDisabled?.(m),
                }))}
                model={engine.model}
                onModelChange={(id) =>
                  onEngineChange({ model: id as EngineSettings["model"] })
                }
                effort={engine.effort}
                onEffortChange={(effort) => onEngineChange({ effort })}
                fast={engine.fast}
                onFastChange={(fast) => onEngineChange({ fast })}
                disabled={exiting}
              />
            </motion.div>
          )}
        </AnimatePresence>
        <motion.div
          className="ml-auto shrink-0"
          initial={false}
          animate={{ width: withPicker ? confirmWidth : width }}
          whileHover={exiting ? undefined : { scale: 1.02 }}
          whileTap={exiting ? undefined : { scale: 0.97 }}
          transition={{ type: "spring", stiffness: 500, damping: 32 }}
        >
          <Button
            ref={buttonRef}
            type="button"
            onClick={onConfirm}
            disabled={exiting}
            className={cn(
              "group h-10 w-full rounded-full border-0 bg-[#ED6C00] px-2.5 text-[13.5px] font-semibold text-white",
              "shadow-[0_14px_34px_-12px_rgba(237,108,0,0.65)] transition-colors hover:bg-[#d96200]",
              "focus-visible:ring-2 focus-visible:ring-[#ED6C00]/50",
            )}
          >
            <span>确认</span>
            <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Button>
        </motion.div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-2 text-center text-[12px] leading-snug text-rose-600"
        >
          写入数据库失败：{error}
        </p>
      )}
    </motion.div>
  );
}
