class DataStorageController {
    constructor(actionBlockController, hashObserver, dialogWindow) {
        this.actionBlockController = actionBlockController;
        this.hashObserver = hashObserver;
        this.view = new DataStorageView(dialogWindow);

        this.#authController = null;
        this.#authBootstrapper = null;

        this.#setListeners();
    }

    #userStorage = localStorage['storage'];
    #authController;
    #authBootstrapper;

    showDataStorageSettings() {
        this.view.showDataStorageSettings();
    }

    hideDatabaseDialog() {
        this.view.hideDatabaseDialog();
    }

    getStorageNameEnum() {
        const STORAGE_NAME_ENUM = {
            localStorage : 'localStorage',
            database : 'database'
        };

        return STORAGE_NAME_ENUM;
    }

    getUserStorage() {
        if (this.#userStorage === undefined) {
            this.#userStorage = this.getStorageNameEnum().localStorage;
        }

        return this.#userStorage;
    }

    setUserStorage(storage) {
        this.#userStorage = storage;
        localStorage['storage'] = storage;

        if (storage === this.getStorageNameEnum().database) {
            $('#rb_storage_database')[0].checked = true;
        }
    }

    #onRbStorageDatabaseChecked() {
        this.setUserStorage(this.getStorageNameEnum().database);
        this.#showAuthPanel();
    }

    #onRbLocalStorageChoosed() {
        this.setUserStorage(this.getStorageNameEnum().localStorage);
        this.#hideAuthPanel();
    }

    async #showAuthPanel() {
        const container = document.getElementById('auth-panel-container');
        if (!container) return;

        container.style.display = 'block';

        if (!this.#authBootstrapper) {
            try {
                this.#authBootstrapper = await AuthBootstrapper.create({
                    targetId: 'auth-panel-container',
                    projectAssetLoader: window.projectAssetLoader
                });

                this.#authBootstrapper.setOnPanelClose(() => {
                    this.#hideAuthPanel();
                });

                this.#authBootstrapper.setOnAuthSuccess((user) => {
                    this.#onAuthSuccess(user);
                });
            } catch (error) {
                console.error('Auth panel load error:', error);
                container.innerHTML = '<div style="color:#ff6b6b;padding:20px;text-align:center;">РћС€РёР±РєР° Р·Р°РіСЂСѓР·РєРё РїР°РЅРµР»Рё Р°РІС‚РѕСЂРёР·Р°С†РёРё</div>';
                return;
            }
        }

        this.#authBootstrapper.showLogin();
    }

    #hideAuthPanel() {
        const container = document.getElementById('auth-panel-container');
        if (container) {
            container.style.display = 'none';
            container.innerHTML = '';
            this.#authBootstrapper = null;
            this.#authController = null;
        }
    }

    #onAuthSuccess(user) {
        this.setUserStorage(this.getStorageNameEnum().database);
        this.#hideAuthPanel();
        window.scrollTo(0, 0);
        this.actionBlockController.showActionBlocksFromStorage();
    }

    #setListeners() {
        const that = this;

        $('#rb_storage_localStorage')[0].addEventListener('change', () => {
            that.#onRbLocalStorageChoosed();
        });

        $('#rb_storage_database_conainer')[0].addEventListener('change', function() {
            that.#onRbStorageDatabaseChecked();
        });

        this.view.bindClickBtnGetActionBlocksFromDatabase(onClickBtnRewriteOnDialogDatabaseManger);

        function onClickBtnRewriteOnDialogDatabaseManger() {
            $('#black_background').hide();
            that.actionBlockController.rewriteActionBlocks();
            yesSir.hashHandlers.openMain();
        }

        this.view.bindClickBtnUploadActionBlocksToDatabase(onClickBtnUploadActionBlocksToDatabase);

        function onClickBtnUploadActionBlocksToDatabase() {
            that.actionBlockController.save();
            yesSir.hashHandlers.openMain();
        }

        this.view.bindClickBtnCancelGetActionBlocksFromDatabase(onClickBtnCancelDialogDatabase);

        function onClickBtnCancelDialogDatabase() {
            $('#rb_storage_localStorage')[0].checked = true;
            that.#onRbLocalStorageChoosed();
            that.actionBlockController.showActionBlocksFromStorage();
            yesSir.hashHandlers.openMain();
        }
    }
}