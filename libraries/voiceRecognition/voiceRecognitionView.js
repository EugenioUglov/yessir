// Voice recognition image: https://walkthechat.com/wp-content/uploads/2015/02/voice-recognition.jpg
// Speech assistant image: https://images.assetsdelivery.com/compings_v2/rashadashurov/rashadashurov1911/rashadashurov191100457.jpg

class VoiceRecognitionView {
    constructor() {
        
    }

    recognition = {};

    showSettings() {
        $('#elementsForVoiceRecognitionSettings').show();
    }

    bindClickBtnVoiceRecognition(handler) {
        $('#btnVoiceRecognition').on('click', (event) => {
            handler(event);
        });
    }

    bindClickDropdownSelectLanguage(handler) {
        document.getElementById('dropdownSelectLanguage').addEventListener('click', function(e) {
            handler(event);
        });
    }

    showProgressRecognition() {
        $('#imgVoiceRecognition').attr('src', './icons/mic-animate.gif');
    }

    showStopRecognition() {
        $('#imgVoiceRecognition').attr('src', './icons/mic.gif');
    }
}
