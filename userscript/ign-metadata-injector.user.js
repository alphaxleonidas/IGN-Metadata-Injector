// ==UserScript==
// @name         IGN Metadata Injector
// @namespace    http://tampermonkey.net/
// @version      1.0.12
// @description  Displays IGN review scores, user ratings, clickable HLTB with dynamic category data, Developer, and prominent ESRB rating with content descriptors.
// @author       Leonidas
// @icon         data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAABmJLR0QA/wD/AP+gvaeTAAAE8klEQVRoge2YW2wUZRTHf99ctnS70HKT0uXSRO5LTOQSQwmGEDEx0cgl0YAxmJgIEjUhPCgPwgM++GRMQIIJokEexIR4IZEXgyVYIJEmIK0FaUy5LBTKpS0tu+3OzPFhFnZmd5ZOgSed38vkO+c75/uf+c58M7sQEREREREREfH/RT3phKeYbybpT1oxc6RySACIRp8xmLubpiq9gObck1zvoQWMq5271EaeKw1Stm7Ljze6xnekzesLxNaWKkUDMBuoB4wyKS2gA2gT4bjSncZkbsKpp8Z31du6WiGIXhwgaCe7O88eHXYBNbWz6jX0C+XEjHHobrxFDhhfLkdIupeNRb+pMbKM33KUM637WtvFIGe5OzUkCaHGOz6vw8WQ2aZaMNN+MKyplEdV8ZACznXGug5V2YcvaLzsKP9OxYGXsoXxpwloM+BpK9yi++OQysGHfe54dw/8MgIyRfM0QaY7HH6l37xZWyZXYAvdYtqojF7xK7BwKDFdGrxTDQfvgBbgv6cgXnSHHWDVaNjTA+OcoVYA4I9Ke+CFsbT3FjuC1iSjV+wNIx7cAiY7/kTbE/B5FZwwYfMoyCnw1qABUxy4Ebh6IAvzmkooSXHVmPsisDp06gDSOgwoSIgrfkccPkk8TkYAVue1+SgpwBH54HFXWpuBNRnYFxd0YFO/W1QYjlTA+9XuNYw2XwGXWVQJLC+edFuDk6Z7DUOHAbvjsCqjmJNzH7TZIR/wrQk4GoNtwTu2/Crz416D7xTSjN55IsSKo3bE4WAlrM7Atj6/T1HobwH6Fbxxz22huMCinPsgv9cPfQqqpBATdIKkbDihQSq44JgY2WexaHqg2et1BN9p1aW5wttNd9xuuuMuT9REB/7RYVC54hsr4JoOzWZhTrPp2hor3DkDyo2py59A3rbZ2QMH7sCO3uB2ckRN8Gr07YDC/zY8WAm7PBt2xoAzCdiowYZ+11bjwGtZWDkaZlruHWnM7+FPI0pv4ZEYnDfg9SxU5wvYmoBeDU4bcOxWod289mUD9zWKT6OvAIG73m2dasEk2+39++f5GMe1e1l3D1ZkIR3yGUk6BfFQvm2C7ILyvQt8bZg25jaISBNFfDzSvZuvZmH73XAih0NOQbsO02w4FoMfRsDKLCwZLNjN/IOmlFqctFqO34/17YBuaWcs3baK7QtycF13r0PQjLDf0Wkyc7GOWqrvAHTSMzpnDtZrNotBvYmSed4gU4LbxttOeSxlVZz2GkoOgit6qgloGFKqn0GF2lhnt+wteumWIKCu6Km3FewCzGL/+hr3Dd4w6H4jFfH7JLt1iddQ+jEnsg+lhlWAEjYlnZavQs0FwW7dk9ZSMVF8Uezf2VNomwBt+wPy+enkmSpLt/8G6sIIQnE+abXOUe43WmgEtLSRakOYETLkqmHrM2r5s99rLDk38hO2DEPIgeGKB1DgCHw3jIiPisVDma/RSXbrPuCbMGl1pf0cXoQfUepQuJnq60l2y7dBnrInd8Ye2ADy/RCZf6vLnW0OJ6KUKbmWU0DjENMOZOzsu+WcZQuYTvtA0v5rjQhbKP2xBHBJs3krjNCHodmsAy4FuDIibEnarWun0z5QLj7U3yrXmFXvGPp6RDUIoqE4KhafTab19qMK93KZ1BhlyGZEPa9QDkqOa5b95UTOdTyJ/BERERERERER/1X+BYUavJQ/aiRZAAAAAElFTkSuQmCC
// @match        https://*.steampowered.com/*
// @match        https://*.epicgames.com/*
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// @connect      www.ign.com
// @connect      ign.com
// @connect      mollusk.apis.ign.com
// @connect      howlongtobeat.com
// ==/UserScript==

