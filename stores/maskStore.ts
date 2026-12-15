import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "maskSettingsBySource";
const GLOBAL_KEY = "__global";
export const MASK_MAX_PERCENT = 25;
export const MASK_STEP = 0.5;

export type MaskMode = "vertical" | "horizontal";
export type MaskEdge = "top" | "bottom" | "left" | "right";

export interface MaskSettings {
  enabled: boolean;
  mode: MaskMode;
  /** 上遮罩高度，单位 %（相对屏幕高度） */
  top: number;
  /** 下遮罩高度，单位 %（相对屏幕高度） */
  bottom: number;
  /** 左遮罩宽度，单位 %（相对屏幕宽度） */
  left: number;
  /** 右遮罩宽度，单位 %（相对屏幕宽度） */
  right: number;
}

const DEFAULT_SETTINGS: MaskSettings = {
  enabled: false,
  mode: "vertical",
  // 2.39:1 电影在 16:9 帧中的上下黑边各约 12.8%
  top: 12.8,
  bottom: 12.8,
  // 4:3 视频在 16:9 帧中的左右黑边各约 12.5%
  left: 12.5,
  right: 12.5,
};

const clampPercent = (value: number) =>
  Math.min(MASK_MAX_PERCENT, Math.max(0, Math.round(value * 10) / 10));

interface MaskState extends MaskSettings {
  showPanel: boolean;
  sourceKey: string;
  loadForSource: (source?: string) => Promise<void>;
  setShowPanel: (show: boolean) => void;
  setEnabled: (enabled: boolean) => void;
  toggleEnabled: () => void;
  setMode: (mode: MaskMode) => void;
  adjust: (edge: MaskEdge, delta: number) => void;
  applyPreset: (preset: Partial<MaskSettings>) => void;
}

const pickSettings = (state: MaskState): MaskSettings => ({
  enabled: state.enabled,
  mode: state.mode,
  top: state.top,
  bottom: state.bottom,
  left: state.left,
  right: state.right,
});

const persist = async (state: MaskState) => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    const all: Record<string, MaskSettings> = raw ? JSON.parse(raw) : {};
    const settings = pickSettings(state);
    all[state.sourceKey] = settings;
    // 同时记为全局最近一次设置，新源没有记录时套用它
    all[GLOBAL_KEY] = settings;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch (error) {
    console.info("Failed to persist mask settings:", error);
  }
};

const useMaskStore = create<MaskState>((set, get) => {
  const update = (partial: Partial<MaskSettings>) => {
    set(partial);
    void persist(get());
  };

  return {
    ...DEFAULT_SETTINGS,
    showPanel: false,
    sourceKey: GLOBAL_KEY,

    loadForSource: async (source?: string) => {
      const sourceKey = source || GLOBAL_KEY;
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        const all: Record<string, MaskSettings> = raw ? JSON.parse(raw) : {};
        const saved = all[sourceKey] || all[GLOBAL_KEY];
        set({
          ...(saved ? { ...DEFAULT_SETTINGS, ...saved } : DEFAULT_SETTINGS),
          sourceKey,
        });
      } catch (error) {
        console.info("Failed to load mask settings:", error);
        set({ sourceKey });
      }
    },

    setShowPanel: (show) => set({ showPanel: show }),
    setEnabled: (enabled) => update({ enabled }),
    toggleEnabled: () => update({ enabled: !get().enabled }),
    setMode: (mode) => update({ mode, enabled: true }),
    adjust: (edge, delta) =>
      update({ [edge]: clampPercent(get()[edge] + delta), enabled: true } as Partial<MaskSettings>),
    applyPreset: (preset) => update({ ...preset, enabled: true }),
  };
});

export default useMaskStore;
