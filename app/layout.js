import { ClerkProvider } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { Outfit } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "../components/ThemeProvider";
import { ToastProvider } from "../components/Toast";
import VoiceAssistant from "./_components/VoiceAssistant";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "LearnCraft AI - Generate. Learn. Master.",
  description:
    "Build AI-curated full courses from a single prompt. Get video lessons, transcriptions, study notes, PDFs, and MCQs — all generated in seconds.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "LearnCraft AI",
  },
};

export const viewport = {
  themeColor: "#060612",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider appearance={{ baseTheme: dark }}>
      <html lang="en" className="dark" data-scroll-behavior="smooth" suppressHydrationWarning>
        <body className={`${outfit.variable} font-sans antialiased`} suppressHydrationWarning>
          <ThemeProvider>
            <ToastProvider>
              {children}
              <VoiceAssistant />
            </ToastProvider>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
