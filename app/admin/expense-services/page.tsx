import type { Metadata } from "next";
import ExpenseServicesContent from "@/components/ExpenseServicesContent";

export const metadata: Metadata = {
  title: "Expense Services | Admin",
  description: "Create, edit, search and manage expense service categories.",
};

export default function ExpenseServicesPage() {
  return <ExpenseServicesContent />;
}
