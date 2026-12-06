(function() {
    const FEATURE_BASE_PATH = document.currentScript ? document.currentScript.src.substring(0, document.currentScript.src.lastIndexOf('/') + 1) : '';

    /**
     * It builds the module. 
     * Returns controller in async.
     */
    class BottomInfoPanelBootstrapper {
        /**
         * 
         * @param {class, string, object} - targetid - id of the main html code. 
         * @returns 
         */
        static async create({ targetId }) {
            await import("https://cdn.jsdelivr.net/npm/project-asset-loader/dist/project-asset-loader.umd.js");
            const projectAssetLoader = new ProjectAssetLoader();
            projectAssetLoader.setBasePath({ path: FEATURE_BASE_PATH });

            // // const projectAssetLoader = new projectAssetLoader(FEATURE_BASE_PATH);
            // projectAssetLoader.setBasePath({path: FEATURE_BASE_PATH});

            // const mustachePromise = projectAssetLoader.loadJavaScript('https://cdnjs.cloudflare.com/ajax/libs/mustache.js/0.1/mustache.min.js');

            // const test = await projectAssetLoader.loadJavaScript({path: "view.js" });
            // console.log(test);
            // return;

            const cssPromise = projectAssetLoader.loadStyle({ path: 'style.css' });

            const htmlPromise = projectAssetLoader.loadMustacheHtmlToDomElementById({ targetId, pathHtml: 'index.mustache' });

            const modelPromise = projectAssetLoader.loadJavaScript({ path: "model.js" })

            const viewPromise = projectAssetLoader.loadJavaScript({ path: "view.js" });

            const controllerPromise = projectAssetLoader.loadJavaScript({ path: "controller.js" });

            await Promise.all([cssPromise, htmlPromise, modelPromise, viewPromise, controllerPromise]);
            
            const domContainer = document.getElementById(targetId);

            const model = new BottomInfoPanelModel();

            const view = new BottomInfoPanelView({
                domContainer 
            });

            const controller = new BottomInfoPanelController({ 
                model: model, 
                view: view
            });

            return controller;
        }
    }

    window.BottomInfoPanelBootstrapper = BottomInfoPanelBootstrapper;
})();