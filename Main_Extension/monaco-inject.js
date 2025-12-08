(function () {
    console.log("LeetSync Inject Script Loaded");

    window.addEventListener("message", (event) => {
        if (!event.data || event.data.type !== "LEETSYNC_GET_CODE") return;

        try {
            const models = window.monaco?.editor?.getModels?.();
            if (!models || models.length === 0) {
                window.postMessage({ type: "LEETSYNC_CODE", code: null }, "*");
                return;
            }

            const code = models[0].getValue();
            window.postMessage({ type: "LEETSYNC_CODE", code }, "*");
        } catch (err) {
            window.postMessage({ type: "LEETSYNC_CODE", code: null }, "*");
        }
    });
})();