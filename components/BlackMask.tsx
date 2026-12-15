import React from "react";
import { View, StyleSheet } from "react-native";
import useMaskStore from "@/stores/maskStore";

/**
 * 黑边遮罩：盖在视频层之上、控制条之下。
 * 上下模式只调高度（宽度与屏幕同宽），左右模式只调宽度（高度与屏幕同高），
 * 每条边独立，用于盖住烧进黑边里的广告而不裁剪画面。
 */
export const BlackMask: React.FC = () => {
  const { enabled, mode, top, bottom, left, right } = useMaskStore();

  if (!enabled) return null;

  return (
    <View style={styles.container} pointerEvents="none">
      {mode === "vertical" ? (
        <>
          {top > 0 && (
            <View style={[styles.mask, styles.top, { height: `${top}%` as `${number}%` }]} />
          )}
          {bottom > 0 && (
            <View style={[styles.mask, styles.bottom, { height: `${bottom}%` as `${number}%` }]} />
          )}
        </>
      ) : (
        <>
          {left > 0 && (
            <View style={[styles.mask, styles.left, { width: `${left}%` as `${number}%` }]} />
          )}
          {right > 0 && (
            <View style={[styles.mask, styles.right, { width: `${right}%` as `${number}%` }]} />
          )}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
  },
  mask: {
    position: "absolute",
    backgroundColor: "black",
  },
  top: {
    top: 0,
    left: 0,
    right: 0,
  },
  bottom: {
    bottom: 0,
    left: 0,
    right: 0,
  },
  left: {
    left: 0,
    top: 0,
    bottom: 0,
  },
  right: {
    right: 0,
    top: 0,
    bottom: 0,
  },
});
