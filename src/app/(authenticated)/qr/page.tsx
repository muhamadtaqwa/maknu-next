import { currentAttendance } from "@/lib/attendance";
import { toClient } from "@/lib/page-data";
import type { AuthUser, QrProps } from "@/lib/screen-data";
import QrView from "@/features/qr/qr-view";
import { requirePageUser } from "../_lib/session";

export default async function QrPage() {
  const actor = await requirePageUser();
  const presensiHariIni = await currentAttendance(actor);
  return <QrView user={toClient<AuthUser>(actor)} presensiHariIni={toClient<QrProps["presensiHariIni"]>(presensiHariIni)} />;
}
