const dateNode = document.getElementById('today');
if (dateNode) {
  dateNode.textContent = new Intl.DateTimeFormat('fr-FR', {weekday:'short', day:'numeric', month:'short'}).format(new Date());
}
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}