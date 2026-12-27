"""Plays the game in a browser and checks the things that matter. Run: node build.mjs --test && python3 tests/play.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
PAGE = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '../dist-test/index.html'))
KEY = 'turnip_bottom_v1'
# Phones draw 120 pictures a second; this slow test browser can't, so the game is told that's how much time passes between pictures
FAST = '(()=>{const R=window.requestAnimationFrame.bind(window);let t=performance.now();window.requestAnimationFrame=f=>R(()=>f(t+=8.3))})()'
fails = []
def check(name, ok, info=''):
    print(('ok   ' if ok else 'FAIL ') + name, info if not ok else '', flush=True)
    if not ok: fails.append(name)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        async def fresh(w=480, h=360, phone=False):
            c = await b.new_context(viewport={'width': w, 'height': h}, has_touch=phone, is_mobile=phone); pg = await c.new_page()
            pg.on('pageerror', lambda e: check('no page errors', False, str(e))); pg.on('request', lambda r: check('no internet needed', False, r.url) if r.url.startswith('http') else None)
            await pg.goto(PAGE); await pg.wait_for_timeout(900); return pg
        pg = await fresh()
        G = lambda js, a=None: pg.evaluate('(a)=>{const g=__game,s=g.state,w=g.world,B=g.B,P=g.player;' + js + '}', a)
        async def spot(x, y, z): return await G('const c=document.getElementById("game-canvas");return g.projectToScreen(g.vp,a[0],a[1],a[2],c.clientWidth,c.clientHeight)', [x, y, z])
        async def click(x, y, z):
            q = await spot(x, y, z); await pg.mouse.click(q['x'], q['y']); await pg.wait_for_timeout(300)

        # farming by real clicks
        await G('g.selectSlot(4)'); await click(12.5, 9.1, 23.5); check('plant a seed', await G('return g.crops.has("12,9,23")'))
        for d in range(2):
            await G('g.selectSlot(1)'); await click(12.5, 9.15, 23.5); check(f'water a growing crop, day {d+1}', await G('return w.getBlock(12,8,23)===B.WET_TILLED'))
            await pg.keyboard.press('n'); await pg.wait_for_timeout(200)
        n = await G('return s.inv.pack.turnip'); await click(12.5, 9.2, 23.5); check('harvest it', await G('return s.inv.pack.turnip') == n + 1)

        # digging and building
        r = await G('''Object.assign(P,{x:12.5,y:9.001,z:29.5,vy:0});const o={};const at=(x,y,z,n=[0,1,0])=>({type:'block',x,y,z,nx:n[0],ny:n[1],nz:n[2],block:w.getBlock(x,y,z)});
          const sel=id=>g.selectSlot(g.getHotbarSlots().findIndex(q=>q.id===id)); s.energy=100; sel('pick');
          g.interactTarget(at(13,8,31)); o.dirt=[w.getBlock(13,8,31)===B.AIR,s.inv.dirt,s.energy];
          for(let y=7;y>=4;y--) g.interactTarget(at(13,y,31)); o.stone=[s.inv.dirt,s.inv.cobble,s.energy];
          sel('dirt'); g.interactTarget(at(13,3,31)); o.fill=[w.getBlock(13,4,31)===B.DIRT,s.inv.dirt];
          sel('planks'); const p=s.inv.planks; g.interactTarget(at(11,8,31)); sel('pick'); g.interactTarget(at(11,9,31)); o.planks=s.inv.planks-p;
          const t=w.homeTrees[2]; const p2=s.inv.planks; g.interactTarget(at(t.x,t.y,t.z)); o.tree=[s.inv.planks-p2,w.getBlock(t.x,t.y,t.z),w.getBlock(t.x,t.y+1,t.z)];
          o.house=g.digBlock(8,8,16,w.getBlock(8,8,16)); o.bottom=w.canEdit(0,-32,0);
          let wx=0; for(let x=14;x<22;x++) if(w.getBlock(x,8,26)===B.WATER){wx=x;break} g.digBlock(wx-1,8,26,w.getBlock(wx-1,8,26)); o.flood=w.getBlock(wx-1,8,26)===B.WATER; return o''')
        check('dig grass for free', r['dirt'] == [True, 1, 100], r); check('stone uses energy', r['stone'][1] >= 17 and r['stone'][2] < 100, r); check('put dirt back', r['fill'][0], r)
        check('planks are not free', r['planks'] == 0, r); check('fell a whole tree', r['tree'] == [4, 0, 0], r); check('house is protected', r['house'] is False and r['bottom'] is False, r); check('water flows into a hole', r['flood'], r)

        # hold to dig a shaft
        await G('Object.assign(P,{x:3.5,y:9.001,z:33.5,vy:0,pitch:-1.2,yaw:0.6});s.thirdPerson=false;g.selectSlot(2);s.energy=100'); await pg.wait_for_timeout(500)
        e0 = await G('return w.edits.size&&[...w.edits.values()].reduce((q,e)=>q+e.cells.size,0)')
        await pg.mouse.move(240, 180); await pg.mouse.down(); await pg.wait_for_timeout(5000); await pg.mouse.up()
        e1 = await G('return [...w.edits.values()].reduce((q,e)=>q+e.cells.size,0)'); check('holding keeps digging', e1 >= e0 + 3, (e0, e1))

        # walking: up a one-block step, not up two, and in and out of the mine
        await G('s.thirdPerson=true;w.setBlock(13,9,33,B.PLANKS);for(const y of [9,10])for(const x of [10,11,12,13,14,15])w.setBlock(x,y,31,B.PLANKS);Object.assign(P,{x:13.5,y:9.001,z:34.6,vy:0,yaw:0,pitch:-.2})')
        await pg.keyboard.down('w'); await pg.wait_for_timeout(2500); await pg.keyboard.up('w'); q = await G('return [P.x,P.y,P.z]'); check('steps up one block, stops at two', 31.9 < q[2] < 33.6, q)
        await G('Object.assign(P,{x:28.5,y:9.001,z:13.5,vy:0,yaw:0})'); await pg.keyboard.down('w'); await pg.wait_for_timeout(6500); await pg.keyboard.up('w'); q = await G('return [P.x,P.y,P.z]'); check('walk down into the mine', q[1] < 4.2, q)
        await G('P.yaw=Math.PI;P.x=28.5'); await pg.keyboard.down('w'); await pg.wait_for_timeout(8000); await pg.keyboard.up('w'); q = await G('return [P.x,P.y,P.z]'); check('walk back out', q[1] >= 8.9, q)

        # going far, coming home, saving
        await G('Object.assign(P,{x:150.5,y:40,z:-60.5,vy:0})'); await pg.wait_for_timeout(4500); q = await G('return [P.y,g.collidesPlayer(P.x,P.y,P.z),s.stats.farthest,!document.getElementById("home-pill").classList.contains("hidden")]')
        check('land safely far away', q[0] < 34 and not q[1] and q[2] > 140 and q[3], q)
        await G('const y=w.topAt(152,-60);w.setBlock(152,y+1,-60,B.COBBLE);g.testY=y;s.timeMinutes=700;window.__y=y+1'); y = await pg.evaluate('()=>__y'); a = await G('return [P.x,P.z,s.gold,s.inv.planks]')
        await pg.reload(); await pg.wait_for_timeout(1200); c = await G('return [P.x,P.z,s.gold,s.inv.planks]')
        check('save and load', a == c and await G('return w.getBlock(152,a,-60)===B.COBBLE&&w.getBlock(13,8,31)===B.AIR&&s.timeMinutes>=700&&s.timeMinutes<720', y), (a, c))
        await pg.click('#home-pill'); await pg.wait_for_timeout(500); q = await G('return [P.x,P.y,P.z]'); check('home button', abs(q[0] - 12.2) < 1 and 8.5 < q[1] < 11, q)

        # hills are drawn smooth: feet follow the drawn ground, and taps hit it
        q = await G('''const hills=[];for(let r=45;r<170&&hills.length<25;r+=3)for(let a=0;a<6.2;a+=.4){const x=Math.round(18+Math.cos(a)*r),z=Math.round(18+Math.sin(a)*r),y=w.topAt(x,z)+1;if(w.getBlock(x,y-1,z)===B.GRASS&&w.getBlock(x,y,z)===B.AIR&&Math.abs(w.topAt(x+1,z)+1-y)===1)hills.push([x,y,z])}
          const [x,y,z]=hills[0];Object.assign(P,{x:x+.5,y:y+.001,z:z+.5,vy:0,yaw:Math.PI/2*3,camY:null,seen:null});return hills.length''')
        await pg.wait_for_timeout(1500); await pg.keyboard.down('w'); worst = 0
        for i in range(12): await pg.wait_for_timeout(120); worst = max(worst, await G('return P.onGround?Math.abs(P.seen-g.groundAt(w,P.x,P.y,P.z)):0'))
        await pg.keyboard.up('w'); await pg.wait_for_timeout(500); e = await G('return [P.x,P.y,P.z,P.seen,g.groundAt(w,P.x,P.y,P.z),P.onGround,w.getBlock(Math.floor(P.x),Math.floor(P.y+.45),Math.floor(P.z))===B.WATER]'); check('feet stay on the hills', q > 3 and worst < 0.5 and (e[6] or abs(e[3] - e[4]) < 0.05), (q, worst, e))
        q = await G('''const c=document.getElementById("game-canvas");let n=0,off=0;for(let sx=60;sx<440;sx+=24)for(let sy=150;sy<330;sy+=24){const h=g.pickTarget(sx,sy);if(!h||h.type!=="block"||h.block!==B.GRASS||h.ny!==1)continue;n++;const at=(a,b)=>g.projectToScreen(g.vp,h.x+a,g.groundAt(w,h.x+.5,h.y+1,h.z+.5),h.z+b,c.clientWidth,c.clientHeight),s=at(.5,.5),q=[at(0,0),at(1,0),at(0,1),at(1,1)];if(!s||q.some(e=>!e))continue;const size=Math.max(...q.map(e=>Math.hypot(e.x-s.x,e.y-s.y)));off=Math.max(off,Math.hypot(s.x-sx,s.y-sy)/size)}return [n,off]'''); check('taps land where you see', q[0] > 5 and q[1] < 1.6, q)
        await pg.click('#home-pill') if await G('return !document.getElementById("home-pill").classList.contains("hidden")') else await G('g.goHome()'); await pg.wait_for_timeout(400)

        # indoors, festival, night's sleep, reset
        await G('g.interactTarget({type:"block",x:10,y:9,z:16,nx:1,ny:0,nz:0,block:B.DOOR})'); check('go indoors', await G('return s.indoor'))
        await pg.click('#indoor-exit-btn'); await pg.wait_for_timeout(300); check('come back out', await G('return !s.indoor&&!g.collidesPlayer(P.x,P.y,P.z)'))
        gold = await G('return s.gold'); await pg.click('#btn-town'); await pg.click('[onclick="window._hostFestival()"]'); await pg.wait_for_timeout(300); check('festival booth appears', await G('return w.getBlock(24,9,20)===B.FESTIVAL_BOOTH'))
        await G('s.inv.pack.egg=3;w.setBlock(12,9,25,B.SPRINKLER)'); await pg.click('#btn-town'); await pg.click('[onclick="window._hostFestival()"]'); await pg.click('[onclick="window._festivalContest()"]'); check('win the prize', await G('return s.gold') == gold + 250); await pg.keyboard.press('Escape')
        await pg.keyboard.press('n'); await pg.wait_for_timeout(400); check('sprinkler waters overnight', await G('return w.getBlock(12,8,24)===B.WET_TILLED'))
        for i in range(3): await pg.click('#btn-season'); await pg.wait_for_timeout(250)
        check('season preview changes nothing', await G('return s.seasonIdx') in (0, 1))
        seed = await G('return w.seed'); await pg.click('#btn-pack'); await pg.click('text=Reset Valley'); await pg.wait_for_timeout(900)
        check('reset makes a new valley', await G('return w.seed') != seed and await G('return w.edits.size') == 0 and not await G('return g.collidesPlayer(P.x,P.y,P.z)'))

        # the camera button names the view it gives you, and your choice sticks
        t = await pg.evaluate('()=>document.getElementById("cam-label").textContent'); await pg.evaluate('()=>document.getElementById("btn-cam").click()'); ok = '1st' in t and not await G('return s.thirdPerson') and '3rd' in await pg.evaluate('()=>document.getElementById("cam-label").textContent')
        await pg.reload(); await pg.wait_for_timeout(1000); check('camera button and view agree', ok and not await G('return s.thirdPerson') and 'Switch to 3rd' in await pg.evaluate('()=>document.getElementById("m-cam-label").textContent'))

        # phone: drag to look, hold to dig
        pg = await fresh(390, 780, True); s = await pg.evaluate('()=>[document.documentElement.scrollWidth,document.getElementById("touch-controls").classList.contains("hidden")]'); check('phone layout', s == [390, False], s)
        # the same at a real phone's speed: standing, walking, jumping and coming back in the river
        c = await b.new_context(viewport={'width': 390, 'height': 780}, has_touch=True, is_mobile=True); await c.add_init_script(FAST); pg = await c.new_page(); pg.on('pageerror', lambda e: check('no page errors', False, str(e))); await pg.goto(PAGE); await pg.wait_for_timeout(1500)
        steady = await G('return new Promise(d=>{let n=0,air=0;const f=()=>{if(!P.onGround)air++;if(++n<30)requestAnimationFrame(f);else d(air)};f()})'); good = 'return [P.y,P.seen,P.camY,...g.vp].every(Number.isFinite)'; check('stands still on a fast phone', steady == 0 and await G(good), steady)
        y0 = await G('return P.y'); await pg.keyboard.down('Space'); await pg.wait_for_timeout(300); await pg.keyboard.up('Space'); check('jumps on a fast phone', await G('return P.y') > y0 + 0.1 and await G(good))
        for where in ('for(let x=14;x<22;x++)if(w.getBlock(x,8,29)===B.WATER){Object.assign(P,{x:x+.5,y:8.6,z:29.5});break}', 'Object.assign(P,{x:12.5,y:11,z:29.5})'):
            await G(where + ';g.saveNow()'); await pg.reload(); await pg.wait_for_timeout(1200); check('comes back in without a black screen', await G(good))
        await b.close()
    print('\nAll good' if not fails else f'\n{len(fails)} failed: {fails}'); sys.exit(bool(fails))
asyncio.run(main())
