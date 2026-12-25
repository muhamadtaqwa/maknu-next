import { AuthenticatedPage } from "@/app/(authenticated)/_components/authenticated-page";
import { recap } from "@/lib/finance";
import Recap from "@/screens/Rekap/Index";

export default function RecapPage() {
  return (
    <AuthenticatedPage roles={["admin"]} loadData={() => recap()}>
      <Recap />
    </AuthenticatedPage>
  );
}
