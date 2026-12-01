(function () {
    "use strict";
    const NS = window.IGN_METADATA_INJECTOR;

    let pagerPlatform = null;
    let platformDrafts = {};

    function currentEnabledMap(enableList) {
        const map = {};
        enableList.querySelectorAll("input[data-site-enable]").forEach(input => { map[input.dataset.siteEnable] = input.checked; });
        return map;
    }

    function init() {
        const orderList = document.getElementById("order_list");
        const enableList = document.getElementById("enable_list");
        const sharedToggle = document.getElementById("placement_shared");
        const pager = document.getElementById("platform_pager");
        const pagerLabel = document.getElementById("pager_label");
        const pagerPrev = document.getElementById("pager_prev");
        const pagerNext = document.getElementById("pager_next");
        const positionSelects = document.getElementById("position_selects");
        const positionHeading = document.getElementById("position_heading");
        const keyLocationsWrap = document.getElementById("key_locations_wrap");
        const orderCombineHint = document.getElementById("order_combine_hint");
        const separateEntryLocationsHeading = document.getElementById("separate_entry_locations_heading");
        const sharedLocationNotes = document.getElementById("shared_location_notes");
        const combineAllToggle = document.getElementById("combine_all");
        const hltbSearchFallbackToggle = document.getElementById("hltb_search_fallback");
        const highlightSexualContentToggle = document.getElementById("highlight_sexual_content");
        const fontSelect = document.getElementById("font_family");
        fontSelect.innerHTML = NS.FONT_OPTIONS.map(opt => `<option value="${opt.value}"${opt.stack === "inherit" ? "" : ` style="font-family:${opt.stack}"`}>${NS.escapeHtml(opt.label)}</option>`).join("");
        const overrideList = document.getElementById("override_list");
        const overrideEmpty = document.getElementById("override_empty");
        const saveBtn = document.getElementById("save");
        const saveStatus = document.getElementById("save_status");

        function enabledPlatforms() {
            return NS.PLATFORMS.filter(p => currentEnabledMap(enableList)[p]);
        }

        function effectivePlatform() {
            const enabled = enabledPlatforms();
            if (enabled.length === 0) return NS.PLATFORMS[0];
            if (sharedToggle.checked || enabled.length === 1) return enabled[0];
            if (!pagerPlatform || !enabled.includes(pagerPlatform)) pagerPlatform = enabled[0];
            return pagerPlatform;
        }

        function isKeySeparate(key) { return NS.getSectionLocationFor(key, effectivePlatform()) !== "inline"; }
        function isKeyVisible(key) { return (NS.SECTION_CONFIG_KEYS[key] || []).some(ck => NS.getConfigFor(ck, effectivePlatform())); }

        function sizeControlHtml(key, platform) {
            const value = NS.getSectionSizeFor(key, platform);
            const limits = NS.SECTION_SIZE_LIMITS;
            return `<span class="size_control" title="Size of this section (${limits.min}-${limits.max}%)"><input type="range" class="size_range" min="${limits.sliderMin}" max="${limits.sliderMax}" step="${limits.step}" value="${value}"><input type="number" class="size_input" id="sel_${key}Size${platform}" data-key="${key}" min="${limits.min}" max="${limits.max}" step="1" value="${value}"><span class="size_unit">%</span></span>`;
        }

        function wireSizeControls(listEl) {
            listEl.querySelectorAll(".size_control").forEach(control => {
                const range = control.querySelector(".size_range");
                const input = control.querySelector(".size_input");
                const item = control.closest(".order_item");
                range.addEventListener("input", () => { input.value = range.value; });
                input.addEventListener("input", () => { const n = parseFloat(input.value); if (isFinite(n)) range.value = NS.clampSectionSize(n); });
                input.addEventListener("change", () => { input.value = NS.clampSectionSize(input.value); range.value = input.value; });
                control.addEventListener("mouseenter", () => { if (item) item.draggable = false; });
                control.addEventListener("mouseleave", () => { if (item) item.draggable = true; });
            });
        }

        function renderOrderList() {
            const platform = effectivePlatform();
            orderList.innerHTML = NS.getSectionOrderFor(platform).map(key => `
                <li class="order_item" draggable="true" data-key="${key}">
                    <label class="separate_checkbox_wrap">
                        <input type="checkbox" class="separate_checkbox" data-key="${key}" ${isKeySeparate(key) ? "checked" : ""}>
                    </label>
                    <span class="order_handle">⠿</span>
                    <span>${NS.escapeHtml(NS.SECTION_LABELS[key] || key)}</span>
                    ${sizeControlHtml(key, platform)}
                    <label class="switch">
                        <input type="checkbox" class="visible_checkbox" data-key="${key}" ${isKeyVisible(key) ? "checked" : ""}>
                        <span class="switch_slider"></span>
                    </label>
                </li>`).join("");
            wireDragReorder(orderList);
            wireSizeControls(orderList);
        }

        function wireDragReorder(listEl) {
            let draggedItem = null;
            listEl.querySelectorAll(".order_item").forEach(item => {
                item.addEventListener("dragstart", () => { draggedItem = item; item.style.opacity = "0.4"; });
                item.addEventListener("dragend", () => { item.style.opacity = "1"; });
                item.addEventListener("dragover", e => {
                    e.preventDefault();
                    if (!draggedItem || draggedItem === item) return;
                    const bounds = item.getBoundingClientRect();
                    const isAfter = e.clientY - bounds.top > bounds.height / 2;
                    item.parentNode.insertBefore(draggedItem, isAfter ? item.nextSibling : item);
                });
            });
        }

        function renderEnableToggles() {
            enableList.innerHTML = NS.PLATFORMS.map(p => `
                <label class="toggle_row">
                    <span>Enable on ${p}</span>
                    <span class="switch">
                        <input type="checkbox" data-site-enable="${p}" ${NS.getSiteEnabled(p) ? "checked" : ""}>
                        <span class="switch_slider"></span>
                    </span>
                </label>`).join("");
        }

        function renderPlatformSelect(container, idPrefix, options, getCurrent, dataKey) {
            const platform = effectivePlatform();
            const current = getCurrent(platform);
            const opts = options.map(opt => `<option value="${opt.value}" ${opt.value === current ? "selected" : ""}>${NS.escapeHtml(opt.label)}</option>`).join("");
            const dataAttrs = dataKey ? ` data-key="${dataKey}" data-platform="${platform}"` : "";
            container.innerHTML = `<div><select id="sel_${idPrefix}${platform}" class="select"${dataAttrs}>${opts}</select></div>`;
        }

        function renderOverrides(onRemove) {
            const overrides = NS.getUserOverrides();
            const keys = Object.keys(overrides);
            overrideEmpty.hidden = keys.length > 0;
            overrideList.innerHTML = keys.map(key => {
                const entry = overrides[key];
                const pills = [
                    entry.ignUrl ? `<span class="override_pill">IGN</span>` : "",
                    entry.hltbUrl ? `<span class="override_pill hltb">HLTB</span>` : ""
                ].join("");
                return `
                    <li class="override_item">
                        <span class="override_item_main">
                            <strong title="${NS.escapeHtml(entry.displayTitle || key)}">${NS.escapeHtml(entry.displayTitle || key)}</strong>
                            ${pills}
                        </span>
                        <button class="override_remove" data-key="${NS.escapeHtml(key)}" title="Remove override">✕</button>
                    </li>`;
            }).join("");
            overrideList.querySelectorAll(".override_remove").forEach(btn => btn.addEventListener("click", () => onRemove(btn.dataset.key)));
        }
        function refreshOverrides() {
            renderOverrides(key => { NS.removeUserOverride(key); refreshOverrides(); });
        }

        function computeSharedLocationGroups() {
            const byLoc = {};
            keyLocationsWrap.querySelectorAll("select[data-key]").forEach(sel => {
                (byLoc[sel.value] = byLoc[sel.value] || []).push(sel.dataset.key);
            });
            return Object.keys(byLoc).filter(loc => loc !== "inline" && byLoc[loc].length > 1).map(loc => ({ loc, keys: byLoc[loc] }));
        }

        function syncSharedLocationNotes() {
            if (combineAllToggle.checked) { orderCombineHint.innerHTML = ""; sharedLocationNotes.innerHTML = ""; return; }
            const order = Array.from(orderList.querySelectorAll(".order_item")).map(li => li.dataset.key);
            const groups = computeSharedLocationGroups();
            if (!groups.length) { orderCombineHint.innerHTML = ""; sharedLocationNotes.innerHTML = ""; return; }
            orderCombineHint.innerHTML = `<p class="sub" style="margin-top:6px;margin-bottom:0;">Drag items above to change their combined order.</p>`;
            const lines = groups.map(g => {
                const names = order.filter(k => g.keys.includes(k)).map(k => NS.escapeHtml(NS.SECTION_LABELS[k] || k)).join(" ; ");
                const posLabel = NS.escapeHtml((NS.LOCATION_OPTIONS.find(o => o.value === g.loc) || {}).label || g.loc);
                return `<strong>${posLabel}</strong> : ${names}`;
            });
            sharedLocationNotes.innerHTML = `<p class="sub" style="margin-top:10px;margin-bottom:0;"><strong>Overlapping Locations:</strong><br><br>${lines.join("<br>")}</p>`;
        }

        function renderKeyLocationBlocks() {
            const checkedKeys = Array.from(orderList.querySelectorAll(".separate_checkbox:checked")).map(cb => cb.dataset.key);
            keyLocationsWrap.innerHTML = checkedKeys.map(key => `
                <div class="key_location_block" data-key-location-block="${key}">
                    <h2>${NS.escapeHtml(NS.SECTION_LABELS[key] || key)}</h2>
                    <div class="locations_row" id="key_location_selects_${key}"></div>
                </div>`).join("");
            checkedKeys.forEach(key => {
                const container = document.getElementById("key_location_selects_" + key);
                renderPlatformSelect(container, key + "Location", NS.LOCATION_OPTIONS, p => NS.getSectionLocationFor(key, p), key);
                container.querySelectorAll("select").forEach(sel => sel.addEventListener("change", syncSharedLocationNotes));
            });
        }

        function syncCombineAllUi() {
            const on = combineAllToggle.checked;
            keyLocationsWrap.style.display = on ? "none" : "";
            separateEntryLocationsHeading.style.display = on ? "none" : "";
            sharedLocationNotes.style.display = on ? "none" : "";
            syncSharedLocationNotes();
        }

        function renderPlacementSelects() {
            positionHeading.textContent = "Overlay Position";
            renderPlatformSelect(positionSelects, "badgePosition", NS.BADGE_POSITION_OPTIONS, p => NS.getBadgePositionFor(p));
            renderKeyLocationBlocks();
            syncSharedLocationNotes();
            syncCombineAllUi();
        }

        function captureDraft(platform) {
            const mapChecked = sel => Array.from(orderList.querySelectorAll(sel)).reduce((m, el) => { m[el.dataset.key] = el.checked; return m; }, {});
            const mapValues = sel => Array.from(document.querySelectorAll(sel)).reduce((m, el) => { m[el.id] = el.value; return m; }, {});
            const posSel = document.getElementById("sel_badgePosition" + platform);
            platformDrafts[platform] = {
                order: Array.from(orderList.querySelectorAll(".order_item")).map(li => li.dataset.key),
                visible: mapChecked(".visible_checkbox"),
                separate: mapChecked(".separate_checkbox"),
                combineAll: combineAllToggle.checked,
                hltbSearchFallback: hltbSearchFallbackToggle.checked,
                highlightSexualContent: highlightSexualContentToggle.checked,
                locationSelects: mapValues("[data-key-location-block] select"),
                sizeInputs: mapValues(".size_input"),
                fontFamily: fontSelect.value,
                positionSelect: posSel ? posSel.value : null
            };
        }
        function applyDraft(platform) {
            const draft = platformDrafts[platform];
            if (!draft) return;
            draft.order.forEach(key => { const li = orderList.querySelector(`.order_item[data-key="${key}"]`); if (li) orderList.appendChild(li); });
            Object.keys(draft.visible).forEach(key => { const cb = orderList.querySelector(`.visible_checkbox[data-key="${key}"]`); if (cb) cb.checked = draft.visible[key]; });
            Object.keys(draft.separate).forEach(key => {
                const cb = orderList.querySelector(`.separate_checkbox[data-key="${key}"]`);
                if (cb && cb.checked !== draft.separate[key]) { cb.checked = draft.separate[key]; cb.dispatchEvent(new Event("change", { bubbles: true })); }
            });
            if (draft.combineAll !== combineAllToggle.checked) { combineAllToggle.checked = draft.combineAll; combineAllToggle.dispatchEvent(new Event("change", { bubbles: true })); }
            hltbSearchFallbackToggle.checked = draft.hltbSearchFallback;
            highlightSexualContentToggle.checked = draft.highlightSexualContent;
            Object.keys(draft.locationSelects).forEach(id => { const sel = document.getElementById(id); if (sel) sel.value = draft.locationSelects[id]; });
            Object.keys(draft.sizeInputs || {}).forEach(id => { const el = document.getElementById(id); if (el) { el.value = draft.sizeInputs[id]; el.dispatchEvent(new Event("input", { bubbles: true })); } });
            if (draft.fontFamily != null) fontSelect.value = draft.fontFamily;
            const posSel = document.getElementById("sel_badgePosition" + platform);
            if (posSel && draft.positionSelect != null) posSel.value = draft.positionSelect;
        }
        let lastRenderedPlatform = null;

        function syncPagerUi() {
            const shared = sharedToggle.checked;
            const enabled = enabledPlatforms();
            const showPager = !shared && enabled.length > 1;
            pager.hidden = !showPager;
            if (showPager) pagerLabel.textContent = effectivePlatform() + " Settings";
        }

        function renderForCurrentPlatform() {
            syncPagerUi();
            const platform = effectivePlatform();
            combineAllToggle.checked = NS.getCombineAllFor(platform);
            hltbSearchFallbackToggle.checked = NS.getConfigFor("showHltbSearchFallback", platform);
            highlightSexualContentToggle.checked = NS.getConfigFor("highlightSexualContent", platform);
            fontSelect.value = NS.getFontFor(platform);
            renderOrderList();
            renderPlacementSelects();
            applyDraft(platform);
            lastRenderedPlatform = platform;
        }

        renderEnableToggles();
        sharedToggle.checked = NS.getSettingsShared();
        renderForCurrentPlatform();
        refreshOverrides();

        function captureThenRender() {
            if (lastRenderedPlatform) captureDraft(lastRenderedPlatform);
            renderForCurrentPlatform();
        }
        sharedToggle.addEventListener("change", captureThenRender);
        enableList.querySelectorAll("input[data-site-enable]").forEach(input => input.addEventListener("change", captureThenRender));
        pagerPrev.addEventListener("click", () => {
            if (lastRenderedPlatform) captureDraft(lastRenderedPlatform);
            const enabled = enabledPlatforms();
            const idx = enabled.indexOf(effectivePlatform());
            pagerPlatform = enabled[(idx - 1 + enabled.length) % enabled.length];
            renderForCurrentPlatform();
        });
        pagerNext.addEventListener("click", () => {
            if (lastRenderedPlatform) captureDraft(lastRenderedPlatform);
            const enabled = enabledPlatforms();
            const idx = enabled.indexOf(effectivePlatform());
            pagerPlatform = enabled[(idx + 1) % enabled.length];
            renderForCurrentPlatform();
        });
        orderList.addEventListener("dragend", syncSharedLocationNotes);
        combineAllToggle.addEventListener("change", syncCombineAllUi);
        const DEFAULT_SEPARATE_LOCATION = "belowGameMedia";
        orderList.addEventListener("change", e => {
            if (!e.target.classList.contains("separate_checkbox")) return;
            const key = e.target.dataset.key;
            const existing = keyLocationsWrap.querySelector(`[data-key-location-block="${key}"]`);
            if (e.target.checked && !existing) {
                keyLocationsWrap.insertAdjacentHTML("beforeend", `
                    <div class="key_location_block" data-key-location-block="${key}">
                        <h2>${NS.escapeHtml(NS.SECTION_LABELS[key] || key)}</h2>
                        <div class="locations_row" id="key_location_selects_${key}"></div>
                    </div>`);
                const container = document.getElementById("key_location_selects_" + key);
                renderPlatformSelect(container, key + "Location", NS.LOCATION_OPTIONS, () => DEFAULT_SEPARATE_LOCATION, key);
                container.querySelectorAll("select").forEach(sel => sel.addEventListener("change", syncSharedLocationNotes));
            } else if (!e.target.checked && existing) {
                existing.remove();
            }
            syncSharedLocationNotes();
        });

        document.getElementById("override_add").addEventListener("click", () => {
            const titleInput = document.getElementById("override_title");
            const ignInput = document.getElementById("override_ign_url");
            const hltbInput = document.getElementById("override_hltb_url");
            const title = titleInput.value.trim(), ignUrl = ignInput.value.trim(), hltbUrl = hltbInput.value.trim();
            if (!title || (!ignUrl && !hltbUrl)) return;
            NS.setUserOverride(title, ignUrl, hltbUrl);
            titleInput.value = ""; ignInput.value = ""; hltbInput.value = "";
            refreshOverrides();
        });

        function writeSettingsForPlatform(p, s) {
            Object.keys(NS.SECTION_CONFIG_KEYS).forEach(sectionKey => {
                if (!(sectionKey in s.visibleMap)) return;
                (NS.SECTION_CONFIG_KEYS[sectionKey] || []).forEach(configKey => NS.setConfigFor(configKey, p, s.visibleMap[sectionKey]));
            });
            NS.setSectionOrderFor(p, s.order);
            NS.setCombineAllFor(p, s.combineAll);
            NS.setConfigFor("showHltbSearchFallback", p, s.hltbSearchFallback);
            NS.setConfigFor("highlightSexualContent", p, s.highlightSexualContent);
            if (s.fontFamily != null) NS.setFontFor(p, s.fontFamily);
            if (s.positionValue != null) NS.setBadgePositionFor(p, s.positionValue);
            s.order.forEach(key => {
                NS.setSectionLocationFor(key, p, s.locationMap.hasOwnProperty(key) ? s.locationMap[key] : "inline");
                if (s.sizeMap && s.sizeMap.hasOwnProperty(key)) NS.setSectionSizeFor(key, p, s.sizeMap[key]);
            });
        }

        saveBtn.addEventListener("click", () => {
            const shared = sharedToggle.checked;
            NS.setSettingsShared(shared);
            enableList.querySelectorAll("input[data-site-enable]").forEach(input => NS.setSiteEnabled(input.dataset.siteEnable, input.checked));
            const platform = effectivePlatform();

            const visibleMap = {};
            orderList.querySelectorAll(".visible_checkbox").forEach(cb => { visibleMap[cb.dataset.key] = cb.checked; });
            const order = Array.from(orderList.querySelectorAll(".order_item")).map(li => li.dataset.key);
            const posSel = document.getElementById("sel_badgePosition" + platform);
            const locationMap = {};
            order.forEach(key => { const sel = document.getElementById("sel_" + key + "Location" + platform); locationMap[key] = sel ? sel.value : "inline"; });
            const sizeMap = {};
            order.forEach(key => { const el = document.getElementById("sel_" + key + "Size" + platform); if (el) sizeMap[key] = el.value; });
            const liveSettings = {
                order, visibleMap, combineAll: combineAllToggle.checked, hltbSearchFallback: hltbSearchFallbackToggle.checked,
                highlightSexualContent: highlightSexualContentToggle.checked, fontFamily: fontSelect.value,
                locationMap, sizeMap, positionValue: posSel ? posSel.value : null
            };

            if (shared) {
                NS.PLATFORMS.forEach(p => writeSettingsForPlatform(p, liveSettings));
            } else {
                writeSettingsForPlatform(platform, liveSettings);
                Object.keys(platformDrafts).forEach(otherPlatform => {
                    if (otherPlatform === platform) return;
                    const draft = platformDrafts[otherPlatform];
                    if (!draft) return;
                    const locMap = {};
                    draft.order.forEach(key => {
                        const id = "sel_" + key + "Location" + otherPlatform;
                        locMap[key] = draft.locationSelects.hasOwnProperty(id) ? draft.locationSelects[id] : "inline";
                    });
                    const sizeMap = {};
                    draft.order.forEach(key => {
                        const id = "sel_" + key + "Size" + otherPlatform;
                        if (draft.sizeInputs && draft.sizeInputs.hasOwnProperty(id)) sizeMap[key] = draft.sizeInputs[id];
                    });
                    writeSettingsForPlatform(otherPlatform, {
                        order: draft.order, visibleMap: draft.visible, combineAll: draft.combineAll,
                        hltbSearchFallback: draft.hltbSearchFallback, highlightSexualContent: draft.highlightSexualContent, fontFamily: draft.fontFamily, locationMap: locMap, sizeMap, positionValue: draft.positionSelect
                    });
                });
            }

            platformDrafts = {};
            saveStatus.textContent = "Saved ✓";
            saveStatus.classList.add("visible");
            setTimeout(() => saveStatus.classList.remove("visible"), 2000);
        });
    }

    document.addEventListener("DOMContentLoaded", () => { NS.storage.ready.then(init); });
})();
