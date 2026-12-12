import type { Metadata } from "next";
import OwnersContent from "@/components/OwnersContent";

export const metadata: Metadata = {
  title: "Owners | Admin",
  description: "Manage property owners and property ownership assignments.",
};

export default function OwnersPage() {
  return <OwnersContent />;
}
