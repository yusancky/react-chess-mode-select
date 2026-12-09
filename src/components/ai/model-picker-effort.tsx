import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useTime,
  useTransform,
} from "motion/react";
import { Check, ChevronDown, ChevronRight, RotateCcw, Zap } from "lucide-react";

import { cn } from "@/lib/utils";

export type ModelOption = {
  id: string;
  name: string;
  note: string;
  disabled?: boolean;
};

export const effortLevels = [
  "Minimal",
  "Low",
  "Medium",
  "High",
  "Max",
  "Ultra",
] as const;
export type EffortLevel = (typeof effortLevels)[number];

type View = "closed" | "effort" | "models";

type EffortPickerProps = {
  models: ModelOption[];
  model: string;
  onModelChange: (id: string) => void;
  effort: EffortLevel;
  onEffortChange: (effort: EffortLevel) => void;
  fast: boolean;
  onFastChange: (fast: boolean) => void;
  defaultEffort?: EffortLevel;
  className?: string;
  disabled?: boolean;
};

const spring = { type: "spring", stiffness: 480, damping: 38 } as const;
const morph = { type: "spring", stiffness: 420, damping: 36 } as const;
const KNOB = 30;
const PAD = 5;

/** fast 模式下在填充条里漂移的气泡：[高度 %, 尺寸 px, 单次穿越秒数, 起始偏移 0-1] */
const bubbles: [number, number, number, number][] = [
  [28, 3, 2.6, 0.05],
  [64, 2, 3.4, 0.4],
  [44, 3, 2.9, 0.75],
  [74, 2, 2.4, 0.2],
  [34, 2, 3.8, 0.6],
  [56, 3, 3.1, 0.9],
  [22, 2, 2.7, 0.3],
  [70, 3, 3.6, 0.1],
  [48, 2, 2.3, 0.5],
  [38, 3, 3.3, 0.85],
  [60, 2, 2.8, 0.65],
  [30, 2, 3.5, 0.15],
];

function levelIndex(level: EffortLevel) {
  return effortLevels.indexOf(level);
}

function labelTone(index: number) {
  if (index >= 5) return "text-[#B34A00]";
  if (index >= 3) return "text-[#ED6C00]";
  return "text-[#2b1d0e]";
}

/** 共享时钟上的单个气泡：填充条尺寸变化时不会重启循环。 */
function Bubble({
  y,
  size,
  duration,
  offset,
  span,
  still,
}: {
  y: number;
  size: number;
  duration: number;
  offset: number;
  span: number;
  still: boolean;
}) {
  const time = useTime();
  const spanRef = useRef(span);
  spanRef.current = span;
  const progress = useTransform(time, (t) =>
    still ? offset : (t / 1000 / duration + offset) % 1,
  );
  const x = useTransform(progress, (p) => -8 + p * (spanRef.current + 16));
  const opacity = useTransform(progress, (p) =>
    still
      ? 0.6
      : p < 0.15
        ? (p / 0.15) * 0.95
        : p > 0.8
          ? ((1 - p) / 0.2) * 0.95
          : 0.95,
  );
  return (
    <motion.span
      className="absolute left-0 rounded-full bg-white"
      style={{ top: y + "%", width: size, height: size, x, opacity }}
    />
  );
}

