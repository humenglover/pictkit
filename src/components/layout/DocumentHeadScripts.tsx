import Script from "next/script";

const THEME_INIT_SCRIPT = `
(function(){
  try {
    var s = localStorage.getItem('theme');
    var d = s === 'dark' || (!s && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (d) document.documentElement.classList.add('dark');
    var c = d ? '#111410' : '#fafbf5';
    document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){ m.setAttribute('content', c); });
  } catch(e){}
})();
`;

export function DocumentHeadAssets() {
  return (
    <>
      <meta name="application-name" content="PictKit" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-title" content="PictKit" />
      <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      <meta name="msapplication-TileColor" content="#fafbf5" />

      <link rel="icon" type="image/svg+xml" sizes="any" href="/favicon.svg?v=peak2" />
      <link rel="icon" type="image/x-icon" sizes="16x16 32x32 48x48" href="/favicon.ico?v=peak2" />
      <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png?v=peak2" />
      <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=peak2" />
      <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png?v=peak2" />
      <link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png?v=peak2" />
      <link rel="icon" type="image/png" sizes="512x512" href="/icons/pwa-512x512.png?v=peak2" />
      <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=peak2" />
      <link rel="manifest" href="/manifest.webmanifest" />

      <meta name="google-adsense-account" content="ca-pub-8411665379717170" />
      <meta name="theme-color" content="#fafbf5" media="(prefers-color-scheme: light)" />
      <meta name="theme-color" content="#111410" media="(prefers-color-scheme: dark)" />
      <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      <script async src="https://www.googletagmanager.com/gtag/js?id=G-HL7L2HEE3F" />
      <script
        id="google-gtag-init"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-HL7L2HEE3F');
          `,
        }}
      />
    </>
  );
}

export function AdSenseScript() {
  return (
    <Script
      id="google-adsense"
      src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8411665379717170"
      strategy="afterInteractive"
      crossOrigin="anonymous"
    />
  );
}
