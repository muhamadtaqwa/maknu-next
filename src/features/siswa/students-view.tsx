"use client";

import type { FormEvent } from "react";
import type { StudentListProps, Student } from "@/lib/screen-data";
import type { Wilayah } from "@/lib/wilayah";
import { useState, useEffect, useRef } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { InfoRow } from "@/components/info-row";
import { Pagination } from "@/components/pagination";
import { errorMessage, useActionClient, useActionForm } from "@/lib/action-client";
import { useEscapeKey } from "@/lib/use-escape-key";
import { Copy, X } from "lucide-react";
import toast from "react-hot-toast";
import {
    getProvinsi,
    getKabupaten,
    getKecamatan,
    getDesa,
} from "@/lib/wilayah";

export default function StudentsView({ siswas, filters, isAdmin }: StudentListProps & { isAdmin: boolean }) {
    const { navigate, remove } = useActionClient();
    const [showModal, setShowModal] = useState(false);
    const [editData, setEditData] = useState<Student | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<{ id: string; nama: string } | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [search, setSearch] = useState(filters.search || "");

    const [provinsiList, setProvinsiList] = useState<Wilayah[]>([]);
    const [kabupatenList, setKabupatenList] = useState<Wilayah[]>([]);
    const [kecamatanList, setKecamatanList] = useState<Wilayah[]>([]);
    const [desaList, setDesaList] = useState<Wilayah[]>([]);
    const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const wilayahSeqRef = useRef(0);

    useEffect(() => {
        return () => {
            if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
        };
    }, []);

    const salin = (teks: string | null) => {
        if (teks === null) return;
        navigator.clipboard
            .writeText(teks)
            .then(() => {
                toast.success("Tersalin.");
            })
            .catch(() => {
                toast.error("Gagal menyalin.");
            });
    };

    const prodiList = [
        "Rekayasa Perangkat Lunak",
        "Teknik Komputer dan Jaringan",
    ];

    const { data, setData, post, put, reset, processing } = useActionForm({
        nis: "",
        jenis_kelamin: "",
        nik: "",
        nama_lengkap: "",
        tempat_lahir: "",
        tanggal_lahir: "",
        alamat: "",
        desa: "",
        kecamatan: "",
        kabupaten: "",
        provinsi: "",
        program_studi: "",
        kelas: "",
        angkatan: "",
        tahun_masuk: "" as string | number,
        nomor_hp: "",
        status: "aktif",
        nama_ayah: "",
        nik_ayah: "",
        pekerjaan_ayah: "",
        nama_ibu: "",
        nik_ibu: "",
        pekerjaan_ibu: "",
        no_hp_orang_tua: "",
        password: "",
    });

    useEffect(() => {
        if (!showModal) return;
        let cancelled = false;
        const loadWilayah = async () => {
            try {
                const provs = await getProvinsi();
                if (cancelled) return;
                setProvinsiList(provs);
                if (!editData?.provinsi) return;
                const prov = provs.find((p) => p.name === editData.provinsi);
                if (!prov) return;
                const kabs = await getKabupaten(prov.id);
                if (cancelled) return;
                setKabupatenList(kabs);
                if (!editData.kabupaten) return;
                const kab = kabs.find((k) => k.name === editData.kabupaten);
                if (!kab) return;
                const kecs = await getKecamatan(kab.id);
                if (cancelled) return;
                setKecamatanList(kecs);
                if (!editData.kecamatan) return;
                const kec = kecs.find((k) => k.name === editData.kecamatan);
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
    }, [showModal, editData]);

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

    const handleSearch = (value: string) => {
        setSearch(value);
        if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
        searchTimerRef.current = setTimeout(() => {
            navigate(
                "/siswa",
                { search: value },
                { replace: true },
            );
        }, 300);
    };

    const openCreate = () => {
        reset();
        setEditData(null);
        setShowModal(true);
    };
    const openEdit = (siswa: Student) => {
        setEditData(siswa);
        setData({
            nis: siswa.nis || "",
            jenis_kelamin: siswa.jenis_kelamin || "",
            nik: siswa.nik || "",
            nama_lengkap: siswa.nama_lengkap,
            tempat_lahir: siswa.tempat_lahir || "",
            tanggal_lahir: siswa.tanggal_lahir || "",
            alamat: siswa.alamat || "",
            desa: siswa.desa || "",
            kecamatan: siswa.kecamatan || "",
            kabupaten: siswa.kabupaten || "",
            provinsi: siswa.provinsi || "",
            program_studi: siswa.program_studi || "",
            kelas: siswa.kelas || "",
            angkatan: siswa.angkatan || "",
            tahun_masuk: siswa.tahun_masuk || "",
            nomor_hp: siswa.nomor_hp || "",
            status: siswa.status || "aktif",
            nama_ayah: siswa.nama_ayah || "",
            nik_ayah: siswa.nik_ayah || "",
            pekerjaan_ayah: siswa.pekerjaan_ayah || "",
            nama_ibu: siswa.nama_ibu || "",
            nik_ibu: siswa.nik_ibu || "",
            pekerjaan_ibu: siswa.pekerjaan_ibu || "",
            no_hp_orang_tua: siswa.no_hp_orang_tua || "",
            password: "",
        });
        setShowModal(true);
    };
    const closeModal = () => {
        setShowModal(false);
        reset();
    };

    useEscapeKey(showModal, closeModal);
    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        return editData
            ? put(`/siswa/${editData.id}`, {
                  onSuccess: () => {
                      closeModal();
                      toast.success("Siswa berhasil diperbarui.");
                  },
                  onError: (errs) => toast.error(errorMessage(errs, "Gagal memperbarui siswa.")),
              })
            : post("/siswa", {
                  onSuccess: () => {
                      closeModal();
                      toast.success("Siswa berhasil ditambahkan.");
                  },
                  onError: (errs) => toast.error(errorMessage(errs, "Gagal menambahkan siswa.")),
              });
    };
    const handleDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        remove(`/siswa/${deleteTarget.id}`, {
            onSuccess: () => toast.success("Siswa berhasil dihapus."),
            onError: (errs) => toast.error(errorMessage(errs, "Gagal menghapus siswa.")),
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    const formatTgl = (tgl: string | null | undefined) => {
        if (!tgl) return null;
        return new Date(tgl).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    return (
        <>
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-slate-800">
                        Data Siswa
                    </h2>
                    {isAdmin && (
                        <button
                            onClick={openCreate}
                            className="bg-gradient-to-r from-action to-action-end text-white px-4 py-2 rounded-2xl text-sm font-semibold shadow-lg hover:scale-[1.02] hover:shadow-xl transition"
                        >
                            + Tambah
                        </button>
                    )}
                </div>

                <div className="mb-4">
                    <input
                        type="text"
                        placeholder="Cari nama, NIS, NIK, atau kelas..."
                        value={search}
                        onChange={(e) => handleSearch(e.target.value)}
                        className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                    />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {siswas.data.length === 0 && (
                        <p className="text-center text-slate-400 py-10 sm:col-span-2">
                            Tidak ada data siswa
                        </p>
                    )}
                    {siswas.data.map((siswa) => (
                        <div
                            key={siswa.id}
                            className="rounded-2xl border border-teal-100 bg-surface px-4 py-1.5 shadow-sm hover:shadow-md transition-shadow"
                        >
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs bg-action/10 text-brand px-2.5 py-1 rounded-full font-medium">
                                        {siswa.nis}
                                    </span>
                                    <span
                                        className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                                            siswa.status === "aktif"
                                                ? "bg-emerald-50 text-success"
                                                : "bg-red-50 text-danger"
                                        }`}
                                    >
                                        {siswa.status?.charAt(0).toUpperCase() +
                                            siswa.status?.slice(1)}
                                    </span>
                                </div>
                                {isAdmin && (
                                    <div className="flex gap-1">
                                        <button
                                            onClick={() => openEdit(siswa)}
                                            className="bg-slate-100 px-2.5 py-1 rounded-lg text-xs hover:bg-action/10 hover:text-brand transition"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() =>
                                                setDeleteTarget({
                                                    id: siswa.id,
                                                    nama: siswa.nama_lengkap,
                                                })
                                            }
                                            className="bg-red-50 text-danger px-2.5 py-1 rounded-lg text-xs hover:bg-red-100 transition"
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                )}
                            </div>
                            <h3 className="font-semibold text-sm truncate mb-2">
                                {siswa.nama_lengkap}
                            </h3>
                            <div className="text-xs text-slate-500 space-y-0.5">
                                {siswa.kelas && (
                                    <InfoRow label="Kelas" value={siswa.kelas} />
                                )}
                                {siswa.nik && (
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">
                                            NIK
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium text-slate-600">
                                                {siswa.nik}
                                            </span>
                                            <button
                                                onClick={() => salin(siswa.nik)}
                                                className="text-slate-400 hover:text-brand"
                                                aria-label="Salin NIK"
                                            >
                                                <Copy className="w-3 h-3" />
                                            </button>
                                        </div>
                                    </div>
                                )}
                                {(siswa.tempat_lahir ||
                                    siswa.tanggal_lahir) && (
                                    <InfoRow
                                        label="TTL"
                                        value={`${siswa.tempat_lahir || "-"}, ${formatTgl(siswa.tanggal_lahir) || "-"}`}
                                    />
                                )}
                                {siswa.jenis_kelamin && (
                                    <InfoRow
                                        label="JK"
                                        value={
                                            siswa.jenis_kelamin === "laki-laki"
                                                ? "Laki-laki"
                                                : "Perempuan"
                                        }
                                    />
                                )}
                                {siswa.program_studi && (
                                    <InfoRow
                                        label="Jurusan"
                                        value={siswa.program_studi}
                                    />
                                )}
                                {siswa.angkatan && (
                                    <InfoRow
                                        label="Angkatan"
                                        value={siswa.angkatan}
                                    />
                                )}
                                {siswa.tahun_masuk && (
                                    <InfoRow
                                        label="Tahun Masuk"
                                        value={siswa.tahun_masuk}
                                    />
                                )}
                                {siswa.nomor_hp && (
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">
                                            HP
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium text-slate-600">
                                                {siswa.nomor_hp}
                                            </span>
                                            <button
                                                onClick={() =>
                                                    salin(siswa.nomor_hp)
                                                }
                                                className="text-slate-400 hover:text-brand"
                                                aria-label="Salin nomor HP"
                                            >
                                                <Copy className="w-3 h-3" />
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Pagination */}
                <Pagination pageInfo={siswas} label="Paginasi data siswa" />

                {showModal && isAdmin && (
                    <div className="fixed inset-0 z-50 overflow-y-auto">
                        <div className="flex min-h-full items-center justify-center p-4">
                            <div
                                className="fixed inset-0 bg-black/50"
                                onClick={closeModal}
                            ></div>
                            <div className="relative bg-surface rounded-3xl shadow-xl w-full max-w-sm md:max-w-5xl p-6 border border-teal-100 my-4">
                                <div className="mb-4 flex items-center justify-between">
                                    <h3 className="text-lg font-semibold text-slate-800">
                                        {editData ? "Edit" : "Tambah"} Siswa
                                    </h3>
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        aria-label="Tutup modal siswa"
                                        className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                                    >
                                        <X className="size-4" aria-hidden="true" />
                                    </button>
                                </div>
                                <form
                                    onSubmit={submit}
                                    className="space-y-3 max-h-[70vh] md:max-h-[80vh] overflow-y-auto pr-1"
                                >
                                    <div className="md:grid md:grid-rows-9 md:grid-flow-col md:auto-cols-fr md:gap-x-4 md:gap-y-3 space-y-3 md:space-y-0">
                                        <input
                                            type="text"
                                            placeholder="NIS *"
                                            value={data.nis}
                                            onChange={(e) =>
                                                setData("nis", e.target.value)
                                            }
                                            className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                            required
                                            disabled={!!editData}
                                        />
                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            placeholder="NIK"
                                            value={data.nik}
                                            onChange={(e) =>
                                                setData("nik", e.target.value)
                                            }
                                            className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                        />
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
                                        <select
                                            value={data.jenis_kelamin}
                                            onChange={(e) =>
                                                setData(
                                                    "jenis_kelamin",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm bg-surface outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                            required
                                        >
                                            <option value="">
                                                Jenis Kelamin *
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
                                            <option value="">Provinsi</option>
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
                                            <option value="">Kabupaten</option>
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
                                            <option value="">Kecamatan</option>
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
                                                setData("desa", e.target.value)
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
                                            <option value="">Jurusan</option>
                                            {prodiList.map((p) => (
                                                <option key={p} value={p}>
                                                    {p}
                                                </option>
                                            ))}
                                        </select>
                                        <input
                                            type="text"
                                            placeholder="Kelas"
                                            value={data.kelas}
                                            onChange={(e) =>
                                                setData("kelas", e.target.value)
                                            }
                                            className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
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
                                            placeholder="Tahun Masuk"
                                            value={data.tahun_masuk}
                                            onChange={(e) =>
                                                setData(
                                                    "tahun_masuk",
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
                                        <select
                                            value={data.status}
                                            onChange={(e) =>
                                                setData(
                                                    "status",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm bg-surface outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                        >
                                            <option value="aktif">Aktif</option>
                                            <option value="tidak aktif">
                                                Tidak Aktif
                                            </option>
                                        </select>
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
                                        {!editData && (
                                            <input
                                                type="password"
                                                placeholder="Password *"
                                                value={data.password}
                                                onChange={(e) =>
                                                    setData(
                                                        "password",
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                                required
                                            />
                                        )}
                                    </div>
                                    <div className="flex gap-2 pt-2">
                                        <button
                                            type="button"
                                            onClick={closeModal}
                                            className="flex-1 border border-slate-200 py-2.5 rounded-2xl text-sm hover:bg-slate-50 transition"
                                        >
                                            Batal
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="flex-1 bg-gradient-to-r from-action to-action-end text-white py-2.5 rounded-2xl text-sm font-semibold shadow-lg transition disabled:opacity-50"
                                        >
                                            {editData ? "Perbarui" : "Simpan"}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
                <ConfirmDialog
                    open={!!deleteTarget}
                    title="Hapus Siswa?"
                    description={deleteTarget ? `Data siswa "${deleteTarget.nama}" beserta presensi & pembayarannya akan dihapus permanen.` : undefined}
                    confirmLabel="Hapus"
                    loading={deleting}
                    onConfirm={handleDelete}
                    onClose={() => setDeleteTarget(null)}
                />
            </div>
        </>
    );
}

