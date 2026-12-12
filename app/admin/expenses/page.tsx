import { Suspense } from "react";
import type { Metadata } from "next";
import ExpensesContent from "@/components/ExpensesContent";

export const metadata: Metadata = {
  title: "Expenses | Admin",
  description: "Manage property expenses, bulk entries, and expense filters.",
};

export default function ExpensesPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-[14px] text-[#8a9a94]">Loading expenses...</div>}>
      <ExpensesContent />
    </Suspense>
  );
}
