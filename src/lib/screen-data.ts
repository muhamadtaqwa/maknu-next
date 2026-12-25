import type { Actor } from "./auth";
import type { billing, pagination, studentRecap } from "./finance";
import type { dashboard } from "./dashboard";
import type { GuruModel, RppModel, SiswaModel, TimelineModel } from "@/generated/prisma/models";
import type { PresensiGuruModel, PresensiSiswaModel } from "@/generated/prisma/models";
import type { Prisma } from "@/generated/prisma/client";

type ClientData<T> = T extends Date | bigint | Prisma.Decimal ? string
    : T extends "laki_laki" ? "laki-laki"
    : T extends readonly unknown[] ? { [K in keyof T]: ClientData<T[K]> }
    : T extends object ? { [K in keyof T]: ClientData<T[K]> }
    : T;

export type AuthProps = { auth: { user: ClientData<Actor> } };
export type ProfileProps = {
    profile: {
        guru: ClientData<GuruModel> | null;
        siswa: ClientData<SiswaModel> | null;
    };
};

type Account = Pick<AuthProps["auth"]["user"], "id" | "role" | "username">;
export type Teacher = ClientData<GuruModel> & { user: Account };
export type Student = ClientData<SiswaModel> & { user: Account };
export type Agenda = ClientData<TimelineModel>;
export type LessonPlan = ClientData<RppModel> & {
    guru: Pick<Teacher, "id" | "nama_lengkap">;
};

export type StudentListProps = {
    siswas: ReturnType<typeof pagination<Student>>;
    filters: { search?: string };
};
export type DashboardProps = ClientData<Awaited<ReturnType<typeof dashboard>>>;
export type BillingProps = ClientData<Awaited<ReturnType<typeof billing>>>;
export type Bill = BillingProps["pembayaran"]["data"][number];
export type StudentRecap = ClientData<Awaited<ReturnType<typeof studentRecap>>>;

type TeacherAttendance = ClientData<PresensiGuruModel>;
type StudentAttendance = ClientData<PresensiSiswaModel>;
export type QrProps = {
    presensiHariIni: TeacherAttendance | (StudentAttendance & { jam_pulang?: never }) | null;
};

type AttendancePerson = { nama: string };
type AttendanceSummary = {
    total_hadir: number;
    total_tidak: number;
    total_terlambat: number;
    terakhir_hadir: string | null;
};
type AttendancePeriod = { tanggal: string; mode: string; bulan: number; tahun: number };
type TeacherAttendancePerson = AttendancePerson & { guru_id: string };
type StudentAttendancePerson = AttendancePerson & { nis: string };

export type TeacherAttendanceProps = AttendancePeriod & {
    hadir: (TeacherAttendance & TeacherAttendancePerson)[];
    belumHadir: TeacherAttendancePerson[];
    rekap: (TeacherAttendancePerson & AttendanceSummary)[];
};

export type StudentAttendanceProps = AttendancePeriod & {
    hadir: (StudentAttendance & StudentAttendancePerson)[];
    tidakHadir: StudentAttendancePerson[];
    rekap: (StudentAttendancePerson & AttendanceSummary)[];
};

type RecapTotals = StudentRecap["rekap"][number];
type StudentBill = Pick<Bill, "id" | "nama_pembayaran" | "nominal" | "status">;
type StudentRecapTotals = Omit<RecapTotals, "jenis"> & { nis: string; nama: string };

export type RecapProps<T = RecapTotals> = {
    rekap: T[];
    totalSemua: number;
    totalLunas: number;
    totalBelum: number;
};
export type SppRecap = StudentRecapTotals & { per_spp: StudentBill[] };
export type BookRecap = StudentRecapTotals & { per_buku: StudentBill[] };


export type CategoryRecapProps<T> = RecapProps<T> & {
    pageInfo: Omit<ReturnType<typeof pagination<T>>, "data">;
};
