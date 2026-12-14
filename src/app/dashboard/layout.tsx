import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Dashboard · PizzaHub",
  description:
    "Your PizzaHub dashboard — orders, pizzas, premium status, and account settings by role.",
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return children;
}
