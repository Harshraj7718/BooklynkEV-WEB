import { PlaceholderScreen } from "@/components";

export default function OtpScreen() {
  return (
    <PlaceholderScreen
      title="Verify OTP"
      description="Route reserved per spec. Note: the backend's /api/auth/* surface has no OTP endpoint today (login/register are email+password only) — this stays a placeholder until one exists; see Phase 4 notes."
    />
  );
}
