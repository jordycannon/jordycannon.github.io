import sys,asyncio
from playwright.async_api import async_playwright
async def main(v,times,prefix):
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-gpu-vsync'])
        pg=await b.new_page(viewport={'width':1080,'height':1920})
        await pg.goto(f'file:///home/claude/tts/promo.html?v={v}');await pg.wait_for_timeout(500)
        for t in times:
            await pg.evaluate(f'render({t})')
            await pg.screenshot(path=f'{prefix}_{t}.jpg',type='jpeg',quality=80)
        await b.close()
v=sys.argv[1];asyncio.run(main(v,[float(x) for x in sys.argv[2].split(',')],'st'+v))
