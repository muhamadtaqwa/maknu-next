import { AuthenticatedPage } from "@/app/(authenticated)/_components/authenticated-page";
import { loadFullProfile, type Actor } from "@/lib/auth";
import Profile from "@/screens/Profil/Index";

async function loadProfile({ actor }: { actor: Actor }) {
  return { profile: await loadFullProfile(actor) };
}

export default function ProfilePage() {
  return (
    <AuthenticatedPage loadData={loadProfile}>
      <Profile />
    </AuthenticatedPage>
  );
}
