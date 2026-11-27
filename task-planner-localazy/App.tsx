import { useRef, useState, useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import {
  Alert,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  Modal,
  AppState,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { i18nReady } from "./src/i18n";
import { supportedLanguages } from "./src/i18n/resources";
import {
  getPreferenceLanguage,
  readLanguagePreference,
  writeLanguagePreference,
  type LanguagePreference,
} from "./src/i18n/languagePreference";

type Category = "personal" | "work";
type Task = {
  id: string;
  title: string;
  category: Category;
  completed: boolean;
};
type Filter = "all" | "open" | "completed";
const initialTasks: Task[] = [
  {
    id: "1",
    title: "Den Tag in Ruhe planen",
    category: "personal",
    completed: true,
  },
  {
    id: "2",
    title: "Entwurf für das Projekt prüfen",
    category: "work",
    completed: false,
  },
  {
    id: "3",
    title: "Eine Runde spazieren gehen",
    category: "personal",
    completed: false,
  },
  {
    id: "4",
    title: "Ideen für morgen aufschreiben",
    category: "personal",
    completed: false,
  },
];
const categories: Category[] = ["personal", "work"];
const filters: Filter[] = ["all", "open", "completed"];
const taskKey = (task: Task) => task.id;

export default function App() {
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );

  useEffect(() => {
    let active = true;

    i18nReady.then(
      () => {
        if (active) setStatus("ready");
      },
      (error) => {
        console.error("Failed to initialize translations", error);
        if (active) setStatus("error");
      },
    );

    return () => {
      active = false;
    };
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {status === "ready" ? (
        <Planner />
      ) : (
        <SafeAreaView style={styles.safe}>
          {status === "error" && (
            <Text>Die App konnte nicht gestartet werden.</Text>
          )}
        </SafeAreaView>
      )}
    </SafeAreaProvider>
  );
}

function Planner() {
  const [tasks, setTasks] = useState(initialTasks);
  const [filter, setFilter] = useState<Filter>("all");
  const [draft, setDraft] = useState("");
  const [category, setCategory] = useState<Category>("personal");
  const nextId = useRef(5);
  const completed = tasks.filter((task) => task.completed).length;
  const remaining = tasks.length - completed;
  const visibleTasks = tasks.filter(
    (task) =>
      filter === "all" ||
      (filter === "completed" ? task.completed : !task.completed),
  );
  const progress = tasks.length ? completed / tasks.length : 0;
  const canAdd = draft.trim().length > 0;
  const { t, i18n } = useTranslation();

  const direction = i18n.dir(i18n.resolvedLanguage ?? i18n.language);
  const userName = "Alex";
  const emptyState =
    tasks.length === 0
      ? "empty.noTasks"
      : filter === "completed"
        ? "empty.noCompleted"
        : "empty.allCompleted";
  const [languagePickerOpen, setLanguagePickerOpen] = useState(false);
  const [languagePreference, setLanguagePreference] =
    useState<LanguagePreference | null>(null);
  const [savingLanguage, setSavingLanguage] = useState(false);

  useEffect(() => {
    let active = true;

    readLanguagePreference().then((preference) => {
      if (active) setLanguagePreference(preference);
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (languagePreference?.mode !== "system") return;

    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") return;

      const language = getPreferenceLanguage(languagePreference);

      if (language !== i18n.language) {
        void i18n.changeLanguage(language).catch((error) => {
          console.error("Could not refresh the app language", error);
        });
      }
    });

    return () => {
      subscription.remove();
    };
  }, [languagePreference, i18n]);

  function addTask() {
    const title = draft.trim();
    if (!title) return;
    const id = String(nextId.current++);
    setTasks((current) => [
      ...current,
      { id, title, category, completed: false },
    ]);
    setDraft("");
    setFilter("all");
    Keyboard.dismiss();
  }

  function toggleTask(id: string) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    );
  }

  function confirmDelete(task: Task) {
    Alert.alert(
      t("tasks.deleteTitle"),
      t("tasks.deleteMessage", { title: task.title }),
      [
        { text: t("actions.cancel"), style: "cancel" },
        {
          text: t("actions.delete"),
          style: "destructive",
          onPress: () =>
            setTasks((current) =>
              current.filter((item) => item.id !== task.id),
            ),
        },
      ],
    );
  }

  async function selectLanguage(preference: LanguagePreference) {
    if (savingLanguage) return;

    setSavingLanguage(true);

    try {
      await writeLanguagePreference(preference);
      setLanguagePreference(preference);

      await i18n.changeLanguage(getPreferenceLanguage(preference));

      setLanguagePickerOpen(false);
    } catch (error) {
      console.error("Could not apply the language preference", error);

      Alert.alert(
        t("languageSettings.saveErrorTitle"),
        t("languageSettings.saveErrorMessage"),
      );
    } finally {
      setSavingLanguage(false);
    }
  }

  return (
    <SafeAreaView style={[styles.safe, { direction }]}>
      <Modal
        visible={languagePickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!savingLanguage) setLanguagePickerOpen(false);
        }}
      >
        <View style={[styles.modalBackdrop, { direction }]}>
          <View style={styles.languageDialog} accessibilityViewIsModal>
            <Text style={styles.sectionHeading}>
              {t("languageSettings.title")}
            </Text>

            <Pressable
              accessibilityRole="radio"
              accessibilityState={{
                checked: languagePreference?.mode === "system",
                disabled: savingLanguage,
              }}
              disabled={savingLanguage}
              onPress={() => void selectLanguage({ mode: "system" })}
              style={styles.languageOption}
            >
              <Text style={styles.taskTitle}>
                {t("languageSettings.system")}
                {languagePreference?.mode === "system" ? " ✓" : ""}
              </Text>
            </Pressable>

            {supportedLanguages.map((language) => {
              const selected =
                languagePreference?.mode === "manual" &&
                languagePreference.language === language;

              return (
                <Pressable
                  key={language}
                  accessibilityRole="radio"
                  accessibilityState={{
                    checked: selected,
                    disabled: savingLanguage,
                  }}
                  disabled={savingLanguage}
                  onPress={() =>
                    void selectLanguage({ mode: "manual", language })
                  }
                  style={styles.languageOption}
                >
                  <Text style={styles.taskTitle}>
                    {t(`languages.${language}`)}
                    {selected ? " ✓" : ""}
                  </Text>
                </Pressable>
              );
            })}

            <Pressable
              accessibilityRole="button"
              disabled={savingLanguage}
              onPress={() => setLanguagePickerOpen(false)}
              style={styles.languageOption}
            >
              <Text style={styles.filterText}>{t("actions.cancel")}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={styles.topbar}>
          <View style={styles.brand}>
            <View style={styles.brandMark}>
              <Text style={styles.brandGlyph}>✓</Text>
            </View>
            <Text style={styles.brandName}>klar.</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("languageSettings.accessibilityLabel")}
            disabled={languagePreference === null || savingLanguage}
            onPress={() => setLanguagePickerOpen(true)}
            style={styles.language}
          >
            <Text style={styles.languageText}>
              {languagePreference?.mode === "manual"
                ? t(`languages.${languagePreference.language}`)
                : t("languageSettings.system")}
            </Text>
          </Pressable>
        </View>
        <FlatList
          data={visibleTasks}
          keyExtractor={taskKey}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            <View>
              <Text style={styles.eyebrow}>{t("tagline")}</Text>
              <Text style={styles.heading}>
                {t("greeting", { name: userName })}
              </Text>
              <Text style={styles.subtitle}>{t("subtitle")}</Text>
              <View style={styles.summary}>
                <View style={styles.summaryTop}>
                  <Text style={styles.summaryLabel}>{t("summary.label")}</Text>
                  <Text style={styles.sun}>✳</Text>
                </View>
                <Text style={styles.summaryNumber}>
                  {remaining}
                  <Text style={styles.summaryUnit}>
                    {" "}
                    {t("tasks.remaining", { count: remaining })}
                  </Text>
                </Text>
                <View
                  accessibilityRole="progressbar"
                  accessibilityLabel={t("summary.accessibilityLabel")}
                  accessibilityValue={{
                    min: 0,
                    max: tasks.length || 1,
                    now: completed,
                  }}
                  style={styles.progressTrack}
                >
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${progress * 100}%` },
                    ]}
                  />
                </View>
                <Text style={styles.progressCaption}>
                  {t("tasks.progress", { completed, total: tasks.length })}
                </Text>
              </View>
              <View style={styles.sectionTitle}>
                <Text style={styles.sectionHeading}>{t("tasks.heading")}</Text>
                <Text style={styles.total}>{tasks.length}</Text>
              </View>
              <View style={styles.filters} accessibilityRole="tablist">
                {filters.map((item) => (
                  <Pressable
                    key={item}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: filter === item }}
                    onPress={() => setFilter(item)}
                    style={({ pressed }) => [
                      styles.filter,
                      filter === item && styles.filterActive,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        filter === item && styles.filterTextActive,
                      ]}
                    >
                      {t(`filters.${item}`)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.task}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityLabel={item.title}
                accessibilityState={{ checked: item.completed }}
                onPress={() => toggleTask(item.id)}
                style={styles.taskToggle}
              >
                <View
                  style={[
                    styles.checkbox,
                    item.completed && styles.checkboxDone,
                  ]}
                >
                  <Text style={styles.check}>{item.completed ? "✓" : ""}</Text>
                </View>
                <View style={styles.taskCopy}>
                  <Text
                    style={[
                      styles.taskTitle,
                      item.completed && styles.taskDone,
                    ]}
                  >
                    {item.title}
                  </Text>
                  <Text style={styles.category}>
                    {t(`categories.${item.category}`)}
                  </Text>
                </View>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("tasks.deleteAccessibility", {
                  title: item.title,
                })}
                onPress={() => confirmDelete(item)}
                style={({ pressed }) => [
                  styles.deleteButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.deleteGlyph}>×</Text>
              </Pressable>
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyGlyph}>✓</Text>
              <Text style={styles.emptyTitle}>{t(`${emptyState}.title`)}</Text>
              <Text style={styles.emptyCopy}>
                {t(`${emptyState}.description`)}
              </Text>
            </View>
          }
          ListFooterComponent={
            <Text style={styles.footerNote}>{t("footer")}</Text>
          }
        />
        <View style={styles.composer}>
          <Text style={styles.composerLabel}>{t("composer.heading")}</Text>
          <View
            style={styles.categoryPicker}
            accessibilityRole="radiogroup"
            accessibilityLabel={t("composer.categoryAccessibility")}
          >
            <Text style={styles.categoryLabel}>{t("composer.category")}</Text>
            {categories.map((item) => (
              <Pressable
                key={item}
                accessibilityRole="radio"
                accessibilityState={{ checked: category === item }}
                onPress={() => setCategory(item)}
                style={({ pressed }) => [
                  styles.categoryOption,
                  category === item && styles.categorySelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.categoryOptionText,
                    category === item && styles.categorySelectedText,
                  ]}
                >
                  {t(`categories.${item}`)}
                </Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.inputRow}>
            <TextInput
              accessibilityLabel={t("composer.inputAccessibility")}
              value={draft}
              onChangeText={setDraft}
              placeholder={t("composer.placeholder")}
              placeholderTextColor="#77796E"
              maxLength={160}
              returnKeyType="done"
              onSubmitEditing={addTask}
              style={styles.input}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("composer.addAccessibility")}
              accessibilityState={{ disabled: !canAdd }}
              disabled={!canAdd}
              onPress={addTask}
              style={({ pressed }) => [
                styles.addButton,
                !canAdd && styles.addDisabled,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.addGlyph}>+</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safe: { flex: 1, backgroundColor: "#F7F7F2" },
  topbar: {
    paddingHorizontal: 24,
    paddingVertical: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 9 },
  brandMark: {
    width: 29,
    height: 29,
    borderRadius: 9,
    backgroundColor: "#294D3F",
    alignItems: "center",
    justifyContent: "center",
  },
  brandGlyph: { color: "#FFFFFF", fontSize: 19, fontWeight: "700" },
  brandName: {
    color: "#243D32",
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -1.4,
  },
  language: {
    borderWidth: 1,
    borderColor: "#DDDFD5",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  languageText: { fontSize: 12, fontWeight: "600", color: "#526052" },
  list: { paddingHorizontal: 24, paddingBottom: 16, flexGrow: 1 },
  eyebrow: {
    color: "#626C5C",
    fontSize: 10,
    letterSpacing: 2,
    fontWeight: "700",
    marginTop: 18,
    marginBottom: 9,
  },
  heading: {
    fontSize: 38,
    color: "#223C30",
    fontWeight: "700",
    letterSpacing: -1.6,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 23,
    color: "#71766B",
    marginTop: 7,
    marginBottom: 25,
  },
  summary: {
    backgroundColor: "#E8EEDC",
    borderRadius: 24,
    padding: 22,
    marginBottom: 30,
  },
  summaryTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  summaryLabel: { color: "#4D6143", fontSize: 12, fontWeight: "600", flex: 1 },
  sun: { color: "#526B36", fontSize: 30 },
  summaryNumber: {
    color: "#29452E",
    fontSize: 44,
    fontWeight: "600",
    marginTop: 8,
    marginBottom: 20,
  },
  summaryUnit: { fontSize: 17, fontWeight: "500" },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: "#D1DDC0",
    overflow: "hidden",
  },
  progressFill: { height: 6, borderRadius: 3, backgroundColor: "#587746" },
  progressCaption: { fontSize: 11, color: "#526347", marginTop: 9 },
  sectionTitle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  sectionHeading: {
    fontSize: 21,
    color: "#263D31",
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  total: {
    color: "#65705D",
    backgroundColor: "#E8EBE1",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    fontSize: 11,
    fontWeight: "700",
  },
  filters: { flexDirection: "row", gap: 7, marginBottom: 18 },
  filter: {
    paddingHorizontal: 18,
    minHeight: 44,
    justifyContent: "center",
    borderRadius: 22,
  },
  filterActive: { backgroundColor: "#294D3F" },
  filterText: { color: "#687263", fontWeight: "600", fontSize: 13 },
  filterTextActive: { color: "#FFFFFF" },
  task: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EBEDE5",
    borderRadius: 18,
    marginBottom: 10,
    paddingStart: 15,
    paddingEnd: 4,
    paddingVertical: 12,
  },
  taskToggle: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    minHeight: 48,
  },
  checkbox: {
    width: 25,
    height: 25,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: "#C6CDBE",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxDone: { backgroundColor: "#E5EDDD", borderColor: "#E5EDDD" },
  check: { color: "#527043", fontSize: 16, fontWeight: "700" },
  taskCopy: { flex: 1, gap: 6 },
  taskTitle: {
    color: "#303E33",
    fontSize: 14,
    lineHeight: 21,
    fontWeight: "500",
  },
  taskDone: { color: "#788174", textDecorationLine: "line-through" },
  category: { color: "#757E70", fontSize: 11 },
  deleteButton: {
    minWidth: 44,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteGlyph: { color: "#798173", fontSize: 23 },
  empty: {
    alignItems: "center",
    paddingVertical: 35,
    paddingHorizontal: 18,
    gap: 12,
  },
  emptyGlyph: { color: "#587746", fontSize: 32 },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: "#294D3F",
    textAlign: "center",
  },
  emptyCopy: { color: "#71766B", textAlign: "center", lineHeight: 22 },
  footerNote: {
    textAlign: "center",
    color: "#777F70",
    fontSize: 11,
    paddingVertical: 23,
  },
  composer: {
    paddingHorizontal: 24,
    paddingTop: 15,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderColor: "#E4E7DC",
    backgroundColor: "#F7F7F2",
  },
  composerLabel: {
    fontSize: 9,
    color: "#687460",
    letterSpacing: 1.5,
    fontWeight: "700",
    marginBottom: 10,
  },
  categoryPicker: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  categoryLabel: { color: "#687460", fontSize: 12, marginEnd: 4 },
  categoryOption: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#DDE3D5",
  },
  categorySelected: { backgroundColor: "#E8EEDC", borderColor: "#587746" },
  categoryOptionText: { color: "#687263", fontSize: 12, fontWeight: "600" },
  categorySelectedText: { color: "#294D3F" },
  inputRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  input: {
    flex: 1,
    minHeight: 52,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E0E5D7",
    borderRadius: 16,
    paddingHorizontal: 15,
    color: "#263D31",
    fontSize: 14,
  },
  addButton: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#294D3F",
  },
  addDisabled: { backgroundColor: "#B2BDAA" },
  addGlyph: { color: "#FFFFFF", fontSize: 29 },
  pressed: { opacity: 0.65 },
  modalBackdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "rgba(0, 0, 0, 0.35)",
  },
  languageDialog: {
    width: "100%",
    maxWidth: 420,
    borderRadius: 20,
    padding: 20,
    gap: 12,
    backgroundColor: "#F7F7F2",
  },
  languageOption: {
    minHeight: 48,
    justifyContent: "center",
    paddingVertical: 12,
  },
});
