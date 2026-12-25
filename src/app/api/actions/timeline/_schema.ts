import { z } from "zod";
import { date, optional, text, time } from "@/lib/validation";

export const agenda = z.object({ tanggal: date, waktu: optional(time), acara: text(), tempat: optional(text()) });
