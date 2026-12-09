import type {
  EffortLevel,
  ModelOption,
} from "@/components/ai/model-picker-effort";

export type ModeId = "pvp" | "pve" | "replay";

export const ENGINE_MODELS = [
  {
    id: "fairy-stockfish",
    name: "Fairy-Stockfish",
    note: "fairy-stockfish/Fairy-Stockfish",
  },
  {
    id: "pikafish",
    name: "Pikafish - 皮卡鱼",
    note: "official-pikafish/Pikafish",
  },
] as const satisfies readonly ModelOption[];

export type EngineId = (typeof ENGINE_MODELS)[number]["id"];

export type EngineSettings = {
  model: EngineId;
  effort: EffortLevel;
  fast: boolean;
};

export type GameOptions =
  | { mode: "pvp" }
  | { mode: "replay" }
  | ({ mode: "pve" } & EngineSettings);

export function buildGameOptions(
  mode: ModeId,
  engine: EngineSettings,
): GameOptions {
  if (mode === "pve") {
    return {
      mode: "pve",
      model: engine.model,
      effort: engine.effort,
      fast: engine.fast,
    };
  }
  return { mode };
}

type JsonBridge = {
  read(): string;
  write(payload: string): void;
};

declare global {
  interface Window {
    jsonBridge?: JsonBridge;
  }
}

export type WriteResult = { ok: true } | { ok: false; error: string };

export function writeGameOptions(gameOptions: GameOptions): WriteResult {
  try {
    const bridge = window.jsonBridge;
    if (!bridge) {
      throw new Error(
        "jsonBridge is unavailable; run this page inside the JavaFX application",
      );
    }
    const text = bridge.read();
    const db = (text.trim() ? JSON.parse(text) : {}) as Record<string, unknown>;
    db.gameOptions = gameOptions;
    bridge.write(JSON.stringify(db));
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
