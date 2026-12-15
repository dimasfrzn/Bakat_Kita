import ResetPasswordClient from "@/components/auth/reset-password-client";

export const instant = false;

export default async function ResetPasswordPage({ params }) {
  const { token } = await params;
  return <ResetPasswordClient token={typeof token === "string" ? token : ""} />;
}
