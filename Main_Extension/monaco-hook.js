(function () {
  const interval = setInterval(() => {
    try {
      const models = monaco?.editor?.getModels?.();
      if (models && models.length > 0) {
        const editor = models[0];

        window.getFullCodeFromMonaco = () => editor.getValue();

        console.log("LeetSync: Monaco hook attached");
        clearInterval(interval);
      }
    } catch (err) {
      // ignore until Monaco is ready
    }
  }, 400);
})();