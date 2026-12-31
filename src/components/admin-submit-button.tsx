"use client";

import { LoaderCircle } from "lucide-react";
import { useFormStatus } from "react-dom";

type Props = {
  label: string;
  pendingLabel: string;
  className: string;
};

export function AdminSubmitButton({ label, pendingLabel, className }: Props) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={`${className} inline-flex items-center justify-center gap-2 disabled:cursor-wait disabled:opacity-70`}
    >
      {pending ? <LoaderCircle size={15} className="animate-spin" /> : null}
      {pending ? pendingLabel : label}
    </button>
  );
}
