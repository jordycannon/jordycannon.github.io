// Cannon Labs launch video maker (free, no credits).
// Usage: node make.js config.json out.mp4
// Records the real app with a high-quality CDP screencast, adds animated
// title, caption and end cards, and encodes a crisp 1920x1080 H.264 MP4 for X.
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path'), os = require('os');
const {execFileSync} = require('child_process');

const cfg = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const out = path.resolve(process.argv[3] || 'launch.mp4');
const W = (cfg.size||{}).w || 1080, H = (cfg.size||{}).h || 1080, Z = cfg.zoom || 1.6;
const accent = cfg.accent || '#3B6D11', dark = cfg.dark || '#0f1a0a', light = cfg.light || '#C0DD97';
const sleep = ms => new Promise(r => setTimeout(r, ms));

const card = (big, small, extra = '') => `<!doctype html><html><head><style>
*{margin:0;box-sizing:border-box}html,body{width:100vw;height:100vh}body{background:radial-gradient(1200px 700px at 50% 40%,${accent}55,${dark} 70%);
font-family:Inter,system-ui,sans-serif;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;overflow:hidden}
.k{font-size:2.6vw;letter-spacing:.25em;text-transform:uppercase;color:${light};opacity:0;animation:up .7s .1s forwards}
h1{font-size:11vw;font-weight:800;line-height:1.05;margin:2vw 6vw;opacity:0;animation:up .8s .35s forwards}
p{font-size:4.4vw;color:#e8f0e0;max-width:86vw;line-height:1.3;opacity:0;animation:up .8s .8s forwards}
.u{margin-top:4vw;font-size:3.8vw;font-weight:700;background:${light};color:${dark};padding:1.6vw 3.6vw;border-radius:999px;opacity:0;animation:pop .6s 1.3s forwards}
@keyframes up{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:none}}
@keyframes pop{from{opacity:0;transform:scale(.8)}to{opacity:1;transform:none}}
</style></head><body>${extra}<h1>${big}</h1><p>${small}</p></body></html>`;

const overlayJS = (text, n, total) => `(() => {
  let o = document.getElementById('__cap'); if (o) o.remove();
  o = document.createElement('div'); o.id='__cap';
  o.innerHTML = '<span style="opacity:.7;margin-right:12px">${n}/${total}</span>' + ${JSON.stringify(text)};
  Object.assign(o.style,{position:'fixed',left:'50%',bottom:'28px',transform:'translate(-50%,30px)',opacity:'0',
    background:'${dark}ee',color:'#fff',font:'700 24px Inter,system-ui,sans-serif',padding:'14px 24px',
    borderRadius:'16px',boxShadow:'0 20px 60px rgba(0,0,0,.35)',zIndex:2147483647,transition:'all .5s cubic-bezier(.2,.8,.2,1)',
    maxWidth:'90vw',textAlign:'center',border:'2px solid ${light}66'});
  document.body.appendChild(o); requestAnimationFrame(()=>{o.style.opacity='1';o.style.transform='translate(-50%,0)'});
})()`;

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lv-'));
  const b = await chromium.launch();
  const ctx = await b.newContext({viewport: {width: Math.round(W / Z), height: Math.round(H / Z)}, deviceScaleFactor: Z});
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  const frames = []; let i = 0;
  cdp.on('Page.screencastFrame', async f => {
    const file = path.join(tmp, `f${String(i++).padStart(6, '0')}.jpg`);
    fs.writeFileSync(file, Buffer.from(f.data, 'base64'));
    frames.push({file, t: f.metadata.timestamp, tw: Date.now() / 1000});
    cdp.send('Page.screencastFrameAck', {sessionId: f.sessionId}).catch(() => {});
  });
  const go = () => cdp.send('Page.startScreencast', {format: 'jpeg', quality: 92, maxWidth: W, maxHeight: H, everyNthFrame: 1});

  // Intro card
  await page.setContent(card(cfg.title, cfg.tagline, `<div class="k">${cfg.kicker || 'New app'}</div>`));
  await go(); await sleep(cfg.introMs || 3500);

  // Live app demo
  await page.goto(cfg.url, {waitUntil: 'networkidle'}).catch(() => {});
  await sleep(600);
  const steps = cfg.steps || [];
  for (let s = 0; s < steps.length; s++) {
    const st = steps[s];
    if (st.caption) await page.evaluate(overlayJS(st.caption, s + 1, steps.length)).catch(() => {});
    await sleep(900);
    for (const a of st.do || []) {
      try {
        if (a.fill) { await page.click(a.fill); await page.type(a.fill, String(a.value), {delay: 70}); }
        else if (a.click) await page.click(a.click);
        else if (a.goto) { await page.goto(a.goto, {waitUntil: 'networkidle'}); await page.evaluate(overlayJS(st.caption, s + 1, steps.length)); }
        else if (a.scroll !== undefined) await page.evaluate(y => window.scrollTo({top: y, behavior: 'smooth'}), a.scroll);
        else if (a.scrollTo) await page.locator(a.scrollTo).first().evaluate(el => el.scrollIntoView({behavior: 'smooth', block: 'center'}));
        else if (a.eval) await page.evaluate(a.eval);
        await sleep(a.wait || 450);
      } catch (e) { console.error('step skipped:', JSON.stringify(a), e.message.split('\n')[0]); }
    }
    await sleep(st.holdMs || 1800);
  }

  // End card
  await page.setContent(card(cfg.endTitle || cfg.title, cfg.endLine || '', '') .replace('</body>', `<div class="u">${cfg.link}</div></body>`));
  await sleep(cfg.outroMs || 4000);
  const endT = Date.now() / 1000;
  await cdp.send('Page.stopScreencast'); await sleep(300);
  await b.close();

  // Build a timed concat list from real frame timestamps, then encode.
  const list = frames.map((f, k) => `file '${f.file}'\nduration ${Math.max(0.01, ((frames[k + 1] || {t: f.t + Math.max(0.5, endT - f.tw)}).t - f.t)).toFixed(3)}`).join('\n') + `\nfile '${frames[frames.length - 1].file}'\n`;
  fs.writeFileSync(path.join(tmp, 'list.txt'), list);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'list.txt'),
    '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo',
    '-vf', `scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=${dark.replace('#', '0x')},fps=30,format=yuv420p`,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-profile:v', 'high', '-movflags', '+faststart',
    '-c:a', 'aac', '-b:a', '128k', '-shortest', out], {stdio: 'inherit'});
  fs.rmSync(tmp, {recursive: true, force: true});
  console.log('wrote', out, frames.length, 'frames');
})();
