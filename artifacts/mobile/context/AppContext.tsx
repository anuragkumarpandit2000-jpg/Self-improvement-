import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AppState, AppStateStatus } from "react-native";

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

export interface DayEntry {
  date: string;
  tasks: Task[];
  completionPercent: number;
  savedAt: string;
}

interface AppContextValue {
  todayTasks: Task[];
  history: DayEntry[];
  darkMode: boolean;
  notificationsEnabled: boolean;
  notificationTime: string;
  todayDate: string;
  addTask: (title: string) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  setDarkMode: (val: boolean) => void;
  setNotificationsEnabled: (val: boolean) => void;
  setNotificationTime: (val: string) => void;
  getDayEntry: (date: string) => DayEntry | undefined;
  saveTodayAsHistory: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEYS = {
  TODAY_TASKS: "qp_today_tasks",
  TODAY_DATE: "qp_today_date",
  HISTORY: "qp_history",
  DARK_MODE: "qp_dark_mode",
  NOTIFICATIONS: "qp_notifications",
  NOTIFICATION_TIME: "qp_notification_time",
};

function getTodayString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function genId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [todayTasks, setTodayTasks] = useState<Task[]>([]);
  const [todayDate, setTodayDate] = useState<string>(getTodayString());
  const [history, setHistory] = useState<DayEntry[]>([]);
  const [darkMode, setDarkModeState] = useState(false);
  const [notificationsEnabled, setNotificationsEnabledState] = useState(true);
  const [notificationTime, setNotificationTimeState] = useState("09:00");
  const [loaded, setLoaded] = useState(false);
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const sub = AppState.addEventListener("change", handleAppStateChange);
    return () => sub.remove();
  }, [loaded, todayTasks, todayDate, history]);

  const handleAppStateChange = useCallback(
    async (nextState: AppStateStatus) => {
      if (
        appStateRef.current.match(/inactive|background/) &&
        nextState === "active"
      ) {
        const currentDate = getTodayString();
        const storedDate = await AsyncStorage.getItem(STORAGE_KEYS.TODAY_DATE);
        if (storedDate && storedDate !== currentDate) {
          await rolloverDay(storedDate);
        }
      }
      appStateRef.current = nextState;
    },
    [todayTasks, todayDate, history]
  );

  async function rolloverDay(oldDate: string) {
    const storedTasksRaw = await AsyncStorage.getItem(STORAGE_KEYS.TODAY_TASKS);
    const storedTasks: Task[] = storedTasksRaw ? JSON.parse(storedTasksRaw) : [];
    const storedHistoryRaw = await AsyncStorage.getItem(STORAGE_KEYS.HISTORY);
    const storedHistory: DayEntry[] = storedHistoryRaw
      ? JSON.parse(storedHistoryRaw)
      : [];

    if (storedTasks.length > 0) {
      const completed = storedTasks.filter((t) => t.completed).length;
      const percent =
        storedTasks.length > 0
          ? Math.round((completed / storedTasks.length) * 100)
          : 0;
      const entry: DayEntry = {
        date: oldDate,
        tasks: storedTasks,
        completionPercent: percent,
        savedAt: new Date().toISOString(),
      };
      const exists = storedHistory.find((h) => h.date === oldDate);
      const newHistory = exists
        ? storedHistory.map((h) => (h.date === oldDate ? entry : h))
        : [entry, ...storedHistory];
      await AsyncStorage.setItem(
        STORAGE_KEYS.HISTORY,
        JSON.stringify(newHistory)
      );
      setHistory(newHistory);
    }

    const newDate = getTodayString();
    await AsyncStorage.setItem(STORAGE_KEYS.TODAY_DATE, newDate);
    await AsyncStorage.setItem(STORAGE_KEYS.TODAY_TASKS, JSON.stringify([]));
    setTodayDate(newDate);
    setTodayTasks([]);
  }

  async function loadAll() {
    try {
      const [tasksRaw, dateRaw, historyRaw, darkRaw, notifRaw, notifTimeRaw] =
        await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.TODAY_TASKS),
          AsyncStorage.getItem(STORAGE_KEYS.TODAY_DATE),
          AsyncStorage.getItem(STORAGE_KEYS.HISTORY),
          AsyncStorage.getItem(STORAGE_KEYS.DARK_MODE),
          AsyncStorage.getItem(STORAGE_KEYS.NOTIFICATIONS),
          AsyncStorage.getItem(STORAGE_KEYS.NOTIFICATION_TIME),
        ]);

      const storedDate = dateRaw || getTodayString();
      const currentDate = getTodayString();

      if (storedDate !== currentDate && dateRaw) {
        await rolloverDay(storedDate);
      } else {
        setTodayDate(storedDate);
        setTodayTasks(tasksRaw ? JSON.parse(tasksRaw) : []);
      }

      setHistory(historyRaw ? JSON.parse(historyRaw) : []);
      setDarkModeState(darkRaw === "true");
      setNotificationsEnabledState(notifRaw !== "false");
      setNotificationTimeState(notifTimeRaw || "09:00");
    } catch (e) {
    } finally {
      setLoaded(true);
    }
  }

  const persistTasks = useCallback(async (tasks: Task[]) => {
    await AsyncStorage.setItem(STORAGE_KEYS.TODAY_TASKS, JSON.stringify(tasks));
  }, []);

  const addTask = useCallback(
    (title: string) => {
      const task: Task = {
        id: genId(),
        title: title.trim(),
        completed: false,
        createdAt: new Date().toISOString(),
      };
      setTodayTasks((prev) => {
        const next = [...prev, task];
        persistTasks(next);
        return next;
      });
    },
    [persistTasks]
  );

  const toggleTask = useCallback(
    (id: string) => {
      setTodayTasks((prev) => {
        const next = prev.map((t) =>
          t.id === id ? { ...t, completed: !t.completed } : t
        );
        persistTasks(next);
        return next;
      });
    },
    [persistTasks]
  );

  const deleteTask = useCallback(
    (id: string) => {
      setTodayTasks((prev) => {
        const next = prev.filter((t) => t.id !== id);
        persistTasks(next);
        return next;
      });
    },
    [persistTasks]
  );

  const setDarkMode = useCallback(async (val: boolean) => {
    setDarkModeState(val);
    await AsyncStorage.setItem(STORAGE_KEYS.DARK_MODE, String(val));
  }, []);

  const setNotificationsEnabled = useCallback(async (val: boolean) => {
    setNotificationsEnabledState(val);
    await AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, String(val));
  }, []);

  const setNotificationTime = useCallback(async (val: string) => {
    setNotificationTimeState(val);
    await AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATION_TIME, val);
  }, []);

  const saveTodayAsHistory = useCallback(async () => {
    if (todayTasks.length === 0) return;
    const completed = todayTasks.filter((t) => t.completed).length;
    const percent = Math.round((completed / todayTasks.length) * 100);
    const entry: DayEntry = {
      date: todayDate,
      tasks: todayTasks,
      completionPercent: percent,
      savedAt: new Date().toISOString(),
    };
    const exists = history.find((h) => h.date === todayDate);
    const newHistory = exists
      ? history.map((h) => (h.date === todayDate ? entry : h))
      : [entry, ...history];
    await AsyncStorage.setItem(
      STORAGE_KEYS.HISTORY,
      JSON.stringify(newHistory)
    );
    setHistory(newHistory);
  }, [todayTasks, todayDate, history]);

  const getDayEntry = useCallback(
    (date: string) => history.find((h) => h.date === date),
    [history]
  );

  if (!loaded) return null;

  return (
    <AppContext.Provider
      value={{
        todayTasks,
        history,
        darkMode,
        notificationsEnabled,
        notificationTime,
        todayDate,
        addTask,
        toggleTask,
        deleteTask,
        setDarkMode,
        setNotificationsEnabled,
        setNotificationTime,
        getDayEntry,
        saveTodayAsHistory,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
