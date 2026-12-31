import boxes from './layers.json'

// dx, dy = explode hone par kitna door jaye; r = rotation
const parts = {
  mint:    { dx: -20,  dy: -170, r: -14, label: 'Fresh mint' },
  drum:    { dx: 95,   dy: -150, r: 14,  label: 'Charred drumstick' },
  lemon:   { dx: -60,  dy: -110, r: -40, label: 'Lemon' },
  chicken: { dx: -60,  dy: -25,  r: -10, label: 'Masala chicken' },
  chilli:  { dx: 110,  dy: -55,  r: 35,  label: 'Green chilli' },
  cashew:  { dx: 25,   dy: -210, r: 70,  label: 'Cashew' },
  tomato:  { dx: -150, dy: 60,   r: -60 },
  tomato2: { dx: 85,   dy: 40,   r: 60 }
}
const pct = (v, total) => (v / total) * 100 + '%'
const place = ([x, y, w, h]) =>
  `left:${pct(x,736)};top:${pct(y,1104)};width:${pct(w,736)};height:${pct(h,1104)}`
const clamp = v => Math.min(1, Math.max(0, v))
const range = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t) }
const mix = (a, b, t) => a + (b - a) * t

export function hero1(root) {
  const el = document.createElement('section')
  el.className = 'hero'
  el.innerHTML = `
  <div class="view">
    <div class="bg"></div>
    <h1 class="word"><span>BIRYANI</span><span>KING</span></h1>
    <div class="stage">
      <img class="pot" src="/pot.webp" alt="Biryani King bowl held in a hand" style="${place(boxes.pot)}">
      <img class="part-smoke" src="/smoke.webp" alt="" style="position:absolute;${place(boxes.smoke)}">
      <div class="steam"><i></i><i></i><i></i></div>
      ${Object.entries(parts).map(([k, v]) => `
        <figure class="part" data-k="${k}" style="${place(boxes[k])}">
          <img src="/${k}.webp" alt="">
          ${v.label ? `<figcaption>${v.label}</figcaption>` : ''}
        </figure>`).join('')}
    </div>
    <div class="light"></div>
    <div class="bokeh"><i></i><i></i><i></i><i></i></div>
    <div class="copy c1"><p>Sealed, slow and smoky. The real dum biryani.</p><span>Scroll to open the pot</span></div>
    <div class="copy c2"><h2>Every layer earns its place</h2><p>Saffron rice, charred chicken and whole spices.</p></div>
    <div class="copy c3"><h2>Fit for a king</h2><a href="#order">Order now</a></div>
  </div>`
  root.append(el)

  const $ = s => el.querySelector(s)
  const view = $('.view'), stage = $('.stage'), bg = $('.bg'), word = $('.word'), pot = $('.pot')
  const figs = [...el.querySelectorAll('.part')]
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  let cur = 0, mx = 0, my = 0

  addEventListener('pointermove', e => {
    mx = e.clientX / innerWidth - .5
    my = e.clientY / innerHeight - .5
    view.style.setProperty('--x', e.clientX + 'px')
    view.style.setProperty('--y', e.clientY + 'px')
  })

  function frame() {
    const max = el.offsetHeight - innerHeight
    const target = clamp(-el.getBoundingClientRect().top / max)
    cur = still ? target : mix(cur, target, .08) // smooth camera

    const push = range(cur, .04, .26) - range(cur, .32, .5) // zoom in, phir bahar
    const boom = range(cur, .46, .74) - range(cur, .9, 1)   // explode, phir jud jaye

    const s = mix(1, 1.55, push) * mix(1, innerWidth < 700 ? .72 : .78, boom)
    stage.style.transform =
      `translate(calc(-50% + ${mx * -18}px), ${push * 8 + boom * 7 + my * -1}%) scale(${s})`
    bg.style.transform = `scale(${1.12 + push * .25 - boom * .08}) translate(${mx * 14}px, ${my * 10}px)`
    bg.style.filter = `blur(${3 + push * 9 + boom * 6}px) brightness(${.42 - boom * .2})`
    word.style.transform = `translate(-50%, ${cur * -60}px) scale(${1 + cur * .18})`
    word.style.opacity = 1 - boom * .7
    pot.style.filter = `blur(${boom * 3}px) brightness(${1 - boom * .4})` // depth of field

    const unit = stage.offsetWidth / 736
    figs.forEach(f => {
      const c = parts[f.dataset.k]
      f.style.transform =
        `translate(${c.dx * boom * unit}px, ${c.dy * boom * unit}px) rotate(${c.r * boom}deg)`
      f.style.setProperty('--r', `${-c.r * boom}deg`)
      f.style.setProperty('--label', range(boom, .7, 1))
      f.style.setProperty('--lift', boom)
    })

    $('.c1').style.opacity = 1 - range(cur, .03, .12)
    $('.c2').style.opacity = range(cur, .56, .66) - range(cur, .86, .91)
    const end = range(cur, .93, .99)
    $('.c3').style.opacity = end
    $('.c3').style.visibility = end > .1 ? 'visible' : 'hidden'
    requestAnimationFrame(frame)
  }
  frame()
}
