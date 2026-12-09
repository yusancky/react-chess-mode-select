import { Board } from "@/components/stage/board-primitives";
import {
  PveMotif,
  PvpMotif,
  ReplayMotif,
} from "@/components/stage/mode-motifs";
import type { ModeId } from "@/lib/game-options";
import { cn } from "@/lib/utils";

export function BoardMotif({
  mode,
  active,
}: {
  mode: ModeId;
  active: boolean;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "relative h-[112px] w-full overflow-hidden rounded-2xl transition-opacity duration-300",
        active ? "opacity-100" : "opacity-75",
      )}
    >
      <svg
        viewBox="0 0 244 132"
        preserveAspectRatio="xMidYMid slice"
        className="size-full"
      >
        <Board />
        {mode === "pvp" && <PvpMotif />}
        {mode === "pve" && <PveMotif active={active} />}
        {mode === "replay" && <ReplayMotif active={active} />}
      </svg>
    </div>
  );
}
