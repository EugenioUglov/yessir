class HashHandlers {
    constructor(HASH_NAME_ENUM, search, actionBlockController, scrollController, textManager, actionBlockWrapper) {
        this.#HASH_NAME_ENUM = HASH_NAME_ENUM;
        this.#search = search;
        this.#actionBlockController = actionBlockController;
        this.#scrollController = scrollController;
        this.#textManager = textManager;
        this.#actionBlockWrapper = actionBlockWrapper;
    }

    #search;
    #actionBlockController
    #scrollController;
    #textManager;
    #HASH_NAME_ENUM;
    #actionBlockWrapper;


    setHashRequest = (
        parameter = {
            requestValue: "",
            isExecuteActionBlockByTitle: false,
            isListenText: false,
        }
    ) => {
        const DEFAULT_PARAMETER = {
            requestValue: "",
            isExecuteActionBlockByTitle: false,
            isListenText: false,
        };

        const requestValue =
            parameter.requestValue != undefined
                ? parameter.requestValue
                : DEFAULT_PARAMETER.requestValue;

        const isExecuteActionBlockByTitle =
            parameter.isExecuteActionBlockByTitle != undefined
                ? parameter.isExecuteActionBlockByTitle
                : DEFAULT_PARAMETER.isExecuteActionBlockByTitle;

        const isListenText =
            parameter.isListenText != undefined
                ? parameter.isListenText
                : DEFAULT_PARAMETER.isListenText;

        if (requestValue === undefined || requestValue === "") {
            this.openMain();
        }

        // this.#setCurrentPageName(this.#HASH_NAME_ENUM.request);

        const newHash =
            this.#HASH_NAME_ENUM.request +
            "=" +
            requestValue +
            (isExecuteActionBlockByTitle
                ? "&" + "executebytitle" : "");

        window.location.hash = newHash;
    };

    openMain = (queryParams) => {
        if (queryParams && 'filemanager' in queryParams) {
            $(".btn_upload_actionBlocks").on("change", (event) => {
                yesSir.fileManager.uploadFile(event, onFileLoaded);

                function onFileLoaded(content_of_file) {
                    yesSir.actionBlockWrapper.saveActionBlocksFromFile(content_of_file);

                    // Give possibility to load the same file again.
                    $(".btn_upload_actionBlocks").value = "";

                    window.location.hash = "main";
                }
            });

            $(".btn_download_actionBlocks")[0].addEventListener("click", () => {
                yesSir.actionBlockWrapper.downloadFileWithActionBlocks();
            });

            $("#elements_for_file_manager").show();

            this.#scrollController.setPositionTop();
        } else {
            this.#search.clear();
            this.#search.show();

            if (this.#actionBlockController.model.getActionBlocks().size > 0) {
                this.#actionBlockController.onOpenMainPageWithActionBlocks();
                this.#actionBlockController.showActionBlocks();
            } else {
                this.#actionBlockController.onOpenMainPageWithoutActionBlocks();
            }

            this.#actionBlockController.onShowMainPage();
            this.#scrollController.setPositionTop();
        }
    }

    executeActionBlock = (queryParams) => {
        const hashParamsInLowerCase = yesSir.hashObserver.getHashParamsInLowerCase();

        const idFromUrl = hashParamsInLowerCase.get('actionblock');

        const actionBlock = yesSir.actionBlockController.executeActionBlockById(idFromUrl);

        if (!actionBlock) {
            console.error(`Action block with ID ${idFromUrl} not found.`);

            window.location.hash = this.#HASH_NAME_ENUM.main;

            return;
        }
    }

    openByRequest = (queryParams) => {
        this.#search.show();

        const hashParamsInLowerCase = yesSir.hashObserver.getHashParamsInLowerCase();

        let request = "";
        const textToCut = window.location.hash;
        const fromCharacterRequest = "=";

        let isExecuteActionBlockByTitle = false;

        // if (
        //     "executebytitle" in queryParams
        // ) {
        //     const toCharacterRequest =
        //     "&" + "executebytitle";

        //     request = this.#textManager.getCuttedText(
        //         textToCut,
        //         fromCharacterRequest,
        //         toCharacterRequest
        //     );
        //     request = decodeURIComponent(request);
        //     this.#search.setText(request);
        // } else 
        if (
            window.location.hash.includes(
                "executebytitle" + "=true"
            ) ||
            window.location.hash.includes(
                "executebytitle"
            )
        ) {
            isExecuteActionBlockByTitle = true;
            const toCharacterRequest =
                "&" + "executebytitle";
            request = this.#textManager.getCuttedText(
                textToCut,
                fromCharacterRequest,
                toCharacterRequest
            );
        } else {
            request = this.#textManager.getCuttedText(
                textToCut,
                fromCharacterRequest
            );
            request = decodeURIComponent(request);
            this.#search.setText(request);
        }

        request = decodeURIComponent(request);
        yesSir.actionBlockController.showActionBlocksByRequest(
            request,
            isExecuteActionBlockByTitle
        );

        this.#scrollController.setPositionTop();
    }

    createActionBlock = (queryParams) => {
        this.#actionBlockController.showSettingsToCreateAdvancedActionBlock();

        this.#scrollController.setPositionTop();
    }

    createNote = (queryParams) => {
        this.#actionBlockController.showSettingsToCreateNote();
        this.#scrollController.setPositionTop();
    }

    createLink = (queryParams) => {
        this.#actionBlockController.showSettingsToCreateLink();
        this.#scrollController.setPositionTop();
    }

    editActionBlock = (queryParams) => {
        const hashParamsInLowerCase = yesSir.hashObserver.getHashParamsInLowerCase();
        const actionBlockId = hashParamsInLowerCase.get('editactionblock');


        this.#actionBlockController.openActionBlockSettingsById(actionBlockId);

        this.#scrollController.setPositionTop();

        return true;
    }

    saveToDatabase = (queryParams) => {
        this.#actionBlockWrapper.saveActionBlocksToDatabase();
    }

    getFromDatabase = (queryParams) => {
        this.#actionBlockWrapper.getFromDatabase();
    }

    openMainPrevious = (queryParams) => {
        $("#content_executed_from_actionBlock").css("display", "none");
        $("#btn_close").css("display", "none");
        $(".btn_open_settings_actionBlock").css("display", "none");
        $(".btn_open_command_palette").css("display", "none");
        $("#btn_back").css("display", "none");

        this.#search.show();
        
        // $('#actionBlocks_page').css('display', 'block');
        this.#actionBlockController.showActionBlocksContainer();

        const scrollPositionOnExecuteActionBlock =
            this.#actionBlockController.getScrollPositionOnExecuteBlock();

        const indexLastShowedActionBlock =
            this.#actionBlockController.getIndexLastShowedActionBlock();

        if (indexLastShowedActionBlock === 0) {
            this.openPreviousPage();
        } else {
            this.#scrollController.setPosition(
                0,
                scrollPositionOnExecuteActionBlock
            );
        }
    }

    openPageSettingsToCreateLink() {
        window.location.hash = this.#HASH_NAME_ENUM.createLink;
    }

    openPageSettingsToCreateNote() {
        window.location.hash = this.#HASH_NAME_ENUM.createNote;
    }

    setHashMainPrevious() {
        window.location.hash = this.#HASH_NAME_ENUM.mainPrevious;
    }

    openPageCreateActionBlock() {
        window.location.hash = this.#HASH_NAME_ENUM.createActionBlock;
    }

    openActionBlockPage(title) {
        window.location.hash =
            "request" +
            "=" +
            title +
            "&" +
            "executebytitle" +
            "=true";
    }

    openActionBlockPageById(id) {
        window.location.hash = 'actionblock=' + id;
    }



    openPreviousPage() {
        const hashPrevious = yesSir.hashObserver.getPreviousHash();

        if (
            hashPrevious &&
            hashPrevious.includes(this.#HASH_NAME_ENUM.editActionBlock) === false
        ) {
            let hashToOpen = hashPrevious;

            const isPreviousHashIncludesExecuteByTitle =
                hashPrevious.includes(
                    "&" + HASH_PARAM_NAME_ENUM.executeByTitle
                ) &&
                hashPrevious.includes(
                    "&" + HASH_PARAM_NAME_ENUM.executeByTitle + "=false"
                ) === false;

            if (isPreviousHashIncludesExecuteByTitle) {
                const indexStartWordExecuteByTitle = hashPrevious.indexOf(
                    "&" + HASH_PARAM_NAME_ENUM.executeByTitle
                );

                hashToOpen = hashPrevious.substring(
                    0,
                    indexStartWordExecuteByTitle
                );
            }

            window.location.hash = hashToOpen;
        } else {
            this.openMain();
        }
    }

    setHashCreateNote() {
        window.location.hash = this.#HASH_NAME_ENUM.createNote;
    }

    setHashCreateActionBlock() {
        window.location.hash = this.#HASH_NAME_ENUM.createActionBlock;
    }

    setHashLogin() {
        window.location.hash = this.#HASH_NAME_ENUM.login;
    }

    setHashGetFromDatabase() {
        // this.#setCurrentPageName(this.#HASH_NAME_ENUM.getFromDatabase);
        // window.location.hash = this.#HASH_NAME_ENUM.getFromDatabase;
        window.location.replace('#' + this.#HASH_NAME_ENUM.getFromDatabase);
    }

    setHashSaveToDatabase() {
        window.location.hash = this.#HASH_NAME_ENUM.saveToDatabase;
    }

    setHashMain() {
        window.location.hash = this.#HASH_NAME_ENUM.main;
    }

    openSettingsActionBlockPage(id) {
        // this.#hashPrevious = window.location.hash;
        // this.#setCurrentPageName(this.#HASH_NAME_ENUM.editActionBlock);
        window.location.hash = this.#HASH_NAME_ENUM.editActionBlock + "=" + id;
        // this.setPageName(this.#HASH_NAME_ENUM.settingsActionBlock);
    }

    setHashSettingsActionBlock({ isExecuteHash = true, actionBlockId = null }) {
        if (actionBlockId == null) {
            console.error("Action block ID is required to open settings page.");
            return false;
        }

        const newHash = this.#HASH_NAME_ENUM.editActionBlock + "=" + actionBlockId;

        isExecuteHash ? window.location.hash = newHash : history.pushState(null, "", "#" + newHash);
    }

    openPreviousBrowserPage() {
        history.back();
    }

    // setHashEditActionBlock(title) {
    //     this.#hash_previous = this.getNormalizedCurrentHash();
    //     console.log("hash_previous = " + this.#hash_previous);
    //     this.#setCurrenPageName(this.#HASH_NAME_ENUM.editActionBlock);
    //     window.location.hash = this.#HASH_NAME_ENUM.editActionBlock + '=' + title;
    // }

    


    // openPageSettingsToCreateLink() {
    //   window.location.hash = this.#HASH_NAME_ENUM.createLink;
    //   this.#setCurrentPageName(this.#HASH_NAME_ENUM.createLink);
    // }
}