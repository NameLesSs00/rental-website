import { Suspense } from "react";
import type { Metadata } from "next";
import SettlementsContent from "@/components/SettlementsContent";

export const metadata: Metadata = {
  title: "Settlements | Admin",
  description: "Manage property settlements, deliveries, and settlement reports.",
};

export default function SettlementsPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-[14px] text-[#8a9a94]">Loading settlements...</div>}>
      <SettlementsContent />
    </Suspense>
  );
}