function EffortSlider({
  effort,
  onEffortChange,
  fast,
}: {
  effort: EffortLevel;
  onEffortChange: (e: EffortLevel) => void;
  fast: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const reduce = useReducedMotion();
  const index = levelIndex(effort);
  const steps = effortLevels.length - 1;

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const travel = Math.max(width - KNOB - PAD * 2, 0);
  const knobX = PAD + (travel * index) / steps;
  const fillWidth = knobX + KNOB + PAD;
  const stopX = (i: number) => PAD + KNOB / 2 + (travel * i) / steps;

  function pick(clientX: number) {
    const el = track.current;
    if (!el || travel === 0) return;
    const x = clientX - el.getBoundingClientRect().left - PAD - KNOB / 2;
    const next = Math.round(Math.min(Math.max(x / travel, 0), 1) * steps);
    if (effortLevels[next] !== effort) onEffortChange(effortLevels[next]);
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    pick(event.clientX);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const moves: Record<string, number> = {
      ArrowRight: 1,
      ArrowUp: 1,
      ArrowLeft: -1,
      ArrowDown: -1,
    };
    let next = index;
    if (event.key in moves) next = index + moves[event.key];
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = steps;
    else return;
    event.preventDefault();
    onEffortChange(effortLevels[Math.min(Math.max(next, 0), steps)]);
  }

  const ultra = index === steps;
  // 强度越高：气泡越多，速度略快。
  const bubbleCount = 4 + index * 2;
  const speed = 1 - index * 0.08;

  return (
    <div
      ref={track}
      role="slider"
      tabIndex={0}
      aria-label="思考强度"
      aria-valuemin={0}
      aria-valuemax={steps}
      aria-valuenow={index}
      aria-valuetext={effort}
      onPointerDown={onPointerDown}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId))
          pick(event.clientX);
      }}
      onKeyDown={onKeyDown}
      className="relative h-10 w-full cursor-pointer touch-none rounded-full bg-[#f3e3c6] outline-none select-none focus-visible:ring-2 focus-visible:ring-[#ED6C00]/40"
    >
      {/* 填充条：从左边缘延伸到滑块 */}
      <motion.div
        aria-hidden
        className="absolute inset-y-0 left-0 overflow-hidden rounded-full"
        initial={false}
        animate={{ width: fillWidth }}
        transition={spring}
        style={{
          background: ultra
            ? "linear-gradient(90deg,#d96200 0%,#ed6c00 55%,#ffb347 100%)"
            : "linear-gradient(90deg,#d96200,#ed6c00)",
        }}
      >
        {fast && width > 0 && (
          <div className="absolute inset-0">
            {bubbles
              .slice(0, bubbleCount)
              .map(([y, size, seconds, offset], i) => (
                <Bubble
                  key={i}
                  y={y}
                  size={size}
                  duration={seconds * speed}
                  offset={offset}
                  span={fillWidth}
                  still={!!reduce}
                />
              ))}
          </div>
        )}
      </motion.div>

      {/* 刻度点：非 fast 模式下在填充条内也可见 */}
      {effortLevels.map((level, i) => {
        const inFill = i <= index;
        if (inFill && fast) return null;
        return (
          <span
            key={level}
            aria-hidden
            className={cn(
              "pointer-events-none absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors",
              inFill ? "bg-white/70" : "bg-[#8a6d4a]/35",
            )}
            style={{ left: stopX(i) }}
          />
        );
      })}

      {/* 滑块 */}
      <motion.span
        aria-hidden
        className="absolute top-1/2 rounded-full bg-white shadow-[0_2px_8px_rgba(120,72,16,0.3),0_0_0_1px_rgba(120,72,16,0.08)]"
        style={{ width: KNOB, height: KNOB, marginTop: -KNOB / 2 }}
        initial={false}
        animate={{ x: knobX }}
        transition={spring}
      />
    </div>
  );
}

