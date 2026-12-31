// Every word the games use, apart from the local news (data/news.json).
// Edit freely: add a line, save, done.
const L = (s) => s.trim().split(/\s*\|\s*|\n/).map((x) => x.trim()).filter(Boolean);

export const FOREHEAD = [
  { name: 'At the restaurant', words: L(`Ketchup | Kids' menu | Bendy straw | Leftovers | Waiter | Hot sauce | French fries | Napkin | The bill | Menu | Garlic bread | Ice cube | Toothpick | Booth | Birthday song | High chair | Doggy bag | Milkshake | Onion rings | Salad bar | Free refills | Chopsticks | Pancakes | Soup of the day | Spaghetti | Lobster bib | Coffee | Pickle | Dessert cart | Tip jar | Burnt toast | Lemon wedge | Fork | Chef's hat | Drive-thru`) },
  { name: 'Pure Vermont', words: L(`Champ | Creemee | Maple syrup | Church Street | Bernie Sanders | Ben and Jerry's | Mud season | Stick season | Covered bridge | Camels Hump | Flannel shirt | Subaru | Phish | Moose | Lake Champlain | Snow tires | Sugar on snow | Apple cider donut | Black flies | Cheddar | Heady Topper | Noah Kahan | Stowe | Town meeting | The ferry | Dirt road | Leaf peepers | Snowplow | Farmers market | Cows | Shelburne Farms | Wood stove | Catamount | Birkenstocks | Ice fishing | Sugarhouse`) },
  { name: 'Act it out', words: L(`Brushing your teeth | Walking a big dog | Sneezing | Bowling | Changing a diaper | Skiing | Milking a cow | Swatting a mosquito | Taking a selfie | Shoveling snow | Eating spaghetti | Fishing | Opening a pickle jar | Parallel parking | Chopping wood | Flipping pancakes | Threading a needle | Slipping on ice | Playing the drums | Putting on tight jeans | Building a snowman | Stubbing a toe | Hula hooping | Rowing a boat | Untangling lights | Licking a creemee | Sleepwalking | Riding a horse | Hammering a nail | Blowing up a balloon`) },
  { name: 'Movies everybody knows', words: L(`Jaws | Titanic | The Lion King | Star Wars | Home Alone | Frozen | Shrek | The Wizard of Oz | Jurassic Park | Finding Nemo | E.T. | Back to the Future | Toy Story | Harry Potter | Rocky | Grease | Ghostbusters | Elf | The Sound of Music | Forrest Gump | Barbie | Moana | King Kong | Mary Poppins | The Matrix | Mean Girls | Dirty Dancing | Black Panther | Super Troopers | The Princess Bride | Top Gun | Beetlejuice`) },
  { name: 'Famous people', words: L(`Taylor Swift | Elvis | Oprah | Beyoncé | Albert Einstein | Dolly Parton | Tom Hanks | Michael Jordan | Santa Claus | Cleopatra | Snoop Dogg | Mister Rogers | Marilyn Monroe | Serena Williams | The Rock | Lady Gaga | Shakespeare | Martha Stewart | Bob Ross | Tom Brady | Julia Child | Willie Nelson | Betty White | Paul McCartney | Princess Diana | Keanu Reeves | Cher | Simone Biles | Ryan Reynolds | Whoopi Goldberg | Prince | Robin Williams`) },
  { name: 'Animals', words: L(`Penguin | Skunk | Giraffe | Porcupine | Octopus | Loon | Sloth | Beaver | Kangaroo | Flamingo | Chipmunk | Black bear | Hippo | Hedgehog | Shark | Turkey | Snail | Bat | Peacock | Llama | Raccoon | Jellyfish | Crocodile | Owl | Goat | Hamster | Chameleon | Walrus | Woodpecker | Turtle | Gorilla | Butterfly`) },
  { name: 'Grew up with it', words: L(`Rotary phone | VHS tape | Trapper Keeper | Slinky | Pac-Man | Mixtape | Roller rink | Easy-Bake Oven | Tamagotchi | Dial-up internet | Lunch box | Etch A Sketch | Pogo stick | Saturday morning cartoons | Pay phone | Game Boy | Lite-Brite | Cabbage Patch Kids | Flip phone | Drive-in movie | Lava lamp | Phone book | Polaroid | Beanie Babies | Jukebox | Super Soaker | Station wagon | Record player | Magic 8 Ball | Furby`) },
];

