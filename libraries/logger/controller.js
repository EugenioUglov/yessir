class LogsController {
  #fileManager;
  #textManager;

  constructor({ model, view, fileManager}) {
    this.fileManager = fileManager;
    this.#model = model;
    this.#view = view;

    this.#fileManager;
    this.#textManager;

    this.#view.bindClickDownloadLogs( () => this.downloadLogs );
  }

  #model;
  #view;

  addLog(log) {
    this.#model.addLog(log);
  }

  getLogs() {
    return this.#model.getLogs();
  }

  async downloadLogs() {
    if (this.#fileManager === undefined) {
      this.#fileManager = new FileTransfer();
    }

    const dataForFile = await this.#model.getDataForFile();
    
    this.#fileManager.downloadFile({
      content: dataForFile.content,
      fileName: dataForFile.name,
      extension: dataForFile.extension
    });
  }

  showContainerWithLogs() {
    this.#view.showContainerWithLogs();
  }

  showLog(log) {
    this.#view.setLogForLabelHelp(log);
  }
}
