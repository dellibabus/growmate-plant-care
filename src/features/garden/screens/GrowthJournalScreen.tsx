import { useFocusEffect, useRouter } from "expo-router";
import CalendarDays from "lucide-react-native/icons/calendar-days";
import Check from "lucide-react-native/icons/check";
import NotebookPen from "lucide-react-native/icons/notebook-pen";
import Pencil from "lucide-react-native/icons/pencil";
import Plus from "lucide-react-native/icons/plus";
import Trash2 from "lucide-react-native/icons/trash-2";
import { useCallback, useEffect, useRef, useState, type ComponentRef } from "react";
import {
  AccessibilityInfo,
  BackHandler,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppBadge, AppButton, AppCard, AppDivider, AppEmptyState, AppHeader, AppInput, AppModal, AppScreen, AppText } from "@/components";
import { AddPlantPhoto } from "@/features/garden/components/AddPlantPhoto";
import { DateAddedField } from "@/features/garden/components/DateAddedField";
import { PlantPhoto } from "@/features/garden/components/GardenPlantCards";
import { formatLocalDate, localDateValue } from "@/features/garden/data/plant-care";
import type { CollectionPlant, JournalEntry } from "@/features/garden/types";
import {
  addPlantJournalEntry,
  deletePlantJournalEntry,
  editPlantJournalEntry,
} from "@/store/garden";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

type EditorMode = "create" | { edit: JournalEntry } | null;

const isWeb = Platform.OS === "web";
const keyboardShowEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
const keyboardHideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

function JournalEntryCard({
  entry,
  onEdit,
  onDelete,
}: {
  entry: JournalEntry;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { colors } = useResolvedTheme();
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <AppCard padding={0} gap={0} radius="large" elevation="subtle" style={styles.entryCard}>
      {entry.photoUri && !imageFailed && (
        <Image
          key={entry.photoUri}
          source={{ uri: entry.photoUri }}
          resizeMode="cover"
          resizeMethod="resize"
          accessible
          accessibilityRole="image"
          accessibilityLabel={`Photo for ${entry.title}`}
          style={[styles.entryPhoto, { backgroundColor: colors.background }]}
          onError={() => setImageFailed(true)}
        />
      )}

      <View style={styles.entryBody}>
        <View style={styles.entryHeader}>
          <AppText variant="heading3" style={styles.entryTitle}>
            {entry.title}
          </AppText>
          <View style={styles.entryDateRow}>
            <CalendarDays size={14} color={colors.primary} aria-hidden />
            <AppText variant="caption" weight={600} color="primary">
              {formatLocalDate(entry.date)}
            </AppText>
          </View>
        </View>

        <AppText variant="bodySmall" color="textSecondary">
          {entry.note}
        </AppText>

        <AppDivider />

        <View style={styles.entryActions}>
          <AppButton
            useNativePressableStyle
            size="small"
            variant="ghost"
            label="Edit"
            leadingIcon={Pencil}
            onPress={onEdit}
            style={styles.entryActionBtn}
          />
          <AppButton
            useNativePressableStyle
            size="small"
            variant="ghost"
            label="Delete"
            leadingIcon={Trash2}
            onPress={onDelete}
            style={styles.entryActionBtn}
          />
        </View>
      </View>
    </AppCard>
  );
}