export const FAKER = [
  { name: 'Food', words: L(`Pizza | Pancakes | Lobster | Popcorn | Tacos | Ice cream | Watermelon | Sushi | Mac and cheese | Birthday cake | Bacon | Soup | Corn on the cob | Donut | Hot dog | Nachos | Salad | Cheeseburger`) },
  { name: 'Places in Vermont', words: L(`Church Street | Lake Champlain | Stowe | A sugarhouse | The farmers market | A ski lift | The airport | The ferry | A covered bridge | A general store | Montpelier | The Champlain Valley Fair | A creemee stand | Camels Hump`) },
  { name: 'Animals', words: L(`Elephant | Penguin | Cat | Moose | Shark | Horse | Bee | Owl | Snake | Chicken | Dolphin | Bear | Frog | Rabbit | Cow | Monkey`) },
  { name: 'Jobs', words: L(`Dentist | Firefighter | Teacher | Pilot | Waiter | Farmer | Plumber | Magician | Lifeguard | Hairdresser | Judge | Astronaut | Bus driver | Baker | Vet | Clown`) },
  { name: 'Around the house', words: L(`Toaster | Couch | Shower | Refrigerator | Vacuum | Pillow | Lawn mower | Mirror | Washing machine | Doorbell | Candle | Remote control | Bathtub | Broom | Clock | Blender`) },
  { name: 'Things you do', words: L(`Camping | A wedding | Skiing | A road trip | Swimming | Moving house | A haircut | Bowling | A first date | Grocery shopping | Karaoke | Going to the dentist | A birthday party | Fishing | Yoga | Raking leaves`) },
];

