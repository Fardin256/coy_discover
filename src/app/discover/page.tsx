import type { Metadata } from "next";
import { DiscoverPage } from "@/components/discover/DiscoverPage";

export const metadata: Metadata = { title: "Discover" };

export default function DiscoverRoute() {
  return (
    <>
      <h1 className="sr-only">Discover</h1>
      <DiscoverPage />
    </>
  );
}