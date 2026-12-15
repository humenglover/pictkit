import "../globals.css";
import { DocumentHeadAssets, AdSenseScript } from "@/components/layout/DocumentHeadScripts";

export default function RootEntryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <DocumentHeadAssets />
      </head>
      <body className="bg-bg-base text-primary font-sans antialiased">
        <AdSenseScript />
        {children}
      </body>
    </html>
  );
}
