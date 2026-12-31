import './hero2.css'

const vs = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x+1.,1.-p.y)*.5;gl_Position=vec4(p,0,1);}'
const fs = `precision highp float;
varying vec2 v;uniform sampler2D a,b;uniform vec2 res,sa,sb;uniform float burn,time,za,zb;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,k=.5;for(int i=0;i<6;i++){s+=k*n(p);p*=2.1;k*=.5;}return s;}
vec2 cover(vec2 s,float z){float r=(res.x/res.y)/(s.x/s.y);
return .5+(v-.5)*(r>1.?vec2(1.,1./r):vec2(r,1.))/z;}
void main(){
  float asp=res.x/res.y;vec2 q=v*vec2(asp,1.);
  float m=distance(q,vec2(asp,1.))/length(vec2(asp,1.))+(fbm(q*5.)-.5)*.3; // neeche dayen kone se
  float d=m-mix(-.22,1.22,burn);
  float on=step(.001,burn)*step(burn,.999);
  vec3 c;
  if(d>0.){
    c=texture2D(a,cover(sa,za)).rgb*.78;
    c=mix(c,c*vec3(.55,.32,.14),smoothstep(.14,.03,d)*on);
    c=mix(c,vec3(.035,.015,.008),smoothstep(.045,.008,d)*on);
  }else{
    c=texture2D(b,cover(sb,zb)).rgb*.78;
    c*=1.-.65*smoothstep(-.09,0.,d)*on;
  }
  float flick=.55+.9*n(q*38.+time*4.);
  float glow=exp(-abs(d)*110.)*on*flick;
  c+=vec3(1.,.36,.02)*glow*1.3+vec3(1.,.88,.5)*pow(glow,5.);
  vec2 g=q*42.+vec2(time*1.5,time*5.);
  float spark=step(.975,h(floor(g)))*smoothstep(.28,.05,length(fract(g)-.5));
  c+=vec3(1.,.55,.12)*spark*smoothstep(.12,0.,d)*step(0.,d)*on;
  gl_FragColor=vec4(c,1);
}`

const clamp = x => Math.min(1, Math.max(0, x))
const range = (p, x, y) => { const t = clamp((p - x) / (y - x)); return t * t * (3 - 2 * t) }
const url = id => `https://images.unsplash.com/photo-${id}?fm=jpg&q=85&w=2560&auto=format&fit=crop`
// Tasveer badalni ho to sirf yahan badlein
const slides = [
  { src: url('1441986300917-64674bd600d8'), title: 'THE BOUTIQUE', text: 'Scroll to light the corner' },
  { src: url('1441984904996-e0b6ba687e04'), title: 'Made to be worn', text: 'Shirts, coats and everyday layers.' },
  { src: url('1462392246754-28dfa2df8e6b'), title: 'Find your fit', text: 'New pieces on the rails every week.' }
]
const load = src => new Promise((ok, no) => {
  const i = new Image(); i.crossOrigin = 'anonymous'
  i.onload = () => ok(i); i.onerror = no; i.src = src
})

export async function hero2(root) {
  const el = document.createElement('section')
  el.className = 'burn'
  el.id = 'boutique'
  el.innerHTML = `
  <div class="burn-view">
    <canvas aria-label="Boutique photos burning away one by one"></canvas>
    <div class="burn-shade"></div>
    ${slides.map(s => `<div class="burn-copy"><h2>${s.title}</h2><p>${s.text}</p></div>`).join('')}
  </div>`
  root.append(el)

  const canvas = el.querySelector('canvas')
  const copies = [...el.querySelectorAll('.burn-copy')]
  const gl = canvas.getContext('webgl')
  let imgs
  try { imgs = await Promise.all(slides.map(s => load(s.src))) }
  catch { copies[0].querySelector('p').textContent = 'Photos did not load. Check your internet and refresh.'; return }
  if (!gl) { copies[0].querySelector('p').textContent = 'This browser does not support WebGL.'; return }

  const prog = gl.createProgram()
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type)
    gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s)
  }
  gl.linkProgram(prog); gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const u = n => gl.getUniformLocation(prog, n)

  const textures = imgs.map(img => {
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img)
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    return t
  })
  gl.uniform1i(u('a'), 0); gl.uniform1i(u('b'), 1)

  let cur = 0
  function frame(t) {
    requestAnimationFrame(frame)
    const box = el.getBoundingClientRect()
    if (box.bottom < 0 || box.top > innerHeight) return
    cur += (clamp(-box.top / (el.offsetHeight - innerHeight)) - cur) * .1
    const dpr = Math.min(devicePixelRatio, 2) // HD screen par bhi saaf
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr)
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h) }

    // Pehla burn poora, thehrao, phir doosra burn
    const b1 = range(cur, .08, .42), b2 = range(cur, .56, .9)
    const i = cur < .49 ? 0 : 1
    ;[i, i + 1].forEach((k, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, textures[k])
      gl.uniform2f(u(unit ? 'sb' : 'sa'), imgs[k].width, imgs[k].height)
      gl.uniform1f(u(unit ? 'zb' : 'za'), 1.02 + clamp(cur - k * .45 + .1) * .12)
    })
    gl.uniform2f(u('res'), w, h)
    gl.uniform1f(u('burn'), i ? b2 : b1)
    gl.uniform1f(u('time'), t / 1000)
    gl.drawArrays(gl.TRIANGLES, 0, 3)

    const show = [1 - range(cur, .06, .18), range(cur, .4, .46) - range(cur, .54, .62), range(cur, .9, .96)]
    copies.forEach((c, k) => c.style.opacity = show[k])
  }
  requestAnimationFrame(frame)
}
