import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import AddTaskSheet from "@/components/AddTaskSheet";
import ProgressRing from "@/components/ProgressRing";
import TaskCard from "@/components/TaskCard";
import { useApp } from "@/context/AppContext";
import { useAppColors } from "@/hooks/useColors";

function formatDate(dateStr: string) {
  const [year, month, day] = dateStr.split("-").map(Number);
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export default function HomeScreen() {
  const { todayTasks, todayDate, addTask, toggleTask, deleteTask, darkMode } =
    useApp();
  const c = useAppColors(darkMode);
  const insets = useSafeAreaInsets();
  const [showAdd, setShowAdd] = useState(false);

  const completed = todayTasks.filter((t) => t.completed).length;
  const total = todayTasks.length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  const topPad =
    Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPad =
    Platform.OS === "web" ? 34 + 84 : insets.bottom + 84;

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
        <View style={styles.headerTop}>
          <View>
            <Text style={[styles.appTitle, { color: c.foreground }]}>
              Quantum Progress
            </Text>
            <Text style={[styles.dateText, { color: c.mutedForeground }]}>
              {formatDate(todayDate)}
            </Text>
          </View>
          {total > 0 && (
            <ProgressRing percent={percent} darkMode={darkMode} size={52} />
          )}
        </View>

        {total > 0 && (
          <View style={styles.progressRow}>
            <View
              style={[styles.progressTrack, { backgroundColor: c.muted }]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${percent}%`,
                    backgroundColor: c.primary,
                  },
                ]}
              />
            </View>
            <Text style={[styles.progressText, { color: c.mutedForeground }]}>
              {completed} / {total} completed
            </Text>
          </View>
        )}
      </View>

      <FlatList
        data={todayTasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onToggle={() => toggleTask(item.id)}
            onDelete={() => deleteTask(item.id)}
            darkMode={darkMode}
          />
        )}
        contentContainerStyle={[
          styles.list,
          {
            paddingBottom: bottomPad,
            flexGrow: 1,
          },
        ]}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Feather name="sun" size={32} color={c.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: c.foreground }]}>
              Clear day ahead
            </Text>
            <Text style={[styles.emptyText, { color: c.mutedForeground }]}>
              Tap + to add your first task
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
        scrollEnabled={todayTasks.length > 0}
      />

      <View
        style={[
          styles.fabContainer,
          { paddingBottom: Platform.OS === "web" ? 34 + 84 : insets.bottom + 84 },
        ]}
      >
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setShowAdd(true);
          }}
          style={({ pressed }) => [
            styles.fab,
            {
              backgroundColor: c.primary,
              opacity: pressed ? 0.85 : 1,
              shadowColor: c.foreground,
            },
          ]}
        >
          <Feather name="plus" size={26} color={c.primaryForeground} />
        </Pressable>
      </View>

      <AddTaskSheet
        visible={showAdd}
        onClose={() => setShowAdd(false)}
        onAdd={addTask}
        darkMode={darkMode}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  appTitle: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
    marginBottom: 2,
  },
  dateText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  progressRow: {
    gap: 6,
  },
  progressTrack: {
    height: 3,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  list: {
    paddingTop: 16,
    paddingHorizontal: 20,
  },
  emptyContainer: {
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
  },
  fabContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
});
