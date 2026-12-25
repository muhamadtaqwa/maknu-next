import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { PageProvider } from "@/lib/navigation";
import Login from "@/screens/Auth/Login";

export default async function LoginPage() {
  if (await currentUser(true)) redirect("/");

  return (
    <PageProvider props={{}}>
      <div className="login-fade-in">
        <Login />
      </div>
    </PageProvider>
  );
}
