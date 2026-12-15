import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { StyledButton } from "./StyledButton";
import useMaskStore, { MASK_STEP, MaskEdge } from "@/stores/maskStore";
import usePlayerStore from "@/stores/playerStore";

interface EdgeRowProps {
  label: string;
  edge: MaskEdge;
  value: number;
}

const EdgeRow: React.FC<EdgeRowProps> = ({ label, edge, value }) => {
  const adjust = useMaskStore((state) => state.adjust);
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <StyledButton
        text="−"
        style={styles.stepButton}
        onPress={() => adjust(edge, -MASK_STEP)}
        onLongPress={() => adjust(edge, -MASK_STEP * 4)}
      />
      <Text style={styles.rowValue}>{value.toFixed(1)}%</Text>
      <StyledButton
        text="+"
        style={styles.stepButton}
        onPress={() => adjust(edge, MASK_STEP)}
        onLongPress={() => adjust(edge, MASK_STEP * 4)}
      />
    </View>
  );
};

const VERTICAL_PRESETS = [
  { label: "1.85:1", value: 1.9 },
  { label: "2:1", value: 5.6 },
  { label: "2.35:1", value: 12.2 },
  { label: "2.39:1", value: 12.8 },
];

const HORIZONTAL_PRESETS = [
  { label: "1.66:1", value: 6.6 },
  { label: "1.37:1", value: 11.5 },
  { label: "4:3", value: 12.5 },
];

/**
 * 遮罩调节面板：角落小窗，不遮挡整屏，调节时遮罩实时生效、边调边看。
 */
export const MaskAdjustPanel: React.FC = () => {
  const { showPanel, setShowPanel, enabled, setEnabled, mode, setMode, top, bottom, left, right, applyPreset } =
    useMaskStore();

  if (!showPanel) return null;

  const presets = mode === "vertical" ? VERTICAL_PRESETS : HORIZONTAL_PRESETS;

  return (
    <View style={styles.panel}>
      <View style={styles.header}>
        <Text style={styles.title}>黑边遮罩</Text>
        <StyledButton
          text={enabled ? "已开启" : "已关闭"}
          isSelected={enabled}
          style={styles.toggleButton}
          onPress={() => setEnabled(!enabled)}
        />
      </View>

      <View style={styles.row}>
        <StyledButton
          text="上下遮罩"
          isSelected={mode === "vertical"}
          hasTVPreferredFocus={mode === "vertical"}
          style={styles.modeButton}
          onPress={() => setMode("vertical")}
        />
        <StyledButton
          text="左右遮罩"
          isSelected={mode === "horizontal"}
          hasTVPreferredFocus={mode === "horizontal"}
          style={styles.modeButton}
          onPress={() => setMode("horizontal")}
        />
      </View>

      {mode === "vertical" ? (
        <>
          <EdgeRow label="上遮罩高度" edge="top" value={top} />
          <EdgeRow label="下遮罩高度" edge="bottom" value={bottom} />
        </>
      ) : (
        <>
          <EdgeRow label="左遮罩宽度" edge="left" value={left} />
          <EdgeRow label="右遮罩宽度" edge="right" value={right} />
        </>
      )}

      <View style={styles.row}>
        {presets.map((preset) => (
          <StyledButton
            key={preset.label}
            text={preset.label}
            style={styles.presetButton}
            textStyle={styles.presetText}
            onPress={() =>
              mode === "vertical"
                ? applyPreset({ top: preset.value, bottom: preset.value })
                : applyPreset({ left: preset.value, right: preset.value })
            }
          />
        ))}
      </View>

      <Text style={styles.hint}>± 短按 0.5%、长按 2% · 设置按源记忆 · 返回键关闭</Text>

      <StyledButton
        text="完成"
        style={styles.doneButton}
        onPress={() => {
          setShowPanel(false);
          // 回到控制条，给遥控焦点一个落点（打开面板时控制条已收起）
          usePlayerStore.getState().setShowControls(true);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  panel: {
    position: "absolute",
    top: 48,
    right: 48,
    width: 480,
    backgroundColor: "rgba(0, 0, 0, 0.88)",
    borderRadius: 12,
    padding: 20,
    zIndex: 30,
    elevation: 10,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  title: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
  },
  toggleButton: {
    minWidth: 110,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  modeButton: {
    flex: 1,
  },
  rowLabel: {
    color: "white",
    fontSize: 16,
    width: 110,
  },
  stepButton: {
    minWidth: 64,
  },
  rowValue: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    width: 90,
    textAlign: "center",
  },
  presetButton: {
    flex: 1,
    paddingHorizontal: 4,
  },
  presetText: {
    fontSize: 14,
  },
  hint: {
    color: "rgba(255, 255, 255, 0.6)",
    fontSize: 13,
    marginBottom: 12,
  },
  doneButton: {
    alignSelf: "stretch",
  },
});