// Five clues, vague to obvious.
export const PRESIDENTS = [
  ['George Washington', 'I never lived in the White House.', 'I lost far more battles than people remember.', 'My false teeth were made of many things, but not wood.', 'I crossed the Delaware on Christmas night.', 'I was the first, and I\'m on the one dollar bill.'],
  ['John Adams', 'I was the first president to live in the White House.', 'I defended British soldiers in court after the Boston Massacre.', 'My wife Abigail told me to "remember the ladies."', 'I died on July 4th, the same day as my great rival.', 'I was the second president, and my son was the sixth.'],
  ['Thomas Jefferson', 'I sold my own books to restart the Library of Congress.', 'I sent two explorers west to see what was out there.', 'I bought a huge piece of land from France.', 'My house, Monticello, is on the back of the nickel.', 'I was the main writer of the Declaration of Independence.'],
  ['James Madison', 'I was the shortest president, about five foot four.', 'My wife was more popular than I was.', 'The British burned the White House while I had the job.', 'She\'s said to have saved the painting of Washington. Her name was Dolley.', 'People call me the Father of the Constitution.'],
  ['Andrew Jackson', 'I had a parrot named Poll.', 'I fought in many duels and carried a bullet in my chest.', 'I once had a giant 1,400-pound cheese in the White House.', 'My nickname was Old Hickory.', 'I\'m on the twenty dollar bill.'],
  ['William Henry Harrison', 'I gave the longest inauguration speech ever.', 'It was cold, and I didn\'t wear a coat.', 'My campaign slogan was "Tippecanoe and Tyler Too."', 'My grandson became president too.', 'I had the shortest presidency: about one month.'],
  ['Abraham Lincoln', 'I\'m in the National Wrestling Hall of Fame.', 'I\'m the only president who held a patent.', 'An eleven-year-old girl told me to grow a beard, and I did.', 'I gave a very short speech at Gettysburg.', 'I\'m on the penny, and I wore a tall hat.'],
  ['Ulysses S. Grant', 'The S in my name doesn\'t stand for anything.', 'I was once stopped for speeding in a horse and buggy.', 'I wrote a famous memoir while I was dying.', 'I was the top Union general in the Civil War.', 'I\'m on the fifty dollar bill, and I have a big tomb in New York.'],
  ['Chester A. Arthur', 'I had spectacular side whiskers.', 'I was said to own about 80 pairs of pants.', 'I became president when James Garfield was killed.', 'People argued I was really born in Canada.', 'I\'m one of two presidents born in Vermont, in Fairfield.'],
  ['Grover Cleveland', 'I got married inside the White House.', 'I had secret surgery on a yacht.', 'My first name was really Stephen.', 'For over a century, nobody else had done what I did.', 'I was the first to serve two terms that weren\'t back to back.'],
  ['Theodore Roosevelt', 'My kids snuck a pony into the White House elevator.', 'I was shot in the chest and gave my speech anyway.', 'I\'m the youngest person ever to become president.', 'I led the Rough Riders and loved national parks.', 'A stuffed bear is named after me.'],
  ['William Howard Taft', 'I later got the job I really wanted: Chief Justice.', 'I started the tradition of a president throwing the first pitch.', 'I kept a cow named Pauline at the White House.', 'I followed Teddy Roosevelt, and then we had a falling out.', 'There\'s a famous, probably untrue story that I got stuck in a bathtub.'],
  ['Woodrow Wilson', 'I kept sheep on the White House lawn.', 'I\'m the only president with a PhD.', 'I ran Princeton University first.', 'After my stroke, my wife Edith quietly ran things.', 'I was president during World War I.'],
  ['Calvin Coolidge', 'Someone sent me a raccoon to eat for Thanksgiving. I kept her as a pet.', 'I rode an electric horse for exercise.', 'My own father swore me in, by lamplight, in the middle of the night.', 'I hardly talked. They called me Silent Cal.', 'I was born on the Fourth of July in Plymouth Notch, Vermont.'],
  ['Herbert Hoover', 'I had never been elected to anything before I became president.', 'My wife and I spoke Chinese when we wanted privacy.', 'A sport is named after me: a mix of tennis and volleyball.', 'The stock market crashed in my first year.', 'A giant dam out west has my name.'],
  ['Franklin D. Roosevelt', 'I served hot dogs to the King and Queen of England.', 'I had a famous little black dog named Fala.', 'I talked to the country by the fireside, on the radio.', 'I won four times. Nobody else can.', 'I was president in the Great Depression and most of World War II.'],
  ['Harry S. Truman', 'I ran a hat shop that failed.', 'I never finished college.', 'A newspaper famously printed that I\'d lost. I hadn\'t.', 'The sign on my desk said "The buck stops here."', 'I made the decision to drop the atomic bomb.'],
  ['Dwight D. Eisenhower', 'I put a putting green at the White House.', 'I painted as a hobby.', 'I signed the law that started the interstate highways.', 'My slogan was "I Like Ike."', 'I was the general in charge on D-Day.'],
  ['John F. Kennedy', 'I won a Pulitzer Prize.', 'A coconut shell helped save my life in World War II.', 'I had a rocking chair in the Oval Office for my bad back.', 'I said we\'d go to the moon.', 'My wife was Jackie, and I was killed in Dallas.'],
  ['Lyndon B. Johnson', 'I had a car that could drive into a lake, and I loved scaring guests with it.', 'My wife, my daughters and I all had the same initials.', 'I was sworn in on an airplane.', 'I signed the Civil Rights Act of 1964.', 'I took over after JFK. People call me by three letters.'],
  ['Richard Nixon', 'I played piano on TV and wrote my own songs.', 'I put a bowling alley under the White House.', 'I met Elvis in the Oval Office.', 'I said "I am not a crook."', 'I\'m the only president who resigned, after Watergate.'],
  ['Gerald Ford', 'I was a male model when I was young.', 'I played football at Michigan and turned down the pros.', 'Chevy Chase made fun of me for falling down.', 'Nobody ever elected me president or vice president.', 'I took over from Nixon, then pardoned him.'],
  ['Jimmy Carter', 'I reported seeing a UFO.', 'I put solar panels on the White House roof.', 'I built houses with Habitat for Humanity into my nineties.', 'I lived to be 100, longer than any other president.', 'I was a peanut farmer from Georgia.'],
  ['Ronald Reagan', 'I was a lifeguard and saved 77 people.', 'I kept jelly beans on my desk.', 'I once co-starred with a chimpanzee.', 'I said "Tear down this wall."', 'I was a movie actor before I was president.'],
  ['George H. W. Bush', 'I went skydiving on my 90th birthday.', 'I hated broccoli and banned it from Air Force One.', 'I was once head of the CIA.', 'I was Reagan\'s vice president.', 'My son got the job too, eight years after I left.'],
  ['Bill Clinton', 'I won two Grammys, for spoken word.', 'My cat Socks was famous.', 'I was governor of Arkansas.', 'I played the saxophone on late-night TV.', 'My wife ran for president in 2016.'],
  ['George W. Bush', 'I was a cheerleader in high school and college.', 'I part-owned the Texas Rangers baseball team.', 'After the job, I took up painting.', 'A reporter threw his shoes at me, and I ducked both.', 'I was president on September 11, 2001. My dad had the job too.'],
  ['Barack Obama', 'I collected Spider-Man comics.', 'I won Grammys for reading my own books out loud.', 'I worked at an ice cream shop as a teenager.', 'I was born in Hawaii.', 'I was the first Black president.'],
  ['Donald Trump', 'I\'m in the WWE Hall of Fame.', 'I had a small part in Home Alone 2.', 'I don\'t drink alcohol.', 'I was the second president to win terms that weren\'t back to back.', 'I hosted The Apprentice.'],
  ['Joe Biden', 'I love ice cream and aviator sunglasses.', 'I took the train home from work for decades.', 'I became a senator at 30.', 'I was Obama\'s vice president.', 'I dropped out of the 2024 race that summer.'],
].map(([who, ...clues]) => ({ who, clues }));

