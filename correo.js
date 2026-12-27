// The address is put together here, so that it is not in the pages for robots to collect.
for (const a of document.querySelectorAll('a[data-buzon]')) {
  const address = [a.dataset.buzon, a.dataset.en].join('\u0040')
  a.textContent = address
  a.href = 'mail' + 'to:' + address
}
// An old link may still carry the name of the file.
if (/\.html$/.test(location.pathname) && location.hostname.endsWith('.es')) history.replaceState(null, '', location.pathname.replace(/\.html$/, '') + location.hash)