!function(NS){"use strict"
;if(NS.IS_STEAM=window.location.hostname.includes("steampowered.com"),
NS.IS_EPIC=window.location.hostname.includes("epicgames.com"),
NS.IS_MOBILE="function"==typeof window.matchMedia&&window.matchMedia("(max-width: 768px)").matches,
NS.state={isFetching:!1,lastProcessedTitle:"",
debounceTimer:null
},NS.escapeHtml=str=>String(str).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),
NS.findSafeBeforeTarget=function(el){let node=el
;for(;node.parentElement;){
const display=getComputedStyle(node.parentElement).display
;if("flex"!==display&&"inline-flex"!==display&&"grid"!==display&&"inline-grid"!==display)break
;node=node.parentElement}return node
},NS.findSafeAfterTarget=function(el){let node=el
;for(;node.parentElement;){
const cs=getComputedStyle(node.parentElement),isRowFlex=-1!==cs.display.indexOf("flex")&&0===cs.flexDirection.indexOf("row"),isMultiColGrid=-1!==cs.display.indexOf("grid")&&cs.gridTemplateColumns.split(" ").filter(Boolean).length>1
;if(!isRowFlex&&!isMultiColGrid)break
;node=node.parentElement}return node
},"undefined"!=typeof GM_getValue)NS.storage={
ready:Promise.resolve(),
getSync:(key,defaultValue)=>GM_getValue(key,defaultValue),
set:(key,value)=>GM_setValue(key,value)
};else if("undefined"!=typeof chrome&&chrome.storage&&chrome.storage.local){
const cache={};NS.storage={
ready:new Promise(resolve=>chrome.storage.local.get(null,all=>{
Object.assign(cache,all||{}),resolve()})),
getSync:(key,defaultValue)=>cache.hasOwnProperty(key)?cache[key]:defaultValue,
set:(key,value)=>{
cache[key]=value,chrome.storage.local.set({[key]:value})}}
}else{const cache={};NS.storage={ready:Promise.resolve(),
getSync:(key,defaultValue)=>cache.hasOwnProperty(key)?cache[key]:defaultValue,
set:(key,value)=>{cache[key]=value}}}
"undefined"!=typeof GM_xmlhttpRequest?NS.http={
get:(url,handlers,headers)=>GM_xmlhttpRequest({method:"GET",
url:url,headers:headers||void 0,onload:handlers.onload,
onerror:handlers.onerror})
}:"undefined"!=typeof chrome&&chrome.runtime&&chrome.runtime.sendMessage?NS.http={
get:(url,handlers,headers)=>{chrome.runtime.sendMessage({
type:"ignFetch",url:url,headers:headers||void 0},response=>{
!chrome.runtime.lastError&&response&&response.ok?handlers.onload&&handlers.onload({
status:response.status,responseText:response.responseText
}):handlers.onerror&&handlers.onerror()})}}:NS.http={
get:function(url,handlers,headers){fetch(url,{method:"GET",
credentials:"omit",headers:headers||void 0
}).then(res=>res.text().then(text=>({status:res.status,
responseText:text}))).then(response=>{
handlers.onload&&handlers.onload(response)}).catch(()=>{
handlers.onerror&&handlers.onerror()})}}
}(window.IGN_METADATA_INJECTOR=window.IGN_METADATA_INJECTOR||{}),
function(NS){"use strict";const CONFIG_KEYS={
showIgnScore:"Show IGN Score",
showUserRating:"Show User Rating",
showReviewGrading:"Show Review Grading",
showReview:"Show Review Summary",
showSteamReviews:"Show Steam Reviews",
showAward:"Show IGN Award / Leaderboard",
showEsrb:"Show ESRB Rating & Descriptors",
showDeveloper:"Show Developer",
showPublisher:"Show Publisher",showGenres:"Show Genres",
showPlatforms:"Show Platforms",showFeatures:"Show Features",
showDescription:"Show Game Description",
showHltb:"Show HowLongToBeat",
showLeisure:"Show HLTB Leisure Times",
showHltbSearchFallback:"Search HowLongToBeat Link When No Data Found",highlightSexualContent:"Highlight 'Strong Sexual Content' in ESRB Description"
},CONFIG_DEFAULTS={showIgnScore:!0,showUserRating:!0,
showReviewGrading:!0,showReview:!0,showSteamReviews:!0,
showAward:!0,showEsrb:!0,showDeveloper:!1,showPublisher:!1,
showGenres:!0,showPlatforms:!0,showFeatures:!1,
showDescription:!0,showHltb:!0,showLeisure:!0,
showHltbSearchFallback:!0,highlightSexualContent:!1};function currentPlatform(){
return NS.IS_STEAM?"Steam":NS.IS_EPIC?"Epic":""}
NS.CONFIG_KEYS=CONFIG_KEYS,NS.CONFIG_DEFAULTS=CONFIG_DEFAULTS,
NS.PLATFORMS=["Steam","Epic"],
NS.getConfigFor=(key,platform)=>NS.storage.getSync(key+platform,CONFIG_DEFAULTS[key]),
NS.setConfigFor=(key,platform,value)=>NS.storage.set(key+platform,value),
NS.getConfig=key=>NS.getConfigFor(key,currentPlatform())
;const DEFAULT_SECTION_ORDER=["scores","reviewGrading","award","steamReviews","esrb","developer","publisher","genres","platforms","features","hltb","review","leisure","description"]
;NS.SECTION_LABELS={scores:"IGN Score / User Rating",
reviewGrading:"Review Grading",review:"Review Summary",
steamReviews:"Steam Reviews",award:"Leaderboard Rank",
esrb:"ESRB Rating",developer:"Developer",
publisher:"Publisher",genres:"Genres",platforms:"Platforms",
features:"Features",description:"Game Description",
hltb:"HowLongToBeat",leisure:"HLTB Leisure Time"
},NS.SECTION_CONFIG_KEYS={
scores:["showIgnScore","showUserRating"],
reviewGrading:["showReviewGrading"],review:["showReview"],
steamReviews:["showSteamReviews"],award:["showAward"],
esrb:["showEsrb"],developer:["showDeveloper"],
publisher:["showPublisher"],genres:["showGenres"],
platforms:["showPlatforms"],features:["showFeatures"],
description:["showDescription"],hltb:["showHltb"],
leisure:["showLeisure"]
},NS.DEFAULT_SECTION_ORDER=DEFAULT_SECTION_ORDER,NS.getSectionOrderFor=function(platform){
const stored=NS.storage.getSync("sectionOrder"+platform,null)
;if(!Array.isArray(stored)||0===stored.length)return[...DEFAULT_SECTION_ORDER]
;const known=stored.filter(key=>DEFAULT_SECTION_ORDER.includes(key))
;return[...known,...DEFAULT_SECTION_ORDER.filter(key=>!known.includes(key))]
},NS.setSectionOrderFor=(platform,order)=>NS.storage.set("sectionOrder"+platform,order),
NS.getSectionOrder=()=>NS.getSectionOrderFor(currentPlatform()),
NS.setSectionOrder=order=>NS.setSectionOrderFor(currentPlatform(),order),
NS.BADGE_POSITION_OPTIONS=[{value:"default",label:"Default"
},{value:"aboveTitle",label:"Above Game Title"},{
value:"belowGameMedia",label:"Below Game Media"},{
value:"abovePrice",
label:"Steam: Above Game Price | Epic: Above Game Description"
},{value:"belowLeftSidebar",label:"Bottom of Left Sidebar"
},{value:"aboveRightSidebarMetadata",
label:"Above Right Side Metadata"},{
value:"belowRightSidebarMetadata",
label:"Below Right Side Metadata"},{value:"sidebarBottom",
label:"Bottom of Right Sidebar"
}],NS.getBadgePositionFor=platform=>NS.storage.getSync("badgePosition"+platform,"default"),
NS.setBadgePositionFor=(platform,value)=>NS.storage.set("badgePosition"+platform,value),
NS.getBadgePosition=()=>NS.getBadgePositionFor(currentPlatform()),
NS.setBadgePosition=value=>NS.setBadgePositionFor(currentPlatform(),value),
NS.getSiteEnabled=platform=>NS.storage.getSync("enabled"+platform,!0),
NS.setSiteEnabled=(platform,value)=>NS.storage.set("enabled"+platform,value),
NS.isEnabledForCurrentSite=()=>NS.getSiteEnabled(currentPlatform()),
NS.getSettingsShared=()=>NS.storage.getSync("placementShared",!1),
NS.setSettingsShared=value=>NS.storage.set("placementShared",value),
NS.getEnabledPlatforms=()=>NS.PLATFORMS.filter(p=>NS.getSiteEnabled(p)),
NS.getVisiblePlatforms=()=>{
const enabled=NS.getEnabledPlatforms()
;return NS.getSettingsShared()?enabled.slice(0,1):enabled
},NS.LOCATION_OPTIONS=[{value:"inline",
label:"Inline (Default)"},...NS.BADGE_POSITION_OPTIONS]
;const DEFAULT_SECTION_LOCATIONS={hltb:"belowGameMedia",
review:"belowGameMedia",leisure:"belowGameMedia",
description:"belowGameMedia"}
;NS.getSectionLocationFor=(key,platform)=>NS.storage.getSync(key+"Location"+platform,DEFAULT_SECTION_LOCATIONS[key]||"inline"),
NS.setSectionLocationFor=(key,platform,value)=>NS.storage.set(key+"Location"+platform,value),
NS.getCombineAllFor=platform=>NS.storage.getSync("combineAll"+platform,!1),
NS.setCombineAllFor=(platform,value)=>NS.storage.set("combineAll"+platform,value),
NS.getCombineAll=()=>NS.getCombineAllFor(currentPlatform()),
NS.getSectionLocation=key=>{const platform=currentPlatform()
;return NS.getCombineAllFor(platform)?NS.getBadgePositionFor(platform):NS.getSectionLocationFor(key,platform)
},
NS.setSectionLocation=(key,value)=>NS.setSectionLocationFor(key,currentPlatform(),value),
NS.SECTION_SIZE_LIMITS={min:25,max:300,sliderMin:50,sliderMax:200,step:5,fallback:100},
NS.clampSectionSize=value=>{
const n=parseFloat(value)
;return isFinite(n)?Math.min(NS.SECTION_SIZE_LIMITS.max,Math.max(NS.SECTION_SIZE_LIMITS.min,Math.round(n))):NS.SECTION_SIZE_LIMITS.fallback
},
NS.getSectionSizeFor=(key,platform)=>{
const n=parseFloat(NS.storage.getSync(key+"Size"+platform,NS.SECTION_SIZE_LIMITS.fallback))
;return NS.clampSectionSize(n>0&&n<=5?100*n:n)
},
NS.setSectionSizeFor=(key,platform,value)=>NS.storage.set(key+"Size"+platform,NS.clampSectionSize(value)),
NS.getSectionSize=key=>NS.getSectionSizeFor(key,currentPlatform()),
NS.FONT_OPTIONS=[{value:"default",label:"Default",stack:"-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"},
{value:"page",label:"Match Page Font",stack:"inherit"},
{value:"arial",label:"Arial",stack:"Arial, Helvetica, sans-serif"},
{value:"verdana",label:"Verdana",stack:"Verdana, Geneva, sans-serif"},
{value:"tahoma",label:"Tahoma",stack:"Tahoma, Geneva, sans-serif"},
{value:"trebuchet",label:"Trebuchet MS",stack:"'Trebuchet MS', Helvetica, sans-serif"},
{value:"segoe",label:"Segoe UI",stack:"'Segoe UI', Tahoma, sans-serif"},
{value:"georgia",label:"Georgia",stack:"Georgia, 'Times New Roman', serif"},
{value:"times",label:"Times New Roman",stack:"'Times New Roman', Times, serif"},
{value:"mono",label:"Courier New",stack:"'Courier New', Courier, monospace"}],
NS.getFontFor=platform=>{
const stored=NS.storage.getSync("fontFamily"+platform,"default")
;return NS.FONT_OPTIONS.some(opt=>opt.value===stored)?stored:"default"
},
NS.setFontFor=(platform,value)=>NS.storage.set("fontFamily"+platform,value),
NS.getFontStack=()=>NS.FONT_OPTIONS.find(opt=>opt.value===NS.getFontFor(currentPlatform())).stack,
NS.getUserOverrides=()=>NS.storage.getSync("userTitleOverrides",{}),
NS.setUserOverrides=overridesObj=>NS.storage.set("userTitleOverrides",overridesObj),
NS.setUserOverride=function(title,ignUrl,hltbUrl){
const key=title.trim().toLowerCase();if(!key)return
;const all=NS.getUserOverrides();all[key]={
displayTitle:title.trim(),ignUrl:ignUrl?ignUrl.trim():"",
hltbUrl:hltbUrl?hltbUrl.trim():""},NS.setUserOverrides(all)
},NS.removeUserOverride=function(key){
const all=NS.getUserOverrides()
;delete all[key],NS.setUserOverrides(all)
},NS.getUserOverrideForTitle=title=>NS.getUserOverrides()[title.trim().toLowerCase()]||null
;const menuCommandIds={},menuLabel=key=>`${NS.getConfig(key)?"✅":"⬜"} ${CONFIG_KEYS[key]}`
;NS.registerMenuCommands=function(){
if("undefined"==typeof GM_registerMenuCommand)return
;const canUnregister="undefined"!=typeof GM_unregisterMenuCommand
;for(const key of Object.keys(CONFIG_KEYS))canUnregister&&void 0!==menuCommandIds[key]&&GM_unregisterMenuCommand(menuCommandIds[key]),
menuCommandIds[key]=GM_registerMenuCommand(menuLabel(key),()=>NS.toggleConfig(key))
},NS.toggleConfig=function(key){
const platform=currentPlatform(),newValue=!NS.getConfigFor(key,platform)
;(NS.getSettingsShared()?NS.PLATFORMS:[platform]).forEach(p=>NS.setConfigFor(key,p,newValue)),
NS.registerMenuCommands()}
}(window.IGN_METADATA_INJECTOR=window.IGN_METADATA_INJECTOR||{}),
function(NS){"use strict";const ESRB_FULL_NAMES={
e:"Everyone",everyone:"Everyone","e10+":"Everyone 10+",
"e 10+":"Everyone 10+","everyone 10+":"Everyone 10+",
t:"Teen",teen:"Teen",m:"Mature 17+",mature:"Mature 17+",
"mature 17+":"Mature 17+",ao:"Adults Only",
"adults only":"Adults Only",rp:"Rating Pending",
"rating pending":"Rating Pending"}
;NS.normalizeEsrbLabel=function(rawLabel){
if(!rawLabel)return rawLabel
;const key=rawLabel.trim().toLowerCase().replace(/^esrb:?\s*/i,"")
;return ESRB_FULL_NAMES[key]||rawLabel.trim()}
;const HLTB_LABEL_OVERRIDES={"main story":"Main",
"story + sides":"Main + Sides"}
;NS.relabelHltb=label=>HLTB_LABEL_OVERRIDES[label.toLowerCase().trim()]||label
}(window.IGN_METADATA_INJECTOR=window.IGN_METADATA_INJECTOR||{}),
function(NS){"use strict";NS.BUNDLE_TITLE_OVERRIDES={
"metal gear & metal gear 2: solid snake":[{
name:"Metal Gear",slug:"metal-gear"},{
name:"Metal Gear 2: Solid Snake",
slug:"metal-gear-2-solid-snake"}]};const TITLE_ALIASES={
"counter-strike 2":["counter-strike: global offensive","counter-strike"],
cs2:["counter-strike: global offensive"],
"overwatch 2":["overwatch"],
"ea sports fc 24":["fifa 24","fifa 23"],
"eafc 24":["fifa 24"],
"final fantasy vii remake intergrade":["final fantasy vii remake"],
"jurassic world evolution 3: rebirth expansion":["jurassic world evolution 3"],
"conan exiles enhanced: isle of siptah":["conan exiles"],
"ratchet & clank: rift apart":["ratchet and clank rift apart"],
"brütal legend":["brutal legend"],
"brutal legend":["brütal legend"],
"guilty gear xrd rev 2":["guilty gear xrd revelator 2"],
"guilty gear":["guilty gear 1998"],
"grand theft auto v":["grand theft auto 5","gta v","gta 5"],
"nioh 2 the complete edition":["nioh 2"],
"ninja gaiden 3":["ninja gaiden iii"],
"ninja gaiden 3: razor's edge":["ninja gaiden iii razor's edge"],
"ninja gaiden 3: razor's edge [ninja gaiden: master collection]":["ninja gaiden iii razor's edge"]
};NS.TITLE_ALIASES=TITLE_ALIASES,NS.IGN_URL_OVERRIDES={
"gothic 1 remake":"https://www.ign.com/games/gothic-remake",
"guild wars 2":"https://www.ign.com/games/guild-wars-2",
"guild wars 2®":"https://www.ign.com/games/guild-wars-2"
},NS.getTitleAliases=function(title){
return TITLE_ALIASES[title.toLowerCase().trim()]||[]
},NS.stripCollectionBracket=function(title){
const match=title.match(/^(.*?)\s*\[[^\]]*collection[^\]]*\]\s*$/i)
;return match?match[1].trim():null
},NS.sigmaLetterFallbackTitle=function(title){
return/[Σσς]/.test(title)?title.replace(/[Σσς](\d)/g,"S$1").replace(/[Σσς]/g,"S"):null
}
}(window.IGN_METADATA_INJECTOR=window.IGN_METADATA_INJECTOR||{}),((function (NS) {
    "use strict";
    const cleanSteamTitle = raw => raw.replace(/^Save \d+% on /i, "").replace(/^Pre-purchase /i, "").replace(/ on Steam$/i, "").trim();
    // Demo listings are separate store pages from the full game (e.g. "Ratchet & Clank: Rift Apart
    // Demo") but should still resolve to the full game's IGN/HLTB data, so "Demo" is stripped from
    // whatever title gets used for matching/display.
    const stripDemoSuffix = title => title.replace(/[\s:-]*\bdemo\b\s*$/i, "").trim();
    // Epic's storefront is a single-domain SPA - the homepage, /browse listing,
    // /news, /wishlist, /library, /achievements, etc. all share the same
    // origin as an actual game page and can still contain some <h1> (e.g. a
    // hero banner or section heading), which would otherwise get misread as a
    // game title. Real product/DLC pages and bundle pages are the only ones
    // that live under a /p/<slug> or /bundles/<slug> path (locale prefix
    // optional, e.g. /en-US/p/hades) - everything else is treated as "not a
    // game page" regardless of what's in the DOM.
    function isEpicProductPage() {
        return /\/(p|bundles)\/[^/?#]+/i.test(window.location.pathname);
    }
    NS.getGameTitle = function getGameTitle() {
        let title = null;
        if (NS.IS_STEAM) {
            const titleEl = document.getElementById("appHubAppName") || document.querySelector(".page_title_area .apphub_AppName") || document.querySelector(".app_header_content .app_name");
            if (titleEl && titleEl.textContent.trim()) title = titleEl.textContent.trim();
            if (!title) {
                const ogTitle = document.querySelector('meta[property="og:title"]');
                if (ogTitle && ogTitle.content) { const t = cleanSteamTitle(ogTitle.content.trim()); if (t) title = t; }
            }
            if (!title && document.title) { const t = cleanSteamTitle(document.title); if (t && t !== "Steam") title = t; }
        }
        if (!title && NS.IS_EPIC && isEpicProductPage()) {
            const h1El = document.querySelector("h1") || document.querySelector('[data-testid="pdp-title"]');
            if (h1El) title = h1El.textContent.trim();
        }
        return title ? stripDemoSuffix(title) : null;
    };
    NS.extractSteamReviews = function extractSteamReviews() {
        if (!NS.IS_STEAM) return [];
        const SENTIMENT_COLORS = { positive: "#66c0f4", mixed: "#e2b93d", negative: "#a34c25" };
        const results = [];
        document.querySelectorAll("#userReviews .user_reviews_summary_row").forEach(row => {
            const subtitleEl = row.querySelector(".subtitle"), summaryEl = row.querySelector(".game_review_summary");
            if (!subtitleEl || !summaryEl) return;
            const label = subtitleEl.textContent.trim().replace(/:\s*$/, ""), summaryText = summaryEl.textContent.trim();
            if (!label || !summaryText) return;
            const countEl = row.querySelector(".responsive_hidden");
            const count = countEl ? countEl.textContent.trim().replace(/[()]/g, "") : "";
            let percent = "";
            const percentMatch = (row.getAttribute("data-tooltip-html") || "").match(/(\d+)%/);
            if (percentMatch) percent = `${percentMatch[1]}%`;
            let sentiment = "mixed";
            if (/\bpositive\b/i.test(summaryEl.className)) sentiment = "positive";
            else if (/\bnegative\b/i.test(summaryEl.className)) sentiment = "negative";
            results.push({ label, summaryText, count, percent, color: SENTIMENT_COLORS[sentiment] });
        });
        return results;
    };
    NS.extractDlcBaseGameName = function extractDlcBaseGameName() {
        if (!NS.IS_STEAM) return null;
        for (const p of document.querySelectorAll(".content p, p")) {
            if (!/requires the base game/i.test(p.textContent || "")) continue;
            const link = p.querySelector('a[href*="/app/"]') || p.querySelector("a");
            const name = link ? link.textContent.trim() : "";
            if (name) return name;
        }
        return null;
    };
    NS.extractPackageItemNames = function extractPackageItemNames() {
        if (!NS.IS_STEAM) return [];
        const names = [], seen = new Set();
        document.querySelectorAll(".package_landing_page_item_list .tab_item_name").forEach(el => {
            const name = (el.textContent || "").trim(), key = name.toLowerCase();
            if (name && !seen.has(key)) { seen.add(key); names.push(name); }
        });
        return names;
    };
    // Climbs from a marker element up to the row that's a direct child of `container` — anchors to
    // real content (a testid, a link) instead of hashed/unstable classes.
    function rowUnder(container, markerEl) {
        if (!container || !markerEl) return null;
        let node = markerEl;
        while (node && node.parentElement && node.parentElement !== container) node = node.parentElement;
        return node && node.parentElement === container ? node : null;
    }
    // Epic's product page, as of the current markup (verified against a saved copy of a real page):
    //   <main> > <header><h1>title</h1>...</header>, tab nav, and a two-column row:
    //     [main column: media carousel, short description, tag rows, long description ([data-testid="ldesc"])]
    //     [sidebar wrapper > <section>: logo, ratings, price + buy buttons, metadata rows (with a <time>)]
    //   then full-width <section>s below (editions, DLC, reviews, "System Requirements", ...).
    // There is no <aside>, and none of the old data-testids (purchase-cta-button, pdp-title,
    // metadata-developer-single, about-*) exist any more. Class names are hashed CSS-module names that
    // change between deploys, so nothing here selects by class: anchors are found through tags
    // (h1/header/section/time/button), the one stable test id (ldesc), and structure (siblings/parents).
    // Every field is null when its anchor can't be found, and the caller then warns (see below).
    function findEpicLayout() {
        const main = document.querySelector("main") || document.body;
        const h1 = main.querySelector("h1") || document.querySelector("h1");
        const header = h1 ? (h1.closest("header") || h1) : null;
        const ldesc = main.querySelector('[data-testid="ldesc"]');
        const timeEl = main.querySelector("time[datetime]");
        let sidebarSection = timeEl ? timeEl.closest("section") : null;
        let sidebarWrapper = sidebarSection ? sidebarSection.parentElement : null;
        let mainColumn = sidebarWrapper ? sidebarWrapper.previousElementSibling : null;
        if (!mainColumn && ldesc) {
            // Fallback: climb from the long description to the column whose next sibling holds the sidebar.
            for (let node = ldesc; node && node.parentElement && node.parentElement !== main; node = node.parentElement) {
                const sib = node.nextElementSibling;
                if (sib && sib.querySelector("section")) { mainColumn = node; sidebarWrapper = sib; sidebarSection = sib.querySelector("section"); break; }
            }
        }
        // The release-date row's container: climb from <time> to the first ancestor whose parent has
        // several children (that ancestor is one metadata row; its parent is the list of rows).
        let metaContainer = null;
        if (timeEl && sidebarSection && sidebarSection.contains(timeEl)) {
            let row = timeEl;
            while (row.parentElement && row.parentElement !== sidebarSection && row.parentElement.children.length < 3) row = row.parentElement;
            const container = row.parentElement;
            if (container && container !== sidebarSection && sidebarSection.contains(container)) metaContainer = container;
        }
        // The price + buy-button block: the sidebar row that contains the first button in the sidebar.
        const firstSidebarButton = sidebarSection ? sidebarSection.querySelector("button") : null;
        return {
            main, header, sidebarSection, sidebarWrapper, mainColumn, metaContainer,
            carousel: mainColumn ? mainColumn.firstElementChild : null,
            descRoot: mainColumn && ldesc ? rowUnder(mainColumn, ldesc) : null,
            purchasePanel: sidebarSection && firstSidebarButton ? rowUnder(sidebarSection, firstSidebarButton) : null
        };
    }
    // Epic: anchor immediately after the whole "System Requirements" section (shared by the explicit
    // "Bottom of Left Sidebar" position and the settings gear on mobile). The heading text is
    // localized, so when it can't be matched the last full-width <section> outside the sidebar is
    // used instead (System Requirements is the last one on the page).
    function findEpicBelowSystemRequirements(layout) {
        const heading = Array.from(document.querySelectorAll("h2, h3")).find(h => /system requirements/i.test(h.textContent || ""));
        let section = heading ? heading.closest("section") : null;
        if (!section && layout.main) {
            const lowers = Array.from(layout.main.querySelectorAll("section")).filter(sec => !(layout.sidebarSection && layout.sidebarSection.contains(sec)) && !sec.parentElement.closest("section"));
            section = lowers.length ? lowers[lowers.length - 1] : null;
        }
        return section && section.parentElement ? { element: section, position: "after" } : null;
    }
    // Epic's markup changes without notice. When a Location's anchor can't be found the code falls back
    // to the top of <main> (above the game title) no matter what the setting says - so that case is
    // reported once per Location, with a dump of what the page actually contains, instead of failing
    // silently.
    const epicAnchorWarned = {};
    function warnEpicAnchorMissing(pref, layout) {
        if (epicAnchorWarned[pref]) return;
        epicAnchorWarned[pref] = true;
        const probes = ["main", "main h1", "main header", "time[datetime]", '[data-testid="ldesc"]', "section", "aside", '[role="tablist"]'];
        const found = {};
        probes.forEach(sel => { found[sel] = document.querySelectorAll(sel).length; });
        const resolved = {};
        Object.keys(layout || {}).forEach(k => { resolved[k] = !!layout[k]; });
        const testIds = Array.from(new Set(Array.from(document.querySelectorAll("[data-testid]")).map(e => e.getAttribute("data-testid")))).slice(0, 80);
        const headings = Array.from(document.querySelectorAll("h1, h2, h3")).slice(0, 25)
            .map(h => h.tagName + ": " + (h.textContent || "").trim().slice(0, 40) + (h.getAttribute("data-testid") ? " [" + h.getAttribute("data-testid") + "]" : ""));
        console.warn('[IGN Metadata Injector] Epic: no anchor found for Location "' + pref + '" - falling back to the top of the page.', { anchorsFound: found, layoutResolved: resolved, testIds, headings });
    }
    NS.getTargetInsertionPoint = function getTargetInsertionPoint(explicitPosition) {
        const pref = explicitPosition || NS.getBadgePosition();
        if (NS.IS_STEAM) {
            if (pref === "aboveTitle") { const titleArea = document.querySelector(".page_title_area.game_title_area") || document.querySelector(".page_title_area"); if (titleArea) return { element: NS.findSafeBeforeTarget(titleArea), position: "before" }; }
            if (pref === "sidebarBottom" || pref === "belowRightSidebarMetadata" || pref === "aboveRightSidebarMetadata") { const sidebar = document.querySelector(".rightcol.game_meta_data") || document.querySelector(".game_meta_data"); if (sidebar) return { element: sidebar, position: pref === "aboveRightSidebarMetadata" ? "prepend" : "append" }; }
            if (pref === "abovePrice") { const purchaseArea = document.querySelector("#game_area_purchase"); if (purchaseArea) return { element: purchaseArea, position: "before" }; }
            if (pref === "belowGameMedia") {
                const media = document.querySelector(".highlight_ctn");
                // Align width/position to .highlight_overflow (the actual clipped carousel bounds)
                // rather than .highlight_ctn itself — the outer wrapper's own measured rect runs
                // wider than the visible media, which was stretching the badge too far right.
                if (media) return { element: media, position: "after", alignTo: media.querySelector(".highlight_overflow") || media };
            }
            if (pref === "belowLeftSidebar") {
                // Anchored on "System Requirements" (.sys_req + its fade/read-more overlay share one
                // .game_page_autocollapse_ctn wrapper) — stays inside .leftcol's normal flow, so no
                // findSafeAfterTarget/alignTo needed here (unlike escaping the leftcol/rightcol row).
                const sysReq = document.querySelector(".sys_req");
                const sysReqCtn = sysReq && sysReq.closest(".game_page_autocollapse_ctn");
                if (sysReqCtn) return { element: sysReqCtn, position: "after" };
                const leftCol = document.querySelector(".leftcol.game_description_column");
                if (leftCol) return { element: NS.findSafeAfterTarget(leftCol), position: "after", alignTo: leftCol };
            }
            const headerImage = document.querySelector(".game_header_image_full") || document.querySelector(".game_header_image_ctn") || document.querySelector(".glance_ctn_responsive .game_header_image_full");
            if (headerImage) return { element: headerImage, position: "before" };
            const glanceCtn = document.querySelector(".glance_ctn_responsive") || document.querySelector(".game_meta_data");
            if (glanceCtn) return { element: glanceCtn, position: "prepend" };
            const mobileReviews = document.querySelector("#user_reviews_container") || document.querySelector(".user_reviews_filter_score") || document.querySelector(".review_histogram_rollup");
            if (mobileReviews) return { element: mobileReviews, position: "after" };
            const packageList = document.querySelector(".package_landing_page_item_list");
            if (packageList) return { element: packageList, position: "before" };
        }
        if (NS.IS_EPIC) {
            const layout = findEpicLayout();
            if (pref === "aboveTitle" && layout.header) return { element: layout.header, position: "before" };
            if (pref === "belowGameMedia" && layout.carousel) return { element: layout.carousel, position: "after" };
            // Epic's "Above Game Description" = between the tag rows and the long description.
            if (pref === "abovePrice" && layout.descRoot) return { element: layout.descRoot, position: "before" };
            if (pref === "aboveRightSidebarMetadata" && layout.metaContainer) return { element: layout.metaContainer, position: "before" };
            if (pref === "belowRightSidebarMetadata" && layout.metaContainer) return { element: layout.metaContainer, position: "after" };
            // The sidebar column is sticky-positioned, so content appended inside it only becomes visible
            // once it un-sticks, by when the page has scrolled past. Escaping to normal flow after the whole
            // row avoids that; alignTo re-aligns it visually under the sidebar's column afterward.
            if (pref === "sidebarBottom" && layout.sidebarWrapper) return { element: NS.findSafeAfterTarget(layout.sidebarWrapper), position: "after", alignTo: layout.sidebarWrapper };
            if (pref === "belowLeftSidebar") { const anchor = findEpicBelowSystemRequirements(layout); if (anchor) return anchor; }
            // "Default" = top of the right-hand sidebar column (the old <aside> prepend, on today's markup).
            if (pref === "default" && layout.sidebarWrapper) return { element: layout.sidebarWrapper, position: "prepend" };
            warnEpicAnchorMissing(pref, layout);
            if (layout.main) return { element: layout.main, position: "prepend" };
        }
        return null;
    };
})(window.IGN_METADATA_INJECTOR = window.IGN_METADATA_INJECTOR || {})),function(NS){
"use strict"
;const BADGE_STYLE='margin: 10px auto; padding: 14px 16px; background: linear-gradient(135deg, rgba(20,20,20,0.95), rgba(35,35,35,0.95)); border-radius: 8px; border-left: 5px solid #ff3e3e; box-shadow: 0 4px 15px rgba(0,0,0,0.5); width: 100%; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; clear: both; color: #ffffff; grid-column: 1 / -1;',badgeStyle=()=>`${BADGE_STYLE} font-family: ${NS.getFontStack()};`,statBlock=(value,label,valueSize="18px",valueColor="#ffffff",labelSize="8px")=>`<div style="display:flex;flex-direction:column;align-items:center;flex:1;text-align:center;"><span style="font-size:${valueSize};font-weight:bold;color:${valueColor};line-height:1.1;">${NS.escapeHtml(value)}</span><span style="font-size:${labelSize};color:#a1b0bd;text-transform:uppercase;font-weight:bold;margin-top:3px;white-space:nowrap;">${NS.escapeHtml(label)}</span></div>`,divider=(height="32px")=>`<div style="border-left:1px solid rgba(255,255,255,0.15);height:${height};"></div>`,sectionRow=(extra="")=>`border-top:1px solid rgba(255,255,255,0.15);padding-top:10px;${extra}`,gearButtonHtml=(extraStyle="")=>`<button type="button" class="ign_open_settings_gear" title="IGN Metadata Injector settings" style="background:transparent;border:none;color:#8f98a0;cursor:pointer;font-size:14px;line-height:1;padding:2px 4px;flex-shrink:0;${extraStyle}">⚙</button>`,
withSectionSize=(key,html)=>{
if(!html)return html
;const percent=NS.getSectionSize(key)
;return 100!==percent?`<div style="zoom:${percent/100};">${html}</div>`:html
}
;function buildTopRow(ignScore,userScore,ignUrl,displayName){
const showIgn=NS.getConfig("showIgnScore"),showUser=NS.getConfig("showUserRating")
;if(!showIgn&&!showUser)return""
;const scoresHtml=(showIgn?statBlock(ignScore,"IGN Score","22px","#ffffff","11px"):"")+(showIgn&&showUser?divider():"")+(showUser?statBlock(userScore,"User Rating","22px","#ffffff","11px"):"")
;return`<div style="display:flex;align-items:center;justify-content:space-between;width:100%;"><div style="display:flex;flex-direction:column;align-items:flex-start;justify-content:center;max-width:130px;overflow:hidden;"><a href="${encodeURI(ignUrl)}" target="_blank" rel="noopener noreferrer" style="font-weight:bold;color:#ff3e3e;font-size:13px;letter-spacing:0.5px;text-transform:uppercase;text-decoration:none;white-space:nowrap;">IGN Overview ↗</a><a href="${encodeURI(ignUrl)}" target="_blank" rel="noopener noreferrer" title="${NS.escapeHtml(displayName)}" style="font-size:10px;font-weight:bold;color:#b8b8b8;text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;width:100%;margin-top:2px;">${NS.escapeHtml(displayName)} ↗</a></div><div style="display:flex;align-items:center;gap:14px;">${scoresHtml}</div></div>`
}function buildMultiGameTopRow(games){
if(!games||0===games.length)return""
;const showIgn=NS.getConfig("showIgnScore"),showUser=NS.getConfig("showUserRating")
;if(!showIgn&&!showUser)return""
;const scoreCol="flex:0 0 70px;text-align:center;",headerCells=['<div style="flex:1;overflow:hidden;">IGN Overview</div>']
;return showIgn&&headerCells.push(`<div style="${scoreCol}">IGN Score</div>`),
showUser&&headerCells.push(`<div style="${scoreCol}">User Rating</div>`),
`<div style="display:flex;flex-direction:column;"><div style="display:flex;align-items:center;gap:8px;font-size:9px;color:#a1b0bd;text-transform:uppercase;font-weight:bold;letter-spacing:0.3px;padding-bottom:6px;border-bottom:1px solid rgba(255,255,255,0.12);">${headerCells.join("")}</div>${games.map(g=>{
const cells=[`<div style="flex:1;overflow:hidden;"><a href="${encodeURI(g.url)}" target="_blank" rel="noopener noreferrer" title="${NS.escapeHtml(g.name)}" style="font-weight:bold;color:#ff3e3e;font-size:12px;text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;">${NS.escapeHtml(g.name)}${g.isDedicated?" (Collection)":""} ↗</a></div>`]
;return showIgn&&cells.push(`<div style="${scoreCol}font-weight:bold;color:#ffffff;font-size:13px;">${NS.escapeHtml(g.ignScore)}</div>`),
showUser&&cells.push(`<div style="${scoreCol}font-weight:bold;color:#ffffff;font-size:13px;">${NS.escapeHtml(g.userScore)}</div>`),
`<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.05);">${cells.join("")}</div>`
}).join("")}</div>`}
function buildSteamReviewsRow(reviewsData){
if(!NS.getConfig("showSteamReviews")||!reviewsData||0===reviewsData.length)return""
;const blocks=reviewsData.map(r=>{const subParts=[]
;r.count&&subParts.push(`<span style="font-size:13px;color:#c6d4df;font-weight:bold;white-space:nowrap;">${NS.escapeHtml(r.count)}</span>`),
r.percent&&subParts.push(`<span style="font-size:13px;color:#c6d4df;font-weight:bold;white-space:nowrap;">${NS.escapeHtml(r.percent)} Positive</span>`)
;const subHtml=subParts.join(divider("12px"))
;return`<div style="display:flex;flex-direction:column;align-items:center;flex:1;gap:4px;text-align:center;"><span style="font-size:10px;color:#a1b0bd;text-transform:uppercase;font-weight:bold;letter-spacing:0.3px;white-space:nowrap;">${NS.escapeHtml(r.label)}</span><span style="font-size:14px;font-weight:bold;color:${r.color};text-transform:uppercase;letter-spacing:0.3px;">${NS.escapeHtml(r.summaryText)}</span><div style="display:flex;align-items:center;gap:8px;">${subHtml}</div></div>`
}).join(divider("48px"))
;return`<div style="${sectionRow("display:flex;align-items:flex-start;justify-content:space-around;")}">${blocks}</div>`
}function buildAwardRow(awardData){
return NS.getConfig("showAward")&&awardData?`<a href="https://www.ign.com/icons" target="_blank" rel="noopener noreferrer" style="${sectionRow("display:flex;align-items:center;justify-content:space-between;font-size:11px;text-decoration:none;")}"><span style="color:#a1b0bd;font-weight:bold;">Leaderboard Rank:</span><span style="color:#f1c40f;font-weight:bold;font-size:12px;text-transform:uppercase;letter-spacing:0.3px;">#${NS.escapeHtml(awardData.rank)} (${NS.escapeHtml(awardData.label)}) ↗</span></a>`:""
}function buildEsrbDescriptorHtml(descriptors){
const parts=descriptors.split(/\s*[,;|\n]\s*|(?<=[a-z])(?=[A-Z])/).map(p=>p.trim()).filter(Boolean),highlightSexualContent=NS.getConfig("highlightSexualContent")
;return parts.map((part,i)=>{
let text=NS.escapeHtml(part)
;return highlightSexualContent&&(text=text.replace(/(?:strong\s+)?sexual\s+content/gi,m=>`<span style="background:#ffd84d;color:#14181c;padding:1px 5px;border-radius:3px;">${m}</span>`)),
i<parts.length-1&&(text+=","),`<span style="display:inline-block;margin-right:3px;">${text}</span>`}).join(" ")}function buildEsrbRow(esrbImgSrc,esrbAlt,esrbDescriptors){
if(!NS.getConfig("showEsrb")||!esrbImgSrc&&!esrbDescriptors)return""
;const img=esrbImgSrc?`<img src="${esrbImgSrc}" alt="${NS.escapeHtml(esrbAlt)}" title="${NS.escapeHtml(esrbAlt)}" style="height:56px;border-radius:4px;flex-shrink:0;box-shadow:0 2px 5px rgba(0,0,0,0.3);" />`:"",desc=esrbDescriptors?`<span style="color:#e4e9ee;font-size:11px;line-height:1.7;margin-top:4px;letter-spacing:0.2px;">${buildEsrbDescriptorHtml(esrbDescriptors)}</span>`:"",displayAlt=NS.normalizeEsrbLabel(esrbAlt)
;return`<div style="${sectionRow("display:flex;align-items:flex-start;gap:12px;")}">${img}<div style="display:flex;flex-direction:column;justify-content:flex-start;gap:2px;flex:1;"><span style="color:#ffffff;font-size:15px;font-weight:bold;line-height:1.2;">${NS.escapeHtml(displayAlt)}</span>${desc}</div>${gearButtonHtml("margin-left:auto;")}</div>`
}function buildDevRow(developerName){
return NS.getConfig("showDeveloper")&&developerName?`<div style="${sectionRow("display:flex;align-items:center;justify-content:space-between;font-size:11px;")}"><span style="color:#a1b0bd;font-weight:bold;">Developer:</span><span style="color:#c6d4df;font-weight:bold;font-size:12px;text-transform:uppercase;letter-spacing:0.3px;" title="${NS.escapeHtml(developerName)}">${NS.escapeHtml(developerName)}</span></div>`:""
}function buildPublisherRow(publisherName){
return NS.getConfig("showPublisher")&&publisherName?`<div style="${sectionRow("display:flex;align-items:center;justify-content:space-between;font-size:11px;")}"><span style="color:#a1b0bd;font-weight:bold;">Publisher:</span><span style="color:#c6d4df;font-weight:bold;font-size:12px;text-transform:uppercase;letter-spacing:0.3px;" title="${NS.escapeHtml(publisherName)}">${NS.escapeHtml(publisherName)}</span></div>`:""
}function buildGenresRow(genres){
return NS.getConfig("showGenres")&&genres&&0!==genres.length?`<div style="${sectionRow("display:flex;align-items:center;justify-content:space-between;font-size:11px;")}"><span style="color:#a1b0bd;font-weight:bold;">Genres:</span><span style="color:#c6d4df;font-weight:bold;font-size:12px;text-align:right;">${NS.escapeHtml(genres.join(", "))}</span></div>`:""
}function buildFeaturesRow(features){
return NS.getConfig("showFeatures")&&features&&0!==features.length?`<div style="${sectionRow("display:flex;align-items:center;justify-content:space-between;font-size:11px;")}"><span style="color:#a1b0bd;font-weight:bold;">Features:</span><span style="color:#c6d4df;font-weight:bold;font-size:12px;text-align:right;">${NS.escapeHtml(features.join(", "))}</span></div>`:""
}function buildPlatformsRow(platforms){
if(!NS.getConfig("showPlatforms")||!platforms||0===platforms.length)return""
;const chips=platforms.map(p=>p.iconSrc?`<span style="display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;background:rgba(255,255,255,0.08);border-radius:5px;flex-shrink:0;" title="${NS.escapeHtml(p.name)}"><img src="${p.iconSrc}" alt="${NS.escapeHtml(p.name)}" style="height:14px;width:14px;" /></span>`:`<span style="font-size:10px;font-weight:bold;color:#c6d4df;background:rgba(255,255,255,0.08);border-radius:5px;padding:4px 6px;">${NS.escapeHtml(p.name)}</span>`).join("")
;return`<div style="${sectionRow("display:flex;align-items:center;justify-content:space-between;font-size:11px;")}"><span style="color:#a1b0bd;font-weight:bold;">Platforms:</span><span style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end;">${chips}</span></div>`
}function buildDescriptionRow(description){
return NS.getConfig("showDescription")&&description?`<div style="${sectionRow("display:flex;flex-direction:column;gap:4px;")}"><span style="color:#a1b0bd;font-size:10px;font-weight:bold;text-transform:uppercase;letter-spacing:0.5px;">Description:</span><span style="font-size:13px;line-height:1.55;color:#e4e9ee;">${NS.escapeHtml(description)}</span></div>`:""
}function buildReviewGradingRow(gradingText,gradingBadge){
if(!NS.getConfig("showReviewGrading")||!gradingText)return""
;const badge=gradingBadge?`<span style="background:#f1c40f;color:#1a1a1a;font-size:9px;font-weight:bold;text-transform:uppercase;letter-spacing:0.3px;border-radius:3px;padding:2px 6px;white-space:nowrap;">${NS.escapeHtml(gradingBadge)}</span>`:""
;return`<div style="${sectionRow("display:flex;align-items:center;justify-content:space-between;font-size:11px;")}"><span style="color:#a1b0bd;font-weight:bold;">Review Grading:</span><span style="display:flex;align-items:center;gap:8px;"><span style="color:#ffffff;font-weight:bold;font-size:12px;text-transform:uppercase;letter-spacing:0.3px;">${NS.escapeHtml(gradingText)}</span>${badge}</span></div>`
}function buildReviewRow(reviewSummary,reviewUrl){
if(!NS.getConfig("showReview")||!reviewSummary)return""
;const link=reviewUrl?`<a href="${encodeURI(reviewUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:10px;color:#ff3e3e;text-transform:uppercase;font-weight:bold;text-decoration:none;flex-shrink:0;">Full Review ↗</a>`:""
;return`<div style="${sectionRow("display:flex;flex-direction:column;gap:4px;")}"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;"><span style="color:#a1b0bd;font-size:10px;font-weight:bold;text-transform:uppercase;letter-spacing:0.5px;">Review Summary:</span>${link}</div><span style="font-size:13px;line-height:1.55;color:#e4e9ee;">${NS.escapeHtml(reviewSummary)}</span></div>`
}function buildHltbRow(hltbData,hltbUrl){
if(!NS.getConfig("showHltb"))return""
;const displayData=(hltbData||[]).filter(item=>!/all styles/i.test(item.label))
;return displayData.length>0?hltbSectionHtml("HowLongToBeat","#66c0f4",displayData,hltbUrl):NS.getConfig("showHltbSearchFallback")?function(hltbUrl){
if(!hltbUrl)return""
;const label=/\/game\//i.test(hltbUrl)?"View on HowLongToBeat":"Search on HowLongToBeat"
;return`<div style="${sectionRow("display:flex;align-items:center;justify-content:space-between;")}"><a href="${hltbUrl}" target="_blank" rel="noopener noreferrer" style="font-size:11px;color:#66c0f4;font-weight:bold;text-decoration:none;text-transform:uppercase;letter-spacing:0.3px;">${label} ↗</a>${gearButtonHtml()}</div>`
}(hltbUrl):""}
function hltbSectionHtml(title,color,data,hltbUrl){
const items=data.map(item=>statBlock(item.time,NS.relabelHltb(item.label),"16px",color,"10px")).join(divider("26px"))
;return`<div style="${sectionRow("display:flex;flex-direction:column;gap:8px;")}"><div style="display:flex;align-items:center;justify-content:space-between;"><a href="${hltbUrl}" target="_blank" rel="noopener noreferrer" style="font-size:10px;color:${color};text-transform:uppercase;font-weight:bold;text-decoration:none;">${title} ↗</a>${gearButtonHtml()}</div><div style="display:flex;align-items:center;justify-content:space-around;background:rgba(0,0,0,0.4);padding:8px 4px;border-radius:4px;">${items}</div></div>`
}
NS.buildLeisureRow=(leisureData,hltbUrl)=>NS.getConfig("showLeisure")&&leisureData&&0!==leisureData.length?withSectionSize("leisure",hltbSectionHtml("HLTB Leisure Time","#9b59b6",leisureData,hltbUrl)):""
;const resolveHltbUrl=(hltbUrl,displayName)=>hltbUrl||`https://howlongtobeat.com/?q=${encodeURIComponent(displayName)}`
;function insertAtTarget(node,targetObj){
const{element:element,position:position,alignTo:alignTo}=targetObj
;if("after"===position&&element.parentNode?element.parentNode.insertBefore(node,element.nextSibling):"before"===position&&element.parentNode?element.parentNode.insertBefore(node,element):"prepend"===position?element.prepend(node):element.appendChild(node),
!alignTo)return;const targetRect=function(el){
const rect=el.getBoundingClientRect()
;if(rect.width>0||rect.height>0)return rect
;let left=1/0,right=-1/0,top=1/0,bottom=-1/0
;return Array.from(el.children).forEach(child=>{
const r=child.getBoundingClientRect()
;0===r.width&&0===r.height||(left=Math.min(left,r.left),
right=Math.max(right,r.right),
top=Math.min(top,r.top),bottom=Math.max(bottom,r.bottom))
}),left===1/0?rect:{left:left,right:right,top:top,
bottom:bottom,width:right-left,height:bottom-top}
}(alignTo),parentRect=node.parentNode.getBoundingClientRect()
;0!==targetRect.width&&(node.style.width=targetRect.width+"px",
node.style.marginLeft=targetRect.left-parentRect.left+"px",
node.style.marginRight="auto")}
function makeCtn(className,cssText,html){
const ctn=document.createElement("div")
;return ctn.className=className,ctn.style.cssText=cssText,
ctn.innerHTML=html,ctn}function insertBadge(badgeCtn){
const targetObj=NS.getTargetInsertionPoint()
;return!!targetObj&&(insertAtTarget(badgeCtn,targetObj),!0)}
NS.renderStandalone=function(className,html,location){
if(document.querySelector("."+className)?.remove(),
!html)return
;const targetObj=NS.getTargetInsertionPoint(location)
;targetObj&&insertAtTarget(makeCtn(className,badgeStyle(),html),targetObj)
}
;const SIMPLE_SECTION_KEYS=["scores","reviewGrading","review","steamReviews","award","esrb","developer","publisher","genres","platforms","features","description","hltb"],groupClassName=loc=>"ign_group_standalone_"+loc.replace(/[^a-zA-Z0-9]/g,"")
;function clearAllGroupStandalones(){
document.querySelectorAll("[data-ign-group-standalone]").forEach(el=>el.remove())
}function renderGroupAt(loc,html){
if(document.querySelector("."+groupClassName(loc))?.remove(),
!html)return;const targetObj=NS.getTargetInsertionPoint(loc)
;if(!targetObj)return
;const ctn=makeCtn(groupClassName(loc),badgeStyle(),html)
;ctn.setAttribute("data-ign-group-standalone","1"),
insertAtTarget(ctn,targetObj)}
const orderedHtml=(order,items)=>{const htmlByKey={}
;return items.forEach(i=>{htmlByKey[i.key]=i.html
}),order.filter(k=>htmlByKey[k]).map(k=>htmlByKey[k]).join("")
};let pendingCombine=null;function placeSections(htmlByKey){
const order=NS.getSectionOrder(),groups={},inlineHtmlByKey={}
;order.filter(key=>SIMPLE_SECTION_KEYS.includes(key)).forEach(key=>{
const html=withSectionSize(key,htmlByKey[key]);if(!html)return
;const loc=NS.getSectionLocation(key)
;"inline"!==loc?(groups[loc]=groups[loc]||[]).push({key:key,
html:html}):inlineHtmlByKey[key]=html})
;const leisureLoc=NS.getSectionLocation("leisure")
;return pendingCombine="inline"!==leisureLoc&&NS.getConfig("showLeisure")?{
loc:leisureLoc,items:groups[leisureLoc]||[]
}:null,Object.keys(groups).forEach(loc=>renderGroupAt(loc,orderedHtml(order,groups[loc]))),
inlineHtmlByKey}function buildSectionHtml(map){
return NS.getSectionOrder().map(key=>map[key]||"").join("")}
NS.placeLeisureAndFinalize=function(leisureHtml,leisureLoc){
if(pendingCombine&&pendingCombine.loc===leisureLoc){
const items=pendingCombine.items.concat(leisureHtml?[{
key:"leisure",html:leisureHtml}]:[])
;pendingCombine=null,renderGroupAt(leisureLoc,orderedHtml(NS.getSectionOrder(),items))
}else pendingCombine=null,
renderGroupAt(leisureLoc,leisureHtml)
},NS.finalizeHltbStandalone=function(){pendingCombine=null
},NS.clearLeisureStandalones=function(){pendingCombine=null
},NS.renderCompleteBadge=function(ignScore,userScore,hltbData,hltbUrl,developerName,esrbImgSrc,esrbAlt,esrbDescriptors,awardData,ignUrl,fetchedGameTitle="",extra={}){
if(!NS.getTargetInsertionPoint())return null
;document.querySelector(".ign_rating_row")?.remove(),
clearAllGroupStandalones();let displayName=fetchedGameTitle
;displayName||(displayName=(ignUrl.split("/games/")[1]||"").replace(/-/g," ").replace(/\b\w/g,l=>l.toUpperCase()))
;const resolvedHltbUrl=resolveHltbUrl(hltbUrl,displayName),leisureLoc=NS.getSectionLocation("leisure"),hltbHtml=buildHltbRow(hltbData,resolvedHltbUrl),mainHtml=buildSectionHtml({
...placeSections({
scores:buildTopRow(ignScore,userScore,ignUrl,displayName),
reviewGrading:buildReviewGradingRow(extra.reviewGradingText,extra.reviewGradingBadge),
review:buildReviewRow(extra.reviewSummaryText,extra.reviewUrl),
steamReviews:buildSteamReviewsRow(NS.extractSteamReviews()),
award:buildAwardRow(awardData),
esrb:buildEsrbRow(esrbImgSrc,esrbAlt,esrbDescriptors),
developer:buildDevRow(developerName),
publisher:buildPublisherRow(extra.publisherName),
genres:buildGenresRow(extra.genres),
platforms:buildPlatformsRow(extra.platforms),
features:buildFeaturesRow(extra.features),
description:buildDescriptionRow(extra.description),
hltb:hltbHtml}),
leisure:"inline"===leisureLoc&&NS.getConfig("showLeisure")?'<div class="ign_leisure_placeholder"></div>':""
}),hasRealContent=!!mainHtml.replace(/<div class="ign_leisure_placeholder"><\/div>/g,"").trim()
;return hasRealContent&&insertBadge(makeCtn("ign_rating_row",badgeStyle(),mainHtml)),
hasRealContent||"inline"!==NS.getSectionLocation("hltb")?resolvedHltbUrl:null
},NS.renderMultiGameBadge=function(games,gameTitle){
if(!NS.getTargetInsertionPoint())return""
;document.querySelector(".ign_rating_row")?.remove(),
clearAllGroupStandalones()
;const primary=games.find(g=>g.parsed),p=primary?primary.parsed:null,resolvedHltbUrl=p?resolveHltbUrl(p.hltbUrl,gameTitle):"",leisureLoc=NS.getSectionLocation("leisure"),hltbHtml=p?buildHltbRow(p.hltbData,resolvedHltbUrl):"",mainHtml=buildSectionHtml({
...placeSections({scores:buildMultiGameTopRow(games),
reviewGrading:p?buildReviewGradingRow(p.reviewGradingText,p.reviewGradingBadge):"",
review:p?buildReviewRow(p.reviewSummaryText,p.reviewUrl):"",
steamReviews:buildSteamReviewsRow(NS.extractSteamReviews()),
award:p?buildAwardRow(p.awardData):"",
esrb:p?buildEsrbRow(p.esrbImgSrc,p.esrbAlt,p.esrbDescriptors):"",
developer:p?buildDevRow(p.developerName):"",
publisher:p?buildPublisherRow(p.publisherName):"",
genres:p?buildGenresRow(p.genres):"",
platforms:p?buildPlatformsRow(p.platforms):"",
features:p?buildFeaturesRow(p.features):"",
description:p?buildDescriptionRow(p.description):"",
hltb:hltbHtml}),
leisure:p&&"inline"===leisureLoc&&NS.getConfig("showLeisure")?'<div class="ign_leisure_placeholder"></div>':""
})
;return insertBadge(makeCtn("ign_rating_row",badgeStyle(),mainHtml)),p?resolvedHltbUrl:""
},NS.fillLeisurePlaceholder=function(html){
const placeholder=document.querySelector(".ign_leisure_placeholder")
;placeholder&&(placeholder.outerHTML=html||"")
},NS.renderEmpty=(status,targetUrl,gameTitle)=>NS.renderCompleteBadge(status,status,[],"","","","","",null,targetUrl,gameTitle),
NS.renderSettingsGearStandalone=function(){
if(document.querySelector(".ign_settings_gear_standalone"))return
;const targetObj=NS.getTargetInsertionPoint(NS.IS_EPIC&&NS.IS_MOBILE?"belowLeftSidebar":"sidebarBottom")
;targetObj&&insertAtTarget(makeCtn("ign_settings_gear_standalone","display:flex;align-items:center;justify-content:flex-end;padding:6px 2px;grid-column:1/-1;",'<button type="button" class="ign_open_settings_gear" title="IGN Metadata Injector settings" style="display:flex;align-items:center;gap:5px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.15);border-radius:6px;color:#a1b0bd;cursor:pointer;font-size:11px;font-weight:bold;text-transform:uppercase;letter-spacing:0.3px;padding:5px 10px;">⚙ Settings</button>'),targetObj)
}
}(window.IGN_METADATA_INJECTOR=window.IGN_METADATA_INJECTOR||{}),function(NS){
"use strict";let pagerPlatform=null,platformDrafts={}
;function getEffectivePlatform(){
const enabled=NS.getEnabledPlatforms()
;return 0===enabled.length?NS.PLATFORMS[0]:NS.getSettingsShared()||1===enabled.length?enabled[0]:(pagerPlatform&&enabled.includes(pagerPlatform)||(pagerPlatform=enabled[0]),
pagerPlatform)}function refreshBadgeNow(){
NS.state.lastProcessedTitle="",document.querySelector(".ign_rating_row")?.remove(),
NS.init()}NS.openSettingsPanel=function(){
const prevOverlay=document.getElementById("ign_settings_overlay"),prevPanelEl=prevOverlay?prevOverlay.querySelector("#ign_settings_body"):null,prevScrollTop=prevPanelEl?prevPanelEl.scrollTop:0,prevPlatform=prevOverlay?prevOverlay.dataset.ignPlatform:null
;prevPlatform&&(platformDrafts[prevPlatform]=function(overlay,list,platform){
if(!overlay||!list)return null
;const mapChecked=sel=>Array.from(overlay.querySelectorAll(sel)).reduce((m,el)=>(m[el.dataset.key]=el.checked,
m),{}),mapValues=sel=>Array.from(overlay.querySelectorAll(sel)).reduce((m,el)=>(m[el.id]=el.value,
m),{});return{platform:platform,
order:Array.from(list.querySelectorAll(".ign_order_item")).map(li=>li.dataset.key),
visible:mapChecked(".ign_visible_checkbox"),
separate:mapChecked(".ign_separate_checkbox"),
combineAll:overlay.querySelector("#ign_combine_all")?overlay.querySelector("#ign_combine_all").checked:null,
hltbSearchFallback:overlay.querySelector("#ign_hltb_search_fallback")?overlay.querySelector("#ign_hltb_search_fallback").checked:null,
highlightSexualContent:overlay.querySelector("#ign_highlight_sexual_content")?overlay.querySelector("#ign_highlight_sexual_content").checked:null,
locationSelects:mapValues("[data-key-location-block] select"),
sizeInputs:mapValues(".ign_size_input"),
fontFamily:overlay.querySelector("#ign_font_family")?overlay.querySelector("#ign_font_family").value:null,
positionSelects:mapValues('[id^="ign_badge_position_"]')}
}(prevOverlay,prevOverlay.querySelector("#ign_order_list"),prevPlatform)),
prevOverlay?.remove(),
document.body.insertAdjacentHTML("beforeend",function(){
const platform=getEffectivePlatform(),shared=NS.getSettingsShared(),enabledPlatforms=NS.getEnabledPlatforms(),showPager=!shared&&enabledPlatforms.length>1,enableRows=NS.PLATFORMS.map(p=>`<label class="ign_settings_toggle_row"><span>Enable on ${p}</span><span class="ign_switch"><input type="checkbox" data-site-enable="${p}" ${NS.getSiteEnabled(p)?"checked":""}><span class="ign_switch_slider"></span></span></label>`).join(""),isKeySeparate=key=>"inline"!==NS.getSectionLocationFor(key,platform),fontOptionsHtml=NS.FONT_OPTIONS.map(opt=>`<option value="${opt.value}" ${opt.value===NS.getFontFor(platform)?"selected":""}${"inherit"===opt.stack?"":` style="font-family:${opt.stack}"`}>${NS.escapeHtml(opt.label)}</option>`).join(""),
sizeControl=key=>{
const value=NS.getSectionSizeFor(key,platform),limits=NS.SECTION_SIZE_LIMITS
;return`<span class="ign_size_control" title="Size of this section (${limits.min}-${limits.max}%)"><span class="ign_size_caption">Size</span><input type="range" class="ign_size_range" min="${limits.sliderMin}" max="${limits.sliderMax}" step="${limits.step}" value="${value}"><input type="number" class="ign_size_input" id="ign_${key}_size_${platform}" data-key="${key}" min="${limits.min}" max="${limits.max}" step="1" value="${value}"><span class="ign_size_unit">%</span></span>`
},
orderRows=NS.getSectionOrderFor(platform).map(key=>`<li class="ign_order_item" draggable="true" data-key="${key}"><label class="ign_separate_checkbox_wrap"><input type="checkbox" class="ign_separate_checkbox" data-key="${key}" ${isKeySeparate(key)?"checked":""}></label><span class="ign_order_handle">⠿</span><span style="flex:1;">${NS.escapeHtml(NS.SECTION_LABELS[key]||key)}</span>${sizeControl(key)}<label class="ign_switch"><input type="checkbox" class="ign_visible_checkbox" data-key="${key}" ${(key=>(NS.SECTION_CONFIG_KEYS[key]||[]).some(ck=>NS.getConfigFor(ck,platform)))(key)?"checked":""}><span class="ign_switch_slider"></span></label></li>`).join(""),combineAllChecked=NS.getCombineAllFor(platform),userOverrides=NS.getUserOverrides(),overrideKeys=Object.keys(userOverrides),overrideRowsHtml=0===overrideKeys.length?"":overrideKeys.map(key=>{
const entry=userOverrides[key],pills=[entry.ignUrl?'<span class="ign_override_pill">IGN</span>':"",entry.hltbUrl?'<span class="ign_override_pill ign_override_pill_hltb">HLTB</span>':""].join("")
;return`<li class="ign_override_item"><span class="ign_override_item_main"><strong title="${NS.escapeHtml(entry.displayTitle||key)}">${NS.escapeHtml(entry.displayTitle||key)}</strong>${pills}</span><button class="ign_override_remove" data-key="${NS.escapeHtml(key)}" title="Remove override">✕</button></li>`
}).join("")
;return`\n            \n        <style>\n            #ign_settings_overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 999999; display: flex; align-items: center; justify-content: center; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }\n            #ign_settings_panel { background: linear-gradient(135deg, rgba(20,20,20,0.98), rgba(35,35,35,0.98)); border-radius: 10px; border-left: 5px solid #ff3e3e; box-shadow: 0 8px 30px rgba(0,0,0,0.6); width: 560px; max-width: 92vw; max-height: 85vh; display: flex; flex-direction: column; overflow: hidden; padding: 20px 22px 18px; color: #ffffff; } #ign_settings_panel h2 { margin: 0 0 4px; font-size: 16px; color: #ff3e3e; text-transform: uppercase; letter-spacing: 0.5px; }\n            #ign_settings_panel h3 { margin: 0 0 10px; font-size: 11px; color: #a1b0bd; text-transform: uppercase; letter-spacing: 0.5px; } .ign_settings_sub { font-size: 11px; color: #8f98a0; margin: 0 0 18px; }\n            #ign_settings_body { display: flex; flex-direction: column; gap: 14px; margin-top: 16px; flex: 1 1 auto; min-height: 0; overflow-y: auto; padding-right: 6px; }\n            .ign_settings_section { background: rgba(255,255,255,0.035); border: 1px solid rgba(255,255,255,0.09); border-radius: 10px; padding: 16px 18px; flex-shrink: 0; }\n            .ign_settings_section > h3:first-child { margin-top: 0; }\n            .ign_settings_toggle_row { display: flex; align-items: center; justify-content: space-between; padding: 7px 0; font-size: 12px; color: #c6d4df; border-bottom: 1px solid rgba(255,255,255,0.08); cursor: pointer; } .ign_settings_toggle_row:last-child { border-bottom: none; padding-bottom: 0; } .ign_settings_toggle_row:first-child { padding-top: 0; }\n            .ign_switch { position: relative; display: inline-block; width: 36px; height: 20px; flex-shrink: 0; margin-left: 10px; } .ign_switch input { opacity: 0; width: 0; height: 0; }\n            .ign_switch_slider { position: absolute; inset: 0; background: rgba(255,255,255,0.15); border-radius: 20px; transition: 0.2s; } .ign_switch_slider::before { content: ""; position: absolute; height: 14px; width: 14px; left: 3px; top: 3px; background: #ffffff; border-radius: 50%; transition: 0.2s; } .ign_switch input:checked + .ign_switch_slider { background: #66c0f4; } .ign_switch input:checked + .ign_switch_slider::before { transform: translateX(16px); }\n            #ign_order_list { list-style: none; margin: 0; padding: 0; } .ign_order_item { display: flex; align-items: center; gap: 8px; padding: 8px 10px; margin-bottom: 6px; background: rgba(255,255,255,0.07); border-radius: 6px; font-size: 12px; color: #c6d4df; cursor: grab; } .ign_order_item:last-child { margin-bottom: 0; } .ign_order_item.ign_drag_over { border: 1px dashed #66c0f4; } .ign_order_handle { color: #8f98a0; font-size: 14px; }\n            .ign_settings_actions { display: flex; justify-content: flex-end; gap: 10px; flex-shrink: 0; margin-top: 14px; padding-top: 14px; border-top: 1px solid rgba(255,255,255,0.1); }\n            .ign_order_list_header { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; } .ign_order_list_header h3 { margin: 0; flex: 1; text-align: center; }\n            .ign_separate_col_label { flex-shrink: 0; width: 58px; font-size: 10px; color: #a1b0bd; text-transform: uppercase; font-weight: bold; letter-spacing: 0.2px; line-height: 1.15; }\n            .ign_visible_col_label { flex-shrink: 0; width: 58px; text-align: right; font-size: 10px; color: #a1b0bd; text-transform: uppercase; font-weight: bold; letter-spacing: 0.2px; line-height: 1.15; }\n            .ign_separate_checkbox_wrap { flex-shrink: 0; display: flex; align-items: center; }\n            .ign_separate_checkbox { width: 15px; height: 15px; accent-color: #66c0f4; cursor: pointer; }\n            .ign_order_item .ign_switch { margin-left: auto; }\n            .ign_settings_actions button { border: none; border-radius: 6px; padding: 8px 16px; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.3px; cursor: pointer; } #ign_settings_save { background: #ff3e3e; color: #ffffff; } #ign_settings_cancel { background: rgba(255,255,255,0.1); color: #c6d4df; }\n            .ign_size_control { display: flex; align-items: center; gap: 6px; flex-shrink: 0; width: 150px; } .ign_size_range { flex: 1; min-width: 0; margin: 0; accent-color: #66c0f4; cursor: pointer; }\n            .ign_size_input { width: 40px; box-sizing: border-box; background: rgba(255,255,255,0.06); color: #c6d4df; border: 1px solid rgba(255,255,255,0.15); border-radius: 5px; padding: 3px 4px; font-size: 11px; text-align: right; -moz-appearance: textfield; } .ign_size_input::-webkit-outer-spin-button, .ign_size_input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; } .ign_size_unit { font-size: 11px; color: #a1b0bd; margin-left: -3px; }\n            .ign_size_col_label { flex-shrink: 0; width: 150px; margin-right: -16px; text-align: center; font-size: 10px; color: #a1b0bd; text-transform: uppercase; font-weight: bold; letter-spacing: 0.2px; line-height: 1.15; }\n            .ign_settings_toggle_row .ign_font_select { width: 190px; max-width: 190px; flex: 0 0 190px; margin-left: 10px; } .ign_font_label { white-space: nowrap; }\n            .ign_settings_select { width: 100%; background: rgba(255,255,255,0.06); color: #c6d4df; border: 1px solid rgba(255,255,255,0.15); border-radius: 6px; padding: 8px 10px; font-size: 12px; } .ign_locations_row > div { flex: 1; min-width: 200px; } .ign_locations_row { display: flex; gap: 14px; flex-wrap: wrap; }\n            #ign_override_list { list-style: none; margin: 0 0 10px; padding: 0; max-height: 160px; overflow-y: auto; }\n            .ign_key_location_block { margin-top: 14px; padding-top: 14px; border-top: 1px solid rgba(255,255,255,0.06); } .ign_key_location_block:first-of-type { margin-top: 16px; } .ign_key_location_block h3, #ign_overlay_position_heading { margin-top: 0; font-weight: bold; color: #c6d4df; font-size: 12px; text-transform: none; letter-spacing: normal; }\n            .ign_override_item { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 7px 10px; margin-bottom: 6px; background: rgba(255,255,255,0.07); border-radius: 6px; font-size: 12px; color: #c6d4df; } .ign_override_item:last-child { margin-bottom: 0; } .ign_override_item_main { display: flex; align-items: center; gap: 8px; overflow: hidden; } .ign_override_item_main strong { font-size: 12px; color: #ffffff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n            .ign_override_pill { font-size: 9px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.3px; color: #ff3e3e; border: 1px solid rgba(255,62,62,0.5); border-radius: 4px; padding: 1px 5px; flex-shrink: 0; } .ign_override_pill_hltb { color: #66c0f4; border-color: rgba(102,192,244,0.5); } .ign_override_remove { background: transparent; border: none; color: #8f98a0; cursor: pointer; font-size: 13px; padding: 2px 6px; flex-shrink: 0; } .ign_override_remove:hover { color: #ff3e3e; }\n            .ign_override_empty { font-size: 11px; color: #8f98a0; margin: 0 0 10px; } .ign_override_form { display: flex; flex-direction: column; gap: 8px; margin-top: 10px; } .ign_override_form input { background: rgba(255,255,255,0.06); color: #c6d4df; border: 1px solid rgba(255,255,255,0.15); border-radius: 6px; padding: 8px 10px; font-size: 12px; }\n            .ign_override_form button { align-self: flex-end; border: none; border-radius: 6px; padding: 7px 14px; font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.3px; cursor: pointer; background: rgba(102,192,244,0.15); color: #66c0f4; }\n            .ign_platform_pager { display: flex; align-items: center; justify-content: center; gap: 14px; margin: 12px 0 2px; }\n            .ign_pager_arrow { display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box; padding: 0; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.15); color: #c6d4df; border-radius: 6px; width: 30px; height: 30px; cursor: pointer; }\n            .ign_pager_arrow svg { display: block; }\n            .ign_pager_arrow:hover { background: rgba(255,255,255,0.12); color: #ffffff; }\n            .ign_pager_label { font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.4px; color: #ffffff; min-width: 90px; text-align: center; }\n            .ign_size_caption { display: none; }\n            @media (max-width: 600px) {\n                #ign_settings_panel { box-sizing: border-box; width: 94vw; max-width: 94vw; min-width: 0; padding: 16px 12px 14px 14px; max-height: 90vh; }\n                #ign_settings_body { padding-right: 2px; }\n                .ign_settings_section { padding: 12px; }\n                .ign_order_item { flex-wrap: wrap; row-gap: 8px; padding: 8px; }\n                .ign_order_item > span:not(.ign_order_handle):not(.ign_size_control) { min-width: 0; }\n                .ign_size_control { order: 5; flex: 1 1 100%; width: 100%; }\n                .ign_size_caption { display: inline; flex-shrink: 0; width: 30px; font-size: 10px; font-weight: bold; color: #a1b0bd; text-transform: uppercase; }\n                .ign_order_list_header { gap: 6px; }\n                .ign_order_list_header h3 { font-size: 10px; }\n                .ign_size_col_label { display: none; }\n                .ign_settings_toggle_row .ign_font_select { width: 140px; max-width: 140px; flex-basis: 140px; margin-left: 8px; }\n            }\n            #ign_settings_panel { position: relative; }\n            #ign_scroll_track { display: none; position: absolute; right: 4px; width: 20px; z-index: 2; touch-action: none; }\n            #ign_scroll_track::before { content: ""; position: absolute; top: 0; bottom: 0; left: 8px; width: 4px; border-radius: 2px; background: rgba(255,255,255,0.1); }\n            #ign_scroll_thumb { position: absolute; top: 0; left: 0; width: 100%; min-height: 44px; touch-action: none; cursor: grab; }\n            #ign_scroll_thumb::before { content: ""; position: absolute; top: 0; bottom: 0; left: 5px; right: 5px; border-radius: 5px; background: rgba(102,192,244,0.8); }\n            #ign_scroll_thumb.ign_dragging::before { background: #66c0f4; }\n            @media (pointer: coarse) {\n                #ign_settings_body { padding-right: 22px; scrollbar-width: none; }\n                #ign_settings_body::-webkit-scrollbar { display: none; }\n                #ign_scroll_track.ign_scrollable { display: block; }\n            }\n        </style>\n            <div id="ign_settings_overlay" data-ign-platform="${platform}">\n                <div id="ign_settings_panel">\n                    <h2>IGN Script Settings</h2>\n                    <p class="ign_settings_sub" style="margin-bottom:0;">Changes apply immediately on save — no page refresh needed.</p>\n                    <div id="ign_settings_body">\n                        <div class="ign_settings_section">\n                            <h3>Enable / Disable Per Site</h3>\n                            ${enableRows}\n                        </div>\n                        <div class="ign_settings_section">\n                            <h3>General</h3>\n                            <label class="ign_settings_toggle_row">\n                                <span>Search HowLongToBeat link when no data found</span>\n                                <span class="ign_switch"><input type="checkbox" id="ign_hltb_search_fallback" ${NS.getConfigFor("showHltbSearchFallback",platform)?"checked":""}><span class="ign_switch_slider"></span></span>\n                            </label>\n                            <label class="ign_settings_toggle_row">\n                                <span>Highlight "Strong Sexual Content" in ESRB description</span>\n                                <span class="ign_switch"><input type="checkbox" id="ign_highlight_sexual_content" ${NS.getConfigFor("highlightSexualContent",platform)?"checked":""}><span class="ign_switch_slider"></span></span>\n                            </label>\n                            <label class="ign_settings_toggle_row">\n                                <span class="ign_font_label">Text font</span>\n                                <select id="ign_font_family" class="ign_settings_select ign_font_select">${fontOptionsHtml}</select>\n                            </label>\n                            <label class="ign_settings_toggle_row">\n                                <span>Use the same settings for Steam and Epic</span>\n                                <span class="ign_switch"><input type="checkbox" id="ign_placement_shared" ${shared?"checked":""}><span class="ign_switch_slider"></span></span>\n                            </label>\n                            <div class="ign_platform_pager" style="${showPager?"":"display:none;"}">\n                                <button type="button" id="ign_pager_prev" class="ign_pager_arrow" aria-label="Previous platform"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg></button>\n                                <span class="ign_pager_label">${NS.escapeHtml(platform)} Settings</span>\n                                <button type="button" id="ign_pager_next" class="ign_pager_arrow" aria-label="Next platform"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg></button>\n                            </div>\n                        </div>\n                        <div class="ign_settings_section">\n                            <div class="ign_order_list_header"><span class="ign_separate_col_label">Separate Entry</span><h3>Section Order (drag to reorder)</h3><span class="ign_size_col_label">Size</span><span class="ign_visible_col_label">Visible</span></div>\n                            <ul id="ign_order_list">${orderRows}</ul>\n                            <div id="ign_order_combine_hint"></div>\n                            <label class="ign_settings_toggle_row" style="margin-top:4px;">\n                                <span>Combine all entries in one place</span>\n                                <span class="ign_switch"><input type="checkbox" id="ign_combine_all" ${combineAllChecked?"checked":""}><span class="ign_switch_slider"></span></span>\n                            </label>\n                        </div>\n                        <div class="ign_settings_section">\n                            <h3 id="ign_overlay_position_heading">Overlay Position</h3>\n                            <div class="ign_locations_row">${(()=>{
const current=NS.getBadgePositionFor(platform),opts=NS.BADGE_POSITION_OPTIONS.map(opt=>`<option value="${opt.value}" ${opt.value===current?"selected":""}>${NS.escapeHtml(opt.label)}</option>`).join("")
;return`<div><select id="ign_badge_position_${platform}" class="ign_settings_select">${opts}</select></div>`
})()}</div>\n                            <p id="ign_separate_entry_locations_heading" class="ign_settings_sub" style="margin-top:16px;margin-bottom:6px;${combineAllChecked?"display:none;":""}"><strong style="color:#c6d4df;">Separate Entry Locations:</strong></p>\n                            <div id="ign_key_locations_wrap" style="${combineAllChecked?"display:none;":""}">${NS.getSectionOrderFor(platform).filter(isKeySeparate).map(key=>{
const heading=NS.SECTION_LABELS[key]||key
;return`<div class="ign_key_location_block" data-key-location-block="${key}"><h3>${NS.escapeHtml(heading)}</h3><div class="ign_locations_row">${(key=>{
const current=NS.getSectionLocationFor(key,platform),opts=NS.LOCATION_OPTIONS.map(opt=>`<option value="${opt.value}" ${opt.value===current?"selected":""}>${NS.escapeHtml(opt.label)}</option>`).join("")
;return`<div><select id="ign_${key}_location_${platform}" class="ign_settings_select" data-key="${key}">${opts}</select></div>`
})(key)}</div></div>`
}).join("")}</div>\n                            <div id="ign_shared_location_notes" style="${combineAllChecked?"display:none;":""}"></div>\n                        </div>\n                        <div class="ign_settings_section">\n                            <h3>Per-Title Overrides</h3>\n                            <p class="ign_settings_sub" style="margin-bottom:0;">Add/Override IGN/HowLongToBeat data. Useful when no data is found. Shared between Steam and Epic.</p>\n                            ${0===overrideKeys.length?'<p class="ign_override_empty" style="margin-top:10px;">No overrides added yet.</p>':`<ul id="ign_override_list" style="margin-top:10px;">${overrideRowsHtml}</ul>`}\n                            <div class="ign_override_form">\n                                <input type="text" id="ign_override_title" placeholder="Game title, exactly as shown on the store page">\n                                <input type="text" id="ign_override_ign_url" placeholder="IGN URL (optional) — e.g. https://www.ign.com/games/some-slug">\n                                <input type="text" id="ign_override_hltb_url" placeholder="HowLongToBeat URL (optional) — e.g. https://howlongtobeat.com/game/1234">\n                                <button id="ign_override_add">Add / Update</button>\n                            </div>\n                        </div>\n                    </div>\n                    <div id="ign_scroll_track"><div id="ign_scroll_thumb"></div></div>\n                    <div class="ign_settings_actions"><button id="ign_settings_cancel">Cancel</button><button id="ign_settings_save">Save</button></div>\n                </div>\n            </div>`
}())
;const overlay=document.getElementById("ign_settings_overlay"),panelEl=document.getElementById("ign_settings_body"),list=document.getElementById("ign_order_list"),newPlatform=overlay.dataset.ignPlatform
;!function(overlay){
const body=overlay.querySelector("#ign_settings_body"),track=overlay.querySelector("#ign_scroll_track"),thumb=overlay.querySelector("#ign_scroll_thumb")
;if(!body||!track||!thumb)return
;const metrics=()=>{
const maxScroll=body.scrollHeight-body.clientHeight,thumbHeight=Math.min(body.clientHeight,Math.max(44,Math.round(body.clientHeight*body.clientHeight/body.scrollHeight)))
;return{maxScroll:maxScroll,thumbHeight:thumbHeight,maxTop:body.clientHeight-thumbHeight}
}
;let frame=0,lastLayout=""
;const update=()=>{
frame=0
;const m=metrics(),layout=`${m.maxScroll>1}|${body.offsetTop}|${body.clientHeight}|${m.thumbHeight}`
;layout!==lastLayout&&(lastLayout=layout,track.classList.toggle("ign_scrollable",m.maxScroll>1),track.style.top=body.offsetTop+"px",track.style.height=body.clientHeight+"px",thumb.style.height=m.thumbHeight+"px"),thumb.style.transform=`translateY(${m.maxScroll>0?Math.round(body.scrollTop/m.maxScroll*m.maxTop):0}px)`
},schedule=()=>{frame||(frame=requestAnimationFrame(update))}
;let dragging=!1,startY=0,startScroll=0
;thumb.addEventListener("pointerdown",e=>{
dragging=!0,startY=e.clientY,startScroll=body.scrollTop,thumb.setPointerCapture(e.pointerId),thumb.classList.add("ign_dragging"),e.preventDefault(),e.stopPropagation()
}),thumb.addEventListener("pointermove",e=>{
if(!dragging)return
;const m=metrics()
;m.maxTop>0&&(body.scrollTop=startScroll+(e.clientY-startY)*(m.maxScroll/m.maxTop))
})
;const endDrag=()=>{dragging=!1,thumb.classList.remove("ign_dragging")}
;thumb.addEventListener("pointerup",endDrag),thumb.addEventListener("pointercancel",endDrag),track.addEventListener("pointerdown",e=>{
if(e.target===thumb)return
;const m=metrics()
;m.maxTop>0&&(body.scrollTop=Math.min(1,Math.max(0,(e.clientY-track.getBoundingClientRect().top-m.thumbHeight/2)/m.maxTop))*m.maxScroll),e.preventDefault()
}),body.addEventListener("scroll",schedule,{passive:!0}),"function"==typeof ResizeObserver&&new ResizeObserver(schedule).observe(body),schedule()
}(overlay)
;!function(overlay){
overlay.querySelectorAll(".ign_size_control").forEach(control=>{
const range=control.querySelector(".ign_size_range"),input=control.querySelector(".ign_size_input"),item=control.closest(".ign_order_item")
;range.addEventListener("input",()=>{input.value=range.value}),input.addEventListener("input",()=>{
const n=parseFloat(input.value)
;isFinite(n)&&(range.value=NS.clampSectionSize(n))
}),input.addEventListener("change",()=>{input.value=NS.clampSectionSize(input.value),range.value=input.value}),control.addEventListener("mouseenter",()=>{item&&(item.draggable=!1)}),control.addEventListener("mouseleave",()=>{item&&(item.draggable=!0)})
})}(overlay)
;!function(listEl){let draggedItem=null
;listEl.querySelectorAll(".ign_order_item").forEach(item=>{
item.addEventListener("dragstart",()=>{
draggedItem=item,item.style.opacity="0.4"
}),item.addEventListener("dragend",()=>{
item.style.opacity="1",item.classList.remove("ign_drag_over")
}),item.addEventListener("dragover",e=>{
if(e.preventDefault(),!draggedItem||draggedItem===item)return
;const bounds=item.getBoundingClientRect(),isAfter=e.clientY-bounds.top>bounds.height/2
;item.parentNode.insertBefore(draggedItem,isAfter?item.nextSibling:item)
})})}(list)
;const combineAllCheckbox=overlay.querySelector("#ign_combine_all"),keyLocationsWrap=overlay.querySelector("#ign_key_locations_wrap"),separateEntryLocationsHeading=overlay.querySelector("#ign_separate_entry_locations_heading"),sharedLocationNotes=overlay.querySelector("#ign_shared_location_notes")
;function syncSharedLocationNotes(){
const hintContainer=overlay.querySelector("#ign_order_combine_hint"),notesContainer=overlay.querySelector("#ign_shared_location_notes")
;if(combineAllCheckbox&&combineAllCheckbox.checked)return hintContainer&&(hintContainer.innerHTML=""),
void(notesContainer&&(notesContainer.innerHTML=""))
;const order=Array.from(list.querySelectorAll(".ign_order_item")).map(li=>li.dataset.key),groups=function(overlay){
const byLoc={}
;return overlay.querySelectorAll("[data-key-location-block] select").forEach(sel=>{
(byLoc[sel.value]=byLoc[sel.value]||[]).push(sel.dataset.key)
}),Object.keys(byLoc).filter(loc=>"inline"!==loc&&byLoc[loc].length>1).map(loc=>({
loc:loc,keys:byLoc[loc]}))}(overlay)
;if(!groups.length)return hintContainer&&(hintContainer.innerHTML=""),
void(notesContainer&&(notesContainer.innerHTML=""))
;hintContainer&&(hintContainer.innerHTML='<p class="ign_settings_sub" style="margin-top:6px;margin-bottom:0;">Drag items above to change their combined order.</p>')
;const lines=groups.map(g=>{
const names=order.filter(k=>g.keys.includes(k)).map(k=>NS.escapeHtml(NS.SECTION_LABELS[k]||k)).join(" ; ")
;return`<strong style="color:#c6d4df;">${NS.escapeHtml((NS.LOCATION_OPTIONS.find(o=>o.value===g.loc)||{}).label||g.loc)}</strong> : ${names}`
})
;notesContainer&&(notesContainer.innerHTML=`<p class="ign_settings_sub" style="margin-top:10px;margin-bottom:0;"><strong style="color:#c6d4df;">Overlapping Locations:</strong><br><br>${lines.join("<br>")}</p>`)
}
syncSharedLocationNotes(),overlay.querySelectorAll(".ign_separate_checkbox").forEach(checkbox=>{
checkbox.addEventListener("change",()=>{
const key=checkbox.dataset.key,wrap=overlay.querySelector("#ign_key_locations_wrap")
;if(!wrap)return
;const existing=wrap.querySelector(`[data-key-location-block="${key}"]`)
;if(checkbox.checked&&!existing){
const opts=NS.LOCATION_OPTIONS.map(opt=>`<option value="${opt.value}" ${"belowGameMedia"===opt.value?"selected":""}>${NS.escapeHtml(opt.label)}</option>`).join(""),heading=NS.SECTION_LABELS[key]||key,select=`<div><select id="ign_${key}_location_${getEffectivePlatform()}" class="ign_settings_select" data-key="${key}">${opts}</select></div>`
;wrap.insertAdjacentHTML("beforeend",`<div class="ign_key_location_block" data-key-location-block="${key}"><h3>${NS.escapeHtml(heading)}</h3><div class="ign_locations_row">${select}</div></div>`),
wrap.querySelectorAll(`[data-key-location-block="${key}"] select`).forEach(sel=>sel.addEventListener("change",syncSharedLocationNotes))
}else!checkbox.checked&&existing&&existing.remove()
;syncSharedLocationNotes()})
}),overlay.querySelectorAll("[data-key-location-block] select").forEach(sel=>sel.addEventListener("change",syncSharedLocationNotes)),
list.addEventListener("dragend",syncSharedLocationNotes),
combineAllCheckbox&&combineAllCheckbox.addEventListener("change",function(){
const on=combineAllCheckbox.checked
;keyLocationsWrap&&(keyLocationsWrap.style.display=on?"none":""),
separateEntryLocationsHeading&&(separateEntryLocationsHeading.style.display=on?"none":""),
sharedLocationNotes&&(sharedLocationNotes.style.display=on?"none":""),
syncSharedLocationNotes()
}),function(overlay,list,snap,platform){
if(snap&&snap.platform===platform){
if(snap.order.forEach(key=>{
const li=list.querySelector(`.ign_order_item[data-key="${key}"]`)
;li&&list.appendChild(li)
}),Object.keys(snap.visible).forEach(key=>{
const cb=overlay.querySelector(`.ign_visible_checkbox[data-key="${key}"]`)
;cb&&(cb.checked=snap.visible[key])
}),Object.keys(snap.separate).forEach(key=>{
const cb=overlay.querySelector(`.ign_separate_checkbox[data-key="${key}"]`)
;cb&&cb.checked!==snap.separate[key]&&(cb.checked=snap.separate[key],
cb.dispatchEvent(new Event("change",{bubbles:!0})))
}),null!==snap.combineAll){
const cb=overlay.querySelector("#ign_combine_all")
;cb&&cb.checked!==snap.combineAll&&(cb.checked=snap.combineAll,
cb.dispatchEvent(new Event("change",{bubbles:!0})))}
if(null!==snap.hltbSearchFallback){
const cb=overlay.querySelector("#ign_hltb_search_fallback")
;cb&&(cb.checked=snap.hltbSearchFallback)}
Object.keys(snap.sizeInputs||{}).forEach(id=>{
const el=overlay.querySelector("#"+id)
;el&&(el.value=snap.sizeInputs[id],el.dispatchEvent(new Event("input",{bubbles:!0})))
})
;if(null!==snap.fontFamily&&void 0!==snap.fontFamily){
const sel=overlay.querySelector("#ign_font_family")
;sel&&(sel.value=snap.fontFamily)}
if(null!==snap.highlightSexualContent){
const cb=overlay.querySelector("#ign_highlight_sexual_content")
;cb&&(cb.checked=snap.highlightSexualContent)}
[snap.locationSelects,snap.positionSelects].forEach(map=>{
Object.keys(map).forEach(id=>{
const sel=overlay.querySelector("#"+id)
;sel&&(sel.value=map[id])})})}
}(overlay,list,platformDrafts[newPlatform],newPlatform),
syncSharedLocationNotes(),
panelEl&&(panelEl.scrollTop=prevScrollTop),overlay.querySelectorAll(".ign_override_remove").forEach(btn=>btn.addEventListener("click",()=>{
NS.removeUserOverride(btn.dataset.key),
refreshBadgeNow(),NS.openSettingsPanel()
})),overlay.querySelector("#ign_override_add").addEventListener("click",()=>{
const title=overlay.querySelector("#ign_override_title").value.trim(),ignUrl=overlay.querySelector("#ign_override_ign_url").value.trim(),hltbUrl=overlay.querySelector("#ign_override_hltb_url").value.trim()
;title&&(ignUrl||hltbUrl)&&(NS.setUserOverride(title,ignUrl,hltbUrl),
refreshBadgeNow(),NS.openSettingsPanel())
}),overlay.querySelector("#ign_placement_shared").addEventListener("change",e=>{
NS.setSettingsShared(e.target.checked),
NS.openSettingsPanel()})
;const pagerPrev=overlay.querySelector("#ign_pager_prev"),pagerNext=overlay.querySelector("#ign_pager_next")
;function flipPager(direction){
const enabled=NS.getEnabledPlatforms(),idx=enabled.indexOf(getEffectivePlatform())
;pagerPlatform=enabled[(idx+direction+enabled.length)%enabled.length],
NS.openSettingsPanel()}
function writeSettingsForPlatform(p,s){
Object.keys(NS.SECTION_CONFIG_KEYS).forEach(sectionKey=>{
sectionKey in s.visibleMap&&(NS.SECTION_CONFIG_KEYS[sectionKey]||[]).forEach(configKey=>NS.setConfigFor(configKey,p,s.visibleMap[sectionKey]))
}),
NS.setSectionOrderFor(p,s.order),null!==s.combineAll&&void 0!==s.combineAll&&NS.setCombineAllFor(p,s.combineAll),
null!==s.hltbSearchFallback&&void 0!==s.hltbSearchFallback&&NS.setConfigFor("showHltbSearchFallback",p,s.hltbSearchFallback),
null!==s.highlightSexualContent&&void 0!==s.highlightSexualContent&&NS.setConfigFor("highlightSexualContent",p,s.highlightSexualContent),
null!==s.fontFamily&&void 0!==s.fontFamily&&NS.setFontFor(p,s.fontFamily),
void 0!==s.positionValue&&NS.setBadgePositionFor(p,s.positionValue),
s.order.forEach(key=>{
NS.setSectionLocationFor(key,p,s.locationMap.hasOwnProperty(key)?s.locationMap[key]:"inline"),
s.sizeMap&&s.sizeMap.hasOwnProperty(key)&&NS.setSectionSizeFor(key,p,s.sizeMap[key])
})}
pagerPrev&&pagerPrev.addEventListener("click",()=>flipPager(-1)),pagerNext&&pagerNext.addEventListener("click",()=>flipPager(1)),
overlay.querySelectorAll("input[data-site-enable]").forEach(input=>input.addEventListener("change",()=>{
NS.setSiteEnabled(input.dataset.siteEnable,input.checked),
refreshBadgeNow(),NS.openSettingsPanel()
})),overlay.addEventListener("click",e=>{
e.target===overlay&&(platformDrafts={},overlay.remove())
}),overlay.querySelector("#ign_settings_cancel").addEventListener("click",()=>{
platformDrafts={},overlay.remove()
}),overlay.querySelector("#ign_settings_save").addEventListener("click",()=>{
const shared=NS.getSettingsShared(),platform=getEffectivePlatform()
;if(shared){const visibleMap={}
;list.querySelectorAll(".ign_visible_checkbox").forEach(cb=>{
visibleMap[cb.dataset.key]=cb.checked})
;const order=Array.from(list.querySelectorAll(".ign_order_item")).map(li=>li.dataset.key),combineAll=!!combineAllCheckbox&&combineAllCheckbox.checked,hltbSearchFallbackCb=overlay.querySelector("#ign_hltb_search_fallback"),hltbSearchFallback=!!hltbSearchFallbackCb&&hltbSearchFallbackCb.checked,highlightSexualContentCb=overlay.querySelector("#ign_highlight_sexual_content"),highlightSexualContent=!!highlightSexualContentCb&&highlightSexualContentCb.checked,fontSel=overlay.querySelector("#ign_font_family"),fontFamily=fontSel?fontSel.value:null,posSel=overlay.querySelector(`#ign_badge_position_${platform}`),locationMap={},sizeMap={}
;order.forEach(key=>{
const sizeSel=overlay.querySelector(`#ign_${key}_size_${platform}`)
;sizeSel&&(sizeMap[key]=sizeSel.value)
;const sel=overlay.querySelector(`#ign_${key}_location_${platform}`)
;locationMap[key]=sel?sel.value:"inline"});const s={
order:order,visibleMap:visibleMap,combineAll:combineAll,
hltbSearchFallback:hltbSearchFallback,highlightSexualContent:highlightSexualContent,fontFamily:fontFamily,
locationMap:locationMap,sizeMap:sizeMap,
positionValue:posSel?posSel.value:void 0}
;NS.PLATFORMS.forEach(p=>writeSettingsForPlatform(p,s))
}else{const visibleMap={}
;list.querySelectorAll(".ign_visible_checkbox").forEach(cb=>{
visibleMap[cb.dataset.key]=cb.checked})
;const order=Array.from(list.querySelectorAll(".ign_order_item")).map(li=>li.dataset.key),combineAll=!!combineAllCheckbox&&combineAllCheckbox.checked,hltbSearchFallbackCb=overlay.querySelector("#ign_hltb_search_fallback"),hltbSearchFallback=!!hltbSearchFallbackCb&&hltbSearchFallbackCb.checked,highlightSexualContentCb=overlay.querySelector("#ign_highlight_sexual_content"),highlightSexualContent=!!highlightSexualContentCb&&highlightSexualContentCb.checked,fontSel=overlay.querySelector("#ign_font_family"),fontFamily=fontSel?fontSel.value:null,posSel=overlay.querySelector(`#ign_badge_position_${platform}`),locationMap={},sizeMap={}
;order.forEach(key=>{
const sizeSel=overlay.querySelector(`#ign_${key}_size_${platform}`)
;sizeSel&&(sizeMap[key]=sizeSel.value)
;const sel=overlay.querySelector(`#ign_${key}_location_${platform}`)
;locationMap[key]=sel?sel.value:"inline"
}),writeSettingsForPlatform(platform,{order:order,
visibleMap:visibleMap,combineAll:combineAll,
hltbSearchFallback:hltbSearchFallback,highlightSexualContent:highlightSexualContent,fontFamily:fontFamily,
locationMap:locationMap,sizeMap:sizeMap,
positionValue:posSel?posSel.value:void 0
}),Object.keys(platformDrafts).forEach(otherPlatform=>{
if(otherPlatform===platform)return
;const snap=platformDrafts[otherPlatform];if(!snap)return
;const locMap={};snap.order.forEach(key=>{
const id=`ign_${key}_location_${otherPlatform}`
;locMap[key]=snap.locationSelects.hasOwnProperty(id)?snap.locationSelects[id]:"inline"
});const sizeMap={};snap.order.forEach(key=>{
const id=`ign_${key}_size_${otherPlatform}`
;snap.sizeInputs&&snap.sizeInputs.hasOwnProperty(id)&&(sizeMap[key]=snap.sizeInputs[id])
}),writeSettingsForPlatform(otherPlatform,{order:snap.order,
visibleMap:snap.visible,combineAll:snap.combineAll,
hltbSearchFallback:snap.hltbSearchFallback,highlightSexualContent:snap.highlightSexualContent,fontFamily:snap.fontFamily,
locationMap:locMap,sizeMap:sizeMap,
positionValue:snap.positionSelects[`ign_badge_position_${otherPlatform}`]
})})}
overlay.remove(),platformDrafts={},NS.registerMenuCommands(),refreshBadgeNow()
})},NS.openSettings=function(){
"undefined"!=typeof chrome&&chrome.runtime&&"function"==typeof chrome.runtime.openOptionsPage?chrome.runtime.openOptionsPage():NS.openSettingsPanel()
},document.addEventListener("click",e=>{
e.target.closest&&e.target.closest(".ign_open_settings_gear")&&NS.openSettings()
})
}(window.IGN_METADATA_INJECTOR=window.IGN_METADATA_INJECTOR||{}),function(NS){
"use strict"
;const EDITION_NOISE_RE=/\b(the\s+)?(ultimate|deluxe|game of the year|goty|standard|digital deluxe|complete|definitive|enhanced|remastered|remaster|director's cut|anniversary|special)\s*(edition)?\b/gi,EDITION_QUALIFIER_TEST_RE=new RegExp(EDITION_NOISE_RE.source,"i"),
BUNDLE_WORD_RE=/\b(collection|compilation|trilogy|anthology|bundle)\b/gi,
bundleWords=str=>String(str).toLowerCase().match(BUNDLE_WORD_RE)||[],
hasExtraBundleWord=(candidateName,term)=>{const wanted=bundleWords(term);return bundleWords(candidateName).some(w=>!wanted.includes(w))},STOPWORDS=new Set(["the","a","an","of","and","edition"]),ROMAN_TABLE=[[50,"l"],[40,"xl"],[10,"x"],[9,"ix"],[5,"v"],[4,"iv"],[1,"i"]]
;function toRoman(num){let n=num,result=""
;for(const[value,numeral]of ROMAN_TABLE)for(;n>=value;)result+=numeral,
n-=value;return result}const ROMAN_LOOKUP={}
;for(let n=1;n<=50;n++)ROMAN_LOOKUP[toRoman(n)]=n
;function significantTokens(name){return function(name){
return tokens=function(name){
return(str=name,str.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ß/gi,"ss").replace(/[Σσς](\d)/g,"Sigma $1").replace(/[Σσς]/g,"Sigma").replace(/Δ/g,"Delta").replace(/δ/g,"delta").replace(/Ω/g,"Omega").replace(/ω/g,"omega")).toLowerCase().replace(/[®™©]/g,"").replace(/&/g," and ").replace(EDITION_NOISE_RE," ").replace(/[^a-z0-9]+/g," ").trim()
;var str
}(name).split(" ").filter(Boolean),tokens.map(t=>ROMAN_LOOKUP.hasOwnProperty(t)?String(ROMAN_LOOKUP[t]):t)
;var tokens}(name).filter(t=>!STOPWORDS.has(t))}
const IGN_GRAPHQL_HEADERS={
"apollographql-client-name":"kraken",
"apollographql-client-version":"v0.67.0",
referer:"https://www.ign.com/reviews/games",
accept:"application/json","apollo-require-preflight":"true"}
;NS.searchAndResolveTitle=function(title,callback){
const storeYear=function(){if(!NS.IS_STEAM)return null
;const el=document.querySelector(".release_date .date"),match=(el?.textContent??"").match(/\b(19|20)\d{2}\b/)
;return match?parseInt(match[0],10):null
}(),terms=[title,...NS.getTitleAliases(title)]
;!function tryTerm(index){
if(index>=terms.length)return callback(null)
;!function(term,storeYear,callback){
!function(term,callback){const variables=JSON.stringify({
term:term,count:20,objectType:"Game"
}),extensions=JSON.stringify({persistedQuery:{version:1,
sha256Hash:"e1c2e012a21b4a98aaa618ef1b43eb0cafe9136303274a34f5d9ea4f2446e884"
}});!function(url,callback){
"undefined"!=typeof GM_xmlhttpRequest?GM_xmlhttpRequest({
method:"GET",url:url,headers:IGN_GRAPHQL_HEADERS,
onload:callback,onerror:()=>callback(null)
}):NS.http.get(url,{onload:callback,
onerror:()=>callback(null)},IGN_GRAPHQL_HEADERS)
}(`https://mollusk.apis.ign.com/graphql?operationName=SearchObjectsByName&variables=${encodeURIComponent(variables)}&extensions=${encodeURIComponent(extensions)}`,response=>{
if(!response||200!==response.status)return callback(null)
;try{
const json=JSON.parse(response.responseText),objects=json?.data?.searchObjectsByName?.objects??[]
;callback(Array.isArray(objects)?objects:[])}catch(e){
callback(null)}})}(term,results=>{
if(!results||0===results.length)return callback(null)
;const targetTokens=significantTokens(term)
;let best=null,bestScore=-1/0;if(results.forEach(obj=>{
const name=function(obj){const names=obj?.metadata?.names
;return names?(names.name||names.short||names.alt&&names.alt[0]||null)?.trim()??null:null
}(obj);if(!name||!obj.slug)return
;let score=function(targetTokens,candidateTokens,storeYear,candidateObj){
if(0===targetTokens.length||0===candidateTokens.length)return-1
;const targetSet=new Set(targetTokens),candidateSet=new Set(candidateTokens)
;let overlap=0;targetSet.forEach(t=>{
candidateSet.has(t)&&overlap++})
;const recall=overlap/targetSet.size;if(recall<.75)return-1
;const precision=overlap/candidateSet.size
;let score=2*recall*precision/(recall+precision)
;if(null!=storeYear){const ignYear=function(obj){
const dates=(obj?.objectRegions??[]).flatMap(r=>r.releases??[]).map(r=>r.date).filter(d=>"string"==typeof d&&/^\d{4}-\d{2}-\d{2}$/.test(d)).sort()
;return dates.length?parseInt(dates[0].slice(0,4),10):null
}(candidateObj)
;null!=ignYear&&(ignYear===storeYear?score+=.15:score-=EDITION_QUALIFIER_TEST_RE.test(term)&&ignYear<storeYear?Math.min(.15,.01*(storeYear-ignYear)):.15)}
return score
}(targetTokens,significantTokens(name),storeYear,obj)
;score>=0&&(EDITION_QUALIFIER_TEST_RE.test(name)||hasExtraBundleWord(name,term))&&(score-=.35),
score>bestScore&&(bestScore=score,best=obj)
}),!best||bestScore<.5)return callback(null);callback({
slug:String(best.slug).toLowerCase(),
url:`https://www.ign.com/games/${best.slug}`})})
}(terms[index],storeYear,hit=>{
if(!hit)return tryTerm(index+1)
;NS.resolveFirstWorkingUrl([hit.url],result=>callback(result))
})}(0)},NS.parseIgnPage=function(doc){
let fetchedGameTitle=""
;const h1TitleEl=doc.querySelector('h1[data-cy="object-header-display-title"]')||doc.querySelector("h1.display-title")
;h1TitleEl&&h1TitleEl.textContent.trim()&&(fetchedGameTitle=h1TitleEl.textContent.trim())
;let ignScore="N/A"
;if(doc.querySelectorAll('script[type="application/ld+json"]').forEach(script=>{
try{const data=JSON.parse(script.textContent)
;data.reviewRating?.ratingValue&&(ignScore=String(data.reviewRating.ratingValue))
}catch(e){}}),"N/A"===ignScore){
const el=doc.querySelector('[data-cy="review-score-hexagon-content-wrapper"] figcaption')
;el&&(ignScore=el.textContent.trim())}let userScore="N/A"
;const userReviewsLink=doc.querySelector('a[href*="/user-reviews"]'),ratingEl=userReviewsLink&&userReviewsLink.querySelector('[data-cy="score-rating-small"]')
;if(ratingEl&&(userScore=ratingEl.textContent.trim()),
"N/A"===userScore){
const smallScoreEls=doc.querySelectorAll('[data-cy="score-rating-small"]')
;smallScoreEls.length>0&&(userScore=smallScoreEls[smallScoreEls.length-1].textContent.trim())
}
const summaryBox=doc.querySelector('[data-cy="object-summary-box"]')||doc
;let developerName=""
;const devEl=summaryBox.querySelector('[data-cy="developers-info"] [data-cy="developerLink"]')||summaryBox.querySelector('[data-cy="developers-info"] [data-cy="producerLink"]')||summaryBox.querySelector('[data-cy="developers-info"] a')
;devEl&&devEl.textContent.trim()&&(developerName=devEl.textContent.trim())
;let publisherName=""
;const pubEl=summaryBox.querySelector('[data-cy="publishers-info"] [data-cy="publisherLink"]')||summaryBox.querySelector('[data-cy="publishers-info"] a')
;pubEl&&pubEl.textContent.trim()&&(publisherName=pubEl.textContent.trim())
;let esrbImgSrc="",esrbAlt="",esrbDescriptors=""
;const ageRatingEl=summaryBox.querySelector('a[data-cy="object-age-rating"]')
;if(ageRatingEl){const img=ageRatingEl.querySelector("img")
;img&&(esrbImgSrc=img.getAttribute("src")||"",
esrbAlt=img.getAttribute("alt")||""),
esrbAlt||(esrbAlt=ageRatingEl.getAttribute("title")||"")
;const descEl=ageRatingEl.parentElement&&ageRatingEl.parentElement.querySelector('[data-cy="content-rating-description"]')
;descEl&&(esrbDescriptors=descEl.textContent.trim())}else{
const esrbImgEl=summaryBox.querySelector('img[data-cy^="icon-esrb"]')||summaryBox.querySelector('img[alt*="ESRB:"]')
;esrbImgEl&&(esrbImgSrc=esrbImgEl.getAttribute("src"),
esrbAlt=esrbImgEl.getAttribute("alt")||"ESRB Rating")}
if(esrbAlt&&esrbAlt.includes(":")){
const[firstPart,...rest]=esrbAlt.split(":"),label=firstPart.trim(),remainder=rest.join(":").trim()
;/^esrb$/i.test(label)?esrbAlt=remainder:(esrbAlt=label,
esrbDescriptors||(esrbDescriptors=remainder))}
if(esrbAlt=NS.normalizeEsrbLabel(esrbAlt),!esrbDescriptors){
const descContainer=summaryBox.querySelector('[data-cy*="esrb-descriptors"]')||summaryBox.querySelector(".esrb-descriptors")
;descContainer&&(esrbDescriptors=descContainer.textContent.trim())
}let description=""
;const descriptionEl=summaryBox.querySelector('[data-cy="summary-info"] [data-cy="content-rating-description"]')
;descriptionEl&&(description=descriptionEl.textContent.trim())
;const genres=[]
;summaryBox.querySelectorAll('[data-cy="genres-info"] a[data-cy="genreLink"]').forEach(a=>{
const t=a.textContent.trim();t&&genres.push(t)})
;const features=[]
;summaryBox.querySelectorAll('[data-cy="features-info"] a[data-cy="featureLink"]').forEach(a=>{
const t=a.textContent.trim();t&&features.push(t)})
;const platforms=[]
;summaryBox.querySelectorAll('[data-cy="platforms-info"] a.platform-icon').forEach(a=>{
const img=a.querySelector("img"),name=a.getAttribute("title")||img&&img.getAttribute("alt")||""
;name&&platforms.push({name:name,
iconSrc:img?img.getAttribute("src"):""})})
;let reviewGradingText="",reviewGradingBadge="",reviewSummaryText="",reviewUrl=""
;const reviewRoot=doc.querySelector(".review-details")
;if(reviewRoot){
const gradingEl=reviewRoot.querySelector('[data-cy="title1"]')
;gradingEl&&(reviewGradingText=gradingEl.textContent.trim())
;const badgeEl=reviewRoot.querySelector('.tag [data-cy="caption"]')
;badgeEl&&(reviewGradingBadge=badgeEl.textContent.trim())
;const subtitleEl=reviewRoot.querySelector('[data-cy="article-subtitle"]')
;subtitleEl&&(reviewSummaryText=subtitleEl.textContent.trim())
;const reviewLinkEl=reviewRoot.querySelector('[data-cy="article-review-link"]')
;if(reviewLinkEl){
const href=reviewLinkEl.getAttribute("href")||""
;href&&(reviewUrl=/^https?:\/\//i.test(href)?href:`https://www.ign.com${href.startsWith("/")?"":"/"}${href}`)
}}let awardData=null
;const awardEl=doc.querySelector('figure[data-cy="review-score"].icon-award')||doc.querySelector('[class*="icon-award"]')
;if(awardEl){
const rankText=awardEl.querySelector("figcaption")?.textContent.trim()||"",labelType=awardEl.className.includes("icon-award-gold")?"Gold Rank":awardEl.className.includes("icon-award-silver")?"Silver Rank":awardEl.className.includes("icon-award-bronze")?"Bronze Rank":"Global Rank"
;rankText&&(awardData={rank:rankText,label:labelType})}
const hltbData=[];let hltbUrl=""
;const hltbContent=doc.querySelector('[data-cy="hl2b-content"]')||doc.querySelector(".hl2b-content")
;if(hltbContent){
hltbContent.querySelectorAll('.meta-item, [data-cy$="meta-item"]').forEach(item=>{
const timeEl=item.querySelector('.title4, [data-cy="title4"]'),captionEl=item.querySelector('.caption, [data-cy="caption"]')
;timeEl&&captionEl&&hltbData.push({
time:timeEl.textContent.trim(),
label:captionEl.textContent.trim()})})
;const hltbLinkEl=hltbContent.closest('a[href*="howlongtobeat.com"]')||hltbContent.querySelector('a[href*="howlongtobeat.com"]')
;hltbLinkEl&&(hltbUrl=hltbLinkEl.getAttribute("href"))}
if(!hltbUrl){
const anyHltbLink=doc.querySelector('a[href*="howlongtobeat.com"]')
;anyHltbLink&&(hltbUrl=anyHltbLink.getAttribute("href"))}
return hltbUrl&&!/\/game\//i.test(hltbUrl)&&(hltbUrl=""),{
fetchedGameTitle:fetchedGameTitle,ignScore:ignScore,
userScore:userScore,developerName:developerName,
publisherName:publisherName,esrbImgSrc:esrbImgSrc,
esrbAlt:esrbAlt,esrbDescriptors:esrbDescriptors,
awardData:awardData,hltbData:hltbData,hltbUrl:hltbUrl,
description:description,genres:genres,features:features,
platforms:platforms,reviewGradingText:reviewGradingText,
reviewGradingBadge:reviewGradingBadge,
reviewSummaryText:reviewSummaryText,reviewUrl:reviewUrl}
},NS.resolveFirstWorkingUrl=function(candidateUrls,callback){
!function tryNext(index){
if(index>=candidateUrls.length)return callback(null)
;const url=candidateUrls[index];NS.http.get(url,{
onload:function(response){
if(200!==response.status)return tryNext(index+1)
;let parsed=null;try{
parsed=NS.parseIgnPage((new DOMParser).parseFromString(response.responseText,"text/html"))
}catch(e){parsed=null}callback({url:url,parsed:parsed})},
onerror:function(){tryNext(index+1)}})}(0)
},NS.gameEntryFromResult=function(result,fallbackName){
const p=result.parsed;return{
name:p&&p.fetchedGameTitle||fallbackName,url:result.url,
ignScore:p?p.ignScore:"N/A",userScore:p?p.userScore:"N/A",
parsed:p}}
}(window.IGN_METADATA_INJECTOR=window.IGN_METADATA_INJECTOR||{}),((function (NS) {
    "use strict";
    NS.IGN_SOURCE_OVERRIDES = { "final fantasy vii remake intergrade": "https://www.ign.com/games/final-fantasy-vii-remake" };
    NS.HLTB_DIRECT_URL_OVERRIDES = {
        "ninja gaiden 3: razor's edge": "https://howlongtobeat.com/game/6623",
        "ninja gaiden 3: razor's edge [ninja gaiden: master collection]": "https://howlongtobeat.com/game/6623",
        "kingdom hearts -hd 1.5+2.5 remix-": "https://howlongtobeat.com/game/42802",
        "schrodinger's cat burglar": "https://howlongtobeat.com/game/184497",
        "gothic 1 remake": "https://howlongtobeat.com/game/92900",
        "the relic: first guardian": "https://howlongtobeat.com/game/151982"
    };
    NS.fetchHltbOverride = function fetchHltbOverride(url, callback) {
        const empty = () => callback({ hltbData: [], hltbUrl: "" });
        NS.http.get(url, {
            onload: function (response) {
                if (response.status !== 200) return empty();
                try {
                    const p = NS.parseIgnPage(new DOMParser().parseFromString(response.responseText, "text/html"));
                    callback({ hltbData: p.hltbData, hltbUrl: p.hltbUrl });
                } catch (e) { empty(); }
            },
            onerror: empty
        });
    };
    // HLTB's table class names are CSS-module hashes (currently "M5Fuva_game_main_table", previously
    // "GameTimeTable_game_main_table__...") that change between deploys, so the table is found by what
    // it CONTAINS - a header cell with the wanted column name - never by class. The platform table on
    // the same page has no Average/Leisure header, so it is skipped automatically; with several
    // single/co-op/versus tables the first one that has the column wins, as before.
    function parseHltbTableColumn(doc, columnName) {
        const want = columnName.toLowerCase();
        for (const table of doc.querySelectorAll("table")) {
            const headerCells = Array.from(table.querySelectorAll("thead td, thead th")).map(td => td.textContent.trim().toLowerCase());
            const colIndex = headerCells.indexOf(want);
            if (colIndex === -1) continue;
            const results = [];
            table.querySelectorAll("tbody tr").forEach(row => {
                const cells = row.querySelectorAll("td");
                if (cells.length <= colIndex) return;
                const label = cells[0].textContent.trim();
                if (!label || /all\s*playstyles/i.test(label)) return;
                const time = cells[colIndex].textContent.trim();
                if (time) results.push({ label, time });
            });
            if (results.length) return results;
        }
        return [];
    }
    // Fallback when the visible table can't be parsed at all: the same numbers are in the page's
    // Next.js data (#__NEXT_DATA__ -> props.pageProps.game.data.game[0]) in seconds. Checked against
    // a real HLTB page: Average=comp_*_avg, Median=comp_*_med, Rushed=comp_*_l, Leisure=comp_*_h, and
    // HLTB shows whole minutes (floor), e.g. comp_main_h 29132s -> "8h 5m", comp_plus_h 39741s -> "11h 2m".
    const HLTB_JSON_SUFFIX = { average: "avg", median: "med", rushed: "l", leisure: "h" };
    function formatHltbSeconds(sec) {
        const totalMin = Math.floor(sec / 60), h = Math.floor(totalMin / 60), m = totalMin % 60;
        return h ? (m ? h + "h " + m + "m" : h + "h") : m + "m";
    }
    function parseHltbNextData(doc, columnName) {
        const suffix = HLTB_JSON_SUFFIX[columnName.toLowerCase()], script = doc.getElementById("__NEXT_DATA__");
        if (!suffix || !script) return [];
        let game;
        try { game = JSON.parse(script.textContent).props.pageProps.game.data.game[0]; } catch (e) { return []; }
        if (!game) return [];
        return [["Main Story", "comp_main"], ["Main + Sides", "comp_plus"], ["Completionist", "comp_100"]]
            .map(([label, key]) => ({ label, seconds: Number(game[key + "_" + suffix]) }))
            .filter(r => r.seconds > 0)
            .map(r => ({ label: r.label, time: formatHltbSeconds(r.seconds) }));
    }
    function parseHltbColumn(doc, columnName) {
        const rows = parseHltbTableColumn(doc, columnName);
        return rows.length ? rows : parseHltbNextData(doc, columnName);
    }
    NS.fetchHltbDirect = function fetchHltbDirect(url, callback) {
        const empty = () => callback({ hltbData: [], hltbUrl: url });
        NS.http.get(url, {
            onload: function (response) {
                if (response.status !== 200) return empty();
                try {
                    const doc = new DOMParser().parseFromString(response.responseText, "text/html");
                    callback({ hltbData: parseHltbColumn(doc, "average"), hltbUrl: url });
                } catch (e) { empty(); }
            },
            onerror: empty
        });
    };
    // Leisure Time is the only HLTB value scraped from HowLongToBeat's own game page (everything else
    // comes from IGN's page), so when HLTB changes its markup or blocks the request it used to fail
    // completely silently - every path just returned []. Each failure mode now says which one it was
    // in the console (prefixed so it's easy to filter), including a short description of what the
    // response actually contained, so a markup change can be fixed against the real page.
    const LEISURE_LOG = "[IGN Metadata Injector] HLTB Leisure Time:";
    function describeHltbDoc(doc, responseText) {
        return {
            responseLength: (responseText || "").length,
            pageTitle: (doc.title || "").slice(0, 80),
            hasNextData: !!doc.getElementById("__NEXT_DATA__"),
            tables: Array.from(doc.querySelectorAll("table")).slice(0, 6).map(t => ({
                className: String(t.className).slice(0, 80),
                headers: Array.from(t.querySelectorAll("thead td, thead th")).map(c => c.textContent.trim()),
                bodyRows: t.querySelectorAll("tbody tr").length
            }))
        };
    }
    NS.fetchHltbLeisure = function fetchHltbLeisure(hltbUrl, callback) {
        if (!hltbUrl || !/howlongtobeat\.com/i.test(hltbUrl)) return callback([]);
        const watchdog = setTimeout(() => console.warn(LEISURE_LOG, "no response after 20s from", hltbUrl), 20000);
        NS.http.get(hltbUrl, {
            onload: function (response) {
                clearTimeout(watchdog);
                if (response.status !== 200) { console.warn(LEISURE_LOG, "HTTP " + response.status + " from", hltbUrl, "(HowLongToBeat refused or redirected the request)"); return callback([]); }
                let rows = [];
                try {
                    const doc = new DOMParser().parseFromString(response.responseText, "text/html");
                    rows = parseHltbColumn(doc, "leisure");
                    if (!rows.length) console.warn(LEISURE_LOG, "page fetched OK but no \"Leisure\" column could be parsed from", hltbUrl, describeHltbDoc(doc, response.responseText));
                } catch (e) { console.warn(LEISURE_LOG, "error while parsing", hltbUrl, e); rows = []; }
                callback(rows);
            },
            onerror: err => { clearTimeout(watchdog); console.warn(LEISURE_LOG, "request failed for", hltbUrl, "(blocked by Tampermonkey @connect permission, network error, or HowLongToBeat bot protection?)", err); callback([]); }
        });
    };
})(window.IGN_METADATA_INJECTOR = window.IGN_METADATA_INJECTOR || {})),
function(NS){"use strict"
;function attachLeisureSection(resolvedHltbUrl){
const leisureLoc=NS.getSectionLocation("leisure")
;resolvedHltbUrl&&NS.getConfig("showLeisure")?NS.fetchHltbLeisure(resolvedHltbUrl,leisureData=>{
const html=NS.buildLeisureRow(leisureData,resolvedHltbUrl)
;"inline"===leisureLoc?(NS.fillLeisurePlaceholder(html),
NS.clearLeisureStandalones()):NS.placeLeisureAndFinalize(html,leisureLoc)
}):NS.finalizeHltbStandalone()}
function resolveGameByTitle(title,callback){
NS.searchAndResolveTitle(title,result=>callback(result))}
function fetchPackageItems(names,originalTitle,dedicatedEntry){
const results=new Array(names.length).fill(null)
;let remaining=names.length
;if(0===names.length)return dedicatedEntry?attachLeisureSection(NS.renderMultiGameBadge([dedicatedEntry],originalTitle)):NS.renderEmpty("N/A","https://www.ign.com",originalTitle),
void(NS.state.isFetching=!1);names.forEach((name,index)=>{
resolveGameByTitle(name,result=>{
if(results[index]=result?NS.gameEntryFromResult(result,name):null,
0!==--remaining)return
;const found=results.filter(Boolean),deduped=dedicatedEntry?found.filter(g=>g.url!==dedicatedEntry.url):found,combined=dedicatedEntry?[dedicatedEntry,...deduped]:deduped
;0===combined.length?NS.renderEmpty("N/A","https://www.ign.com",originalTitle):attachLeisureSection(NS.renderMultiGameBadge(combined,originalTitle)),
NS.state.isFetching=!1})})}
function renderResolvedGame(result,gameTitle,fallbackUrl){
const{url:targetUrl,parsed:p}=result
;if(!p)return NS.renderEmpty("N/A",targetUrl||fallbackUrl,gameTitle),
void(NS.state.isFetching=!1)
;const packageNames=NS.extractPackageItemNames()
;if(packageNames.length>=2){
const dedicatedEntry=NS.gameEntryFromResult(result,p.fetchedGameTitle||gameTitle)
;return dedicatedEntry.isDedicated=!0,
fetchPackageItems(packageNames,gameTitle,dedicatedEntry)}
const finishRender=(hltbData,hltbUrl)=>{
const resolvedHltbUrl=NS.renderCompleteBadge(p.ignScore,p.userScore,hltbData,hltbUrl,p.developerName,p.esrbImgSrc,p.esrbAlt,p.esrbDescriptors,p.awardData,targetUrl,p.fetchedGameTitle,{
description:p.description,genres:p.genres,
platforms:p.platforms,publisherName:p.publisherName,
features:p.features,reviewGradingText:p.reviewGradingText,
reviewGradingBadge:p.reviewGradingBadge,
reviewSummaryText:p.reviewSummaryText,reviewUrl:p.reviewUrl
})
;NS.state.isFetching=!1,attachLeisureSection(resolvedHltbUrl)
},lookupKey=gameTitle.toLowerCase().trim(),userOverride=NS.getUserOverrideForTitle(gameTitle),directHltbUrl=userOverride&&userOverride.hltbUrl||NS.HLTB_DIRECT_URL_OVERRIDES[lookupKey],overrideUrl=NS.IGN_SOURCE_OVERRIDES[lookupKey]
;directHltbUrl?NS.fetchHltbDirect(directHltbUrl,r=>finishRender(r.hltbData,r.hltbUrl)):overrideUrl?NS.fetchHltbOverride(overrideUrl,r=>finishRender(r.hltbData,r.hltbUrl)):finishRender(p.hltbData,p.hltbUrl)
}function ignSearchFallbackUrl(title){
return`https://www.ign.com/search?q=${title.trim()}`}
function fetchSingleGame(gameTitle,isFallback,onExhausted){
const userOverride=NS.getUserOverrideForTitle(gameTitle)
;function searchAndRender(){
resolveGameByTitle(gameTitle,result=>{
if(result)return renderResolvedGame(result,gameTitle,ignSearchFallbackUrl(gameTitle))
;if(!isFallback){
const baseGameName=NS.extractDlcBaseGameName()
;if(baseGameName&&baseGameName.toLowerCase().trim()!==gameTitle.toLowerCase().trim())return NS.fetchIGNData(baseGameName,{
isFallback:!0,onExhausted:onExhausted})}!function(){
if(/collection/i.test(gameTitle)){
const packageNames=NS.extractPackageItemNames()
;if(packageNames.length>=2)return fetchPackageItems(packageNames,gameTitle,null)
}if(onExhausted)return onExhausted()
;NS.renderEmpty("N/A",ignSearchFallbackUrl(gameTitle),gameTitle),
NS.state.isFetching=!1}()})}
const pinnedIgnUrl=userOverride&&userOverride.ignUrl||NS.IGN_URL_OVERRIDES[gameTitle.toLowerCase().trim()]
;pinnedIgnUrl?NS.resolveFirstWorkingUrl([pinnedIgnUrl],result=>{
if(result)return renderResolvedGame(result,gameTitle,pinnedIgnUrl)
;searchAndRender()}):searchAndRender()}
NS.fetchIGNData=function(gameTitle,options={}){
NS.state.isFetching=!0
;const isFallback=!!options.isFallback,bundle=NS.BUNDLE_TITLE_OVERRIDES[gameTitle.toLowerCase().trim()]
;return bundle?function(bundle,gameTitle){const results=[]
;!function fetchNext(index){
if(index>=bundle.length)return attachLeisureSection(NS.renderMultiGameBadge(results,gameTitle)),
void(NS.state.isFetching=!1)
;const entry=bundle[index],url=`https://www.ign.com/games/${entry.slug}`,push=parsed=>{
results.push({name:entry.name,url:url,
ignScore:parsed?parsed.ignScore:"N/A",
userScore:parsed?parsed.userScore:"N/A",parsed:parsed
}),fetchNext(index+1)};NS.http.get(url,{
onload:function(response){let parsed=null
;if(200===response.status)try{
parsed=NS.parseIgnPage((new DOMParser).parseFromString(response.responseText,"text/html"))
}catch(e){parsed=null}push(parsed)},onerror:()=>push(null)})
}(0)
}(bundle,gameTitle):!isFallback&&gameTitle.includes("+")?function(gameTitle,callback){
const plusIndex=gameTitle.indexOf("+")
;if(-1===plusIndex)return callback(!1)
;const leftPart=gameTitle.slice(0,plusIndex).trim(),rightPart=gameTitle.slice(plusIndex+1).replace(/\(\s*dlc\s*\)/gi,"").trim()
;if(!leftPart||!rightPart)return callback(!1)
;const mergedTitle=`${leftPart} ${rightPart}`.replace(/\s+/g," ").trim()
;let leftResult,mergedResult,leftDone=!1,mergedDone=!1
;function maybeFinish(){
if(leftDone&&mergedDone)if(leftResult&&mergedResult&&leftResult.url!==mergedResult.url){
const games=[NS.gameEntryFromResult(leftResult,leftPart),NS.gameEntryFromResult(mergedResult,mergedTitle)]
;attachLeisureSection(NS.renderMultiGameBadge(games,gameTitle)),
NS.state.isFetching=!1,callback(!0)}else callback(!1)}
resolveGameByTitle(leftPart,r=>{
leftResult=r,leftDone=!0,maybeFinish()
}),resolveGameByTitle(mergedTitle,r=>{
mergedResult=r,mergedDone=!0,maybeFinish()})
}(gameTitle,handled=>{
handled||fetchSingleGame(gameTitle,isFallback,options.onExhausted)
}):void fetchSingleGame(gameTitle,isFallback,options.onExhausted)
}
}(window.IGN_METADATA_INJECTOR=window.IGN_METADATA_INJECTOR||{}),function(NS){
"use strict";NS.init=function(){
const title=NS.getGameTitle()
;if(!title)return document.querySelector(".ign_rating_row")?.remove(),
document.querySelector(".ign_settings_gear_standalone")?.remove(),
void(NS.state.lastProcessedTitle="")
;if(NS.renderSettingsGearStandalone(),!NS.isEnabledForCurrentSite())return
;if(title!==NS.state.lastProcessedTitle&&(NS.state.lastProcessedTitle=title,
document.querySelector(".ign_rating_row")?.remove()),
document.querySelector(".ign_rating_row")||NS.state.isFetching)return
;const titleAttempts=[],strippedTitle=NS.stripCollectionBracket(title)
;strippedTitle&&titleAttempts.push(strippedTitle),
titleAttempts.push(title)
;const sigmaFallback=NS.sigmaLetterFallbackTitle(strippedTitle||title)
;var titles
;sigmaFallback&&titleAttempts.push(sigmaFallback),titles=titleAttempts,
function attempt(index){if(index>=titles.length)return
;const isLast=index===titles.length-1
;NS.fetchIGNData(titles[index],{
onExhausted:isLast?null:()=>attempt(index+1)})}(0)
},NS.storage.ready.then(()=>{
NS.registerMenuCommands(),"undefined"!=typeof GM_registerMenuCommand&&GM_registerMenuCommand("⚙️ Open Settings Panel",NS.openSettings),
"loading"===document.readyState?document.addEventListener("DOMContentLoaded",NS.init):NS.init(),
new MutationObserver(mutations=>{
const isOwnElement=node=>1===node.nodeType&&node.className&&String(node.className).startsWith("ign_")||node.id&&String(node.id).startsWith("ign_")
;mutations.some(m=>Array.from(m.addedNodes).some(n=>!isOwnElement(n))||Array.from(m.removedNodes).some(n=>!isOwnElement(n)))&&(clearTimeout(NS.state.debounceTimer),
NS.state.debounceTimer=setTimeout(NS.init,250))
}).observe(document.body,{childList:!0,subtree:!0})})
}(window.IGN_METADATA_INJECTOR=window.IGN_METADATA_INJECTOR||{});
