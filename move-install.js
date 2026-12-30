(() => {
  const button = document.getElementById('move-install');
  const help = document.getElementById('move-install-help');
  const status = document.getElementById('move-install-status');
  let deferredPrompt = null;
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  function showHelp(open) {
    help.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
  }
  function installed() {
    deferredPrompt = null;
    showHelp(false);
    button.hidden = true;
    status.textContent = 'Move & Flow ist als App geöffnet oder installiert.';
  }
  if (isStandalone()) installed();
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    if (!isStandalone()) deferredPrompt = event;
  });
  window.addEventListener('appinstalled', installed);
  button.addEventListener('click', async () => {
    if (!deferredPrompt) {
      showHelp(help.hidden);
      return;
    }
    const prompt = deferredPrompt;
    deferredPrompt = null;
    button.disabled = true;
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === 'accepted') installed();
      else status.textContent = 'Installation abgebrochen. Du kannst es über das Browsermenü erneut versuchen.';
    } catch {
      showHelp(true);
      status.textContent = 'Der Installationsdialog ist gerade nicht verfügbar.';
    } finally {
      button.disabled = false;
    }
  });
  // No offline cache and no access changes: only the browser installation shell.
  if ('serviceWorker' in navigator && window.isSecureContext)
    navigator.serviceWorker.register('./move-install-sw.js', {scope:'./'}).catch(() => {});
})();
