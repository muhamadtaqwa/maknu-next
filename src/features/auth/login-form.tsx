"use client";

import Image from "next/image";
import type { FormEvent } from "react";
import { useState } from "react";
import { useActionForm } from "@/lib/action-client";
import { useEscapeKey } from "@/lib/use-escape-key";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { InstallButton } from "@/components/install-button";
import { Eye, EyeOff, X } from "lucide-react";

export default function LoginForm({ currentYear }: { currentYear: number }) {
    const [showPassword, setShowPassword] = useState(false);
    const [showLupa, setShowLupa] = useState(false);

    useEscapeKey(showLupa, () => setShowLupa(false));

    const { data, setData, post, errors, processing } = useActionForm({
        username: "",
        password: "",
    });

    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        post("/login");
    };

    return (
        <div className="relative min-h-screen overflow-hidden bg-canvas flex items-center justify-center p-6 pt-20 md:p-0">
            <ThemeToggle className="absolute right-5 top-5 z-10" />
            <div
                className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-action/20 blur-3xl"
                aria-hidden="true"
            ></div>
            <div
                className="absolute -bottom-40 -right-40 h-[420px] w-[420px] rounded-full bg-action/20 blur-3xl"
                aria-hidden="true"
            ></div>

            <div className="relative w-full max-w-4xl">
                <div className="grid md:grid-cols-2 md:gap-0 items-center">
                    <div className="hidden md:flex flex-col items-center justify-center p-10 text-center">
                        <Image
                            src="/images/icon-512.png"
                            width={512}
                            height={512}
                            alt="Logo Sekolah"
                            className="h-auto w-40 mb-4"
                        />
                        <h1 className="text-3xl font-bold text-slate-800">
                            MAK NU 01 Kota Semarang
                        </h1>
                        <p className="mt-2 text-slate-500">
                            Sistem Informasi Sekolah
                        </p>
                        <p className="mt-6 text-xs text-slate-400">
                            © {currentYear} MAK NU 01 Kota Semarang
                        </p>
                    </div>

                    <div className="w-full max-w-md mx-auto md:mx-0 md:ml-auto">
                        <div className="mb-8 text-center md:hidden">
                            <Image
                                src="/images/icon-192.png"
                                width={192}
                                height={192}
                                alt="Logo MAK NU 01 Kota Semarang"
                                className="mx-auto h-auto w-32"
                            />
                            <h1 className="mt-4 text-2xl font-bold text-slate-800">
                                MAK NU 01 Kota Semarang
                            </h1>
                            <p className="mt-2 text-slate-500 text-sm">
                                Sistem Informasi Sekolah
                            </p>
                        </div>

                        <div className="rounded-3xl border border-teal-100 bg-surface px-8 py-6 shadow-xl">
                            <h2 className="mb-6 text-center text-2xl font-bold text-slate-700">
                                Selamat Datang
                            </h2>

                            {(errors.auth || errors.form || errors.error) && (
                                <div
                                    role="alert"
                                    aria-live="assertive"
                                    className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-danger"
                                >
                                    {errors.auth || errors.form || errors.error}
                                </div>
                            )}

                            <form
                                onSubmit={submit}
                                className="space-y-5"
                                noValidate
                            >
                                <div>
                                    <label
                                        htmlFor="username"
                                        className="mb-2 block text-sm font-semibold text-slate-600"
                                    >
                                        Username
                                    </label>
                                    <input
                                        id="username"
                                        name="username"
                                        type="text"
                                        autoComplete="username"
                                        value={data.username}
                                        onChange={(e) =>
                                            setData("username", e.target.value)
                                        }
                                        disabled={processing}
                                        placeholder="Masukkan Username"
                                        className="w-full rounded-2xl border border-slate-200 bg-surface px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-70"
                                    />
                                    {errors.username && (
                                        <p className="mt-1.5 text-sm text-danger">
                                            {errors.username}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="password"
                                        className="mb-2 block text-sm font-semibold text-slate-600"
                                    >
                                        Password
                                    </label>
                                    <div className="relative">
                                        <input
                                            id="password"
                                            name="password"
                                            type={
                                                showPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            autoComplete="current-password"
                                            value={data.password}
                                            onChange={(e) =>
                                                setData(
                                                    "password",
                                                    e.target.value,
                                                )
                                            }
                                            disabled={processing}
                                            placeholder="Masukkan Password"
                                            className="w-full rounded-2xl border border-slate-200 bg-surface px-4 py-2.5 pr-12 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-70"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPassword(!showPassword)
                                            }
                                            disabled={processing}
                                            aria-label={
                                                showPassword
                                                    ? "Sembunyikan password"
                                                    : "Tampilkan password"
                                            }
                                            className="absolute right-5 top-1/2 -translate-y-1/2 text-brand transition hover:opacity-75"
                                        >
                                            {showPassword ? (
                                                <EyeOff size={20} />
                                            ) : (
                                                <Eye size={20} />
                                            )}
                                        </button>
                                    </div>
                                    {errors.password && (
                                        <p className="mt-1.5 text-sm text-danger">
                                            {errors.password}
                                        </p>
                                    )}
                                </div>

                                <div className="flex justify-end">
                                    <button
                                        type="button"
                                        onClick={() => setShowLupa(true)}
                                        className="rounded text-sm text-brand hover:underline focus:outline-none focus:ring-2 focus:ring-teal-200"
                                    >
                                        Lupa Password?
                                    </button>
                                </div>

                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full rounded-2xl bg-gradient-to-r from-action to-action-end py-3 font-semibold text-white shadow-lg transition duration-300 hover:scale-[1.02] hover:shadow-xl disabled:pointer-events-none disabled:opacity-50"
                                >
                                    {processing ? "Sedang masuk..." : "Masuk"}
                                </Button>
                            </form>
                        </div>

                        <InstallButton
                            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-teal-100 bg-surface py-2.5 text-sm font-semibold text-brand shadow-sm transition hover:bg-action/5"
                        />

                        <p className="mt-6 text-center text-sm text-slate-500 md:hidden">
                            © {currentYear} MAK NU 01 Kota Semarang
                        </p>
                    </div>
                </div>
            </div>

            {/* Lupa Password Modal */}
            {showLupa && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-black/50"
                        onClick={() => setShowLupa(false)}
                        aria-hidden="true"
                    ></div>
                    <div className="relative bg-surface rounded-3xl shadow-xl w-full max-w-sm p-6 border border-teal-100 text-center">
                        <button
                            type="button"
                            onClick={() => setShowLupa(false)}
                            aria-label="Tutup modal lupa password"
                            className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                        >
                            <X className="size-4" aria-hidden="true" />
                        </button>
                        <h3 className="font-semibold text-lg text-slate-800">
                            Lupa Password?
                        </h3>
                        <p className="text-sm text-slate-500 mt-2">
                            Hubungi Admin Sekolah
                        </p>
                        <p className="text-xl font-bold text-brand mt-2">
                            08985949733
                        </p>
                        <button
                            onClick={() => setShowLupa(false)}
                            className="mt-6 w-full bg-gradient-to-r from-action to-action-end text-white py-2.5 rounded-2xl text-sm font-semibold shadow-lg hover:scale-[1.02] transition"
                        >
                            Tutup
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}



