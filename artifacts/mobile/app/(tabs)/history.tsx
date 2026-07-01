import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { DayEntry, useApp } from "@/context/AppContext";
import { useAppColors } from "@/hooks/useColors";

function formatDateLabel(dateStr: string) {
  const [year, month, day] = dateStr.split("-").map(Number);
  const d = new Date(year, month - 1, day);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  const isToday =
    d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate();
  const isYesterday =
    d.getFullYear() === yesterday.getFullYear() &&
    d.getMonth() === yesterday.getMonth() &&
    d.getDate() === yesterday.getDate();

  if (isToday) return "Today";
  if (isYesterday) return "Yesterday";

  return d.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year:
      d.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
  });
}

function DayCard({ entry, darkMode }: { entry: DayEntry; darkMode: boolean }) {
  const c = useAppColors(darkMode);
  const completed = entry.tasks.filter((t) => t.completed).length;
  const total = entry.tasks.length;

  return (
    <Pressable
      onPress={() => router.push(`/day/${entry.date}`)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: pressed ? c.accent : c.card,
          borderColor: c.border,
          borderRadius: c.radius,
        },
      ]}
    >
      <View style={styles.cardLeft}>
        <Feather name="calendar" size={16} color={c.mutedForeground} />
        <View style={styles.cardText}>
          <Text style={[styles.cardDate, { color: c.foreground }]}>
            {formatDateLabel(entry.date)}
          </Text>
          <Text style={[styles.cardSub, { color: c.mutedForeground }]}>
            {completed} of {total} tasks
          </Text>
        </View>
      </View>
      <View style={styles.cardRight}>
        <View
          style={[
            styles.percentBadge,
            { backgroundColor: entry.completionPercent >= 80 ? c.primary : c.muted },
          ]}
        >
          <Text
            style={[
              styles.percentText,
              {
                color:
                  entry.completionPercent >= 80
                    ? c.primaryForeground
                    : c.mutedForeground,
              },
            ]}
          >
            {entry.completionPercent}%
          </Text>
        </View>
        <Feather name="chevron-right" size={16} color={c.mutedForeground} />
      </View>
    </Pressable>
  );
}

export default function HistoryScreen() {
  const { history, darkMode } = useApp();
  const c = useAppColors(darkMode);
  const insets = useSafeAreaInsets();
  const topPad =
    Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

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
        <Text style={[styles.title, { color: c.foreground }]}>History</Text>
        <Text style={[styles.subtitle, { color: c.mutedForeground }]}>
          {history.length} {history.length === 1 ? "day" : "days"} recorded
        </Text>
      </View>

      <FlatList
        data={history}
        keyExtractor={(item) => item.date}
        renderItem={({ item }) => (
          <DayCard entry={item} darkMode={darkMode} />
        )}
        contentContainerStyle={[
          styles.list,
          {
            paddingBottom:
              Platform.OS === "web" ? 34 + 84 : insets.bottom + 84,
          },
        ]}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="book-open" size={32} color={c.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: c.foreground }]}>
              No history yet
            </Text>
            <Text style={[styles.emptyText, { color: c.mutedForeground }]}>
              Complete a day and it will appear here
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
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
  list: {
    paddingTop: 16,
    paddingHorizontal: 20,
    gap: 8,
    flexGrow: 1,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderWidth: 1,
  },
  cardLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  cardText: { gap: 2 },
  cardDate: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
  cardSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  cardRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  percentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  percentText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
});