export const DIAL = [
  ['Bad smell', 'Good smell'], ['Boring', 'Exciting'], ['Kid food', 'Grown-up food'], ['Not a sandwich', 'Definitely a sandwich'], ['Cheap', 'Expensive'], ['Cold', 'Hot'], ['Overrated', 'Underrated'], ['Easy to spell', 'Hard to spell'], ['Not scary', 'Terrifying'], ['Tourist thing', 'Local thing'], ['Bad gift', 'Great gift'], ['Quiet', 'Loud'], ['Useless in a snowstorm', 'Essential in a snowstorm'], ['Bad first date', 'Perfect first date'], ['Not a real job', 'A very real job'], ['Forgettable', 'Unforgettable'], ['Healthy', 'Terrible for you'], ['Bad pizza topping', 'Great pizza topping'], ['Grandma would hate it', 'Grandma would love it'], ['Slow', 'Fast'], ['Bad superpower', 'Amazing superpower'], ['Okay to be late for', 'Never be late for'], ['Sad song', 'Happy song'], ['Soft', 'Hard'], ['Bad pet', 'Good pet'], ['Something you rent', 'Something you own'], ['Not Vermont at all', 'Extremely Vermont'], ['Worst chore', 'Best chore'], ['Needs no skill', 'Needs years of practice'], ['Small talk', 'Deep talk'], ['Messy to eat', 'Neat to eat'], ['Normal thing to collect', 'Weird thing to collect'],
];

export const HOT = L(`Snowman | Library | Spaghetti | Umbrella | Volcano | Cheese | Haircut | Mosquito | Wedding | Elevator | Peanut butter | Scarecrow | Suitcase | Trampoline | Thunder | Sunburn | Mailbox | Dragon | Pajamas | Campfire | Toothpaste | Homework | Parachute | Escalator | Fireworks | Sleeping bag | Lighthouse | Flashlight | Chimney | Sandcastle | Popcorn | Tractor | Magnet | Allergies | Vampire | Garage sale | Traffic jam | Hiccups | Blizzard | Bubble gum | Babysitter | Haunted house | Crossword | Waterfall | Backpack | Canoe | Cactus | Passport | Lawn chair | Snow day | Hammock | Piñata | Seat belt | Magician | Treasure map | Lifeguard | Marshmallow | Earmuffs | Hot tub | Barn | Report card | Tooth fairy | Shadow | Laundry | Tug of war | Quicksand | Birdhouse | Meatball | Karate | Password | Icicle | Jigsaw puzzle | Barefoot | Leftovers | Yard sale | Roller coaster | Whisper | Zipper | Tow truck | Wind chime | Potluck | Rainbow | Ladder | Stapler | Nightmare | Sled | Mustache | Compass`);

