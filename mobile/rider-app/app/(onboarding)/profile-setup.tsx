import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ApiError } from "@/api/errors";
import { Avatar, Button, Input } from "@/components";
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

/**
 * Six onboarding "screens" (Welcome is its own route — see welcome.tsx)
 * implemented as steps within this one route, not five separate route
 * files: Phase 2 already fixed the route tree at "(onboarding)/profile-setup"
 * and there is exactly one backend endpoint (POST /api/rider/profile) to
 * submit to at the end, so a single-route wizard maps onto it more
 * directly than five independently-navigable URLs would.
 */
type StepId = "basic" | "contact" | "address" | "photo" | "details";
const STEPS: { id: StepId; title: string }[] = [
  { id: "basic", title: "Basic information" },
  { id: "contact", title: "Contact information" },
  { id: "address", title: "Address" },
  { id: "photo", title: "Profile photo" },
  { id: "details", title: "Rider details" },
];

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

const INITIAL_STATE: FormState = {
  legalName: "",
  dateOfBirth: "",
  addressLine1: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
  drivingLicenseNumber: "",
};

export default function OnboardingProfileScreen() {
  const { colors, spacing, typography } = useTheme();
  const { user } = useAuth();
  const { createProfile } = useRiderProfile();

  const [stepIndex, setStepIndex] = useState(0);
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const step = STEPS[stepIndex];
  const isLastStep = stepIndex === STEPS.length - 1;

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validateCurrentStep(): boolean {
    const errors: Partial<Record<keyof FormState, string>> = {};

    if (step.id === "basic") {
      const nameError = validateLegalName(form.legalName);
      if (nameError) errors.legalName = nameError;
      const dobError = validateDateOfBirth(form.dateOfBirth);
      if (dobError) errors.dateOfBirth = dobError;
    }

    if (step.id === "address") {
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
    }

    if (step.id === "details") {
      const licenseError = validateDrivingLicense(form.drivingLicenseNumber);
      if (licenseError) errors.drivingLicenseNumber = licenseError;
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleNext() {
    setSubmitError(null);
    if (!validateCurrentStep()) return;

    if (!isLastStep) {
      setStepIndex((i) => i + 1);
      return;
    }

    setSubmitting(true);
    try {
      await createProfile({
        legal_name: form.legalName.trim(),
        date_of_birth: form.dateOfBirth.trim() || null,
        driving_license_number: form.drivingLicenseNumber.trim() || null,
        address_line1: form.addressLine1.trim() || null,
        city: form.city.trim() || null,
        state: form.state.trim() || null,
        postal_code: form.postalCode.trim() || null,
        country: form.country.trim() || "India",
      });
      // No manual navigation — RiderProfileContext flips to "loaded" and
      // app/_layout.tsx's Stack.Protected gate swaps (onboarding) for
      // (tabs) automatically, same pattern as login/logout.
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleBack() {
    setSubmitError(null);
    if (stepIndex > 0) setStepIndex((i) => i - 1);
  }

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={[styles.scroll, { padding: spacing.xl, gap: spacing.lg }]}>
        <View style={[styles.dots, { gap: spacing.xs }]}>
          {STEPS.map((s, i) => (
            <View
              key={s.id}
              style={[
                styles.dot,
                { backgroundColor: i <= stepIndex ? colors.accent : colors.border },
              ]}
            />
          ))}
        </View>

        <Text style={[typography.h2, { color: colors.textPrimary }]}>{step.title}</Text>

        {step.id === "basic" ? (
          <View style={{ gap: spacing.md }}>
            <Input
              label="Legal name"
              placeholder="As shown on your ID"
              value={form.legalName}
              onChangeText={(v) => update("legalName", v)}
              error={fieldErrors.legalName}
              maxLength={150}
              editable={!submitting}
            />
            <Input
              label="Date of birth (optional)"
              placeholder="YYYY-MM-DD"
              value={form.dateOfBirth}
              onChangeText={(v) => update("dateOfBirth", v)}
              error={fieldErrors.dateOfBirth}
              keyboardType="numbers-and-punctuation"
              editable={!submitting}
            />
          </View>
        ) : null}

        {step.id === "contact" ? (
          <View style={{ gap: spacing.md }}>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              This is the contact information on your account. To change it, contact support — it isn&apos;t
              editable from this screen yet.
            </Text>
            <Input label="Email" value={user?.email ?? ""} editable={false} />
            <Input label="Phone" value={user?.phone ?? ""} editable={false} />
          </View>
        ) : null}

        {step.id === "address" ? (
          <View style={{ gap: spacing.md }}>
            <Input
              label="Address line (optional)"
              placeholder="Street, area"
              value={form.addressLine1}
              onChangeText={(v) => update("addressLine1", v)}
              error={fieldErrors.addressLine1}
              maxLength={255}
              editable={!submitting}
            />
            <Input
              label="City (optional)"
              value={form.city}
              onChangeText={(v) => update("city", v)}
              error={fieldErrors.city}
              maxLength={100}
              editable={!submitting}
            />
            <Input
              label="State (optional)"
              value={form.state}
              onChangeText={(v) => update("state", v)}
              error={fieldErrors.state}
              maxLength={100}
              editable={!submitting}
            />
            <Input
              label="Postal code (optional)"
              value={form.postalCode}
              onChangeText={(v) => update("postalCode", v)}
              error={fieldErrors.postalCode}
              keyboardType="default"
              maxLength={20}
              editable={!submitting}
            />
            <Input
              label="Country"
              value={form.country}
              onChangeText={(v) => update("country", v)}
              error={fieldErrors.country}
              maxLength={100}
              editable={!submitting}
            />
          </View>
        ) : null}

        {step.id === "photo" ? (
          <View style={[styles.photoStep, { gap: spacing.md }]}>
            <Avatar name={user?.name ?? "?"} size={96} />
            <Text style={[typography.caption, styles.center, { color: colors.textSecondary }]}>
              Photo upload isn&apos;t available yet — the backend doesn&apos;t currently support storing a rider
              photo. Your initials are shown instead until that&apos;s added.
            </Text>
          </View>
        ) : null}

        {step.id === "details" ? (
          <View style={{ gap: spacing.md }}>
            <Input
              label="Driving license number (optional)"
              value={form.drivingLicenseNumber}
              onChangeText={(v) => update("drivingLicenseNumber", v)}
              error={fieldErrors.drivingLicenseNumber}
              autoCapitalize="characters"
              maxLength={30}
              editable={!submitting}
            />
          </View>
        ) : null}

        {submitError ? <Text style={[typography.caption, { color: colors.danger }]}>{submitError}</Text> : null}

        <View style={[styles.actions, { gap: spacing.md, marginTop: spacing.md }]}>
          {stepIndex > 0 ? (
            <View style={styles.flex1}>
              <Button label="Back" variant="outline" onPress={handleBack} disabled={submitting} />
            </View>
          ) : null}
          <View style={styles.flex1}>
            <Button
              label={isLastStep ? "Complete profile" : "Next"}
              onPress={handleNext}
              loading={submitting}
            />
          </View>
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
  dots: { flexDirection: "row" },
  dot: { width: 8, height: 8, borderRadius: 4 },
  photoStep: { alignItems: "center", paddingVertical: 16 },
  center: { textAlign: "center" },
  actions: { flexDirection: "row" },
});
