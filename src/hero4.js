import './hero4.css'

const word = '2027'
const colors = ['#8b5e72', '#a9788c', '#c79aab', '#ecd6dd'] // dusky mauve shades

export function hero4(root) {
  const el = document.createElement('section')
  el.className = 'dust'
  el.id = 'particles'
  el.innerHTML = `<canvas role="img" aria-label="2027"></canvas>
    <p>Here’s to a beautiful new year</p>`
  root.append(el)

  const canvas = el.querySelector('canvas'), ctx = canvas.getContext('2d')
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  let W = 0, H = 0, dots = [], visible = false
  const mouse = { x: -999, y: -999 }

  // Lafz ko chupke se draw karke uske pixels se targets banate hain
  function shape() {
    const off = document.createElement('canvas')
    off.width = W; off.height = H
    const o = off.getContext('2d', { willReadFrequently: true })
    const lines = [word]
    o.font = "100px 'Rozha One', serif"
    const widest = Math.max(...lines.map(l => o.measureText(l).width))
    const size = Math.min(100 * W * .88 / widest, H * .55)
    o.font = `${size}px 'Rozha One', serif`
    o.textAlign = 'center'; o.textBaseline = 'middle'
    lines.forEach((l, i) => o.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * size))
    const data = o.getImageData(0, 0, W, H).data
    const gap = W < 700 ? 4 : 6
    const points = []
    for (let y = 0; y < H; y += gap)
      for (let x = 0; x < W; x += gap)
        if (data[(y * W + x) * 4 + 3] > 128) points.push([x, y])
    points.sort(() => Math.random() - .5)
    dots = points.map(([tx, ty], i) => {
      const d = dots[i] || { x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, c: colors[Math.floor(Math.random() * colors.length)] }
      d.tx = tx; d.ty = ty
      return d
    })
  }

  // click par dhamaka, phir wapas 2027
  function burst() {
    if (!still) dots.forEach(d => { d.vx += (Math.random() - .5) * 40; d.vy += (Math.random() - .5) * 40 })
  }

  function resize() {
    W = canvas.width = el.clientWidth
    H = canvas.height = el.clientHeight
    shape()
  }

  function frame() {
    requestAnimationFrame(frame)
    if (!visible) return
    ctx.fillStyle = still ? '#17151b' : 'rgba(23,21,27,.3)' // peeche halki lakeer
    ctx.fillRect(0, 0, W, H)
    for (const d of dots) {
      if (still) { d.x = d.tx; d.y = d.ty }
      const dx = d.x - mouse.x, dy = d.y - mouse.y, dist = Math.hypot(dx, dy)
      if (dist < 110 && dist > 0) {
        const force = (110 - dist) / 110 * 6
        d.vx += dx / dist * force; d.vy += dy / dist * force
      }
      d.vx = (d.vx + (d.tx - d.x) * .025) * .86
      d.vy = (d.vy + (d.ty - d.y) * .025) * .86
      d.x += d.vx; d.y += d.vy
      ctx.fillStyle = d.c
      ctx.fillRect(d.x, d.y, 3, 3)
    }
  }

  const aim = e => {
    const box = canvas.getBoundingClientRect()
    mouse.x = e.clientX - box.left; mouse.y = e.clientY - box.top
  }
  el.addEventListener('pointermove', aim)
  el.addEventListener('pointerdown', aim)
  for (const n of ['pointerleave', 'pointercancel']) el.addEventListener(n, () => { mouse.x = mouse.y = -999 })
  el.addEventListener('click', burst)

  document.fonts.load("100px 'Rozha One'").finally(() => {
    resize()
    addEventListener('resize', resize)
    new IntersectionObserver(([e]) => { visible = e.isIntersecting }).observe(el)
    frame()
  })
}
