import type { Metadata } from "next";
import { MatchesPage } from "@/components/matches/MatchesPage";

export const metadata: Metadata = { title: "Matches" };

export default function MatchesRoute() {
  return <MatchesPage />;
}