export const DOODLE = L(`A moose stuck in a car wash | Grandma winning a wrestling match | A cat driving a school bus | Champ eating a creemee | A very nervous astronaut | Two snowmen on a first date | A dog who works at a bank | A squirrel robbing a bakery | Santa at the beach | A chicken playing the drums | A shark at the dentist | An octopus doing laundry | A bear ordering pancakes | A wizard stuck in traffic | A pig on a chairlift | A ghost who is scared of people | A penguin delivering pizza | A cow jumping on a trampoline | A pirate at the eye doctor | A dinosaur in tiny shoes | Bigfoot taking a selfie | A giraffe in an elevator | A snail winning a race | A robot making soup | A vampire getting a sunburn | A duck in a business meeting | A frog with a fancy hat | A mermaid riding a bike | A bee at a job interview | The world's worst haircut | A baby lifting weights | A hot dog walking a dog | A turtle at the gas station | An alien at a barbecue | A sheep who can't fall asleep | A king stuck in a tree`);

// q has ____ for the blank. ok = other spellings that count as the truth.
export const FIBS = [
  { q: 'Montpelier is the only state capital in the country without a ____.', a: "McDonald's", ok: ['mcdonalds', 'mcdonald'], d: ['traffic light', 'movie theater'] },
  { q: 'A 1999 Vermont law says to make a good effort to serve apple pie with milk, ice cream, or ____.', a: 'cheddar cheese', ok: ['cheese', 'cheddar'], d: ['maple syrup', 'a prayer'] },
  { q: 'Behind the Ben & Jerry\'s factory in Waterbury, there\'s a ____ for flavors they stopped making.', a: 'graveyard', ok: ['cemetery'], d: ['museum', 'secret freezer'] },
  { q: 'Before they settled on ice cream, Ben and Jerry thought about selling ____.', a: 'bagels', ok: ['bagel'], d: ['waterbeds', 'soup'] },
  { q: 'Burlington has a sculpture that\'s been called the world\'s tallest ____.', a: 'filing cabinet', ok: ['file cabinet', 'filing cabinets'], d: ['mailbox', 'fork'] },
  { q: 'Calvin Coolidge was sent a ____ to eat for Thanksgiving. He kept it as a pet.', a: 'raccoon', ok: ['racoon'], d: ['wild turkey', 'baby bear'] },
  { q: 'As president, Calvin Coolidge got his exercise on an electric ____.', a: 'horse', ok: ['mechanical horse'], d: ['canoe', 'staircase'] },
  { q: 'In the 1880s, Wilson Bentley of Jericho, Vermont became the first person known to photograph a single ____.', a: 'snowflake', ok: ['snow crystal', 'snowflakes'], d: ['firefly', 'bolt of lightning'] },
  { q: 'In 1982 the Vermont House passed a resolution to protect ____.', a: 'Champ', ok: ['the lake monster', 'champ the lake monster', 'lake monster'], d: ['the creemee', 'dirt roads'] },
  { q: 'Scotland\'s national animal is the ____.', a: 'unicorn', ok: ['unicorns'], d: ['highland cow', 'hedgehog'] },
  { q: 'In 1932, Australia\'s army went to war against ____, and lost.', a: 'emus', ok: ['emu', 'birds'], d: ['rabbits', 'kangaroos'] },
  { q: 'Wombats are famous for poop that is shaped like a ____.', a: 'cube', ok: ['square', 'block', 'dice'], d: ['heart', 'donut'] },
  { q: 'Nintendo started in 1889, making ____.', a: 'playing cards', ok: ['cards'], d: ['umbrellas', 'soy sauce'] },
  { q: 'In Switzerland, it\'s against the law to own just one ____.', a: 'guinea pig', ok: ['guinea pigs'], d: ['cowbell', 'ski'] },
  { q: 'The man who designed the Pringles can had some of his ashes buried in a ____.', a: 'Pringles can', ok: ['pringles tube', 'can of pringles', 'pringle can'], d: ['bowling ball', 'potato field'] },
  { q: 'Play-Doh was first sold as a way to clean ____.', a: 'wallpaper', ok: ['walls'], d: ['false teeth', 'horses'] },
  { q: 'Bubble wrap was first meant to be ____.', a: 'wallpaper', ok: ['wall paper'], d: ['a raincoat', 'a pool toy'] },
  { q: 'The first thing ever sold on eBay was a broken ____.', a: 'laser pointer', ok: ['laser'], d: ['accordion', 'toaster'] },
  { q: 'Abraham Lincoln is honored in the National ____ Hall of Fame.', a: 'Wrestling', ok: ['wrestler'], d: ['Beard', 'Bowling'] },
  { q: 'In the 1830s, one doctor sold ketchup as ____.', a: 'medicine', ok: ['a medicine', 'a cure', 'pills'], d: ['hair dye', 'paint'] },
  { q: 'Bluetooth is named after a ____.', a: 'Viking king', ok: ['king', 'viking', 'danish king'], d: ['dentist', 'fish'] },
  { q: 'An octopus has three ____.', a: 'hearts', ok: ['heart'], d: ['stomachs', 'tongues'] },
  { q: 'Teddy Roosevelt\'s daughter Alice had a pet ____ named Emily Spinach.', a: 'snake', ok: ['garter snake'], d: ['pig', 'parrot'] },
  { q: 'The little dot over the letter i is called a ____.', a: 'tittle', ok: ['title'], d: ['flea', 'pip'] },
  { q: 'A group of flamingos is called a ____.', a: 'flamboyance', ok: ['flamboyence'], d: ['blush', 'parade'] },
];

