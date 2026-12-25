import { AuthenticatedPage } from "@/app/(authenticated)/_components/authenticated-page";
import { currentAttendance } from "@/lib/attendance";
import type { Actor } from "@/lib/auth";
import Qr from "@/screens/QR/Index";

async function loadQr({ actor }: { actor: Actor }) {
  return { presensiHariIni: await currentAttendance(actor) };
}

export default function QrPage() {
  return (
    <AuthenticatedPage loadData={loadQr}>
      <Qr />
    </AuthenticatedPage>
  );
}
