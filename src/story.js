// THE STORY. All 100 floors, in order. Edit text, pacing and set dressing here.
//
// Each floor:  [name, mode, set, props, ...captions]
//   mode   g  the lift slows and you look from inside
//          l  the doors open and you step out for a moment
//          w  you walk right through, into a different lift
//   set    room(palette, options) or out(sky, options), or the name of a hand-drawn scene
//   props  "name x z a b; ..."  x metres right of centre, z metres away (see kit.js)

const room = (pal, o = {}) => ({ kind: 'room', pal, ...o });
const out = (sky, o = {}) => ({ kind: 'out', sky, ...o });

// Which lift you are in, from which floor.
export const rides = [
  { from: 1, lift: 'office', title: 'The work lift' },
  { from: 13, lift: 'goods', title: 'The goods lift' },
  { from: 28, lift: 'brass', title: 'The brass lift' },
  { from: 42, lift: 'glass', title: 'The glass lift' },
  { from: 56, lift: 'white', title: 'The white lift' },
  { from: 69, lift: 'red', title: 'The red lift' },
  { from: 82, lift: 'small', title: 'The small lift' },
  { from: 94, lift: 'office', title: 'The work lift, again' },
];

export const prologue = ['Your floor', 'w', room('night', { w: 3.4, d: 15, lamps: 'none', base: 0.42 }),
  'window -2.2 14.9 1.6; window 2.2 14.9 1.6; desk -2.2 11; desk 2.3 11; desk -2.2 7.5; desk 2.3 7.5; lampdesk -1.9 3.6; coat 2.4 4.6; chair -1.5 3',
  '21:47. Everyone else went home at six.',
  'You switch off your lamp. You are tired in the way that only sitting down makes you.',
  'Nine floors, then the street, then bed.'];

export const ground = ['Ground floor', 'closed', out('street', { wet: 1 }), 'house -3.6 9; house 3.8 10; streetlamp 1.6 6; car -1.6 8 0',
  'Ground floor. There is the street, there is the rain.', 'The doors stay shut. The lift carries on.'];

