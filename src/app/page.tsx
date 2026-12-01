import type { Metadata } from "next";
import { House } from "lucide-react";
import { PagePlaceholder } from "@/components/layout/PagePlaceholder";

export const metadata: Metadata = { title: "Home" };

export default function HomePage() {
  return (
    <PagePlaceholder
      icon={House}
      eyebrow="Home"
      title="Nothing here yet"
      description="This space is intentionally left blank."
    />
  );
}