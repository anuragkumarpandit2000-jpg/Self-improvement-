import { Feather } from "@expo/vector-icons";
import React, { useMemo } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import MiniBarChart from "@/components/MiniBarChart";
import { useApp } from "@/context/AppContext";
import { useAppColors } from "@/hooks/useColors";

function StatCard({
  icon,
  label,
  value,
  darkMode,
}: {
  icon: string;
  label: string;
  value: string | number;
  darkMode: boolean;
}) {
  const c = useAppColors(darkMode);
  return (
    <View
      style={[
        styles.statCard,
        { backgroundColor: c.card, borderColor: c.border, borderRadius: c.radius },
      ]}
    >
      <Feather name={icon as any} size={18} color={c.mutedForeground} />
      <Text style={[styles.statValue, { color: c.foreground }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: c.mutedForeground }]}>{label}</Text>
    </View>
  );
}

function SectionTitle({ label, darkMode }: { label: string; darkMode: boolean }) {
  const c = useAppColors(darkMode);
  return (
    <Text style={[styles.sectionTitle, { color: c.mutedForeground }]}>{label}</Text>
  );
}

export default function ProgressScreen() {
  const { history, todayTasks, darkMode } = useApp();
  const c = useAppColors(darkMode);
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  const stats = useMemo(() => {
    const allHistory = history;
    const totalTasks = allHistory.reduce((s, d) => s + d.tasks.length, 0) + todayTasks.length;
    const totalCompleted = allHistory.reduce(
      (s, d) => s + d.tasks.filter((t) => t.completed).length,
      0
    ) + todayTasks.filter((t) => t.completed).length;
    const overallPercent =
      totalTasks > 0 ? Math.round((totalCompleted / totalTasks) * 100) : 0;

    let longestStreak = 0;
    let currentStreak = 0;
    const sorted = [...allHistory].sort((a, b) =>
      a.date < b.date ? -1 : 1
    );
    for (const day of sorted) {
      if (day.completionPercent > 0) {
        currentStreak++;
        longestStreak = Math.max(longestStreak, currentStreak);
      } else {
        currentStreak = 0;
      }
    }

    return { totalTasks, totalCompleted, overallPercent, longestStreak, currentStreak };
  }, [history, todayTasks]);

  const weeklyData = useMemo(() => {
    const days = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
    const today = new Date();
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (6 - i));
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const entry = history.find((h) => h.date === key);
      return {
        label: days[d.getDay()],
        value: entry ? entry.completionPercent : 0,
      };
    });
  }, [history]);

  const monthlyData = useMemo(() => {
    const today = new Date();
    const weeks: { label: string; value: number }[] = [];
    for (let w = 3; w >= 0; w--) {
      const weekEntries = history.filter((h) => {
        const [yr, mo, dy] = h.date.split("-").map(Number);
        const d = new Date(yr, mo - 1, dy);
        const diff = Math.floor((today.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
        return diff >= w * 7 && diff < (w + 1) * 7;
      });
      const avg =
        weekEntries.length > 0
          ? Math.round(
              weekEntries.reduce((s, e) => s + e.completionPercent, 0) /
                weekEntries.length
            )
          : 0;
      weeks.push({ label: `W${4 - w}`, value: avg });
    }
    return weeks;
  }, [history]);

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 12,
            borderBottomColor: c.border,
            backgroundColor: c.background,
          },
        ]}
      >
        <Text style={[styles.title, { color: c.foreground }]}>Progress</Text>
        <Text style={[styles.subtitle, { color: c.mutedForeground }]}>
          Your consistency over time
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingBottom: Platform.OS === "web" ? 34 + 84 : insets.bottom + 84,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.statsGrid}>
          <StatCard icon="zap" label="Current Streak" value={`${stats.currentStreak}d`} darkMode={darkMode} />
          <StatCard icon="award" label="Longest Streak" value={`${stats.longestStreak}d`} darkMode={darkMode} />
          <StatCard icon="check-circle" label="Total Completed" value={stats.totalCompleted} darkMode={darkMode} />
          <StatCard icon="percent" label="Overall Rate" value={`${stats.overallPercent}%`} darkMode={darkMode} />
        </View>

        <View style={[styles.chartCard, { backgroundColor: c.card, borderColor: c.border, borderRadius: c.radius }]}>
          <SectionTitle label="WEEKLY" darkMode={darkMode} />
          {weeklyData.every((d) => d.value === 0) ? (
            <View style={styles.chartEmpty}>
              <Text style={[styles.chartEmptyText, { color: c.mutedForeground }]}>
                Complete tasks to see your weekly progress
              </Text>
            </View>
          ) : (
            <MiniBarChart data={weeklyData} darkMode={darkMode} />
          )}
        </View>

        <View style={[styles.chartCard, { backgroundColor: c.card, borderColor: c.border, borderRadius: c.radius }]}>
          <SectionTitle label="MONTHLY (4 WEEKS)" darkMode={darkMode} />
          {monthlyData.every((d) => d.value === 0) ? (
            <View style={styles.chartEmpty}>
              <Text style={[styles.chartEmptyText, { color: c.mutedForeground }]}>
                Build a habit to see your monthly trends
              </Text>
            </View>
          ) : (
            <MiniBarChart data={monthlyData} darkMode={darkMode} />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  content: {
    padding: 20,
    gap: 16,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  statCard: {
    flex: 1,
    minWidth: "44%",
    padding: 16,
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
  },
  statValue: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  chartCard: {
    padding: 16,
    borderWidth: 1,
    gap: 14,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1,
  },
  chartEmpty: {
    paddingVertical: 20,
    alignItems: "center",
  },
  chartEmptyText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
});
