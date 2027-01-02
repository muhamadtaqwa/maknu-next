"use client";

import type { FormEvent } from "react";
import type { Agenda } from "@/lib/screen-data";
import { useState } from "react";
import { X } from "lucide-react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { errorMessage, useActionClient, useActionForm } from "@/lib/action-client";
import { useEscapeKey } from "@/lib/use-escape-key";
import toast from "react-hot-toast";

export default function TimelineView({ timeline, isAdmin }: { timeline: Agenda[]; isAdmin: boolean }) {
    const { remove } = useActionClient();
    const [showForm, setShowForm] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Agenda | null>(null);
    const [deleting, setDeleting] = useState(false);

    useEscapeKey(showForm, () => setShowForm(false));

    const { data, setData, post, put, reset, processing } = useActionForm({
        tanggal: "",
        waktu: "",
        acara: "",
        tempat: "",
    });

    const openCreate = () => {
        reset();
        setEditId(null);
        setShowForm(true);
    };
    const openEdit = (item: Agenda) => {
        setEditId(item.id);
        setData({
            tanggal: item.tanggal,
            waktu: item.waktu || "",
            acara: item.acara,
            tempat: item.tempat || "",
        });
        setShowForm(true);
    };
    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        return editId
            ? put(`/timeline/${editId}`, {
                  onSuccess: () => {
                      reset();
                      setShowForm(false);
                      toast.success("Acara berhasil diperbarui.");
                  },
                  onError: (errs) => toast.error(errorMessage(errs, "Gagal memperbarui acara.")),
              })
            : post("/timeline", {
                  onSuccess: () => {
                      reset();
                      setShowForm(false);
                      toast.success("Acara berhasil ditambahkan.");
                  },
                  onError: (errs) => toast.error(errorMessage(errs, "Gagal menambahkan acara.")),
              });
    };
    const handleDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        remove(`/timeline/${deleteTarget.id}`, {
            onSuccess: () => toast.success("Acara berhasil dihapus."),
            onError: (errs) => toast.error(errorMessage(errs, "Gagal menghapus acara.")),
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <>
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-slate-800">
                        Timeline Sekolah
                    </h2>
                    {isAdmin && (
                        <button
                            onClick={openCreate}
                            className="bg-gradient-to-r from-action to-action-end text-white px-4 py-2 rounded-2xl text-sm font-semibold shadow-lg"
                        >
                            + Tambah
                        </button>
                    )}
                </div>

                {showForm && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div
                            className="absolute inset-0 bg-black/50"
                            onClick={() => setShowForm(false)}
                        ></div>
                        <div className="relative bg-surface rounded-3xl shadow-xl w-full max-w-md p-6 border border-teal-100">
                            <div className="mb-4 flex items-center justify-between">
                                <h3 className="text-lg font-semibold text-slate-800">
                                    {editId ? "Edit" : "Tambah"} Acara
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    aria-label="Tutup modal acara"
                                    className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                                >
                                    <X className="size-4" aria-hidden="true" />
                                </button>
                            </div>
                            <form onSubmit={submit} className="space-y-3">
                                <div className="grid grid-cols-2 gap-2">
                                    <input
                                        type="date"
                                        value={data.tanggal}
                                        onChange={(e) =>
                                            setData("tanggal", e.target.value)
                                        }
                                        className="border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                        required
                                    />
                                    <input
                                        type="time"
                                        value={data.waktu}
                                        onChange={(e) =>
                                            setData("waktu", e.target.value)
                                        }
                                        className="border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                    />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Nama Acara *"
                                    value={data.acara}
                                    onChange={(e) =>
                                        setData("acara", e.target.value)
                                    }
                                    className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="Tempat"
                                    value={data.tempat}
                                    onChange={(e) =>
                                        setData("tempat", e.target.value)
                                    }
                                    className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                                />
                                <div className="flex gap-2 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowForm(false)}
                                        className="flex-1 border border-slate-200 py-3 rounded-2xl text-sm"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="flex-1 bg-gradient-to-r from-action to-action-end text-white py-3 rounded-2xl text-sm font-semibold"
                                    >
                                        {editId ? "Perbarui" : "Simpan"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                <div className="relative pl-6 ml-[7px] space-y-3 before:absolute before:left-0 before:top-0 before:bottom-0 before:w-0.5 before:bg-action/20">
                    {timeline.length === 0 && (
                        <p className="text-slate-400 text-sm">
                            Belum ada acara
                        </p>
                    )}
                    {timeline.map((item) => (
                        <div key={item.id} className="relative">
                            <div className="absolute -left-[31px] top-5 w-4 h-4 bg-action rounded-full border-2 border-white shadow"></div>
                            <div className="bg-surface rounded-2xl border border-teal-100 shadow-sm px-4 py-1.5">
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        <p className="text-xs text-brand font-medium">
                                            {new Date(
                                                item.tanggal,
                                            ).toLocaleDateString("id-ID", {
                                                weekday: "long",
                                                day: "numeric",
                                                month: "short",
                                                year: "numeric",
                                            })}
                                            {item.waktu &&
                                                ` • ${item.waktu.slice(0, 5)}`}
                                            {item.tempat && ` • ${item.tempat}`}
                                        </p>
                                        <p className="text-sm font-medium text-slate-800 mt-0.5">
                                            {item.acara}
                                        </p>
                                    </div>
                                    {isAdmin && (
                                        <div className="flex flex-col border-l border-slate-200 pl-2 ml-2">
                                            <button
                                                onClick={() => openEdit(item)}
                                                className="text-xs text-slate-400 py-0.5"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => setDeleteTarget(item)}
                                                className="text-xs text-danger py-0.5 border-t border-slate-100"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                <ConfirmDialog
                    open={!!deleteTarget}
                    title="Hapus Acara?"
                    description={deleteTarget ? `Acara "${deleteTarget.acara}" akan dihapus permanen.` : undefined}
                    confirmLabel="Hapus"
                    loading={deleting}
                    onConfirm={handleDelete}
                    onClose={() => setDeleteTarget(null)}
                />
            </div>
        </>
    );
}

