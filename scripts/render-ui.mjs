// Renders the "real UI" examples (docs/images/ui-*.png and .gif): sprouts around actual page components,
// drawn in Chrome so the pictures show how they sit on a page. Run after `npm run build`:
//   node scripts/render-ui.mjs [name ...]
import { writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import sharp from 'sharp'
import { layoutSprouts, renderSproutsSvg } from '../packages/core/dist/index.js'

const FPS = 10
const base = `*{box-sizing:border-box;margin:0}body{width:800px;height:460px;overflow:hidden;position:relative;font:15px/1.5 "Segoe UI",system-ui,sans-serif;color:#1d2a22}
button,.btn{font:600 14px "Segoe UI",system-ui,sans-serif;border:0;border-radius:10px;padding:10px 18px;background:#2f6b45;color:#fff}
.btn.ghost{background:transparent;color:inherit;box-shadow:inset 0 0 0 1.5px currentColor}
.box{position:relative}.sprouts{position:absolute;pointer-events:none;overflow:visible}.sprouts svg{display:block}
nav{display:flex;align-items:center;gap:22px;padding:18px 32px;font-size:14px}nav b{font-size:18px;margin-right:auto}
.light{background:#f6f4ef}.dark{background:#0e1a13;color:#e9efe9}`

// the box is the real element the sprouts are drawn around; its size is measured in the page
const mockups = {
  hero: {
    options: { seed: 'hero', variant: 'burst', density: 3, reach: 90, glow: true },
    html: `<body class="dark"><nav><b>Fernly</b><span>Product</span><span>Pricing</span><span>Docs</span><button>Sign in</button></nav>
      <div class="box" id="box" style="width:520px;margin:62px auto 0;text-align:center"><h1 style="font-size:46px;line-height:1.1;margin-bottom:14px">Grow something<br>that lasts</h1>
      <p style="color:#a9bcaf;margin-bottom:24px">Plan, track and tend every project in one calm place.</p><span class="btn">Start free</span> <span class="btn ghost" style="margin-left:8px">Watch demo</span></div></body>`,
  },
  pricing: {
    options: { seed: 'plans', variant: 'corners', density: 3, reach: 40, glow: true },
    html: `<body class="light"><style>.plans{display:flex;gap:22px;justify-content:center;padding-top:92px}.plan{width:210px;padding:24px;border-radius:16px;background:#fff;box-shadow:0 1px 0 #ddd8cd}
      .plan h3{font-size:15px;color:#5d6b62}.plan .p{font-size:36px;font-weight:700;margin:6px 0 10px}.plan li{list-style:none;color:#4a574f;margin:6px 0}.plan.pro{background:#fff;box-shadow:0 0 0 2px #2f6b45,0 14px 34px #2f6b4522}ul{padding:0}</style>
      <h2 style="text-align:center;position:absolute;top:26px;width:100%;font-size:26px">Simple pricing, room to grow</h2>
      <div class="plans"><div class="plan"><h3>Seed</h3><div class="p">$0</div><ul><li>1 project</li><li>Community help</li></ul></div>
      <div class="plan pro box" id="box"><h3>Garden</h3><div class="p">$12</div><ul><li>Unlimited projects</li><li>Priority support</li><li>Team sharing</li></ul><button style="margin-top:12px;width:100%">Choose Garden</button></div>
      <div class="plan"><h3>Orchard</h3><div class="p">$39</div><ul><li>Everything in Garden</li><li>SSO and audit log</li></ul></div></div></body>`,
  },
  profile: {
    options: { seed: 'profile', variant: 'wrap', density: 2, reach: 44, glow: true },
    html: `<body class="light"><div class="box" id="box" style="width:340px;margin:34px auto 0;padding:26px;border-radius:18px;background:#fff;box-shadow:0 1px 0 #ddd8cd;text-align:center">
      <div style="width:76px;height:76px;border-radius:50%;margin:0 auto 12px;background:linear-gradient(135deg,#e7b8c8,#a7c4e8)"></div><h3 style="font-size:20px">Maya Okafor</h3><p style="color:#6b776f;font-size:13px">Botanical illustrator · Lisbon</p>
      <p style="margin:12px 0;color:#4a574f">Painting pressed flowers and the gardens they came from.</p>
      <div style="display:flex;justify-content:space-around;margin:14px 0 18px"><div><b>128</b><br><small>Posts</small></div><div><b>4.2k</b><br><small>Followers</small></div><div><b>312</b><br><small>Following</small></div></div><button style="width:100%">Follow</button></div></body>`,
  },
  login: {
    options: { seed: 'login', variant: 'edge', density: 2, reach: 56, glow: true },
    html: `<body class="light"><div class="box" id="box" style="width:330px;margin:74px auto 0;padding:28px;border-radius:16px;background:#fff;box-shadow:0 1px 0 #ddd8cd">
      <h3 style="font-size:22px;margin-bottom:4px">Welcome back</h3><p style="color:#6b776f;font-size:13px;margin-bottom:16px">Sign in to your garden</p>
      <label style="font-size:12px;color:#5d6b62">Email</label><div style="border:1.5px solid #d8d4cc;border-radius:10px;padding:10px 12px;margin:4px 0 12px;color:#8a958e">maya@example.com</div>
      <label style="font-size:12px;color:#5d6b62">Password</label><div style="border:1.5px solid #2f6b45;border-radius:10px;padding:10px 12px;margin:4px 0 16px;letter-spacing:3px">••••••••</div>
      <button style="width:100%">Sign in</button><p style="text-align:center;font-size:12px;color:#6b776f;margin-top:12px">New here? Create an account</p></div></body>`,
  },
  notfound: {
    options: { seed: 'lost', variant: 'hang', density: 2, reach: 90, glow: true },
    html: `<body class="dark"><div class="box" id="box" style="width:460px;margin:132px auto 0;text-align:center"><div style="font-size:112px;font-weight:800;line-height:1;letter-spacing:-4px;color:#e9efe9">404</div>
      <h3 style="font-size:22px;margin:8px 0 4px">This page wandered off</h3><p style="color:#a9bcaf;margin-bottom:20px">The link may be old, or the page may have moved.</p><span class="btn">Back to home</span></div></body>`,
  },
  dashboard: {
    options: { seed: 'dash', variant: 'climb', density: 2, reach: 56, glow: true },
    html: `<body class="light"><style>.side{position:absolute;left:0;top:0;bottom:0;width:170px;background:#fff;padding:22px 18px;box-shadow:1px 0 0 #ddd8cd}.side b{font-size:18px;display:block;margin-bottom:22px}.side div{padding:8px 10px;border-radius:8px;color:#5d6b62}.side .on{background:#e8f0ea;color:#2f6b45;font-weight:600}
      .main{position:absolute;left:170px;right:0;top:0;padding:24px 30px}.stats{display:flex;gap:16px;margin-bottom:22px}.stat{flex:1;background:#fff;border-radius:12px;padding:14px 16px;box-shadow:0 1px 0 #ddd8cd}.stat small{color:#6b776f}.stat b{display:block;font-size:24px}</style>
      <div class="side"><b>Fernly</b><div class="on">Projects</div><div>Calendar</div><div>Team</div><div>Settings</div></div>
      <div class="main"><h2 style="font-size:22px;margin-bottom:16px">Projects</h2><div class="stats"><div class="stat"><small>Active</small><b>0</b></div><div class="stat"><small>Done</small><b>12</b></div><div class="stat"><small>Due soon</small><b>0</b></div></div>
      <div class="box" id="box" style="background:#fff;border-radius:14px;padding:34px;text-align:center;box-shadow:0 1px 0 #ddd8cd;margin:0 36px"><h3 style="font-size:18px;margin-bottom:4px">Nothing growing yet</h3><p style="color:#6b776f;margin-bottom:14px">Plant your first project to see it here.</p><button>New project</button></div></div></body>`,
  },
}

const only = process.argv.slice(2)
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 800, height: 460 } })

