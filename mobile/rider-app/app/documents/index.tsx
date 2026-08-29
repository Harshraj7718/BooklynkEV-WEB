import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Image, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { listKycDocuments, submitKycDocument } from "@/api/kyc";
import { ApiError } from "@/api/errors";
import { BottomSheet, Button, Card, EmptyState, ErrorState, Loading, StatusBadge, useToast } from "@/components";
import { useRiderProfile } from "@/store/RiderProfileContext";
import { useTheme } from "@/theme";
import { KYC_DOCUMENT_TYPES, type KycDocument, type KycDocumentType } from "@/types/kyc";
import type { KycStatus } from "@/types/status";
import {
  captureDocumentWithCamera,
  DocumentPickerError,
  pickDocumentFromLibrary,
  validatePickedDocument,
  type PickedDocument,
} from "@/utils/documentPicker";

const REQUIRED_TYPES: readonly KycDocumentType[] = ["DRIVING_LICENSE", "AADHAAR"];

const DOCUMENT_TYPE_LABELS: Record<KycDocumentType, string> = {
  DRIVING_LICENSE: "Driving license",
  AADHAAR: "Identity document (Aadhaar)",
  PAN: "PAN card",
  VEHICLE_INSURANCE: "Vehicle insurance",
  OTHER: "Other document",
};

const KYC_STATUS_HELP: Record<KycStatus, string> = {
  NOT_STARTED: "Submit your driving license and an identity document below to begin verification.",
  PENDING: "Your documents are under review. This can take a few days.",
  VERIFIED: "Your identity is verified.",
  REJECTED: "A submitted document was rejected. Review it below and re-upload.",
};

/** Most recent document per type, for the per-type status/action row. */
function latestByType(documents: KycDocument[]): Partial<Record<KycDocumentType, KycDocument>> {
  const result: Partial<Record<KycDocumentType, KycDocument>> = {};
  for (const doc of documents) {
    const current = result[doc.document_type];
    if (!current || new Date(doc.created_at).getTime() > new Date(current.created_at).getTime()) {
      result[doc.document_type] = doc;
    }
  }
  return result;
}

