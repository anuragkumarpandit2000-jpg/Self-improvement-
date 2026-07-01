import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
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

import { Task, useApp } from "@/context/AppContext";
import { useAppColors } from "@/hooks/useColors";

function formatDateFull(dateStr: string) {
  const [year, month, day] = dateStr.split("-").map(Number);
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function ReadOnlyTask({ task, darkMode }: { task: Task; darkMode: boolean }) {
  const c = useAppColors(darkMode);
  return (
    <View
      style={[
        styles.taskCard,
        {
          backgroundColor: task.completed ? c.completedBackground : c.card,
          borderColor: c.border,
          borderRadius: c.radius,
        },
      ]}
    >
      <View
        style={[
          styles.checkbox,
          {
            borderColor: task.completed ? c.completed : c.border,
            backgroundColor: task.completed ? c.primary : "transparent",
          },
        ]}
      >
        {task.completed && (
          <Feather name="check" size={11} color={c.primaryForeground} />
        )}
      </View>
      <Text
        style={[
          styles.taskTitle,
          {
            color: task.completed ? c.completed : c.foreground,
            textDecorationLine: task.completed ? "line-through" : "none",
          },
        ]}
      >
        {task.title}
      </Text>
    </View>
  );
}

export default function DayDetailScreen() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const { getDayEntry, darkMode } = useApp();
  const c = useAppColors(darkMode);
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  const entry = getDayEntry(date);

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
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={c.foreground} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: c.foreground }]}>
            {date ? formatDateFull(date) : "Day"}
          </Text>
          {entry && (
            <Text style={[styles.subtitle, { color: c.mutedForeground }]}>
              {entry.completionPercent}% completed
            </Text>
          )}
        </View>
      </View>

      {!entry ? (
        <View style={styles.empty}>
          <Feather name="alert-circle" size={32} color={c.mutedForeground} />
          <Text style={[styles.emptyText, { color: c.mutedForeground }]}>
            No data for this day
          </Text>
        </View>
      ) : (
        <FlatList
          data={entry.tasks}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ReadOnlyTask task={item} darkMode={darkMode} />
          )}
          contentContainerStyle={[
            styles.list,
            {
              paddingBottom:
                Platform.OS === "web" ? 34 : insets.bottom + 20,
            },
          ]}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View
              style={[
                styles.summaryCard,
                { backgroundColor: c.card, borderColor: c.border, borderRadius: c.radius },
              ]}
            >
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryNum, { color: c.foreground }]}>
                  {entry.tasks.length}
                </Text>
                <Text style={[styles.summaryLabel, { color: c.mutedForeground }]}>
                  Total
                </Text>
              </View>
              <View style={[styles.divider, { backgroundColor: c.border }]} />
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryNum, { color: c.foreground }]}>
                  {entry.tasks.filter((t) => t.completed).length}
                </Text>
                <Text style={[styles.summaryLabel, { color: c.mutedForeground }]}>
                  Done
                </Text>
              </View>
              <View style={[styles.divider, { backgroundColor: c.border }]} />
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryNum, { color: c.foreground }]}>
                  {entry.completionPercent}%
                </Text>
                <Text style={[styles.summaryLabel, { color: c.mutedForeground }]}>
                  Rate
                </Text>
              </View>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    gap: 14,
  },
  backBtn: {
    paddingTop: 4,
  },
  headerText: { flex: 1 },
  title: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.3,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  list: {
    paddingTop: 16,
    paddingHorizontal: 20,
    gap: 8,
  },
  summaryCard: {
    flexDirection: "row",
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  summaryItem: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  summaryNum: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  summaryLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  divider: {
    width: 1,
    marginVertical: 4,
  },
  taskCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderWidth: 1,
    gap: 14,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  taskTitle: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
});