export const floors = [
  /* 1 */ ['Basement', 'g', room('grey', { d: 9 }), 'boxes -1.6 5 4; boxes 1.7 6 3; ladder .9 8; pipes 0 4', 'Minus one. The building has a basement. Nobody ever mentioned it.'],
  ['Boiler room', 'g', room('rust', { d: 8 }), 'boiler -1.2 6; boiler 1.3 6.4; pipes 0 5; pipes 0 7', 'You press 0 again. The button lights up, then thinks better of it.'],
  ['Archive', 'l', room('green', { d: 16, w: 2.7 }), 'cabinet -2 4; cabinet 2 4; cabinet -2 6; cabinet 2 6 1; cabinet -2 8; cabinet 2 8; cabinet -2 10; cabinet 2 10; cabinet -2 12; cabinet 2 12; door 0 15.9', 'Eleven years of forms, filed by nobody.', 'One drawer is open. The handwriting in it is yours.'],
  ['Canteen', 'g', room('cream', { d: 12 }), 'table -1.7 5; table 1.7 5; table -1.7 8; table 1.7 8; tray -1.4 5; fridge 0 11.6', 'The canteen. One tray is still out, and still steaming.'],
  ['Print room', 'g', room('grey', { d: 9, lamps: 'some' }), 'papers -1.6 5 6; papers 1.6 5 9; papers .9 7 5; copier -.4 6', 'A printer is working through something long. Every page says 21:47.'],
  ['Lost property', 'l', room('brown', { d: 9 }), 'shelf -1.9 7; shelf 0 8.8; shelf 1.9 7; umbrella -1 5; suitcase .9 5; suitcase 1.4 5.4; cello 0 7', 'Umbrellas, a cello case, a single roller skate.', 'Your scarf, from last winter. The label says COLLECT ON WAY OUT.'],
  ['Switchboard', 'g', room('teal', { to: 4, base: .36, d: 8, lamps: 'none' }), 'phone -1.4 7.8 1.5; phone -.5 7.8 1.5; phone .5 7.8 1.5 1; phone 1.4 7.8 1.5; chair -.3 6; chair .8 6', 'A phone is ringing for someone in Accounts. It has been ringing for a while.'],
  ['One bar of signal', 'l', room('night', { to: 4.4, base: .34, d: 7, w: 1.6, lamps: 'none' }), 'phone 0 6.8 1.45 1; pipes 0 5', 'Down here, of all places, your phone finds one bar of signal.', 'Voicemail from Dad, 41 seconds. “It\'s only me. Nothing\'s wrong.” Then the bar goes.'],
  ['Locker room', 'g', room('teal', { d: 10 }), 'lockers -1.9 5; lockers 1.9 5; lockers -1.9 7.4; lockers 1.9 7.4; bench 0 6; sign 0 9.9 2.1 .3 SHOWERS', 'Gym membership, January. You had a locker. You had intentions.'],
  /* 10 */ ['Server room', 'g', room('night', { d: 12, lamps: 'none', base: .4 }), 'rack -1.5 4; rack 1.5 4; rack -1.5 6; rack 1.5 6; rack -1.5 8; rack 1.5 8; rack -1.5 10; rack 1.5 10', 'The servers hum one note. It is the note you hear in bed.'],
  ['Meeting room', 'g', room('cream', { d: 8 }), 'table 0 5.5 1.5; person -1.5 6.4; person -.7 7; person .7 7; person 1.5 6.4; chair 0 4.2; screenwall 0 7.9', 'A meeting about the next meeting. They have kept you a chair.'],
  ['Loading bay', 'w', room('grey', { w: 5, h: 3.8, d: 17, lamps: 'some' }), 'boxes -3.2 5 5; boxes 3 7 5; boxes -3 11 4; crate 2.4 12; crate -2.2 8; sign -3 16.9 2.6 .4 GOODS',
    'The lift stops properly for the first time. OUT OF SERVICE, says the panel.', 'You cross the loading bay. Somebody has swept it, recently and with care.', 'At the far end, a goods lift, its gate open. It smells of oranges.'],
  ['Thirteen', 'g', room('grey', { d: 6, w: 1.7, lamps: 'some' }), 'mops 0 5.6; boxes -1 4.5 2', 'There is always a thirteenth floor. It is mostly mops.'],
  ['Laundry', 'g', room('white', { d: 9 }), 'washer -1.9 6; washer -.95 6; washer 0 6; washer .95 6; washer 1.9 6', 'Forty machines, all on spin. One of them has your good shirt.'],
  ['Cold store', 'g', room('ice', { d: 10, lamps: 'some' }), 'shelf -1.8 6; shelf 1.8 6; fridge 0 9; snow', 'Your lunch from Tuesday, labelled and dated. The label is very polite.'],
  ['Flooded car park', 'l', 'carpark', '', 'Someone left their headlights on.', 'Someone just turned them off.'],
  ['Night school', 'g', room('green', { d: 9 }), 'board 0 8.9 0 0 BUONASERA; desk -1.5 5; desk 1.5 5; desk -1.5 6.8; desk 1.5 6.8; person .2 8', 'Beginners\' Italian, week one of ten. You paid for all ten.'],
  ['Swimming pool', 'g', room('aqua', { w: 4.5, h: 4, d: 16 }), 'pool 0 4 11; clock 0 15.9 2.9; ladder 1.9 5', 'Lane three is yours on Tuesdays at seven. The water has gone perfectly flat.'],
  ['Phone boxes', 'g', out('night', { wet: 1 }), 'phonebox -1.3 6; phonebox .1 6.4; phonebox 1.5 6.8; rain', '“...I was up the ladder, don\'t tell your mother...” The bar of signal goes again.'],
  /* 20 */ ['Platform', 'l', room('teal', { w: 5, h: 4, d: 14, lamps: 'some' }), 'train 0 8; bench -1.8 5; clock 1.2 6 2.6; person 2 6.6', 'The 18:32 home.', 'It has been holding its doors for you since March.'],
  ['Cinema', 'g', room('wine', { to: 3.4, w: 4, h: 4, d: 13, lamps: 'none' }), 'cinema 0 12.8; seats 0 4; seats 0 5.6; seats 0 7.2; seats 0 8.8', 'The film you kept meaning to see. You have arrived for the last scene.'],
  ['Table for two', 'g', room('wine', { d: 8, lamps: 'none' }), 'window -1.6 7.9 1.5; table .2 5; candle .2 5 .8; person 1 5.3 1.35; chair -.7 4.9', 'Table for two. Ines ordered for you an hour ago. She has started on the bread.'],
  ['Birthday', 'l', room('rose', { d: 8, lamps: 'none', base: 0.35 }), 'balloon -1.6 6; balloon -1.2 6.6; balloon 1.5 6.2; balloon 1.1 7; table 0 5 .9; cake 0 5; sign 0 7.9 2 .34 HAPPY~BIRTHDAY', 'They sang without you, and then once more in case you were on the stairs.', 'They saved you the corner piece.'],
  ['Corridor C', 'g', room('green', { d: 22, w: 1.3, lamps: 'some' }), 'person .4 17; door -1.28 9', 'At the far end, someone in your coat turns out the light.'],
  ['The plant', 'g', room('moss', { d: 9 }), 'desk 0 5; plant 0 5 2.6; plant -1.6 6 2; plant 1.6 6 2.2; plant -.8 8 3; plant 1 8 3', 'The desk plant you forgot in August. It has done very well without you.'],
  ['The wall of dates', 'l', room('grey', { d: 8, to: 4.6 }), 'cards 0 7.9', 'Time cards. Every one is yours, and every one is stamped 21:47.', 'A hundred evenings you stayed late. The building kept them, one to a floor.'],
  ['Theatre foyer', 'w', room('wine', { w: 4.4, h: 4.4, d: 18 }), 'curtain -3.9 6; curtain 3.9 6; pillar -2.8 8; pillar 2.8 8; pillar -2.8 13; pillar 2.8 13; chandelier 0 9; plant -3 15 1.4; plant 3 15 1.4',
    'The goods lift will not go lower. STAFF ONLY, says a sign, and you no longer feel like staff.', 'You cross a theatre foyer in the interval. Your ticket is at the desk. It is for last Friday.', 'The next lift has a brass gate and a velvet seat.'],
  /* 28 */ ['Cloakroom', 'g', room('brown', { d: 8 }), 'coat -1.8 5; coat -.9 5.6; coat 0 6; coat .9 5.6; coat 1.8 5', 'Two hundred coats, and an empty hanger with your number on it.'],
  ['Ballroom', 'g', room('gold', { w: 5, h: 5, d: 15 }), 'chandelier 0 8; couple -1.4 7; couple 1.5 8.5; couple -.2 11; couple 2.6 11.5', 'The Christmas party, going well. Somebody is doing an impression of you leaving late.'],
  /* 30 */ ['Hotel lobby', 'l', room('gold', { d: 11 }), 'pillar -2 7; pillar 2 7; sofa -1.2 9; plant 1.6 9.5 1.4; person .5 5.5 1.8; suitcase .95 5.5', 'A man in a grey coat steps in. “Oland,” he says. “Going down since 1987.”', '“One rule. Never get out on a floor that knows your name.”'],
  ['Library', 'g', room('brown', { h: 4, d: 13, w: 2.6 }), 'shelf -2 4 3; shelf 2 4 3; shelf -2 6 3; shelf 2 6 3; shelf -2 8 3; shelf 2 8 3; shelf -2 10 3; shelf 2 10 3; lampdesk 0 10', 'Every book you bought at an airport. The bookmarks are all on page eleven.'],
  ['The clock room', 'g', room('brown', { d: 8, to: 3.8 }), 'clocks 0 7.9', 'Four hundred clocks, stopped. Oland winds one, and apologises to it.'],
  ['Radio room', 'g', room('amber', { d: 7, w: 2 }), 'table 0 5; radio 0 5; chair -.9 5', '“...so I\'ve mended the radio. It only gets the one station, but it\'s a good one...”'],
  ['Music room', 'g', room('rose', { d: 9 }), 'piano 0 6; window 1.4 8.9 1.6', 'A piano. Eight lessons in, you could play half of one song. The room remembers the half.'],
  ['Post room', 'g', room('grey', { d: 9 }), 'papers -1.6 5 12; papers -.6 6 16; papers .6 5.6 9; papers 1.7 6 14; birds 0 7 6', 'Letters you meant to answer. A few have learned to fly.'],
  ['Waiting room', 'g', room('aqua', { d: 8 }), 'chair -1.6 6; chair -.8 6; chair 0 6; chair .8 6; chair 1.6 6; person .8 6.3 1.3; sign 0 7.9 2 .5 099', 'Ninety-nine is being served. Your ticket says one hundred. It said that yesterday.'],
  ['Procurement', 'g', room('ice', { d: 12 }), 'desk -1.6 5; desk 1.6 6; desk -1.6 8; drift -1 6; drift 1.2 7.5; snow', 'It is snowing in Procurement. “It does that,” says Oland.'],
  ['Barber', 'g', room('white', { d: 7 }), 'mirror -1 6.9; mirror 1 6.9; chair -1 5.2; chair 1 5.2; barber 0 6.8', 'Your Saturday appointment. Any Saturday, really. They have stopped asking which.'],
  ['Museum', 'g', room('cream', { to: 2.6, w: 3.5, h: 3.6, d: 12 }), 'plinth -1.6 6 1; plinth 0 7.5 2; plinth 1.6 6 3; frame -1.8 11.9; frame 0 11.9; frame 1.8 11.9', 'The Museum of the Working Day. Please do not touch the stapler.'],
  /* 40 */ ['Aviary', 'g', out('dawn', {}), 'pine -2 8; pine 2.2 9; birds 0 6 30', 'Every bird that sang while you had headphones on. They do the whole thing again.'],
  ['Greenhouse', 'w', room('moss', { w: 3.6, h: 4.4, d: 18, glass: 1 }), 'plant -2.4 4 3.4; plant 2.4 5 3; plant -2.6 7 4; plant 2.6 8.5 4; plant -2.3 10.5 3.6; plant 2.4 12 3.8; plant -2.6 14 4; plant 2.7 15.5 4; rain',
    '“The woodwork ends here,” says Oland. “Walk with me.”', 'A greenhouse, end to end, with the rain on the inside.', 'In among the ferns stands a lift made of glass.'],
  /* 42 */ ['Weather', 'g', out('day', { clouds: 1 }), 'birds 0 14 5; balloon .8 12', 'Minus forty-two has weather. Quite good weather.'],
  ['Wheat', 'g', out('gold', { ground: [170, 122, 44] }), 'wheat 0 3; house 2.4 22; wheat 0 7', 'A field at half past seven in July. You saw this one from a window.'],
  ['Low tide', 'g', out('dusk', { sea: 9, ground: [150, 124, 96] }), 'towel -.7 5; umbrella .5 5.4 2; boat 2 16', 'Low tide. A towel with your name sewn in the corner. Oland looks the other way.'],
  ['Lighthouse', 'g', out('storm', { sea: 5 }), 'lighthouse -1.2 18; boat 1.9 14; rain', 'The light goes round once every 21 minutes and 47 seconds.'],
  ['The mast', 'g', out('dusk', { hills: 1 }), 'mast .6 14; pine -2 9; pine -2.8 11; pine 2.8 10', '“...your mother says you work too hard. I said, well, where did they get that...”'],
  ['Forest', 'l', 'forest', '', 'There should be a ceiling here.', 'There is another lift between the trees. It is not empty.'],
  ['Fairground', 'g', out('night', {}), 'ferris 0 16; tent -2.6 9; tent 2.7 10; person -.6 7 1.7', 'The fair was in town for one week. The wheel is still turning, in case.'],
  ['Under the sea', 'l', out('deep', { sand: 1 }), 'weed -1.6 5; weed 1.8 6; weed -2.4 8; fish 0 8 26; whale .5 15; desk 1.2 7', 'Oland presses his hat to the glass. “I always hope for the whale.”', 'She takes her time going past. Neither of you checks the clock.'],
  /* 50 */ ['Nothing yet', 'g', out('space', { void: 1 }), 'planet .8 20', 'Minus fifty. Halfway, if there is a bottom.'],
  ['Desert', 'g', out('noon', { ground: [198, 142, 82], hills: 1 }), 'lampdesk 0 7; chair .2 6.2', 'A desk in a desert. Somebody has tidied it, and squared the pens.'],
  ['Frozen lake', 'g', out('winter', { ground: [176, 200, 212] }), 'pine -2.6 11; pine 2.7 12; pine -3.6 14; couple .4 8; snow', 'The lake froze for four days. Ines sent a photograph. You sent a thumbs up.'],
  ['Your street', 'g', out('street', { wet: 1 }), 'house -2.4 9; house 1.2 9.5; streetlamp -.4 6; dog .7 6; rain', 'Your street. Your window. The light in it is on a timer.'],
  ['Oland\'s floor', 'l', room('amber', { d: 7, w: 2.4 }), 'window -1.3 6.9 1.5; table .2 5; candle -.1 5 .8; soup .4 5; person -.7 5.6 1.6; fridge 1.7 6.6', '“That\'s my kitchen,” says Oland, very quietly. The soup is still warm.', '“I know what I said about names.” He takes off his hat, and gets out.'],
  ['The bridge', 'w', out('fogday', { ground: [96, 104, 108] }), 'rails 0 2; streetlamp -2 5; streetlamp 2 8; streetlamp -2 11; streetlamp 2 14; birds 0 12 7',
    'You ride on alone, until the glass lift stops at a bridge.', 'It is long and very straight. For the first time tonight you do not hurry.', 'On the far side a white lift hums to itself.'],
  /* 56 */ ['White corridor', 'g', room('white', { d: 20, w: 1.5 }), 'door -1.48 8; door 1.48 12', 'Everything down here is new. It smells faintly of apology.'],
  ['Reception', 'g', room('white', { d: 9 }), 'counter 0 6; plant -1.8 7 1.4; sign 0 8.9 1.9 .32 WELCOME~BACK', '“Welcome back,” says the intercom. You have never been here.'],
  ['Quiet room', 'g', room('ice', { d: 7, to: 3.6 }), 'phone 0 6.8 1.45 1; plant 1.5 6 1.2', '“...and there\'s a frost coming, so I\'ve brought your bike in...”'],
  ['Doors', 'g', room('white', { d: 9, to: 4 }), 'door -1.8 8.9; door -.6 8.9 1; door .6 8.9; door 1.8 8.9', 'Four doors, marked LATER, LATER, LATER and NOW. Three are worn at the handle.'],
  /* 60 */ ['Lamps', 'g', room('night', { d: 14, lamps: 'none' }), 'lampdesk -1.7 5; lampdesk 1.7 5; lampdesk -1.7 7; lampdesk 1.7 7; lampdesk -1.7 9; lampdesk 1.7 9; lampdesk -1.7 11; lampdesk 1.7 11', 'Every desk lamp you ever switched off. They came straight back on.'],
  ['The caretaker', 'l', room('teal', { d: 8, lamps: 'none', base: 0.4 }), 'tv -1.5 7.4 .95; tv -.5 7.4 .95; tv .5 7.4 .95; tv 1.5 7.4 .95; tv -1 7.5 1.7; tv 0 7.5 1.7; tv 1 7.5 1.7; counter 0 6.6; chair .1 5.6', '“We keep what people leave,” says the intercom. “Gloves. Umbrellas. Evenings.”', '“You left a hundred. You may have them back, if you can find who is spending them.”'],
  ['Show flat', 'g', room('cream', { d: 8 }), 'bed -1 6; lamp .5 6.6; window 1.5 7.9 1.5; tv 1.6 6 .6', 'Your bedroom, built to scale. The bed is made. That is how you can tell.'],
  ['Waiting', 'g', room('white', { d: 12, w: 3.2 }), 'person -1.6 6; person -.9 7; person -.1 6.4; person .8 7.2; person 1.6 6.2; person -1.2 9; person .3 9.4; person 1.4 9', 'Everyone here is waiting for a lift. Nobody has pressed the button.'],
  ['Mirrors', 'g', room('ice', { d: 9, to: 3 }), 'mirror -1.7 7; mirror -.6 8; mirror .6 8; mirror 1.7 7; person 0 7.6 1.7', 'Several of you, all tired. One of you is a second late.'],
  ['Unassigned', 'g', room('white', { d: 14, w: 5, h: 4 }), '', 'This floor has not been given a purpose. It seems happy.'],
  ['Fourteen', 'g', room('cream', { d: 9 }), 'sofa 0 6; lamp -1.4 6.4; plant 1.5 7 1.4', 'The panel says fourteen. The panel is being kind.'],
  ['The model', 'g', room('teal', { d: 8, lamps: 'none', base: .35 }), 'model 0 5.4', 'A model of the building. In the model, a lift. In the lift, you decide not to look.'],
  ['Open plan', 'w', room('white', { w: 5, d: 22 }), 'person -2.4 5 1.3; desk -2.4 5.6; person 2.4 5 1.3; desk 2.4 5.6; person -2.4 9 1.3; desk -2.4 9.6; person 2.4 9 1.3; desk 2.4 9.6; person -2.4 13 1.3; desk -2.4 13.6; person 2.4 13 1.3; desk 2.4 13.6; person -2.4 17 1.3; desk -2.4 17.6; person 2.4 17 1.3; desk 2.4 17.6',
    'The white lift asks you to rate your journey. You get out before it can ask again.', 'Row after row of people working. They all have your haircut. None of them looks up.', 'The lift at the end is red. Nobody has serviced it since this was a different building.'],
  /* 69 */ ['Economy', 'g', room('red', { d: 10, lamps: 'none' }), 'sign 0 9.9 1.9 .4 EXIT; pipes 0 6; person -1.4 8', 'The lights are off, to save something. Nobody can say what.'],
  /* 70 */ ['Typing pool', 'g', room('red', { d: 13 }), 'screen -1.7 5; screen 1.7 5; screen -1.7 7.5; screen 1.7 7.5; screen -1.7 10; screen 1.7 10', 'Nobody at the desks. The keys are going down by themselves, unhurried, in your style.'],
  ['Stairwell', 'g', room('rust', { d: 9, h: 4 }), 'stairs 0 5', 'Stairs, at last. They only go down as well.'],
  ['Office, again', 'l', 'officeAgain', '', 'You have been here before.', 'Every screen shows a lift.'],
  ['The one in your coat', 'g', room('red', { d: 14, w: 1.7, lamps: 'some' }), 'person 0 6 1.75', 'There they are again, in your coat. Much nearer now, and facing the other way.'],
  ['Dead line', 'g', room('wine', { to: 3.6, base: .32, d: 7, lamps: 'none' }), 'phone 0 6.8 1.45 1; chair .9 6; papers -1.2 6 5', '“...anyway. I\'m talking to a machine. You\'ll be busy...” The line hums, and waits.'],
  ['Time clock', 'g', room('rust', { d: 8, to: 3.8 }), 'clock 0 7.9 1.8 .8; cards 0 7.95', 'You try to clock out. It says you already have, and that you are still here.'],
  ['Annual review', 'g', room('night', { d: 9, lamps: 'none' }), 'spot 0 6; chair 0 6', '“Where do you see yourself?” asks an empty chair. You see yourself. Over there.'],
  ['Storm', 'g', out('storm', { hills: 1 }), 'pine -1.8 8; pine 2 9; umbrella 0 7 1.1; rain', 'A storm, in a room for storms. One umbrella, open, holding its ground.'],
  ['Removals', 'g', room('brown', { d: 10 }), 'boxes -1.6 5 6; boxes 1.6 5.4 6; boxes -.7 7.5 4; boxes .8 8 7; lamp 0 9', 'Boxes from three moves ago, marked KITCHEN and MISC and DEAL WITH THIS SOON.'],
  ['Upward', 'g', room('red', { d: 9, to: 3.8 }), 'liftrow 0 8.8', 'A whole hall of lifts, all going up, all full. Nobody waves.'],
  /* 80 */ ['Home', 'l', room('amber', { to: 6.6, d: 11, w: 2 }), 'door 0 10.9 1; sign 0 10.8 2.35 .3 HOME', 'A door marked HOME.', 'Behind it, a slightly smaller door marked HOME. You know better than to try the third.'],
  ['The hallway', 'w', room('rose', { w: 1.9, d: 18 }), 'door -1.88 5; door 1.88 7; door -1.88 10; lamp 1.5 11; door 1.88 13; bike -1.3 14',
    'Between two floors the red lift gives up, politely. You climb out.', 'One long hallway: the carpet from your last flat, then the one before, then the house.', 'The lift at the end is small, with a round window, and a sticker you put there when you were six.'],
  /* 82 */ ['School hall', 'g', room('gold', { w: 4, h: 4, d: 12 }), 'curtain -2.6 11; curtain 2.6 11; seats 0 5; seats 0 6.6; spot 0 10; person 0 10 1.2', 'A small tree, on stage, forgets its line. In the third row, someone mouths it for you.'],
  ['Playground', 'g', out('dawn', { ground: [92, 116, 74] }), 'swing 0 7; pine -3 12; house 3 16', 'One swing is moving. You were always the last one called in.'],
  ['Campsite', 'g', out('night', { hills: 1 }), 'tent -.9 7; fire .8 6.4; pine -3 11; pine 2.8 11', 'It rained all week, and it was the best one. Nobody can explain that to you.'],
  ['December', 'g', room('wine', { d: 8, lamps: 'none', base: .45 }), 'xmas -.6 6; sofa 1.4 6.6; window 1.6 7.9 1.5', 'December, some year. The good lights, the ones with the missing bulb.'],
  ['Treehouse', 'g', out('gold', { ground: [84, 104, 52] }), 'treehouse 0 9; pine -3.2 13; pine 3.4 14', 'NO GROWN UPS, says the sign. You stand very still and hope.'],
  ['The dog', 'g', room('amber', { d: 8 }), 'sofa -1.1 6.6; dog .5 5; lamp 1.6 6.4', 'The dog knows you at once. The dog would have known you on any floor.'],
  ['Dad\'s workshop', 'l', room('amber', { d: 8 }), 'table 0 5.6 1.3; radio -.4 5.6; lamp 1.5 6; shelf -1.6 7.8; ladder 1.6 7.8; bike -1.2 6.6', 'A ladder. A bicycle, brought in from the frost. A radio, playing the one station.', 'He has only just stepped out. The kettle is ticking as it cools.'],
  ['First flat', 'g', room('cream', { d: 7, w: 2 }), 'bed -.7 5.6; lamp .8 5.8; boxes 1.3 6.4 2', 'One room and one lamp. You ate on the floor and told everyone you had made it.'],
  /* 90 */ ['The party', 'g', room('violet', { d: 9, lamps: 'none', base: .4 }), 'couple -1.3 6; person -.2 7 1.7; person .6 6.6 1.75; couple 1.6 7.4; disco 0 6.5', 'Somebody\'s kitchen, one in the morning. You meet Ines by the coats. You both hate this song.'],
  ['First day', 'g', room('cream', { d: 9 }), 'screen 0 5.6; plant .7 5.6 .7; window -1.5 8.9 1.6; window 1.5 8.9 1.6', 'Your first day. You left at five, and thought how dark it was already.'],
  ['The bench', 'g', out('dusk', { sea: 11 }), 'bench 0 6; person -.3 6.2 1.3; pine -2.8 10', 'Ines on the bench by the water, with two coffees. One of these evenings was today.'],
  ['The long evening', 'w', out('gold', { ground: [146, 128, 60], hills: 1 }), 'wheat 0 3; pine -3.6 8; wheat 0 7; pine 4 12; birds 0 14 9; wheat 0 11; house -5 24',
    'The small lift goes no further. It was never meant to carry adults.', 'So you walk the whole of a summer evening, one you had saved, right to the end.', 'Green doors, a handrail at hip height. It is the lift from work.'],
  /* 94 */ ['Nearly', 'g', room('night', { to: 3.4, base: .36, d: 8, lamps: 'none' }), 'sign 0 7.9 1.7 .8 0', 'Every button on the panel says 0 now.'],
  ['Collected', 'g', room('brown', { d: 8 }), 'table 0 5.6 1.4; suitcase -1.3 5; umbrella 1.3 5.2; cello -1.7 7; cake 0 5.6; plant 1.8 7 1.6', 'Your things, on a table: a scarf, a shirt, a slice of cake. COLLECT ON WAY OUT.'],
  ['A postcard', 'g', room('amber', { to: 3, d: 6, w: 1.6 }), 'frame 0 5.9 1; lamp 1.1 5.4', 'One postcard, pinned to a bare wall. “Soup excellent. O.”'],
  ['The hook', 'g', room('green', { d: 7 }), 'coat 0 5.6', 'Your coat is on its hook. So it was never you they were wearing. It was the evening.'],
  ['Ninth floor', 'g', room('night', { d: 14, lamps: 'none', base: .3 }), 'window -1.8 13.9 1.6; window 1.8 13.9 1.6; desk -2 8; desk 2 8; lampdesk -1 11; person -1 10.6 1.35', 'Desks, dark windows, one lamp. You know this carpet. You left it nine floors up.'],
  ['All the bars', 'l', room('night', { to: 3.6, base: .42, d: 6, w: 1.6, lamps: 'none' }), 'phone 0 5.8 1.45 1', 'The signal comes back, all of it at once.', '“...so there\'s no need to ring back. I\'ve left the light on, that\'s all.”'],
  /* 100 */ ['Your desk', 'l', 'room', '', 'Your desk. Your lamp. You, still working.', 'They stop when you stop.', 'You put a hand on their shoulder. “Go home,” you say. “I\'ll get the light.”'],
];

export const epilogue = {
  rising: ['The lift goes up. It does not stop for anyone.', 'A hundred evenings go by the window, and you wave at most of them.'],
  street: ['Ground floor. The doors open.', 'The rain has stopped. The clock over the road says 21:51.', 'You ring him anyway.'],
};

// What the floor indicator claims. It is honest until −60.
const LIES = { 61: '-61', 62: '-61', 63: '-61', 64: '-59', 66: '14', 68: '--', 69: '-6', 72: '-3', 73: '-3', 76: '57', 79: 'UP', 80: 'HOPE', 88: '8888', 90: '19', 94: '0', 97: '0', 98: '9', 99: '9' };
export function indicator(depth, lying = true) {
  const d = Math.round(depth);
  return (lying && LIES[d]) || (d <= 0 ? String(-d) : '-' + d);
}
