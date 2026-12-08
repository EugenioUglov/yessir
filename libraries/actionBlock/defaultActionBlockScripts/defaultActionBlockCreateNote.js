(function () {
    'use strict';

    var ns = window.defaultActionBlockScripts = window.defaultActionBlockScripts || {};

    ns.createNote = {
        getContent: function () {
            return '<script>window.defaultActionBlockScripts.createNote.onRender()</script>';
        },

        onRender: function () {
            yesSir.actionBlockController.showSettingsToCreateActionBlock('showInfo');
            yesSir.hashHandlers.setHashCreateNote();

            voiceRecognitionForContent();

            function voiceRecognitionForContent() {
                $('.input_field_content').focus();
                yesSir.speakerManager.speak('Please, tell the text of the note', onEndSpeak);

                function onEndSpeak() {
                    if (yesSir.hashObserver.getCurrentPageName() != yesSir.getPageNameEnum().createNote) return;

                    // Начинаем слушать микрофон и распознавать голос
                    yesSir.voiceRecognitionService.startRecognizing({
                        callbackInterimTranscript: onInterimTranscript,
                        callbackFinalTranscript: onFinalTranscript,
                        callbackEnd: onEndVoiceRecognition
                    });

                    function onInterimTranscript(result_text) {
                        // console.log('InterimTranscript', result_text);
                        $('.input_field_content').val(result_text);
                    }

                    function onFinalTranscript(result_text) {
                        $('.input_field_content').val(result_text);
                        yesSir.speakerManager.speak('Thank you!');
                        voiceRecognitionForCommand();
                    }

                    function onEndVoiceRecognition() {
                        // console.log('end');
                    }
                }
            }

            function voiceRecognitionForCommand() {
                $('.input_field_title').focus();
                yesSir.speakerManager.speak('Please, tell the command that opens this note', onEndSpeak);

                function onEndSpeak() {
                    if (yesSir.hashObserver.getCurrentPageName() != yesSir.getPageNameEnum().createNote) return;

                    yesSir.voiceRecognitionService.startRecognizing({
                        callbackInterimTranscript: onInterimTranscript,
                        callbackFinalTranscript: onFinalTranscript,
                        callbackEnd: onEndVoiceRecognition
                    });

                    function onInterimTranscript(result_text) {
                        $('.input_field_title').val(result_text);
                    }

                    function onFinalTranscript(result_text) {
                        $('.input_field_title').val(result_text);
                        yesSir.speakerManager.speak('Thank you!');
                        voiceRecognitionSaveResult();
                    }

                    function onEndVoiceRecognition() {
                        // console.log('end');
                    }
                }
            }

            function voiceRecognitionSaveResult() {
                var isFinalResult;
                yesSir.speakerManager.speak('Do you want to save this note?', onEndSpeak);

                function onEndSpeak() {
                    if (yesSir.hashObserver.getCurrentPageName() != yesSir.getPageNameEnum().createNote) return;

                    yesSir.voiceRecognitionService.startRecognizing({
                        callbackInterimTranscript: onInterimTranscript,
                        callbackFinalTranscript: onFinalTranscript,
                        callbackEnd: onEndVoiceRecognition
                    });

                    function onInterimTranscript(result_text) {
                        // console.log('interim result', result_text);
                    }

                    function onFinalTranscript(result_text) {
                        // console.log('final result', result_text);

                        if (result_text.includes('no') || result_text.includes('nope') || result_text.includes("don't")) {
                            isFinalResult = true;
                            yesSir.speakerManager.speak("Ok. I didn't save the note. You can customize the note manually. I'm switching off");

                            return;
                        } else if (
                            result_text.includes('save') || result_text.includes('yes') ||
                            result_text.includes('yeah') || result_text.includes('want')
                        ) {
                            isFinalResult = true;
                            yesSir.speakerManager.speak('Ok. Note has been saved!', onEndSpeak);

                            function onEndSpeak() {
                                $('#btn_create_actionBlock').click();
                            }

                            return;
                        }
                    }

                    function onEndVoiceRecognition() {
                        // console.log('end');
                    }
                }
            }
        }
    };
})();
