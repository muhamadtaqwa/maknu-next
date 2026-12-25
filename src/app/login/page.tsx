import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import LoginForm from "@/features/auth/login-form";
import { jakarta } from "@/lib/validation";

export default async function LoginPage() {
  if (await currentUser(true)) redirect("/");
  const currentYear = Number(jakarta().date.slice(0, 4));

  return (
    <div className="login-fade-in">
      <LoginForm currentYear={currentYear} />
    </div>
  );
}
