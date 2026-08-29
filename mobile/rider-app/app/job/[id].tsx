import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Card, ErrorState, StatusBadge } from "@/components";
import { useAcceptJob } from "@/hooks/useAcceptJob";
import { useCompleteJob } from "@/hooks/useCompleteJob";
import { useTheme } from "@/theme";
import { formatCurrency } from "@/utils/currency";
import { getErrorMessage } from "@/utils/apiError";
import { haptics } from "@/utils/haptics";
import type { JobStatus } from "@/types/status";

function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

export default function JobDetailsScreen() {
  const { colors, radius, spacing, typography } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{
    id: string;
    jobCode?: string;
    title?: string;
    description?: string;
    pickupLocation?: string;
    dropoffLocation?: string;
    fareAmount?: string;
    status?: JobStatus;
    acceptedAt?: string;
    completedAt?: string;
  }>();

  const acceptJob = useAcceptJob();
  const completeJob = useCompleteJob();
  const [confirmingComplete, setConfirmingComplete] = useState(false);

  // No GET /api/rider/jobs/{id} exists — this screen is filled entirely
  // from the params the job card passed when tapped (same pattern as
  // vehicle and trip details, Phases 8 and 11). accept/complete mutation
  // responses are the real post-action job, so they override these
  // params for status/timestamps once a real state change happens —
  // never a locally-guessed status.
  const [status, setStatus] = useState<JobStatus | undefined>(params.status);
  const [acceptedAt, setAcceptedAt] = useState<string | null>(params.acceptedAt ?? null);
  const [completedAt, setCompletedAt] = useState<string | null>(params.completedAt ?? null);

  if (!params.id || !params.title || !status) {
    return <ErrorState message="This job link is invalid or incomplete." />;
  }

  async function handleAccept() {
    try {
      const job = await acceptJob.mutateAsync(params.id);
      setStatus(job.status);
      setAcceptedAt(job.accepted_at);
    } catch {
      // Surfaced via acceptJob.isError below.
    }
  }

  async function handleComplete() {
    try {
      const job = await completeJob.mutateAsync(params.id);
      setStatus(job.status);
      setCompletedAt(job.completed_at);
      setConfirmingComplete(false);
    } catch {
      // Surfaced via completeJob.isError below — stay put so the rider can read and retry.
    }
  }

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
      <Stack.Screen options={{ title: params.title }} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <Card>
          <View style={[styles.titleRow, { gap: spacing.sm }]}>
            <Text style={[typography.h2, { color: colors.textPrimary, flex: 1 }]}>{params.title}</Text>
            <StatusBadge status={status} />
          </View>
          <Text style={[typography.label, { color: colors.textMuted, marginTop: spacing.xs }]}>
            {params.jobCode}
          </Text>
        </Card>

        <Card>
          <Text style={[typography.label, { color: colors.textSecondary }]}>Route</Text>
          <View style={{ marginTop: spacing.md, gap: spacing.md }}>
            <RouteRow icon="ellipse" iconColor={colors.accent} label={params.pickupLocation ?? "—"} />
            <RouteRow icon="location" iconColor={colors.textMuted} label={params.dropoffLocation ?? "—"} />
          </View>
        </Card>

        <Card>
          <Text style={[typography.label, { color: colors.textSecondary }]}>Job details</Text>
          <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
            <SpecRow label="Earning" value={formatCurrency(params.fareAmount ?? "0")} />
            {acceptedAt ? <SpecRow label="Accepted" value={formatDateTime(acceptedAt)} /> : null}
            {completedAt ? <SpecRow label="Completed" value={formatDateTime(completedAt)} /> : null}
            <SpecRow label="Job ID" value={params.id} />
          </View>
          {params.description ? (
            <Text style={[typography.body, { color: colors.textPrimary, marginTop: spacing.md }]}>
              {params.description}
            </Text>
          ) : null}
          <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.md }]}>
            The backend doesn&apos;t provide separate job requirements (e.g. vehicle type, license class) beyond
            what&apos;s shown above.
          </Text>
        </Card>

        {status === "OPEN" ? (
          <>
            {acceptJob.isError ? (
              <ErrorState title="Couldn't accept this job" message={getErrorMessage(acceptJob.error)} />
            ) : null}
            <Button
              label="Accept job"
              onPress={handleAccept}
              loading={acceptJob.isPending}
              disabled={acceptJob.isPending}
            />
          </>
        ) : status === "ACCEPTED" ? (
          <>
            <Card>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                There&apos;s no separate &quot;start&quot; step on the backend — accepting a job begins it
                immediately. Complete it here when you&apos;re done, or manage it from Active job for live location.
              </Text>
            </Card>

            {completeJob.isError ? (
              <Text style={[typography.caption, { color: colors.danger }]}>{getErrorMessage(completeJob.error)}</Text>
            ) : null}

            {confirmingComplete ? (
              <Card>
                <Text style={[typography.bodyStrong, { color: colors.textPrimary }]}>Complete this job?</Text>
                <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.xs }]}>
                  This marks the job done and pays out your earning for it.
                </Text>
                <View style={[styles.confirmRow, { gap: spacing.md, marginTop: spacing.md }]}>
                  <View style={styles.flex1}>
                    <Button
                      label="Cancel"
                      variant="secondary"
                      onPress={() => setConfirmingComplete(false)}
                      disabled={completeJob.isPending}
                    />
                  </View>
                  <View style={styles.flex1}>
                    <Button label="Complete job" onPress={handleComplete} loading={completeJob.isPending} />
                  </View>
                </View>
              </Card>
            ) : (
              <Button
                label="Complete job"
                onPress={() => {
                  haptics.tap();
                  setConfirmingComplete(true);
                }}
              />
            )}

            <Button
              label="Go to active job"
              variant="outline"
              onPress={() => router.push("/trip/active")}
            />
          </>
        ) : status === "COMPLETED" ? (
          <>
            <Card style={styles.doneCard}>
              <View style={[styles.doneIcon, { backgroundColor: colors.successSurface, borderRadius: radius.lg }]}>
                <Ionicons name="checkmark-done-circle" size={40} color={colors.accent} />
              </View>
              <Text style={[typography.bodyStrong, styles.center, { color: colors.textPrimary, marginTop: spacing.sm }]}>
                This job is complete
              </Text>
            </Card>
            <Button label="View in trip history" variant="outline" onPress={() => router.push("/trip/history")} />
          </>
        ) : (
          <Card>
            <Text style={[typography.caption, styles.center, { color: colors.textMuted }]}>
              This job was cancelled.
            </Text>
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function RouteRow({ icon, iconColor, label }: { icon: "ellipse" | "location"; iconColor: string; label: string }) {
  const { colors, spacing, typography } = useTheme();
  return (
    <View style={[styles.routeRow, { gap: spacing.sm }]}>
      <Ionicons name={icon} size={10} color={iconColor} />
      <Text style={[typography.body, { color: colors.textPrimary, flex: 1 }]}>{label}</Text>
    </View>
  );
}

function SpecRow({ label, value }: { label: string; value: string }) {
  const { colors, typography } = useTheme();
  return (
    <View style={styles.specRow}>
      <Text style={[typography.caption, { color: colors.textMuted }]}>{label}</Text>
      <Text style={[typography.body, { color: colors.textPrimary }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  flex1: { flex: 1 },
  center: { textAlign: "center" },
  titleRow: { flexDirection: "row", alignItems: "center" },
  routeRow: { flexDirection: "row", alignItems: "center" },
  specRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  confirmRow: { flexDirection: "row" },
  doneCard: { alignItems: "center" },
  doneIcon: { width: 72, height: 72, alignItems: "center", justifyContent: "center" },
});
