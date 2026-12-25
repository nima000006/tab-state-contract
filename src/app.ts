const KEY = 'demo.tab-state-contract.marker';
const valid = new Set(['alpha', 'beta']);
const $ = <T extends HTMLElement>(id: string): T => {
  const element = document.getElementById(id);
  if (!element) throw new Error('Missing element: ' + id);
  return element as T;
};

const label = new URL(location.href).searchParams.get('tab') || 'primary';
const peerOrigin = document.body.dataset.peerOrigin;
if (!peerOrigin) throw new Error('Missing peer origin');

$('origin').textContent = location.origin;
$('tab').textContent = label;
function render() {
  const value = sessionStorage.getItem(KEY);
  $('marker').textContent = value === null ? '(empty)' : value;
}
function update(marker: string | null) {
  if (marker === null) sessionStorage.removeItem(KEY);
  else if (valid.has(marker)) sessionStorage.setItem(KEY, marker);
  else throw new Error('Only fixed demo markers are allowed');
  render();
  $('status').textContent = marker === null ? 'Cleared marker.' : 'Set marker: ' + marker;
}
for (const button of document.querySelectorAll<HTMLButtonElement>('button[data-value]')) {
  button.addEventListener('click', () => update(button.dataset.value || ''));
}
$('clear').addEventListener('click', () => update(null));
function url(origin: string, label: string) {
  const dest = new URL('/', origin);
  dest.searchParams.set('tab', label);
  return dest.href;
}
$<HTMLAnchorElement>('same-tab').href = url(location.origin, 'secondary');
$<HTMLAnchorElement>('other-origin').href = url(peerOrigin, 'peer');
$<HTMLAnchorElement>('navigate-origin').href = url(peerOrigin, label);
render();
