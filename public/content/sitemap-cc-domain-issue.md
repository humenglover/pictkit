---

## The Problem

I launched PictKit on a `.cc` domain and everything seemed fine — the site loaded, the sitemap validated, Bing indexed it without issues. But when I submitted `sitemap.xml` to Google Search Console, it kept showing **"Couldn't fetch"** — no matter what I tried.

This was puzzling because:

- The sitemap URL was accessible in a browser ✅
- The XML format was valid ✅
- Bing Webmaster Tools fetched it successfully ✅
- Curl with Googlebot user-agent returned 200 OK ✅

Yet Google Search Console stubbornly refused to read it.

---

## The Rabbit Hole

Over the next few hours, I tried **everything** the internet suggested:

### Attempt 1: Check the Format
Validated the XML against the sitemap schema. Added Google's image namespace (`xmlns:image`), switched to full locale hreflang codes (`zh-CN` / `en-US`), reordered elements. **No change.**

### Attempt 2: Subdirectory Workaround
Some forum posts mentioned that `.cc` domains have a known bug where GSC can't fetch sitemaps at the root. The fix? Put it in a subdirectory like `/sitemap/sitemap.xml`. Did that. **Still "Couldn't fetch."**

### Attempt 3: The Double-Slash Trick
Another post suggested submitting the URL with double slashes and a trailing slash: `https://domain.cc//sitemap.xml/`. Tried it — GSC changed from "Couldn't fetch" to "Success," but found **0 URLs**. Turns out the trailing slash made Cloudflare's SPA redirect kick in, serving HTML instead of XML.

### Attempt 4: Alternative Formats
Generated `atom.xml` (Atom feed) and `baidusitemap.xml` — different formats, different filenames, hoping to bypass whatever parser bug Google had. **All failed.**

### Attempt 5: Uppercase Extension
A fellow developer's tip: change `.xml` to `.XML`. Added Cloudflare redirect rules to serve the lowercase file for uppercase requests. **Same result.**

### Attempt 6: Cloudflare Settings
Checked Bot Fight Mode, Security Level, WAF rules. Nothing was blocking Googlebot. The CF-RAY headers confirmed requests were passing through.

---

## The Realization

After hours of debugging, the pattern became clear: **this only happens on `.cc` domains**. My other site on `.com` had zero issues with the same sitemap format. Multiple community reports confirmed it — `.cc` TLDs have a persistent, unresolved bug with Google's sitemap fetcher.

It's not your code. It's not your server. It's not Cloudflare. **It's Google.**

---

## The Solution

I bought a `.com` domain instead.

```
pixkit.cc  →  pictkit.com
```

Re-submitted the exact same `sitemap.xml` — **instant green checkmark.** 31 URLs discovered immediately.

---

## Lessons Learned

1. **Don't use `.cc` domains** if you care about Google indexing. The sitemap bug is real and there's no reliable workaround.

2. **Trust Bing as a sanity check.** If Bing can fetch your sitemap but Google can't, the problem is on Google's side — not yours.

3. **Stop debugging after the second failed workaround.** I wasted hours trying double slashes, uppercase extensions, format changes, and alternative filenames. None of them work consistently for `.cc` domains.

4. **`.com` just works.** It's boring advice, but for SEO-critical projects, a `.com` domain eliminates an entire category of mysterious Google bugs.

5. **Write it down.** This article exists so the next developer stuck on a `.cc` sitemap issue doesn't waste an afternoon going down the same rabbit hole.

---

## Quick Fix Checklist

If you're facing this right now:

1. ✅ Verify the sitemap loads in a browser
2. ✅ Submit it to Bing Webmaster Tools (if Bing works, your sitemap is fine)
3. ❌ Don't bother with the double-slash trick — it returns HTML, not XML
4. ❌ Don't bother with `atom.xml` or `baidusitemap.xml` — same bug applies
5. ✅ **Buy a `.com` domain.** It's the only fix that actually works.
