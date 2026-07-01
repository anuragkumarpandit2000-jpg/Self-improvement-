import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Task } from "@/context/AppContext";
import { useAppColors } from "@/hooks/useColors";

interface Props {
  task: Task;
  onToggle: () => void;
  onDelete: () => void;
  darkMode: boolean;
}

export default function TaskCard({ task, onToggle, onDelete, darkMode }: Props) {
  const c = useAppColors(darkMode);

  const handleToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggle();
  };

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onDelete();
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: task.completed ? c.completedBackground : c.card,
          borderColor: c.border,
          borderRadius: c.radius,
        },
      ]}
    >
      <Pressable
        onPress={handleToggle}
        style={styles.checkboxArea}
        hitSlop={8}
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
      </Pressable>

      <Text
        style={[
          styles.title,
          {
            color: task.completed ? c.completed : c.foreground,
            textDecorationLine: task.completed ? "line-through" : "none",
          },
        ]}
        numberOfLines={2}
      >
        {task.title}
      </Text>

      <Pressable onPress={handleDelete} style={styles.deleteArea} hitSlop={8}>
        <Feather name="trash-2" size={16} color={c.mutedForeground} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 8,
    borderWidth: 1,
  },
  checkboxArea: {
    marginRight: 14,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
  deleteArea: {
    marginLeft: 12,
    padding: 2,
  },
});
