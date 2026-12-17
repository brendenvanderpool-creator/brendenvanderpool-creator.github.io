/* The email box. On its own on purpose: it has to work even if the animation scripts don't load. */
(function () {
  var DOOR = 'https://br-soft-bonus-be32szsh-join.compute.c-9.us-east-2.aws.neon.tech/';
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form.matches || !form.matches('[data-join]')) return;
    e.preventDefault();
    var say = form.parentNode.querySelector('.join-say'), btn = form.querySelector('button'), box = form.elements.email, label = btn.dataset.label || (btn.dataset.label = btn.textContent);
    if (btn.disabled) return;
    var tell = function (text, kind) { say.textContent = text; say.dataset.kind = kind || ''; };
    if (!/^\S+@\S+\.\S{2,}$/.test(box.value.trim())) { box.setAttribute('aria-invalid', 'true'); box.focus(); return tell("That email doesn't look right. Check it and try again.", 'bad'); }
    box.removeAttribute('aria-invalid');
    btn.disabled = true; btn.textContent = 'One second';
    var stop = new AbortController(), timer = setTimeout(function () { stop.abort(); }, 15000);
    // No content-type header: the browser then sends it in one trip instead of asking permission first
    fetch(DOOR, { method: 'POST', body: JSON.stringify({ email: box.value.trim(), website: form.elements.website.value, source: form.dataset.join }), signal: stop.signal })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error); }); })
      .then(function () { form.classList.add('is-done'); tell("You're on the list. The sheet goes out here first.", 'good'); })
      .catch(function (err) {
        var ours = err && err.name === 'Error' && err.message;
        tell(ours ? err.message : "That didn't go through. Check your connection and try again.", 'bad');
        btn.disabled = false; btn.textContent = label;
      })
      .finally(function () { clearTimeout(timer); });
  });
})();
