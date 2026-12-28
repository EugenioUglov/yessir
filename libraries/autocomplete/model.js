class AutocompleteModel {
    constructor({ textManager }) {
        this.textManager = textManager;
    }

    applyAutocompleteItems({ inputField, items, callbackSelect }) {
        const that = this;
        
        function split(val) {
            return val.split( /,\s*/ );
        }
        function extractLast(term) {
            return split(term).pop();
        }

        // don't navigate away from the field on tab when selecting an item.
        inputField.on('keydown', function(event) {
            if (
                event.keyCode === 17 || 
                event.keyCode === 18 ||
                event.keyCode === 32
            ) {
                // console.log('clicked', event.keyCode);
                return;    
            }

            if 
            (
                event.keyCode === $.ui.keyCode.TAB &&
                    $(this).autocomplete('instance').menu.active
            ) {
                // console.log('autocomplete');
                event.preventDefault();
            }
        })
        .autocomplete({
            minLength: 0,
            source: function(request, response) {
                request.term = that.textManager.getLastWord(request.term);
                let tagsForAutocomplete = $.ui.autocomplete.filter(items, extractLast(request.term));
                const indexFirstTag = 0;
                const indexLastTag = 10;
                tagsForAutocomplete = tagsForAutocomplete.splice(indexFirstTag, indexLastTag);

                // delegate back to autocomplete, but extract the last term.
                response(tagsForAutocomplete);
            },
            focus: function() {
                // prevent value inserted on focus.
                return false;
            },
            select: function(event, ui) {
                // console.log('select', event);
                let textFromInputField = this.value;

                textFromInputField.trim();

                const lastIndexSpace = textFromInputField.lastIndexOf(' ');
                let lastIndexSymbolSeparator = lastIndexSpace;
                const textFromLastIndexSpace = textFromInputField.substring(lastIndexSpace + 1, textFromInputField.length);
                const lastIndexComma = textFromLastIndexSpace.lastIndexOf(',');

                if (lastIndexComma >= 0) {
                    lastIndexSymbolSeparator = textFromInputField.lastIndexOf(',');
                }

                const textFromInputFieldWihoutLastWord = textFromInputField.substring(0, lastIndexSymbolSeparator + 1);

                const selectedItemAutocomplete = ui.item.value;
                this.value = textFromInputFieldWihoutLastWord + selectedItemAutocomplete;

                callbackSelect();

                return false;
            }
        });
    }
}