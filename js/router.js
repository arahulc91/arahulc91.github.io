// Lightweight client-side routing: each section has a real, crawlable URL
// (e.g. /about/) that serves the same single page and scrolls to the section.
(function () {
  var ROUTES = {
    "/": { id: "", title: null },
    "/about/": { id: "about", title: "About | Alvin Rahul Chauhan" },
    "/journey/": { id: "experience", title: "Journey | Alvin Rahul Chauhan" },
    "/capabilities/": { id: "skills", title: "Capabilities | Alvin Rahul Chauhan" },
    "/work/": { id: "portfolio", title: "Selected Work | Alvin Rahul Chauhan" },
    "/blogs/": { id: "blog", title: "Blogs | Alvin Rahul Chauhan" },
    "/contact/": { id: "contact", title: "Contact | Alvin Rahul Chauhan" },
  };
  var defaultTitle = document.title;

  function normalize(path) {
    path = path.replace(/index\.html$/, "");
    return path.endsWith("/") ? path : path + "/";
  }

  function scrollToRoute(path, smooth) {
    var route = ROUTES[normalize(path)];
    if (!route) return;
    document.title = route.title || defaultTitle;
    var target = route.id && document.getElementById(route.id);
    var top = 0;
    if (target) {
      var nav = document.querySelector("nav");
      top = target.getBoundingClientRect().top + window.scrollY - (nav ? nav.offsetHeight : 0);
    }
    window.scrollTo({ top: Math.max(0, top), behavior: smooth ? "smooth" : "auto" });
  }

  var LIBRARY_PATH = "/blogs/all/";
  var reader;
  var library;

  function articleMarkup() {
    return (
      '<article class="blog-post">' +
      '<header class="mb-8 pb-8 border-b border-slate-700">' +
      '<h1 data-title class="text-3xl md:text-4xl font-bold mb-4 text-slate-100"></h1>' +
      '<div class="flex flex-wrap gap-6 text-slate-400"><span data-date></span><span data-time></span><div data-tags class="flex gap-2 flex-wrap"></div></div>' +
      "</header>" +
      '<div data-content class="prose prose-invert max-w-none mb-12"></div>' +
      "</article>"
    );
  }

  function fillArticle(root, article) {
    var q = function (s) { return root.querySelector(s); };
    q("[data-title]").textContent = article.title;
    q("[data-date]").textContent = "\uD83D\uDCC5 " + new Date(article.date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
    q("[data-time]").textContent = "\uD83D\uDCD6 " + article.readTime + " min read";
    q("[data-tags]").innerHTML = "";
    article.tags.forEach(function (t) {
      var span = document.createElement("span");
      span.className = "text-violet-400";
      span.textContent = "#" + t;
      q("[data-tags]").appendChild(span);
    });
    q("[data-content]").innerHTML = markdownToHtml(article.body);
  }

  async function loadBlogs() {
    if (typeof blogLoader === "undefined") return false;
    if (!blogLoader.blogs || !blogLoader.blogs.length) await blogLoader.loadAllBlogs();
    return blogLoader.blogs && blogLoader.blogs.length > 0;
  }

  function makeOverlay(id) {
    var el = document.createElement("div");
    el.id = id;
    el.hidden = true;
    el.style.cssText =
      "position:fixed;inset:0;z-index:40;overflow-y:auto;background:var(--bg);padding-top:6rem;";
    document.body.appendChild(el);
    return el;
  }

  function ensureReader() {
    if (reader) return reader;
    reader = makeOverlay("blog-reader");
    reader.innerHTML =
      '<div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">' +
      '<a href="/blogs/" data-close class="text-violet-400 hover:text-violet-300 mb-6 inline-flex items-center gap-2">\u2190 Back to Blog</a>' +
      articleMarkup() +
      '<div class="border-t border-slate-700 pt-8 flex justify-between items-center">' +
      '<a data-prev class="btn btn-secondary" style="display:none"></a>' +
      '<a href="/blogs/" data-close class="btn btn-secondary">Back to Blog</a>' +
      '<a data-next class="btn btn-secondary" style="display:none"></a>' +
      "</div></div>";
    return reader;
  }

  function setNeighbour(el, post, label) {
    if (!post) {
      el.style.display = "none";
      return;
    }
    var name = encodeURIComponent(post.fileName);
    el.href = "/blog.html?post=" + name;
    el.dataset.post = name;
    el.textContent = label(post.title);
    el.style.display = "inline-block";
  }

  async function showPost(fileName) {
    var el = ensureReader();
    if (!(await loadBlogs())) return false;
    var article = blogLoader.getBlogByFileName(fileName);
    if (!article) return false;
    fillArticle(el, article);
    var i = blogLoader.blogs.findIndex(function (b) { return b.fileName === fileName; });
    setNeighbour(el.querySelector("[data-prev]"), blogLoader.blogs[i - 1], function (t) { return "\u2190 " + t; });
    setNeighbour(el.querySelector("[data-next]"), blogLoader.blogs[i + 1], function (t) { return t + " \u2192"; });
    document.title = article.title + " - Alvin Rahul Chauhan";
    hideOverlays();
    el.hidden = false;
    el.scrollTop = 0;
    document.body.style.overflow = "hidden";
    return true;
  }

  function ensureLibrary() {
    if (library) return library;
    library = makeOverlay("blog-library");
    library.style.overflow = "hidden";
    library.style.display = "none";
    library.innerHTML =
      '<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col pb-4">' +
      '<div class="flex items-center justify-between mb-4">' +
      '<a href="/blogs/" data-close class="text-violet-400 hover:text-violet-300 inline-flex items-center gap-2">\u2190 Back to Blog</a>' +
      '<h2 class="text-xl font-bold text-slate-100">All Blogs</h2></div>' +
      '<div class="flex flex-col md:flex-row gap-6 flex-1 min-h-0">' +
      '<aside data-list class="md:w-80 md:shrink-0 max-h-48 md:max-h-none overflow-y-auto flex flex-col gap-2 pr-1" aria-label="All blog posts"></aside>' +
      '<div data-viewer class="flex-1 min-w-0 overflow-y-auto glass-card p-6 md:p-8">' + articleMarkup() + "</div>" +
      "</div></div>";
    library.firstChild.style.height = "100%";
    return library;
  }

  function markActive(el, fileName) {
    el.querySelectorAll("[data-lib-post]").forEach(function (a) {
      var active = decodeURIComponent(a.dataset.libPost) === fileName;
      a.style.borderLeft = "3px solid " + (active ? "#8b5cf6" : "transparent");
      a.style.background = active ? "rgba(139,92,246,0.15)" : "";
      if (active) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }

  async function showLibrary(fileName) {
    var el = ensureLibrary();
    if (!(await loadBlogs())) return false;
    var list = el.querySelector("[data-list]");
    if (!list.children.length) {
      blogLoader.blogs.forEach(function (post) {
        var a = document.createElement("a");
        var name = encodeURIComponent(post.fileName);
        a.href = LIBRARY_PATH + "?post=" + name;
        a.dataset.libPost = name;
        a.className = "block rounded-lg px-4 py-3 hover:bg-white/5";
        var title = document.createElement("div");
        title.className = "text-sm font-semibold text-slate-100";
        title.textContent = post.title;
        var meta = document.createElement("div");
        meta.className = "text-xs text-slate-400 mt-1";
        meta.textContent = new Date(post.date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) + " \u00B7 " + post.readTime + " min read";
        a.appendChild(title);
        a.appendChild(meta);
        list.appendChild(a);
      });
    }
    var article = blogLoader.getBlogByFileName(fileName) || blogLoader.blogs[0];
    var viewer = el.querySelector("[data-viewer]");
    fillArticle(viewer, article);
    viewer.scrollTop = 0;
    markActive(el, article.fileName);
    document.title = article.title + " | All Blogs - Alvin Rahul Chauhan";
    hideOverlays();
    el.hidden = false;
    el.style.display = "block";
    document.body.style.overflow = "hidden";
    return true;
  }

  function hideOverlays() {
    if (reader) reader.hidden = true;
    if (library) {
      library.hidden = true;
      library.style.display = "none";
    }
  }

  function hideReader() {
    hideOverlays();
    document.body.style.overflow = "";
  }

  function postFromUrl(url) {
    var u = new URL(url, location.origin);
    return u.pathname === "/blog.html" ? u.searchParams.get("post") : null;
  }

  function isLibraryUrl(url) {
    return normalize(new URL(url, location.origin).pathname) === LIBRARY_PATH;
  }

  function libraryPost(url) {
    return new URL(url, location.origin).searchParams.get("post");
  }

  document.addEventListener("click", function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    var libEl = e.target.closest && e.target.closest("[data-lib-post]");
    if (libEl) {
      e.preventDefault();
      var picked = decodeURIComponent(libEl.dataset.libPost);
      showLibrary(picked);
      history.pushState(null, "", LIBRARY_PATH + "?post=" + encodeURIComponent(picked));
      return;
    }
    var openLib = e.target.closest && e.target.closest("a[data-library]");
    if (openLib) {
      e.preventDefault();
      showLibrary(null).then(function (ok) {
        if (ok) history.pushState(null, "", LIBRARY_PATH);
        else location.href = LIBRARY_PATH;
      });
      return;
    }
    var postEl = e.target.closest && e.target.closest("[data-post]");
    if (postEl) {
      e.preventDefault();
      var name = decodeURIComponent(postEl.dataset.post);
      showPost(name).then(function (ok) {
        if (ok) history.pushState(null, "", "/blog.html?post=" + encodeURIComponent(name));
        else location.href = "/blog.html?post=" + encodeURIComponent(name);
      });
      return;
    }
    var close = e.target.closest && e.target.closest("a[data-close]");
    if (close) {
      e.preventDefault();
      hideReader();
      history.pushState(null, "", "/blogs/");
      scrollToRoute("/blogs/", false);
      return;
    }
    var link = e.target.closest && e.target.closest("a[data-section]");
    if (!link) return;
    hideReader();
    var path = new URL(link.href).pathname;
    if (!ROUTES[normalize(path)]) return;
    e.preventDefault();
    if (normalize(location.pathname) !== normalize(path)) {
      history.pushState(null, "", path);
    }
    scrollToRoute(path, true);
  });

  window.addEventListener("popstate", function () {
    if (isLibraryUrl(location.href)) {
      showLibrary(libraryPost(location.href));
      return;
    }
    var post = postFromUrl(location.href);
    if (post) {
      showPost(post);
      return;
    }
    hideReader();
    scrollToRoute(location.pathname, true);
  });

  // Wait for async content (blogs, repos) and layout before jumping to the section.
  window.addEventListener("load", function () {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (isLibraryUrl(location.href)) {
      showLibrary(libraryPost(location.href));
      return;
    }
    scrollToRoute(location.pathname, false);
    setTimeout(function () { scrollToRoute(location.pathname, false); }, 600);
  });
})();
