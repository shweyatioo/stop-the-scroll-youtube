(async () => {
  const status = document.getElementById('status');
  const controls = document.getElementById('controls');
  const inputs = Object.keys(FOCUS_DEFAULTS).map(key => document.getElementById(key));
  inputs.forEach(input => { input.disabled = true; });
  try {
    const settings = await chrome.storage.local.get(FOCUS_DEFAULTS);
    inputs.forEach(input => { input.checked = settings[input.id]; input.disabled = false; });
    controls.disabled = !settings.enabled;
    status.textContent = 'Ready. Changes save automatically.';
  } catch {
    status.textContent = 'Could not load settings. Close and reopen this popup.';
    return;
  }
  inputs.forEach(input => input.addEventListener('change', async () => {
    const value = input.checked;
    input.disabled = true;
    try {
      await chrome.storage.local.set({ [input.id]: value });
      if (input.id === 'enabled') controls.disabled = !value;
      status.textContent = 'Saved.';
    } catch {
      input.checked = !value;
      status.textContent = 'Could not save. Please try again.';
    } finally {
      input.disabled = false;
    }
  }));
})();
