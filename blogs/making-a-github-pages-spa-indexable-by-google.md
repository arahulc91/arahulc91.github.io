---
title: Making a Single Page App on GitHub Pages Indexable by Google
date: 2026-12-02
readTime: 7
tags: seo, github-pages, spa, javascript
description: How I gave each section of my single-page portfolio its own crawlable URL on GitHub Pages, with titles, canonical links and a sitemap, while keeping the smooth single-page experience.
---

# Making a Single Page App on GitHub Pages Indexable by Google

I noticed that when I searched for my portfolio, Google showed only the site root. There were no links to About, Journey or Blogs underneath it. This is how I fixed it without giving up the single-page feel.

## Why only the root appeared

My site was one HTML page with sections reached through anchors such as `#about` and `#blog`. Google treats everything after the `#` as the same URL, so it saw exactly one page. Those extra links under a result are called **sitelinks**. Google generates them automatically, and it can only build them from separate, crawlable pages. A single URL gives it nothing to work with.

Two other things made it worse. My sitemap listed only the root, and my blog posts were loaded by JavaScript, so there were no plain links for a crawler to follow.

## The goal

Every important section should have its own real URL, its own title and description, and still behave like a single-page app. Navigation should not reload the page.

## Step 1: Give each section a real URL

GitHub Pages serves static files, so it has no server-side routing. The simple solution is to generate a folder for each route containing a copy of the page.

```
/about/index.html
/journey/index.html
/blogs/index.html
```

Visiting `/about/` now returns a real page with a 200 status. A small script generates these from the main `index.html`, giving each a unique `title`, `meta description`, canonical link and `og:url`.

## Step 2: Keep the single-page feel with a tiny router

The nav links are normal links such as `<a href="/about/">`, so crawlers can follow them. A small script intercepts clicks, prevents the reload, updates the address bar with `history.pushState` and scrolls to the matching section.

```
document.addEventListener("click", (e) => {
  const link = e.target.closest("a[data-section]");
  if (!link) return;
  e.preventDefault();
  history.pushState(null, "", link.pathname);
  scrollToSection(link.dataset.section);
});
```

The same script reads the URL on page load, so opening `/blogs/` directly scrolls straight to the Blogs section. It also handles the back and forward buttons.

## Step 3: Fix relative paths

Pages that now live in subfolders break relative asset paths such as `css/styles.css`. Adding `<base href="/">` to the generated pages makes every relative URL resolve from the site root. Links built by JavaScript need to be absolute too.

## Step 4: Update the sitemap

The sitemap now lists the root and each section URL. The generator script rewrites it every time, so it never drifts out of date.

## Step 5: Tell Google

1. Deploy the changes to GitHub Pages
2. In **Google Search Console**, resubmit the sitemap
3. Use **URL Inspection** and request indexing for each new URL

## Set expectations

Sitelinks are automatic. You cannot request them, and they usually take weeks and require a site with enough authority. What you can do is remove the obstacles: separate URLs, good titles, internal links and a complete sitemap. The side benefit is that each section can now also appear in search results on its own.

## Wrapping up

You do not need a framework or a server to make a single-page site search-friendly. A few generated files, a small router and a sitemap are enough.
