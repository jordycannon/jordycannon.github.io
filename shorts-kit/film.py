import sys,asyncio,subprocess
from playwright.async_api import async_playwright
v=sys.argv[1]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg=await b.new_page(viewport={'width':1080,'height':1920})
        await pg.goto(f'file:///home/claude/tts/promo.html?v={v}');await pg.wait_for_timeout(500)
        dur=await pg.evaluate('DUR');n=int(dur*30)
        ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p',f'v{v}_tmp.mp4'],stdin=subprocess.PIPE)
        for i in range(n):
            await pg.evaluate(f'render({i/30})')
            ff.stdin.write(await pg.screenshot(type='jpeg',quality=92))
        ff.stdin.close();ff.wait();await b.close();print(v,n,ff.returncode)
asyncio.run(main())
