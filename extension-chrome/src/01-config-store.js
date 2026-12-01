(function(NS) {
    "use strict";
    const CONFIG_KEYS = {
        showIgnScore: "Show IGN Score", showUserRating: "Show User Rating", showReviewGrading: "Show Review Grading",
        showReview: "Show Review Summary", showSteamReviews: "Show Steam Reviews",
        showAward: "Show IGN Award / Leaderboard", showEsrb: "Show ESRB Rating & Descriptors", showDeveloper: "Show Developer",
        showPublisher: "Show Publisher", showGenres: "Show Genres", showPlatforms: "Show Platforms", showFeatures: "Show Features",
        showDescription: "Show Game Description", showHltb: "Show HowLongToBeat", showLeisure: "Show HLTB Leisure Times",
        showHltbSearchFallback: "Search HowLongToBeat Link When No Data Found",
        highlightSexualContent: "Highlight 'Strong Sexual Content' in ESRB Description"
    };
    const CONFIG_DEFAULTS = {
        showIgnScore: true, showUserRating: true, showReviewGrading: true, showReview: true, showSteamReviews: true, showAward: true,
        showEsrb: true, showDeveloper: false, showPublisher: false, showGenres: true, showPlatforms: true, showFeatures: false,
        showDescription: true, showHltb: true, showLeisure: true, showHltbSearchFallback: true,
        highlightSexualContent: false
    };
    NS.CONFIG_KEYS = CONFIG_KEYS;
    NS.CONFIG_DEFAULTS = CONFIG_DEFAULTS;
    NS.PLATFORMS = ["Steam", "Epic"];
    function currentPlatform() { return NS.IS_STEAM ? "Steam" : NS.IS_EPIC ? "Epic" : ""; }
    NS.getConfigFor = (key, platform) => NS.storage.getSync(key + platform, CONFIG_DEFAULTS[key]);
    NS.setConfigFor = (key, platform, value) => NS.storage.set(key + platform, value);
    NS.getConfig = key => NS.getConfigFor(key, currentPlatform());
    const SECTION_LABELS = {
        scores: "IGN Score / User Rating", reviewGrading: "Review Grading", review: "Review Summary", steamReviews: "Steam Reviews", award: "Leaderboard Rank",
        esrb: "ESRB Rating", developer: "Developer", publisher: "Publisher", genres: "Genres", platforms: "Platforms", features: "Features", description: "Game Description",
        hltb: "HowLongToBeat", leisure: "HLTB Leisure Time"
    };
    const SECTION_CONFIG_KEYS = {
        scores: ["showIgnScore", "showUserRating"], reviewGrading: ["showReviewGrading"], review: ["showReview"],
        steamReviews: ["showSteamReviews"], award: ["showAward"], esrb: ["showEsrb"], developer: ["showDeveloper"],
        publisher: ["showPublisher"], genres: ["showGenres"], platforms: ["showPlatforms"], features: ["showFeatures"],
        description: ["showDescription"], hltb: ["showHltb"], leisure: ["showLeisure"]
    };
    const DEFAULT_SECTION_ORDER = [ "scores", "reviewGrading", "award", "steamReviews", "esrb", "developer", "publisher", "genres", "platforms", "features", "hltb", "review", "leisure", "description" ];
    NS.SECTION_LABELS = SECTION_LABELS;
    NS.SECTION_CONFIG_KEYS = SECTION_CONFIG_KEYS;
    NS.DEFAULT_SECTION_ORDER = DEFAULT_SECTION_ORDER;
    NS.getSectionOrderFor = function getSectionOrderFor(platform) {
        const stored = NS.storage.getSync("sectionOrder" + platform, null);
        if (!Array.isArray(stored) || stored.length === 0) return [ ...DEFAULT_SECTION_ORDER ];
        const known = stored.filter(key => DEFAULT_SECTION_ORDER.includes(key));
        return [ ...known, ...DEFAULT_SECTION_ORDER.filter(key => !known.includes(key)) ];
    };
    NS.setSectionOrderFor = (platform, order) => NS.storage.set("sectionOrder" + platform, order);
    NS.getSectionOrder = () => NS.getSectionOrderFor(currentPlatform());
    NS.setSectionOrder = order => NS.setSectionOrderFor(currentPlatform(), order);
    NS.BADGE_POSITION_OPTIONS = [
        { value: "default", label: "Default" }, { value: "aboveTitle", label: "Above Game Title" },
        { value: "belowGameMedia", label: "Below Game Media" },
        { value: "abovePrice", label: "Steam: Above Game Price | Epic: Above Game Description" },
        { value: "belowLeftSidebar", label: "Bottom of Left Sidebar" },
        { value: "aboveRightSidebarMetadata", label: "Above Right Side Metadata" },
        { value: "belowRightSidebarMetadata", label: "Below Right Side Metadata" },
        { value: "sidebarBottom", label: "Bottom of Right Sidebar" }
    ];
    NS.getBadgePositionFor = platform => NS.storage.getSync("badgePosition" + platform, "default");
    NS.setBadgePositionFor = (platform, value) => NS.storage.set("badgePosition" + platform, value);
    NS.getBadgePosition = () => NS.getBadgePositionFor(currentPlatform());
    NS.setBadgePosition = value => NS.setBadgePositionFor(currentPlatform(), value);
    NS.getSiteEnabled = platform => NS.storage.getSync("enabled" + platform, true);
    NS.setSiteEnabled = (platform, value) => NS.storage.set("enabled" + platform, value);
    NS.isEnabledForCurrentSite = () => NS.getSiteEnabled(currentPlatform());
    NS.getSettingsShared = () => NS.storage.getSync("placementShared", false);
    NS.setSettingsShared = value => NS.storage.set("placementShared", value);
    NS.getEnabledPlatforms = () => NS.PLATFORMS.filter(p => NS.getSiteEnabled(p));
    NS.getVisiblePlatforms = () => { const enabled = NS.getEnabledPlatforms(); return NS.getSettingsShared() ? enabled.slice(0, 1) : enabled; };
    NS.LOCATION_OPTIONS = [{ value: "inline", label: "Inline (Default)" }, ...NS.BADGE_POSITION_OPTIONS];
    const DEFAULT_SECTION_LOCATIONS = { hltb: "belowGameMedia", review: "belowGameMedia", leisure: "belowGameMedia", description: "belowGameMedia" };
    NS.getSectionLocationFor = (key, platform) => NS.storage.getSync(key + "Location" + platform, DEFAULT_SECTION_LOCATIONS[key] || "inline");
    NS.setSectionLocationFor = (key, platform, value) => NS.storage.set(key + "Location" + platform, value);
    NS.getCombineAllFor = platform => NS.storage.getSync("combineAll" + platform, false);
    NS.setCombineAllFor = (platform, value) => NS.storage.set("combineAll" + platform, value);
    NS.getCombineAll = () => NS.getCombineAllFor(currentPlatform());
    NS.getSectionLocation = key => {
        const platform = currentPlatform();
        return NS.getCombineAllFor(platform) ? NS.getBadgePositionFor(platform) : NS.getSectionLocationFor(key, platform);
    };
    NS.setSectionLocation = (key, value) => NS.setSectionLocationFor(key, currentPlatform(), value);
    NS.SECTION_SIZE_LIMITS = { min: 25, max: 300, sliderMin: 50, sliderMax: 200, step: 5, fallback: 100 };
    NS.clampSectionSize = value => {
        const n = parseFloat(value);
        if (!isFinite(n)) return NS.SECTION_SIZE_LIMITS.fallback;
        return Math.min(NS.SECTION_SIZE_LIMITS.max, Math.max(NS.SECTION_SIZE_LIMITS.min, Math.round(n)));
    };
    NS.getSectionSizeFor = (key, platform) => {
        const n = parseFloat(NS.storage.getSync(key + "Size" + platform, NS.SECTION_SIZE_LIMITS.fallback));
        return NS.clampSectionSize(n > 0 && n <= 5 ? n * 100 : n);
    };
    NS.setSectionSizeFor = (key, platform, value) => NS.storage.set(key + "Size" + platform, NS.clampSectionSize(value));
    NS.getSectionSize = key => NS.getSectionSizeFor(key, currentPlatform());
    NS.FONT_OPTIONS = [
        { value: "default", label: "Default", stack: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" },
        { value: "page", label: "Match Page Font", stack: "inherit" },
        { value: "arial", label: "Arial", stack: "Arial, Helvetica, sans-serif" },
        { value: "verdana", label: "Verdana", stack: "Verdana, Geneva, sans-serif" },
        { value: "tahoma", label: "Tahoma", stack: "Tahoma, Geneva, sans-serif" },
        { value: "trebuchet", label: "Trebuchet MS", stack: "'Trebuchet MS', Helvetica, sans-serif" },
        { value: "segoe", label: "Segoe UI", stack: "'Segoe UI', Tahoma, sans-serif" },
        { value: "georgia", label: "Georgia", stack: "Georgia, 'Times New Roman', serif" },
        { value: "times", label: "Times New Roman", stack: "'Times New Roman', Times, serif" },
        { value: "mono", label: "Courier New", stack: "'Courier New', Courier, monospace" }
    ];
    NS.getFontFor = platform => {
        const stored = NS.storage.getSync("fontFamily" + platform, "default");
        return NS.FONT_OPTIONS.some(opt => opt.value === stored) ? stored : "default";
    };
    NS.setFontFor = (platform, value) => NS.storage.set("fontFamily" + platform, value);
    NS.getFontStack = () => NS.FONT_OPTIONS.find(opt => opt.value === NS.getFontFor(currentPlatform())).stack;
    NS.getUserOverrides = () => NS.storage.getSync("userTitleOverrides", {});
    NS.setUserOverrides = overridesObj => NS.storage.set("userTitleOverrides", overridesObj);
    NS.setUserOverride = function setUserOverride(title, ignUrl, hltbUrl) {
        const key = title.trim().toLowerCase();
        if (!key) return;
        const all = NS.getUserOverrides();
        all[key] = { displayTitle: title.trim(), ignUrl: ignUrl ? ignUrl.trim() : "", hltbUrl: hltbUrl ? hltbUrl.trim() : "" };
        NS.setUserOverrides(all);
    };
    NS.removeUserOverride = function removeUserOverride(key) { const all = NS.getUserOverrides(); delete all[key]; NS.setUserOverrides(all); };
    NS.getUserOverrideForTitle = title => NS.getUserOverrides()[title.trim().toLowerCase()] || null;
    const menuCommandIds = {};
    const menuLabel = key => `${NS.getConfig(key) ? "✅" : "⬜"} ${CONFIG_KEYS[key]}`;
    NS.registerMenuCommands = function registerMenuCommands() {
        if (typeof GM_registerMenuCommand === "undefined") return;
        const canUnregister = typeof GM_unregisterMenuCommand !== "undefined";
        for (const key of Object.keys(CONFIG_KEYS)) {
            if (canUnregister && menuCommandIds[key] !== undefined) GM_unregisterMenuCommand(menuCommandIds[key]);
            menuCommandIds[key] = GM_registerMenuCommand(menuLabel(key), () => NS.toggleConfig(key));
        }
    };
    NS.toggleConfig = function toggleConfig(key) {
        const platform = currentPlatform();
        const newValue = !NS.getConfigFor(key, platform);
        const targets = NS.getSettingsShared() ? NS.PLATFORMS : [platform];
        targets.forEach(p => NS.setConfigFor(key, p, newValue));
        NS.registerMenuCommands();
    };
})(window.IGN_METADATA_INJECTOR = window.IGN_METADATA_INJECTOR || {});
