import Script from "next/script";

const THEME_INIT_SCRIPT = `
(function(){
  try {
    var s = localStorage.getItem('theme');
    var d = s === 'dark' || (!s && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (d) document.documentElement.classList.add('dark');
  } catch(e){}
})();
`;

export function DocumentHeadAssets() {
  return (
    <>
      <link rel="icon" type="image/x-icon" href="/favicon.ico?v=peak" />
      <link rel="icon" type="image/svg+xml" sizes="any" href="/favicon.svg?v=peak" />
      <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
      <meta name="google-adsense-account" content="ca-pub-8411665379717170" />
      <meta name="theme-color" content="#fafbf5" media="(prefers-color-scheme: light)" />
      <meta name="theme-color" content="#212b25" media="(prefers-color-scheme: dark)" />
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
