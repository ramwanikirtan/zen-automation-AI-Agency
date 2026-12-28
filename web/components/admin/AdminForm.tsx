"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent, type ReactNode } from "react";

export interface FormState {
  error?: string;
  /** Replaces the form with this text. */
  done?: string;
  /** A new number empties the form. */
  saved?: number;
}

interface AdminFormProps {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  submit: string;
  danger?: boolean;
  className?: string;
  children?: ReactNode;
}

/** A form that shows errors and keeps what was typed until it is saved. */
export function AdminForm({ action, submit, danger, className, children }: AdminFormProps) {
  const [state, run, pending] = useActionState(action, {});
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.saved) ref.current?.reset();
  }, [state.saved]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    // Sending it ourselves stops React from emptying the form after an error.
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    startTransition(() => run(form));
  }

  if (state.done) return <p className="notice" role="status">{state.done}</p>;
  return (
    <form action={run} onSubmit={onSubmit} className={className ? `stack ${className}` : "stack"} ref={ref}>
      {children}
      {state.error && <p className="problem" role="alert">{state.error}</p>}
      <button className={danger ? "button danger" : "button main"} disabled={pending}>{pending ? "One moment" : submit}</button>
    </form>
  );
}
