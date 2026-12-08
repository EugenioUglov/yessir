export const scripts = [
    // Внешние библиотеки (CDN)
    "https://cdn.jsdelivr.net/npm/project-asset-loader/dist/project-asset-loader.umd.js",
    // "https://cdnjs.cloudflare.com/ajax/libs/crypto-js/4.1.1/crypto-js.min.js",
    "./libraries/opensource/jquery-3.6.0.min.js",
    "https://code.jquery.com/jquery-3.6.0.js",
    "https://code.jquery.com/ui/1.13.0/jquery-ui.js",
    "./libraries/opensource/observable.js",

    "./views/buttonActivityView.js",
    "./libraries/components/bottomInfoPanel/index.js",


    // "./libraries/inputFieldWithSuggestions.js",
    // "./libraries/mapDataStructure.js",
    "./libraries/fileManager.js",
    "./libraries/dialogWindow.js",
    "./libraries/dropdownManager.js",
    "./libraries/arrayManager.js",
    "./libraries/inputDeviceManger.js",
   
    "./libraries/nounNumber.js",
    "./libraries/idGenerator.js",

    "./libraries/hashObserver.js",
    "./libraries/dataStorage/dataStorageService.js",
    "./features/loader/modalLoadingController.js",
    "./libraries/views/domElementsVisibility.js",
    
    "./libraries/textToSpeechSynthesizer.js",

    // Voice Recognition
    "./libraries/voiceRecognition/voiceRecognitionService.js",
    "./libraries/voiceRecognition/voiceRecognitionModel.js",
    "./libraries/voiceRecognition/voiceRecognitionView.js",
    "./libraries/voiceRecognition/voiceRecognitionController.js",
    
    "./libraries/dataStorage/dataStorageView.js",
    "./libraries/dataStorage/dataStorageController.js",

    "./libraries/actionBlock/internal/actionBlock/actionBlockNoteCommands.js",
    "./libraries/actionBlock/defaultActionBlockScripts/defaultActionBlockOpenFileManager.js",
    "./libraries/actionBlock/defaultActionBlockScripts/defaultActionBlockSetSynonymTags.js",
    "./libraries/actionBlock/defaultActionBlockScripts/defaultActionBlockSetChildrenTags.js",
    "./libraries/actionBlock/defaultActionBlockScripts/defaultActionBlockCreateNote.js",
    "./libraries/actionBlock/defaultActionBlocks.js",
    "./libraries/actionBlock/internal/actionBlock/actionBlockController.js",
    "./libraries/actionBlock/internal/actionBlock/editActionBlockDataHolder.js",
    "./libraries/actionBlock/actionBlockWrapper.js",
    "./features/actionBlock/actionBlockEventBinder.js",
    

    // Firebase
    "./libraries/firebase/firebaseData.js",
    "./libraries/firebase/firebaseManager.js",
    "https://www.gstatic.com/firebasejs/7.15.5/firebase-app.js",
    "https://www.gstatic.com/firebasejs/7.15.5/firebase-database.js",
    "./libraries/firebase/firebaseConfig.js",
    "./libraries/components/authPanel/index.js",

    "./libraries/unspashImageSearcher.js",

    
    "./libraries/scroll/index.js",
    "./libraries/components/multiColorCircleLoader/index.js",
    "./libraries/note/index.js",
    "./libraries/components/modalBox/index.js",
    "./libraries/components/topInfoPanel/index.js",
    "./libraries/logger/index.js",
    "./libraries/components/loginPanel/index.js",
    "./libraries/components/centeredAlert/index.js",
    "./libraries/components/commandInputField.js",

    "./routesConfig.js",
    "./hashHandlers.js",
    "./hashNameStrings.js",
    

    // Точка входа
    "./main.js"
];