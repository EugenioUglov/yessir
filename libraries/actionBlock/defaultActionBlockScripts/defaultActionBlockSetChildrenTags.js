(function () {
    'use strict';

    var ns = window.defaultActionBlockScripts = window.defaultActionBlockScripts || {};

    var styles = `
        <style>
            .children-outer-wrapper {
                display: flex;
                justify-content: center;
                width: 100%;
            }
            .children-tags-wrapper {
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                width: 100%;
                max-width: 550px;
                color: #1a202c;
            }
            .parent-group {
                background: #ffffff;
                border: 1px solid #e2e8f0;
                border-radius: 12px;
                padding: 16px;
                margin-bottom: 20px;
                box-shadow: 0 2px 4px rgba(0,0,0,0.04);
                animation: fadeIn 0.2s ease-out;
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

            /* Parent tag section */
            .parent-section {
                display: flex;
                align-items: center;
                gap: 10px;
                margin-bottom: 15px;
                padding-bottom: 12px;
                border-bottom: 1px dashed #e2e8f0;
            }
            .parent-input {
                flex-grow: 1;
                font-weight: 700;
                font-size: 15px;
                border: 2px solid #edf2f7;
                padding: 8px 12px;
                border-radius: 8px;
                outline: none;
                transition: border-color 0.2s;
            }
            .parent-input:focus { border-color: #6366f1; }
            .parent-label { font-size: 11px; color: #718096; text-transform: uppercase; letter-spacing: 0.5px; }

            /* Children tags section */
            .children-container {
                display: flex;
                flex-wrap: wrap;
                gap: 6px;
                padding: 8px;
                background: #f8fafc;
                border-radius: 8px;
                min-height: 40px;
                align-items: center;
            }
            .child-tag {
                background: #6366f1;
                color: white;
                padding: 3px 10px;
                border-radius: 20px;
                font-size: 13px;
                display: flex;
                align-items: center;
            }
            .child-tag button {
                background: none;
                border: none;
                color: rgba(255,255,255,0.7);
                margin-left: 6px;
                cursor: pointer;
                font-size: 16px;
                padding: 0;
            }
            .child-tag button:hover { color: white; }

            .child-input {
                border: none;
                background: transparent;
                outline: none;
                font-size: 13px;
                flex-grow: 1;
                min-width: 150px;
            }

            .btn-add-main {
                background: #1a202c;
                color: white;
                border: none;
                padding: 10px 20px;
                border-radius: 8px;
                cursor: pointer;
                font-weight: 600;
                width: 100%;
                transition: background 0.2s;
            }
            .btn-add-main:hover { background: #2d3748; }

            @keyframes fadeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
        </style>
    `;

    var markup = `
        <div class="children-outer-wrapper">
            <div class="children-tags-wrapper">
                <div id="children-groups-list"></div>
                <button class="btn-add-main" data-action="add-group">+ Create new tag structure</button>
            </div>
        </div>
    `;

    ns.setChildrenTags = {
        getContent: function () {
            return styles + markup +
                '<script>window.defaultActionBlockScripts.setChildrenTags.onRender()</script>';
        },

        onRender: function () {
            var childGroups = JSON.parse(localStorage.getItem('childrenTags')) || [];

            function save() {
                localStorage.setItem('childrenTags', JSON.stringify(childGroups));
            }

            function renderChildrenGroups() {
                var list = document.getElementById('children-groups-list');
                list.innerHTML = '';

                childGroups.forEach(function (group, gIndex) {
                    var card = document.createElement('div');
                    card.className = 'parent-group';
                    card.innerHTML =
                        '<div class="group-header">' +
                        '<span>Parent tags (comma separated)</span>' +
                        '<button class="btn-remove-group" data-action="remove-group" data-index="' + gIndex + '">Delete group</button>' +
                        '</div>' +
                        '<div class="parent-section">' +
                        '<input type="text" class="parent-input" data-group="' + gIndex + '" ' +
                        'placeholder="e.g. lion, dog, tiger" value="' + escapeHtml(group.parent) + '">' +
                        '</div>' +
                        '<span class="parent-label">Children tags (comma separated)</span>' +
                        '<div class="children-container">' +
                        '<div id="child-list-' + gIndex + '" style="display: contents;"></div>' +
                        '<input type="text" class="child-input" data-group="' + gIndex + '" ' +
                        'placeholder="animals, four-legged...">' +
                        '</div>';
                    list.appendChild(card);

                    var childList = card.querySelector('#child-list-' + gIndex);
                    group.children.forEach(function (cTag, cIndex) {
                        var tagEl = document.createElement('div');
                        tagEl.className = 'child-tag';
                        tagEl.innerHTML = escapeHtml(cTag) +
                            '<button class="btn-remove-child-tag" data-action="remove-child-tag" data-group="' + gIndex + '" data-index="' + cIndex + '">&times;</button>';
                        childList.appendChild(tagEl);
                    });
                });
            }

            // Event delegation over the (dynamically re-rendered) groups list.
            $('#children-groups-list')
                .off('click.childrenTags input.childrenTags keydown.childrenTags')
                .on('click.childrenTags', '[data-action="add-group"]', function () {
                    childGroups.push({ parent: '', children: [] });
                    renderChildrenGroups();
                    save();
                })
                .on('click.childrenTags', '[data-action="remove-group"]', function () {
                    var index = $(this).data('index');
                    childGroups.splice(index, 1);
                    renderChildrenGroups();
                    save();
                })
                .on('input.childrenTags', '.parent-input', function () {
                    var index = $(this).data('group');
                    childGroups[index].parent = this.value;
                    save();
                })
                .on('keydown.childrenTags', '.child-input', function (e) {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        var val = this.value.trim();
                        if (val) {
                            var gIndex = $(this).data('group');
                            var newChildren = val.split(',')
                                .map(function (t) { return t.trim(); })
                                .filter(function (t) { return t !== '' && !childGroups[gIndex].children.includes(t); });

                            childGroups[gIndex].children.push.apply(childGroups[gIndex].children, newChildren);
                            this.value = '';
                            renderChildrenGroups();
                            save();
                        }
                    }
                })
                .on('click.childrenTags', '[data-action="remove-child-tag"]', function () {
                    var gIndex = $(this).data('group');
                    var cIndex = $(this).data('index');
                    childGroups[gIndex].children.splice(cIndex, 1);
                    renderChildrenGroups();
                    save();
                });

            function escapeHtml(text) {
                if (!text) return '';
                var div = document.createElement('div');
                div.textContent = String(text);
                return div.innerHTML;
            }

            renderChildrenGroups();
        }
    };
})();
