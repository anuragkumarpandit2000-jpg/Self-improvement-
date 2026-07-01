import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useAppColors } from "@/hooks/useColors";

function SettingRow({
  icon,
  label,
  subtitle,
  right,
  onPress,
  darkMode,
}: {
  icon: string;
  label: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  darkMode: boolean;
}) {
  const c = useAppColors(darkMode);
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed && onPress ? c.accent : c.card,
          borderColor: c.border,
          borderRadius: c.radius,
        },
      ]}
    >
      <View style={[styles.rowIcon, { backgroundColor: c.secondary }]}>
        <Feather name={icon as any} size={16} color={c.foreground} />
      </View>
      <View style={styles.rowContent}>
        <Text style={[styles.rowLabel, { color: c.foreground }]}>{label}</Text>
        {subtitle && (
          <Text style={[styles.rowSub, { color: c.mutedForeground }]}>
            {subtitle}
          </Text>
        )}
      </View>
      {right}
      {onPress && !right && (
        <Feather name="chevron-right" size={16} color={c.mutedForeground} />
      )}
    </Pressable>
  );
}

function SectionLabel({ label, darkMode }: { label: string; darkMode: boolean }) {
  const c = useAppColors(darkMode);
  return (
    <Text style={[styles.sectionLabel, { color: c.mutedForeground }]}>
      {label}
    </Text>
  );
}

export default function SettingsScreen() {
  const {
    darkMode,
    setDarkMode,
    notificationsEnabled,
    setNotificationsEnabled,
    notificationTime,
    history,
    todayTasks,
    saveTodayAsHistory,
  } = useApp();
  const c = useAppColors(darkMode);
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  const handleExport = () => {
    const lines: string[] = [];
    lines.push("QUANTUM PROGRESS — EXPORT");
    lines.push("=".repeat(40));
    const allEntries = history;
    for (const entry of allEntries) {
      const [yr, mo, dy] = entry.date.split("-").map(Number);
      const d = new Date(yr, mo - 1, dy);
      lines.push("");
      lines.push(
        d.toLocaleDateString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      );
      for (const task of entry.tasks) {
        lines.push(`  ${task.completed ? "✔" : "✘"} ${task.title}`);
      }
      lines.push(`  Consistency: ${entry.completionPercent}%`);
    }
    Alert.alert(
      "Export Ready",
      `Your progress data has ${allEntries.length} days recorded.\n\nIn a production app, this would download as a file.`,
      [{ text: "OK" }]
    );
  };

  const handleBackup = () => {
    Alert.alert(
      "Backup",
      "Your data is stored locally on this device. In a production app, this would sync to the cloud.",
      [{ text: "OK" }]
    );
  };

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
        <Text style={[styles.title, { color: c.foreground }]}>Settings</Text>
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
        <SectionLabel label="APPEARANCE" darkMode={darkMode} />
        <SettingRow
          icon="moon"
          label="Dark Mode"
          darkMode={darkMode}
          right={
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: c.muted, true: c.primary }}
              thumbColor={darkMode ? c.primaryForeground : c.card}
            />
          }
        />

        <SectionLabel label="NOTIFICATIONS" darkMode={darkMode} />
        <SettingRow
          icon="bell"
          label="Daily Reminders"
          subtitle="Get reminded to add your tasks"
          darkMode={darkMode}
          right={
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: c.muted, true: c.primary }}
              thumbColor={notificationsEnabled ? c.primaryForeground : c.card}
            />
          }
        />
        <SettingRow
          icon="clock"
          label="Reminder Time"
          subtitle={notificationTime}
          darkMode={darkMode}
          onPress={() =>
            Alert.alert(
              "Reminder Time",
              "Time picker would appear here. Currently set to " + notificationTime,
              [{ text: "OK" }]
            )
          }
        />

        <SectionLabel label="DATA" darkMode={darkMode} />
        <SettingRow
          icon="upload-cloud"
          label="Backup & Restore"
          subtitle="Sync your data"
          darkMode={darkMode}
          onPress={handleBackup}
        />
        <SettingRow
          icon="download"
          label="Export Progress"
          subtitle="Download your history"
          darkMode={darkMode}
          onPress={handleExport}
        />

        <SectionLabel label="ABOUT" darkMode={darkMode} />
        <SettingRow
          icon="info"
          label="Version"
          subtitle="1.0.0"
          darkMode={darkMode}
        />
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
  },
  content: {
    padding: 20,
    gap: 8,
  },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1,
    marginTop: 8,
    marginBottom: 4,
    paddingHorizontal: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderWidth: 1,
    gap: 12,
  },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  rowContent: {
    flex: 1,
    gap: 1,
  },
  rowLabel: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  rowSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
});
