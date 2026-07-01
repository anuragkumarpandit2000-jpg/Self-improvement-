import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useAppColors } from "@/hooks/useColors";

interface BarData {
  label: string;
  value: number;
}

interface Props {
  data: BarData[];
  darkMode: boolean;
  height?: number;
}

export default function MiniBarChart({ data, darkMode, height = 120 }: Props) {
  const c = useAppColors(darkMode);
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <View style={[styles.container, { height: height + 24 }]}>
      <View style={[styles.chartArea, { height }]}>
        {data.map((bar, i) => {
          const barH = Math.max((bar.value / max) * height, bar.value > 0 ? 4 : 0);
          return (
            <View key={i} style={styles.barWrapper}>
              <View style={[styles.barBg, { height, borderRadius: 4, backgroundColor: c.muted }]}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: barH,
                      backgroundColor: bar.value > 0 ? c.primary : "transparent",
                      borderRadius: 4,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.barLabel, { color: c.mutedForeground }]}>{bar.label}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  chartArea: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 4,
  },
  barWrapper: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  barBg: {
    width: "100%",
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  bar: {
    width: "100%",
  },
  barLabel: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
});
