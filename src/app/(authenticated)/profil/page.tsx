import { loadFullProfile } from "@/lib/auth";
import { toClient } from "@/lib/page-data";
import type { AuthUser, ProfileProps } from "@/lib/screen-data";
import ProfileView from "@/features/profil/profile-view";
import { requirePageUser } from "../_lib/session";

export default async function ProfilePage() {
  const actor = await requirePageUser();
  const profile = await loadFullProfile(actor);
  return <ProfileView user={toClient<AuthUser>(actor)} profile={toClient<ProfileProps["profile"]>(profile)} />;
}
