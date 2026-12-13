import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { Navbar } from "@/components/navbar/Navbar";
import { ThemeProvider } from "@/components/theme-provider";
import { getCurrentUser } from "@/lib/auth/get-user";
// import { Footer } from "@/components/footer/Footer";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Pizza Hub | Hot & Fresh Artisan Slices",
  description:
    "Order handcrafted, wood-fired pizzas made with fresh, locally sourced ingredients.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // আপনার তৈরি করা server helper থেকে কারেন্ট ইউজার আনা হচ্ছে
  const { success, user } = await getCurrentUser();

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <Toaster position="top-right" />

          {/* Set isAuthenticated to true when success is true and a user exists. */}
          <Navbar initialUser={success ? user : null} />

          <main className="flex-1">{children}</main>

          {/* <Footer /> */}
        </ThemeProvider>
      </body>
    </html>
  );
}