function formatFileSize(bytes: number | null): string {
  if (bytes == null) return "";
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function DocumentsScreen() {
  const { colors, spacing, typography } = useTheme();
  const { show } = useToast();
  const { profile, refresh: refreshProfile } = useRiderProfile();

  const [documents, setDocuments] = useState<KycDocument[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [activeType, setActiveType] = useState<KycDocumentType | null>(null);
  const [pickedDoc, setPickedDoc] = useState<PickedDocument | null>(null);
  const [pickError, setPickError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const load = useCallback(() => {
    return listKycDocuments()
      .then((page) => {
        setDocuments(page.items);
        setLoadError(null);
      })
      .catch((err: unknown) => {
        setLoadError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Same "Tabs/Stack screens don't reliably remount on revisit" gap
  // fixed elsewhere since Phase 7 — submitting a document then coming
  // back to this screen should reflect its real status without a
  // manual pull-to-refresh.
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }
      load();
    }, [load]),
  );

  async function handleRefresh() {
    setIsRefreshing(true);
    try {
      await load();
    } finally {
      setIsRefreshing(false);
    }
  }

  const latest = useMemo(() => (documents ? latestByType(documents) : {}), [documents]);

  function openSheetFor(type: KycDocumentType) {
    setActiveType(type);
    setPickedDoc(null);
    setPickError(null);
    setSubmitError(null);
    setUploadProgress(null);
  }

  function closeSheet() {
    if (submitting) return;
    // Dropping the reference here is the whole point — nothing about
    // this pick is written anywhere else, so closing without submitting
    // leaves no trace beyond Expo's own temporary picker cache.
    setActiveType(null);
    setPickedDoc(null);
    setPickError(null);
    setSubmitError(null);
  }

  async function handlePick(source: "library" | "camera") {
    setPickError(null);
    try {
      const result = source === "library" ? await pickDocumentFromLibrary() : await captureDocumentWithCamera();
      if (!result) return; // user cancelled
      const validationError = validatePickedDocument(result);
      if (validationError) {
        setPickError(validationError);
        return;
      }
      // Deferred to its own tick so the chooser BottomSheet's close and
      // the preview BottomSheet's open land in separate commits — see
      // the comment above the BottomSheet pair in the JSX below.
      setTimeout(() => setPickedDoc(result), 50);
    } catch (err) {
      setPickError(err instanceof DocumentPickerError ? err.message : "Couldn't open the picker. Please try again.");
    }
  }

  async function handleSubmit() {
    if (!activeType || !pickedDoc) return;
    setSubmitting(true);
    setSubmitError(null);
    setUploadProgress(0);
    try {
      // No real file-upload endpoint exists on the backend yet (see
      // src/types/kyc.ts) — `file_reference` is a descriptive string
      // only. The picked image's bytes are never transmitted or stored
      // anywhere, on-device or server-side, beyond this screen's local
      // preview state, which is cleared right after this call settles.
      await submitKycDocument(
        { document_type: activeType, file_reference: `local://${pickedDoc.fileName}` },
        setUploadProgress,
      );
      // Neither of these returns a promise worth awaiting — both just
      // kick off state updates (a re-fetch here, a status flip in
      // RiderProfileContext) that flow back through as reactive
      // re-renders once they resolve.
      refreshProfile();
      load();
      closeSheet();
      // Deferred to its own tick, after the BottomSheet's Modal has
      // actually unmounted, rather than opening the Toast's Modal in the
      // same commit as the sheet's close — react-native-web's Modal
      // (a DOM portal on web; a real native view on iOS/Android, where
      // this race can't occur) can throw a spurious removeChild error
      // when two Modal instances mount/unmount in the same commit.
      setTimeout(() => show("Document submitted for review.", "success"), 50);
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
      setUploadProgress(null);
    }
  }

  if (!profile) return <Loading fill label="Loading your profile…" />;

  if (documents === null && !loadError) {
    return <Loading fill label="Loading your documents…" />;
  }
  if (loadError) {
    return <ErrorState message={loadError} onRetry={load} />;
  }

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
      <ScrollView
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={colors.accent} />
        }
      >
        <Card>
          <Text style={[typography.label, { color: colors.textSecondary }]}>KYC status</Text>
          <View style={{ marginTop: spacing.xs }}>
            <StatusBadge status={profile.kyc_status} />
          </View>
          <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.sm }]}>
            {KYC_STATUS_HELP[profile.kyc_status]}
          </Text>
        </Card>

        <View style={{ gap: spacing.sm }}>
          <Text style={[typography.h2, { color: colors.textPrimary }]}>Required documents</Text>
          {KYC_DOCUMENT_TYPES.map((type) => {
            const doc = latest[type];
            const required = REQUIRED_TYPES.includes(type);
            const actionLabel = !doc ? "Upload" : doc.status === "REJECTED" ? "Re-upload" : "Replace";
            const actionVariant = doc?.status === "REJECTED" ? "primary" : "outline";

            return (
              <Card key={type}>
                <View style={[styles.docRow, { gap: spacing.md }]}>
                  <View style={styles.flex1}>
                    <Text style={[typography.bodyStrong, { color: colors.textPrimary }]}>
                      {DOCUMENT_TYPE_LABELS[type]}
                    </Text>
                    <Text style={[typography.caption, { color: colors.textMuted }]}>
                      {required ? "Required" : "Optional"}
                    </Text>
                  </View>
                  {doc ? <StatusBadge status={doc.status} /> : <Text style={[typography.caption, { color: colors.textMuted }]}>Not submitted</Text>}
                </View>
                {doc?.status === "REJECTED" ? (
                  <Text style={[typography.caption, { color: colors.danger, marginTop: spacing.xs }]}>
                    This document was rejected. Please re-upload a clear, valid copy.
                  </Text>
                ) : null}
                <View style={{ marginTop: spacing.md }}>
                  <Button
                    label={actionLabel}
                    variant={actionVariant}
                    fullWidth={false}
                    onPress={() => openSheetFor(type)}
                  />
                </View>
              </Card>
            );
          })}
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            Profile photo isn&apos;t a supported KYC document type on the backend yet — only the document types
            above can be submitted.
          </Text>
        </View>

        <View style={{ gap: spacing.sm }}>
          <Text style={[typography.h2, { color: colors.textPrimary }]}>Submission history</Text>
          {documents && documents.length > 0 ? (
            <Card style={{ padding: 0 }}>
              {documents.map((doc, i) => (
                <View key={doc.id}>
                  {i > 0 ? <View style={[styles.divider, { backgroundColor: colors.border }]} /> : null}
                  <View style={[styles.historyRow, { padding: spacing.lg, gap: spacing.md }]}>
                    <View style={styles.flex1}>
                      <Text style={[typography.body, { color: colors.textPrimary }]}>
                        {DOCUMENT_TYPE_LABELS[doc.document_type]}
                      </Text>
                      <Text style={[typography.caption, { color: colors.textMuted }]}>
                        {new Date(doc.created_at).toLocaleDateString()}
                      </Text>
                    </View>
                    <StatusBadge status={doc.status} />
                  </View>
                </View>
              ))}
            </Card>
          ) : (
            <EmptyState title="No documents submitted yet" description="Submit one above to begin verification." />
          )}
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            Past submissions show status only — the original image isn&apos;t kept anywhere once submitted, on this
            device or on the server, beyond the metadata above.
          </Text>
        </View>
      </ScrollView>

      {/*
        Two separate BottomSheet/Modal instances, not one Modal whose
        children swap between "chooser" and "preview" — react-native-web
        renders Modal as a DOM portal, and reconciling a completely
        different child tree in place while that portal is open can throw
        a spurious "removeChild" error (a web-only quirk; on iOS/Android
        Modal is a real native view with no DOM involved, so this
        structure is stricter than native strictly needs, but it's the
        version verified not to crash on web).
      */}
      <BottomSheet visible={activeType !== null && !pickedDoc} onClose={closeSheet}>
        {activeType ? (
          <View style={{ gap: spacing.md }}>
            <Text style={[typography.h2, { color: colors.textPrimary }]}>{DOCUMENT_TYPE_LABELS[activeType]}</Text>
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              Take a clear photo or choose an existing image of this document.
            </Text>
            {pickError ? <Text style={[typography.caption, { color: colors.danger }]}>{pickError}</Text> : null}
            <Button label="Take photo" onPress={() => handlePick("camera")} />
            <Button label="Choose from library" variant="secondary" onPress={() => handlePick("library")} />
            <Button label="Cancel" variant="ghost" onPress={closeSheet} />
          </View>
        ) : null}
      </BottomSheet>

      <BottomSheet visible={activeType !== null && pickedDoc !== null} onClose={closeSheet}>
        {activeType && pickedDoc ? (
          <View style={{ gap: spacing.md }}>
            <Text style={[typography.h2, { color: colors.textPrimary }]}>{DOCUMENT_TYPE_LABELS[activeType]}</Text>
            <Image source={{ uri: pickedDoc.uri }} style={styles.preview} resizeMode="cover" />
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              {pickedDoc.fileName}
              {pickedDoc.fileSizeBytes != null ? ` · ${formatFileSize(pickedDoc.fileSizeBytes)}` : ""}
            </Text>
            {submitError ? <Text style={[typography.caption, { color: colors.danger }]}>{submitError}</Text> : null}
            {uploadProgress != null ? (
              <Text style={[typography.caption, { color: colors.textMuted }]}>Uploading… {uploadProgress}%</Text>
            ) : null}
            <Button label="Submit" onPress={handleSubmit} loading={submitting} />
            <Button
              label="Choose a different file"
              variant="secondary"
              onPress={() => setTimeout(() => setPickedDoc(null), 50)}
              disabled={submitting}
            />
            <Button label="Cancel" variant="ghost" onPress={closeSheet} disabled={submitting} />
          </View>
        ) : null}
      </BottomSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  flex1: { flex: 1 },
  docRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" },
  historyRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  divider: { height: StyleSheet.hairlineWidth },
  preview: { width: "100%", height: 200, borderRadius: 12 },
});
