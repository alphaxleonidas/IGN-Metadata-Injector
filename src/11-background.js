chrome.action.onClicked.addListener(() => {
    chrome.runtime.openOptionsPage();
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (!message || message.type !== "ignFetch" || typeof message.url !== "string") return false;
    fetch(message.url, { method: "GET", credentials: "omit", headers: message.headers || undefined })
        .then(res => res.text().then(text => sendResponse({ ok: true, status: res.status, responseText: text })))
        .catch(() => sendResponse({ ok: false }));
    return true;
});
