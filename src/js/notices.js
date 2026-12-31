// Things the villagers notice about your valley. [key, who says it, when it's true, what they say, `now`]
// `q` comes from around() in life.js. Each is said once as news, then joins the other things they say while it's still true.
// `now`: true just at the moment (a song, a full moon of pie), so it can be news again another day.
export const NOTICES = [
  // Lamp Lane
  ['lamps', 'wren', q => q.has('lamps'), 'There are SO MANY moths on the lamps now. I counted forty and then they moved.'],
  ['lamps', 'maren', q => q.has('lamps'), 'I walked the whole of Lamp Lane last night and didn\'t trip once. That\'s a town, that is.'],
  ['lamps', 'gil', q => q.has('lamps'), 'Lamps, all the way along. I used to find my way home by swearing.'],
  ['lamps', 'marlow', q => q.has('lamps'), 'Otto says your town leaves its lamps on all night. I may cry. Don\'t look at me.'],
  // Market Hall
  ['market', 'pip', q => q.has('market'), 'People come from three valleys over for the market. One of them asked for my autograph. It was a receipt, but still.'],
  ['market', 'dottie', q => q.has('market'), 'I sold eleven pies at the market before ten o\'clock. The twelfth was breakfast.'],
  ['market', 'june', q => q.has('market'), 'So you\'ve a market hall now. I\'m not jealous. I\'ve simply rearranged my entire shop, for no reason.'],
  ['market', 'bram', q => q.has('market'), 'Tried selling horseshoes at the market. Remembered nobody here has a horse.'],
  // Bandstand
  ['stage', 'maren', q => q.has('stage'), 'Band night\'s every other evening, half past six. Attendance is voluntary. I\'ll be counting.'],
  ['stage', 'bram', q => q.has('stage'), 'I don\'t dance. If you see me at the bandstand, I\'m checking the floorboards. Rhythmically.'],
  ['stage', 'dottie', q => q.has('stage'), 'I\'ve got a hip that says no and a foot that says yes. On band night I listen to the foot.'],
  ['stage', 'otto', q => q.has('stage'), 'On a still night I can hear your band from the dock. The fish have started keeping time.'],
  ['band', 'pip', q => q.band, 'Shh, this is the good bit! They\'re all the good bit!', true],
  ['band', 'wren', q => q.band, 'I\'m allowed to stay up for the band! I asked Gran and then I left before she answered!', true],
  ['band', 'gil', q => q.band, 'This is me dancing. It\'s mostly in the eyebrows.', true],
  ['band', 'hazel', q => q.band, 'The Old Turnip is humming along. Listen under the tune. There.', true],
  ['band', 'maren', q => q.band, 'Look at them all. I only asked for a stage.', true],
  // Bathhouse
  ['bath', 'bram', q => q.has('bath'), 'Thirty years of soot. The bath went grey, then black, then it apologized.'],
  ['bath', 'gil', q => q.has('bath'), 'A bath\'s just a river that\'s being nice to you. I might be missing a sock.'],
  ['bath', 'hazel', q => q.has('bath'), 'I put a little thyme in the hot water when nobody\'s looking. You\'re welcome.'],
  // Glasshouse
  ['glass', 'hazel', q => q.has('glass'), 'Sunmelons in the snow! I stood in the glasshouse for an hour and wrote down nothing at all. Best notes I ever took.'],
  ['glass', 'pip', q => q.has('glass'), 'I told the glasshouse seeds what season it is outside. They laughed. I think it was the pipes.'],
  ['glass', 'wren', q => q.has('glass'), 'You can press your face on the glasshouse and look like a flatfish. Go on. Do it.'],
  // Clock Tower
  ['tower', 'maren', q => q.has('tower'), 'A clock tower. In MY town. I\'m going to go and stand near it and look mayoral.'],
  ['tower', 'dottie', q => q.has('tower'), 'Now I can see from my window exactly how late Bram is.'],
  ['tower', 'bram', q => q.has('tower'), 'I did the gears in that clock. If it stops, hit it on the left. If it still stops, I was never here.'],
  ['tower', 'marlow', q => q.has('tower'), 'I can see the top of your clock tower from the lamp room. It\'s nice to have somebody tall to wave at.'],
  // Team goals and visitors
  ['goals', 'maren', q => q.goals === 3, 'All three goals in one week! I had a speech ready for two.', true],
  ['book', 'hazel', q => q.book, 'Somebody\'s been signing your guest book. I like a visitor who leaves evidence.'],
  // Your farm
  ['coop', 'pip', q => q.coop, 'Clover inspected your coop. Twice. She\'s moved a bit of straw, so that\'s a yes.'],
  ['coop', 'dottie', q => q.coop, 'With a coop like that you\'ll be up to your elbows in eggs. That\'s not a warning. That\'s an order form.'],
  ['barn', 'pip', q => q.barn, 'That\'s a proper barn! I walked in, and I walked out, and then I walked in again.'],
  ['barn', 'maren', q => q.barn, 'I had a look at the joints on your barn. Professionally. I\'ve nothing to say, and that\'s never happened before.'],
  ['trees', 'hazel', q => q.trees > 0, 'You planted a tree. That\'s a letter to somebody who hasn\'t arrived yet.'],
  ['orchard', 'pip', q => q.trees >= 6, 'That isn\'t a few trees any more. That\'s an orchard. You can put it on the sign.'],
  ['fruit', 'wren', q => q.fruit > 0, 'If a peach falls on the ground it belongs to whoever finds it. I\'m just checking that\'s the rule.'],
  ['fruit', 'dottie', q => q.fruit > 0, 'I can smell ripe fruit from here, love. Two of those and a bit of patience, and that\'s pudding.'],
  ['traps', 'gil', q => q.traps > 0, 'Saw your fish traps. Clever. A bit like sending a letter instead of visiting. But clever.'],
  ['giant', 'pip', q => q.giant, 'There\'s an ENORMOUS one in your field. Don\'t make any sudden moves.', true],
  ['golden', 'bram', q => q.golden, 'A golden sprinkler. Do you know how hard gold is to... no. You do. You made it. I\'m proud and I\'m leaving.'],
  ['beds', 'pip', q => q.beds >= 40, 'I tried counting your beds and got to forty before a goose looked at me. We don\'t even have geese.'],
  ['kegs', 'dottie', q => q.kegs >= 6, 'That\'s a lot of kegs. I\'m not judging. I\'m working out where to stand.'],
  ['hives', 'wren', q => q.hives >= 3, 'Your bees know my name! I told them it. They said zzz. That\'s Wren in bee.'],
  ['animals', 'pip', q => q.animals >= 12, 'Twelve animals and you know all their names? Good. They know yours. They talk.'],
  ['cows', 'gil', q => q.n('cow') >= 3, 'One of your cows watched me fish for an hour. Didn\'t say a word. Finest company I\'ve had all year.'],
  ['goats', 'maren', q => q.n('goat') >= 2, 'A goat ate the corner off my town plans. I\'ve decided it was right about that corner.'],
  ['house2', 'maren', q => q.house === 2, 'You\'ve gone and made the farmhouse bigger. It suits you. Houses do that, if you let them.'],
  ['house3', 'maren', q => q.house >= 3, 'The grand house! I got lost looking for your door. I built the door.'],
  // You
  ['pet', 'wren', q => q.pet, '{pet} came to say hello and sniffed every single one of my pockets. {pet} is a professional.'],
  ['cat', 'gil', q => q.petKind === 'cat', 'Your cat sat by me on the pier all morning. We both pretended it was about the view.'],
  ['dog', 'bram', q => q.petKind === 'dog', 'Your dog brought me a stick. It was my stick. I took it anyway.'],
  ['deep5', 'bram', q => q.deep >= 5, 'Heard you got past floor five of the Burrow. I went down there once. I got as far as "once".'],
  ['deep15', 'bram', q => q.deep >= 15, 'Fifteen floors down? I\'ve told everyone. I made it sixteen.'],
  ['deep20', 'marlow', q => q.deep >= 20, 'You went to the very bottom of the dark and came back up for tea. I\'m going to think about that on the stairs.'],
  ['cook', 'dottie', q => q.dishes >= 25, 'Twenty-five dishes, and not one kitchen fire that I know of. You can call me Dot.'],
  ['build', 'maren', q => q.gnomes, 'I walk past your place and there\'s always something new. I\'ve started taking the long way round to see.'],
  ['late', 'marlow', q => q.hour >= 21, 'You\'re out late. So am I. Between us that\'s nearly a crowd.', true],
  ['late', 'bram', q => q.hour >= 22, 'It\'s past ten. Go to bed. I\'m not your dad. But go to bed.', true],
  ['crowd', 'maren', q => q.visitors, 'You\'ve brought company! Quick, everyone, look like a town.', true]
];