export function EffortPicker({
  models,
  model,
  onModelChange,
  effort,
  onEffortChange,
  fast,
  onFastChange,
  defaultEffort = "Medium",
  className,
  disabled = false,
}: EffortPickerProps) {
  const [view, setView] = useState<View>("closed");
  const root = useRef<HTMLDivElement>(null);
  const current = models.find((m) => m.id === model) ?? models[0];
  const index = levelIndex(effort);
  // 窄屏时把弹层限制在最近的 [data-popover-bounds]（或视口）内。
  const [fit, setFit] = useState({ max: Infinity, shift: 0 });
  const want = view === "effort" ? 280 : 250;

  useLayoutEffect(() => {
    if (view === "closed") return;
    function measure() {
      const el = root.current;
      if (!el) return;
      const host = el.closest("[data-popover-bounds]");
      const b = host
        ? host.getBoundingClientRect()
        : { left: 8, width: window.innerWidth - 16 };
      const r = el.getBoundingClientRect();
      const width = Math.min(want, b.width);
      const overflowRight = r.left + width - (b.left + b.width);
      setFit({ max: b.width, shift: Math.max(0, overflowRight) });
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [view, want]);

  useEffect(() => {
    if (view === "closed") return;
    function onDown(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setView("closed");
    }
    function onKey(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") setView("closed");
    }
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [view]);

  return (
    <div ref={root} className={cn("relative", className)}>
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={view !== "closed"}
        onClick={() => setView((v) => (v === "closed" ? "effort" : "closed"))}
        className="flex h-10 w-full min-w-0 items-center justify-center gap-1 rounded-full border border-[#8a6d4a]/20 bg-white/80 px-2.5 text-[12.5px] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ED6C00]/40 disabled:pointer-events-none disabled:opacity-60"
      >
        {view === "effort" ? (
          <span className="truncate text-[#8a6d4a]">选择思考强度</span>
        ) : (
          <>
            {fast && (
              <Zap
                className={cn(
                  "size-3.5 shrink-0 fill-current",
                  labelTone(index),
                )}
              />
            )}
            <span className="truncate font-medium text-[#2b1d0e]">
              {current.name}
            </span>
            <span
              className={cn(
                "shrink-0 text-[12px]",
                index >= 3 ? labelTone(index) : "text-[#8a6d4a]",
              )}
            >
              {effort}
            </span>
          </>
        )}
        <ChevronDown
          className={cn(
            "size-3.5 shrink-0 text-[#8a6d4a] transition-transform duration-200",
            view !== "closed" && "rotate-180",
          )}
        />
      </button>

      <AnimatePresence>
        {view !== "closed" && (
          /* 同一个弹层在「强度面板」与「模型列表」之间变形。 */
          <motion.div
            layout
            key="popover"
            role="dialog"
            aria-label={view === "effort" ? "思考强度" : "选择引擎"}
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{
              layout: morph,
              default: { duration: 0.18, ease: [0.22, 1, 0.36, 1] },
            }}
            style={{ width: Math.min(want, fit.max), left: -fit.shift }}
            className="absolute top-full left-0 z-30 mt-2 origin-top-left rounded-[20px] border border-[#e6d3ad] bg-white shadow-[0_18px_44px_-14px_rgba(120,72,16,0.4)]"
          >
            <div className="relative overflow-hidden rounded-[19px]">
              <AnimatePresence mode="popLayout" initial={false}>
                {view === "effort" ? (
                  <motion.div
                    key="effort"
                    layout="position"
                    initial={{ opacity: 0, filter: "blur(4px)" }}
                    animate={{ opacity: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, filter: "blur(4px)" }}
                    transition={{ duration: 0.18 }}
                    className="p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        aria-pressed={fast}
                        aria-label="切换 fast 模式"
                        onClick={() => onFastChange(!fast)}
                        className={cn(
                          "grid size-7 shrink-0 place-items-center rounded-lg transition hover:bg-[#f8eedb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ED6C00]/40",
                          fast
                            ? labelTone(Math.max(index, 3))
                            : "text-[#8a6d4a]",
                        )}
                      >
                        <motion.span
                          key={String(fast)}
                          initial={{ scale: 0.6, rotate: -20 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={spring}
                          className="grid place-items-center"
                        >
                          <Zap
                            className={cn("size-4", fast && "fill-current")}
                          />
                        </motion.span>
                      </button>

                      <div className="flex min-w-0 flex-1 justify-center">
                        <button
                          type="button"
                          onClick={() => setView("models")}
                          className="group flex min-w-0 flex-col items-center rounded-lg px-2.5 py-0.5 transition hover:bg-[#f8eedb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ED6C00]/40"
                        >
                          <AnimatePresence mode="popLayout" initial={false}>
                            <motion.span
                              key={effort}
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -6 }}
                              transition={{ duration: 0.16 }}
                              className={cn(
                                "block text-[15px] font-semibold",
                                index >= 3
                                  ? labelTone(index)
                                  : "text-[#2b1d0e]",
                              )}
                              aria-live="polite"
                            >
                              {effort}
                            </motion.span>
                          </AnimatePresence>
                          <span className="mt-0.5 inline-flex items-center gap-0.5 text-[12.5px] text-[#6b543a] transition group-hover:text-[#2b1d0e]">
                            {current.name}
                            <ChevronRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                          </span>
                        </button>
                      </div>

                      <button
                        type="button"
                        aria-label="重置思考强度"
                        onClick={() => onEffortChange(defaultEffort)}
                        className="grid size-7 shrink-0 place-items-center rounded-lg text-[#8a6d4a] transition hover:bg-[#f8eedb] hover:text-[#2b1d0e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ED6C00]/40"
                      >
                        <RotateCcw className="size-3.5" />
                      </button>
                    </div>
                    <div className="mt-3">
                      <EffortSlider
                        effort={effort}
                        onEffortChange={onEffortChange}
                        fast={fast}
                      />
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="models"
                    layout="position"
                    role="listbox"
                    aria-label="选择引擎"
                    initial={{ opacity: 0, filter: "blur(4px)" }}
                    animate={{ opacity: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, filter: "blur(4px)" }}
                    transition={{ duration: 0.18 }}
                    className="relative p-1.5"
                  >
                    <p className="px-2.5 pt-1.5 pb-1.5 text-[12.5px] text-[#8a6d4a]">
                      选择引擎
                    </p>
                    {models.map((m) => {
                      const selected = m.id === model;
                      const optionDisabled = Boolean(m.disabled || disabled);
                      return (
                        <button
                          key={m.id}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          disabled={optionDisabled}
                          onClick={() => {
                            if (optionDisabled) return;
                            onModelChange(m.id);
                            setView("effort");
                          }}
                          className={cn(
                            "flex w-full items-center justify-between gap-3 rounded-[10px] px-2.5 py-2 text-left transition focus-visible:outline-none",
                            optionDisabled
                              ? "cursor-not-allowed opacity-45"
                              : "hover:bg-[#f8eedb] focus-visible:bg-[#f8eedb]",
                          )}
                        >
                          <span className="min-w-0">
                            <span
                              className={cn(
                                "block text-[13.5px]",
                                optionDisabled
                                  ? "text-[#a08a6c]"
                                  : "text-[#2b1d0e]",
                              )}
                            >
                              {m.name}
                            </span>
                            <span
                              className={cn(
                                "block text-[12px]",
                                optionDisabled
                                  ? "text-[#a08a6c]"
                                  : "text-[#8a6d4a]",
                              )}
                            >
                              {m.note}
                            </span>
                          </span>
                          {selected && (
                            <Check
                              className={cn(
                                "size-4 shrink-0",
                                optionDisabled
                                  ? "text-[#b8a184]"
                                  : "text-[#ED6C00]",
                              )}
                            />
                          )}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
