/**
 * Background worker: on first install only, open the full tracker so the
 * Drill Sergeant's Getting started tour runs. Needs no permissions.
 */
chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === 'install') chrome.tabs.create({ url: chrome.runtime.getURL('tracker.html') });
});
