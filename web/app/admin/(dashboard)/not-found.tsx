import Link from "next/link";

export default function NotFound() {
  return (
    <div className="narrow">
      <h1>Not found</h1>
      <p>This entry does not exist, or it was deleted.</p>
      <p><Link href="/admin">Go to leads</Link></p>
    </div>
  );
}
