// The menu: names, colours, blurbs, rules and little crayon drawings.
const ic = (s) => `<svg viewBox="0 0 64 64" fill="none" stroke="#1d2140" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" filter="url(#wob)" aria-hidden="true">${s}</svg>`;
const face = (x, y, r, c, m = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><path d="M${x - r * .35} ${y - r * .15}v.1M${x + r * .35} ${y - r * .15}v.1${m || `M${x - r * .4} ${y + r * .3}q${r * .4} ${r * .4} ${r * .8} 0`}"/>`;
export const SOLO = [
  { id: 'forehead', name: 'Forehead', bg: '#1f6fe0', line: 'Phone on your forehead. Everyone else gives clues.', meta: '2 or more people',
    ic: ic(`${face(32, 40, 18, '#ffd9b0')}<rect x="12" y="8" width="40" height="20" rx="4" fill="#1f6fe0"/><path d="M20 18h24" stroke="#fff"/>`),
    how: ['Pick a deck and hold the phone sideways on your forehead, screen facing out.', 'Everyone else describes, acts or hums until you say the word.', 'Got it? Tip the phone face down. Pass? Tip it face up. Or have a friend tap the buttons.', 'You have 60 seconds. Then hand it over.'] },
  { id: 'faker', name: 'Faker', bg: '#7a3fc4', line: 'Everybody knows the secret word, except one person who has to fake it.', meta: '3 to 10 people',
    ic: ic(`${face(17, 38, 12, '#ffc61a')}${face(47, 38, 12, '#ffc61a')}<circle cx="32" cy="28" r="14" fill="#ef4f8f"/><path d="M20 24h24v7q-6 5-12 0q-6 5-12 0z" fill="#1d2140"/><path d="M27 37h10"/>`),
    how: ['Pass the phone around. Hold the card to see the secret word. One of you only sees "You\'re the faker."', 'Go around the table. Each person says one word about it. Not too obvious!', 'Talk it out, then everybody points at who they think is faking.', 'If you catch the faker, they get one guess at the word to steal the win.'] },
  { id: 'sync', name: 'In Sync', bg: '#1f6fe0', line: 'Two words show up. On three, everybody says the one word that connects them. Did any two of you match?', meta: '2 or more people. Great with strangers',
    ic: ic(`${face(15, 42, 12, '#ffc61a')}${face(49, 42, 12, '#ffd9b0')}<path d="M8 8h48v14H36l-4 6-4-6H8z" fill="#fff"/><path d="M17 15h30"/>`),
    how: ['The phone shows two words. Everybody thinks of one word that connects them.', 'On the count, all say it out loud at once.', 'If any two people match, you win. High five.', 'No match? Pick two of the words you just heard and connect those.'] },
  { id: 'spin', name: 'Spin the Table', bg: '#cfe6ff', on: '#1d2140', line: 'Tap where everybody\'s sitting. The arrow points right at one of you. Then answer, get your mind read, or make the news.', meta: '2 to 10 people, phone in the middle. Keeps score too',
    ic: ic('<circle cx="32" cy="32" r="21" fill="#cfe6ff"/><path d="M32 13l8 14h-4.500v14h-7V27H24z" fill="#ffc61a"/><circle cx="32" cy="6" r="5" fill="#d92b34"/><circle cx="57" cy="38" r="5" fill="#138a4e"/><circle cx="12" cy="50" r="5" fill="#7a3fc4"/>'),
    how: ['Put the phone in the middle of the table and tap where each person is sitting.', 'Tap the middle to spin. Everybody has the same chance, however you\'re squeezed in.', 'Three ways to play: answer a question and see who can beat it, have the table read your mind, or make up the news with somebody.', 'If the phone gets moved, drag the map around until it lines up. Tap a dot to change a name or a score.'] },
  { id: 'grab', name: 'Grab and Go', bg: '#7fd6c2', on: '#1d2140', line: 'The fries keep coming. Tap your spot to run off with yours before the raccoon comes back.', meta: '3 to 6 people, phone in the middle, about 3 minutes',
    ic: ic('<path d="M24 26V8h6v18M31 26V4h6v22M38 26l3-17 6 1-3 16" fill="#ffc61a"/><path d="M18 24h32l-4 22H22z" fill="#d92b34"/><path d="M4 56h20M10 50l-6 6 6 5" stroke="#1f6fe0" stroke-width="4"/>'),
    how: ['Tap where each person is sitting, then leave the phone in the middle.', 'Every few seconds more fries land, split between everybody who\'s still in. Tap your spot any time to get out and keep yours.', 'The first raccoon is just a warning. A second one takes everything from whoever\'s still in. Same for the duck, the squirrel, the ants and the dog.', 'Five runs. Most fries wins.'] },
  { id: 'close', name: 'Close Enough', bg: '#138a4e', line: 'Nobody knows the answer. Everybody guesses anyway. Can the table pick whose number is closest?', meta: '2 to 10 people. Lots of it from around here',
    ic: ic('<path d="M18 14h28v6q8 4 8 12v18q0 8-8 8H18q-8 0-8-8V32q0-8 8-12z" fill="#fff"/><path d="M16 6h32v8H16z" fill="#1f6fe0"/><circle cx="21" cy="48" r="5" fill="#d92b34"/><circle cx="33" cy="49" r="5" fill="#ffc61a"/><circle cx="45" cy="47" r="5" fill="#ef4f8f"/><circle cx="27" cy="38" r="5" fill="#138a4e"/><circle cx="39" cy="37" r="5" fill="#f57a1f"/>'),
    how: ['The phone asks for a number nobody would know. Everybody shouts a guess.', 'Type the guesses in. Then the table picks whichever one it trusts most.', 'You score if you picked the closest. Five questions, one team.'] },
  { id: 'first', name: 'Which Came First?', bg: '#ef4f8f', on: '#1d2140', line: 'Which happened first? Three, two, one, point.', meta: 'Any number, one phone in the middle, about 3 minutes',
    ic: ic('<path d="M12 8h40v19H12z" fill="#ffc61a"/><path d="M12 37h40v19H12z" fill="#cfe6ff"/><path d="M20 18h10M20 47h23"/><path d="M43 10v15M39 14l4-4 4 4" stroke="#d92b34"/><path d="M5 32h54" stroke="#ef4f8f"/>'),
    how: ['Phone in the middle. Read both cards.', 'Tap Count us in. On POINT! everybody points at the earlier one.', 'Show us reveals the dates. Keep your count on your fingers.', 'Five pairs. Last one counts double. Stop any time.'] },
  { id: 'president', name: 'Guess the President', bg: '#d92b34', line: 'Five clues, from sneaky to obvious. Guess early for more points.', meta: '2 or more people',
    ic: ic('<path d="M17 60q0-14 15-14t15 14" fill="#1f6fe0"/><circle cx="32" cy="34" r="13" fill="#ffd9b0"/><path d="M20 38q3 13 12 13t12-13q-5 5-12 4-7 1-12-4z" fill="#1d2140"/><path d="M12 21h40M20 20V5h24v15z" fill="#1d2140"/><path d="M20 15h24" stroke="#d92b34"/><path d="M28 32v.1M36 32v.1"/>'),
    how: ['Put the phone in the middle. Someone reads the first clue out loud.', 'Anybody can shout one guess per clue.', 'Nobody has it? Show the next clue. It\'s worth one point less.', 'Tap who got it, and go again.'] },
  { id: 'hot', name: 'Hot Potato', bg: '#f57a1f', on: '#1d2140', line: 'Get them to say the word, then pass it fast. Don\'t be holding it at the end.', meta: '3 or more people',
    ic: ic('<path d="M14 40q-4-16 12-22 18-6 25 8 6 16-8 24-20 9-29-10z" fill="#c98a4b"/><path d="M26 28v.1M37 26v.1M27 38q6 4 12-2"/><path d="M22 10q-4-4 0-8M33 9q-4-4 0-8M44 11q-4-4 0-8" stroke="#d92b34"/>'),
    how: ['Describe the word without saying any part of it.', 'The second someone says it, tap "Got it" and hand over the phone.', 'The timer is hidden. It could go off any time.', 'Whoever is holding the phone when it goes off gets a potato. Fewest potatoes wins.'] },
  { id: 'dial', name: 'On the Dial', bg: '#138a4e', line: 'One clue. Can the table read your mind and find the spot?', meta: '2 or more people',
    ic: ic('<path d="M6 46a26 26 0 0 1 52 0z" fill="#fff"/><path d="M32 46L36 20.500A26 26 0 0 1 50 27z" fill="#ffc61a"/><path d="M32 46L41 26" stroke="#d92b34" stroke-width="5"/><circle cx="32" cy="46" r="4" fill="#1d2140"/>'),
    how: ['One person peeks at where the target is hiding between two opposites.', 'They give one clue that fits that exact spot. Between Cold and Hot, "soup" is pretty far to the hot side.', 'Everyone else argues, then drags the needle.', 'Closer is better: 4, 3 or 2 points. You\'re all on one team, over 6 turns.'] },
  { id: 'hear', name: 'Did You Hear?', bg: '#ffc61a', on: '#1d2140', line: 'What\'s going on around town, and a question to get people talking.', meta: 'Any number',
    ic: ic('<rect x="8" y="12" width="40" height="42" rx="3" fill="#fff"/><path d="M15 21h26M15 30h11M15 38h11M15 46h26"/><rect x="31" y="29" width="11" height="10" fill="#1f6fe0"/><path d="M53 14q6 8 0 17" stroke="#d92b34"/>'),
    how: ['Somebody reads the news out loud. If people start talking, you\'re done. Put the phone down.', 'Went quiet? Tap "It went quiet" and guess what somebody at the table would say.', 'They tell you how wrong you are. That\'s where the good stories are.'] },
];
export const MULTI = [
  { id: 'clue', name: 'One Clue', bg: '#7a3fc4', line: 'One person guesses the word. Everybody else gives a one-word clue, but if two clues match, they both vanish.', meta: '3 to 10 phones, about 7 minutes. Great with anybody',
    ic: ic('<path d="M8 10h34v18H24l-8 7v-7H8z" fill="#fff"/><path d="M22 36h34v16h-8v7l-8-7H22z" fill="#ffc61a"/><path d="M15 19h20"/><path d="M29 44h20M31 39l16 10" stroke="#d92b34"/>'),
    how: ['Somebody volunteers to guess. Everybody else sees the secret word.', 'You each write a one-word clue. No talking!', 'If two people wrote the same clue, it vanishes. So don\'t be too obvious.', 'The guesser sees what\'s left and gets one guess, out loud.'] },
  { id: 'fries', name: 'Did Anybody Get Fries?', bg: '#f57a1f', on: '#1d2140', line: 'Order one of everything for the table, without talking. How hard can it be?', meta: '3 to 10 phones, about 5 minutes. Great with strangers',
    ic: ic('<path d="M22 30V10h7v20M30 30V6h7v24M38 30l3-19 6 1-3 20" fill="#ffc61a"/><path d="M14 28h36l-5 30H19z" fill="#d92b34"/>'),
    how: ['There\'s one dish for each person. The table needs one of everything.', 'Everyone orders in secret. No talking, no pointing, no eyebrows.', 'See who got what. Too many beans? Send it back and try again.', 'Each menu gets harder, with things you secretly won\'t eat. Feed the table in as few tries as you can.'] },
  { id: 'pair', name: 'You Two', bg: '#d92b34', line: 'Never Have I Ever, but the phones find out what two of you have in common. Everybody guesses who.', meta: '4 to 10 phones, 6 to 11 minutes. Great with strangers',
    ic: ic(`${face(18, 34, 13, '#ffc61a')}${face(46, 34, 13, '#ffd9b0')}<path d="M18 16q14-14 28 0" stroke="#fff"/><path d="M40 11l6 5-7 3M24 11l-6 5 7 3" stroke="#fff"/>`),
    how: ['Everybody secretly taps yes or no on some quick questions.', 'The phones find something just two or three of you share. Guess who. Then phones go under your chins, and whoever it is grows a beard.', 'Halfway through, everybody writes one of their own. If you\'re ever the only yes, nobody finds out.'] },
  { id: 'doodle', name: 'Doodle Telephone', bg: '#ef4f8f', on: '#1d2140', line: 'Draw it, guess it, pass it on. Watch it fall apart.', meta: '3 to 10 phones, about 6 minutes',
    ic: ic('<path d="M8 50q10-26 18-10t14-6 16-14" stroke="#ef4f8f" stroke-width="5"/><path d="M40 28l12-20 7 4-12 20-9 5z" fill="#ffc61a"/><path d="M8 10h22v14H18l-6 6v-6H8z" fill="#fff"/>'),
    how: ['Everyone picks something silly and draws it. No words!', 'Your drawing goes to the next person, who guesses what it is.', 'The one after that draws the guess. And so on.', 'At the end, turn the pages together and see how wrong it all went.'] },
  { id: 'tall', name: 'Too Good to Be True', bg: '#0b7a75', line: 'It really happened around here, with a piece missing. Everybody makes up the piece. Who gets fooled?', meta: '3 to 10 phones, about 6 minutes. True local stories',
    ic: ic('<path d="M6 12h40v42H12q-6 0-6-6z" fill="#fff"/><path d="M46 24h12v24q0 6-6 6t-6-6z" fill="#ffc61a"/><path d="M14 21h24M14 44h10M30 44h8"/><path d="M14 32h24" stroke="#d92b34" stroke-width="7"/>'),
    how: ['You get a true story from around here with a piece missing.', 'Everybody secretly makes up the missing piece.', 'The real one gets mixed in with the fakes. Pick the one you believe.', '2 points for finding the truth, 1 for every person your fake fools. Then hear the real story.'] },
  { id: 'fib', name: 'Fib', bg: '#0b7a75', line: 'What was Dad\'s worst job? He tells the truth, you all make up lies, and everybody hunts for the real one.', meta: '3 to 10 phones, about 2 minutes a person',
    ic: ic(`<circle cx="26" cy="32" r="19" fill="#ffd9b0"/><path d="M38 30l22 3-22 7z" fill="#ffd9b0"/><path d="M20 27v.1M32 27v.1M20 43q6 3 12 0"/><path d="M12 18q12-10 26 0"/>`),
    how: ['Everybody secretly answers one question about themselves.', 'One person\'s question goes up. Everyone else types a fake answer that sounds like them.', 'The fakes get mixed in with the real one. Pick the one you believe.', '2 points for finding the truth, and 1 for every person your fake fools.', 'Then make them tell the story.'] },
  { id: 'laugh', name: 'Last Laugh', bg: '#d92b34', line: 'One silly prompt. The funniest answer wins the vote.', meta: '3 to 10 phones, about 8 minutes',
    ic: ic('<circle cx="32" cy="32" r="25" fill="#ffc61a"/><path d="M18 24q4-5 8 0M38 24q4-5 8 0"/><path d="M16 34h32q-2 16-16 16t-16-16z" fill="#d92b34"/>'),
    how: ['Everyone answers the same prompt on their own phone.', 'The answers show up with no names.', 'Vote for your favorite. You can\'t pick your own.', 'One point per vote. Then find out who wrote what.'] },
  { id: 'likely', name: 'Most Likely', bg: '#7a3fc4', line: 'Who at this table would do that? Everybody votes in secret.', meta: '3 to 10 phones, about 5 minutes',
    ic: ic(`${face(32, 20, 13, '#ffd9b0')}<path d="M6 58l12-14M58 58L46 44M32 62V46" stroke="#7a3fc4" stroke-width="6"/><path d="M12 42l8 0 0 8M52 42h-8v8M26 50l6-7 6 7"/>`),
    how: ['You get something like "Who would befriend a moose?"', 'Pick someone at the table. Yes, you can pick yourself.', 'All the votes show at once.', 'A point if you voted with the crowd. Then make them explain themselves.'] },
  { id: 'split', name: 'The Split', bg: '#1f6fe0', line: 'Pick a side on what\'s happening around town, then guess how the table splits.', meta: '2 to 10 phones, about 8 minutes',
    ic: ic('<path d="M32 58V38Q32 26 14 14M32 38Q32 26 50 14" stroke-width="7" stroke="#1f6fe0"/><path d="M12 26V11h15M37 11h15v15" stroke-width="5" stroke="#d92b34"/>'),
    how: ['Everybody sees the same bit of local news or a small question.', 'Pick your side in secret.', 'Guess how many people here picked the yellow side.', '2 points if you\'re exactly right, 1 if you\'re one off. Then talk about it.'] },
];
// Cut from the menu on purpose: a few great games beat a pile of okay ones. The code still works.
const pickFrom = (list, ids) => ids.map((id) => list.find((g) => g.id === id));
export const ONE = pickFrom(SOLO, ['spin', 'grab', 'first', 'close', 'sync']);
export const EVERY = pickFrom(MULTI, ['tall', 'pair', 'clue', 'doodle', 'fries']);
export const byId = (id) => [...SOLO, ...MULTI].find((g) => g.id === id);

export const ART = `<svg class="art" viewBox="0 0 620 210" fill="none" stroke="#1d2140" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Crayon drawing of a lake monster reaching for a plate of fries"><g filter="url(#wob)">
<path d="M40 176q14-12 28 0t28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0" stroke="#1f6fe0" stroke-width="7"/><path d="M60 194q14-10 28 0t28 0 28 0 28 0 28 0 28 0" stroke="#1f6fe0" stroke-width="5"/>
<path d="M70 170q26-62 56 0zM134 170q30-76 62 0z" fill="#138a4e"/><path d="M204 170q-2-70 26-104 14-16 40-16 34 0 38 20 2 17-24 19-20 2-24 20-4 30 0 61z" fill="#138a4e"/>
<path d="M284 78q14 4 24-6"/><circle cx="268" cy="66" r="5" fill="#fff"/><path d="M242 52l-7-15M254 48l0-16"/><path d="M226 100l-12-4M221 122l-12-2M218 144l-12 0" stroke="#ffc61a" stroke-width="6"/>
<ellipse cx="426" cy="160" rx="106" ry="24" fill="#fff"/><ellipse cx="426" cy="156" rx="72" ry="13" stroke="#1f6fe0"/>
<path d="M388 92l-10-46 13-3 9 46M406 90l-4-58 14-1 1 58M424 90l6-52 13 2-8 52M440 94l20-44 12 6-20 44M396 90l-26-32 10-8 26 34" fill="#ffc61a"/><path d="M378 86h86l-12 68h-62z" fill="#d92b34"/><path d="M398 90l6 62M421 88v64M444 90l-6 62" stroke="#fff"/>
<path d="M326 74l18-10 6 11-18 9z" fill="#ffc61a"/>
<path d="M556 182l-13-92q0-10 9-14l5-20 9 0 5 20q9 4 9 14l-12 92z" fill="#1f6fe0"/><path d="M546 104h32M553 166h17"/><path d="M590 184l8-84q1-9 10-12"  stroke="#f57a1f" stroke-width="9"/>
</g></svg>`;
