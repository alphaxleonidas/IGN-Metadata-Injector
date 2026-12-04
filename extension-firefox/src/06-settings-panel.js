(function(NS) {
    "use strict";
    const SETTINGS_PANEL_STYLE = `
        <style>
            #ign_settings_overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 999999; display: flex; align-items: center; justify-content: center; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
            #ign_settings_panel { background: linear-gradient(135deg, rgba(20,20,20,0.98), rgba(35,35,35,0.98)); border-radius: 10px; border-left: 5px solid #ff3e3e; box-shadow: 0 8px 30px rgba(0,0,0,0.6); width: 560px; max-width: 92vw; max-height: 85vh; display: flex; flex-direction: column; overflow: hidden; padding: 20px 22px 18px; color: #ffffff; } #ign_settings_panel h2 { margin: 0 0 4px; font-size: 16px; color: #ff3e3e; text-transform: uppercase; letter-spacing: 0.5px; }
            #ign_settings_panel h3 { margin: 0 0 10px; font-size: 11px; color: #a1b0bd; text-transform: uppercase; letter-spacing: 0.5px; } .ign_settings_sub { font-size: 11px; color: #8f98a0; margin: 0 0 18px; }
            #ign_settings_body { display: flex; flex-direction: column; gap: 14px; margin-top: 16px; flex: 1 1 auto; min-height: 0; overflow-y: auto; padding-right: 6px; }
            .ign_settings_section { background: rgba(255,255,255,0.035); border: 1px solid rgba(255,255,255,0.09); border-radius: 10px; padding: 16px 18px; flex-shrink: 0; }
            .ign_settings_section > h3:first-child { margin-top: 0; }
            .ign_settings_toggle_row { display: flex; align-items: center; justify-content: space-between; padding: 7px 0; font-size: 12px; color: #c6d4df; border-bottom: 1px solid rgba(255,255,255,0.08); cursor: pointer; } .ign_settings_toggle_row:last-child { border-bottom: none; padding-bottom: 0; } .ign_settings_toggle_row:first-child { padding-top: 0; }
            .ign_switch { position: relative; display: inline-block; width: 36px; height: 20px; flex-shrink: 0; margin-left: 10px; } .ign_switch input { opacity: 0; width: 0; height: 0; }
            .ign_switch_slider { position: absolute; inset: 0; background: rgba(255,255,255,0.15); border-radius: 20px; transition: 0.2s; } .ign_switch_slider::before { content: ""; position: absolute; height: 14px; width: 14px; left: 3px; top: 3px; background: #ffffff; border-radius: 50%; transition: 0.2s; } .ign_switch input:checked + .ign_switch_slider { background: #66c0f4; } .ign_switch input:checked + .ign_switch_slider::before { transform: translateX(16px); }
            #ign_order_list { list-style: none; margin: 0; padding: 0; } .ign_order_item { display: flex; align-items: center; gap: 8px; padding: 8px 10px; margin-bottom: 6px; background: rgba(255,255,255,0.07); border-radius: 6px; font-size: 12px; color: #c6d4df; cursor: grab; } .ign_order_item:last-child { margin-bottom: 0; } .ign_order_item.ign_drag_over { border: 1px dashed #66c0f4; } .ign_order_handle { color: #8f98a0; font-size: 14px; }
            .ign_settings_actions { display: flex; justify-content: flex-end; gap: 10px; flex-shrink: 0; margin-top: 14px; padding-top: 14px; border-top: 1px solid rgba(255,255,255,0.1); }
            .ign_order_list_header { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; } .ign_order_list_header h3 { margin: 0; flex: 1; text-align: center; }
            .ign_separate_col_label { flex-shrink: 0; width: 58px; font-size: 10px; color: #a1b0bd; text-transform: uppercase; font-weight: bold; letter-spacing: 0.2px; line-height: 1.15; }
            .ign_visible_col_label { flex-shrink: 0; width: 58px; text-align: right; font-size: 10px; color: #a1b0bd; text-transform: uppercase; font-weight: bold; letter-spacing: 0.2px; line-height: 1.15; }
            .ign_separate_checkbox_wrap { flex-shrink: 0; display: flex; align-items: center; }
            .ign_separate_checkbox { width: 15px; height: 15px; accent-color: #66c0f4; cursor: pointer; }
            .ign_order_item .ign_switch { margin-left: auto; }
            .ign_settings_actions button { border: none; border-radius: 6px; padding: 8px 16px; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.3px; cursor: pointer; } #ign_settings_save { background: #ff3e3e; color: #ffffff; } #ign_settings_cancel { background: rgba(255,255,255,0.1); color: #c6d4df; }
            .ign_size_control { display: flex; align-items: center; gap: 6px; flex-shrink: 0; width: 150px; } .ign_size_range { flex: 1; min-width: 0; margin: 0; accent-color: #66c0f4; cursor: pointer; }
            .ign_size_input { width: 40px; box-sizing: border-box; background: rgba(255,255,255,0.06); color: #c6d4df; border: 1px solid rgba(255,255,255,0.15); border-radius: 5px; padding: 3px 4px; font-size: 11px; text-align: right; -moz-appearance: textfield; } .ign_size_input::-webkit-outer-spin-button, .ign_size_input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; } .ign_size_unit { font-size: 11px; color: #a1b0bd; margin-left: -3px; }
            .ign_size_col_label { flex-shrink: 0; width: 150px; margin-right: -16px; text-align: center; font-size: 10px; color: #a1b0bd; text-transform: uppercase; font-weight: bold; letter-spacing: 0.2px; line-height: 1.15; }
            .ign_settings_toggle_row .ign_font_select { width: 190px; max-width: 190px; flex: 0 0 190px; margin-left: 10px; } .ign_font_label { white-space: nowrap; }
            .ign_settings_select { width: 100%; background: rgba(255,255,255,0.06); color: #c6d4df; border: 1px solid rgba(255,255,255,0.15); border-radius: 6px; padding: 8px 10px; font-size: 12px; } .ign_locations_row > div { flex: 1; min-width: 200px; } .ign_locations_row { display: flex; gap: 14px; flex-wrap: wrap; }
            #ign_override_list { list-style: none; margin: 0 0 10px; padding: 0; max-height: 160px; overflow-y: auto; }
            .ign_key_location_block { margin-top: 14px; padding-top: 14px; border-top: 1px solid rgba(255,255,255,0.06); } .ign_key_location_block:first-of-type { margin-top: 16px; } .ign_key_location_block h3, #ign_overlay_position_heading { margin-top: 0; font-weight: bold; color: #c6d4df; font-size: 12px; text-transform: none; letter-spacing: normal; }
            .ign_override_item { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 7px 10px; margin-bottom: 6px; background: rgba(255,255,255,0.07); border-radius: 6px; font-size: 12px; color: #c6d4df; } .ign_override_item:last-child { margin-bottom: 0; } .ign_override_item_main { display: flex; align-items: center; gap: 8px; overflow: hidden; } .ign_override_item_main strong { font-size: 12px; color: #ffffff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
            .ign_override_pill { font-size: 9px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.3px; color: #ff3e3e; border: 1px solid rgba(255,62,62,0.5); border-radius: 4px; padding: 1px 5px; flex-shrink: 0; } .ign_override_pill_hltb { color: #66c0f4; border-color: rgba(102,192,244,0.5); } .ign_override_remove { background: transparent; border: none; color: #8f98a0; cursor: pointer; font-size: 13px; padding: 2px 6px; flex-shrink: 0; } .ign_override_remove:hover { color: #ff3e3e; }
            .ign_override_empty { font-size: 11px; color: #8f98a0; margin: 0 0 10px; } .ign_override_form { display: flex; flex-direction: column; gap: 8px; margin-top: 10px; } .ign_override_form input { background: rgba(255,255,255,0.06); color: #c6d4df; border: 1px solid rgba(255,255,255,0.15); border-radius: 6px; padding: 8px 10px; font-size: 12px; }
            .ign_override_form button { align-self: flex-end; border: none; border-radius: 6px; padding: 7px 14px; font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.3px; cursor: pointer; background: rgba(102,192,244,0.15); color: #66c0f4; }
            .ign_platform_pager { display: flex; align-items: center; justify-content: center; gap: 14px; margin: 12px 0 2px; }
            .ign_pager_arrow { display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box; padding: 0; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.15); color: #c6d4df; border-radius: 6px; width: 30px; height: 30px; cursor: pointer; }
            .ign_pager_arrow svg { display: block; }
            .ign_pager_arrow:hover { background: rgba(255,255,255,0.12); color: #ffffff; }
            .ign_pager_label { font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.4px; color: #ffffff; min-width: 90px; text-align: center; }
            .ign_size_caption { display: none; }
            @media (max-width: 600px) {
                #ign_settings_panel { box-sizing: border-box; width: 94vw; max-width: 94vw; min-width: 0; padding: 16px 12px 14px 14px; max-height: 90vh; }
                #ign_settings_body { padding-right: 2px; }
                .ign_settings_section { padding: 12px; }
                .ign_order_item { flex-wrap: wrap; row-gap: 8px; padding: 8px; }
                .ign_order_item > span:not(.ign_order_handle):not(.ign_size_control) { min-width: 0; }
                .ign_size_control { order: 5; flex: 1 1 100%; width: 100%; }
                .ign_size_caption { display: inline; flex-shrink: 0; width: 30px; font-size: 10px; font-weight: bold; color: #a1b0bd; text-transform: uppercase; }
                .ign_order_list_header { gap: 6px; }
                .ign_order_list_header h3 { font-size: 10px; }
                .ign_size_col_label { display: none; }
                .ign_settings_toggle_row .ign_font_select { width: 140px; max-width: 140px; flex-basis: 140px; margin-left: 8px; }
            }
            #ign_settings_panel { position: relative; }
            #ign_scroll_track { display: none; position: absolute; right: 4px; width: 20px; z-index: 2; touch-action: none; }
            #ign_scroll_track::before { content: ""; position: absolute; top: 0; bottom: 0; left: 8px; width: 4px; border-radius: 2px; background: rgba(255,255,255,0.1); }
            #ign_scroll_thumb { position: absolute; top: 0; left: 0; width: 100%; min-height: 44px; touch-action: none; cursor: grab; }
            #ign_scroll_thumb::before { content: ""; position: absolute; top: 0; bottom: 0; left: 5px; right: 5px; border-radius: 5px; background: rgba(102,192,244,0.8); }
            #ign_scroll_thumb.ign_dragging::before { background: #66c0f4; }
            @media (pointer: coarse) {
                #ign_settings_body { padding-right: 22px; scrollbar-width: none; }
                #ign_settings_body::-webkit-scrollbar { display: none; }
                #ign_scroll_track.ign_scrollable { display: block; }
            }
        </style>`;
    let pagerPlatform = null;
    let platformDrafts = {};
    function getEffectivePlatform() {
        const enabled = NS.getEnabledPlatforms();
        if (enabled.length === 0) return NS.PLATFORMS[0];
        if (NS.getSettingsShared() || enabled.length === 1) return enabled[0];
        if (!pagerPlatform || !enabled.includes(pagerPlatform)) pagerPlatform = enabled[0];
        return pagerPlatform;
    }
    function wireDragReorder(listEl) {
        let draggedItem = null;
        listEl.querySelectorAll(".ign_order_item").forEach(item => {
            item.addEventListener("dragstart", () => { draggedItem = item; item.style.opacity = "0.4"; });
            item.addEventListener("dragend", () => { item.style.opacity = "1"; item.classList.remove("ign_drag_over"); });
            item.addEventListener("dragover", e => {
                e.preventDefault();
                if (!draggedItem || draggedItem === item) return;
                const bounds = item.getBoundingClientRect();
                const isAfter = e.clientY - bounds.top > bounds.height / 2;
                item.parentNode.insertBefore(draggedItem, isAfter ? item.nextSibling : item);
            });
        });
    }
    function wireTouchScrollbar(overlay) {
        const body = overlay.querySelector("#ign_settings_body");
        const track = overlay.querySelector("#ign_scroll_track");
        const thumb = overlay.querySelector("#ign_scroll_thumb");
        if (!body || !track || !thumb) return;
        const metrics = () => {
            const maxScroll = body.scrollHeight - body.clientHeight;
            const thumbHeight = Math.min(body.clientHeight, Math.max(44, Math.round(body.clientHeight * body.clientHeight / body.scrollHeight)));
            return { maxScroll, thumbHeight, maxTop: body.clientHeight - thumbHeight };
        };
        let frame = 0, lastLayout = "";
        const update = () => {
            frame = 0;
            const m = metrics();
            const layout = `${m.maxScroll > 1}|${body.offsetTop}|${body.clientHeight}|${m.thumbHeight}`;
            if (layout !== lastLayout) {
                lastLayout = layout;
                track.classList.toggle("ign_scrollable", m.maxScroll > 1);
                track.style.top = body.offsetTop + "px";
                track.style.height = body.clientHeight + "px";
                thumb.style.height = m.thumbHeight + "px";
            }
            thumb.style.transform = `translateY(${m.maxScroll > 0 ? Math.round(body.scrollTop / m.maxScroll * m.maxTop) : 0}px)`;
        };
        const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
        let dragging = false, startY = 0, startScroll = 0;
        thumb.addEventListener("pointerdown", e => {
            dragging = true;
            startY = e.clientY;
            startScroll = body.scrollTop;
            thumb.setPointerCapture(e.pointerId);
            thumb.classList.add("ign_dragging");
            e.preventDefault();
            e.stopPropagation();
        });
        thumb.addEventListener("pointermove", e => {
            if (!dragging) return;
            const m = metrics();
            if (m.maxTop > 0) body.scrollTop = startScroll + (e.clientY - startY) * (m.maxScroll / m.maxTop);
        });
        const endDrag = () => { dragging = false; thumb.classList.remove("ign_dragging"); };
        thumb.addEventListener("pointerup", endDrag);
        thumb.addEventListener("pointercancel", endDrag);
        track.addEventListener("pointerdown", e => {
            if (e.target === thumb) return;
            const m = metrics();
            if (m.maxTop > 0) body.scrollTop = Math.min(1, Math.max(0, (e.clientY - track.getBoundingClientRect().top - m.thumbHeight / 2) / m.maxTop)) * m.maxScroll;
            e.preventDefault();
        });
        body.addEventListener("scroll", schedule, { passive: true });
        if (typeof ResizeObserver === "function") new ResizeObserver(schedule).observe(body);
        schedule();
    }
    function wireSizeControls(overlay) {
        overlay.querySelectorAll(".ign_size_control").forEach(control => {
            const range = control.querySelector(".ign_size_range");
            const input = control.querySelector(".ign_size_input");
            const item = control.closest(".ign_order_item");
            range.addEventListener("input", () => { input.value = range.value; });
            input.addEventListener("input", () => { const n = parseFloat(input.value); if (isFinite(n)) range.value = NS.clampSectionSize(n); });
            input.addEventListener("change", () => { input.value = NS.clampSectionSize(input.value); range.value = input.value; });
            control.addEventListener("mouseenter", () => { if (item) item.draggable = false; });
            control.addEventListener("mouseleave", () => { if (item) item.draggable = true; });
        });
    }
    function computeSharedLocationGroups(overlay) {
        const byLoc = {};
        overlay.querySelectorAll(`[data-key-location-block] select`).forEach(sel => {
            (byLoc[sel.value] = byLoc[sel.value] || []).push(sel.dataset.key);
        });
        return Object.keys(byLoc).filter(loc => loc !== "inline" && byLoc[loc].length > 1).map(loc => ({ loc, keys: byLoc[loc] }));
    }
    function buildSettingsPanelHtml() {
        const platform = getEffectivePlatform();
        const shared = NS.getSettingsShared();
        const enabledPlatforms = NS.getEnabledPlatforms();
        const showPager = !shared && enabledPlatforms.length > 1;
        const enableRows = NS.PLATFORMS.map(p =>
            `<label class="ign_settings_toggle_row"><span>Enable on ${p}</span><span class="ign_switch"><input type="checkbox" data-site-enable="${p}" ${NS.getSiteEnabled(p) ? "checked" : ""}><span class="ign_switch_slider"></span></span></label>`).join("");
        const isKeySeparate = key => NS.getSectionLocationFor(key, platform) !== "inline";
        const isKeyVisible = key => (NS.SECTION_CONFIG_KEYS[key] || []).some(ck => NS.getConfigFor(ck, platform));
        const sizeControl = key => {
            const value = NS.getSectionSizeFor(key, platform);
            const limits = NS.SECTION_SIZE_LIMITS;
            return `<span class="ign_size_control" title="Size of this section (${limits.min}-${limits.max}%)"><span class="ign_size_caption">Size</span><input type="range" class="ign_size_range" min="${limits.sliderMin}" max="${limits.sliderMax}" step="${limits.step}" value="${value}"><input type="number" class="ign_size_input" id="ign_${key}_size_${platform}" data-key="${key}" min="${limits.min}" max="${limits.max}" step="1" value="${value}"><span class="ign_size_unit">%</span></span>`;
        };
        const orderRows = NS.getSectionOrderFor(platform).map(key =>
            `<li class="ign_order_item" draggable="true" data-key="${key}">` +
            `<label class="ign_separate_checkbox_wrap"><input type="checkbox" class="ign_separate_checkbox" data-key="${key}" ${isKeySeparate(key) ? "checked" : ""}></label>` +
            `<span class="ign_order_handle">⠿</span><span style="flex:1;">${NS.escapeHtml(NS.SECTION_LABELS[key] || key)}</span>` +
            sizeControl(key) +
            `<label class="ign_switch"><input type="checkbox" class="ign_visible_checkbox" data-key="${key}" ${isKeyVisible(key) ? "checked" : ""}><span class="ign_switch_slider"></span></label></li>`).join("");
        const combineAllChecked = NS.getCombineAllFor(platform);
        const positionSelect = () => {
            const current = NS.getBadgePositionFor(platform);
            const opts = NS.BADGE_POSITION_OPTIONS.map(opt => `<option value="${opt.value}" ${opt.value === current ? "selected" : ""}>${NS.escapeHtml(opt.label)}</option>`).join("");
            return `<div><select id="ign_badge_position_${platform}" class="ign_settings_select">${opts}</select></div>`;
        };
        const locationSelect = key => {
            const current = NS.getSectionLocationFor(key, platform);
            const opts = NS.LOCATION_OPTIONS.map(opt => `<option value="${opt.value}" ${opt.value === current ? "selected" : ""}>${NS.escapeHtml(opt.label)}</option>`).join("");
            return `<div><select id="ign_${key}_location_${platform}" class="ign_settings_select" data-key="${key}">${opts}</select></div>`;
        };
        const fontOptionsHtml = NS.FONT_OPTIONS.map(opt => `<option value="${opt.value}" ${opt.value === NS.getFontFor(platform) ? "selected" : ""}${opt.stack === "inherit" ? "" : ` style="font-family:${opt.stack}"`}>${NS.escapeHtml(opt.label)}</option>`).join("");
        const keyLocationBlockHtml = key => {
            const heading = NS.SECTION_LABELS[key] || key;
            return `<div class="ign_key_location_block" data-key-location-block="${key}"><h3>${NS.escapeHtml(heading)}</h3><div class="ign_locations_row">${locationSelect(key)}</div></div>`;
        };
        const userOverrides = NS.getUserOverrides();
        const overrideKeys = Object.keys(userOverrides);
        const overrideRowsHtml = overrideKeys.length === 0 ? "" : overrideKeys.map(key => {
            const entry = userOverrides[key];
            const pills = [ entry.ignUrl ? `<span class="ign_override_pill">IGN</span>` : "", entry.hltbUrl ? `<span class="ign_override_pill ign_override_pill_hltb">HLTB</span>` : "" ].join("");
            return `<li class="ign_override_item"><span class="ign_override_item_main"><strong title="${NS.escapeHtml(entry.displayTitle || key)}">${NS.escapeHtml(entry.displayTitle || key)}</strong>${pills}</span><button class="ign_override_remove" data-key="${NS.escapeHtml(key)}" title="Remove override">✕</button></li>`;
        }).join("");
        return `
            ${SETTINGS_PANEL_STYLE}
            <div id="ign_settings_overlay" data-ign-platform="${platform}">
                <div id="ign_settings_panel">
                    <h2>IGN Script Settings</h2>
                    <p class="ign_settings_sub" style="margin-bottom:0;">Changes apply immediately on save — no page refresh needed.</p>
                    <div id="ign_settings_body">
                        <div class="ign_settings_section">
                            <h3>Enable / Disable Per Site</h3>
                            ${enableRows}
                        </div>
                        <div class="ign_settings_section">
                            <h3>General</h3>
                            <label class="ign_settings_toggle_row">
                                <span>Search HowLongToBeat link when no data found</span>
                                <span class="ign_switch"><input type="checkbox" id="ign_hltb_search_fallback" ${NS.getConfigFor("showHltbSearchFallback", platform) ? "checked" : ""}><span class="ign_switch_slider"></span></span>
                            </label>
                            <label class="ign_settings_toggle_row">
                                <span>Highlight "Strong Sexual Content" in ESRB description</span>
                                <span class="ign_switch"><input type="checkbox" id="ign_highlight_sexual_content" ${NS.getConfigFor("highlightSexualContent", platform) ? "checked" : ""}><span class="ign_switch_slider"></span></span>
                            </label>
                            <label class="ign_settings_toggle_row">
                                <span class="ign_font_label">Text font</span>
                                <select id="ign_font_family" class="ign_settings_select ign_font_select">${fontOptionsHtml}</select>
                            </label>
                            <label class="ign_settings_toggle_row">
                                <span>Use the same settings for Steam and Epic</span>
                                <span class="ign_switch"><input type="checkbox" id="ign_placement_shared" ${shared ? "checked" : ""}><span class="ign_switch_slider"></span></span>
                            </label>
                            <div class="ign_platform_pager" style="${showPager ? "" : "display:none;"}">
                                <button type="button" id="ign_pager_prev" class="ign_pager_arrow" aria-label="Previous platform"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg></button>
                                <span class="ign_pager_label">${NS.escapeHtml(platform)} Settings</span>
                                <button type="button" id="ign_pager_next" class="ign_pager_arrow" aria-label="Next platform"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg></button>
                            </div>
                        </div>
                        <div class="ign_settings_section">
                            <div class="ign_order_list_header"><span class="ign_separate_col_label">Separate Entry</span><h3>Section Order (drag to reorder)</h3><span class="ign_size_col_label">Size</span><span class="ign_visible_col_label">Visible</span></div>
                            <ul id="ign_order_list">${orderRows}</ul>
                            <div id="ign_order_combine_hint"></div>
                            <label class="ign_settings_toggle_row" style="margin-top:4px;">
                                <span>Combine all entries in one place</span>
                                <span class="ign_switch"><input type="checkbox" id="ign_combine_all" ${combineAllChecked ? "checked" : ""}><span class="ign_switch_slider"></span></span>
                            </label>
                        </div>
                        <div class="ign_settings_section">
                            <h3 id="ign_overlay_position_heading">Overlay Position</h3>
                            <div class="ign_locations_row">${positionSelect()}</div>
                            <p id="ign_separate_entry_locations_heading" class="ign_settings_sub" style="margin-top:16px;margin-bottom:6px;${combineAllChecked ? "display:none;" : ""}"><strong style="color:#c6d4df;">Separate Entry Locations:</strong></p>
                            <div id="ign_key_locations_wrap" style="${combineAllChecked ? "display:none;" : ""}">${NS.getSectionOrderFor(platform).filter(isKeySeparate).map(keyLocationBlockHtml).join("")}</div>
                            <div id="ign_shared_location_notes" style="${combineAllChecked ? "display:none;" : ""}"></div>
                        </div>
                        <div class="ign_settings_section">
                            <h3>Per-Title Overrides</h3>
                            <p class="ign_settings_sub" style="margin-bottom:0;">Add/Override IGN/HowLongToBeat data. Useful when no data is found. Shared between Steam and Epic.</p>
                            ${overrideKeys.length === 0 ? '<p class="ign_override_empty" style="margin-top:10px;">No overrides added yet.</p>' : `<ul id="ign_override_list" style="margin-top:10px;">${overrideRowsHtml}</ul>`}
                            <div class="ign_override_form">
                                <input type="text" id="ign_override_title" placeholder="Game title, exactly as shown on the store page">
                                <input type="text" id="ign_override_ign_url" placeholder="IGN URL (optional) — e.g. https://www.ign.com/games/some-slug">
                                <input type="text" id="ign_override_hltb_url" placeholder="HowLongToBeat URL (optional) — e.g. https://howlongtobeat.com/game/1234">
                                <button id="ign_override_add">Add / Update</button>
                            </div>
                        </div>
                    </div>
                    <div id="ign_scroll_track"><div id="ign_scroll_thumb"></div></div>
                    <div class="ign_settings_actions"><button id="ign_settings_cancel">Cancel</button><button id="ign_settings_save">Save</button></div>
                </div>
            </div>`;
    }
    function refreshBadgeNow() {
        NS.state.lastProcessedTitle = "";
        document.querySelector(".ign_rating_row")?.remove();
        NS.init();
    }
    function snapshotPanelState(overlay, list, platform) {
        if (!overlay || !list) return null;
        const mapChecked = sel => Array.from(overlay.querySelectorAll(sel)).reduce((m, el) => { m[el.dataset.key] = el.checked; return m; }, {});
        const mapValues = sel => Array.from(overlay.querySelectorAll(sel)).reduce((m, el) => { m[el.id] = el.value; return m; }, {});
        return {
            platform,
            order: Array.from(list.querySelectorAll(".ign_order_item")).map(li => li.dataset.key),
            visible: mapChecked(".ign_visible_checkbox"),
            separate: mapChecked(".ign_separate_checkbox"),
            combineAll: overlay.querySelector("#ign_combine_all") ? overlay.querySelector("#ign_combine_all").checked : null,
            hltbSearchFallback: overlay.querySelector("#ign_hltb_search_fallback") ? overlay.querySelector("#ign_hltb_search_fallback").checked : null,
            highlightSexualContent: overlay.querySelector("#ign_highlight_sexual_content") ? overlay.querySelector("#ign_highlight_sexual_content").checked : null,
            locationSelects: mapValues("[data-key-location-block] select"),
            sizeInputs: mapValues(".ign_size_input"),
            fontFamily: overlay.querySelector("#ign_font_family") ? overlay.querySelector("#ign_font_family").value : null,
            positionSelects: mapValues('[id^="ign_badge_position_"]')
        };
    }
    function applyPanelSnapshot(overlay, list, snap, platform) {
        if (!snap || snap.platform !== platform) return;
        snap.order.forEach(key => { const li = list.querySelector(`.ign_order_item[data-key="${key}"]`); if (li) list.appendChild(li); });
        Object.keys(snap.visible).forEach(key => { const cb = overlay.querySelector(`.ign_visible_checkbox[data-key="${key}"]`); if (cb) cb.checked = snap.visible[key]; });
        Object.keys(snap.separate).forEach(key => {
            const cb = overlay.querySelector(`.ign_separate_checkbox[data-key="${key}"]`);
            if (cb && cb.checked !== snap.separate[key]) { cb.checked = snap.separate[key]; cb.dispatchEvent(new Event("change", { bubbles: true })); }
        });
        if (snap.combineAll !== null) {
            const cb = overlay.querySelector("#ign_combine_all");
            if (cb && cb.checked !== snap.combineAll) { cb.checked = snap.combineAll; cb.dispatchEvent(new Event("change", { bubbles: true })); }
        }
        if (snap.hltbSearchFallback !== null) {
            const cb = overlay.querySelector("#ign_hltb_search_fallback");
            if (cb) cb.checked = snap.hltbSearchFallback;
        }
        Object.keys(snap.sizeInputs || {}).forEach(id => {
            const el = overlay.querySelector("#" + id);
            if (el) { el.value = snap.sizeInputs[id]; el.dispatchEvent(new Event("input", { bubbles: true })); }
        });
        if (snap.fontFamily !== null && snap.fontFamily !== undefined) {
            const sel = overlay.querySelector("#ign_font_family");
            if (sel) sel.value = snap.fontFamily;
        }
        if (snap.highlightSexualContent !== null) {
            const cb = overlay.querySelector("#ign_highlight_sexual_content");
            if (cb) cb.checked = snap.highlightSexualContent;
        }
        [snap.locationSelects, snap.positionSelects].forEach(map => {
            Object.keys(map).forEach(id => { const sel = overlay.querySelector("#" + id); if (sel) sel.value = map[id]; });
        });
    }
    NS.openSettingsPanel = function openSettingsPanel() {
        const prevOverlay = document.getElementById("ign_settings_overlay");
        const prevPanelEl = prevOverlay ? prevOverlay.querySelector("#ign_settings_body") : null;
        const prevScrollTop = prevPanelEl ? prevPanelEl.scrollTop : 0;
        const prevPlatform = prevOverlay ? prevOverlay.dataset.ignPlatform : null;
        if (prevPlatform) {
            platformDrafts[prevPlatform] = snapshotPanelState(prevOverlay, prevOverlay.querySelector("#ign_order_list"), prevPlatform);
        }
        prevOverlay?.remove();
        document.body.insertAdjacentHTML("beforeend", buildSettingsPanelHtml());
        const overlay = document.getElementById("ign_settings_overlay");
        const panelEl = document.getElementById("ign_settings_body");
        const list = document.getElementById("ign_order_list");
        const newPlatform = overlay.dataset.ignPlatform;
        wireDragReorder(list);
        wireSizeControls(overlay);
        wireTouchScrollbar(overlay);
        const combineAllCheckbox = overlay.querySelector("#ign_combine_all");
        const keyLocationsWrap = overlay.querySelector("#ign_key_locations_wrap");
        const separateEntryLocationsHeading = overlay.querySelector("#ign_separate_entry_locations_heading");
        const sharedLocationNotes = overlay.querySelector("#ign_shared_location_notes");
        function syncSharedLocationNotes() {
            const hintContainer = overlay.querySelector("#ign_order_combine_hint");
            const notesContainer = overlay.querySelector("#ign_shared_location_notes");
            if (combineAllCheckbox && combineAllCheckbox.checked) {
                if (hintContainer) hintContainer.innerHTML = "";
                if (notesContainer) notesContainer.innerHTML = "";
                return;
            }
            const order = Array.from(list.querySelectorAll(".ign_order_item")).map(li => li.dataset.key);
            const groups = computeSharedLocationGroups(overlay);
            if (!groups.length) {
                if (hintContainer) hintContainer.innerHTML = "";
                if (notesContainer) notesContainer.innerHTML = "";
                return;
            }
            if (hintContainer) hintContainer.innerHTML = `<p class="ign_settings_sub" style="margin-top:6px;margin-bottom:0;">Drag items above to change their combined order.</p>`;
            const lines = groups.map(g => {
                const names = order.filter(k => g.keys.includes(k)).map(k => NS.escapeHtml(NS.SECTION_LABELS[k] || k)).join(" ; ");
                const posLabel = NS.escapeHtml((NS.LOCATION_OPTIONS.find(o => o.value === g.loc) || {}).label || g.loc);
                return `<strong style="color:#c6d4df;">${posLabel}</strong> : ${names}`;
            });
            if (notesContainer) notesContainer.innerHTML = `<p class="ign_settings_sub" style="margin-top:10px;margin-bottom:0;"><strong style="color:#c6d4df;">Overlapping Locations:</strong><br><br>${lines.join("<br>")}</p>`;
        }
        syncSharedLocationNotes();
        const DEFAULT_SEPARATE_LOCATION = "belowGameMedia";
        overlay.querySelectorAll(".ign_separate_checkbox").forEach(checkbox => {
            checkbox.addEventListener("change", () => {
                const key = checkbox.dataset.key;
                const wrap = overlay.querySelector("#ign_key_locations_wrap");
                if (!wrap) return;
                const existing = wrap.querySelector(`[data-key-location-block="${key}"]`);
                if (checkbox.checked && !existing) {
                    const opts = NS.LOCATION_OPTIONS.map(opt => `<option value="${opt.value}" ${opt.value === DEFAULT_SEPARATE_LOCATION ? "selected" : ""}>${NS.escapeHtml(opt.label)}</option>`).join("");
                    const heading = NS.SECTION_LABELS[key] || key;
                    const platform = getEffectivePlatform();
                    const select = `<div><select id="ign_${key}_location_${platform}" class="ign_settings_select" data-key="${key}">${opts}</select></div>`;
                    wrap.insertAdjacentHTML("beforeend", `<div class="ign_key_location_block" data-key-location-block="${key}"><h3>${NS.escapeHtml(heading)}</h3><div class="ign_locations_row">${select}</div></div>`);
                    wrap.querySelectorAll(`[data-key-location-block="${key}"] select`).forEach(sel => sel.addEventListener("change", syncSharedLocationNotes));
                } else if (!checkbox.checked && existing) {
                    existing.remove();
                }
                syncSharedLocationNotes();
            });
        });
        overlay.querySelectorAll("[data-key-location-block] select").forEach(sel => sel.addEventListener("change", syncSharedLocationNotes));
        list.addEventListener("dragend", syncSharedLocationNotes);
        function syncCombineAllUi() {
            const on = combineAllCheckbox.checked;
            if (keyLocationsWrap) keyLocationsWrap.style.display = on ? "none" : "";
            if (separateEntryLocationsHeading) separateEntryLocationsHeading.style.display = on ? "none" : "";
            if (sharedLocationNotes) sharedLocationNotes.style.display = on ? "none" : "";
            syncSharedLocationNotes();
        }
        if (combineAllCheckbox) combineAllCheckbox.addEventListener("change", syncCombineAllUi);
        applyPanelSnapshot(overlay, list, platformDrafts[newPlatform], newPlatform);
        syncSharedLocationNotes();
        if (panelEl) panelEl.scrollTop = prevScrollTop;
        overlay.querySelectorAll(".ign_override_remove").forEach(btn => btn.addEventListener("click", () => { NS.removeUserOverride(btn.dataset.key); refreshBadgeNow(); NS.openSettingsPanel(); }));
        overlay.querySelector("#ign_override_add").addEventListener("click", () => {
            const title = overlay.querySelector("#ign_override_title").value.trim();
            const ignUrl = overlay.querySelector("#ign_override_ign_url").value.trim();
            const hltbUrl = overlay.querySelector("#ign_override_hltb_url").value.trim();
            if (!title || !ignUrl && !hltbUrl) return;
            NS.setUserOverride(title, ignUrl, hltbUrl);
            refreshBadgeNow();
            NS.openSettingsPanel();
        });
        overlay.querySelector("#ign_placement_shared").addEventListener("change", e => { NS.setSettingsShared(e.target.checked); NS.openSettingsPanel(); });
        const pagerPrev = overlay.querySelector("#ign_pager_prev");
        const pagerNext = overlay.querySelector("#ign_pager_next");
        function flipPager(direction) {
            const enabled = NS.getEnabledPlatforms();
            const idx = enabled.indexOf(getEffectivePlatform());
            pagerPlatform = enabled[(idx + direction + enabled.length) % enabled.length];
            NS.openSettingsPanel();
        }
        if (pagerPrev) pagerPrev.addEventListener("click", () => flipPager(-1));
        if (pagerNext) pagerNext.addEventListener("click", () => flipPager(1));
        overlay.querySelectorAll("input[data-site-enable]").forEach(input => input.addEventListener("change", () => { NS.setSiteEnabled(input.dataset.siteEnable, input.checked); refreshBadgeNow(); NS.openSettingsPanel(); }));
        overlay.addEventListener("click", e => { if (e.target === overlay) { platformDrafts = {}; overlay.remove(); } });
        overlay.querySelector("#ign_settings_cancel").addEventListener("click", () => { platformDrafts = {}; overlay.remove(); });
        function writeSettingsForPlatform(p, s) {
            Object.keys(NS.SECTION_CONFIG_KEYS).forEach(sectionKey => {
                if (!(sectionKey in s.visibleMap)) return;
                (NS.SECTION_CONFIG_KEYS[sectionKey] || []).forEach(configKey => NS.setConfigFor(configKey, p, s.visibleMap[sectionKey]));
            });
            NS.setSectionOrderFor(p, s.order);
            if (s.combineAll !== null && s.combineAll !== undefined) NS.setCombineAllFor(p, s.combineAll);
            if (s.hltbSearchFallback !== null && s.hltbSearchFallback !== undefined) NS.setConfigFor("showHltbSearchFallback", p, s.hltbSearchFallback);
            if (s.highlightSexualContent !== null && s.highlightSexualContent !== undefined) NS.setConfigFor("highlightSexualContent", p, s.highlightSexualContent);
            if (s.fontFamily !== null && s.fontFamily !== undefined) NS.setFontFor(p, s.fontFamily);
            if (s.positionValue !== undefined) NS.setBadgePositionFor(p, s.positionValue);
            s.order.forEach(key => {
                NS.setSectionLocationFor(key, p, s.locationMap.hasOwnProperty(key) ? s.locationMap[key] : "inline");
                if (s.sizeMap && s.sizeMap.hasOwnProperty(key)) NS.setSectionSizeFor(key, p, s.sizeMap[key]);
            });
        }
        overlay.querySelector("#ign_settings_save").addEventListener("click", () => {
            const shared = NS.getSettingsShared();
            const platform = getEffectivePlatform();
            if (shared) {
                const visibleMap = {};
                list.querySelectorAll(".ign_visible_checkbox").forEach(cb => { visibleMap[cb.dataset.key] = cb.checked; });
                const order = Array.from(list.querySelectorAll(".ign_order_item")).map(li => li.dataset.key);
                const combineAll = combineAllCheckbox ? combineAllCheckbox.checked : false;
                const hltbSearchFallbackCb = overlay.querySelector("#ign_hltb_search_fallback");
                const hltbSearchFallback = hltbSearchFallbackCb ? hltbSearchFallbackCb.checked : false;
                const highlightSexualContentCb = overlay.querySelector("#ign_highlight_sexual_content");
                const highlightSexualContent = highlightSexualContentCb ? highlightSexualContentCb.checked : false;
                const fontSel = overlay.querySelector("#ign_font_family");
                const fontFamily = fontSel ? fontSel.value : null;
                const posSel = overlay.querySelector(`#ign_badge_position_${platform}`);
                const locationMap = {};
                order.forEach(key => { const sel = overlay.querySelector(`#ign_${key}_location_${platform}`); locationMap[key] = sel ? sel.value : "inline"; });
                const sizeMap = {};
                order.forEach(key => { const sel = overlay.querySelector(`#ign_${key}_size_${platform}`); if (sel) sizeMap[key] = sel.value; });
                const s = { order, visibleMap, combineAll, hltbSearchFallback, highlightSexualContent, fontFamily, locationMap, sizeMap, positionValue: posSel ? posSel.value : undefined };
                NS.PLATFORMS.forEach(p => writeSettingsForPlatform(p, s));
            } else {
                const visibleMap = {};
                list.querySelectorAll(".ign_visible_checkbox").forEach(cb => { visibleMap[cb.dataset.key] = cb.checked; });
                const order = Array.from(list.querySelectorAll(".ign_order_item")).map(li => li.dataset.key);
                const combineAll = combineAllCheckbox ? combineAllCheckbox.checked : false;
                const hltbSearchFallbackCb = overlay.querySelector("#ign_hltb_search_fallback");
                const hltbSearchFallback = hltbSearchFallbackCb ? hltbSearchFallbackCb.checked : false;
                const highlightSexualContentCb = overlay.querySelector("#ign_highlight_sexual_content");
                const highlightSexualContent = highlightSexualContentCb ? highlightSexualContentCb.checked : false;
                const fontSel = overlay.querySelector("#ign_font_family");
                const fontFamily = fontSel ? fontSel.value : null;
                const posSel = overlay.querySelector(`#ign_badge_position_${platform}`);
                const locationMap = {};
                order.forEach(key => { const sel = overlay.querySelector(`#ign_${key}_location_${platform}`); locationMap[key] = sel ? sel.value : "inline"; });
                const sizeMap = {};
                order.forEach(key => { const sel = overlay.querySelector(`#ign_${key}_size_${platform}`); if (sel) sizeMap[key] = sel.value; });
                writeSettingsForPlatform(platform, { order, visibleMap, combineAll, hltbSearchFallback, highlightSexualContent, fontFamily, locationMap, sizeMap, positionValue: posSel ? posSel.value : undefined });
                Object.keys(platformDrafts).forEach(otherPlatform => {
                    if (otherPlatform === platform) return;
                    const snap = platformDrafts[otherPlatform];
                    if (!snap) return;
                    const locMap = {};
                    snap.order.forEach(key => {
                        const id = `ign_${key}_location_${otherPlatform}`;
                        locMap[key] = snap.locationSelects.hasOwnProperty(id) ? snap.locationSelects[id] : "inline";
                    });
                    const sizeMap = {};
                    snap.order.forEach(key => {
                        const id = `ign_${key}_size_${otherPlatform}`;
                        if (snap.sizeInputs && snap.sizeInputs.hasOwnProperty(id)) sizeMap[key] = snap.sizeInputs[id];
                    });
                    writeSettingsForPlatform(otherPlatform, {
                        order: snap.order, visibleMap: snap.visible, combineAll: snap.combineAll,
                        hltbSearchFallback: snap.hltbSearchFallback, highlightSexualContent: snap.highlightSexualContent, fontFamily: snap.fontFamily, locationMap: locMap, sizeMap,
                        positionValue: snap.positionSelects[`ign_badge_position_${otherPlatform}`]
                    });
                });
            }
            overlay.remove();
            platformDrafts = {};
            NS.registerMenuCommands();
            refreshBadgeNow();
        });
    };
    NS.openSettings = function openSettings() {
        if (typeof chrome !== "undefined" && chrome.runtime && typeof chrome.runtime.openOptionsPage === "function") chrome.runtime.openOptionsPage();
        else NS.openSettingsPanel();
    };
    document.addEventListener("click", e => { const gear = e.target.closest ? e.target.closest(".ign_open_settings_gear") : null; if (gear) NS.openSettings(); });
})(window.IGN_METADATA_INJECTOR = window.IGN_METADATA_INJECTOR || {});
