"use client";

import type { FormEvent } from "react";
import type { AuthUser, ProfileProps } from "@/lib/screen-data";
import type { Wilayah } from "@/lib/wilayah";
import { useState, useEffect, useRef } from "react";
import { X } from "lucide-react";
import { InfoRow } from "@/components/info-row";
import { InstallButton } from "@/components/install-button";
import { errorMessage, useActionClient, useActionForm } from "@/lib/action-client";
import { useEscapeKey } from "@/lib/use-escape-key";
import toast from "react-hot-toast";
import {
    getProvinsi,
    getKabupaten,
    getKecamatan,
    getDesa,
} from "@/lib/wilayah";

export default function ProfileView({ user, profile }: ProfileProps & { user: AuthUser }) {
    const { post } = useActionClient();
    const guruProfile = profile.guru;
    const siswaProfile = profile.siswa;
    const profil = guruProfile || siswaProfile;
    const [showModal, setShowModal] = useState(false);

    useEscapeKey(showModal, () => setShowModal(false));

    const [provinsiList, setProvinsiList] = useState<Wilayah[]>([]);
    const [kabupatenList, setKabupatenList] = useState<Wilayah[]>([]);
    const [kecamatanList, setKecamatanList] = useState<Wilayah[]>([]);
    const [desaList, setDesaList] = useState<Wilayah[]>([]);
    const wilayahSeqRef = useRef(0);

    const prodiList = [
        "Rekayasa Perangkat Lunak",
        "Teknik Komputer dan Jaringan",
    ];

    const initialData = () => {
        if (user.role === "guru") {
            return {
                nama_lengkap: guruProfile?.nama_lengkap || "",
                nik: guruProfile?.nik || "",
                tempat_lahir: guruProfile?.tempat_lahir || "",
                tanggal_lahir: guruProfile?.tanggal_lahir || "",
                jenis_kelamin: guruProfile?.jenis_kelamin || "",
                pendidikan_terakhir: guruProfile?.pendidikan_terakhir || "",
                alamat: guruProfile?.alamat || "",
                nomor_hp: guruProfile?.nomor_hp || "",
                password: "",
            };
        }
        if (user.role === "siswa") {
            return {
                nama_lengkap: siswaProfile?.nama_lengkap || "",
                nik: siswaProfile?.nik || "",
                tempat_lahir: siswaProfile?.tempat_lahir || "",
                tanggal_lahir: siswaProfile?.tanggal_lahir || "",
                jenis_kelamin: siswaProfile?.jenis_kelamin || "",
                alamat: siswaProfile?.alamat || "",
                desa: siswaProfile?.desa || "",
                kecamatan: siswaProfile?.kecamatan || "",
                kabupaten: siswaProfile?.kabupaten || "",
                provinsi: siswaProfile?.provinsi || "",
                program_studi: siswaProfile?.program_studi || "",
                angkatan: siswaProfile?.angkatan || "",
                nomor_hp: siswaProfile?.nomor_hp || "",
                nama_ayah: siswaProfile?.nama_ayah || "",
                nik_ayah: siswaProfile?.nik_ayah || "",
                pekerjaan_ayah: siswaProfile?.pekerjaan_ayah || "",
                nama_ibu: siswaProfile?.nama_ibu || "",
                nik_ibu: siswaProfile?.nik_ibu || "",
                pekerjaan_ibu: siswaProfile?.pekerjaan_ibu || "",
                no_hp_orang_tua: siswaProfile?.no_hp_orang_tua || "",
                password: "",
            };
        }
        return { nama_lengkap: "", password: "" };
    };

    type ProfileForm = { [Field in keyof ReturnType<typeof initialData>]?: string };
    const { data, setData, put, processing } = useActionForm<ProfileForm>(initialData());
    const passwordForm = useActionForm({ username: "", password_baru: "" });

    useEffect(() => {
        if (!showModal || user.role !== "siswa") return;
        let cancelled = false;
        const loadWilayah = async () => {
            try {
                const provs = await getProvinsi();
                if (cancelled) return;
                setProvinsiList(provs);
                if (!siswaProfile?.provinsi) return;
                const prov = provs.find((p) => p.name === siswaProfile.provinsi);
                if (!prov) return;
                const kabs = await getKabupaten(prov.id);
                if (cancelled) return;
                setKabupatenList(kabs);
                if (!siswaProfile.kabupaten) return;
                const kab = kabs.find((k) => k.name === siswaProfile.kabupaten);
                if (!kab) return;
                const kecs = await getKecamatan(kab.id);
                if (cancelled) return;
                setKecamatanList(kecs);
                if (!siswaProfile.kecamatan) return;
                const kec = kecs.find((k) => k.name === siswaProfile.kecamatan);
                if (!kec) return;
                const desas = await getDesa(kec.id);
                if (cancelled) return;
                setDesaList(desas);
            } catch {
                if (!cancelled) toast.error("Gagal memuat daftar wilayah.");
            }
        };
        loadWilayah();
        return () => {
            cancelled = true;
        };
    }, [showModal, user.role, siswaProfile?.provinsi, siswaProfile?.kabupaten, siswaProfile?.kecamatan]);

    const handleProvinsiChange = (nama: string) => {
        const seq = ++wilayahSeqRef.current;
        setData((prev) => ({ ...prev, provinsi: nama, kabupaten: "", kecamatan: "", desa: "" }));
        setKabupatenList([]);
        setKecamatanList([]);
        setDesaList([]);
        const prov = provinsiList.find((p) => p.name === nama);
        if (prov) {
            getKabupaten(prov.id)
                .then((res) => {
                    if (wilayahSeqRef.current === seq) setKabupatenList(res);
                })
                .catch(() => toast.error("Gagal memuat daftar kabupaten."));
        }
    };

    const handleKabupatenChange = (nama: string) => {
        const seq = ++wilayahSeqRef.current;
        setData((prev) => ({ ...prev, kabupaten: nama, kecamatan: "", desa: "" }));
        setKecamatanList([]);
        setDesaList([]);
        const kab = kabupatenList.find((k) => k.name === nama);
        if (kab) {
            getKecamatan(kab.id)
                .then((res) => {
                    if (wilayahSeqRef.current === seq) setKecamatanList(res);
                })
                .catch(() => toast.error("Gagal memuat daftar kecamatan."));
        }
    };

    const handleKecamatanChange = (nama: string) => {
        const seq = ++wilayahSeqRef.current;
        setData((prev) => ({ ...prev, kecamatan: nama, desa: "" }));
        setDesaList([]);
        const kec = kecamatanList.find((k) => k.name === nama);
        if (kec) {
            getDesa(kec.id)
                .then((res) => {
                    if (wilayahSeqRef.current === seq) setDesaList(res);
                })
                .catch(() => toast.error("Gagal memuat daftar desa."));
        }
    };

    const formatTgl = (tgl: string | null | undefined) => {
        if (!tgl) return "-";
        return new Date(tgl).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    };

    const handleLogout = () => {
        post("/logout");
    };

    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        put("/profil", {
            onSuccess: () => {
                setShowModal(false);
                toast.success("Profil berhasil diperbarui.");
            },
            onError: (errs) => toast.error(errorMessage(errs, "Gagal memperbarui profil.")),
        });
    };

    const handleGantiPassword = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        passwordForm.post("/profil/ganti-password", {
            onSuccess: () => {
                passwordForm.reset();
                toast.success("Password berhasil diubah.");
            },
            onError: (errs) => toast.error(errorMessage(errs, "Gagal mengubah password.")),
        });
    };

    return (
        <>
            <div className="max-w-6xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                    {/* Kolom 1: Card Profil */}
                    <div className="rounded-2xl bg-gradient-to-br from-action to-action-end px-4 py-3 shadow-md text-white text-center">
                        <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center text-3xl font-bold mb-3 border-2 border-white/30 mx-auto">
                            {profil?.nama_lengkap?.charAt(0) || "A"}
                        </div>
                        <h3 className="font-bold text-lg">
                            {profil?.nama_lengkap || "Admin Sekolah"}
                        </h3>
                        <p className="text-white/80 text-sm capitalize mt-1">
                            {user.role === "guru"
                                ? "Guru"
                                : user.role === "siswa"
                                  ? "Siswa"
                                  : user.role}
                        </p>
                        <p className="text-xs text-white/60 mt-1">
                            {user.username}
                        </p>
                    </div>

                    {/* Kolom 2: Informasi Profil / Ganti Password */}
                    {(user.role === "guru" || user.role === "siswa") && (
                        <div className="rounded-2xl border border-teal-100 bg-surface px-4 py-2.5 shadow-sm">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="font-semibold text-sm text-slate-700 flex items-center gap-2">
                                    Informasi Profil
                                </h3>
                                <button
                                    onClick={() => setShowModal(true)}
                                    className="bg-gradient-to-r from-action to-action-end text-white px-3 py-1.5 rounded-xl text-xs font-semibold shadow-lg"
                                >
                                    Edit
                                </button>
                            </div>
                            <div className="text-xs text-slate-500 space-y-1.5 max-h-[400px] overflow-y-auto pr-1">
                                {user.role === "guru" && (
                                    <>
                                        <InfoRow label="NIK" value={profil?.nik} />
                                        <InfoRow
                                            label="Nama"
                                            value={profil?.nama_lengkap}
                                        />
                                        <InfoRow
                                            label="Tempat, Tgl Lahir"
                                            value={`${profil?.tempat_lahir || "-"}, ${formatTgl(profil?.tanggal_lahir)}`}
                                        />
                                        <InfoRow
                                            label="Jenis Kelamin"
                                            value={
                                                profil?.jenis_kelamin ===
                                                "laki-laki"
                                                    ? "Laki-laki"
                                                    : profil?.jenis_kelamin ===
                                                        "perempuan"
                                                      ? "Perempuan"
                                                      : "-"
                                            }
                                        />
                                        <InfoRow
                                            label="Pendidikan"
                                            value={guruProfile?.pendidikan_terakhir}
                                        />
                                        <InfoRow
                                            label="Alamat"
                                            value={profil?.alamat}
                                        />
                                        <InfoRow
                                            label="Nomor HP"
                                            value={profil?.nomor_hp}
                                        />
                                    </>
                                )}
                                {user.role === "siswa" && (
                                    <>
                                        <InfoRow label="NIS" value={siswaProfile?.nis} />
                                        <InfoRow
                                            label="Kelas"
                                            value={siswaProfile?.kelas}
                                        />
                                        <InfoRow label="NIK" value={profil?.nik} />
                                        <InfoRow
                                            label="Nama"
                                            value={profil?.nama_lengkap}
                                        />
                                        <InfoRow
                                            label="Tempat, Tgl Lahir"
                                            value={`${profil?.tempat_lahir || "-"}, ${formatTgl(profil?.tanggal_lahir)}`}
                                        />
                                        <InfoRow
                                            label="Jenis Kelamin"
                                            value={
                                                profil?.jenis_kelamin ===
                                                "laki-laki"
                                                    ? "Laki-laki"
                                                    : profil?.jenis_kelamin ===
                                                        "perempuan"
                                                      ? "Perempuan"
                                                      : "-"
                                            }
                                        />
                                        <InfoRow
                                            label="Jurusan"
                                            value={siswaProfile?.program_studi}
                                        />
                                        <InfoRow
                                            label="Angkatan"
                                            value={siswaProfile?.angkatan}
                                        />
                                        <InfoRow
                                            label="Nomor HP"
                                            value={profil?.nomor_hp}
                                        />
                                        <hr className="border-slate-100 my-2" />
                                        <p className="font-semibold text-slate-600">
                                            Orang Tua
                                        </p>
                                        <InfoRow
                                            label="Nama Ayah"
                                            value={siswaProfile?.nama_ayah}
                                        />
                                        <InfoRow
                                            label="Nama Ibu"
                                            value={siswaProfile?.nama_ibu}
                                        />
                                        <InfoRow
                                            label="No HP Ortu"
                                            value={siswaProfile?.no_hp_orang_tua}
                                        />
                                    </>
                                )}
                            </div>
                        </div>
                    )}

                    {user.role === "admin" && (
                        <div className="rounded-2xl border border-teal-100 bg-surface px-4 py-2.5 shadow-sm">
                            <h3 className="font-semibold text-sm text-slate-700 mb-3">
                                Ganti Password User
                            </h3>
                            <form
                                onSubmit={handleGantiPassword}
                                className="space-y-2.5"
                            >
                                <input
                                    type="text"
                                    placeholder="Username"
                                    value={passwordForm.data.username}
                                    onChange={(e) =>
                                        passwordForm.setData(
                                            "username",
                                            e.target.value,
                                        )
                                    }
                                    className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                    required
                                />
                                <input
                                    type="password"
                                    placeholder="Password Baru"
                                    value={passwordForm.data.password_baru}
                                    onChange={(e) =>
                                        passwordForm.setData(
                                            "password_baru",
                                            e.target.value,
                                        )
                                    }
                                    className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                    required
                                />
                                <button
                                    type="submit"
                                    disabled={passwordForm.processing}
                                    className="w-full bg-gradient-to-r from-action to-action-end text-white py-2 rounded-xl text-sm font-semibold shadow-lg disabled:opacity-50"
                                >
                                    Simpan
                                </button>
                            </form>
                        </div>
                    )}

                    {/* Kolom 3: Instal Aplikasi & Keluar */}
                    <div className="space-y-3">
                        <InstallButton
                            className="w-full flex items-center justify-center gap-2 rounded-2xl border border-teal-100 bg-surface py-3 text-sm font-semibold text-brand shadow-sm hover:bg-action/5 transition"
                        />
                        <button
                            onClick={handleLogout}
                            className="w-full bg-red-500 text-white py-3 rounded-2xl text-sm font-semibold shadow-lg hover:bg-red-600 transition"
                        >
                            Keluar
                        </button>
                    </div>
                </div>

                {showModal && (
                    <div className="fixed inset-0 z-50 overflow-y-auto">
                        <div className="flex min-h-full items-center justify-center p-4">
                            <div
                                className="fixed inset-0 bg-black/50"
                                onClick={() => setShowModal(false)}
                            ></div>
                            <div className="relative bg-surface rounded-3xl shadow-xl w-full max-w-md p-6 border border-teal-100 my-4">
                                <div className="mb-4 flex items-center justify-between">
                                    <h3 className="text-lg font-semibold text-slate-800">
                                        Edit Profil
                                    </h3>
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        aria-label="Tutup modal profil"
                                        className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                                    >
                                        <X className="size-4" aria-hidden="true" />
                                    </button>
                                </div>
                                <form
                                    onSubmit={submit}
                                    className="space-y-2.5 max-h-[65vh] overflow-y-auto pr-1"
                                >
                                    <input
                                        type="text"
                                        placeholder="Nama Lengkap *"
                                        value={data.nama_lengkap}
                                        onChange={(e) =>
                                            setData(
                                                "nama_lengkap",
                                                e.target.value,
                                            )
                                        }
                                        className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                        required
                                    />
                                    {user.role === "guru" && (
                                        <>
                                            <input
                                                type="text"
                                                inputMode="numeric"
                                                placeholder="NIK"
                                                value={data.nik}
                                                onChange={(e) =>
                                                    setData(
                                                        "nik",
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                            />
                                            <div className="grid grid-cols-2 gap-2">
                                                <input
                                                    type="text"
                                                    placeholder="Tempat Lahir"
                                                    value={data.tempat_lahir}
                                                    onChange={(e) =>
                                                        setData(
                                                            "tempat_lahir",
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                                />
                                                <input
                                                    type="date"
                                                    value={data.tanggal_lahir}
                                                    onChange={(e) =>
                                                        setData(
                                                            "tanggal_lahir",
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                                />
                                            </div>
                                            <select
                                                value={data.jenis_kelamin}
                                                onChange={(e) =>
                                                    setData(
                                                        "jenis_kelamin",
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm bg-surface outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                            >
                                                <option value="">
                                                    Pilih Jenis Kelamin
                                                </option>
                                                <option value="laki-laki">
                                                    Laki-laki
                                                </option>
                                                <option value="perempuan">
                                                    Perempuan
                                                </option>
                                            </select>
                                            <select
                                                value={data.pendidikan_terakhir}
                                                onChange={(e) =>
                                                    setData(
                                                        "pendidikan_terakhir",
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm bg-surface outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                            >
                                                <option value="">
                                                    Pendidikan Terakhir
                                                </option>
                                                <option value="SMA/Sederajat">
                                                    SMA/Sederajat
                                                </option>
                                                <option value="D1">D1</option>
                                                <option value="D2">D2</option>
                                                <option value="D3">D3</option>
                                                <option value="S1">S1</option>
                                                <option value="S2">S2</option>
                                                <option value="S3">S3</option>
                                            </select>
                                            <input
                                                type="text"
                                                placeholder="Alamat"
                                                value={data.alamat}
                                                onChange={(e) =>
                                                    setData(
                                                        "alamat",
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                            />
                                            <input
                                                type="text"
                                                inputMode="numeric"
                                                placeholder="Nomor HP"
                                                value={data.nomor_hp}
                                                onChange={(e) =>
                                                    setData(
                                                        "nomor_hp",
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                            />
                                        </>
                                    )}
                                    {user.role === "siswa" && (
                                        <>
                                            <input
                                                type="text"
                                                inputMode="numeric"
                                                placeholder="NIK"
                                                value={data.nik}
                                                onChange={(e) =>
                                                    setData(
                                                        "nik",
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                            />
                                            <div className="grid grid-cols-2 gap-2">
                                                <input
                                                    type="text"
                                                    placeholder="Tempat Lahir"
                                                    value={data.tempat_lahir}
                                                    onChange={(e) =>
                                                        setData(
                                                            "tempat_lahir",
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                                />
                                                <input
                                                    type="date"
                                                    value={data.tanggal_lahir}
                                                    onChange={(e) =>
                                                        setData(
                                                            "tanggal_lahir",
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                                />
                                            </div>
                                            <select
                                                value={data.jenis_kelamin}
                                                onChange={(e) =>
                                                    setData(
                                                        "jenis_kelamin",
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm bg-surface outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                            >
                                                <option value="">
                                                    Pilih Jenis Kelamin
                                                </option>
                                                <option value="laki-laki">
                                                    Laki-laki
                                                </option>
                                                <option value="perempuan">
                                                    Perempuan
                                                </option>
                                            </select>
                                            <input
                                                type="text"
                                                placeholder="Alamat"
                                                value={data.alamat}
                                                onChange={(e) =>
                                                    setData(
                                                        "alamat",
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                            />

                                            <select
                                                value={data.provinsi}
                                                onChange={(e) =>
                                                    handleProvinsiChange(
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm bg-surface outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100 capitalize"
                                            >
                                                <option value="">
                                                    Provinsi
                                                </option>
                                                {provinsiList.map((p) => (
                                                    <option
                                                        key={p.id}
                                                        value={p.name}
                                                    >
                                                        {p.name}
                                                    </option>
                                                ))}
                                            </select>

                                            <select
                                                value={data.kabupaten}
                                                onChange={(e) =>
                                                    handleKabupatenChange(
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm bg-surface outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100 capitalize"
                                                disabled={!data.provinsi}
                                            >
                                                <option value="">
                                                    Kabupaten
                                                </option>
                                                {kabupatenList.map((k) => (
                                                    <option
                                                        key={k.id}
                                                        value={k.name}
                                                    >
                                                        {k.name}
                                                    </option>
                                                ))}
                                            </select>

                                            <select
                                                value={data.kecamatan}
                                                onChange={(e) =>
                                                    handleKecamatanChange(
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm bg-surface outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100 capitalize"
                                                disabled={!data.kabupaten}
                                            >
                                                <option value="">
                                                    Kecamatan
                                                </option>
                                                {kecamatanList.map((k) => (
                                                    <option
                                                        key={k.id}
                                                        value={k.name}
                                                    >
                                                        {k.name}
                                                    </option>
                                                ))}
                                            </select>

                                            <select
                                                value={data.desa}
                                                onChange={(e) =>
                                                    setData(
                                                        "desa",
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm bg-surface outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100 capitalize"
                                                disabled={!data.kecamatan}
                                            >
                                                <option value="">Desa</option>
                                                {desaList.map((d) => (
                                                    <option
                                                        key={d.id}
                                                        value={d.name}
                                                    >
                                                        {d.name}
                                                    </option>
                                                ))}
                                            </select>

                                            <select
                                                value={data.program_studi}
                                                onChange={(e) =>
                                                    setData(
                                                        "program_studi",
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm bg-surface outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                            >
                                                <option value="">
                                                    Pilih Jurusan
                                                </option>
                                                {prodiList.map((p) => (
                                                    <option key={p} value={p}>
                                                        {p}
                                                    </option>
                                                ))}
                                            </select>
                                            <input
                                                type="text"
                                                placeholder="Kelas (diatur admin)"
                                                value={siswaProfile?.kelas || ""}
                                                disabled
                                                className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none bg-slate-50 text-slate-500 cursor-not-allowed"
                                            />
                                            <input
                                                type="text"
                                                placeholder="Angkatan"
                                                value={data.angkatan}
                                                onChange={(e) =>
                                                    setData(
                                                        "angkatan",
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                            />
                                            <input
                                                type="text"
                                                inputMode="numeric"
                                                placeholder="Nomor HP"
                                                value={data.nomor_hp}
                                                onChange={(e) =>
                                                    setData(
                                                        "nomor_hp",
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                            />
                                            <hr className="border-slate-100" />
                                            <p className="text-xs font-semibold text-slate-500">
                                                Data Orang Tua
                                            </p>
                                            <input
                                                type="text"
                                                placeholder="Nama Ayah"
                                                value={data.nama_ayah}
                                                onChange={(e) =>
                                                    setData(
                                                        "nama_ayah",
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                            />
                                            <div className="grid grid-cols-2 gap-2">
                                                <input
                                                    type="text"
                                                    inputMode="numeric"
                                                    placeholder="NIK Ayah"
                                                    value={data.nik_ayah}
                                                    onChange={(e) =>
                                                        setData(
                                                            "nik_ayah",
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                                />
                                                <input
                                                    type="text"
                                                    placeholder="Pekerjaan Ayah"
                                                    value={data.pekerjaan_ayah}
                                                    onChange={(e) =>
                                                        setData(
                                                            "pekerjaan_ayah",
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                                />
                                            </div>
                                            <input
                                                type="text"
                                                placeholder="Nama Ibu"
                                                value={data.nama_ibu}
                                                onChange={(e) =>
                                                    setData(
                                                        "nama_ibu",
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                            />
                                            <div className="grid grid-cols-2 gap-2">
                                                <input
                                                    type="text"
                                                    inputMode="numeric"
                                                    placeholder="NIK Ibu"
                                                    value={data.nik_ibu}
                                                    onChange={(e) =>
                                                        setData(
                                                            "nik_ibu",
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                                />
                                                <input
                                                    type="text"
                                                    placeholder="Pekerjaan Ibu"
                                                    value={data.pekerjaan_ibu}
                                                    onChange={(e) =>
                                                        setData(
                                                            "pekerjaan_ibu",
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                                />
                                            </div>
                                            <input
                                                type="text"
                                                inputMode="numeric"
                                                placeholder="No HP Orang Tua"
                                                value={data.no_hp_orang_tua}
                                                onChange={(e) =>
                                                    setData(
                                                        "no_hp_orang_tua",
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                            />
                                        </>
                                    )}
                                    <input
                                        type="password"
                                        placeholder="Password Baru (opsional)"
                                        value={data.password}
                                        onChange={(e) =>
                                            setData("password", e.target.value)
                                        }
                                        className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                    />
                                    <div className="flex gap-2 pt-2">
                                        <button
                                            type="button"
                                            onClick={() => setShowModal(false)}
                                            className="flex-1 border border-slate-200 py-2.5 rounded-2xl text-sm"
                                        >
                                            Batal
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="flex-1 bg-gradient-to-r from-action to-action-end text-white py-2.5 rounded-2xl text-sm font-semibold"
                                        >
                                            Simpan
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}

