"use client";

import type { FormEvent } from "react";
import type { Teacher } from "@/lib/screen-data";
import { useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { InfoRow } from "@/components/info-row";
import { errorMessage, useActionClient, useActionForm } from "@/lib/action-client";
import { useEscapeKey } from "@/lib/use-escape-key";
import { Copy, X } from "lucide-react";
import toast from "react-hot-toast";

export default function TeachersView({ gurus, isAdmin }: { gurus: Teacher[]; isAdmin: boolean }) {
    const { remove } = useActionClient();
    const [showModal, setShowModal] = useState(false);
    const [editData, setEditData] = useState<Teacher | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<{ id: string; nama: string } | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [search, setSearch] = useState("");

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

    const { data, setData, post, put, reset, processing } = useActionForm({
        username: "",
        nik: "",
        nama_lengkap: "",
        tempat_lahir: "",
        tanggal_lahir: "",
        jenis_kelamin: "",
        pendidikan_terakhir: "",
        alamat: "",
        status: "aktif",
        status_kepegawaian: "",
        tanggal_mulai_tugas: "",
        nomor_hp: "",
        password: "",
    });

    const openCreate = () => {
        reset();
        setEditData(null);
        setShowModal(true);
    };
    const openEdit = (u: Teacher) => {
        setEditData(u);
        setData({
            username: u.user?.username || "",
            nik: u.nik || "",
            nama_lengkap: u.nama_lengkap,
            tempat_lahir: u.tempat_lahir || "",
            tanggal_lahir: u.tanggal_lahir || "",
            jenis_kelamin: u.jenis_kelamin || "",
            pendidikan_terakhir: u.pendidikan_terakhir || "",
            alamat: u.alamat || "",
            status: u.status || "aktif",
            status_kepegawaian: u.status_kepegawaian || "",
            tanggal_mulai_tugas: u.tanggal_mulai_tugas || "",
            nomor_hp: u.nomor_hp || "",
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
            ? put(`/guru/${editData.id}`, {
                  onSuccess: () => {
                      closeModal();
                      toast.success("Guru berhasil diperbarui.");
                  },
                  onError: (errs) => toast.error(errorMessage(errs, "Gagal memperbarui guru.")),
              })
            : post("/guru", {
                  onSuccess: () => {
                      closeModal();
                      toast.success("Guru berhasil ditambahkan.");
                  },
                  onError: (errs) => toast.error(errorMessage(errs, "Gagal menambahkan guru.")),
              });
    };
    const handleDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        remove(`/guru/${deleteTarget.id}`, {
            onSuccess: () => toast.success("Guru berhasil dihapus."),
            onError: (errs) => toast.error(errorMessage(errs, "Gagal menghapus guru.")),
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    const filtered = gurus.filter(
        (u) =>
            u.nama_lengkap?.toLowerCase().includes(search.toLowerCase()) ||
            u.nik?.toLowerCase().includes(search.toLowerCase()) ||
            u.user?.username?.toLowerCase().includes(search.toLowerCase()),
    );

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
                        Data Guru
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
                        placeholder="Cari nama, NIK, atau username..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                    />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {filtered.length === 0 && (
                        <p className="text-center text-slate-400 py-10 sm:col-span-2">
                            Tidak ada data guru
                        </p>
                    )}
                    {filtered.map((u) => (
                        <div
                            key={u.id}
                            className="rounded-2xl border border-teal-100 bg-surface px-4 py-1.5 shadow-sm hover:shadow-md transition-shadow"
                        >
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                    <span
                                        className={`text-xs px-2.5 py-1 rounded-full font-medium ${u.status === "aktif" ? "bg-emerald-50 text-success" : "bg-red-50 text-danger"}`}
                                    >
                                        {u.status?.charAt(0).toUpperCase() +
                                            u.status?.slice(1)}
                                    </span>
                                </div>
                                {isAdmin && (
                                    <div className="flex gap-1">
                                        <button
                                            onClick={() => openEdit(u)}
                                            className="bg-slate-100 px-2.5 py-1 rounded-lg text-xs hover:bg-action/10 hover:text-brand transition"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() =>
                                                setDeleteTarget({
                                                    id: u.id,
                                                    nama: u.nama_lengkap,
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
                                {u.nama_lengkap}
                            </h3>
                            <div className="text-xs text-slate-500 space-y-0.5">
                                {u.user?.username && (
                                    <InfoRow
                                        label="Username"
                                        value={u.user.username}
                                    />
                                )}
                                {u.nik && (
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">
                                            NIK
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium text-slate-600">
                                                {u.nik}
                                            </span>
                                            <button
                                                onClick={() => salin(u.nik)}
                                                className="text-slate-400 hover:text-brand"
                                                aria-label="Salin NIK"
                                            >
                                                <Copy className="w-3 h-3" />
                                            </button>
                                        </div>
                                    </div>
                                )}
                                {(u.tempat_lahir || u.tanggal_lahir) && (
                                    <InfoRow
                                        label="TTL"
                                        value={`${u.tempat_lahir || "-"}, ${formatTgl(u.tanggal_lahir) || "-"}`}
                                    />
                                )}
                                {u.jenis_kelamin && (
                                    <InfoRow
                                        label="JK"
                                        value={
                                            u.jenis_kelamin === "laki-laki"
                                                ? "Laki-laki"
                                                : "Perempuan"
                                        }
                                    />
                                )}
                                {u.pendidikan_terakhir && (
                                    <InfoRow
                                        label="Pendidikan"
                                        value={u.pendidikan_terakhir}
                                    />
                                )}
                                {u.status_kepegawaian && (
                                    <InfoRow
                                        label="Kepegawaian"
                                        value={u.status_kepegawaian}
                                    />
                                )}
                                {u.nomor_hp && (
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">
                                            HP
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium text-slate-600">
                                                {u.nomor_hp}
                                            </span>
                                            <button
                                                onClick={() =>
                                                    salin(u.nomor_hp)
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

                {showModal && isAdmin && (
                    <div className="fixed inset-0 z-50 overflow-y-auto">
                        <div className="flex min-h-full items-center justify-center p-4">
                            <div
                                className="fixed inset-0 bg-black/50"
                                onClick={closeModal}
                            ></div>
                            <div className="relative bg-surface rounded-3xl shadow-xl w-full max-w-sm md:max-w-2xl p-6 border border-teal-100 my-4">
                                <div className="mb-4 flex items-center justify-between">
                                    <h3 className="text-lg font-semibold text-slate-800">
                                        {editData ? "Edit" : "Tambah"} Guru
                                    </h3>
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        aria-label="Tutup modal guru"
                                        className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                                    >
                                        <X className="size-4" aria-hidden="true" />
                                    </button>
                                </div>
                                <form
                                    onSubmit={submit}
                                    className="space-y-2.5 max-h-[70vh] md:max-h-[80vh] overflow-y-auto pr-1"
                                >
                                    <div className="md:grid md:grid-rows-7 md:grid-flow-col md:auto-cols-fr md:gap-x-4 md:gap-y-2.5 space-y-2.5 md:space-y-0">
                                        <input
                                            type="text"
                                            placeholder="Username *"
                                            value={data.username}
                                            onChange={(e) =>
                                                setData(
                                                    "username",
                                                    e.target.value,
                                                )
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

                                        <div>
                                            <label className="text-xs text-slate-400 mb-1 block">
                                                Tanggal Lahir
                                            </label>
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
                                                Jenis Kelamin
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

                                        <select
                                            value={data.status_kepegawaian}
                                            onChange={(e) =>
                                                setData(
                                                    "status_kepegawaian",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm bg-surface outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                        >
                                            <option value="">
                                                Status Kepegawaian
                                            </option>
                                            <option value="PNS">PNS</option>
                                            <option value="PPPK">PPPK</option>
                                            <option value="Honorer">
                                                Honorer
                                            </option>
                                        </select>

                                        <div>
                                            <label className="text-xs text-slate-400 mb-1 block">
                                                Mulai Tugas
                                            </label>
                                            <input
                                                type="date"
                                                value={data.tanggal_mulai_tugas}
                                                onChange={(e) =>
                                                    setData(
                                                        "tanggal_mulai_tugas",
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                            />
                                        </div>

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
                    title="Hapus Guru?"
                    description={deleteTarget ? `Data guru "${deleteTarget.nama}" akan dihapus permanen.` : undefined}
                    confirmLabel="Hapus"
                    loading={deleting}
                    onConfirm={handleDelete}
                    onClose={() => setDeleteTarget(null)}
                />
            </div>
        </>
    );
}

