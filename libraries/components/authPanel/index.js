(function() {
    // Determine base path for this module
    let FEATURE_BASE_PATH = '';
    if (document.currentScript) {
        FEATURE_BASE_PATH = document.currentScript.src.substring(0, document.currentScript.src.lastIndexOf('/') + 1);
    } else if (typeof import.meta !== 'undefined' && import.meta.url) {
        try {
            FEATURE_BASE_PATH = new URL('./', import.meta.url).pathname;
            // Convert file:// path to relative path for browser
            if (FEATURE_BASE_PATH.startsWith('/')) {
                // Keep as absolute path from origin
            }
        } catch (e) {
            FEATURE_BASE_PATH = './libraries/components/authPanel/';
        }
    } else {
        FEATURE_BASE_PATH = './libraries/components/authPanel/';
    }

    class AuthBootstrapper {
        static async create({targetId, projectAssetLoader}) {
            if (!projectAssetLoader) {
                throw new Error('AuthBootstrapper requires projectAssetLoader');
            }

            projectAssetLoader.setBasePath({path: FEATURE_BASE_PATH});

            // Load CSS
            await projectAssetLoader.loadStyle({path: 'style.css'});

            // Inject HTML into target container
            const container = document.getElementById(targetId);
            if (!container) {
                throw new Error('Auth container with id "' + targetId + '" not found');
            }

            const htmlResponse = await fetch(FEATURE_BASE_PATH + 'index.html');
            if (!htmlResponse.ok) {
                throw new Error('Failed to load auth panel HTML');
            }
            const htmlText = await htmlResponse.text();
            container.innerHTML = htmlText;

            // Load modules
            const viewModule = await import(FEATURE_BASE_PATH + 'view.js');
            const controllerModule = await import(FEATURE_BASE_PATH + 'controller.js');
            const modelModule = await import(FEATURE_BASE_PATH + 'model.js');

            const domContainer = container;
            const view = new viewModule.AuthView({domContainer});
            const model = new modelModule.AuthModel();
            const controller = new controllerModule.AuthController({view, model});

            return controller;
        }
    }

    window.AuthBootstrapper = AuthBootstrapper;
})();
