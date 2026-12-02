import type { Metadata } from "next";
import { Dashboard } from "@/features/links/components/dashboard";

export const metadata: Metadata = { title: "Your dashboard · Shortly" };

export default function DashboardPage() {
  return <Dashboard />;
}
