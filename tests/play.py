"""Plays the game in a browser and checks the things that matter. Run: node build.mjs --test && python3 tests/play.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
PAGE = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '../dist-test/index.html'))
KEY = 'turnip_bottom_v1'
# Phones draw 120 pictures a second; this slow test browser can't, so the game is told that's how much time passes between pictures
LEGS = '''async()=>{const legs=async(look)=>{const g=__game,seen=[];for(let i=0;i<30;i++){await new Promise(r=>requestAnimationFrame(r));const l=g.legsOf(look);if(l)seen.push(l)}return [0,1,2,3].map(k=>Math.max(...seen.map(l=>l[k]))-Math.min(...seen.map(l=>l[k])))};return legs(__game.state.look)}'''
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
            await pg.goto(PAGE); await pg.wait_for_timeout(900); await pg.click('#c-done'); await pg.wait_for_timeout(400); await pg.click('#guide-skip'); return pg
        pg = await fresh()
        G = lambda js, a=None: pg.evaluate('(a)=>{const g=__game,s=g.state,w=g.world,B=g.B,P=g.player;' + js + '}', a)
        async def spot(x, y, z): return await G('const c=document.getElementById("game-canvas");return g.projectToScreen(g.vp,a[0],a[1],a[2],c.clientWidth,c.clientHeight)', [x, y, z])
        async def click(x, y, z):
            q = await spot(x, y, z); await pg.mouse.click(q['x'], q['y']); await pg.wait_for_timeout(300)

        # farming by real clicks
        await G('g.selectSlot(6)'); await click(12.5, 9.1, 23.5); check('plant a seed', await G('return g.crops.has("12,9,23")'))
        for d in range(2):
            await G('g.selectSlot(2)'); await click(12.5, 9.15, 23.5); check(f'water a growing crop, day {d+1}', await G('return w.getBlock(12,8,23)===B.WET_TILLED'))
            await pg.keyboard.press('n'); await pg.wait_for_timeout(200)
        n = await G('return g.life.have("turnip")'); await click(12.5, 9.2, 23.5); check('harvest it', await G('return g.life.have("turnip")') == n + 1 and await G('return s.life.xp.farm>0||s.life.lv.farm>1'))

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
        await G('Object.assign(P,{x:20.5,y:9.001,z:34.5,vy:0,pitch:-1.2,yaw:0.6});while(g.collidesPlayer(P.x,P.y,P.z))P.y++;s.thirdPerson=false;g.selectSlot(3);s.energy=100'); await pg.wait_for_timeout(500)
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
          const [x,y,z]=hills[0];Object.assign(P,{x:x+.5,y:y+.001,z:z+.5,vy:0,yaw:Math.PI/2*3,camY:null,seen:null});window.hills=hills;return hills.length''')
        await pg.wait_for_timeout(1500); await pg.keyboard.down('w'); worst = 0
        for i in range(12): await pg.wait_for_timeout(120); worst = max(worst, await G('return P.onGround?Math.abs(P.seen-g.groundAt(w,P.x,P.y,P.z)):0'))
        await pg.keyboard.up('w'); await pg.wait_for_timeout(500); e = await G('return [P.x,P.y,P.z,P.seen,g.groundAt(w,P.x,P.y,P.z),P.onGround,w.getBlock(Math.floor(P.x),Math.floor(P.y+.45),Math.floor(P.z))===B.WATER]'); check('feet stay on the hills', q > 3 and worst < 0.5 and (e[6] or abs(e[3] - e[4]) < 0.05), (q, worst, e))
        for hill in range(6):      # some hillsides are all trees or sand from where you stand: look down, and try the next one
            await G('const [x,y,z]=hills[a%hills.length];Object.assign(P,{x:x+.5,y:y+.001,z:z+.5,vy:0,pitch:-.7,camY:null,seen:null})', hill); await pg.wait_for_timeout(1200)
            q = await G('''const c=document.getElementById("game-canvas");let n=0,off=0;for(let sx=60;sx<440;sx+=24)for(let sy=150;sy<330;sy+=24){const h=g.pickTarget(sx,sy);if(!h||h.type!=="block"||h.block!==B.GRASS||h.ny!==1)continue;n++;const at=(a,b)=>g.projectToScreen(g.vp,h.x+a,g.groundAt(w,h.x+.5,h.y+1,h.z+.5),h.z+b,c.clientWidth,c.clientHeight),s=at(.5,.5),q=[at(0,0),at(1,0),at(0,1),at(1,1)];if(!s||q.some(e=>!e))continue;const size=Math.max(...q.map(e=>Math.hypot(e.x-s.x,e.y-s.y)));off=Math.max(off,Math.hypot(s.x-sx,s.y-sy)/size)}return [n,off]''')
            if q[0] > 5: break
        check('taps land where you see', q[0] > 5 and q[1] < 2.2, q)
        await pg.click('#home-pill') if await G('return !document.getElementById("home-pill").classList.contains("hidden")') else await G('g.goHome()'); await pg.wait_for_timeout(400)

        # indoors, festival, night's sleep, reset
        await G('g.interactTarget({type:"block",x:10,y:9,z:16,nx:1,ny:0,nz:0,block:B.DOOR})'); check('go indoors', await G('return s.indoor'))
        r = await G('''s.inv.sofas=1;s.gold=5000;s.inv.planks=300;g.selectSlot(g.getHotbarSlots().findIndex(q=>q.id==='sofas'));g.interactTarget({type:'block',x:1031,y:8,z:7,nx:0,ny:1,nz:0,block:w.getBlock(1031,8,7)});return [w.getBlock(1031,9,7)===B.SOFA,s.inv.sofas]'''); check('furnish the house', r == [True, 0], r)
        await pg.click('#decorate-btn'); await pg.click('[data-do="wall|4"]'); await pg.click('[data-do="grow"]'); r = await G('return [g.valley.home.wall,g.valley.home.lv,s.gold,s.inv.planks,w.getBlock(1031,9,7)===B.SOFA]'); check('new walls and a bigger house', r == [4, 2, 4400, 240, True], r); await pg.click('[data-do="close"]')
        await G('P.x=1030;P.z=9.5;P.yaw=0;P.pitch=-.7;g.selectSlot(0)'); await pg.wait_for_timeout(500); await click(1028.5, 9, 7.5); await pg.wait_for_timeout(2500); r = await G('return [P.x,P.y,P.z]'); check('tap to walk indoors', abs(r[0]-1028.5) < .3 and abs(r[2]-7.5) < .3 and abs(r[1]-9) < .1, r)
        await pg.click('#indoor-exit-btn'); await pg.wait_for_timeout(300); check('come back out', await G('return !s.indoor&&!g.collidesPlayer(P.x,P.y,P.z)'))
        await G('Object.assign(P,{x:12.5,y:9.001,z:20.5,vy:0});while(g.collidesPlayer(P.x,P.y,P.z))P.y++'); await pg.click('#btn-map'); await pg.wait_for_timeout(700); q = await pg.evaluate('()=>__game.map.toScreen(24.5,21.5)'); await pg.mouse.click(q[0], q[1]); await pg.click('[data-m="pin"]'); await pg.wait_for_timeout(200); await pg.mouse.click(q[0], q[1] - 8); await pg.click('[data-m="walk"]')
        for _ in range(40):
            await pg.wait_for_timeout(500); r = await G('return [P.x,P.z,!!g.journey,s.life.pins.length,s.modalOpen,s.life.seen.length]')
            if not r[2]: break
        check('walk somewhere from the map', abs(r[0]-24.5) < 2.5 and abs(r[1]-21.5) < 2.5 and r[3] == 1 and not r[4] and r[5] > 600, r)
        gold = await G('return s.gold'); await pg.click('#btn-town'); await pg.click('[data-do="journal|story"]'); await pg.click('[data-do="festival"]'); await pg.wait_for_timeout(300); check('festival booth appears', await G('return w.getBlock(24,9,20)===B.FESTIVAL_BOOTH'))
        await G('s.inv.pack.egg=3;w.setBlock(12,9,25,B.SPRINKLER)'); await pg.click('#btn-town'); await pg.click('[data-do="festival"]'); await pg.click('[onclick="window._festivalContest()"]'); check('win the prize', await G('return s.gold') >= gold + 300); await pg.keyboard.press('Escape')
        await pg.keyboard.press('n'); await pg.wait_for_timeout(400); check('sprinkler waters overnight', await G('return w.getBlock(12,8,24)===B.WET_TILLED'))
        # the first-day guide, the settings, and what's new
        await G('window.was=JSON.stringify([s.life.quests,s.life.done,s.life.guide]);s.life.done=[];s.life.quests={s1:[0,0,0]};s.life.guide=0;g.closeModal();Object.assign(P,{x:11.5,y:9.001,z:26.2,vy:0});'); await pg.wait_for_timeout(700); t = [await G('return document.getElementById("guide-text").textContent')]
        for js in ('P.x+=3', 'P.yaw+=.7', 's.selectedId="hoe"', 'for(let i=0;i<3;i++)g.life.event("till")', 's.selectedId="seeds"', 'for(let i=0;i<3;i++)g.life.event("plant")', 's.selectedId="water"', 'for(let i=0;i<3;i++)g.life.event("water")', 's.life.done.push("s1")'):
            await G(js); n0 = len(t)
            for _ in range(20):
                await pg.wait_for_timeout(200); x = await G('return document.getElementById("guide-text").textContent')
                if x != t[-1]: t.append(x); break
        check('the guide walks you through the first day', len(t) == 10 and 'Maren' in t[8], t); await pg.click('#guide-ok'); await pg.wait_for_timeout(300); check('and then leaves you alone', await G('return s.life.guide===99&&document.getElementById("guide").classList.contains("hidden")'))
        await G('[s.life.quests,s.life.done,s.life.guide]=JSON.parse(window.was);g.settings.open()'); await pg.click('[data-s="lefty|flip"]'); await pg.click('[data-s="quality|low"]'); r = await G('return [document.body.classList.contains("lefty"),g.settings.level,document.getElementById("game-canvas").width<=innerWidth]'); await pg.click('[data-s="lefty|flip"]'); await pg.click('[data-s="quality|best"]'); await pg.click('[data-s="close|1"]'); check('settings work', r == [True, 0, True], r)
        await pg.evaluate('()=>{localStorage.setItem("tb_news","0");__game.state.life.news=0;__game.news.greet(false)}'); r = await G('return s.modalOpen'); await G('g.closeModal();g.news.greet(false)'); check('what\'s new shows once', r and not await G('return s.modalOpen'))
        # waving, sitting, and the festival game
        await G('Object.assign(P,{x:13.5,y:9.001,z:30.5,vy:0});w.setBlock(13,9,28,B.CHAIR);while(g.collidesPlayer(P.x,P.y,P.z))P.y++'); await pg.click('#btn-emote'); await pg.click('[data-e="1"]'); r = await G('return g.emoteNow()'); await G('g.interactTarget({type:"block",x:13,y:9,z:28,nx:0,ny:1,nz:0,block:B.CHAIR})'); await pg.wait_for_timeout(300); q = await G('return [g.emoteNow(),P.x,P.z]'); await pg.keyboard.down('w'); await pg.wait_for_timeout(400); await pg.keyboard.up('w'); t = await G('return [g.emoteNow(),P.seat]'); check('wave, sit and get up', r == 1 and q == [6, 13.5, 28.5] and t == [0, None], [r, q, t])
        await G('if(!s.festivalActive)g.act({t:"festival"});s.seasonIdx=0;s.gold=100;g.fair.start()'); await pg.wait_for_timeout(300); await G('g.fair.hurry(66)')
        for _ in range(60):
            if await G('const o=g.fair.things().find(o=>!o.gone);if(!g.fair.on||g.fair.score>=17)return true;Object.assign(P,{x:o.x,y:o.y+.01,z:o.z,vy:0});return false'): break
            await pg.wait_for_timeout(170)
        n = await G('return g.fair.score'); await G('g.fair.hurry(.01)'); await pg.wait_for_timeout(400); r = await G('return [s.gold,s.inv.trophies,g.valley.scores.list]'); check('win the egg hunt', n >= 16 and r[0] == 600 and r[1] == 1 and r[2] == [{'n': 'You', 's': n}], [n, r])
        # across the water: the ferry, the new people, and the second story
        await G('s.life.done.push("s7");g.life.start();s.timeMinutes=720;Object.assign(P,{x:22.6,y:9.001,z:25.6,vy:0})'); check('a letter from the Cove', await G('return !!s.life.quests.t1&&s.life.mail[0].from==="otto"')); await G('g.interactTarget({type:"block",x:21,y:9,z:24,nx:0,ny:1,nz:0,block:B.FERRY})'); await pg.wait_for_timeout(900); r = await G('return [s.place,Math.abs(P.y-9)<.2,s.npcs.filter(n=>n.home==="cove"&&n.alive&&Math.abs(n.y-(w.topAt(Math.floor(n.x),Math.floor(n.z))+1))<.1).length]'); check('sail to Saltbutton Cove', r == ['cove', True, 3], r)
        for who in ('otto', 'june', 'marlow'): await G('g.life.screens.talk(a)', who); await pg.wait_for_timeout(100)
        await G('g.life.screens.talk("otto")'); await pg.click('[data-do="finish|t1"]'); await G('g.life.screens.talk("otto")'); await pg.click('[data-do="finish|t2"]'); await G('for(let i=0;i<6;i++)g.life.event("covefind","shell");s.inv.pack.seaglass=5;s.inv.torches=9;s.inv.pack.jelly=5;s.life.deep=12;for(let i=0;i<5;i++)g.life.event("bonk");s.inv.pack.mossagate=5;s.inv.cobble=50;s.inv.pack.relic=3;s.inv.pack.seastew=1;s.inv.chairs=4;s.inv.tables=2')
        for q, who in (('t3', 'june'), ('t4', 'marlow'), ('t5', 'marlow'), ('t6', 'june'), ('t7', 'hazel'), ('t8', 'maren')):
            if q == 't5': await G('for(let i=0;i<5;i++)g.life.event("bonk","slime")')
            if q == 't7': await G('g.life.event("talk","maren");g.life.event("talk","june")')
            await G('g.life.screens.talk(a)', who); await pg.click(f'[data-do="finish|{q}"]'); await pg.wait_for_timeout(60)
        check('finish the second story', await G('return s.life.done.includes("t8")&&s.life.title==="Friend of Both Vegetables"')); await G('g.life.screens.shop("cove")'); await pg.click('[data-do^="covebuy|shelllamps"]'); await G('g.life.screens.shop("lights")'); await pg.click('[data-do^="covebuy|torches"]'); check('buy a shell lamp', await G('return s.inv.shelllamps>=3')); await pg.keyboard.press('Escape'); await G('s.life.deep=0;g.ferry()'); await pg.wait_for_timeout(300); check('sail home', await G('return s.place==="valley"&&!g.collidesPlayer(P.x,P.y,P.z)'))
        # animals, a pet, and the Burrow
        await G('s.gold=3000'); await pg.click('#btn-more'); await pg.click('#m-btn-shop'); await pg.click('[data-do="animal|cow"]'); await pg.click('[data-do="petshop"]'); await pg.click('[data-do="petkind|cat"]'); await pg.fill('#pet-name', 'Mittens <b>'); await pg.click('[data-do="petcol|3"]'); await pg.click('[data-do="adopt"]'); await pg.wait_for_timeout(500)
        r = await G('return [s.life.pet.kind,s.life.pet.name,s.life.pet.col,s.gold,g.pets.size,s.animals.some(a=>a.kind==="cow"&&Number.isFinite(a.x))]'); check('a cow and a cat', r[:4] == ['cat', 'Mittens <b>', 3, 2410] and r[4] == 1 and r[5], r)
        await G('g.interactTarget({type:"block",x:31,y:3,z:2,nx:0,ny:1,nz:0,block:B.HATCH})'); await pg.click('[data-do="descend|1"]'); await pg.wait_for_timeout(600); r = await G('return [s.place,P.y,g.foes.length,s.life.deep]'); check('down into the Burrow', r[0] == 'burrow' and abs(r[1]-9) < .1 and r[2] >= 3 and r[3] == 1, r)
        await G('const f=g.foes[0];P.x=f.x+1;P.z=f.z;'); n = await G('return Object.values(s.inv.pack).reduce((a,b)=>a+b,0)+s.inv.cobble')
        for _ in range(14):
            await G('const f=g.foes[0];if(f.alive)g.interactTarget({type:"foe",entity:f})'); await pg.wait_for_timeout(450)
        r = await G('return [g.foes[0].alive,Object.values(s.inv.pack).reduce((a,b)=>a+b,0)+s.inv.cobble,s.place]'); check('bonk something', r[0] is False and r[1] > n and r[2] == 'burrow', r)
        q = await G('let t=null;for(let x=3072;x<3120;x++)for(let z=0;z<48;z++)if(w.getBlock(x,9,z)===B.HATCH)t=[x,z];return t'); await G('g.interactTarget({type:"block",x:a[0],y:9,z:a[1],nx:0,ny:1,nz:0,block:B.HATCH})', q); await pg.wait_for_timeout(500); r = await G('return [P.z>64&&P.z<112,s.life.deep]'); check('the next floor', r == [True, 2], r)
        await pg.keyboard.press('n'); await pg.wait_for_timeout(500); r = await G('return [s.place,P.y,P.x,g.collidesPlayer(P.x,P.y,P.z)]'); check('morning puts you back in the mine', r[0] == 'valley' and r[1] < 4 and not r[3], r)
        await G('g.goFloor(1);'); await pg.wait_for_timeout(400); await G('g.hurtTest(9)'); await pg.wait_for_timeout(400); r = await G('return [s.place,g.hearts,Object.values(s.inv.pack).reduce((a,b)=>a+b,0)>0]'); check('bonked too often: back up, nothing lost', r == ['valley', 5, True], r); await G('g.goHome()')
        seed = await G('return w.seed'); await pg.click('#btn-pack'); await pg.click('[data-do="reset"]'); await pg.wait_for_timeout(900)
        check('reset makes a new valley', await G('return w.seed') != seed and await G('return w.edits.size') == 0 and not await G('return g.collidesPlayer(P.x,P.y,P.z)'))

        # ---- a new life: seeds, wild things, bugs, fish, cooking, crafting, friends, the story
        pg = await fresh(); await pg.evaluate('()=>{window.errs=[]}')
        do = lambda a: pg.click(f'#modal-card [data-do="{a}"]')
        r = await G('''const L=s.life,o={};o.start=[Object.keys(L.quests)[0],L.mail.length,s.inv.s_turnip];g.selectSlot(1);Object.assign(P,{x:13.5,y:9.001,z:29.5});
          for(const z of [28,29,30]){const x=12;for(let y=9;y<11;y++)w.setBlock(x,y,z,0);w.setBlock(x,8,z,B.GRASS);const at=b=>({type:'block',x,y:8,z,nx:0,ny:1,nz:0,block:w.getBlock(x,8,z)});g.selectSlot(1);g.interactTarget(at());g.selectSlot(6);g.interactTarget(at());g.selectSlot(2);g.interactTarget(at())}
          o.ready=g.life.readyFor('maren')&&g.life.readyFor('maren').id;return o'''); check('the story starts, and the first quest can be done', r['start'] == ['s1', 1, 6] and r['ready'] == 's1', r)
        await G('g.life.screens.talk("maren")'); await do('finish|s1'); check('hand it in and get the next one', await G('return s.life.done.includes("s1")&&!!s.life.quests.s2&&s.gold===280'))
        for f in ('pip', 'bram', 'dottie', 'gil', 'hazel', 'wren'): await G(f'g.life.screens.talk("{f}")')
        await G('g.life.screens.talk("maren")'); await do('finish|s2'); await pg.keyboard.press('Escape'); check('meet the whole town', await G('return !!s.life.quests.s3'))
        await G('s.inv.pack.pumpkin=2;g.life.screens.gifts("pip")'); await do('give|pip|pumpkin'); check('gifts are remembered', await G('return s.life.gifts.pip.pumpkin==="like"&&s.life.folk.pip.pts>=50')); await G('g.life.screens.gifts("pip")'); await do('give|pip|pumpkin'); check('one gift a day', await G('return s.inv.pack.pumpkin===1')); await pg.keyboard.press('Escape')
        r = await G('''const far=[];for(let x=-160;x<160;x+=20)for(let z=-160;z<160;z+=20)if(Math.hypot(x-18,z-18)>50)far.push(...g.wild.near({x,z,y:12},s.day,0,10,false,new Set(),12));s.timeMinutes=600;const f=far.find(q=>q.type==='forage'&&q.id!=='glowcap');Object.assign(P,{x:f.x+1,y:f.y+.01,z:f.z+1,vy:0});window.f=f;return f.id''')
        await pg.wait_for_timeout(1500); r2 = await G('const f=g.wildNow.find(q=>q.key===window.f.key);if(!f)return null;g.pickForage(f);return [g.life.have(f.id),g.wildNow.includes(f),!!s.life.found[f.id]]'); await pg.wait_for_timeout(900); check('forage, once a day each', r2 and r2[0] >= 1 and not r2[1] and r2[2] and await G('return !g.wildNow.some(q=>q.key===window.f.key)'), (r, r2))
        await G('g.selectSlot(5)'); r = await G('const b=g.wildNow.find(q=>q.type==="bug")||null;if(!b){return "none"}for(let i=0;i<40&&!s.life.found[b.id];i++){b.away=0;P.x=b.at.x+1;P.z=b.at.z;g.swingNet(b)}return !!s.life.found[b.id]'); check('catch a bug', r in (True, 'none'), r)
        r = await G('''const K=['cobble','planks'],o={};s.inv.pack={turnip:2,egg:1,trout:1,'cap*':1,cap:1};g.life.screens.kitchen();return s.life.level||1'''); await do('cook|meal_veg'); await do('cook|meal_fish'); check('cook from what you have', await G('return g.life.have("meal_veg")===1&&g.life.have("meal_fish")===1&&g.life.have("turnip")===1&&g.life.have("trout")===0')); check('locked recipes stay locked', await pg.locator('[data-do="cook|mushsoup"]').count() == 0 or await G('return g.life.level("cook")>=2'))
        await G('s.energy=20;g.life.screens.pack()'); await do('eat|' + ('meal_veg' if await G('return !!s.inv.pack.meal_veg') else 'meal_veg*')); check('food fills Focus', await G('return s.energy>=80'))
        await G('s.inv.planks=20;g.life.screens.workshop()'); await do('craft|chairs'); check('make a chair', await G('return s.inv.chairs===1&&s.inv.planks===14')); await pg.keyboard.press('Escape')
        r = await G('''Object.assign(P,{x:13.5,y:9.001,z:29.5,yaw:Math.PI/2});for(let y=9;y<11;y++)w.setBlock(14,y,31,0);w.setBlock(14,8,31,B.GRASS);g.selectSlot(g.getHotbarSlots().findIndex(q=>q.id==='chairs'));g.interactTarget({type:'block',x:14,y:8,z:31,nx:0,ny:1,nz:0,block:B.GRASS});const got=[w.getBlock(14,9,31)===B.CHAIR,g.valley.spins.get('14,9,31'),s.inv.chairs];g.selectSlot(3);g.interactTarget({type:'block',x:14,y:9,z:31,nx:0,ny:1,nz:0,block:B.CHAIR});return [...got,s.inv.chairs,g.valley.spins.has('14,9,31')]'''); check('chairs face you, and pack up again', r == [True, 1, 0, 1, False], r)
        r = await G('''s.inv.s_corn=2;s.life.seed='corn';w.setBlock(12,8,32,B.TILLED);w.setBlock(12,9,32,0);const p1=g.act({t:'plant',x:12,y:8,z:32,i:'corn'});w.setBlock(12,12,32,B.GLASS);const p2=g.act({t:'plant',x:12,y:8,z:32,i:'corn'});return [p1.why,p2.ok]'''); check('crops keep to their season, except under glass', r == ['season', True], r)
        r = await G('''g.valley.crops.set('12,9,30',{id:'blushberry',stage:3,wateredToday:false});g.interactTarget({type:'crop',x:12,y:9,z:30,nx:0,ny:1,nz:0,block:0});return [g.life.have('blushberry'),g.valley.crops.get('12,9,30')]'''); check('berries fruit again', r[0] == 1 and r[1] and r[1]['stage'] == 1, r)
        r = await G('s.inv.pack.turnip=8;g.life.screens.shrine();return 0'); await do('offer|garden|turnip'); check('give to the Old Turnip', await G('return g.valley.shrine.garden.turnip===5&&g.life.have("turnip")===3+0||g.valley.shrine.garden.turnip===5')); await pg.keyboard.press('Escape')
        r = await G('''let d=3;while(!g.valley.rainy(d)&&d<60)d++;s.day=d-1;const c=s.seasonIdx;w.setBlock(12,8,34,B.TILLED);w.setBlock(12,9,34,0);const v=g.valley;g.sleepNextDay();return [v.rainy(),w.getBlock(12,8,34)===B.WET_TILLED,(s.day-1)%7===0]'''); check('rain waters the garden', (r[0] and r[1]) or r[2], r)
        await G('s.life.glider=true;Object.assign(P,{x:20.5,y:30,z:40.5,vy:0,yaw:0})'); await pg.keyboard.down('Space'); await pg.wait_for_timeout(1200)
        for _ in range(40):
            if await G('return P.gliding'): break
            await pg.wait_for_timeout(100)
        await pg.wait_for_timeout(300); r = await G('return [P.vy,P.gliding,P.y]'); check('glide', r[1] and r[0] > -1.7 and r[2] > 20, r); await pg.keyboard.up('Space')
        await G('window.l=JSON.stringify([s.life.done,s.life.found,s.life.lv,s.life.gifts,s.inv]);window.sh=JSON.stringify(g.valley.shrine)'); kept = await pg.evaluate('()=>[l,sh]'); await pg.wait_for_timeout(100); await G('g.saveNow()'); await pg.reload(); await pg.wait_for_timeout(1200); check('all of it is saved', kept == await G('return [JSON.stringify([s.life.done,s.life.found,s.life.lv,s.life.gifts,s.inv]),JSON.stringify(g.valley.shrine)]'))

        # every screen opens without a hitch
        for sc in ['journal|story', 'journal|skills', 'journal|found', 'journal|folk', 'journal|mail', 'about|trout', 'kitchen', 'workshop', 'shrine', 'board', 'shop|seeds', 'shop|build', 'shop|tools', 'shop|food', 'shop|nets', 'pack', 'seeds', 'help', 'town|goals', 'town|build', 'book']:
            n, *a = sc.split('|'); t = await G('g.life.screens[a[0]](...a[1]);return document.getElementById("modal-card").textContent', [n, a]); check('screen ' + sc, len(t) > 30 and not any(x in t for x in ('undefined', 'NaN', '[object')), t[:200])
        await pg.keyboard.press('Escape')

        # the town: chip in, watch it go up, get the perk. Team goals count what you do and pay out
        await G('s.gold=1000;s.inv.planks=60;s.inv.cobble=80;s.inv.pack.iron=9;g.life.screens.town("build")'); press = lambda q: pg.evaluate('(q)=>document.querySelector(`#modal-card [data-do="${q}"]`).click()', q); await press('chip|lamps|$'); await press('chip|lamps|planks'); half = await G('return [w.getBlock(29,9,23)===B.LAMP,g.valley.has("lamps"),s.gold,s.inv.planks]')
        await press('chip|lamps|cobble'); await press('chip|lamps|iron'); check('building Lamp Lane together', not half[1] and half[2:] == [700, 20] and await G('return g.valley.has("lamps")&&w.getBlock(35,9,35)===B.LAMP&&s.inv.pack.iron===3'), half); check('locked until there are stars', await pg.evaluate('()=>!document.querySelector(`#modal-card [data-do="chip|market|$"]`)'))
        await G('g.valley.week={n:g.valley.week.n,size:1,got:{},done:[]};g.valley.stars=0;const q=g.valley.goals().find(x=>["fish","forage","harvest"].includes(x.k))||g.valley.goals()[0];window.__q=q.k;for(let i=0;i<q.n;i++)g.valley.tally(q.k,1,"You");g.life.hall.news();s.gold=0;g.life.screens.town("goals")'); await press('prizes'); check('a team goal pays out once', await G('return s.gold===200&&g.valley.stars===1&&!g.life.hall.waiting().length')); await pg.keyboard.press('Escape')

        # it's all still there after closing the game
        await G('g.valley.book=[{n:"You",s:1,d:1}];g.saveNow()'); was = await G('return JSON.stringify([g.valley.town,g.valley.stars,g.valley.week,g.valley.book,s.life.cheers])'); await pg.reload(); await pg.wait_for_timeout(1500); now = await G('return JSON.stringify([g.valley.town,g.valley.stars,g.valley.week,g.valley.book,s.life.cheers])'); check('the town is saved when you play alone', was == now and '"iron":6' in now, [was, now])

        # the farm: a tree from sapling to fruit by tapping, a trap on the river, and a coop you place yourself
        await G('s.gold=3000;Object.assign(s.inv,{planks:200,cobble:80,traps:1,s_apple:1});s.life.seed="apple";s.selectedId="seeds";Object.assign(P,{x:14.5,y:9.001,z:30.6,yaw:3.1,pitch:-.5});g.interactTarget({type:"block",x:14,y:8,z:33,nx:0,ny:1,nz:0,block:w.getBlock(14,8,33)})'); check('a sapling goes in the grass', await G('return g.crops.has("14,9,33")&&s.inv.s_apple===0'))
        await G('g.valley.setCrop("14,9,33",{id:"apple",stage:6,wateredToday:false});g.rebuild();const f0=g.life.have("apple");window.__f0=f0;s.selectedId="walk";g.interactTarget({type:"crop",x:14,y:9,z:33,nx:0,ny:1,nz:0,block:0})'); check('and gives fruit', await G('return g.life.have("apple")===window.__f0+2&&g.crops.get("14,9,33").stage===4'))
        await G('s.selectedId="pick";g.interactTarget({type:"crop",x:14,y:9,z:33,nx:0,ny:1,nz:0,block:0})'); check('and can be moved', await G('return s.inv.s_apple===1&&!g.crops.has("14,9,33")'))
        await G('s.selectedId="traps";let x=17;while(w.getBlock(x,8,26)!==B.WATER)x++;window.__t=[x+1,9,26];Object.assign(P,{x:x-1.5,y:9.001,z:26.5});g.interactTarget({type:"block",x:x+1,y:8,z:26,nx:0,ny:1,nz:0,block:B.WATER})'); check('a trap floats on the river', await G('return w.getBlock(...window.__t)===B.TRAP&&s.inv.traps===0'))
        await G('g.valley.setTrap(window.__t.join(),{item:"trout",n:2});window.__f0=g.life.have("trout");s.selectedId="walk";g.interactTarget({type:"block",x:window.__t[0],y:9,z:26,nx:0,ny:1,nz:0,block:B.TRAP})'); check('and catches fish', await G('return g.life.have("trout")===window.__f0+2'))
        flat = await G('for(let z=38;z<70;z++)for(let x=-20;x<60;x++){const f=g.valley.shedFits("coop",x,z,0);if(f.ok)return [x,z,f.y]}'); await G('Object.assign(P,{x:a[0]+2.5,y:a[2]+.001,z:a[1]+6.2,yaw:0,face:0,faceTo:0,vy:0});g.life.screens.shop("seeds")', flat); await press('shedgo|coop'); await pg.wait_for_selector('#placing:not(.hidden)'); await pg.wait_for_timeout(1200); await pg.evaluate('()=>document.getElementById("placing-yes").click()'); await pg.wait_for_timeout(600); check('a coop goes up where you choose', await G('return g.valley.sheds.length===1&&s.gold===2500'), flat)
        await G('for(const a of s.animals)a.readyDrop=true;window.__f0=g.life.have("egg");g.life.screens.shed(g.valley.sheds[0].id)'); await press('gatherup|h1'); check('one tap collects the eggs', await G('return g.life.have("egg")>window.__f0')); await pg.keyboard.press('Escape'); await G('g.saveNow()'); await pg.reload(); await pg.wait_for_timeout(1500); check('coops and traps are saved', await G('return g.valley.sheds.length===1&&g.valley.traps.size===1&&s.animals.some(a=>a.home==="h1")'))

        # somebody notices the coop, once as news and then as one of the things they say; prices climb; a full basket gives one each
        await G('s.life.heard=[];g.life.screens.talk("pip")'); t1 = await pg.inner_text('#modal-card'); r = await G('return [g.life.noticed("pip").some(x=>x.includes("Clover inspected")),s.life.heard.length]'); check('Pip has seen your coop', 'Clover inspected' in t1 and r == [True, 1], [t1[:200], r])
        r = await G('const had=g.valley.animals.length;for(let i=0;i<9;i++)g.valley.apply({t:"animal",kind:"cow"});g.life.screens.shop("seeds");const t=document.querySelector(`#modal-card [data-do="animal|cow"]`).textContent;return [had,g.valley.animals.length,t]'); check('the next cow costs more', int(r[2][:-1]) > 400, r); await pg.keyboard.press('Escape')

        # selling: one, all, a whole group, spare blocks; undo gives it back, unless the gold is gone
        await G('s.gold=100;Object.assign(s.inv,{planks:20,chairs:2});s.inv.pack={turnip:3,"turnip*":1,trout:2,egg:1}'); await pg.evaluate('()=>document.getElementById("btn-pack").click()'); tap = lambda q: pg.evaluate('(q)=>document.querySelector(`#modal-card [data-do="${q}"]`).click()', q); bag = lambda: G('return [s.gold,s.inv.planks,s.inv.chairs,s.inv.pack.turnip||0,s.inv.pack["turnip*"]||0,s.inv.pack.trout||0]')
        await tap('sell|turnip'); a = await bag(); await tap('sell|trout|all'); b2 = await bag(); await tap('sellall|crop'); c2 = await bag(); await tap('sell|planks|all'); await tap('sell|chairs'); d2 = await bag()
        check('sell one, all, a group, and spares', [a, b2, c2, d2] == [[145, 20, 2, 2, 1, 2], [265, 20, 2, 2, 1, 0], [423, 20, 2, 0, 0, 0], [455, 0, 1, 0, 0, 0]], [a, b2, c2, d2])
        for _ in range(5): await tap('unsell')
        check('undo gives it all back', await bag() == [100, 20, 2, 3, 1, 2] and not await pg.query_selector('#undo-sale'), await bag())
        await tap('sell|trout|all'); await G('s.gold=5'); await tap('unsell'); check('no undo once the gold is spent', await bag() == [5, 20, 2, 3, 1, 0]); await G('s.gold=200')

        # the character creator: male and female, every choice draws, cancel puts it back, save keeps it
        was = await G('return s.look'); await do('wardrobe'); await pg.click('[data-p="body"][data-i="1"]'); r = await G('return g.LOOKP.readLook(g.creator.look)'); check('changing to female brings long hair', r['body'] == 1 and r['style'] == 9 and r['eyes'] == 1, r)
        n = 0
        for tab in ('body', 'face', 'hair', 'clothes'):
            await pg.click(f'[data-tab="{tab}"]'); n += await pg.evaluate('()=>{let n=0;const all=[...document.querySelectorAll("#c-list button")].map(b=>[b.dataset.p,b.dataset.i]);for(const [p,i] of all){const b=document.querySelector(`#c-list [data-p="${p}"][data-i="${i}"]`);if(b){b.click();n++}}return n}'); await pg.wait_for_timeout(150)
        check('every choice can be picked', n > 100, n); await pg.click('[data-c="dice"]'); await pg.click('[data-c="cancel"]'); check('cancel changes nothing', await G('return s.look') == was and not await G('return s.modalOpen'))
        await pg.evaluate('()=>document.getElementById("m-btn-look").click()'); await pg.click('[data-c="dice"]'); r = await G('return g.creator.look'); await pg.click('#c-done'); check('save keeps the new look', await G('return s.look') == r and r != was)

        # an old save from before all this: gold, hearts and seeds carry over, and the new buildings aren't blocked
        await pg.evaluate('''()=>{const cell=(x,y,z,b)=>[(x&15)+(z&15)*16+(y+32)*256,b];localStorage.setItem('turnip_bottom_v1',JSON.stringify({gen:1,seed:77,edits:[[0,0,[...cell(4,9,5,8),...cell(12,9,1,8)]]],crops:[['9,9,22',{id:'turnip',stage:2,wateredToday:false}]],kegs:[['11,9,18',{itemName:'Smoked Trout',ready:false}]],beehives:[],
          state:{day:6,seasonIdx:1,gold:999,energy:50,waterLevel:5,tools:{canLevel:2,pickLevel:1},timeMinutes:600,animals:[],inv:{seeds:7,planks:3,pack:{turnip:4,egg:0}},stats:{harvested:9},npcs:[{id:'maren',hearts:3,giftedToday:true}],player:{x:13.5,y:9.001,z:29.5,yaw:0,pitch:0}}}));window.addEventListener('pagehide',e=>e.stopImmediatePropagation(),true);window.stop&&0}''')
        c2 = await b.new_context(viewport={'width': 480, 'height': 360}); old = await pg.evaluate('()=>localStorage.getItem("turnip_bottom_v1")'); pg = await c2.new_page(); pg.on('pageerror', lambda e: check('no page errors', False, str(e))); await pg.add_init_script('if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem("turnip_bottom_v1",' + __import__('json').dumps(old) + ')}'); await pg.goto(PAGE); await pg.wait_for_timeout(1000); await pg.click('#c-done')
        r = await G('return [s.gold,s.life.folk.maren.pts,s.inv.s_sunmelon,s.inv.seeds,g.life.have("turnip"),w.getBlock(4,9,5)===B.HOUSE_PART,w.getBlock(12,9,1)===B.PLANKS,g.valley.kegs.get("11,9,18").item,s.life.mail.length,s.day,!!g.valley.crops.get("9,9,22")]'); check('old saves come along', r == [999, 300, 7, 0, 4, True, True, 'trout', 1, 6, True], r)

        # the camera button names the view it gives you, and your choice sticks
        t = await pg.evaluate('()=>document.getElementById("cam-label").textContent'); await pg.evaluate('()=>document.getElementById("btn-cam").click()'); ok = '1st' in t and not await G('return s.thirdPerson') and '3rd' in await pg.evaluate('()=>document.getElementById("cam-label").textContent')
        await pg.reload(); await pg.wait_for_timeout(1000); check('camera button and view agree', ok and not await G('return s.thirdPerson') and 'Switch to 3rd' in await pg.evaluate('()=>document.getElementById("m-cam-label").textContent'))

        # phone: drag to look, hold to dig
        pg = await fresh(390, 780, True); s = await pg.evaluate('()=>[document.documentElement.scrollWidth,document.getElementById("touch-controls").classList.contains("hidden")]'); check('phone layout', s == [390, False], s)
        # a villager near the top of the screen: the window stays open after the tap
        await G('s.selectedId="walk";s.timeMinutes=500;Object.assign(P,{x:13.5,y:9.001,z:32.5,vy:0,yaw:0,pitch:-.2})'); await pg.wait_for_timeout(600); await G('const n=s.npcs.find(n=>n.alive&&Math.hypot(n.x-P.x,n.z-P.z)<20)||s.npcs[0];window.who=n.id;Object.assign(P,{x:n.x+.5,z:n.z+6,yaw:0,y:9.001});g.zoomTo(5.4)'); await pg.wait_for_timeout(2000)
        for _ in range(12):                                # not while they're behind the corner of a house
            n = await G('const n=s.npcs.find(n=>n.id===who);return [n.x,n.y+.9,n.z]'); q = await spot(*n)
            if await G('const h=g.pickTarget(a.x,a.y,true);return !!h&&h.type==="npc"', q): break
            await pg.wait_for_timeout(500)
        await pg.touchscreen.tap(q['x'], q['y']); await pg.wait_for_timeout(700); check('a tapped villager keeps talking', await G('return s.modalOpen'), q); await pg.evaluate('()=>{const b=document.querySelector(\'#modal-card [aria-label="Close"]\');b&&b.click()}')
        # legs really swing while you walk (stick, tap or keys), and stop when you do
        await G('s.selectedId="walk";s.thirdPerson=true;Object.assign(P,{x:13.5,y:9.001,z:32.5,vy:0,yaw:0})'); await pg.keyboard.down('d'); await pg.wait_for_timeout(500); r = await pg.evaluate(LEGS); await pg.keyboard.up('d'); check('legs swing when you walk', r and min(r) > 0.5, r)
        await pg.wait_for_timeout(2500); r = await pg.evaluate(LEGS); check('and rest when you stand', max(r) < 0.05, r)
        # tap to move: walk to a spot, walk up to a chest and open it, the stick wins, tools still work close by; then zooming
        async def tap(x, y, z): q = await spot(x, y, z); await pg.touchscreen.tap(q['x'], q['y'])
        async def until(js, ms=9000):
            for _ in range(ms // 100):
                if await G('return !!(' + js + ')'): return True
                await pg.wait_for_timeout(100)
            return False
        await G('''s.selectedId='walk';s.thirdPerson=true;s.timeMinutes=780;s.festivalActive=true;g.zoomTo(9);for(let x=9;x<18;x++)for(let z=25;z<34;z++){for(let y=9;y<14;y++)w.setBlock(x,y,z,0);w.setBlock(x,8,z,B.GRASS);w.setBlock(x,7,z,B.DIRT)}for(const y of [9,10])for(let x=11;x<16;x++)w.setBlock(x,y,29,B.COBBLE);Object.assign(P,{x:13.5,y:9.001,z:32.5,vy:0,yaw:0,pitch:-1.1})'''); await pg.wait_for_timeout(2500)
        await tap(14.5, 9, 26.5); check('walk around a wall to where you tap', await until('!g.trip&&Math.hypot(P.x-14.5,P.z-26.5)<1.2') and await G('return Math.abs(P.y-9)<.1'), await G('return [P.x,P.y,P.z]'))
        await G('g.zoomTo(5.4);for(const y of [9,10])for(let x=11;x<16;x++)w.setBlock(x,y,29,0);w.setBlock(12,9,26,B.CHEST);g.valley.chests.set("12,9,26",{items:{}});Object.assign(P,{x:14.5,y:9.001,z:33.2,yaw:.3,pitch:-.4})'); await pg.wait_for_timeout(1200); far = await G('return Math.hypot(P.x-12.5,P.z-26.5)>6.8'); await tap(12.5, 9.5, 26.6); check('walk up to a chest and open it', far and await until('s.modalOpen&&!g.trip') and await G('return Math.hypot(P.x-12.5,P.z-26.5)<4'), await G('return [P.x,P.z,s.modalOpen]')); await pg.evaluate('()=>document.querySelector(\'#modal-card [aria-label="Close"]\').click()')
        await G('Object.assign(P,{x:13.5,y:9.001,z:32.5,yaw:0,pitch:-.5});s.selectedId="hoe"'); await pg.wait_for_timeout(1000); await tap(14.5, 9, 30.5); check('a tool still works close by', await until('w.getBlock(14,8,30)===B.TILLED') and not await G('return g.trip')); await tap(15.5, 9, 25.6); check('and walks when it is too far', await until('g.trip', 1000) or await G('return P.z<32'))
        await pg.keyboard.down('s'); await pg.wait_for_timeout(300); check('steering yourself cancels it', not await G('return g.trip')); await pg.keyboard.up('s')
        z = await G('return g.zoom'); await pg.tap('#btn-zoom-out'); ok = await G('return g.zoom') > z
        for _ in range(9): await pg.tap('#btn-zoom-in')
        ok = ok and not await G('return s.thirdPerson'); await pg.tap('#btn-zoom-out'); check('zoom buttons, all the way in and back out', ok and await G('return s.thirdPerson'))
        cd = await pg.context.new_cdp_session(pg); touch = lambda t, xs: cd.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [{'x': x, 'y': 330, 'id': i} for i, x in enumerate(xs)]}); was = await G('return [g.zoom,P.yaw,P.x,P.z]'); await touch('touchStart', [140]); await touch('touchStart', [140, 260])
        for i in range(8): await touch('touchMove', [140 + i * 4, 260 - i * 4])
        await touch('touchEnd', []); await pg.wait_for_timeout(300); r = await G('return [g.zoom,P.yaw,P.x,P.z,!!g.trip,visualViewport.scale]'); check('pinch to zoom, and nothing else happens', r[0] > was[0] * 1.5 and r[1:4] == was[1:] and r[4:] == [False, 1], [was, r])
        # the same at a real phone's speed: standing, walking, jumping and coming back in the river
        c = await b.new_context(viewport={'width': 390, 'height': 780}, has_touch=True, is_mobile=True); await c.add_init_script(FAST); pg = await c.new_page(); pg.on('pageerror', lambda e: check('no page errors', False, str(e))); await pg.goto(PAGE); await pg.wait_for_timeout(1500); await pg.click('#c-done'); await pg.wait_for_timeout(300)
        steady = await G('return new Promise(d=>{let n=0,air=0;const f=()=>{if(!P.onGround)air++;if(++n<30)requestAnimationFrame(f);else d(air)};f()})'); good = 'return [P.y,P.seen,P.camY,...g.vp].every(Number.isFinite)'; check('stands still on a fast phone', steady == 0 and await G(good), steady)
        y0 = await G('return P.y'); await G('s.thirdPerson=true'); await pg.keyboard.down('a'); await pg.wait_for_timeout(1500); r = await pg.evaluate(LEGS); await pg.keyboard.up('a'); check('legs swing on a fast phone', r and max(r) > 0.2, r)
        await pg.keyboard.down('Space'); up = False
        for _ in range(30):
            await pg.wait_for_timeout(100); up = up or await G('return P.y') > y0 + 0.1
        await pg.keyboard.up('Space'); check('jumps on a fast phone', up and await G(good))
        for where in ('for(let x=14;x<22;x++)if(w.getBlock(x,8,29)===B.WATER){Object.assign(P,{x:x+.5,y:8.6,z:29.5});break}', 'Object.assign(P,{x:12.5,y:11,z:29.5})'):
            await G(where + ';g.saveNow()'); await pg.reload(); await pg.wait_for_timeout(1200); check('comes back in without a black screen', await G(good))
        await b.close()
    print('\nAll good' if not fails else f'\n{len(fails)} failed: {fails}'); sys.exit(bool(fails))
asyncio.run(main())