export const LAUGHS = L(`The worst thing to hear from your waiter
A bad name for a restaurant
What Champ actually does all winter
A terrible flavor for a creemee
The real reason the food is taking so long
What the dog is thinking right now
A rejected slogan for Vermont
The worst thing to bring to a potluck
Something you shouldn't say on a first date
A bad thing to yell on a chairlift
The worst advice you could give a kid
What a cow would say if it could talk
A terrible name for a boat
The least impressive superpower
What's really in the mystery soup
The worst song to play at a wedding
A bad excuse for being late
A new holiday that should exist
The worst thing to find in your coat pocket
What Santa does on December 26th
A strange thing to put on a tombstone
The worst theme for a birthday party
Something you'd never want your grandmother to text you
What the moose said to the Subaru
The title of your very boring autobiography
A job that would be ruined by hiccups
The worst thing to say while borrowing a car
What tourists think Vermonters do all day
A terrible name for a baby
The secret ingredient nobody should know about`);

export const LIKELY = L(`get lost with the GPS on
cry at a commercial
survive a week alone in the woods
become famous by accident
eat food off somebody else's plate tonight
laugh at the worst possible time
forget where they parked
talk to a stranger for an hour
adopt too many animals
win a game show
fall asleep first at a party
order the weirdest thing on the menu
get a tattoo they regret
text back three days later
be a great spy
jump in Lake Champlain in January
become mayor
start a band
argue with a parking meter
have a secret second life
buy something useless at 2 a.m.
know all the words to a terrible song
befriend a moose
be late to their own wedding
win a hot sauce contest
send a text to the wrong person
make friends with the waiter
run off and join the circus
still be dancing when the lights come on
read the last page first`);

