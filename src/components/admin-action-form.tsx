"use client";

import { useActionState } from "react";
import type { FormHTMLAttributes, ReactNode } from "react";
import { CheckCircle2, CircleAlert } from "lucide-react";

type ActionResult = { status?: string; error?: string } | undefined;
type AdminAction = (formData: FormData) => Promise<ActionResult | void>;

type Props = Omit<FormHTMLAttributes<HTMLFormElement>, "action"> & {
  action: AdminAction;
  children: ReactNode;
};

export function AdminActionForm({ action, children, ...props }: Props) {
  const [result, formAction] = useActionState<ActionResult, FormData>(
    async (_previous, formData) => {
      try {
        return (await action(formData)) || { status: "saved" };
      } catch (error) {
        return { error: error instanceof Error ? error.message : "Could not save this change." };
      }
    },
    undefined
  );

  return (
    <form action={formAction} {...props}>
      {children}
      {result?.status ? (
        <p className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 size={16} />
          {result.status === "deleted"
            ? "Deleted successfully"
            : result.status === "cv"
              ? "CV uploaded successfully"
              : result.status === "synced"
                ? "All portfolio data saved successfully"
                : result.status === "added"
                  ? "Added successfully"
                  : "Saved successfully"}
        </p>
      ) : null}
      {result?.error ? (
        <p className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-red-600 dark:text-red-400">
          <CircleAlert size={16} /> {result.error}
        </p>
      ) : null}
    </form>
  );
}
