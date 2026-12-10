(() => {
  let settings = { ...FOCUS_DEFAULTS };
  let scheduled = false;
  let settingsLoaded = false;
  const root = document.documentElement;

  function apply() {
    scheduled = false;
    for (const key of Object.keys(FOCUS_DEFAULTS)) {
      root.toggleAttribute(`data-sts-${key}`, settings.enabled && settings[key]);
    }
    const home = location.pathname === '/';
    root.toggleAttribute('data-sts-home-page', home);
    if (settingsLoaded && settings.enabled && settings.shorts && /^\/shorts(?:\/|$)/.test(location.pathname)) {
      document.querySelectorAll('video').forEach(video => video.pause());
      location.replace('/');
      return;
    }
    const showMessage = settings.enabled && settings.home && home;
    let message = document.getElementById('sts-home-message');
    if (showMessage && document.body && !message) {
      message = document.createElement('aside');
      message.id = 'sts-home-message';
      const title = document.createElement('h1');
      title.textContent = 'What did you come to learn?';
      const text = document.createElement('p');
      text.textContent = 'Search above, open a saved link, or visit your subscriptions. Your attention is yours.';
      message.append(title, text);
      document.body.append(message);
    }
    if (message) message.hidden = !showMessage;
    if (settings.enabled && settings.autoplay) {
      // Use YouTube's own control so its actual autoplay state changes.
      const button = document.querySelector('.ytp-autonav-toggle-button[aria-checked="true"]');
      button?.click();
      const overlay = document.querySelector('.ytp-upnext.ytp-player-content:not([hidden]) .ytp-upnext-cancel-button');
      if (overlay && overlay.getClientRects().length) overlay.click();
    }
  }

  function schedule() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(apply);
    }
  }

  apply();
  chrome.storage.local.get(FOCUS_DEFAULTS).then(saved => {
    settings = { ...FOCUS_DEFAULTS, ...saved };
    settingsLoaded = true;
    schedule();
  }).catch(error => console.warn('Stop the Scroll: could not load settings', error));
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    for (const key of Object.keys(FOCUS_DEFAULTS)) {
      if (key in changes) settings[key] = changes[key].newValue ?? FOCUS_DEFAULTS[key];
    }
    schedule();
  });
  new MutationObserver(schedule).observe(root, {
    childList: true, subtree: true, attributes: true,
    attributeFilter: ['aria-checked']
  });
  document.addEventListener('yt-navigate-finish', schedule);
  window.addEventListener('popstate', schedule);
})();
