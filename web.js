{
  // An old link may still carry the name of the file.
  if (/\.html$/.test(location.pathname) && location.hostname.endsWith('.es')) history.replaceState(null, '', location.pathname.replace(/(index)?\.html$/, '') + location.hash)

  // Whoever does not read Spanish goes to the English page, unless they come from it.
  if (location.pathname === '/' && !location.hash && !navigator.languages.some(l => /^(es|ca|gl|eu)\b/.test(l)) && !document.referrer.startsWith(location.origin)) location.replace('/en/')

  // The sky that is chosen.
  const skies = document.querySelectorAll('.stack img'), picks = document.querySelectorAll('.pick button')
  picks.forEach((b, n) => b.addEventListener('click', () => {
    picks.forEach((o, k) => o.setAttribute('aria-pressed', k === n))
    skies.forEach((o, k) => { o.classList.toggle('on', k === n); o.ariaHidden = k !== n })
  }))

  // The profile of the very route in the film, and where the film is on it.
  const film = document.querySelector('.film video'), stop = document.querySelector('.film button'), svg = document.querySelector('.profile svg')
  const { paso: rows, duracion: long } = JSON.parse(document.getElementById('ruta').textContent)
  const far = rows.at(-1)[1], tops = rows.map(r => r[2]), low = Math.min(...tops), high = Math.max(...tops)
  const lang = document.documentElement.lang, say = (v, d) => v.toLocaleString(lang, { minimumFractionDigits: d, maximumFractionDigits: d })
  const [km, up] = document.querySelectorAll('[data-now]')
  let place = () => {}
  const shape = () => {
    const w = svg.clientWidth, h = svg.clientHeight, x = d => d / far * w, y = e => h - 6 - (e - low) / (high - low) * (h - 16)
    const line = 'M' + rows.map(r => `${x(r[1]).toFixed(1)} ${y(r[2]).toFixed(1)}`).join('L')
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
    svg.innerHTML = `<clipPath id="hecho"><rect height="${h + 20}" y="-10"/></clipPath><path d="${line}" fill="none" stroke="#6f9176" stroke-width="3" stroke-linejoin="round"/>
      <g clip-path="url(#hecho)"><path d="${line}L${w} ${h}L0 ${h}Z" fill="#ff5a26" opacity=".22"/><path d="${line}" fill="none" stroke="#ff5a26" stroke-width="4" stroke-linejoin="round"/></g><circle r="7" fill="#fff" stroke="#ff5a26" stroke-width="4"/>`
    const done = svg.querySelector('rect'), dot = svg.querySelector('circle')
    place = t => {
      const at = Math.min(Math.max(t / long, 0), 1) * (rows.length - 1), i = Math.min(Math.floor(at), rows.length - 2), k = at - i
      const d = rows[i][1] + (rows[i + 1][1] - rows[i][1]) * k, e = rows[i][2] + (rows[i + 1][2] - rows[i][2]) * k
      done.setAttribute('width', x(d)); dot.setAttribute('cx', x(d)); dot.setAttribute('cy', y(e))
      km.textContent = `${say(d / 1000, 1)} km`; up.textContent = `${say(e, 0)} m`
    }
    place(film.currentTime)
  }
  const sizes = new ResizeObserver(shape)
  sizes.observe(svg)
  let going = 0
  const follow = () => { place(film.currentTime); going = film.paused ? 0 : requestAnimationFrame(follow) }
  const name = () => { stop.textContent = film.paused ? stop.dataset.play : stop.dataset.pause }
  film.addEventListener('play', () => { name(); going ||= requestAnimationFrame(follow) })
  film.addEventListener('pause', name)
  stop.addEventListener('click', () => film.paused ? film.play() : film.pause())
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) film.pause(); else film.play().catch(name)
  name()
}
