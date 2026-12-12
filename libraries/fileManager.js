class FileManager {
    downloadFile = function(content, fileName, extension = '.txt') {
        // Encode spec symbols
        const encoded_content = encodeURIComponent(content);
    
        const element = document.createElement('a');
      
        element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encoded_content);
        element.setAttribute('download', fileName + extension);
      
        element.style.display = 'none';
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    }

    async uploadFile(event, onFileLoadedCallback) {
        const { StringManipulator } = await import(
            "https://cdn.jsdelivr.net/npm/@eugeniouglov/string-manipulator/+esm"
        );

        const stringManipulator = new StringManipulator();

        const reader = new FileReader();
        reader.onload = handleFileLoad;
        reader.readAsText(event.target.files[0]);
    
        // On file loaded
        function handleFileLoad(event) {
            const textFromFile = event.target.result;
            let fromSymbol = '%';
            let toSymbol = '<percentage>';
            const textFromFileWithEncodedPercentage = stringManipulator.replaceSymbols(textFromFile, fromSymbol, toSymbol);
            let decodedTextFromFile = decodeURIComponent(textFromFileWithEncodedPercentage);
            
            fromSymbol = '<percentage>';
            toSymbol = '%';
            decodedTextFromFile = stringManipulator.replaceSymbols(decodedTextFromFile, fromSymbol, toSymbol);
    
            onFileLoadedCallback(decodedTextFromFile);
        }
    }
}