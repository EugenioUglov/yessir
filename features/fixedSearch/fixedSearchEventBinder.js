class FixedSearchEventBinder {
    constructor({ controller }) {
        controller.bindClickBtnClear (() => {
            yesSir.hashHandlers.setHashMain();
        });

        controller.bindInput((request) => {
            yesSir.hashHandlers.setHashRequest({
                requestValue: request, 
                isExecuteActionBlockByTitle: false
            });
        });

        controller.bindKeyUp((request, clickedKeyCode) => {
            const isExecuteActionBlockByTitle = clickedKeyCode === this.#keyCodeByKeyName.enter ? true : false;

            yesSir.hashHandlers.setHashRequest({
                requestValue: request, 
                isExecuteActionBlockByTitle: isExecuteActionBlockByTitle
            });
        });
    }

    #keyCodeByKeyName = {
        arrowDown: 40,
        arrowUp: 38,
        enter: 13,
        space: 32
    }
}