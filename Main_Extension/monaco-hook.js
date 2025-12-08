// monaco-hook.js
(function () {
  function attach() {
    try {
      if (window.monaco && window.monaco.editor) {
        console.log("LeetSync: Monaco hook attached");

        window.getFullCodeFromMonaco = function () {
          try {
            const models = window.monaco.editor.getModels();
            if (models && models.length > 0) {
              return models[0].getValue();
            }
          } catch (e) {
            console.warn("LeetSync: Monaco getValue error", e);
          }
          return null;
        };

        return;
      }
    } catch (e) {
      console.warn("LeetSync: Monaco hook error", e);
    }

    // Monaco not ready yet – try again in 1s
    setTimeout(attach, 1000);
  }

  attach();
})();