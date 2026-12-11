(() => {
  "use strict";

  if (window.frameElement?.financeEditorTab) return;

  document.addEventListener("click", event => {
    if (!event.target.closest("[data-open-finance-ribbon]") || !window.App?.openFinanceWorkbench) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    window.App.openFinanceWorkbench();
  }, true);
})();
