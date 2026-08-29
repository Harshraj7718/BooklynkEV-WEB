import { useRouter } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ApiError } from "@/api/errors";
import { Avatar, Button, ErrorState, Input, Loading, useToast } from "@/components";
import { useAuth } from "@/store/AuthContext";
import { useRiderProfile } from "@/store/RiderProfileContext";
import { useTheme } from "@/theme";
import {
  validateAddressLine,
  validateCityOrState,
  validateCountry,
  validateDateOfBirth,
  validateDrivingLicense,
  validateLegalName,
  validatePostalCode,
} from "@/utils/riderProfileValidation";

interface FormState {
  legalName: string;
  dateOfBirth: string;
  addressLine1: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  drivingLicenseNumber: string;
}

export default function EditProfileScreen() {
  const { colors, spacing, typography } = useTheme();
  const { user } = useAuth();
  const { profile, status, error, refresh, updateProfile } = useRiderProfile();
  const { show } = useToast();
  const router = useRouter();

  // Guaranteed non-null by the route gate (app/_layout.tsx only reaches
  // this screen once RiderProfileContext.status === "loaded"), but
  // `profile` starts null on first render before that effect settles —
  // fall back to empty values rather than crashing.
  const [form, setForm] = useState<FormState>(() => ({
    legalName: profile?.legal_name ?? "",
    dateOfBirth: profile?.date_of_birth ?? "",
    addressLine1: profile?.address_line1 ?? "",
    city: profile?.city ?? "",
    state: profile?.state ?? "",
    postalCode: profile?.postal_code ?? "",
    country: profile?.country ?? "India",
    drivingLicenseNumber: profile?.driving_license_number ?? "",
  }));
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate(): boolean {
    const errors: Partial<Record<keyof FormState, string>> = {};
    const nameError = validateLegalName(form.legalName);
    if (nameError) errors.legalName = nameError;
    const dobError = validateDateOfBirth(form.dateOfBirth);
    if (dobError) errors.dateOfBirth = dobError;
    const licenseError = validateDrivingLicense(form.drivingLicenseNumber);
    if (licenseError) errors.drivingLicenseNumber = licenseError;
    const line1Error = validateAddressLine(form.addressLine1);
    if (line1Error) errors.addressLine1 = line1Error;
    const cityError = validateCityOrState(form.city);
    if (cityError) errors.city = cityError;
    const stateError = validateCityOrState(form.state);
    if (stateError) errors.state = stateError;
    const postalError = validatePostalCode(form.postalCode);
    if (postalError) errors.postalCode = postalError;
    const countryError = validateCountry(form.country);
    if (countryError) errors.country = countryError;

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSave() {
    setSubmitError(null);
    if (!validate()) return;

    setSaving(true);
    try {
      await updateProfile({
        legal_name: form.legalName.trim(),
        date_of_birth: form.dateOfBirth.trim() || null,
        driving_license_number: form.drivingLicenseNumber.trim() || null,
        address_line1: form.addressLine1.trim() || null,
        city: form.city.trim() || null,
        state: form.state.trim() || null,
        postal_code: form.postalCode.trim() || null,
        country: form.country.trim() || "India",
      });
      show("Profile updated.", "success");
      router.back();
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (status === "loading" || status === "idle") {
    return <Loading fill label="Loading your profile…" />;
  }

  if (status === "error" || status === "missing") {
    return <ErrorState message={error ?? "Couldn't load your profile."} onRetry={refresh} />;
  }

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={[styles.scroll, { padding: spacing.xl, gap: spacing.lg }]}>
        <View style={[styles.photoRow, { gap: spacing.md }]}>
          <Avatar name={user?.name ?? "?"} size={72} />
          <Text style={[typography.caption, styles.flex1, { color: colors.textSecondary }]}>
            Photo upload isn&apos;t available yet — the backend doesn&apos;t currently support storing a rider
            photo.
          </Text>
        </View>

        <Text style={[typography.label, { color: colors.textSecondary }]}>Contact information</Text>
        <Input label="Email" value={user?.email ?? ""} editable={false} />
        <Input label="Phone" value={user?.phone ?? ""} editable={false} />
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          Contact support to change your email or phone — it isn&apos;t editable here yet.
        </Text>

        <Text style={[typography.label, { color: colors.textSecondary, marginTop: spacing.md }]}>
          Basic information
        </Text>
        <Input
          label="Legal name"
          value={form.legalName}
          onChangeText={(v) => update("legalName", v)}
          error={fieldErrors.legalName}
          maxLength={150}
          editable={!saving}
        />
        <Input
          label="Date of birth (optional)"
          placeholder="YYYY-MM-DD"
          value={form.dateOfBirth}
          onChangeText={(v) => update("dateOfBirth", v)}
          error={fieldErrors.dateOfBirth}
          editable={!saving}
        />

        <Text style={[typography.label, { color: colors.textSecondary, marginTop: spacing.md }]}>Address</Text>
        <Input
          label="Address line (optional)"
          value={form.addressLine1}
          onChangeText={(v) => update("addressLine1", v)}
          error={fieldErrors.addressLine1}
          maxLength={255}
          editable={!saving}
        />
        <Input
          label="City (optional)"
          value={form.city}
          onChangeText={(v) => update("city", v)}
          error={fieldErrors.city}
          maxLength={100}
          editable={!saving}
        />
        <Input
          label="State (optional)"
          value={form.state}
          onChangeText={(v) => update("state", v)}
          error={fieldErrors.state}
          maxLength={100}
          editable={!saving}
        />
        <Input
          label="Postal code (optional)"
          value={form.postalCode}
          onChangeText={(v) => update("postalCode", v)}
          error={fieldErrors.postalCode}
          maxLength={20}
          editable={!saving}
        />
        <Input
          label="Country"
          value={form.country}
          onChangeText={(v) => update("country", v)}
          error={fieldErrors.country}
          maxLength={100}
          editable={!saving}
        />

        <Text style={[typography.label, { color: colors.textSecondary, marginTop: spacing.md }]}>
          Rider details
        </Text>
        <Input
          label="Driving license number (optional)"
          value={form.drivingLicenseNumber}
          onChangeText={(v) => update("drivingLicenseNumber", v)}
          error={fieldErrors.drivingLicenseNumber}
          autoCapitalize="characters"
          maxLength={30}
          editable={!saving}
        />

        {submitError ? <Text style={[typography.caption, { color: colors.danger }]}>{submitError}</Text> : null}

        <View style={{ marginTop: spacing.md }}>
          <Button label="Save changes" onPress={handleSave} loading={saving} />
        </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  flex1: { flex: 1 },
  scroll: { flexGrow: 1 },
  photoRow: { flexDirection: "row", alignItems: "center" },
});
