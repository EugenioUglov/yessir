(function () {
    'use strict';

    var ns = window.defaultActionBlockScripts = window.defaultActionBlockScripts || {};

    var styles = `
        <style>
            .synonyms-outer-wrapper {
                display: flex;
                justify-content: center;
                width: 100%;
            }
            .synonyms-wrapper {
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                width: 100%;
                max-width: 550px;
                color: #243b53;
            }
            .group-container {
                background: #f8fafc;
                border: 1px solid #e2e8f0;
                border-radius: 12px;
                padding: 12px;
                margin-bottom: 15px;
                position: relative;
                animation: slideIn 0.2s ease-out;
            }
            .group-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 8px;
                font-size: 12px;
                font-weight: 600;
                color: #64748b;
                text-transform: uppercase;
                letter-spacing: 0.025em;
            }
            .btn-remove-group {
                background: #fee2e2;
                color: #ef4444;
                border: none;
                border-radius: 6px;
                padding: 2px 8px;
                cursor: pointer;
                font-size: 11px;
                transition: background 0.2s;
            }
            .btn-remove-group:hover { background: #fecaca; }

            .tag-container {
                border: 2px solid #cbd5e1;
                padding: 6px;
                border-radius: 8px;
                display: flex;
                flex-wrap: wrap;
                gap: 6px;
                background: #fff;
                min-height: 38px;
            }
            .tag-container:focus-within { border-color: #3b82f6; }

            .tag {
                background: #eff6ff;
                color: #1e40af;
                padding: 2px 8px;
                border-radius: 4px;
                font-size: 13px;
                display: flex;
                align-items: center;
                border: 1px solid #bfdbfe;
            }
            .tag button {
                background: none;
                border: none;
                color: #60a5fa;
                margin-left: 5px;
                cursor: pointer;
                font-size: 16px;
            }
            .tag-input {
                border: none;
                outline: none;
                flex-grow: 1;
                font-size: 13px;
                min-width: 100px;
            }
            .btn-add-group {
                background: #3b82f6;
                color: white;
                border: none;
                padding: 8px 16px;
                border-radius: 8px;
                cursor: pointer;
                font-weight: 600;
                width: 100%;
                margin-top: 10px;
                transition: opacity 0.2s;
            }
            .btn-add-group:hover { opacity: 0.9; }

            @keyframes slideIn {
                from { opacity: 0; transform: translateY(10px); }
                to { opacity: 1; transform: translateY(0); }
            }
        </style>
    `;

    var markup = `
        <div class="synonyms-outer-wrapper">
            <div class="synonyms-wrapper">
                <div id="groups-list"></div>
                <button class="btn-add-group" data-action="add-group">+ Add synonym group</button>
            </div>
        </div>
    `;

    ns.setSynonymTags = {
        getContent: function () {
            return styles + markup +
                '<script>window.defaultActionBlockScripts.setSynonymTags.onRender()</script>';
        },

        onRender: function () {
            var synonymGroups = JSON.parse(localStorage.getItem('synonymTags')) || [[]];

            function save() {
                localStorage.setItem('synonymTags', JSON.stringify(synonymGroups));
            }

            function renderGroups() {
                var container = document.getElementById('groups-list');
                container.innerHTML = '';

                synonymGroups.forEach(function (group, gIndex) {
                    var groupDiv = document.createElement('div');
                    groupDiv.className = 'group-container';

                    groupDiv.innerHTML =
                        '<div class="group-header">' +
                        '<span>Group #' + (gIndex + 1) + '</span>' +
                        '<button class="btn-remove-group" data-action="remove-group" data-index="' + gIndex + '">Delete group</button>' +
                        '</div>' +
                        '<div class="tag-container">' +
                        '<div id="tags-' + gIndex + '" style="display: contents;"></div>' +
                        '<input type="text" class="tag-input" data-group="' + gIndex + '" ' +
                        'placeholder="Enter synonyms separated by comma...">' +
                        '</div>';
                    container.appendChild(groupDiv);

                    var list = groupDiv.querySelector('#tags-' + gIndex);
                    group.forEach(function (tag, tIndex) {
                        var span = document.createElement('div');
                        span.className = 'tag';
                        span.innerHTML = tag +
                            '<button class="btn-remove-tag" data-action="remove-tag" data-group="' + gIndex + '" data-tag="' + tIndex + '">&times;</button>';
                        list.appendChild(span);
                    });
                });
            }

            // Event delegation over the (dynamically re-rendered) groups list.
            $('#groups-list')
                .off('click.synonyms keydown.synonyms blur.synonyms')
                .on('click.synonyms', '[data-action="add-group"]', function () {
                    synonymGroups.push([]);
                    renderGroups();
                    save();
                })
                .on('click.synonyms', '[data-action="remove-group"]', function () {
                    var index = $(this).data('index');
                    synonymGroups.splice(index, 1);
                    renderGroups();
                    save();
                })
                .on('click.synonyms', '[data-action="remove-tag"]', function () {
                    var gIndex = $(this).data('group');
                    var tIndex = $(this).data('tag');
                    synonymGroups[gIndex].splice(tIndex, 1);
                    renderGroups();
                    save();
                })
                .on('keydown.synonyms', '.tag-input', function (e) {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        processInput(e.target.value, $(this).data('group'));
                        e.target.value = '';
                    }
                })
                .on('blur.synonyms', '.tag-input', function () {
                    processInput(this.value, $(this).data('group'));
                });

            function processInput(value, gIndex) {
                if (!value.trim()) return;
                var newTags = value.split(',')
                    .map(function (t) { return t.trim(); })
                    .filter(function (t) { return t !== '' && !synonymGroups[gIndex].includes(t); });

                if (newTags.length > 0) {
                    synonymGroups[gIndex].push.apply(synonymGroups[gIndex], newTags);
                    renderGroups();
                    save();
                }
            }

            renderGroups();
        }
    };
})();
