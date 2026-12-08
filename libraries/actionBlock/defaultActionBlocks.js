class DefaultActionBlocks {
    getDefaultActionBlocks() {
        const actionBlock_set_synonym_tags  = {
            id: 'default-set-synonym-tags',
            title: 'Set synonym tags',
            tags: 'Set synonym tags, default',
            action: 'showHTML',
            content: window.defaultActionBlockScripts.setSynonymTags.getContent(),
            imageURL: 'https://cdn-icons-png.flaticon.com/512/18676/18676617.png'
        };
        
        const actionBlock_set_children_tags  = {
            id: 'default-set-children-tags',
            title: 'Set children tags',
            tags: 'Set children tags, default',
            action: 'showHTML',
            content: window.defaultActionBlockScripts.setChildrenTags.getContent(),
            imageURL: 'https://cdn-icons-png.flaticon.com/512/686/686887.png'
        };

        const actionBlock_create = {
            id: 'default-create-action-block',
            title: 'Create Action-Block',
            tags: 'Create Action-Block, default',
            action: 'showHTML',
            content: '<script>yesSir.actionBlockController.showSettingsToCreateActionBlock()</script>',
            imageURL: 'https://i.ibb.co/K6kqJQc/plus.png'
        };

        const actionBlock_create_note = {
          id: 'default-create-note-by-voice',
          title: "Create a note by voice",
          tags: "Create a note by voice, create note, voice recognition, default",
          action: "showHTML",
          content: window.defaultActionBlockScripts.createNote.getContent(),
          imageURL: "https://i.ibb.co/K6kqJQc/plus.png",
        };
        
        const actionBlock_open_file_manager = {
            id: 'default-open-file-manager',
            title: 'Open File Manager',
            tags: 'Open File manager, save, upload, download, file, default',
            action: 'showHTML',
            content: window.defaultActionBlockScripts.openFileManager.getContent(),
            imageURL: 'https://icon-library.com/images/file-download-icon/file-download-icon-19.jpg'
        };

        const actionBlock_save_to_file = {
            id: 'default-save-action-blocks-to-file',
            title: 'Save Action-Blocks to file',
            tags: 'Save Action-Blocks to file, download',
            action: 'showHTML',
            content: '<script>yesSir.actionBlockWrapper.downloadFileWithActionBlocks();</script>',
            imageURL: 'https://www.clipartmax.com/png/full/468-4684948_floppy-disk-comments-floppy-disk-comments.png'
        };
    
        const actionBlock_delete_all_actionBlocks = {
          id: 'default-delete-all-action-blocks',
          title: "Delete all Action-Blocks",
          tags: "Delete all Action-Blocks, Remove, clear",
          action: "showHTML",
          content: getContentActionBlockDeleteAllActionBlocks(),
          imageURL:
            "https://pngimg.com/uploads/trash_can/trash_can_PNG18457.png",
        };
    
        const actionBlock_open_data_storage_manager = {
          id: 'default-open-data-storage-manager',
          title: "Open Data Storage Manager",
          tags: "Open Data Storage Manager, localstorage, database, default",
          action: "showHTML",
          content:
            "<script>yesSir.dataStorageService.showDataStorageSettings()</script>",
          imageURL:
            "https://www.sostechgroup.com/wp-content/uploads/2016/08/ThinkstockPhotos-176551504.jpg",
        };
    
        const actionBlock_email_of_developer = {
          id: 'default-email-of-developer',
          title: "Write email to developer - eugeniouglovsupport@gmail.com",
          tags: "Write email to developer, contact, message, gmail, mail, default",
          action: "openURL",
          content: "mailto:eugeniouglovsupport@gmail.com",
          imageURL: "https://i.ibb.co/dMHPk78/DEVELOPER-gmail.png",
        };
    
        const actionBlock_logs = {
          id: 'default-show-logs',
          title: "Show logs",
          tags: "Show logs, default",
          action: "showHTML",
          content:
            "<script>yesSir.logsService.showContainerWithLogs()</script>",
          imageURL:
            "https://pbs.twimg.com/profile_banners/240696823/1528203940/1500x500",
        };

        const actionBlock_login = {
            id: 'default-login',
            title: 'Login',
            tags: 'login, register, database, default',
            action: 'showHTML',
            content: getContentActionBlockLogin(),
            imageURL: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRcjwBjErg0BEdVO88E6_a4KxB-3nsdwn41NQ&usqp=CAU'
        };

        const actionBlock_get_from_database = {
            id: 'default-get-from-database',
            title: 'Get from database in Live',
            tags: 'get from database in Live, default',
            action: 'showHTML',
            content: getContentActionBlockGetFromDatabase(),
            imageURL: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS647trQFxA8PHI7gxQuuC5kM_IGkD6u65N7CHyhTFToOP-RBhlXE0F_ZBw3GIkXk3mOpA&usqp=CAU'
        };

        const actionBlock_save_to_database = {
            id: 'default-save-action-blocks-to-database',
            title: 'Save Action-Blocks to database',
            tags: 'Save Action-Blocks to database, default',
            action: 'showHTML',
            content: getContentActionBlockSaveToDatabase(),
            imageURL: 'https://static.vecteezy.com/system/resources/previews/015/433/950/original/database-save-illustration-on-a-background-premium-quality-symbols-icons-for-concept-and-graphic-design-vector.jpg'
        };

        const default_actionBlocks = [
            // actionBlock_create,
            // actionBlock_create_note,
            actionBlock_set_synonym_tags,
            actionBlock_set_children_tags,
            actionBlock_email_of_developer,
            actionBlock_open_file_manager,
            actionBlock_save_to_file,
            actionBlock_delete_all_actionBlocks,
            // actionBlock_login,
            actionBlock_get_from_database,
            actionBlock_save_to_database,
            // actionBlock_open_data_storage_manager,
            // actionBlock_logs,
        ];

        function getContentActionBlockDeleteAllActionBlocks() {
            return `<script>
            yesSir.actionBlockWrapper.deleteAllActionBlocks();
            </script>`;
        }

        function getContentActionBlockSpeechAssistant() {
            return `<script>
                
            </script>`;
        }

        function getContentActionBlockLogin() {
            return `<script>
                yesSir.hashHandlers.setHashLogin();
            </script>`;
        }

        function getContentActionBlockGetFromDatabase() {
            return `<script>
                yesSir.hashHandlers.setHashGetFromDatabase();
            </script>`;
        }
        
        function getContentActionBlockSaveToDatabase() {
            return `<script>
                yesSir.hashHandlers.setHashSaveToDatabase();
            </script>`;
        }
        
        return default_actionBlocks;
    }
}