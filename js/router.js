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

  document.addEventListener("click", function (e) {
    var link = e.target.closest && e.target.closest("a[data-section]");
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    var path = new URL(link.href).pathname;
    if (!ROUTES[normalize(path)]) return;
    e.preventDefault();
    if (normalize(location.pathname) !== normalize(path)) {
      history.pushState(null, "", path);
    }
    scrollToRoute(path, true);
  });

  window.addEventListener("popstate", function () {
    scrollToRoute(location.pathname, true);
  });

  // Wait for async content (blogs, repos) and layout before jumping to the section.
  window.addEventListener("load", function () {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    scrollToRoute(location.pathname, false);
    setTimeout(function () { scrollToRoute(location.pathname, false); }, 600);
  });
})();
