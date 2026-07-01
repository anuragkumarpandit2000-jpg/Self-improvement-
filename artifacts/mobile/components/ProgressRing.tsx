import React from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { useAppColors } from "@/hooks/useColors";

interface Props {
  percent: number;
  size?: number;
  strokeWidth?: number;
  darkMode: boolean;
}

export default function ProgressRing({
  percent,
  size = 56,
  strokeWidth = 3,
  darkMode,
}: Props) {
  const c = useAppColors(darkMode);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      {Platform.OS !== "web" ? (
        <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={c.border}
            strokeWidth={strokeWidth}
            fill="none"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={c.primary}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            rotation="-90"
            origin={`${size / 2}, ${size / 2}`}
          />
        </Svg>
      ) : (
        <View
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: strokeWidth,
            borderColor: c.border,
            position: "absolute",
          }}
        />
      )}
      <Text style={{ fontSize: size * 0.22, fontFamily: "Inter_600SemiBold", color: c.foreground }}>
        {percent}%
      </Text>
    </View>
  );
}
