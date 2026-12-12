(() => {
  const status = document.getElementById('pwa-status');
  const install = document.getElementById('install-app');
  const dialog = document.getElementById('install-dialog');
  const context = document.getElementById('install-context');
  const nativeInstall = document.getElementById('native-install');
  const standalone = window.matchMedia('(display-mode: standalone)');
  const supported = window.isSecureContext && ['https:', 'http:'].includes(location.protocol) && 'serviceWorker' in navigator;
  let deferredPrompt = null;
  let offlineReady = false;
  let updateWaiting = false;
  let registrationFailed = false;
  let installedThisVisit = false;

  function installed() { return installedThisVisit || standalone.matches || navigator.standalone === true; }
  function render() {
    install.hidden = installed();
    nativeInstall.hidden = !deferredPrompt || installed();
    if (!supported) {
      status.textContent = 'Za instalaciju i rad bez interneta otvorite aplikaciju preko HTTPS adrese.';
    } else if (updateWaiting) {
      status.textContent = 'Nova verzija je spremna. Posle vežbe zatvorite sve prozore aplikacije i ponovo je otvorite.';
    } else if (offlineReady) {
      status.textContent = navigator.onLine ? 'Spremna za rad bez interneta. Rezultati ostaju na ovom uređaju.' : 'Nema interneta. Vežbanje i čuvanje rezultata rade na ovom uređaju.';
    } else if (registrationFailed) {
      status.textContent = 'Aplikacija radi, ali priprema za rad bez interneta nije uspela. Pokušajte ponovo osvežavanjem uz internet.';
    } else {
      status.textContent = 'Pripremamo aplikaciju za rad bez interneta…';
    }
  }

  install.addEventListener('click', () => {
    context.textContent = !supported
      ? 'Ova adresa ne podržava instalaciju. Potrebna je HTTPS adresa sa važećim sertifikatom; obična HTTP adresa u lokalnoj mreži nije dovoljna.'
      : installed() ? 'Aplikacija je već otvorena kao instalirana aplikacija.'
      : 'Instalacija je besplatna i ne zahteva nalog. Koristite dugme „Instaliraj” ako je dostupno, ili meni pregledača.';
    dialog.showModal();
  });
  nativeInstall.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    const prompt = deferredPrompt;
    deferredPrompt = null;
    render();
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === 'accepted') dialog.close();
    } catch {
      context.textContent = 'Instalacija nije pokrenuta. Pokušajte preko menija pregledača.';
    }
  });
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredPrompt = event;
    render();
  });
  window.addEventListener('appinstalled', () => {
    installedThisVisit = true;
    deferredPrompt = null;
    install.hidden = true;
    dialog.close();
  });
  standalone.addEventListener('change', render);
  window.addEventListener('online', render);
  window.addEventListener('offline', render);
  render();

  if (supported) {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(registration => {
      function watchWorker(worker) {
        if (!worker) return;
        function changed() {
          offlineReady = Boolean(registration.active) || worker.state === 'activated';
          updateWaiting = Boolean(registration.waiting && registration.active);
          if (worker.state === 'redundant' && !offlineReady) registrationFailed = true;
          render();
        }
        worker.addEventListener('statechange', changed);
        changed();
      }
      watchWorker(registration.installing || registration.waiting || registration.active);
      registration.addEventListener('updatefound', () => watchWorker(registration.installing));
      navigator.serviceWorker.ready.then(() => { offlineReady = true; render(); });
    }).catch(() => { registrationFailed = true; render(); });
  }
})();
