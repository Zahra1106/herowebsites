import './hero3.css'

// Tasveer ya movie ka naam yahan badlein
const photo = 'https://images.unsplash.com/photo-1708878006750-f1c5a8e46072?fm=jpg&q=85&w=2560&auto=format&fit=crop'
const clues = [
  { x: 16, y: 30, text: 'do not knock' },
  { x: 82, y: 40, text: 'she is still inside' },
  { x: 68, y: 76, text: '3:07 am' }
]

export function hero3(root) {
  const el = document.createElement('section')
  el.className = 'movie'
  el.id = 'movie'
  el.innerHTML = `
    <img class="movie-photo" src="${photo}" alt="An abandoned house behind a bare tree">
    <div class="movie-title"><h2>THE LAST HAVELI</h2><p>Some doors should stay closed. In cinemas 2027.</p></div>
    ${clues.map(c => `<span class="clue" style="left:${c.x}%;top:${c.y}%">${c.text}</span>`).join('')}
    <div class="dark"></div>
    <div class="hud">
      <p aria-live="polite"></p>
      <button type="button" aria-pressed="false">Turn lights on</button>
    </div>`
  root.append(el)

  const marks = [...el.querySelectorAll('.clue')]
  const status = el.querySelector('.hud p')
  const button = el.querySelector('button')
  const count = () => {
    const n = el.querySelectorAll('.clue.found').length
    status.textContent = n === clues.length ? 'All clues found. She knows you are here.' : `Move your torch to find clues: ${n} of ${clues.length}`
    if (n === clues.length) el.classList.add('solved')
  }
  count()

  const aim = e => {
    const box = el.getBoundingClientRect()
    const x = e.clientX - box.left, y = e.clientY - box.top
    el.style.setProperty('--x', x + 'px')
    el.style.setProperty('--y', y + 'px')
    marks.forEach(m => {
      if (Math.hypot(x - m.offsetLeft, y - m.offsetTop) < 90 && !m.classList.contains('found')) {
        m.classList.add('found'); count()
      }
    })
  }
  el.addEventListener('pointermove', aim)
  el.addEventListener('pointerdown', aim)

  button.addEventListener('click', () => {
    const on = el.classList.toggle('lit')
    button.textContent = on ? 'Turn lights off' : 'Turn lights on'
    button.setAttribute('aria-pressed', on)
  })
}