function JournalEntryEditor({
  userId,
  plant,
  mode,
  onClose,
}: {
  userId: string;
  plant: CollectionPlant;
  mode: Exclude<EditorMode, null>;
  onClose: () => void;
}) {
  const { colors } = useResolvedTheme();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const footerHeight = useRef(0);
  const submitting = useRef(false);

  const editing = typeof mode === "object" ? mode.edit : undefined;
  const [title, setTitle] = useState(editing?.title ?? "");
  const [note, setNote] = useState(editing?.note ?? "");
  const [photoUri, setPhotoUri] = useState<string | undefined>(editing?.photoUri);
  const [date, setDate] = useState(editing?.date ?? localDateValue());
  const [photoBusy, setPhotoBusy] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string>();
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  const keepFocusedInputVisible = useCallback(() => {
    if (isWeb) return;
    requestAnimationFrame(() => {
      const input = TextInput.State.currentlyFocusedInput();
      if (input && Keyboard.isVisible()) {
        scroll.current?.scrollResponderScrollNativeHandleToKeyboard(input, footerHeight.current + spacing[8], true);
      }
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (isWeb) return;
      setKeyboardVisible(Keyboard.isVisible());
      const show = Keyboard.addListener(keyboardShowEvent, () => setKeyboardVisible(true));
      const hide = Keyboard.addListener(keyboardHideEvent, () => setKeyboardVisible(false));
      const back = Platform.OS === "android"
        ? BackHandler.addEventListener("hardwareBackPress", () => {
            if (Keyboard.isVisible()) {
              Keyboard.dismiss();
              return true;
            }
            if (!saving) onClose();
            return true;
          })
        : undefined;

      return () => {
        show.remove();
        hide.remove();
        back?.remove();
      };
    }, [onClose, saving]),
  );

  function handleCancel() {
    if (saving) return;
    Keyboard.dismiss();
    onClose();
  }

  async function handleSave() {
    if (submitting.current || photoBusy) return;
    Keyboard.dismiss();
    setAttempted(true);
    setSaveError(undefined);

    const trimmedTitle = title.trim();
    const trimmedNote = note.trim();
    if (!trimmedTitle || !trimmedNote) return;

    submitting.current = true;
    setSaving(true);
    try {
      const saved = editing
        ? await editPlantJournalEntry(userId, plant.id, editing.id, {
            title: trimmedTitle,
            note: trimmedNote,
            photoUri,
            date,
          })
        : await addPlantJournalEntry(userId, plant.id, {
            title: trimmedTitle,
            note: trimmedNote,
            photoUri,
            date,
          });

      if (!saved) {
        setSaveError("Couldn’t save your journal entry. Please try again.");
        submitting.current = false;
        setSaving(false);
        return;
      }
      onClose();
    } catch {
      setSaveError("Couldn’t save your journal entry. Please try again.");
      submitting.current = false;
      setSaving(false);
    }
  }

  return (
    <AppScreen padded={false} safeArea={isWeb}>
      <KeyboardAvoidingView behavior={isWeb ? undefined : "padding"} style={styles.fill}>
        <SafeAreaView edges={isWeb ? [] : keyboardVisible ? ["top", "left", "right"] : undefined} style={styles.fill}>
          <AppHeader
            title={editing ? "Edit Journal Entry" : "Add Journal Entry"}
            subtitle={plant.name}
            backLabel="Back to Growth Journal"
            onBack={handleCancel}
            style={styles.header}
          />
          <ScrollView
            ref={scroll}
            style={styles.fill}
            onLayout={keepFocusedInputVisible}
            contentContainerStyle={styles.editorContent}
            contentInsetAdjustmentBehavior="never"
            automaticallyAdjustContentInsets={false}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <AddPlantPhoto uri={photoUri} disabled={saving} onChange={setPhotoUri} onBusyChange={setPhotoBusy} />

            <AppCard gap={16} elevation="subtle">
              <AppText variant="bodyMedium" weight={700} accessibilityRole="header">
                Observation details
              </AppText>
              <AppInput
                label="Entry title"
                placeholder="e.g. New leaf unfurling"
                value={title}
                onChangeText={setTitle}
                error={attempted && !title.trim() ? "Enter a title for this observation." : undefined}
                accessibilityHint="Required"
                maxLength={100}
                autoCapitalize="sentences"
                returnKeyType="next"
                onFocus={keepFocusedInputVisible}
                editable={!saving}
              />
              <AppInput
                label="Observation / notes"
                placeholder="Describe new growth, leaf color, or care notes..."
                value={note}
                onChangeText={setNote}
                error={attempted && !note.trim() ? "Enter your observation notes." : undefined}
                accessibilityHint="Required"
                maxLength={1000}
                multiline
                numberOfLines={4}
                style={styles.noteInput}
                onFocus={keepFocusedInputVisible}
                editable={!saving}
              />
            </AppCard>

            <AppCard elevation="subtle">
              <DateAddedField fieldLabel="Entry date" value={date} onChange={setDate} />
            </AppCard>
          </ScrollView>

          <View
            onLayout={(event) => { footerHeight.current = event.nativeEvent.layout.height; }}
            style={[styles.footer, { borderColor: colors.border, backgroundColor: colors.background }]}
          >
            {saveError && (
              <AppText variant="bodySmall" color="errorText" accessibilityRole="alert">
                {saveError}
              </AppText>
            )}
            <View style={styles.footerActions}>
              <AppButton
                useNativePressableStyle
                variant="outline"
                size="large"
                label="Cancel"
                disabled={saving}
                onPress={handleCancel}
                style={styles.footerBtn}
              />
              <AppButton
                useNativePressableStyle
                variant="primary"
                size="large"
                label="Save Entry"
                leadingIcon={Check}
                loading={saving}
                disabled={photoBusy}
                onPress={() => { void handleSave(); }}
                style={styles.footerBtn}
              />
            </View>
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </AppScreen>
  );
}

export function GrowthJournalScreen({ userId, plant }: { userId: string; plant: CollectionPlant }) {
  const router = useRouter();
  const { colors } = useResolvedTheme();
  const [editorMode, setEditorMode] = useState<EditorMode>(null);
  const [deleteTarget, setDeleteTarget] = useState<JournalEntry | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string>();
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) setReduceMotion(enabled);
    });
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);
    return () => {
      active = false;
      sub.remove();
    };
  }, []);

  if (editorMode) {
    return (
      <JournalEntryEditor
        key={typeof editorMode === "object" ? editorMode.edit.id : "create"}
        userId={userId}
        plant={plant}
        mode={editorMode}
        onClose={() => setEditorMode(null)}
      />
    );
  }

  const entries = plant.journal ?? [];
  const latestDate = entries[0]?.date ? formatLocalDate(entries[0].date) : "No entries yet";

  function goBackToPlantDetails() {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace({ pathname: "/plant/[id]", params: { id: plant.id } });
  }

  async function confirmDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setDeleteError(undefined);
    try {
      const removed = await deletePlantJournalEntry(userId, plant.id, deleteTarget.id);
      if (!removed) {
        setDeleteError("Couldn’t delete this entry. Please try again.");
        setDeleting(false);
        return;
      }
      setDeleteTarget(null);
      setDeleting(false);
    } catch {
      setDeleteError("Couldn’t delete this entry. Please try again.");
      setDeleting(false);
    }
  }

  return (
    <AppScreen safeArea={false} padded={false}>
      <SafeAreaView edges={["top", "left", "right"]} style={styles.fill}>
        <AppHeader
          title="Growth Journal"
          subtitle="Every little step matters."
          backLabel="Back to Plant Details"
          onBack={goBackToPlantDetails}
          style={styles.header}
        />

        <ScrollView
          style={styles.fill}
          contentContainerStyle={styles.content}
          contentInsetAdjustmentBehavior="never"
          automaticallyAdjustContentInsets={false}
          showsVerticalScrollIndicator={false}
        >
          <AppCard padding={16} gap={12} radius="large" elevation="subtle">
            <View style={styles.plantSummaryTop}>
              <PlantPhoto key={plant.photoUri} image={plant.image} photoUri={plant.photoUri} style={styles.plantThumb} />
              <View style={styles.plantMeta}>
                <AppText variant="heading3" numberOfLines={2} accessibilityRole="header">
                  {plant.name}
                </AppText>
                {!!plant.botanicalName && (
                  <AppText variant="caption" color="textSecondary" numberOfLines={1} style={styles.scientific}>
                    {plant.botanicalName}
                  </AppText>
                )}
                <View style={styles.summaryBadges}>
                  <AppBadge
                    label={`${entries.length} ${entries.length === 1 ? "entry" : "entries"}`}
                    status={entries.length > 0 ? "success" : "neutral"}
                  />
                </View>
              </View>
            </View>
            <AppDivider />
            <View style={styles.latestRow}>
              <AppText variant="caption" color="textSecondary">Latest entry</AppText>
              <AppText variant="caption" weight={700} color="textPrimary">{latestDate}</AppText>
            </View>
          </AppCard>

          {entries.length === 0 ? (
            <AppCard padding={24} radius="large" elevation="subtle">
              <AppEmptyState
                icon={NotebookPen}
                title="No journal entries yet"
                message="Record observations, notes, and photos to track how this plant grows."
                action={{
                  label: "Add Journal Entry",
                  onPress: () => setEditorMode("create"),
                  variant: "primary",
                  useNativePressableStyle: true,
                }}
              />
            </AppCard>
          ) : (
            <View style={styles.timeline}>
              {entries.map((entry) => (
                <JournalEntryCard
                  key={entry.id}
                  entry={entry}
                  onEdit={() => setEditorMode({ edit: entry })}
                  onDelete={() => {
                    setDeleteError(undefined);
                    setDeleteTarget(entry);
                  }}
                />
              ))}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>

      <SafeAreaView edges={["bottom", "left", "right"]} style={{ backgroundColor: colors.background }}>
        <View style={[styles.footer, { borderColor: colors.border, backgroundColor: colors.background }]}>
          <AppButton
            useNativePressableStyle
            fullWidth
            size="large"
            variant="primary"
            label="Add Journal Entry"
            leadingIcon={Plus}
            onPress={() => setEditorMode("create")}
          />
        </View>
      </SafeAreaView>

      {deleteTarget && (
        <AppModal
          visible
          title="Delete journal entry?"
          description={`Remove “${deleteTarget.title}” from ${plant.name}’s Growth Journal?`}
          onClose={() => { if (!deleting) setDeleteTarget(null); }}
          closeOnBackdrop={!deleting}
          keyboardAware={false}
          animationType={reduceMotion ? "none" : "fade"}
          footer={
            <View style={styles.modalActions}>
              <AppButton
                useNativePressableStyle
                variant="secondary"
                label="Cancel"
                disabled={deleting}
                onPress={() => setDeleteTarget(null)}
                style={styles.modalBtn}
              />
              <AppButton
                useNativePressableStyle
                variant="primary"
                label="Delete"
                leadingIcon={Trash2}
                loading={deleting}
                onPress={() => { void confirmDelete(); }}
                style={[styles.modalBtn, { backgroundColor: colors.errorText, borderColor: colors.errorText }]}
              />
            </View>
          }
        >
          {deleteError && (
            <AppText variant="bodySmall" color="errorText" accessibilityRole="alert">
              {deleteError}
            </AppText>
          )}
        </AppModal>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { width: "100%", maxWidth: layout.formMaxWidth, alignSelf: "center" },
  content: {
    width: "100%",
    maxWidth: layout.formMaxWidth,
    alignSelf: "center",
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing[8],
    paddingBottom: spacing[24],
    gap: spacing[16],
  },
  editorContent: {
    width: "100%",
    maxWidth: layout.formMaxWidth,
    alignSelf: "center",
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing[8],
    paddingBottom: spacing[24],
    gap: spacing[16],
  },
  plantSummaryTop: { flexDirection: "row", alignItems: "center", gap: spacing[12] },
  plantThumb: { width: spacing[64], height: spacing[64], borderRadius: radii.medium, flexShrink: 0 },
  plantMeta: { flex: 1, minWidth: 0, gap: spacing[4] },
  scientific: { fontStyle: "italic" },
  summaryBadges: { flexDirection: "row", flexWrap: "wrap", gap: spacing[8], marginTop: 2 },
  latestRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing[8] },
  timeline: { gap: spacing[12] },
  entryCard: { overflow: "hidden" },
  entryPhoto: { width: "100%", aspectRatio: 1.6, maxHeight: 220 },
  entryBody: { padding: spacing[16], gap: spacing[8] },
  entryHeader: { gap: spacing[4] },
  entryTitle: { flexShrink: 1 },
  entryDateRow: { flexDirection: "row", alignItems: "center", gap: spacing[4] },
  entryActions: { flexDirection: "row", gap: spacing[8] },
  entryActionBtn: { flex: 1, minHeight: layout.minTouchTarget },
  noteInput: { minHeight: 104, textAlignVertical: "top" },
  footer: {
    width: "100%",
    maxWidth: layout.formMaxWidth,
    alignSelf: "center",
    borderTopWidth: 1,
    gap: spacing[8],
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingVertical: spacing[12],
  },
  footerActions: { flexDirection: "row", gap: spacing[12] },
  footerBtn: { flex: 1 },
  modalActions: { flexDirection: "row", gap: spacing[12] },
  modalBtn: { flex: 1 },
});
