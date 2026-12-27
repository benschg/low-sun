# what is typed at the end of a ride, for boardpage.py: by keyboard, by gamepad or by finger, then the next ride. run inside of it
state=lambda:g.evaluate("({over:RIDE.race?RIDE.over>0:document.body.classList.contains('over'),names:localStorage.getItem('low-sun-names'),waits:localStorage.getItem('low-sun-board'),now:localStorage.getItem('low-sun-board-now'),film:!document.getElementById('card').hidden,clean:document.body.classList.contains('clean'),paused:!document.getElementById('hold').hidden})")
def check(what,ok):print('ok   ' if ok else 'WRONG',what,flush=True)
np=int(A('pads','0'))
if phone:
    g.locator('.lb input').tap();g.wait_for_timeout(200);g.keyboard.type(A('name','Rita'));say('typed');pic('b');g.touchscreen.tap(195,700);g.wait_for_timeout(200);check('a tap beside it ends the writing and nothing else',state()['over'] and 'Rita' in str(state()['names']))
elif not np:
    # every key of the game is a letter here
    g.keyboard.press('e');g.wait_for_timeout(150);g.keyboard.type('r nthcwasd');say('typing');a=state();check('letters of the game do nothing else',a['over'] and not a['film'] and not a['clean'] and not a['paused'] and a['names'] is None);pic('b')
    for i in range(14):g.keyboard.press('Backspace')
    g.keyboard.type('Nico');g.keyboard.press('Escape');check('escape takes it back',state()['names'] is None and not state()['paused']);g.keyboard.press('e');g.keyboard.type(A('name','Ben'));g.keyboard.press('Enter');say('named');check('the name is kept',A('name','Ben') in str(state()['names']));check('and the ride has not begun again',state()['over'])
    if N>1:g.keyboard.press('Enter');g.keyboard.type('Rahel');say('the second one');pic('c');g.keyboard.press('Enter')
else:
    def stick(i,x,y,n=1):
        for _ in range(n):g.evaluate('([i,x,y])=>{PADS[i].axes[0]=x;PADS[i].axes[1]=y}',[i,x,y]);g.wait_for_timeout(60);g.evaluate('i=>{PADS[i].axes[0]=PADS[i].axes[1]=0}',i);g.wait_for_timeout(40)
    tap(0,2);say('pad opens');stick(0,0,-1);stick(0,1,0);stick(0,0,-1,4);stick(0,1,0);stick(0,0,1,4);say('letters');pic('b')
    if np>1:tap(1,2);stick(1,0,-1,2);stick(1,1,0);say('two at once');tap(1,0);check('the button that ends the writing does not begin the next ride',state()['over'])
    tap(0,0);g.wait_for_timeout(300);say('named');check('nor for the other one',state()['over']);print(state()['names'])
    if N>np:g.keyboard.press('e');g.keyboard.type('Rahel');g.keyboard.press('Enter');say('by keyboard')
pic('d');check('nothing has been sent yet',len(kept())==int(A('have','3')))
if phone:print('  under the finger:',g.evaluate('document.elementFromPoint(195,200).id'));g.touchscreen.tap(195,200)
elif not np:g.keyboard.press('Space')
else:tap(0,0)
g.wait_for_function('(RIDE.race?RIDE.race.a:RIDE.g).time<3',timeout=20000);g.wait_for_timeout(500);check('the next ride runs',not state()['over'] and not g.query_selector('.lb'));k=kept();print(k);check('and the lines are in the file',len(k)==int(A('have','3'))+N);check('nothing waits here',state()['waits'] in('[]',None) and state()['now']=='[]')
finish(T+30);say('once more, slower');pic('e');print(state()['now'])
