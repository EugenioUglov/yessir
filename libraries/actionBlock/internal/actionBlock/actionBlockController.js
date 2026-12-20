(function() {
  const FEATURE_BASE_PATH = document.currentScript ? document.currentScript.src.substring(0, document.currentScript.src.lastIndexOf('/') + 1) : '';

  class ActionBlockController {
    constructor(
      tagsNormalizer,
      dialogWindow,
      noteController,
      fileManager,
      textManager,
      dropdownManager,
      dataStorageService,
      mapDataStructure,
      scrollController,
      modalBoxController,
      urlValidator
    ) {
      this.#dialogWindow = dialogWindow;
      this.noteController = noteController;
      this.textManager = textManager;
      this.dataStorageService = dataStorageService;
      this.#mapDataStructure = mapDataStructure;
      this.scrollController = scrollController;
      this.#modalBoxController = modalBoxController;
      this.#urlValidator = urlValidator;

      this.#model = new ActionBlockModel(
        tagsNormalizer,
        textManager,
        dataStorageService,
        mapDataStructure,
        fileManager
      );

      this.#view = new ActionBlockView(
        this.#model.getActionNameEnum(),
        this.#model.getContentTypeDescriptionByActionEnum(),
        this.#model.actionDescriptionByActionName,
        fileManager,
        textManager,
        dropdownManager
      );

      this.#bindViewEvenets();
    }

    #model;
    #view;
    #dialogWindow;
    #mapDataStructure;
    #urlValidator;
    #modalBoxController;
    #indexLastShowedActionBlock = 0;
    #scrollPositionOnExecuteBlock = 0;
    #onStartActionBlockOperationHandler;
    #onEndActionBlockOperationHandler;
    #onActionBlockShowedHandler;
    #onClickBtnDeleteActionBlockHandler;
    #onActionBlockCreatedHandler;
    #onClickBtnCancelSettingsHandler;

    static async init({ settingsActionBlockTargetId }) {
      await import("https://cdn.jsdelivr.net/npm/project-asset-loader/dist/project-asset-loader.umd.js");

      const projectAssetLoader = new ProjectAssetLoader({});

      projectAssetLoader.setBasePath({ path: FEATURE_BASE_PATH });

      await projectAssetLoader.loadMustacheHtmlToDomElementById({ targetId: settingsActionBlockTargetId, pathHtml: 'actionBlockSettings.mustache' });

      await projectAssetLoader.loadJavaScript({ path: "./actionBlockModel.js" });
      await projectAssetLoader.loadJavaScript({ path: "./actionBlockView.js" });
    }

    /**
     * Optional method. Set custom handler to delete Action-Block by title.
     * @param {Function} [handler]
     */
    bindOnClickBtnDeleteActionBlockHandler(handler) {
      this.#onClickBtnDeleteActionBlockHandler = handler;
    }

    /**
     * Optional method. Set custom handler to cancel Action-Block settings.
     * @param {Function} [handler]
     */
    bindOnClickBtnCancelSettingsHandler(handler) {
      this.#onClickBtnCancelSettingsHandler = handler;
    }

    /**
     * Optional method. Set custom handler that executes on start any Action-Block operation as create, update, delete etc.
     * @param {Function} [handler]
     */
    bindOnStartActionBlockOperationHandler(handler) {
      this.#onStartActionBlockOperationHandler = handler;
    }

    /**
     * Optional method. Set custom handler that executes on start any Action-Block operation as create, update, delete etc.
     * @param {Function} [handler]
     */
    bindOnActionBlockCreatedHandler(handler) {
      this.#onActionBlockCreatedHandler = handler;
    }

    /**
     * Optional method. Set custom handler that executes on end any Action-Block operation as create, update, delete etc.
     * @param {Function} [handler]
     */
    bindOnEndActionBlockOperationHandler(handler) {
      this.#onEndActionBlockOperationHandler = handler;
    }

    /**
     * Optional method. Set custom handler on show Action-Block.
     * @param {Function} [handler]
     */
    bindOnActionBlockShowedHandler(handler) {
      this.#onActionBlockShowedHandler = handler;
    }

    bindClickBtnShowSettingsToCreateAdvancedActionBlock(handler) {
      this.#view.bindClickBtnShowSettingsToCreateAdvancedActionBlock(
        handler
      );
    }

    bindClickBtnShowSettingsToCreateNote(handler) {
      this.#view.bindClickBtnShowSettingsToCreateNote(
        handler
      );
    }

    bindClickBtnShowSettingsToCreateLink(handler) {
      this.#view.bindClickBtnShowSettingsToCreateLink(
        handler
      );
    };




    #onClickBtnDeleteActionBlock(title) {
      if (typeof this.#onClickBtnDeleteActionBlockHandler === 'function') {
          this.#onClickBtnDeleteActionBlockHandler(title);
        } else {
          this.deleteActionBlock(title);
      }
    }

    #onClickBtnCreateActionBlock = (
      title,
      tagsPlusTitle,
      action,
      content,
      imageURL
    ) => {
      this.#onStartActionBlockOperationHandler?.();
      this.createActionBlock({ 
        title: title, 
        tags: tagsPlusTitle, 
        action: action, 
        content: content, 
        imageURL: imageURL, 
        onEnd: (isActionBlockCreated) => {
          this.#onEndActionBlockOperationHandler?.(isActionBlockCreated);
        }
      });
    };

    #onClickBtnCreateActionBlockWithAutomation = (
      title,
      tagsPlusTitle,
      action,
      content,
      imageURL
    ) => {
      this.#onStartActionBlockOperationHandler?.();
      this.createActionBlockWithOptimizedAutomationAsync(
        title,
        tagsPlusTitle,
        action,
        content,
        imageURL,
        (isActionBlockCreated) => {
          this.#onEndActionBlockOperationHandler?.(isActionBlockCreated);
        }
      );
    };

    #bindViewEvenets() {
      this.#view.bindClickBtnFixedPlus(
        this.switchStateMenuTypeActionBlocksToCreate
      );
      this.#view.bindClickBtnCreateActionBlock(
        this.#onClickBtnCreateActionBlock
      );
      this.#view.bindClickBtnCreateActionBlockWithAutomation(
        this.#onClickBtnCreateActionBlockWithAutomation
      );
      this.#view.bindClickBtnOpenActionBlockSettings(
        this.openActionBlockSettings
      );
      this.#view.bindClickBtnSaveEditedActionBlock(
        this.updateActionBlock
      );
      this.#view.bindClickBtnSaveQuicklyEditedActionBlock(
        this.updateQuicklyEditedActionBlock
      );
      this.#view.bindClickBtnDeleteActionBlock((title) => {
        if (typeof this.#onClickBtnDeleteActionBlockHandler === 'function') {
            this.#onClickBtnDeleteActionBlockHandler(title);
          } else {
            this.deleteActionBlock(title);
        }
      });
      this.#view.bindClickBtnRewriteActionBlocks(
        this.rewriteActionBlocks
      );
      this.#view.bindClickBtnCreateDefaultActionBlocks(
        this.updateDefaultActionBlocks
      );

      this.#view.bindClickBtnShowSettingsToCreateFolder(
        this.showSettingsToCreateFolder
      );

      this.#view.bindClickBtnCancelSettings(
        this.#closeActionBlockSettings
      );
    }

    #closeActionBlockSettings = () => {
      this.#onClickBtnCancelSettingsHandler?.();
    };

    
    async createActionBlockWithAutomationAsyncOld(
      title,
      tags,
      action,
      content,
      imageURL,
      onEnd
    ) {
      const that = this;
      const nounNumber = new NounNumber();

      if (this.#model.isActionBlockExist(title)) {
        alert('Action-Block with current title already exists. Title: ' + title);

        if (onEnd) onEnd(false);
        return false;
      }

      // Cancel buttton in center.
      const cancelButton = document.createElement("button");
      cancelButton.appendChild(document.createTextNode("Cancel"));

      let isCanceled = false;

      $(cancelButton).css({
        position: "fixed",
        "z-index": "2000",
        padding: "10px",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        cursor: "pointer",
        "border-radius": "100px",
        height: "150px",
        width: "150px",
        "background-color": "#a7a7a71f",
        color: "wheat",
      });

      $(cancelButton).on("click", () => {
        isCanceled = true;
        hideLoadingElmenets();
        that.createActionBlock({ title, tags, action, content, imageURL, onEnd });
      });

      document.body.appendChild(cancelButton);
      //

      const automationInProgressText =
      'Automation in progress. It can take a while.\n\nYou can click "Cancel" button to skip automation works.';

      showLoadingElmenets();

      const getSingularizedWordsPromise = new Promise((resolve, reject) => {
        const titleWords = title.split(/[^a-z]+/i).filter(Boolean);

        nounNumber.getSingularizedWords(
          titleWords,
          (singularizedWords) => {
            resolve({
              status: "success",
              singularized_words: singularizedWords,
            });
          },
          (error) => {
            resolve({ status: "error", message: error });
          }
        );
      });

      //  Get image rom unspash IF uer didn't set image.
      const getImagePromise = new Promise((resolve, reject) => {
        if (imageURL === undefined || imageURL === "") {
          const unspashImageSearcher = new UnsplashImageSearcher();
          unspashImageSearcher.getImageByKeyword(
            title,
            1,
            (imageFromUnsplash) => {
              if (imageFromUnsplash != undefined && imageFromUnsplash != "") {
                imageURL = imageFromUnsplash;
              }
              resolve(imageURL);
            }
          );
        } else {
          resolve(imageURL);
        }
      });

      getImagePromise
        .then((receivedImageURL) => {
          console.log(receivedImageURL);
          console.log(imageURL);
        })
        .catch((err) => console.log(err))
        .finally(() => {});

      getSingularizedWordsPromise
        .then((receivedImageURL) => {
          console.log(receivedImageURL);
          console.log(imageURL);
        })
        .catch((err) => console.log(err));

      return await Promise.all([getSingularizedWordsPromise, getImagePromise])
        .then((values) => {
          if (isCanceled) return false;

          hideLoadingElmenets();
          let singularizedWordsObj = values[0];

          let imageURL = values[1];
          if (singularizedWordsObj.status === "success") {
            const singularizedWords = singularizedWordsObj.singularized_words;
            singularizedWords.forEach((singularizedWord) => {
              if (singularizedWord) tags += ", " + singularizedWord;
            });
          }
          
          that.createActionBlock({ title, tags, action, content, imageURL, onEnd });

          if (onEnd != undefined) onEnd();
        })
        .catch((error) => {
          console.log(error);
        });

      function showLoadingElmenets() {
        that.#modalBoxController.show({ bodyText: automationInProgressText });
      }

      function hideLoadingElmenets() {
        cancelButton.parentNode.removeChild(cancelButton);
        that.#modalBoxController.hide();
      }
    }

    
    async createActionBlockWithOptimizedAutomationAsync(
      title,
      tags,
      action,
      content,
      imageURL,
      onEnd
    ) {
      const that = this;
      
      if (this.#model.isActionBlockExist(title)) {
        alert('Action-Block with current title already exists. Title: ' + title);

        if (onEnd) onEnd(false);

        return false;
      }
      
      that.createActionBlock({ title, tags, action, content, imageURL, onEnd });

      // !!!
      return;

      
      // const getSingularizedWordsPromise = new Promise((resolve, reject) => {
      //   const title_words = title.split(/[^a-z]+/i).filter(Boolean);

      //   nounNumber.getSingularizedWords(
      //     title_words,
      //     (singularized_words) => {
      //       resolve({
      //         status: "success",
      //         singularized_words: singularized_words,
      //       });
      //     },
      //     (error) => {
      //       resolve({ status: "error", message: error });
      //     }
      //   );
      // });

      let imagePromise = Promise.resolve();
      let tagsPromise = Promise.resolve();

      const statusBar = document.getElementById('status-bar');
    
      // Показываем: плашка "раздвигает" страницу
      statusBar.classList.replace('status-bar-hidden', 'status-bar-visible');

      setTagsForActionBlockAsync();
      if (!image_URL) setImageAutomaticallyForActionBlockAsync();

      function setTagsForActionBlockAsync() {
        const that = this;

        const nounNumber = new NounNumber();
        const titleWords = title.split(/[^a-z]+/i).filter(Boolean);


        tagsPromise = new Promise((resolve) => {
            nounNumber.getSingularizedWords(titleWords, 
                (words) => resolve(words), 
                () => resolve([])
            );
        }).then(singularizedWords => {
            const actionBlock = that.getActionBlockByTitle(title);

            if (singularizedWords.length > 0) {
              const result = that.#model.updateActionBlockByTitle(
                title,
                actionBlock.title,
                [...actionBlock.tags, ...singularizedWords],
                actionBlock.action,
                actionBlock.content,
                receivedImg
              );

              if (result.isSuccess === false) {
                alert("Failed to update Action Block: " + title + ". Reason: " + result.message);
              }
            }
        });
      }

      function setImageAutomaticallyForActionBlockAsync() {
        const that = this;

        const unspashSearcher = new UnsplashImageSearcher();
        imagePromise = new Promise((resolve) => {
            unspashSearcher.getImageByKeyword(title, 1, (img) => resolve(img));
        }).then(receivedImg => {
          const actionBlock = that.getActionBlockByTitle(title);

          if (actionBlock.imageURL != "" || receivedImg === "") return false;

          const result = that.#model.updateActionBlockByTitle(
            title,
            actionBlock.title,
            actionBlock.tags,
            actionBlock.action,
            actionBlock.content,
            receivedImg
          );

          if (result.isSuccess === false) {
            alert("Failed to update Action Block: " + title + ". Reason: " + result.message);
          }
        });
      }

      this.handleAutomationEnd([imagePromise, tagsPromise], onEnd);
      
      /*
      return await Promise.all([getSingularizedWordsPromise, getImagePromise])
        .then((values) => {
          const actionBlock = that.getActionBlockByTitle(title);

          console.log('promise');

          if (!actionBlock) {
            console.error("Action Block не найден: " + title);
            return false;
          }

          const [singularized_words_obj, received_image_URL] = values;

          // Обновляем теги
          if (singularized_words_obj.status === "success") {
            const newTags = singularized_words_obj.singularized_words.filter(Boolean);
            if (newTags.length > 0) {
              // Добавляем к существующим тегам
              const existingTags = actionBlock.tags || "";
              actionBlock.tags = existingTags + (existingTags ? ", " : "") + newTags.join(", ");
            }
          }

          // Обновляем изображение
          if (received_image_URL && actionBlock.image_URL === "") {
            actionBlock.image_URL = received_image_URL;
          }

          // Триггерим обновление UI/переменных
          // this.#onUpdateVarialbeWithActionBlocks();
          that.#model.updateActionBlockByTitle(
            title,
            actionBlock.title,
            actionBlock.tags,
            actionBlock.action,
            actionBlock.content,
            actionBlock.image_URL
          );

          if (onEnd) onEnd(true);
        })
      */
    }


    /**
     * Warning: This method is designed to handle multiple asynchronous tasks and ensure that the final callback is executed only after all tasks have completed, regardless of whether they succeeded or failed.
     * 
     * @param {Promise[]} tasks - Array of promises representing the tasks to be executed
     * @param {Function} onEnd - Function that will be called when all tasks have completed. It receives a boolean indicating whether all tasks were successful
     */
    handleAutomationEnd(tasks, onEnd) {
      Promise.allSettled(tasks).then((results) => {
        const statusBar = document.getElementById('status-bar');
        console.log("Вся автоматизация завершена", results);
        
        this.#onEndActionBlockOperationHandler?.();
        if (typeof hideLoadingElements === 'function') {
            hideLoadingElements(); 
        }

        // Вызываем onEnd, если он был передан
        if (onEnd) {
            onEnd(true);
        }

        // Скрываем плашку, когда всё готово
        statusBar.classList.replace('status-bar-visible', 'status-bar-hidden');
      });
    }

    createActionBlock = ({ title, tags, action, content, imageURL, onEnd }) => {
      const actionBlock = {
        title: title,
        tags: tags,
        action: action,
        content: content,
        imageURL: imageURL,
      };

      const actionBlockCreationResult = this.#model.add({ actionBlockToAdd: actionBlock });

      if (actionBlockCreationResult.isSuccess === false) {
        if (onEnd != undefined) onEnd(false);
        return actionBlockCreationResult;
      }

      this.#view.closeSettings();
      this.#view.clearAllSettingsFields();
      
      this.#onActionBlockCreatedHandler?.(actionBlock);

      this.#onActionBlocksStorageUpdated();
      if (onEnd != undefined) onEnd(true);

      return actionBlockCreationResult;
    };

    getActionBlockByTitle(title) {
      return this.#model.getActionBlockByTitle(title);
    }

    setDefaultValuesForSettingsElementsActionBlock() {
      this.#view.setDefaultValuesForSettingsElementsActionBlock();
    }

    switchStateMenuTypeActionBlocksToCreate = () => {
      if (this.#model.isMenuCreateTypeActionBlockOpen) {
        this.#view.hideListOfTypeActionBlocksToCreate();
      } else {
        this.#view.showListOfTypeActionBlocksToCreate();
      }

      this.#view.rotateFixedBtnPlus();

      this.#model.isMenuCreateTypeActionBlockOpen =
        !this.#model.isMenuCreateTypeActionBlockOpen;
    };

    showSettingsToCreateNote = () => {
      this.showSettingsToCreateActionBlock(
        this.#model.getActionNameEnum().showInfo
      );

      if (this.#model.isMenuCreateTypeActionBlockOpen) {
        this.switchStateMenuTypeActionBlocksToCreate();
      }
    };

    showSettingsToCreateLink = () => {
      this.showSettingsToCreateActionBlock(
        this.#model.getActionNameEnum().openURL
      );

      if (this.#model.isMenuCreateTypeActionBlockOpen) {
        this.switchStateMenuTypeActionBlocksToCreate();
      }
    };

    showSettingsToCreateFolder = () => {
      this.showSettingsToCreateActionBlock(
        this.#model.getActionNameEnum().openFolder
      );

      if (this.#model.isMenuCreateTypeActionBlockOpen) {
        this.switchStateMenuTypeActionBlocksToCreate();
      }
    };

    showSettingsToCreateAdvancedActionBlock = () => {
      this.showSettingsToCreateActionBlock(
        this.#model.getActionNameEnum().openURL
      );

      if (this.#model.isMenuCreateTypeActionBlockOpen) {
        this.switchStateMenuTypeActionBlocksToCreate();
      }
    };

    setActionBlocks(newActionBlocks) {
      this.#model.setActionBlocks(newActionBlocks);
    }

    getActionBlocks() {
      return this.#model.getActionBlocks();
    }

    getActionBlocksByPhrase(phrase) {
      return this.#model.getByPhrase(phrase);
    }

    getAllActionBlocksInArray() {
      const actionBlocks_to_show = [];
      const actionBlocks_map = this.#model.getActionBlocks();

      for (const [key, value] of actionBlocks_map) {
        actionBlocks_to_show.push(value);
      }
    
      return Array.from(actionBlocks_to_show).reverse();
    }

    onShowMainPage() {
      this.#view.onShowMainPage();
    }

    onOpenMainPageWithoutActionBlocks() {
      this.#view.onOpenMainPageWithoutActionBlocks();
    }

    onOpenMainPageWithActionBlocks() {
      this.#view.onOpenMainPageWithActionBlocks();
    }

    showActionBlocks(
      actionBlocksToShow,
      countActionBlocksToShowAtTime = 50
    ) {
      const that = this;

      this.#onStartActionBlockOperationHandler?.();
      this.#view.hideActionBlocksContainer();

      this.#indexLastShowedActionBlock = 0;

      if (actionBlocksToShow === undefined) {
        actionBlocksToShow = this.getAllActionBlocksInArray();
      }

      if (!actionBlocksToShow || actionBlocksToShow.size === 0) {
        this.onOpenMainPageWithoutActionBlocks();
      } else {
        this.onOpenMainPageWithActionBlocks();
      }

      this.#view.onShowMainPage();

      that.#model.actionBlocks_to_show = actionBlocksToShow;

      this.#view.clear();

      let i = 0;
      
      for (const [
        key,
        actionBlock,
      ] of that.#model.actionBlocks_to_show.entries()) {
        if (i >= countActionBlocksToShowAtTime - 1) {
          break;
        }


        that.showActionBlock(actionBlock);

        i++;
      }

      that.#indexLastShowedActionBlock = i;

      this.bindClickActionBlock(
        this.#onClickActionBlock,
        this.#onClickBtnShowSettingsActionBlock
      );

      that.#view.showActionBlocksContainer();

      this.#onEndActionBlockOperationHandler?.();

      this.#onActionBlockShowedHandler?.(actionBlocksToShow);

      return actionBlocksToShow;
    }

    showActionBlocksContainer() {
      this.#view.showActionBlocksContainer();
    }

    showActionBlocksFromStorage = () => {
      const that = this;
      
      this.#model.setActionBlocksFromUserStorage(
        onSetActionBlocks,
        onUserStorageDifferentFromLocal
      );

      function onSetActionBlocks() {
        yesSir.hashObserver.init();
      }

      function onUserStorageDifferentFromLocal() {
        that.downloadFileWithActionBlocks(
          that.#model.getActionBlocksFromLocalStorageAsync()
        ).then(() => { yesSir.hashObserver.init(); });
      }
    };

    showActionBlocksByRequest(request, isExecuteActionBlockByTitle = true) {
      const that = this;

      let plusTags = [];
      let minusTags = [];
      let exactTags = [];

      let actionBlocksToShow;

      const userRequest = request;
      request = request.toLowerCase().trim();

      // If request is empty THEN show all action blocks.
      if (request === undefined || request === null || request === "") {
        // Show all action blocks or handle the empty request case
        this.showActionBlocks();
        return;
      }

      const { plusStrings, minusStrings, exactStrings } = getTagsFromRequest(request);

      plusTags = plusStrings;
      minusTags = minusStrings;
      exactTags = exactStrings;

      // Add to request string with no symbols.
      request = getStringWithAdditionalStringWithoutSymbols(getRequestWithoutTags(request));

      // Get request text from input field and find possible search data.
      if (getRequestWithoutTags(request).trim() === "") {
        actionBlocksToShow = [...this.#model.getActionBlocks().values()];
      } else {
        actionBlocksToShow = this.#model.getByPhrase(request);
      }
      

      // Set Action-Block by title at the beginning. And remove this Action-Block from position where it was before.
      const actionBlockByTitle = this.#model.getActionBlockByTitle(request);

      if (actionBlockByTitle) {
        var index = actionBlocksToShow.indexOf(actionBlockByTitle);
        actionBlocksToShow.splice(index, 1);

        actionBlocksToShow.unshift(actionBlockByTitle);
      }
      //

      actionBlocksToShow = getFilteredActionBlocksByTags({ actionBlocksToShow, plusTags, minusTags, exactTags });

      if (isExecuteActionBlockByTitle) {
        let isActionBlockExist = false;
      
        // IF ActionBlock has been found with the same title THEN execute action.
        for (const actionBlock of actionBlocksToShow) {
          if (that.textManager.isSame(actionBlock.title.toLowerCase(), userRequest.toLowerCase())) {
            isActionBlockExist = true;
            that.executeActionBlockByTitle(actionBlock.title);
            that.#view.hidePage();
            break;
          }
        }

        if (isActionBlockExist === false) {
          this.#indexLastShowedActionBlock = 0;
          // Show Action-Blocks separated by pages.
          this.showActionBlocks(actionBlocksToShow);
        }
      } else {
        this.#indexLastShowedActionBlock = 0;
        // Show Action-Blocks separated by pages.
        this.showActionBlocks(actionBlocksToShow);
      }


      // IF has been found just one infoObject THEN execute action.
      /*
      if (actionBlocks_to_show.length === 1) {
          let infoObj = actionBlocks_to_show[0];
          actionBlockController.executeActionBlock(infoObj);
      }
      */
      function getFilteredActionBlocksByTags({ actionBlocksToShow, plusTags = [], minusTags = [], exactTags = [], isExactWordMatch = false }) {
        // Хелпер для экранирования спецсимволов RegExp
        const escapeRegExp = (string) => string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

        // Хелпер для проверки совпадения обычного тега
        const isMatch = (targetTag, searchTag) => {
          if (isExactWordMatch) {
            const escaped = escapeRegExp(searchTag);
            const regex = new RegExp(`\\b${escaped}\\b`, 'i');
            return regex.test(targetTag);
          }
          return targetTag.includes(searchTag);
        };

        return actionBlocksToShow.filter(block => {
          // 1. Приводим все теги блока к нижнему регистру
          const blockTags = (block.tags || []).map(tag => tag.toLowerCase().trim());

          // 2. Все plusTags должны совпасть хотя бы с одним тегом блока
          const matchesPlus = plusTags.every(plusTag => {
            const cleanPlus = plusTag.toLowerCase().trim();
            return blockTags.some(tag => isMatch(tag, cleanPlus));
          });


          // 3. Все exactTags должны полностью совпадать хотя бы с одним тегом блока
          const matchesExact = exactTags.every(exactTag => {
            const cleanExact = exactTag.toLowerCase().trim();

            return blockTags.some(tag => tag === cleanExact);
          });

          // 4. Ни один из minusTags не должен совпасть ни с одним тегом блока
          const matchesMinus = minusTags.some(minusTag => {
            const cleanMinus = minusTag.toLowerCase().trim();
            return blockTags.some(tag => isMatch(tag, cleanMinus));
          });

          return (plusTags.length === 0 || matchesPlus) && 
                (exactTags.length === 0 || matchesExact) && 
                !matchesMinus;
        });
      }
      
      function getStringWithAdditionalStringWithoutSymbols(str) {
        // Разбиваем строку на слова и оставляем только те, в которых есть спецсимволы
        const cleanedWords = str
          .split(' ')
          .filter(word => /[^\p{L}\p{N}]/u.test(word)) // Оставляем слова со спецсимволами
          .map(word => word.replace(/[^\p{L}\p{N}]/gu, ' ')); // Удаляем из них спецсимволы

        // Если были слова со спецсимволами, добавляем их в конец исходной строки
        if (cleanedWords.length > 0) {
          return `${str} ${cleanedWords.join(' ')}`;
        }

        return str;
      }

      function getTagsFromRequest(request) {
        // 1. Находим все exact-теги вида ="tag"
        const exactStrings = [...request.matchAll(/="([^"]*)"/g)]
            .map(match => match[1])
            .filter(str => str.length > 0);

        // Удаляем exact-теги из строки, чтобы они не перехватились обычными кавычками
        let remainingRequest = request.replace(/="[^"]*"/g, '');

        // 2. Находим все минус-теги и сохраняем их.
        const minusStrings = [...remainingRequest.matchAll(/-"([^"]*)"/g)]
            .map(match => match[1])
            .filter(str => str.length > 0);

        // 3. Удаляем из строки все минус-теги вместе с их минусами.
        remainingRequest = remainingRequest.replace(/-"[^"]*"/g, '');

        // 4. Теперь в оставшейся строке ищем обычные плюс-теги в кавычках.
        const plusStrings = [...remainingRequest.matchAll(/"([^"]*)"/g)]
            .map(match => match[1])
            .filter(str => str.length > 0);

        return { plusStrings, minusStrings, exactStrings };
      }
      // Функция для удаления тегов из запроса.
      function getRequestWithoutTags(request) {
        return request
          .replace(/(?:=|-)?"[^"]*"/g, '') // Удаляет ="tag", -"tag" и "tag"
          .trim()                          // Убирает пробелы в начале и конце
          .replace(/\s+/g, ' ');           // Заменяет несколько пробелов подряд на один
      }
    }

    getIndexLastShowedActionBlock() {
      return this.#indexLastShowedActionBlock;
    }

    showActionBlock(actionBlock) {
      const actionBlockHTML = this.#view.addOnPage(
        actionBlock.id,
        actionBlock
      );
    }


    getScrollPositionOnExecuteBlock() {
      return this.#scrollPositionOnExecuteBlock;
    }

    executeActionBlockById(id) {
      const actionBlock = this.#model.getActionBlockById(id);

      if (actionBlock) {
        this.executeActionBlockByTitle(actionBlock.title);

        return true;
      }

      return false;
    }

    executeActionBlockByTitle(title) {
      const that = this;

      const actionBlock = this.#model.getActionBlockByTitle(title);

      let actionNameOfActionBlock = actionBlock.action;

      let content = actionBlock.content;

      if (content === undefined) {
        // console.log('Warning! Something wrong with contant. ' + 'Maybe you use "content" instead "info" for ' + 'Action-Blocks or content is undefined');
        content = actionBlock.info;
      }

      // Support old version with old action names.
      // if (actionNameOfActionBlock === 'showAlert') actionNameOfActionBlock = this.#model.getActionNameEnum().showInfo;
      // else if (actionNameOfActionBlock === 'openUrl') actionNameOfActionBlock = this.#model.getActionNameEnum().openURL;

      this.#scrollPositionOnExecuteBlock =
        this.scrollController.getScrollXY()[1];

      if (
        actionNameOfActionBlock === this.#model.getActionNameEnum().openURL ||
        actionNameOfActionBlock === this.#model.getActionNameEnum().openUrl
      ) {
        const url = this.#urlValidator.getValidUrl(content);

        let newTab = window.open(url, "_blank");

        // If Popup is blocked then open url in the same tab.
        if (!newTab || newTab.closed || typeof newTab.closed == "undefined") {
          location.href = url;
        }

        return;
      }
      // Action alertInfo must to include info option.
      else if (
        actionNameOfActionBlock === this.#model.getActionNameEnum().showInfo
      ) {
        const isHTML = false;

        this.onPageContentChange();
        this.#view.showContentOfActionBlock();
        this.noteController.openNote(content, actionBlock.title, isHTML);

        this.#model.actionBlockTitleBeforeUpdate = this.#view.getNoteTitle();

        this.#view.hidePage();
        // that.scrollController.setPositionTop();

        onNoteOpened();
      } else if (
        actionNameOfActionBlock === this.#model.getActionNameEnum().showHTML
      ) {
        this.onPageContentChange();
        const isHTML = true;
        

        this.noteController.openNote(content, actionBlock.title, isHTML);

        
        this.#model.actionBlockTitleBeforeUpdate = this.#view.getNoteTitle();

        onNoteOpened();

        this.#view.showContentOfActionBlock();

        // Set position top.
        that.scrollController.setPosition(0, 0);
      } else if (
        actionNameOfActionBlock === this.#model.getActionNameEnum().openFolder
      ) {
        //console.log('open folder from actionblock');
        this.openFolder(i_actionBlock);
      } else {
        return;
      }

      // !!!
      function onNoteOpened() {
      //   const inputFieldWithSuggestions = new InputFieldWithSuggestions();
      //   const actionBlockNoteCommands = new ActionBlockNoteCommands(inputFieldWithSuggestions);

      //   inputFieldWithSuggestions.create();

      //   inputFieldWithSuggestions.setOptions({optionObjects: actionBlockNoteCommands.getCurrentCommandObjects()});
      }
    }

    addOnPageNextActionBlocks() {
      if (this.#model.actionBlocks_to_show === undefined) {
        return;
      }

      let countActionBlocksCurr = 0;
      let maxCountActionBlocksToAddOnPage = 50;

      const actionBlocks = this.#model.actionBlocks_to_show;

      let i;

      this.#onStartActionBlockOperationHandler?.();

      // console.log('this.#index_last_showed_actionBlock', this.#index_last_showed_actionBlock);

      for (
        i = this.#indexLastShowedActionBlock;
        i < actionBlocks.length;
        i++
      ) {
        if (countActionBlocksCurr >= maxCountActionBlocksToAddOnPage) {
          break;
        }

        this.showActionBlock(actionBlocks[i]);
        countActionBlocksCurr++;
      }

      this.#indexLastShowedActionBlock = i;

      this.bindClickActionBlock(
        this.#onClickActionBlock,
        this.#onClickBtnShowSettingsActionBlock
      );

      this.#onEndActionBlockOperationHandler?.();
    }

    saveActionBlocksToDatabaseAsync({
          inputUsername, 
          inputPassword,
          database,
          actionBlocksMapString,
          onSuccess,
          onError
      }) {
        this.#model.saveActionBlocksToDatabaseAsync({
          inputUsername: inputUsername, 
          inputPassword: inputPassword,
          database: database,
          actionBlocksMapString: actionBlocksMapString,
          onSuccess: onSuccess,
          onError: onError
        });
    }

    getFromDatabase({
        inputUsername,
        inputPassword,
        database,
        onGetActionBlocks,
        onError
      }) {
        this.#model.getActionBlocksFromDatabaseAsync({
          inputUsername: inputUsername,
          inputPassword: inputPassword,
          database: database,
          onGetActionBlocks,
          onError
        });
    }

    save(actionBlocks) {
      this.#model.saveAsync(actionBlocks);
    }

    saveActionBlocksFromFile(contentOfFile) {
      let actionBlocksFromFile;

      if (contentOfFile === undefined) {
        alert("Error! Data from the file has not been loaded");
        return;
      }

      try {
        actionBlocksFromFile = this.#mapDataStructure.getParsed(contentOfFile);
      } catch (error) {
        alert(
          "Content of file is not correct. File must contain an Action-Blocks data."
        );
        // console.log(error);
        return;
      }

      this.#model.setActionBlocks(actionBlocksFromFile);
    }

    deleteAllActionBlocks() {
      this.#model.deleteActionBlocks();
      
      this.#onActionBlocksStorageUpdated();
    }

    uploadFileWithActionBlocks = (contentOfFile) => {
      if (contentOfFile === undefined) {
        alert("Error! Data from the file has not been loaded");
        return;
      }

      // Get actionBlocks from the file.
      let actionBlocksFromFile;


      try {
        actionBlocksFromFile = this.#mapDataStructure.getParsed(contentOfFile);
      } catch (error) {
        alert(
          "Content of file is not correct. File must contain an Action-Blocks data."
        );
        
        return;
      }

      this.#view.closeSettings();
      this.#model.setActionBlocks(actionBlocksFromFile);
      this.scrollController.setPositionTop();
      this.showActionBlocks();
    };

    bindClickActionBlock(
      clickActionBlockHandler,
      clickSettingsActionBlockHandler
    ) {
      this.#view.bindClickActionBlock(
        clickActionBlockHandler,
        clickSettingsActionBlockHandler
      );
    }

    isActionBlocksPageActive() {
      return this.#view.isActionBlocksPageActive;
    }

    rewriteActionBlocks = function () {
      const that = this;
      const textConfirmWindow =
        "All current Action-Blocks will be deleted " +
        "and replaced with Action-Blocks retrieved from the database." +
        "\n" +
        "Are you sure you want to replace it now?";

      this.#dialogWindow.confirmAlert(
        textConfirmWindow,
        onClickOkConfirm,
        onClickCancelConfirm
      );

      function onClickOkConfirm() {
        that.modalLoadingService.show();
        $("#dialog_database_manager")[0].close();
        that.#model.setActionBlocks(that.#model.actionBlocksFromDatabase);
        this.scrollController.setPositionTop();
        that.showActionBlocks();
        that.modalLoadingService.hide();

        return;
      }

      function onClickCancelConfirm() {
        return;
      }
    };

    updateActionBlock = (title, tags, selectedAction, content, imageURL) => {
      this.#onStartActionBlockOperationHandler?.();

      const isUpdated = this.#model.updateActionBlock(
        title,
        tags,
        selectedAction,
        content,
        imageURL
      );

      if (isUpdated === false) {
        return false;
      }

      yesSir.hashHandlers.setHashMain();
      this.#view.closeSettings();

      this.#onEndActionBlockOperationHandler?.();
    };

    
    updateQuicklyEditedActionBlock = ({title, content}) => {
      this.#onStartActionBlockOperationHandler?.();

      const actionBlockBeforeUpdate = this.#model.getActionBlockByTitle(this.#model.actionBlockTitleBeforeUpdate);

      const tags = actionBlockBeforeUpdate.tags;
      const selected_action = actionBlockBeforeUpdate.action;
      const imageURL = actionBlockBeforeUpdate.imageURL;

      const isUpdated = this.#model.updateActionBlock(
        title,
        tags,
        selected_action,
        content,
        imageURL
      );


      if (isUpdated === false) {
        this.#onEndActionBlockOperationHandler?.();

        return false;
      }

      this.#view.hideElementsOnUpdateQuicklyEditedActionBlock();

      yesSir.hashHandlers.setHashMain();
      this.#view.closeSettings();
      this.#view.setDefaultValuesForSettingsElementsActionBlock();
      // Refresh Action-Blocks on page.
      this.scrollController.setPositionTop();
      this.showActionBlocks();
      this.#onActionBlocksStorageUpdated();

      this.#onEndActionBlockOperationHandler?.();
    };

    updateDefaultActionBlocks = () => {
      const that = this;
      const isShowAlertOnError = false;

      const actionBlocksToCreate = this.#model.getDefaultActionBlocks();

      // Delete previous default Action-Blocks so they can be overwritten.
      // Use title because existing blocks in storage may have random UUIDs,
      // not the stable default-* id. Title is the unique key that blocks re-creation.
      for (const actionBlockToDelete of actionBlocksToCreate) {
        this.#model.deleteActionBlockByTitle(actionBlockToDelete.title);
      }

      // Create default Action-Blocks.
      createDefaultActionBlocks();
      this.scrollController.setPositionTop();
      this.showActionBlocks();

      function createDefaultActionBlocks() {
        actionBlocksToCreate.forEach((actionBlock) => {
          that.createActionBlock(
            actionBlock.title,
            actionBlock.tags,
            actionBlock.action,
            actionBlock.content,
            actionBlock.imageURL,
            actionBlock.isEditable
          );
        });
      }

      return true;
    };

    deleteActionBlock(title) {
      this.#view.closeSettings();

      this.#model.deleteActionBlockByTitle(title);
      // this.#model.deleteActionBlockById(this.#model.actionBlockIdCurrent);
      // this.#model.actionBlockIdCurrent = null;


      this.#onActionBlocksStorageUpdated();
    };

    openFolder(actionBlockTitle) {
      // !!! not tested
      // OLD
      // const actionBlocks = this.#model.getActionBlocks();
      // const actionBlock = actionBlocks.get(actionBlock_title);
      // NEW
      const actionBlock = this.#model.getActionBlockByTitle(actionBlockTitle);
      const tagsToSearch = actionBlock.content;

      let actionBlocksToShow;

      if (!tagsToSearch) {
        // console.log('Warning! Tags for folder don\'t exist');
        return;
      }

      this.#view.clear();
      // Get command text from input field and find possible search data.
      actionBlocksToShow = this.#model.getByPhrase(tagsToSearch);


      this.scrollController.setPositionTop();
      this.showActionBlocks(actionBlocksToShow);

      /*
          if (actionBlocks_to_show.length === 1) {
              // Open the first infoObject
      
              let infoObj = actionBlocks_to_show[0];
              this.executeActionBlock(infoObj);
          }
          */
    }



    showSettingsToCreateActionBlock = (actionName) => {
      this.#scrollPositionOnExecuteBlock =
        this.scrollController.getScrollXY()[1];
      this.#model.action_for_new_actionBlock = actionName;

      this.#view.showSettingsToCreateActionBlock(actionName);
      this.onPageContentChange();
    };

    openActionBlockSettingsById = (id) => {
      const that = this;

      const actionBlock = this.#model.getActionBlockById(id);
      yesSir.hashHandlers.openSettingsActionBlockPage(id);
      this.#model.actionBlockTitleBeforeUpdate = actionBlock.title;
      this.#model.actionBlockIdCurrent = id;

      this.onPageContentChange();
      const elementsToShow =
        this.#view.showElementsToEditActionBlock(actionBlock);

      elementsToShow.forEach((element) => {
        yesSir.domElementsVisibility.showElement(element);
      });
    };

    openActionBlockSettings = (title) => {
      const that = this;

      const actionBlock = this.#model.getActionBlockByTitle(title);
      yesSir.hashHandlers.openSettingsActionBlockPage(actionBlock.id);
      this.#model.actionBlockTitleBeforeUpdate = title;
      this.onPageContentChange();
      const elementsToShow =
        this.#view.showElementsToEditActionBlock(actionBlock);

      elementsToShow.forEach((element) => {
        yesSir.domElementsVisibility.showElement(element);
      });
    };

    clearAllSettingsFields() {
      this.#view.clearAllSettingsFields();
    }

    onPageContentChange() {
      if (this.#model.isMenuCreateTypeActionBlockOpen) {
        this.switchStateMenuTypeActionBlocksToCreate();
      }
      
      this.#view.onPageContentChange();
    }
    
    #onClickBtnShowSettingsActionBlock = (actionBlockId) => {
      this.#scrollPositionOnExecuteBlock =
        this.scrollController.getScrollXY()[1];


      yesSir.hashHandlers.setHashSettingsActionBlock({ isExecutehash: false, actionBlockId });
    };

    #onActionBlocksStorageUpdated() {
      // this.saveToDatabase();
    }

    #onClickActionBlock = (title) => {
      let actionBlock = this.#model.getActionBlockByTitle(title);
      if (
        actionBlock.action === this.#model.getActionNameEnum().openURL ||
        actionBlock.action === this.#model.getActionNameEnum().openUrl
      ) {

        const url = this.#urlValidator.getValidUrl(actionBlock.content);

        
        let newTab = window.open(url, "_blank");

        if (!newTab || newTab.closed || typeof newTab.closed == "undefined") {
          // Popup is blocked.

          location.href = url;
        }
      } else {
        yesSir.hashHandlers.openActionBlockPageById(actionBlock.id);
      }

      if (this.#model.isMenuCreateTypeActionBlockOpen)
        this.switchStateMenuTypeActionBlocksToCreate();
    };
    
    #showSettingsToCreateActionBlock() {
      const that = this;

      const viewElementsToShow = this.#view.showSettingsToCreateActionBlock();
      viewElementsToShow.forEach((element) => {
        // yesSir.hashObserver.showElement(element);
      });
    }
  }

    window.ActionBlockController = ActionBlockController;
})();