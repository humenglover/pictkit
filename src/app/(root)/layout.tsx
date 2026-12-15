import "../globals.css";
import { DocumentHeadAssets, AdSenseScript } from "@/components/layout/DocumentHeadScripts";

const INSTANT_LANG_REDIRECT = `
(function(){
  try {
    var ua = navigator.userAgent || "";
    if (/bot|crawler|spider|slurp|bingpreview|googlebot|baiduspider|yandex|duckduckbot|facebookexternalhit|twitterbot|linkedinbot|applebot|semrush|ahrefs|bytespider/i.test(ua)) return;
    document.documentElement.style.visibility = "hidden";
    var saved = null;
    try { saved = localStorage.getItem("lang"); } catch(e) {}
    var target = (saved === "zh" || saved === "en")
      ? "/" + saved
      : ((navigator.language || "").toLowerCase().indexOf("zh") === 0 ? "/zh" : "/en");
    window.location.replace(target);
  } catch(e) {
    window.location.replace("/en");
  }
})();
`;

export default function RootEntryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INSTANT_LANG_REDIRECT }} />
        <DocumentHeadAssets />
      </head>
      <body className="bg-bg-base text-primary font-sans antialiased">
        <AdSenseScript />
        {children}
      </body>
    </html>
  );
}
