/** Opens a second button first, so one wrong click deletes nothing. */
export function Delete({ action, what }: { action: () => Promise<void>; what: string }) {
  return (
    <details className="delete">
      <summary>Delete</summary>
      <form action={action}><button className="button danger small">Yes, delete {what}</button></form>
    </details>
  );
}