// Always-good conversation, so the news game never runs dry.
export const BACKTHEN = [
  { fact: 'Ben & Jerry\'s started in 1978, in an old gas station in downtown Burlington.', ask: 'What little business would you start with your best friend?', more: 'What\'s your all-time flavor, and which one do you still miss?', split: 'Best way to eat ice cream?', a: 'Cone', b: 'Cup' },
  { fact: 'In April 2024, Burlington went dark in the middle of the afternoon for the total solar eclipse.', ask: 'Where were you, and who were you with?', more: 'What else have you seen in the sky that stuck with you?', split: 'You\'d travel for another total eclipse', a: 'In a heartbeat', b: 'Once is plenty' },
  { fact: 'In 1977, a woman named Sandra Mansi took the most famous photo of Champ, the Lake Champlain monster.', ask: 'What have you seen that you still can\'t explain?', more: 'Who at this table would you believe if they said they saw Champ?', split: 'Champ is...', a: 'Out there', b: 'A log' },
  { fact: 'In 1968, Vermont banned billboards. They\'re still banned.', ask: 'If you got the one legal billboard in Vermont, what would it say?', more: 'What\'s one more thing you\'d ban?', split: 'One more thing to ban', a: 'Leaf blowers', b: 'Speakerphone in public' },
  { fact: 'In January 2010, one storm dropped about 33 inches of snow on Burlington, the biggest on record.', ask: 'What\'s your best snow day story?', more: 'What did your family do when the power went out?', split: 'Snowed in for three days', a: 'Heaven', b: 'Someone will snap' },
  { fact: 'In 2005, UVM beat Syracuse in the NCAA tournament, with T.J. Sorrentine hitting a three from way, way out.', ask: 'What\'s the most excited you\'ve ever been about a game?', more: 'What were you surprisingly good at in school?', split: 'You\'d rather be', a: 'The one taking the shot', b: 'The one telling the story' },
  { fact: 'Church Street closed to cars and became the Marketplace in 1981.', ask: 'What\'s your earliest memory of Church Street?', more: 'Which shop would you bring back?', split: 'More streets with no cars?', a: 'Yes please', b: 'Where would I park?' },
  { fact: 'In 1936, Vermont voters turned down a scenic highway along the whole length of the Green Mountains.', ask: 'What\'s your favorite road to drive for no reason?', more: 'What\'s the best road trip you ever took?', split: 'On a road trip you are', a: 'The driver', b: 'In charge of snacks' },
  { fact: 'UVM\'s men won the national soccer championship in December 2024, in overtime.', ask: 'What team or show did you all used to watch together?', more: 'What\'s a win of your own you don\'t brag about enough?', split: 'Watching a big game', a: 'I can\'t sit down', b: 'I\'m here for the food' },
  { fact: 'A Jericho farmer named Wilson "Snowflake" Bentley photographed more than 5,000 snowflakes.', ask: 'What could you happily look at for years?', more: 'What did you collect as a kid?', split: 'The better hobby', a: 'Collecting things', b: 'Making things' },
];
export const ANYTIME = [
  { ask: 'What\'s the best meal you\'ve ever had, and who was there?', more: 'What would you order if this were your last dinner out?', split: 'At a restaurant you', a: 'Order the usual', b: 'Try something new' },
  { ask: 'What\'s a small thing that made this week better?', more: 'Who should you call and tell about it?', split: 'Good news travels by', a: 'Phone call', b: 'Group text' },
  { ask: 'What did the grown-ups in your house say all the time?', more: 'Do you say it now?', split: 'You\'re turning into', a: 'Your mother', b: 'Your father' },
  { ask: 'Where did you think you\'d be living by now?', more: 'Where would you live for just one year?', split: 'Free house', a: 'By the ocean', b: 'On the lake' },
  { ask: 'What\'s the story your family tells about you too often?', more: 'What\'s the true version?', split: 'Family stories are', a: 'Mostly true', b: 'Mostly not' },
  { ask: 'What were you obsessed with at ten years old?', more: 'What would ten-year-old you think of you?', split: 'You\'d rather visit', a: 'Your past', b: 'Your future' },
  { ask: 'What\'s something you changed your mind about?', more: 'Who changed it?', split: 'In an argument you', a: 'Need to win', b: 'Need it to be over' },
  { ask: 'What\'s the best thing you ever found, bought used, or got for free?', more: 'What do you wish you\'d never given away?', split: 'Yard sale', a: 'Pull over', b: 'Keep driving' },
];
