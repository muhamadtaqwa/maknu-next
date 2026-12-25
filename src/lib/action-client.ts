"use client";

import { useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import toast from "react-hot-toast";
import { startTopProgress } from "@/components/top-progress-bar";

export type Errors = Record<string, string>;
export type Payload = Record<string, unknown>;

export type ActionOptions = {
  replace?: boolean;
  scroll?: boolean;
  onSuccess?: () => void;
  onError?: (errors: Errors) => void;
  onFinish?: () => void;
};

export function errorMessage(errors: Errors | undefined, fallback: string) {
  const first = errors ? Object.values(errors).find((msg) => typeof msg === "string" && msg.trim()) : undefined;
  return first || fallback;
}

export function buildQueryUrl(path: string, params: Payload = {}) {
  const url = new URL(path, "http://localhost");
  for (const [key, value] of Object.entries(params)) {
    if (value != null && value !== "") url.searchParams.set(key, String(value));
  }
  return url.pathname + url.search;
}

async function sendAction(
  router: ReturnType<typeof useRouter>,
  method: "POST" | "PUT" | "DELETE",
  path: string,
  data: Payload,
  options: ActionOptions = {},
) {
  const multipart = Object.values(data).some((value) => value instanceof File);
  const form = new FormData();
  if (multipart) {
    for (const [key, value] of Object.entries(data)) {
      if (value != null) form.append(key, value instanceof File ? value : String(value));
    }
  }
  try {
    const response = await fetch("/api/actions" + path, {
      method,
      headers: multipart
        ? { "X-Maknu-Action": "1" }
        : { "Content-Type": "application/json", "X-Maknu-Action": "1" },
      body: method === "DELETE" ? undefined : multipart ? form : JSON.stringify(data),
    });
    const isJson = response.headers.get("content-type")?.includes("application/json");
    const result = isJson ? await response.json() : {};
    if (response.status === 401 && path !== "/login") {
      startTopProgress();
      router.replace("/login");
      router.refresh();
      return;
    }
    if (!response.ok) {
      const errors: Errors = result.errors ?? { form: result.message ?? "Permintaan gagal." };
      if (options.onError) options.onError(errors);
      else toast.error(errorMessage(errors, "Permintaan gagal."));
      return;
    }
    options.onSuccess?.();
    if (result.redirect) {
      startTopProgress();
      router.replace(result.redirect);
      router.refresh();
    } else {
      if (!options.onSuccess && result.message) toast.success(result.message);
      router.refresh();
    }
  } catch {
    const errors = { form: "Gagal menghubungi server." };
    if (options.onError) options.onError(errors);
    else toast.error(errors.form);
  } finally {
    options.onFinish?.();
  }
}

export function useActionClient() {
  const router = useRouter();

  const post = useCallback(
    (path: string, data: Payload = {}, options?: ActionOptions) => sendAction(router, "POST", path, data, options),
    [router],
  );
  const put = useCallback(
    (path: string, data: Payload = {}, options?: ActionOptions) => sendAction(router, "PUT", path, data, options),
    [router],
  );
  const remove = useCallback(
    (path: string, options?: ActionOptions) => sendAction(router, "DELETE", path, {}, options),
    [router],
  );
  const navigate = useCallback(
    (path: string | null, params: Payload = {}, options: ActionOptions = {}) => {
      if (!path) return;
      const target = buildQueryUrl(path, params);
      if (target !== window.location.pathname + window.location.search) {
        startTopProgress();
      }
      const scroll = options.scroll ?? true;
      if (options.replace) router.replace(target, { scroll });
      else router.push(target, { scroll });
    },
    [router],
  );

  return { post, put, remove, navigate };
}

export function useActionForm<T extends Payload>(initial: T) {
  const router = useRouter();
  const defaults = useRef(initial);
  const [data, updateData] = useState(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [processing, setProcessing] = useState(false);

  function setData(next: T | ((previous: T) => T)): void;
  function setData<Key extends keyof T>(key: Key, value: T[Key]): void;
  function setData(key: keyof T | T | ((previous: T) => T), value?: T[keyof T]) {
    if (typeof key === "object" || typeof key === "function") updateData(key);
    else updateData((previous) => ({ ...previous, [key]: value }));
  }

  function reset(...keys: (keyof T)[]) {
    updateData((previous) =>
      keys.length
        ? { ...previous, ...Object.fromEntries(keys.map((key) => [key, defaults.current[key]])) }
        : defaults.current,
    );
    setErrors({});
  }

  function submit(method: "POST" | "PUT", path: string, options: ActionOptions = {}) {
    setProcessing(true);
    setErrors({});
    return sendAction(router, method, path, data, {
      ...options,
      onError: (nextErrors) => {
        setErrors(nextErrors);
        options.onError?.(nextErrors);
      },
      onFinish: () => {
        setProcessing(false);
        options.onFinish?.();
      },
    });
  }

  return {
    data,
    setData,
    errors,
    processing,
    reset,
    clearErrors: () => setErrors({}),
    post: (path: string, options?: ActionOptions) => submit("POST", path, options),
    put: (path: string, options?: ActionOptions) => submit("PUT", path, options),
  };
}
