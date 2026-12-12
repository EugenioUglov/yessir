(function () {
    'use strict';

    var ns = window.defaultActionBlockScripts = window.defaultActionBlockScripts || {};

    var styles = `
        <style>
            #elements_for_file_manager p {
                font-size: 25px;
                font-weight: bold;
            }
            #dlg_upload_ab {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                z-index: 2000;
                background: #ffffff;
                border: 1px solid #999999;
                border-radius: 10px;
                padding: 24px;
                width: 1100px;
                max-width: 98%;
                max-height: 90vh;
                overflow-y: auto;
                box-shadow: 0 4px 20px rgba(0,0,0,0.35);
            }
            #dlg_upload_ab h2 {
                margin-top: 0;
                margin-bottom: 15px;
                font-size: 18px;
            }
            #dlg_upload_ab .dlg-group {
                margin-bottom: 14px;
            }
            #dlg_upload_ab .dlg-radio {
                display: block;
                margin: 6px 0;
                cursor: pointer;
            }
            #dlg_upload_ab .dlg-radio input[type="radio"] {
                margin-right: 8px;
            }
            #dlg_upload_ab .conflict-item {
                border: 1px solid #cccccc;
                border-radius: 8px;
                padding: 12px;
                margin: 10px 0;
                background: #fafafa;
            }
            #dlg_upload_ab .conflict-title {
                font-weight: bold;
                margin-bottom: 8px;
                font-size: 14px;
            }
            #dlg_upload_ab .conflict-cols {
                display: flex;
                gap: 16px;
            }
            #dlg_upload_ab .conflict-col {
                flex: 1;
                min-width: 0;
            }
            #dlg_upload_ab .conflict-col b {
                display: block;
                margin-bottom: 6px;
                font-size: 12px;
                color: #555555;
            }
            #dlg_upload_ab .conflict-content {
                white-space: pre-wrap;
                font-family: monospace;
                font-size: 12px;
                padding: 10px;
                background: #f8f9fa;
                border-radius: 6px;
                border: 1px solid #dddddd;
                max-height: 280px;
                overflow: auto;
            }
            #dlg_upload_ab .btn-apply {
                margin-top: 16px;
                padding: 10px 24px;
                font-size: 14px;
            }
            #dlg_upload_ab .dlg-close {
                position: absolute;
                top: 12px;
                right: 16px;
                font-size: 24px;
                line-height: 1;
                color: #666666;
                cursor: pointer;
            }
            #dlg_upload_ab .dlg-close:hover {
                color: #000000;
            }
            #dlg_backup_ab {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                z-index: 2100;
                background: #ffffff;
                border: 1px solid #999999;
                border-radius: 10px;
                padding: 24px;
                width: 560px;
                max-width: 92%;
                box-shadow: 0 4px 20px rgba(0,0,0,0.35);
            }
            #dlg_backup_ab h2 {
                margin-top: 0;
                margin-bottom: 16px;
                font-size: 18px;
            }
            #dlg_backup_ab .dlg-radio {
                display: block;
                margin: 10px 0;
                cursor: pointer;
            }
            #dlg_backup_ab .dlg-radio input[type="radio"] {
                margin-right: 8px;
            }
            #dlg_backup_ab .btn-row {
                margin-top: 20px;
                text-align: right;
            }
        </style>
    `;

    var markup = `
        <div id="elements_for_file_manager" class="elements_for_executed_actionBlock" style="padding-top: 50px;">
            <br><br>

            <div class="outline">
                <p>Save Action-Blocks to the file</p>
                <button class="btn_download_actionBlocks btn" title="Save Action-Blocks in the file">Download Action-Blocks file</button>
                <br><br>
            </div>
            <br>
            <div class="outline">
                <p>Upload file with Action-Blocks</p>
                <div class="upload_commands_container">
                    <button type="file" class="btn" title="Upload file with Action-Blocks"><input class="btn_upload_actionBlocks" type="file" name="file" title=" ">
                    </button>
                </div>
            </div>
            <br>
            </div>

            <!-- Dialog shown after uploading a file (hidden by default) -->
            <div id="dlg_upload_ab" style="display: none;">
                <span id="dlg_upload_close_icon" class="dlg-close">&times;</span>
                <h2 id="dlg_upload_title">Upload Action-Blocks from file</h2>
                <div id="dlg_upload_options"></div>
                <div id="dlg_upload_conflicts" style="display: none; margin-top: 10px; max-height: 420px; overflow-y: auto; border: 1px solid #ddd; padding: 10px; background: #fff;"></div>
                <div style="margin-top: 16px; text-align: right;">
                    <button id="dlg_upload_apply" class="btn btn-apply">Apply</button>
                </div>
            </div>

            <!-- Backup recommendation dialog (shown before applying upload) -->
            <div id="dlg_backup_ab" style="display: none;">
                <h2>Backup recommended</h2>
                <p style="margin-bottom: 16px;">It is recommended to download current Action-Blocks for backup before uploading.</p>
                <label class="dlg-radio">
                    <input type="radio" name="dlg_backup_mode" value="download" checked> Download and continue
                </label>
                <label class="dlg-radio">
                    <input type="radio" name="dlg_backup_mode" value="skip"> Continue without downloading
                </label>
                <div class="btn-row">
                    <button id="dlg_backup_apply" class="btn btn-apply">Apply</button>
                    <button id="dlg_backup_cancel" class="btn">Cancel</button>
                </div>
            </div>
        `;

    ns.openFileManager = {
        /**
         * Returns the full HTML content of the action block, including a bootstrap
         * <script> that runs onRender() once the content is inserted into the page.
         */
        getContent: function () {
            return styles + markup +
                '<script>window.defaultActionBlockScripts.openFileManager.onRender()</script>';
        },

        onRender: function () {
            var $input = $('.btn_upload_actionBlocks');
            var $dlg = $('#dlg_upload_ab');
            var $dlgOptions = $('#dlg_upload_options');
            var $dlgConflicts = $('#dlg_upload_conflicts');
            var $dlgApply = $('#dlg_upload_apply');
            var $dlgCloseIcon = $('#dlg_upload_close_icon');
            var $dlgBackup = $('#dlg_backup_ab');
            var $dlgBackupApply = $('#dlg_backup_apply');
            var $dlgBackupCancel = $('#dlg_backup_cancel');
            var fileBlocks = []; // array of action blocks from the uploaded file

            function resetInput() {
                // Give possibility to load the same file again.
                $input[0].value = '';
            }

            function hideDialog() {
                $dlg.hide();
                resetInput();
                window.location.hash = 'main';
            }

            $input.off('change').on('change', (event) => {
                yesSir.fileManager.uploadFile(event, onFileLoaded);

                function onFileLoaded(content_of_file) {
                    if (content_of_file === undefined || content_of_file === null || content_of_file === '') {
                        alert('Error! Data from the file has not been loaded.');
                        resetInput();
                        return;
                    }

                    var parsed;
                    try {
                        parsed = yesSir.mapDataStructure.getParsed(content_of_file);
                    } catch (error) {
                        alert('Content of file is not correct. File must contain an Action-Blocks data.');
                        resetInput();
                        return;
                    }

                    // Normalize to an array of action blocks.
                    if (parsed instanceof Map) {
                        fileBlocks = Array.from(parsed.values());
                    } else if (Array.isArray(parsed)) {
                        fileBlocks = parsed;
                    } else {
                        // Single object.
                        fileBlocks = [parsed];
                    }

                    if (!fileBlocks || fileBlocks.length === 0) {
                        alert('File does not contain any Action-Blocks.');
                        resetInput();
                        return;
                    }

                    buildDialog(fileBlocks);
                }
            });

            $('.btn_download_actionBlocks')[0].addEventListener('click', () => {
                yesSir.actionBlockWrapper.downloadFileWithActionBlocks();
            });

            /**
             * Build the upload confirmation dialog.
             * 1. New blocks (no title conflict) are added automatically.
             * 2. Blocks with same title but different content -> conflicts for user choice.
             * 3. Blocks with same title and same content -> ignored (already present).
             */
            function buildDialog(fileBlocks) {
                var currentMap = yesSir.actionBlockController.model.getActionBlocks();
                var currentBlocks = currentMap instanceof Map ?
                    Array.from(currentMap.values()) :
                    currentBlocksFromObject(currentMap);

                var currentByTitle = new Map();
                currentBlocks.forEach(function (b) {
                    if (b && b.title) currentByTitle.set(b.title.toUpperCase(), b);
                });

                var newBlocks = [];
                var conflicts = []; // { current, file }

                fileBlocks.forEach(function (fb) {
                    if (!fb || !fb.title) return;
                    var cur = currentByTitle.get(fb.title.toUpperCase());
                    if (!cur) {
                        newBlocks.push(fb);
                    } else if (cur.content !== fb.content) {
                        conflicts.push({ current: cur, file: fb });
                    }
                    // else: identical title & content -> skip
                });

                // Title.
                $('#dlg_upload_title').text('Upload Action-Blocks from file (' + fileBlocks.length + ' Action-Blocks)');

                // Options (radio buttons).
                var optionNew = '<label class="dlg-radio"><input type="radio" name="dlg_upload_mode" value="new" checked> Load only new Action-Blocks</label>';
                var optionReplace = '<label class="dlg-radio"><input type="radio" name="dlg_upload_mode" value="replace"> Delete all previous and load new Action-Blocks</label>';
                $dlgOptions.html(optionNew + optionReplace);

                // Conflicts panel.
                if (conflicts.length > 0) {
                    $dlgConflicts.show();
                    var html = '<p style="font-weight: bold; margin-bottom: 8px;">Found Action-Blocks with the same titles but different content. Choose which version to keep for each:</p>';
                    conflicts.forEach(function (c, idx) {
                        html += '<div class="conflict-item" data-idx="' + idx + '">'
                            + '<div class="conflict-title">Action-Block: ' + escapeHtml(c.current.title) + '</div>'
                            + '<div class="conflict-cols">'
                            + '<div class="conflict-col">'
                            + '<b>Current in app:</b>'
                            + '<div class="conflict-content">' + escapeHtml(String(c.current.content || '')) + '</div>'
                            + '</div>'
                            + '<div class="conflict-col">'
                            + '<b>From uploaded file:</b>'
                            + '<div class="conflict-content">' + escapeHtml(String(c.file.content || '')) + '</div>'
                            + '</div>'
                            + '</div>'
                            + '<label class="dlg-radio"><input type="radio" name="conflict_' + idx + '" value="current"> Keep current</label>'
                            + '<label class="dlg-radio"><input type="radio" name="conflict_' + idx + '" value="file" checked> Keep uploaded</label>'
                            + '</div>';
                    });
                    html += '<div style="margin-top: 10px;">'
                        + '<button id="btn_conflicts_keep_current" class="btn">Keep all current</button> '
                        + '<button id="btn_conflicts_replace_all" class="btn">Replace all with uploaded</button>'
                        + '</div>';
                    $dlgConflicts.html(html);
                } else {
                    $dlgConflicts.hide();
                    $dlgConflicts.empty();
                }

                // Mass conflict buttons.
                $('#btn_conflicts_keep_current').off('click').on('click', () => {
                    $('input[name^="conflict_"]').each(function () {
                        this.checked = this.value === 'current';
                    });
                });
                $('#btn_conflicts_replace_all').off('click').on('click', () => {
                    $('input[name^="conflict_"]').each(function () {
                        this.checked = this.value === 'file';
                    });
                });

                // Show conflicts only when "Load only new Action-Blocks" is selected.
                $('input[name="dlg_upload_mode"]').on('change', () => {
                    var mode = $('input[name="dlg_upload_mode"]:checked').val();
                    if (mode === 'new' && conflicts.length > 0) {
                        $dlgConflicts.show();
                    } else {
                        $dlgConflicts.hide();
                    }
                });

                // Apply / Close.
                $dlgApply.off('click').on('click', () => {
                    // Hide upload dialog and show backup recommendation dialog.
                    $dlg.hide();
                    $dlgBackup.show();
                });

                // Backup dialog: Cancel -> return to upload dialog.
                $dlgBackupCancel.off('click').on('click', () => {
                    $dlgBackup.hide();
                    $dlg.show();
                });

                // Backup dialog: Apply -> download (if selected) then apply upload.
                $dlgBackupApply.off('click').on('click', () => {
                    var backupMode = $('input[name="dlg_backup_mode"]:checked').val();
                    $dlgBackup.hide();
                    $('.black_background').hide();

                    yesSir.modalLoadingController.show();

                    if (backupMode === 'download') {
                        // Download current Action-Blocks for backup first.
                        yesSir.actionBlockWrapper.downloadFileWithActionBlocks();
                    }

                    // Small delay so the download dialog / file save can start before reload.
                    setTimeout(() => {
                        applyUpload();
                    }, 300);
                });

                function applyUpload() {
                    var mode = $('input[name="dlg_upload_mode"]:checked').val();

                    var finalBlocksMap = new Map();

                    if (mode === 'replace') {
                        // Remove all current Action-Blocks and load new ones from file.
                        fileBlocks.forEach(function (fb) {
                            if (!fb || !fb.title) return;
                            finalBlocksMap.set(fb.title.toUpperCase(), normalizeBlock(fb));
                        });
                    } else {
                        // "Load only new Action-Blocks": keep current + add new + resolved conflicts.
                        currentBlocks.forEach(function (b) {
                            if (b && b.title) finalBlocksMap.set(b.title.toUpperCase(), b);
                        });
                        // Add new blocks.
                        newBlocks.forEach(function (fb) {
                            finalBlocksMap.set(fb.title.toUpperCase(), normalizeBlock(fb));
                        });
                        // Resolve conflicts.
                        conflicts.forEach(function (c, idx) {
                            var selected = $('input[name="conflict_' + idx + '"]:checked').val();
                            var chosen = selected === 'file' ? c.file : c.current;
                            finalBlocksMap.set(c.current.title.toUpperCase(), normalizeBlock(chosen));
                        });
                    }

                    // Convert Map to array and set.
                    var finalArray = Array.from(finalBlocksMap.values());
                    yesSir.actionBlockController.setActionBlocks(finalArray);
                    yesSir.scrollController.setPositionTop();
                    yesSir.actionBlockController.showActionBlocks();
                    yesSir.modalLoadingController.hide();

                    // Reload page so Action-Blocks are fully refreshed.
                    window.location.reload();
                }

                $dlgCloseIcon.off('click').on('click', () => {
                    hideDialog();
                });

                // Show dialog over black background overlay.
                $('.black_background').show();
                $dlg.show();
            }

            function currentBlocksFromObject(obj) {
                var arr = [];
                if (!obj) return arr;
                for (var k in obj) {
                    if (obj[k]) arr.push(obj[k]);
                }
                return arr;
            }

            function normalizeBlock(b) {
                var nb = Object.assign({}, b);
                if (nb.id === undefined) {
                    nb.id = crypto.randomUUID();
                }
                return nb;
            }

            function escapeHtml(text) {
                if (!text) return '';
                var div = document.createElement('div');
                div.textContent = String(text);
                return div.innerHTML;
            }
        }
    };
})();
