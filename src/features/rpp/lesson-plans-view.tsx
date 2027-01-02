"use client";

import type { FormEvent } from "react";
import type { LessonPlan, Teacher } from "@/lib/screen-data";
import { useState } from "react";
import { X } from "lucide-react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { errorMessage, useActionClient, useActionForm } from "@/lib/action-client";
import { useEscapeKey } from "@/lib/use-escape-key";
import toast from "react-hot-toast";
import { FileText, Upload } from "lucide-react";

type LessonPlansViewProps = {
    rpps: LessonPlan[];
    gurus: Pick<Teacher, "id" | "nama_lengkap">[];
    isAdmin: boolean;
    isGuru: boolean;
    myGuruId: string | null;
};

export default function LessonPlansView({ rpps, gurus, isAdmin, isGuru, myGuruId }: LessonPlansViewProps) {
    const { remove } = useActionClient();
    const [showModal, setShowModal] = useState(false);
    const [editData, setEditData] = useState<LessonPlan | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<{ id: string; nama: string } | null>(null);
    const [deleting, setDeleting] = useState(false);

    const { data, setData, post, put, reset, processing, errors } = useActionForm({
        mata_pelajaran: "",
        guru_id: "",
        file: null as File | null,
    });

    const openCreate = () => {
        reset();
        setEditData(null);
        setShowModal(true);
    };

    const openEdit = (rpp: LessonPlan) => {
        setEditData(rpp);
        setData({
            mata_pelajaran: rpp.mata_pelajaran,
            guru_id: rpp.guru_id,
            file: null,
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
        if (editData) {
            put(`/rpp/${editData.id}`, {
                onSuccess: () => {
                    closeModal();
                    toast.success("RPP berhasil diperbarui.");
                },
                onError: (errs) => toast.error(errorMessage(errs, "Gagal memperbarui RPP.")),
            });
        } else {
            post("/rpp", {
                onSuccess: () => {
                    closeModal();
                    toast.success("RPP berhasil diunggah.");
                },
                onError: (errs) => toast.error(errorMessage(errs, "Gagal mengunggah RPP.")),
            });
        }
    };

    const handleDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        remove(`/rpp/${deleteTarget.id}`, {
            onSuccess: () => toast.success("RPP berhasil dihapus."),
            onError: (errs) => toast.error(errorMessage(errs, "Gagal menghapus RPP.")),
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    const bisaEdit = (rpp: LessonPlan) => isAdmin || (isGuru && rpp.guru_id === myGuruId);

    return (
        <>
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-slate-800">
                        Unggah RPP
                    </h2>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="bg-gradient-to-r from-action to-action-end text-white px-4 py-2 rounded-2xl text-sm font-semibold shadow-lg hover:scale-[1.02] hover:shadow-xl transition"
                    >
                        + Unggah RPP
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {rpps.length === 0 && (
                        <p className="text-center text-slate-400 py-10 md:col-span-2">
                            Belum ada RPP
                        </p>
                    )}
                    {rpps.map((rpp) => (
                        <div
                            key={rpp.id}
                            className="rounded-2xl border border-teal-100 bg-surface px-4 py-1.5 shadow-sm"
                        >
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs bg-action/10 text-brand px-2.5 py-1 rounded-full font-medium">
                                    {rpp.mata_pelajaran}
                                </span>
                                {bisaEdit(rpp) && (
                                    <div className="flex gap-1">
                                        <button
                                            onClick={() => openEdit(rpp)}
                                            className="bg-slate-100 px-2.5 py-1 rounded-lg text-xs hover:bg-action/10 hover:text-brand transition"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() =>
                                                setDeleteTarget({
                                                    id: rpp.id,
                                                    nama: rpp.mata_pelajaran,
                                                })
                                            }
                                            className="bg-red-50 text-danger px-2.5 py-1 rounded-lg text-xs hover:bg-red-100 transition"
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="text-xs text-slate-500 space-y-0.5">
                                <div className="flex justify-between">
                                    <span className="text-slate-400">
                                        Mata Pelajaran
                                    </span>
                                    <span className="font-medium text-slate-600">
                                        {rpp.mata_pelajaran}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-400">Guru</span>
                                    <span className="font-medium text-slate-600">
                                        {rpp.guru?.nama_lengkap}
                                    </span>
                                </div>
                            </div>

                            <div className="mt-3 pt-3 border-t border-slate-100">
                                <a
                                    href={`/storage/${rpp.file}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block w-full text-center bg-gradient-to-r from-action to-action-end text-white px-3 py-2 rounded-full text-xs font-semibold hover:scale-105 transition"
                                >
                                    Unduh PDF
                                </a>
                            </div>
                        </div>
                    ))}
                </div>

                {showModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div
                            className="absolute inset-0 bg-black/50"
                            onClick={closeModal}
                        ></div>
                        <div className="relative bg-surface rounded-3xl shadow-xl w-full max-w-md p-6 border border-teal-100">
                            <div className="mb-4 flex items-center justify-between">
                                <h3 className="text-lg font-semibold text-slate-800">
                                    {editData ? "Edit" : "Unggah"} RPP
                                </h3>
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    aria-label="Tutup modal RPP"
                                    className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                                >
                                    <X className="size-4" aria-hidden="true" />
                                </button>
                            </div>
                            <form onSubmit={submit} className="space-y-3">
                                <input
                                    type="text"
                                    placeholder="Mata Pelajaran *"
                                    value={data.mata_pelajaran}
                                    onChange={(e) =>
                                        setData(
                                            "mata_pelajaran",
                                            e.target.value,
                                        )
                                    }
                                    className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                    required
                                />

                                {isAdmin && (
                                    <select
                                        value={data.guru_id}
                                        onChange={(e) =>
                                            setData("guru_id", e.target.value)
                                        }
                                        className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm bg-surface outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                        required
                                    >
                                        <option value="">Pilih Guru *</option>
                                        {gurus.map((g) => (
                                            <option key={g.id} value={g.id}>
                                                {g.nama_lengkap}
                                            </option>
                                        ))}
                                    </select>
                                )}

                                {/* Upload File Custom */}
                                <label className="cursor-pointer block">
                                    <input
                                        type="file"
                                        accept=".pdf"
                                        onChange={(e) =>
                                            setData("file", e.target.files?.[0] ?? null)
                                        }
                                        className="hidden"
                                    />
                                    <div className="border-2 border-dashed border-teal-200 rounded-2xl p-4 text-center hover:bg-teal-50 transition">
                                        {data.file ? (
                                            <div className="space-y-1">
                                                <FileText className="w-8 h-8 mx-auto text-brand" />
                                                <p className="text-sm font-medium text-slate-700 break-all">
                                                    {data.file.name}
                                                </p>
                                                <p className="text-xs text-slate-400">
                                                    Klik untuk ganti file
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="space-y-1">
                                                <Upload className="w-8 h-8 mx-auto text-slate-400" />
                                                <p className="text-sm font-medium text-slate-600">
                                                    Pilih File PDF
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </label>

                                {errors.file && (
                                    <p className="text-xs text-danger">
                                        {errors.file}
                                    </p>
                                )}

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
                                        {editData ? "Perbarui" : "Unggah"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
                <ConfirmDialog
                    open={!!deleteTarget}
                    title="Hapus RPP?"
                    description={deleteTarget ? `RPP "${deleteTarget.nama}" akan dihapus permanen.` : undefined}
                    confirmLabel="Hapus"
                    loading={deleting}
                    onConfirm={handleDelete}
                    onClose={() => setDeleteTarget(null)}
                />
            </div>
        </>
    );
}

