// Runs before first paint so a dark-mode user never sees a light flash.
(function () {
  var saved = null;
  try {
    saved = localStorage.getItem('runway.theme');
  } catch (e) {}
  var dark = saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
})();
