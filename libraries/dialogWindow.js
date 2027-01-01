class DialogWindow {
    confirmAlert(text, onOk, onCancel) {
        const isConfirmed = confirm(text);
        
        if (isConfirmed == true) {
            onOk();
        } else {
            onCancel();
        }
    }
}