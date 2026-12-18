import "./globals.css";
import { FarmProvider } from "@/context/FarmContext";
import AppShell from "@/components/AppShell";

export const metadata = {
  title: "AgriWater AI | Smart Irrigation Assistant",
  description: "Weather-aware crop water estimates and AI irrigation guidance for smallholder farms.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <FarmProvider>
          <AppShell>{children}</AppShell>
        </FarmProvider>
      </body>
    </html>
  );
}
