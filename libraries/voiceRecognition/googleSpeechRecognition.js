class GoogleSpeechRecognition {
    constructor() {
        this.#init();
    }

    #isRecognizing = false;
    #speechRecognition;
    #languages =
    [
        ['English',         ['en-US', 'United States'],
                            ['en-AU', 'Australia'],
                            ['en-CA', 'Canada'],
                            ['en-IN', 'India'],
                            ['en-NZ', 'New Zealand'],
                            ['en-ZA', 'South Africa'],
                            ['en-GB', 'United Kingdom']],
        ['Italiano',        ['it-IT', 'Italia'],
                            ['it-CH', 'Svizzera']],
        ['Español',         ['es-AR', 'Argentina'],
                            ['es-BO', 'Bolivia'],
                            ['es-CL', 'Chile'],
                            ['es-CO', 'Colombia'],
                            ['es-CR', 'Costa Rica'],
                            ['es-EC', 'Ecuador'],
                            ['es-SV', 'El Salvador'],
                            ['es-ES', 'España'],
                            ['es-US', 'Estados Unidos'],
                            ['es-GT', 'Guatemala'],
                            ['es-HN', 'Honduras'],
                            ['es-MX', 'México'],
                            ['es-NI', 'Nicaragua'],
                            ['es-PA', 'Panamá'],
                            ['es-PY', 'Paraguay'],
                            ['es-PE', 'Perú'],
                            ['es-PR', 'Puerto Rico'],
                            ['es-DO', 'República Dominicana'],
                            ['es-UY', 'Uruguay'],
                            ['es-VE', 'Venezuela']],
        ['Pусский',         ['ru-RU']],
    ];
    
    #init() {
        // if (this.isBrowserSupportRecognition()) {
        //     // Create recognizer.
        //     this.#speechRecognition = new webkitSpeechRecognition();

        //     // Option for recognizing even before user stop to talk.
        //     this.#speechRecognition.interimResults = true;
        // }
        // else {
        //     console.log('Warning! Speech recognition is not supported in this browser');
        // }
    }

    startRecognizing = (option = {
        language: undefined,
        secondsToStopRecognizingOnNoSpeech: undefined,
        callbackStart: undefined,
        callbackInterimTranscript: undefined, 
        callbackFinalTranscript: undefined,
        callbackFullTranscript: undefined,
        callbackEnd: undefined,
        callbackError: undefined
    }) => {    
        const that = this;

        console.log(option);

        this.#speechRecognition = new webkitSpeechRecognition();

        const callbackStart = option.callbackStart;
        const callbackInterimTranscript = option.callbackInterimTranscript;
        const callbackFinalTranscript = option.callbackFinalTranscript;
        const callbackFullTranscript = option.callbackFullTranscript;
        const callbackEnd = option.callbackEnd;
        const callbackError = option.callbackError;
        const recognitionLanguage = option.language != undefined ? option.language : 'en-US';
        let secondsToStopRecognizingOnNoSpeech = option.secondsToStopRecognizingOnNoSpeech != undefined ? option.secondsToStopRecognizingOnNoSpeech : 0;

        let isFinalResult = false;
        let timerToStopSpeechRecognition;
        let fullTranscript = "";
        
        this.#speechRecognition.lang = recognitionLanguage;
        this.#speechRecognition.start();
        this.#isRecognizing = true;
        this.#speechRecognition.continuous = false;

        this.#speechRecognition.onstart = function() {
            if (callbackStart) callbackStart();
        }

        // Используем колбек для обработки результатов
        this.#speechRecognition.onresult = function (event) {
            let result = event.results[event.resultIndex];
            let interimTranscript;

            if (result.isFinal) {
                isFinalResult = true;
                const finalTranscript = result[0].transcript;
                fullTranscript += finalTranscript + " ";
                
                if (callbackFinalTranscript) callbackFinalTranscript(finalTranscript);
                secondsToStopRecognizingOnNoSpeech = option.secondsToStopRecognizingOnNoSpeech;
                setTimerToStopSpeechRecognition(secondsToStopRecognizingOnNoSpeech);

            }
            else {
                interimTranscript = result[0].transcript;
                if (callbackInterimTranscript) callbackInterimTranscript(interimTranscript);
                secondsToStopRecognizingOnNoSpeech = option.secondsToStopRecognizingOnNoSpeech;
                setTimerToStopSpeechRecognition(secondsToStopRecognizingOnNoSpeech);
            }
            yesSir.modalBoxController.show({bodyText: interimTranscript, footerText: fullTranscript, headerText: 'Speech assisstent'});
        }

        this.#speechRecognition.onend = function() {
            console.log("onend");
            if (isFinalResult === false && that.#isRecognizing) { 
                that.startRecognizing(option);
            }
            else {
                that.#isRecognizing = false;
                if (callbackEnd) callbackEnd();
            }
        }

        this.#speechRecognition.onerror = function() {
            if (callbackError) callbackError();
        }

        function setTimerToStopSpeechRecognition(new_seconds) {
            console.log(callbackFullTranscript);

            if (timerToStopSpeechRecognition) clearInterval(timerToStopSpeechRecognition);
            timerToStopSpeechRecognition = setTimeout(
                () => {
                    if (callbackFullTranscript) callbackFullTranscript(fullTranscript); 
                    that.stopRecognizing();
                },
                new_seconds * 1000
            );
        }
    }

    startContinuousRecognizing(option = {
        language: undefined,
        secondsToStopRecognizingOnNoSpeech: undefined,
        callbackFullTranscript: undefined,
        callbackFinalPhraseTranscript: undefined,
        callbackInterimPhraseTranscript: undefined
    }) {
        if (this.isBrowserSupportRecognition() === false) {
            alert('Warning! Speech recognition is not supported in this browser');
            return;
        }

        const that = this;
        let full_transcript = "";
        const speechRecognition = new webkitSpeechRecognition();


        // Set the properties for the Speech Recognition object
        speechRecognition.continuous = true;
        speechRecognition.interimResults = true;
        speechRecognition.lang = 'en-US';
        let timerToStopSpeechRecognition;
        this.#isRecognizing = true;
        
        const secondsToStopRecognizingOnNoSpeech = option.secondsToStopRecognizingOnNoSpeech != undefined ? option.secondsToStopRecognizingOnNoSpeech : 3;
        const callbackFullTranscript = option.callbackFullTranscript;
        const callbackFinalPhraseTranscript = option.callbackFinalPhraseTranscript;
        const callbackInterimPhraseTranscript = option.callbackInterimPhraseTranscript;
    
        speechRecognition.onstart = () => {
            console.log("Start");
        };
        speechRecognition.onerror = () => {
            console.log("error");
        };
        speechRecognition.onend = () => {
            console.log("end");
            this.#isRecognizing = false;
        };
    
        speechRecognition.onresult = (event) => {
            let finalTranscript = '';
            let interimTranscript = '';
            let isFinal = false;

            // Loop through the results from the speech recognition object.
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                // If the result item is Final, add it to Final Transcript, Else add it to Interim transcript
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                    full_transcript += finalTranscript + '. ';
                    isFinal = true;
                    console.log(finalTranscript);

                    if (callbackFinalPhraseTranscript) callbackFinalPhraseTranscript(finalTranscript);

                    setTimerToStopSpeechRecognition(secondsToStopRecognizingOnNoSpeech);
                } else {
                    interimTranscript += event.results[i][0].transcript;
                    console.log(interimTranscript);
                    if (callbackInterimPhraseTranscript) callbackInterimPhraseTranscript(interimTranscript);
                    setTimerToStopSpeechRecognition(secondsToStopRecognizingOnNoSpeech);
                }
            }

            if (isFinal) {
            }
        };

        function setTimerToStopSpeechRecognition(newSeconds) {
            if (timerToStopSpeechRecognition) clearInterval(timerToStopSpeechRecognition);

            timerToStopSpeechRecognition = setTimeout(
                () => {
                    if (callbackFullTranscript) callbackFullTranscript(full_transcript); 
                    // that.stopRecognizing();
                    speechRecognition.stop();
                    that.#isRecognizing = false;
                },
                newSeconds * 1000
            );
        }
        
        speechRecognition.start();      
    }


    startContinuousRecognizingTest(option = {
        language: undefined,
        secondsToStopRecognizingOnNoSpeech: undefined,
        callbackFullTranscript: undefined,
        callbackFinalPhraseTranscript: undefined,
        callbackInterimPhraseTranscript: undefined
    }) {
        const that = this;
        let full_transcript = "";

        // this.#speechRecognition = new webkitSpeechRecognition();
        // Set the properties for the Speech Recognition object
        this.#speechRecognition.continuous = true;
        this.#speechRecognition.interimResults = true;
        this.#speechRecognition.lang = 'en-US';
        let timerToStopSpeechRecognition;
        this.#isRecognizing = true;
        
        const secondsToStopRecognizingOnNoSpeech = option.secondsToStopRecognizingOnNoSpeech != undefined ? option.secondsToStopRecognizingOnNoSpeech : 3;
        const callbackFullTranscript = option.callbackFullTranscript;
        const callbackFinalPhraseTranscript = option.callbackFinalPhraseTranscript;
        const callbackInterimPhraseTranscript = option.callbackInterimPhraseTranscript;
    
        this.#speechRecognition.onstart = () => {
            console.log("Start");
        };
        this.#speechRecognition.onerror = () => {
            console.log("error");
        };
        this.#speechRecognition.onend = () => {
            console.log("end");
            this.#isRecognizing = false;
        };
    
        this.#speechRecognition.onresult = (event) => {

            let final = "";
            let interim = "";

            for (var i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    final += event.results[i][0].transcript
                    if (callbackFinalPhraseTranscript) callbackFinalPhraseTranscript(final);
                    console.log('final: ' + final)
                    setTimerToStopSpeechRecognition(secondsToStopRecognizingOnNoSpeech);
                } else {
                    interim += event.results[i][0].transcript
                    console.log('interim: ' + interim)

                    if (callbackInterimPhraseTranscript) callbackInterimPhraseTranscript(interim);
                    setTimerToStopSpeechRecognition(secondsToStopRecognizingOnNoSpeech);
                }
            }

            //!!!
            // let final_transcript = '';
            // let interim_transcript = '';
            // let isFinal = false;
            // // Loop through the results from the speech recognition object.
            // for (let i = event.resultIndex; i < event.results.length; ++i) {
            //     // If the result item is Final, add it to Final Transcript, Else add it to Interim transcript
            //     if (event.results[i].isFinal) {
            //         final_transcript += event.results[i][0].transcript;
            //         full_transcript += final_transcript + '. ';
            //         isFinal = true;
            //         console.log(final_transcript);

            //         if (callbackFinalPhraseTranscript) callbackFinalPhraseTranscript(final_transcript);

            //         setTimerToStopSpeechRecognition(secondsToStopRecognizingOnNoSpeech);
            //     } else {
            //         interim_transcript += event.results[i][0].transcript;
            //         console.log(interim_transcript);
            //         if (callbackInterimPhraseTranscript) callbackInterimPhraseTranscript(interim_transcript);
            //         setTimerToStopSpeechRecognition(secondsToStopRecognizingOnNoSpeech);
            //     }
            // }

            // if (isFinal) {
            // }
        };

        function setTimerToStopSpeechRecognition(newSeconds) {
            if (timerToStopSpeechRecognition) clearInterval(timerToStopSpeechRecognition);

            timerToStopSpeechRecognition = setTimeout(
                () => {
                    if (callbackFullTranscript) callbackFullTranscript(full_transcript); 
                    that.stopRecognizing();
                },
                newSeconds * 1000
            );
        }
        
        this.#speechRecognition.start();      
    }

    startRecognizingTest(option = {
        language: undefined,
        secondsToStopRecognizingOnNoSpeech: undefined,
        callbackStart: undefined,
        callbackInterimTranscript: undefined, 
        callbackFinalTranscript: undefined,
        callbackFullTranscript: undefined,
        callbackEnd: undefined,
        callbackError: undefined
    }) {
        const callbackInterimTranscript = option.callbackInterimTranscript;
        const callbackFinalTranscript = option.callbackFinalTranscript;

        var recognizing;
        var recognition = new webkitSpeechRecognition();
        recognition.lang = 'en-US';
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.start();
        
        recognition.onresult = function (event) {
            let final = "";
            let interim = "";

            for (var i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    final += event.results[i][0].transcript
                    if (callbackFinalTranscript) callbackFinalTranscript(final);
        
                } else {
                    interim += event.results[i][0].transcript
                    if (callbackInterimTranscript) callbackInterimTranscript(interim);
                }
            }
        }
    }
    
    stopRecognizing = () => {
        if (this.#isRecognizing === false) return;

        this.#speechRecognition.stop();
        this.#isRecognizing = false;
    }

    setLanguge(newLanguage) {
        this.#speechRecognition.lang = newLanguage;
    }

    isRecognizing() {
        return this.#isRecognizing;
    }

    isBrowserSupportRecognition() {
        return 'webkitSpeechRecognition' in window;
    }
}