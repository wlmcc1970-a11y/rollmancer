/* Rollmancer install helper, shared by the gift page and the app.
   Android/Chrome/Edge: the phone's own install box, one tap. iPhone/iPad Safari: a picture guide.
   Inside Facebook, Instagram, Messenger and similar in-app browsers: how to open it in the real browser first.
   Hides every [data-install] button once Rollmancer is installed. */
(function () {
  var ua = navigator.userAgent || '', d = document;
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var inApp = /FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\/|MicroMessenger|Snapchat|Twitter|TikTok|LinkedInApp|Pinterest/i.test(ua) || (ios && /GSA\//.test(ua));
  var iosOther = ios && /CriOS|FxiOS|EdgiOS/.test(ua);
  var deferred = null;
  function track(name) { try { window.goatcounter && window.goatcounter.count && window.goatcounter.count({ path: 'rollmancer-' + name, title: name, event: true }); } catch (e) {} }
  function setButtons() { d.querySelectorAll('[data-install]').forEach(function (b) { b.hidden = standalone; }); }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; });
  window.addEventListener('appinstalled', function () { standalone = true; setButtons(); track('installed'); try { localStorage.setItem('rollm.justInstalled', '1'); } catch (e) {} });

  function sheet(html) {
    var bg = d.getElementById('installSheet');
    if (!bg) { bg = d.createElement('div'); bg.id = 'installSheet'; bg.className = 'ins-bg'; d.body.appendChild(bg);
      bg.addEventListener('click', function (e) { if (e.target === bg || e.target.closest('[data-ins-close]')) { bg.classList.remove('on'); setTimeout(function () { bg.hidden = true; }, 220); } }); }
    bg.innerHTML = '<div class="ins" role="dialog" aria-modal="true" aria-labelledby="insT"><button class="ins-x" data-ins-close aria-label="Close">&times;</button>' + html + '<button class="ins-done" data-ins-close>Got it</button></div>';
    bg.hidden = false; requestAnimationFrame(function () { bg.classList.add('on'); });
  }
  var shareIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>';
  var plusIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
  function iosGuide() {
    sheet('<h2 id="insT">Add Rollmancer to your home screen</h2>' +
      '<ol class="ins-steps">' +
      '<li><span class="ins-ic">' + shareIcon + '</span><span><b>Tap the Share button</b> in Safari. It is a square with an arrow pointing up. If you do not see it, tap <b>&middot;&middot;&middot;</b> first.</span></li>' +
      '<li><span class="ins-ic">' + plusIcon + '</span><span><b>Tap &ldquo;Add to Home Screen.&rdquo;</b> You may need to scroll down the list to find it.</span></li>' +
      '<li><span class="ins-ic ins-app"><img src="/icons/icon-192.png" alt=""></span><span><b>Tap &ldquo;Add.&rdquo;</b> The Rollmancer ornament appears on your home screen and works even without internet.</span></li>' +
      '</ol>');
    track('ios-guide');
  }
  function inAppGuide() {
    var url = location.origin + '/';
    sheet('<h2 id="insT">Open Rollmancer in ' + (ios ? 'Safari' : 'Chrome') + ' first</h2>' +
      '<p class="ins-p">You opened this link inside another app. To keep Rollmancer on your home screen, open it in your phone’s web browser:</p>' +
      '<ol class="ins-steps"><li><span class="ins-ic">&middot;&middot;&middot;</span><span>Tap the <b>&middot;&middot;&middot;</b> or <b>Share</b> button in the corner of this screen.</span></li>' +
      '<li><span class="ins-ic">&#x2197;</span><span>Tap <b>&ldquo;Open in ' + (ios ? 'Safari' : 'Chrome') + '&rdquo;</b> (some apps say &ldquo;Open in browser&rdquo;).</span></li>' +
      '<li><span class="ins-ic ins-app"><img src="/icons/icon-192.png" alt=""></span><span>Then tap <b>Install</b> again.</span></li></ol>' +
      '<button class="ins-copy" id="insCopy">Copy the link instead</button>');
    var c = d.getElementById('insCopy'); if (c) c.addEventListener('click', function () { try { navigator.clipboard.writeText(url).then(function () { c.textContent = 'Link copied. Paste it into ' + (ios ? 'Safari' : 'Chrome') + '.'; }); } catch (e) { c.textContent = url; } });
    track('inapp-guide');
  }
  function otherGuide() {
    sheet('<h2 id="insT">Add Rollmancer to your home screen</h2>' +
      (iosOther ? '<p class="ins-p">On iPhone, home screen apps are added from <b>Safari</b>. Open this page in Safari, then tap Install.</p>'
        : '<ol class="ins-steps"><li><span class="ins-ic">&#8942;</span><span>Tap your browser’s <b>menu</b> button (usually three dots).</span></li>' +
          '<li><span class="ins-ic">' + plusIcon + '</span><span>Tap <b>&ldquo;Install app&rdquo;</b> or <b>&ldquo;Add to Home screen.&rdquo;</b></span></li></ol>'));
    track('other-guide');
  }
  window.rmInstall = function () {
    track('install-tap');
    if (standalone) return;
    if (inApp) return inAppGuide();
    if (deferred) { var p = deferred; deferred = null; p.prompt(); p.userChoice.then(function (r) { track(r && r.outcome === 'accepted' ? 'install-accepted' : 'install-dismissed'); }); return; }
    if (ios && !iosOther) return iosGuide();
    otherGuide();
  };
  d.addEventListener('click', function (e) { var b = e.target.closest('[data-install]'); if (b) { e.preventDefault(); window.rmInstall(); } });
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', setButtons); else setButtons();
})();
