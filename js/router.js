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

  var reader;

  function ensureReader() {
    if (reader) return reader;
    reader = document.createElement("div");
    reader.id = "blog-reader";
    reader.hidden = true;
    reader.style.cssText =
      "position:fixed;inset:0;z-index:40;overflow-y:auto;background:var(--bg);padding-top:6rem;";
    reader.innerHTML =
      '<div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">' +
      '<a href="/blogs/" data-close class="text-violet-400 hover:text-violet-300 mb-6 inline-flex items-center gap-2">\u2190 Back to Blog</a>' +
      '<article class="blog-post">' +
      '<header class="mb-8 pb-8 border-b border-slate-700">' +
      '<h1 data-title class="text-4xl md:text-5xl font-bold mb-4 text-slate-100"></h1>' +
      '<div class="flex flex-wrap gap-6 text-slate-400"><span data-date></span><span data-time></span><div data-tags class="flex gap-2 flex-wrap"></div></div>' +
      "</header>" +
      '<div data-content class="prose prose-invert max-w-none mb-12"></div>' +
      '<div class="border-t border-slate-700 pt-8 mt-12 flex justify-between items-center">' +
      '<a data-prev class="btn btn-secondary" style="display:none"></a>' +
      '<a href="/blogs/" data-close class="btn btn-secondary">Back to Blog</a>' +
      '<a data-next class="btn btn-secondary" style="display:none"></a>' +
      "</div></article></div>";
    document.body.appendChild(reader);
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
    if (typeof blogLoader === "undefined") return false;
    if (!blogLoader.blogs || !blogLoader.blogs.length) await blogLoader.loadAllBlogs();
    var article = blogLoader.getBlogByFileName(fileName);
    if (!article) return false;
    var q = function (s) { return el.querySelector(s); };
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
    var i = blogLoader.blogs.findIndex(function (b) { return b.fileName === fileName; });
    setNeighbour(q("[data-prev]"), blogLoader.blogs[i - 1], function (t) { return "\u2190 " + t; });
    setNeighbour(q("[data-next]"), blogLoader.blogs[i + 1], function (t) { return t + " \u2192"; });
    document.title = article.title + " - Alvin Rahul Chauhan";
    el.hidden = false;
    el.scrollTop = 0;
    document.body.style.overflow = "hidden";
    return true;
  }

  function hideReader() {
    if (reader) reader.hidden = true;
    document.body.style.overflow = "";
  }

  function postFromUrl(url) {
    var u = new URL(url, location.origin);
    return u.pathname === "/blog.html" ? u.searchParams.get("post") : null;
  }

  document.addEventListener("click", function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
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
    scrollToRoute(location.pathname, false);
    setTimeout(function () { scrollToRoute(location.pathname, false); }, 600);
  });
})();
