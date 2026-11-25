(() => {
  const widget = document.getElementById('robot-widget');
  const greeting = document.getElementById('robot-greeting');
  const chat = document.getElementById('chat');
  let firstVisit = true;
  try { firstVisit = !sessionStorage.getItem('mect-robot-welcomed'); sessionStorage.setItem('mect-robot-welcomed', '1'); } catch {}
  if (firstVisit) widget.classList.add('welcome');
  else greeting.hidden = true;
  const dismiss = () => { greeting.hidden = true; widget.classList.remove('welcome'); };
  document.getElementById('dismiss-greeting').addEventListener('click', dismiss);
  document.addEventListener('click', event => {
    if (event.target.closest('[data-chat]')) { dismiss(); widget.classList.add('chat-open'); }
  });
  chat.addEventListener('close', () => widget.classList.remove('chat-open'));
  // Do not time out the greeting: visitors can read it, dismiss it or open chat.
  // The mascot stays available without repeated animation throughout the visit.
})();