for (const [name, m] of Object.entries(mockups)) {
  if (only.length && !only.includes(name)) continue
  await page.setContent(`<!doctype html><style>${base}</style>${m.html}`)
  const { width, height } = await page.evaluate(() => { const r = document.getElementById('box').getBoundingClientRect(); return { width: Math.round(r.width), height: Math.round(r.height) } })
  const opts = { ...m.options, width, height }, r = Math.max(12, opts.reach)
  // a slot behind the box's content: the svg is (width + 2r) x (height + 2r), starting r px before the box
  await page.evaluate((r) => { const box = document.getElementById('box'); const s = document.createElement('div'); s.className = 'sprouts'; s.id = 'slot'; s.style.cssText = `left:${-r}px;top:${-r}px`; box.appendChild(s) }, r)
  const shot = async (o) => { await page.evaluate((svg) => { document.getElementById('slot').innerHTML = svg }, renderSproutsSvg({ ...opts, ...o })); return page.screenshot() }

  await writeFile(`docs/images/ui-${name}.png`, await shot({ progress: 1, lightPhase: 0.12 }))

  // GIF: grow once, then one light pass, looping forever (same timeline as the renderer package)
  const step = 1000 / FPS, count = Math.max(2, Math.ceil(layoutSprouts(opts).total / step) + 1), cycle = Math.ceil(2300 / step)
  const shots = []
  for (let i = 0; i < count; i++) shots.push(await shot({ progress: i / (count - 1) }))
  for (let i = 0; i < cycle; i++) shots.push(await shot({ progress: 1, lightPhase: i / cycle }))
  const raws = await Promise.all(shots.map((b) => sharp(b).removeAlpha().raw().toBuffer()))
  await writeFile(`docs/images/ui-${name}.gif`, await sharp(Buffer.concat(raws), { raw: { width: 800, height: 460 * shots.length, channels: 3, pageHeight: 460 } })
    .gif({ loop: 0, delay: shots.map(() => Math.round(step)), colours: 128, effort: 7 }).toBuffer())
  console.log(name, `${width}x${height}`, shots.length, 'frames')
}
await browser.close()
