"""Two phones and a computer play in one valley, through the real screens. Run: node build.mjs --test && python3 tests/together.py [folder for pictures]"""
import asyncio, os, subprocess, sys
from playwright.async_api import async_playwright
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); PORT = 8793; URL = f'http://localhost:{PORT}'; PICS = sys.argv[1] if len(sys.argv) > 1 else None
# Phones draw 120 pictures a second; this slow test browser can't, so the game is told that's how much time passes between pictures
LEGS = '''async(look)=>{const legs=async(look)=>{const g=__game,seen=[];for(let i=0;i<30;i++){await new Promise(r=>requestAnimationFrame(r));const l=g.legsOf(look);if(l)seen.push(l)}return [0,1,2,3].map(k=>Math.max(...seen.map(l=>l[k]))-Math.min(...seen.map(l=>l[k])))};return legs(look)}'''
FAST = '(()=>{const R=window.requestAnimationFrame.bind(window);let t=performance.now();window.requestAnimationFrame=f=>R(()=>f(t+=8.3))})()'
fails = []
def check(name, ok, info=''):
    print(('ok   ' if ok else 'FAIL ') + name, info if not ok else '', flush=True)
    if not ok: fails.append(name)

async def main():
    srv = subprocess.Popen(['node', '--no-warnings', 'tests/fake-cloudflare.mjs', 'dist-test', str(PORT)], cwd=ROOT, stdout=subprocess.PIPE); srv.stdout.readline()
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
            async def device(w, h, phone):
                c = await b.new_context(viewport={'width': w, 'height': h}, has_touch=phone, is_mobile=phone); await c.add_init_script(FAST); pg = await c.new_page(); pg.set_default_timeout(15000)
                pg.on('pageerror', lambda e: check('no page errors', False, str(e))); await pg.goto(URL); return pg
            G = lambda pg, js, a=None: pg.evaluate('(a)=>{const g=__game,s=g.state,w=g.world,B=g.B,P=g.player,link=g.link;' + js + '}', a)
            async def until(pg, js, a=None, ms=8000):
                for _ in range(ms // 100):
                    if await G(pg, 'return !!(' + js + ')', a): return True
                    await pg.wait_for_timeout(100)
                return False
            async def pic(pg, name):
                if PICS: await pg.screenshot(path=f'{PICS}/{name}.png')
            async def sign_up(pg, name, body=0):
                await pg.click('#s-up'); await pg.fill('#a-user', name); await pg.fill('#a-pass', name + '-password'); await pic(pg, 'signup'); await pg.click('#a-go'); await pg.wait_for_selector('#r-code'); await pic(pg, 'recovery'); await pg.click('#r-go'); await pg.wait_for_selector('#c-done'); await pg.click(f'[data-p="body"][data-i="{body}"]'); await pg.wait_for_timeout(600); await pic(pg, 'creator' + str(body)); await pg.click('#c-done'); await pg.wait_for_selector('#v-join')

            ann = await device(390, 780, True); await ann.wait_for_selector('#s-up'); await ann.wait_for_timeout(1500); await pic(ann, 'door'); await ann.route('**/api/look', lambda r: r.abort()); await sign_up(ann, 'Ann'); await ann.unroute('**/api/look'); await pic(ann, 'valleys0')
            await ann.click('#v-new'); await ann.fill('#q-in', 'Test Hollow'); await ann.click('#q-go'); check('start a valley', await until(ann, 'link&&link.online')); await ann.wait_for_selector('#c-done'); check('people without a saved look are asked once inside', True); await ann.click('#c-done')
            await ann.wait_for_timeout(800); seen = await G(ann, 'return [P.y,P.seen,P.camY,...g.vp].every(Number.isFinite)&&!document.getElementById("hover-text").textContent.includes("Valley")'); check('no black screen after signing in', seen)
            await ann.click('#btn-friends'); await ann.wait_for_selector('#p-copy'); code = (await ann.inner_text('#modal-card .font-mono')).strip(); await ann.click('#p-x')

            bob = await device(390, 780, True); await bob.wait_for_selector('#s-up'); await sign_up(bob, 'Bob', 1); await bob.click('#v-join'); await bob.fill('#q-in', code.lower()); await bob.click('#q-go')
            check('join with a code', await until(bob, 'link&&link.online')); check('they see each other', await until(ann, 'link.people.size===1') and await until(bob, 'link.people.size===1'))
            await G(ann, 'g.enterFarmhouse()'); await G(bob, 'g.enterFarmhouse()'); check('meet inside the farmhouse', await until(ann, '[...link.people.values()].some(q=>q.at&&q.at[0]>1020&&q.at[0]<1040)')); await ann.wait_for_timeout(600); await pic(ann, 'house'); await G(ann, 'g.exitFarmhouse()'); await G(bob, 'g.exitFarmhouse()')
            await G(ann, 's.life.pet={kind:"dog",col:1,name:"Rex"};g.saveNow()'); check('see a friend\'s dog', await until(bob, 'g.pets.size===1&&[...g.pets.values()][0].look.name==="Rex"'))
            await G(bob, 'g.doEmote(2)'); check('see a friend dance', await until(ann, '[...link.people.values()][0].at[5]===2')); await G(ann, 's.inv.pack.trout=3;g.life.screens.friend([...link.people.keys()][0])'); await pic(ann, 'friend'); await ann.click('[data-do^="hand|"]'); await ann.click('[data-do="handover|trout|3"]')
            check('hand over some fish', await until(bob, 's.inv.pack.trout===3') and await G(ann, 'return !s.inv.pack.trout')); await ann.keyboard.press('Escape')
            await G(bob, 'g.doEmote(0);g.fishing.active=g.fishing.reeling=g.fishing.big=true;g.fishing.helped=0;Object.assign(g.fishing,{at:.5,y:.4,v:0,size:.9,pull:.1,done:.7,next:9,goal:.5,bigLeft:30,fish:"trout",bobber:{x:1,y:9,z:1}})'); check('a friend with a whopper asks for help', await until(ann, '[...link.people.values()][0].at[5]===7')); await G(ann, 'g.interactTarget({type:"friend",entity:{q:[...link.people.values()][0],x:P.x,y:P.y,z:P.z}})'); check('help lands it, and both get fish', await until(bob, 's.inv.pack.trout>=6||(s.inv.pack.trout||0)+(s.inv.pack["trout*"]||0)>=6', None, 40000) and await until(ann, 's.inv.pack.trout===3'))
            await G(ann, 'g.goFloor(1)'); await G(bob, 'g.goFloor(1)'); check('same creatures in the Burrow', await until(ann, 'g.foes.length>0') and await G(ann, 'return g.foes.map(f=>f.id+f.kind).join()') == await G(bob, 'return g.foes.map(f=>f.id+f.kind).join()')); await pic(ann, 'burrow')
            await G(bob, 's.tools.pickLevel=3'); hp = await G(bob, 'const f=g.foes[0];P.x=f.x+1;P.z=f.z;return f.hp'); await bob.wait_for_timeout(400)
            for _ in range(6): await G(bob, 'g.interactTarget({type:"foe",entity:g.foes[0]})'); await bob.wait_for_timeout(450)
            check('a creature bonked for one is bonked for all', await until(ann, 'g.foes[0].alive===false')); await G(ann, 'g.goHome()'); await G(bob, 'g.goHome()')
            check('same land', await G(ann, 'return w.seed') == await G(bob, 'return w.seed'))

            # a visitor can look but not dig; then the owner lets them build
            await G(bob, 'Object.assign(P,{x:13.5,y:9.001,z:29.5,vy:0})'); await bob.wait_for_timeout(400)
            await G(bob, 'g.digBlock(13,8,31,w.getBlock(13,8,31))'); check('visitors can\'t dig', await G(bob, 'return w.getBlock(13,8,31)!==B.AIR&&s.inv.dirt===0'))
            await ann.click('#btn-friends'); await ann.click('.p-role[data-r="1"]'); await ann.wait_for_timeout(300); await pic(ann, 'friends'); await ann.click('#p-x'); check('now they can build', await until(bob, 'link.role===1'))
            await G(bob, 'g.digBlock(13,8,31,w.getBlock(13,8,31))'); check('dig, and the owner sees it', await until(ann, 'w.getBlock(13,8,31)===B.AIR') and await until(bob, 's.inv.dirt===1'))
            await G(bob, 'g.selectSlot(g.getHotbarSlots().findIndex(q=>q.id==="chests"));g.interactTarget({type:"block",x:13,y:8,z:32,nx:0,ny:1,nz:0,block:w.getBlock(13,8,32)})'); check('place a chest', await until(ann, 'w.getBlock(13,9,32)===B.CHEST'))

            # sharing through the chest, with both looking at it
            await G(ann, 'Object.assign(P,{x:11.8,y:9.001,z:30.5,vy:0,yaw:-2.6});g.selectSlot(0)'); await G(bob, 'g.selectSlot(0)'); await ann.wait_for_timeout(500)
            for pg in (ann, bob): await G(pg, 'g.interactTarget({type:"block",x:13,y:9,z:32,nx:0,ny:1,nz:0,block:B.CHEST})')
            await ann.click('[onclick="window._chest(\'put\',\'planks\',16)"]'); await bob.wait_for_selector('[onclick="window._chest(\'take\',\'planks\',16)"]'); await pic(bob, 'chest'); await bob.click('[onclick="window._chest(\'take\',\'planks\',16)"]')
            check('hand over planks', await until(bob, 's.inv.planks===32') and await G(ann, 'return s.inv.planks') == 0); await ann.click('#modal-card [aria-label="Close"]'); await bob.click('#modal-card [aria-label="Close"]')

            # both grab one ripe turnip at the same moment
            await G(ann, 'Object.assign(P,{x:11.5,y:9.001,z:23.5})'); await G(bob, 'Object.assign(P,{x:11.5,y:9.001,z:21.5})'); await ann.wait_for_timeout(500)
            t0 = await G(ann, 'return g.life.have("turnip")') + await G(bob, 'return g.life.have("turnip")')
            await asyncio.gather(*[G(pg, 'g.interactTarget({type:"crop",x:9,y:9,z:22,nx:0,ny:1,nz:0,block:0})') for pg in (ann, bob)]); await ann.wait_for_timeout(600)
            check('one turnip, one owner', await G(ann, 'return g.life.have("turnip")') + await G(bob, 'return g.life.have("turnip")') == t0 + 1 and not await G(ann, 'return g.crops.has("9,9,22")'))

            # a coop one friend builds is there for the other, animals and all
            await G(ann, 's.gold=900;s.inv.planks=80;s.inv.cobble=40;let q=null;for(let z=38;z<60&&!q;z++)for(let x=-6;x<50&&!q;x++){const f=g.valley.shedFits("coop",x,z,0);if(f.ok)q=[x,z,f.y]}Object.assign(P,{x:q[0]+2.5,y:q[2]+.001,z:q[1]+6});window.__q=q;'); await ann.wait_for_timeout(500); await G(ann, 'const q=window.__q;g.act({t:"shed",k:"coop",x:q[0],y:q[2],z:q[1],r:0},{})'); check('friends see your coop', await until(bob, 'g.valley.sheds.length===1&&s.animals.some(a=>a.home==="h1")&&w.getBlock(g.valley.sheds[0].x+1,g.valley.sheds[0].y,g.valley.sheds[0].z+1)===B.HAY')); await G(ann, 's.gold=200;s.inv.planks=0'); await G(ann, 'Object.assign(P,{x:11.5,y:9.001,z:23.5})')

            # the Old Turnip is everyone's
            await G(ann, 's.inv.pack.sunmelon=2;g.life.screens.shrine()'); await ann.click('[data-do="offer|garden|sunmelon"]'); check('gifts to the Old Turnip are shared', await until(bob, 'g.valley.shrine.garden&&g.valley.shrine.garden.sunmelon===2') and await until(ann, '!s.inv.pack.sunmelon')); await ann.click('#modal-card [data-do="close"]')

            # chat, walking and what it looks like
            await G(ann, 'Object.assign(P,{x:13.5,y:9.001,z:29.5,yaw:3.0,pitch:-0.15,vy:0})'); await G(bob, 'Object.assign(P,{x:12.6,y:9.001,z:32.5,yaw:0.3,vy:0})')
            await bob.click('#btn-friends'); await bob.click('#p-look'); await bob.click('[data-tab="clothes"]'); await bob.click('[data-p="outfit"][data-i="2"]'); await bob.click('[data-p="shirt"][data-i="5"]'); await bob.click('#c-done'); blook = await G(bob, 'return s.look'); check('a friend sees your new look', await until(ann, '[...link.people.values()][0].look===a', blook)); await bob.tap('#btn-chat'); await bob.fill('#chat-input', 'Nice turnips <b>friend</b>!'); await bob.press('#chat-input', 'Enter')
            check('chat arrives as plain text', await until(ann, 'document.getElementById("chat-lines").textContent.includes("Nice turnips <b>friend</b>!")')); await ann.wait_for_timeout(900); await pic(ann, 'together')
            await bob.keyboard.down('w'); await bob.wait_for_timeout(500); r = await ann.evaluate(LEGS, blook); check('a friend\'s legs swing as they walk', r and max(r) > 0.3, r); await bob.keyboard.up('w'); q = await G(bob, 'return [P.x,P.y,P.z]'); check('friends move', await until(ann, 'Math.hypot([...link.people.values()][0].at[0]-a[0],[...link.people.values()][0].at[2]-a[2])<0.3', q))
            a1, a2 = await asyncio.gather(*[G(pg, 'return s.npcs.map(n=>[n.x,n.z]).concat(s.animals.map(n=>[n.x,n.z]))') for pg in (ann, bob)]); far = max(abs(x[0]-y[0]) + abs(x[1]-y[1]) for x, y in zip(a1, a2)); check('villagers and animals in the same spots', far < 2.5, far)      # they walk slowly here because the test browser is slow, but head for the same places
            check('same clock', abs(await G(ann, 'return s.timeMinutes') - await G(bob, 'return s.timeMinutes')) < 2)

            # night: it takes both
            await ann.click('#btn-more'); await ann.click('#m-btn-sleep'); check('waiting for the other', await until(ann, 'document.getElementById("bed-text").textContent.includes("1 of 2")')); await ann.wait_for_timeout(300); await pic(ann, 'bed'); check('still today', await G(ann, 'return s.day') == 1)
            await bob.click('#btn-sleep'); check('morning for both', await until(ann, 's.day===2') and await until(bob, 's.day===2') and await G(ann, 'return s.energy>=100&&!link.asleep'))

            # going back to this morning: the owner picks a copy, everybody lands back in it with their own bags
            await G(ann, 's.gold=333;w.within(0,0);g.act({t:"place",x:12,y:9,z:35,i:"planks"},{});s.inv.planks=5'); await until(bob, 'w.getBlock(12,9,35)===B.PLANKS'); await ann.click('#btn-friends'); await ann.click('#p-old'); await ann.wait_for_selector('.b-pick'); await pic(ann, 'copies'); await ann.locator('.b-pick').first.click(); await pic(ann, 'copies2'); await ann.click('#b-go'); await ann.click('#b-go')
            check('back to this morning, for both', await until(ann, 'link&&link.online&&w.getBlock(12,9,35)===B.AIR&&s.day===2&&s.gold===333') and await until(bob, 'link&&link.online&&w.getBlock(12,9,35)===B.AIR&&s.day===2')); await ann.wait_for_timeout(500); check('and playing on', not await ann.evaluate('()=>!document.getElementById("screen").classList.contains("hidden")') and await until(ann, 'link.people.size===1')); await until(bob, 'link.people.size===1')

            # losing the connection: the server restarts, a phone drops off
            await bob.evaluate('()=>fetch("/__sleep",{method:"POST"})'); await G(ann, 'g.act({t:"animal",kind:"sheep"})'); check('server naps are not noticed', await until(bob, 's.animals.length===3'))
            await bob.context.set_offline(True); await bob.evaluate('()=>{}'); await G(ann, 'Object.assign(P,{x:13.5,y:9.001,z:29.5});'); await ann.wait_for_timeout(300); await G(ann, 'g.digBlock(14,8,31,w.getBlock(14,8,31))'); await bob.context.set_offline(False)
            await until(ann, 's.inv.dirt>0'); gold = await G(bob, 's.gold=4321;return s.gold'); await G(bob, 'g.saveNow()'); await bob.wait_for_timeout(300)
            await bob.reload(); await bob.wait_for_selector('.v-go'); await until(ann, 'link.people.size===0'); await ann.click('#btn-friends'); await ann.wait_for_selector('.p-gift'); await G(ann, 's.inv.pack.eel=1'); await ann.click('.p-gift'); await ann.click('[data-do="handover|eel|1"]'); await ann.wait_for_timeout(300); await ann.keyboard.press('Escape'); await bob.click('.v-go'); check('a present waits for a friend who was away', await until(bob, 'link&&link.online&&s.inv.pack.eel===1')); check('come back to the same things', await until(bob, 'link&&link.online&&s.gold===4321&&w.getBlock(14,8,31)===B.AIR&&s.inv.planks===32&&s.look===a', blook))

            # alone on this device is still its own separate game
            await bob.click('#btn-friends'); await bob.click('#p-leave'); await bob.wait_for_selector('#v-solo'); await pic(bob, 'valleys'); check('gone for the others', await until(ann, 'link.people.size===0'))
            await bob.click('#v-new'); await bob.click('#q-go'); check('your look follows you to a new valley', await until(bob, 'link&&link.online&&s.day===1&&s.look===a&&!g.creator.on', blook)); await bob.click('#btn-friends'); await bob.click('#p-open'); await bob.wait_for_selector('#p-open[aria-checked=true]'); await pic(bob, 'gate'); await bob.click('#p-leave'); await bob.wait_for_selector('#v-solo')

            # Ann drops in on Bob's own valley while he's out, then goes home with her things
            await ann.keyboard.press('Escape'); await G(ann, 's.gold=640;s.inv.pack.koi=2;s.life.folk.pip.talked=1;s.life.pet={kind:"cat",col:1,name:"Fig",day:1,love:0};s.life.taken={day:s.day,keys:["x"]};'); home = await G(ann, 'return [w.seed,s.day,s.life.folk.pip.gifted]')
            await ann.click('#btn-friends'); await ann.click('#p-visit'); await ann.wait_for_selector('.v-visit'); await pic(ann, 'visitlist'); await ann.click('#modal-card .v-visit'); check('visiting a friend', await until(ann, 'link&&link.online&&link.trip&&w.seed!==a&&s.gold===640&&s.day===1', home[0])); await ann.wait_for_timeout(900); await pic(ann, 'visit')
            await G(ann, 'P.x=11.5;P.z=24.6;g.interactTarget({type:"block",x:11,y:8,z:23,nx:0,ny:1,nz:0,block:w.getBlock(11,8,23)})') ; await G(ann, 'g.act({t:"water",x:11,y:8,z:23,lv:1},{})'); check('watering for a friend', await until(ann, 'w.getBlock(11,8,23)===B.WET_TILLED')); await G(ann, 'g.digBlock(13,8,26,w.getBlock(13,8,26))'); await ann.wait_for_timeout(300); check('but not digging', await G(ann, 'return w.getBlock(13,8,26)!==B.AIR'))
            check('villagers wait for home', await G(ann, 'g.life.screens.talk("pip");const n=s.life.folk.pip.pts;g.closeModal();g.life.screens.talk("pip");g.closeModal();return s.life.folk.pip.pts===n'))
            await ann.click('#btn-friends'); await pic(ann, 'trip'); await ann.click('#t-gift'); await ann.click('[data-do="handover|koi|1"]'); await ann.wait_for_timeout(400); await ann.keyboard.press('Escape'); await ann.click('#btn-friends'); await ann.click('#t-book'); await ann.click('[data-do="signbook|2"]'); check('signed the guest book', await until(ann, 'g.valley.book.length===1&&g.valley.book[0].s===2')); await pic(ann, 'book'); await ann.keyboard.press('Escape'); await G(ann, 's.gold+=5')
            await ann.click('#btn-friends'); await ann.click('#t-home'); check('home again with your things', await until(ann, 'link&&link.online&&!link.trip&&w.seed===a&&s.gold===645&&s.inv.pack.koi===1&&s.life.pet.name==="Fig"&&s.life.pet.day===1&&s.life.taken.keys[0]==="x"', home[0])); check('home as you left it', await G(ann, 'return [w.seed,s.day,s.life.folk.pip.gifted]') == home)
            await bob.click('.v-go'); check('the present was waiting', await until(bob, 's.inv.pack.koi===1&&g.valley.book.length===1')); await bob.click('#btn-friends'); await bob.click('#p-leave'); await bob.wait_for_selector('#v-solo')
            await bob.click('#v-solo'); await bob.wait_for_timeout(600); check('play alone separately', await G(bob, 'return !link&&s.gold===200&&w.getBlock(13,9,32)===B.AIR&&s.day===1')); await G(bob, 's.gold=55;g.saveNow()'); await bob.reload(); await bob.wait_for_selector('#v-solo'); await bob.click('#v-solo'); check('and it saves here', await until(bob, '!link&&s.gold===55'))
            check('no sideways scroll', await ann.evaluate('()=>document.documentElement.scrollWidth') == 390)

            # a computer, same valley, same account elsewhere
            pc = await device(1100, 650, False); await pc.click('#s-in'); await pc.fill('#a-user', 'Ann'); await pc.fill('#a-pass', 'Ann-password'); await pc.press('#a-pass', 'Enter'); await pc.click('.v-go'); check('sign in on a computer', await until(pc, 'link&&link.online'))
            await ann.wait_for_selector('#o-ok'); check('the phone steps aside', 'another device' in await ann.inner_text('#screen-card')); await pc.wait_for_timeout(1200); await pic(pc, 'computer')
            await pc.keyboard.press('Enter'); await pc.keyboard.type('wasd n'); await pc.wait_for_timeout(200); check('typing doesn\'t move or sleep', await G(pc, 'return !link.asleep') and await pc.input_value('#chat-input') == 'wasd n'); await pc.keyboard.press('Escape')
            # the admin screen, and signing out from the menu
            await pc.click('#btn-more'); await pc.click('#m-btn-home'); await pc.click('#v-admin'); await pc.wait_for_selector('#ad-back'); await pic(pc, 'admin'); check('admin screen for the first account', '2\nplayers' in await pc.inner_text('#screen-card')); await pc.click('#ad-back')
            await bob.reload(); await bob.wait_for_selector('.v-go'); check('no admin button for others', await bob.locator('#v-admin').count() == 0); await bob.click('.v-go'); await until(bob, 'link&&link.online'); await bob.click('#btn-more'); await bob.wait_for_timeout(200); await pic(bob, 'menu'); await bob.click('#m-btn-out'); await bob.wait_for_selector('#s-in'); await bob.reload(); await bob.wait_for_selector('#s-in'); check('sign out sticks', True)
            await b.close()
    finally: srv.kill()
    print('\nAll good' if not fails else f'\n{len(fails)} failed: {fails}'); sys.exit(bool(fails))
asyncio.run(main())
