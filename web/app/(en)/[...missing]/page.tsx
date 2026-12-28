import { notFound } from "next/navigation";
import { missingMetadata } from "@/lib/metadata";

// Catches every address without a page.
export const metadata = missingMetadata("en");

export default function Page() {
  notFound();
}
