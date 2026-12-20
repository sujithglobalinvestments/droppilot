(function () {
  const root = document.documentElement;
  const saved = localStorage.getItem("droppilot-theme") || "light";
  root.setAttribute("data-theme", saved);
  window.toggleTheme = function () {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("droppilot-theme", next);
  };
})();

