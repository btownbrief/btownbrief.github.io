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

// 16 to a topic: everyone sees the whole list while they talk, so the faker has something to hide behind.
export const FAKER = [{"name": "Messy foods", "words": ["Pancakes", "Spaghetti", "Tacos", "Watermelon", "Chicken wings", "Pizza", "Corn on the cob", "Chili", "Ice cream cone", "Cheeseburger", "Nachos", "Chicken noodle soup", "Barbecue ribs", "Waffles", "Hot dog", "Burrito"]},
  {"name": "Zoo animals", "words": ["Tiger", "Penguin", "Wolf", "Gorilla", "Moose", "Seal", "Panda", "Leopard", "Hippo", "Lion", "Fox", "Polar bear", "Monkey", "Rhino", "Crocodile", "Otter"]},
  {"name": "Things you wear", "words": ["Sneakers", "Pajamas", "Baseball cap", "Rain boots", "Jeans", "Mittens", "Swimsuit", "Sweater", "Socks", "Dress", "Winter coat", "Slippers", "Scarf", "T-shirt", "Bathrobe", "Snow pants"]},
  {"name": "At the fair", "words": ["Ferris wheel", "Cotton candy", "Bumper cars", "Ring toss", "Popcorn", "Petting zoo", "Carousel", "Corn dog", "Roller coaster", "Face painting", "Caramel apple", "Bounce house", "Haunted house", "Pony ride", "Giant slide", "Lemonade stand"]},
  {"name": "Chores", "words": ["Washing dishes", "Making the bed", "Taking out the trash", "Raking leaves", "Folding laundry", "Vacuuming", "Washing the car", "Setting the table", "Pulling weeds", "Walking the dog", "Washing windows", "Mowing the lawn", "Watering plants", "Shoveling snow", "Putting away groceries", "Cleaning out the fridge"]},
  {"name": "Sweet treats", "words": ["Birthday cake", "Chocolate chip cookie", "Apple pie", "Gummy bears", "Ice cream sandwich", "Brownie", "Lollipop", "Cinnamon roll", "Cupcake", "Jelly beans", "Candy cane", "Milkshake", "Blueberry muffin", "Ice pop", "Banana split", "Marshmallow"]},
  {"name": "On the road", "words": ["School bus", "Fire truck", "Motorcycle", "Garbage truck", "Taxi", "Dump truck", "Ambulance", "Minivan", "Ice cream truck", "Bicycle", "Police car", "Convertible", "Tow truck", "Pickup truck", "Snowplow", "Limousine"]},
  {"name": "Beach day", "words": ["Sandcastle", "Beach ball", "Sunscreen", "Seashell", "Flip-flops", "Beach towel", "Crab", "Surfboard", "Seagull", "Beach chair", "Waves", "Cooler", "Goggles", "Starfish", "Kite", "Jellyfish"]},
  {"name": "Sports", "words": ["Basketball", "Swimming", "Baseball", "Skiing", "Soccer", "Gymnastics", "Bowling", "Ice hockey", "Tennis", "Skateboarding", "Football", "Golf", "Surfing", "Volleyball", "Ice skating", "Karate"]},
  {"name": "Places you wait", "words": ["Restaurant", "Airport", "Dentist's office", "Bus stop", "Ice cream shop", "Movie theater", "Grocery store", "Barbershop", "Post office", "School cafeteria", "Train station", "Car wash", "Bank", "Amusement park", "Drive-through", "Vet's office"]}];
// Mystery Faker: one person gets the other word, and nobody knows who.
export const PAIRS = L(`Pancakes/Waffles|Kite/Balloon|Washer/Dryer|Bagel/Donut|Fire truck/Ambulance|Crayon/Marker|Milkshake/Smoothie|Bat/Owl|Medal/Trophy|Fireworks/Lightning|Muffin/Cupcake|Dolphin/Shark|Tape/Glue|Ferris wheel/Carousel|Hamburger/Hot dog|Lion/Tiger|Baseball/Kickball|Peanut butter/Jelly|Airplane/Helicopter|Chess/Checkers|Potato chips/Pretzels|Duck/Goose|Guitar/Violin|French fries/Onion rings|Bicycle/Scooter|Pillow/Blanket|Taco/Burrito|Jellyfish/Octopus|Backpack/Suitcase|Bacon/Sausage|Swing/Seesaw|Polar bear/Penguin|Pencil/Pen|Tornado/Hurricane|Cake/Pie|Sailboat/Speedboat|Slippers/Socks|Dice/Dominoes|Horse/Donkey|Marshmallow/Cotton candy|Alarm clock/Timer|Soccer/Hockey|Rainbow/Sunset|Train/Race car|Lemonade/Iced tea|Dragon/Dinosaur|Concert/Parade|Frog/Grasshopper|Plate/Bowl|Sun/Moon|Spaghetti/Lasagna|School bus/Taxi|Parrot/Peacock|Mirror/Window|Skiing/Snowboarding|Letter/Postcard|Apple/Pear|Cape/Mask|Flashlight/Lantern|Bowling/Mini golf|Beaver/Otter|Yogurt/Pudding|Photo/Video|Acorn/Pinecone|Ice cream/Snow cone|Elephant/Rhino|Sleepover/Camping|Fork/Spoon|Wolf/Fox|Curtains/Blinds|Cartwheel/Somersault|Strawberry/Raspberry|Bulldozer/Crane|Bee/Butterfly|Boots/Sneakers|Treasure chest/Safe|Fan/Air conditioner|Recess/Gym class|Brownie/Fudge|Birthday/New Year's Eve|Magazine/Newspaper|Broccoli/Cauliflower|Trampoline/Bounce house|Bathtub/Shower|Passport/Ticket|Snail/Worm|Shadow/Reflection|Musical chairs/Freeze dance|Salsa/Guacamole|Button/Zipper|Camera/Binoculars|Hamster/Mouse|Peach/Plum|Surfing/Skateboarding|Couch/Armchair|Movie/TV show|Dishwasher/Sink|Sheep/Goat|Napkin/Tissue|Necklace/Bracelet|Crackers/Popcorn|Candle/Campfire|Doll/Puppet|Honey/Maple syrup|Wagon/Wheelbarrow|Tag/Hide and seek|Gold/Diamond|Broom/Vacuum|Lobster/Shrimp|Raindrop/Snowflake|Roller coaster/Water slide|Grill/Oven|Scissors/Knife|Pajamas/Bathrobe|Tennis/Volleyball|Lunch box/Picnic basket|Hose/Sprinkler|Cocoa/Coffee|Stairs/Ladder|Daisy/Sunflower|Sunglasses/Goggles|Lake/Ocean|Wedding/Birthday party|Dentist/Doctor|Chef/Waiter|Snowman/Scarecrow|Basement/Attic|Elevator/Escalator|Library/Bookstore`).map((x) => x.split('/'));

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

export const DIAL = L(`Leave it behind/Turn the car around|Let them sleep/Wake everybody up|We'd all agree/We'd argue for hours|Cozy after dark/Creepy after dark|Hope nobody saw/Hope someone filmed it|Not worth the mess/Worth the mess|Funny once/Funnier every time|Keep it miles away/Want it next door|Toss it/Family treasure|Better by myself/Better with company|Let robots do it/Leave it to people|Drive right past/Stop the car!|I'd sleep in/I'd set an alarm|Last seat I'd pick/First seat I'd grab|I'll just watch/Let me try!|A tiny favor/A huge favor|Nobody sings along/Everybody sings along|Probably the wind/I'm checking downstairs|Better from a store/Better homemade|First place they'd look/Last place they'd look|Never again/Make it a tradition|Help yourself/Ask me first|The dog barely blinks/The dog goes wild|Better in pictures/Better in person|One napkin will do/Bring the whole roll|Fair play/That's cheating!|Feels strange/Feels just like home|Just us/Invite the whole neighborhood|Worse in the rain/Better in the rain|Works every time/Takes a miracle|Puts me to sleep/Keeps me wide awake|Terrible backseat snack/Perfect backseat snack|All luck/All skill|Easy to stop halfway/Just five more minutes!|Easy secret to keep/I'd burst by lunch|Worse the next day/Better the next day|I'll keep my distance/Can I pet it?|Ruins a Saturday morning/Makes a Saturday morning|I'd leave the line/I'd wait all day|Boring to watch/Can't look away|One night is plenty/I'd move in|Never goes missing/Always goes missing|Easy to say/Takes guts to say|Hold your nose/Follow that smell!|Fine at the table/Take it outside|Feels like a chore/Feels like play|Terrible place to wait/Perfect place to wait|Goes in a drawer/Goes on the fridge|Sounds true/Sounds made up|No practice needed/I'd practice all week|I'd quit by lunch/Dream job|Off my pizza/On every slice|Hide it from guests/Show every visitor|Terrible family costume/Perfect family costume|Fine to miss/Don't start without me|A little applause/Throw a parade!|Turn it down/Crank it up|Terrible fort material/Perfect fort material|A wave will do/Stop for a chat|Worst field trip/Best field trip ever|Saw it coming/Total surprise|Terrible dog name/Perfect dog name|A quick stop/We'll be here forever|Terrible class pet/Perfect class pet|One is plenty/I'd collect them all|Worst pocket surprise/Best pocket surprise|Terrible birthday breakfast/Perfect birthday breakfast|I'd happily walk/Please drive me|I wouldn't flinch/I'd scream|Ruins a picnic/Makes a picnic|Worst birthday party theme/Best birthday party theme|Skip the photo/Belongs on a postcard|Leave on the beach/Bring home as treasure|Ruins a vacation/Makes a vacation|Won't fool anyone/Perfect disguise|I'd need a hand/I could teach it|Is it over yet?/Already over?`).map((x) => x.split('/'));

export const HOT = L(`Snowman | Library | Spaghetti | Umbrella | Volcano | Cheese | Haircut | Mosquito | Wedding | Elevator | Peanut butter | Scarecrow | Suitcase | Trampoline | Thunder | Sunburn | Mailbox | Dragon | Pajamas | Campfire | Toothpaste | Homework | Parachute | Escalator | Fireworks | Sleeping bag | Lighthouse | Flashlight | Chimney | Sandcastle | Popcorn | Tractor | Magnet | Allergies | Vampire | Garage sale | Traffic jam | Hiccups | Blizzard | Bubble gum | Babysitter | Haunted house | Crossword | Waterfall | Backpack | Canoe | Cactus | Passport | Lawn chair | Snow day | Hammock | Piñata | Seat belt | Magician | Treasure map | Lifeguard | Marshmallow | Earmuffs | Hot tub | Barn | Report card | Tooth fairy | Shadow | Laundry | Tug of war | Quicksand | Birdhouse | Meatball | Karate | Password | Icicle | Jigsaw puzzle | Barefoot | Leftovers | Yard sale | Roller coaster | Whisper | Zipper | Tow truck | Wind chime | Potluck | Rainbow | Ladder | Stapler | Nightmare | Sled | Mustache | Compass`);

export const DOODLE = L(`Kite flying a kid | Pizza chasing its missing slice | Cactus hugging a balloon | Baby pushing Dad in a stroller | Snowman peeking out of the fridge | Carrot pulling up a rabbit | Spaghetti pouring out of a faucet | Dog fetching the whole tree | Worm reeling in a fisherman | Cars sleeping in bunk beds | Bowling pins dodging the ball | Zebra painting its own stripes | Birthday cake blowing out its candles | Shark fin circling a sandcastle | Alien waving from a school bus | Tiny car towing a tow truck | Sock running away from the dryer | Grandpa asleep in a wheelbarrow | Ghost stuck in a vacuum cleaner | Banana slipping on a banana peel | Duck floating in a donut | Snail winning a race | Fire truck watering a flower | Twins sharing one pair of pants | Hot dog riding a skateboard | Ant lifting a watermelon | Fish wearing rain boots | Basketball bouncing a kid | Moon stuck in a basketball hoop | Teddy bear hugging a real bear | Sheep halfway through a haircut | Goldfish in a coffee pot | Sled pulling a reindeer | Dog burying a whole pizza | Bus stuck on a seesaw | Dragon sneezing snowflakes | Elephant hiding behind a sunflower | Octopus playing the drums | Cow wedged in a doghouse | Snowman melting in a hot tub | Tornado inside a snow globe | Sheep mowing the lawn | Scarecrow running from a crow | Snow cloud following one kid | Dinosaur stuck in a doorway | Kid walking a rock on a leash | Horse roller skating downhill | Cookie with a tiny front door | Canoe stuck in a treetop | Bicycle with pizza wheels | Snowman doing a cartwheel | Bathtub sliding down the stairs | School bus popping a wheelie | Grandma skateboarding down a hill | Pickle climbing out of its jar | Bed floating out to sea | Skier upside down in a snowbank | Rain cloud holding an umbrella | Bread hiding from a toaster | Cowboy roping the moon | Goldfish gulping down a whale | Mouse chasing a cat | Hockey stick flipping a pancake | Dandelion running from a lawn mower | Rocking chair on skis | Cookie drinking a glass of milk | Cloud taking a shower | Penguin warming up by a fire | Waffle tucked into bed | French fry diving into a milkshake | Frog on a pogo stick | Alarm clock jumping out of bed | Duck paddling a canoe | Chicken pushing a shopping cart | Taco swinging in a hammock | Moose with ornaments on its antlers | Mom surfing on an ironing board | Snowman making a snow angel | Goat eating a straw hat | Dad stuck in a baby swing | Toothbrush painting a fence | Pig scrubbing a rubber duck`);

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

// Fib: {n} is the person the question is about. Aim for things the rest of the table won't already know.
export const PEOPLE = L(`What was {n}'s worst haircut like?
What did {n} want to be at age six?
What food did {n} hide or feed to the dog?
What was {n}'s very first job, or first chore?
What does {n} always forget to pack?
What did {n} break and never tell anyone about?
What is {n} secretly scared of?
What song does {n} sing when nobody's around?
What's the strangest thing {n} has ever eaten?
What did {n} get in trouble for at school?
What was the first thing {n} saved up to buy?
What would {n} do with a day all alone?
What's the most lost {n} has ever been?
What did {n} once believe that turned out to be totally wrong?
What animal would {n} bring home if nobody could say no?
What's {n}'s least favorite chore?
What smell takes {n} right back to being little?
What did {n} collect as a kid?
What's the best present {n} ever got?
What's the worst present {n} ever got?
What did {n} name a pet, a car, or a stuffed animal?
What would {n} eat every day if it were allowed?
What's something {n} can do that would surprise this table?
What does {n} do when the power goes out?
What game does {n} always win?
What's the last thing that made {n} laugh really hard?
What's hiding in the back of {n}'s closet?
What was {n}'s favorite hiding spot?
What's the weirdest dream {n} remembers?
What would {n} put on a pizza that nobody else would?
What did {n} do the last time they couldn't sleep?
What's the longest line {n} ever waited in for?
What TV show would {n} live inside?
What word does {n} always spell wrong?
What was {n}'s worst Halloween costume?
What did {n} dress up as for the best Halloween ever?
What does {n} think about in the shower?
What's the oldest thing {n} still owns?
What did {n} try once and will never do again?
What would {n} call their own restaurant?
What's {n}'s signature dish?
What did {n} lose that they still think about?
What's the bravest thing {n} has ever done?
What was {n}'s best snow day spent doing?
What snack would {n} never share?
What did {n} win once?
What's the silliest thing {n} has cried about?
What was {n}'s favorite toy?
What famous person has {n} seen up close, or most wants to?
What was the first thing {n} learned to cook?
What's {n}'s most useless talent?
What nickname has {n} had?
What would {n} ban from this restaurant?
What does {n} do that annoys even {n}?
What's the farthest {n} has ever walked, and to where?
What did {n} once fall off, into, or out of?
What rule did {n} break as a kid?
What's the first movie {n} remembers seeing?
What place would {n} go back to tomorrow?
What would {n} buy first with a found hundred dollars?
What did {n} pretend to like?
What's the best thing {n} ever found on the ground?
What's {n}'s go-to dance move called?
What was {n} doing the last time they were really late?
What job would {n} be terrible at?
What job would {n} secretly love?
What does {n} order when nobody's looking?
What was the best sandwich of {n}'s life?
What would {n} grab from the kitchen at midnight?
What noise drives {n} up the wall?
What did {n} do on the best birthday ever?
What would {n} teach if they had to teach a class tomorrow?`);

// You Two: each one finishes "Have you ever...". After > is what the matched people get asked.
export const EVER = L(`built a dam across a stream>How long did it hold?
used something that wasn't a sled as a sled>What was it, and could it steer?
given a wild animal a name>What was it called?
followed GPS somewhere clearly wrong>When did you stop believing it?
had a neighbor's pet let itself in>How long did it stay?
been nibbled by a goat>What was it after?
mistaken a coat, a stump or a statue for a person>Did you say anything to it?
opened a soda that sprayed somebody else>Who got it worst?
kept a snowball in the freezer>What was the plan?
worn a Halloween costume over a winter coat>What were you supposed to be?
fetched the ball because the dog wouldn't>Who was training who?
looked for something while holding it>What was it, and for how long?
had a hat blow away and chased it>Did you get it back?
waited in the wrong line>What did you think it was for?
ridden in a car with something forgotten on the roof>What was up there?
ridden in a car packed with furniture>Where did your legs go?
gotten stuck in a bathroom>How did you get out?
gotten stuck up a tree>How did you get down?
lost a whole meal to a pet>What did it get?
eaten a flower on purpose>What did it taste like?
scored a goal for the other team>Did anybody still cheer?
brought an animal home without asking>What did you say when you got caught?
stopped a car to let a bug out>What kind of bug earns that?
been in a parade>What were you, a marcher or a float?
been stuck in an elevator>Who were you stuck with?
met somebody famous>What did you say to them?
won a contest>What did you win?
been on TV>What were you doing when the camera found you?
milked a cow>How did the cow feel about it?
fallen asleep at a movie theater>What movie was it?
eaten a bug>On purpose?
gone to the wrong wedding, party or classroom>How long did you stay?
been chased by an animal>What animal, and who won?
driven a tractor>Did anything get flattened?
lived in another country>What do you still miss from there?
ridden a horse>Who was in charge, you or the horse?
been locked out in socks or pajamas>Who saw you?
sung karaoke in front of strangers>What's your song?
been in a play>What was your part?
tried a do-it-yourself haircut>How many days until it looked okay?
gotten lost in the woods>How did you get out?
slept right through a road trip>Where were you when you woke up?
worked in a restaurant>What's the worst table you ever had?
had a pet that wasn't a cat or dog>What was its name?
eaten breakfast for dinner>What did you make?
texted the wrong person>What did it say?
caught a fish>How big was it really?
jumped off something high into water>Did somebody dare you?
seen a shooting star>Did you make a wish?
kept a houseplant alive for five years>What's your secret?
been up in a hot air balloon or a helicopter>What did you look for from up there?
worn two different shoes by mistake>Who noticed first?
finished a thousand-piece puzzle>Were there any pieces missing?
built a treehouse or a serious blanket fort>What held the roof up?
cried at a commercial>Which one? Be honest.
laughed a drink right out the nose>What drink? It matters.
learned an instrument and then quit>What could you still play?
pulled an all-nighter>What were you up to?
seen a bear in real life>How far away was it?
met a neighbor by breaking or losing something>What was it?
gone swimming in the ocean at night>Whose idea was it?
had a nickname that stuck>What is it, and who started it?
read the same book three times>Which book?
walked into a glass door>Did anybody see?
been to a drive-in movie>What was in the trunk?
eaten pizza for breakfast>Hot or cold?
written a love letter by hand>Who got it?
pretended to recognize somebody>How long did you keep it up?
been to more than five states>Which one surprised you?
taken a train overnight>Where were you headed?
ordered something online by mistake>What showed up?
won something at a fair>Do you still have it?
been to a family reunion with matching shirts>What did the shirt say?
had a lemonade stand>How much money did you make?
danced in a kitchen>What was playing?
grown a vegetable and eaten it>Was it worth the trouble?
had a teacher you still think about>What did they teach you?
ridden a motorcycle, scooter or snowmobile>Did anybody fall off?
been chased by a goose>Who won, you or the goose?
been picked from the crowd to go onstage>What was your big job onstage?
climbed through a window after getting locked out>Which half of you went through first?
met someone famous without recognizing them>What finally tipped you off?
gotten the same gift twice in one day>What did you suddenly have two of?
gotten a couch stuck in a doorway>What finally got it moving?
given a cat a bath>Who came out wetter?
found a stranger's note in a book>What did it say?
been mistaken for a store clerk>Did you help them anyway?
tipped over in a canoe or kayak>What hit the water first?
lost part of a picnic to a wild animal>What did the thief make off with?
gone home in the wrong coat>What gave it away?
started a blender with the lid off>Where did the biggest splat land?
put on a show for the neighbors>What was the big finale?
used a trash bag as a raincoat>How did you make room for your arms?
helped get a bird out of a building>Which exit did the bird finally pick?
slept in a leaky tent>What was directly under the drip?
hidden a treat too well to find it again>Which treat is still in hiding?
helped a turtle cross a road>Was the turtle in any kind of hurry?
gotten into the wrong car by mistake>What clearly wasn't yours?
been in a store when the power went out>What did you do first?
chatted with a stranger who called the wrong number>What got you talking?
played an animal onstage>What noise did your animal make?
shared an umbrella with a stranger>Who got wetter?
had a cat bring a live animal indoors>Where did the guest try to hide?
slept through a stop on a bus or train>What did you see when you woke up?
pulled a doorknob off by accident>How did you open the door after that?
stayed hidden after hide-and-seek ended>What was your unbeatable hiding spot?
chased a runaway shopping cart>Where was the cart headed?
won a prize in a costume contest>What was the costume?
tried to dig a hole through the Earth>Where did you think you'd come out?
run into someone from home in another state>Where on earth were you?
glued a project to the table by mistake>What did you use to pry it loose?
won a prize by guessing a number>How did you pick your number?
gotten a ball off a roof>What did you try first?
mooed at cows from a car>How many cows looked up?
mixed up salt and sugar while cooking>What dish got the surprise?
matched outfits with a friend by accident>What were you both wearing?
been mistaken for a relative on the phone>Who did they think you were?
helped push a car out of the snow>What happened to your feet when it moved?
called a radio station to ask for a song>Which song did the whole town need to hear?
dug through the trash to get something back>What treasure were you digging for?
taken a drain apart to get something back>What was worth taking a drain apart for?
been landed on by a bird>How long did you stand still?
made up a voice for someone else's pet>What does the pet sound like?
gotten ready for school or work on a day off>How far did you get before you realized?
sung the wrong words to a song for years>What were you singing instead?
won a stuffed animal from a claw machine>What did the claw finally grab?
given a snowman a name>What was his name?
made popcorn that pushed the lid off the pot>Where did the farthest piece land?
made up a secret code with a friend>How would you say hello in it?
been showered with snow from a tree>How far down your back did it get?
played for both teams in one game>Who won?
mailed a letter to someone famous>Did they write back?
had a tray of cookies bake into one giant cookie>How did you divide it up?
gone back for a forgotten stuffed animal>Where was it waiting?
had to catch a chicken>How did you outsmart the chicken?
caught something thrown from a stage>What flew into your hands?
taken the long way home to finish a song>Which song deserved the extra miles?
made a bird call that got an answer>Can you do it right now?
asked for directions without using words>How did you act it out?
taught a pet a trick>What does it take to make them do it?
fooled a grown-up with a card trick>Do you remember how it works?
left a message in the snow on a car>What did you write?
gotten a fishing line stuck in a tree>Is it still up there?
been in a dance contest>What was your best move?
seen a dog open a door on its own>How did the dog do it?
been caught outside in a hailstorm>Where did you hide?
landed in a creek trying to jump across>How close did you get?
helped pull off an April Fools' joke>What was your job?
found something missing for over a year>Where had it been hiding?`).map((x) => { const [t, ask] = x.split('>'); return { t, ask }; });
export const EVER_LOCAL = L(`heard a frozen lake boom>What did you think it was?
been handed a giant zucchini by somebody>Where did it end up?
eaten at Vermont Pub & Brewery before it closed>What should go in there now?
been to Kountry Kart Deli after midnight>What did you order?
sat at the Venetian Soda Lounge before it closed>What place did you not visit enough before it was gone?
skied or ridden at Bolton Valley>Who taught you, or tried to?
been glad the snow held off until December 16 this year>When did it stop feeling right?
gotten a car stuck in snow or mud>Who got you out?
jumped in Lake Champlain when it was way too cold>Whose idea was it?
looked for Champ, even a little>What would you do if you saw it?
watched the 2024 eclipse from around here>Who were you with?
eaten a creemee in the winter>What flavor, and why?
hit every light on Shelburne Road>What's your secret shortcut?
been stopped by cows, turkeys or a moose in the road>Who won?
moved to Vermont in the last five years>What still surprises you about it?
been to a town meeting>What was everybody fired up about?
gone sugaring, or eaten sugar on snow>Pickle or no pickle?
seen the Circus Smirkus kids perform>What would your act be?
lost a shoe in Vermont mud>How deep did it go?
climbed a Vermont peak and seen nothing but fog>Was it still worth it?
sung along with a musician on Church Street>What was the song?
gone into Lake Champlain fully dressed>On purpose?
gone looking for a moose in Vermont>Did the moose show up?
run into an old friend on Church Street>Who was it?
ridden the bike ferry on the Colchester Causeway>What's your favorite ride around here?
raced to the waterfront to see the sunset>Did you make it?`).map((x) => { const [t, ask] = x.split('>'); return { t, ask, loc: 1 }; });

// In Sync: pairs with a few good links, so somebody matches early.
export const SEEDS = L(`cow/breakfast|snow/vacation|grandma/kitchen|night/animal|summer/dessert|kid/morning|water/scary|wheels/winter|birthday/fire|sky/kid|farm/clothes|dog/bath|beach/lunch|music/car|tree/breakfast|cold/drink|school/lunch|cat/nighttime|rain/feet|movie/snack|wedding/food|old/toy|yellow/fruit|fast/animal|sleep/outside|holiday/bird|hot/sand|nose/red|round/sports|sticky/kid|loud/baby|green/vegetable|tall/animal|pirate/bird|cheese/round|mountain/fun|bread/toast|doctor/scary|garden/orange|ocean/big`).map((x) => x.split('/'));
export const MENU = L(`Fries | Pancakes | Soup | Nachos | Meatloaf | Pickles | Beans | Lobster | Waffles | Onion rings | Grilled cheese | Pie | Coleslaw | Tacos | Wings | A single olive | Mac and cheese | The big salad | Mystery special | Extra gravy`);

// Close Enough: where|question|answer|then ask. Each number was checked against its source page on 2026-12-31.
export const NUMS = `L|In Post Mills in 2016, how many feet did a grape fall from a balloon into Brent Fraser's mouth?|101|What's the best catch you've ever made?
L|In 1952, how many dollars was the winning bid for Lake Champlain's Colchester Reef Lighthouse?|50|What would you keep at the top of your own lighthouse?
L|How many drawers high was Burlington's giant filing cabinet when Bren Alvarez built it in 2002?|38|What's the oddest thing in your junk drawer?
L|How many inches of snow fell in Burlington on Halloween in 1993?|9|What costume could you wear over a snowsuit?
L|In 1955, how many days did it take to move a steamboat two miles overland to Shelburne Museum?|62|What's the biggest thing you've ever helped move?
L|How many fortune cookie slips were in Kris Duke's record collection in Bolton Valley in 2019?|4350|What would you love to read inside your next fortune cookie?
L|How many pounds did the winning pumpkin weigh at Sam Mazza's farm in Colchester in 2025?|1814|What would you carve into a pumpkin that big?
L|How many feet long was Vermontasaurus, the wooden dinosaur built at Post Mills Airport in 2010?|122|What would you build out of a mountain of scrap wood?
L|How many feet deep is Lake Champlain's deepest spot, between Charlotte and Essex?|400|What would you hope to spot from a little submarine?
L|When Burlington's first Ben & Jerry's opened in 1978, how many cents did a cone cost, including tax?|45|What's the strangest ice cream flavor you've tried?
L|How many people lived in the entire town of Granby, Vermont, in the 2020 census?|81|Where do you usually bump into people you know?
L|How many tiny figures were carved by hand for Shelburne Museum's Arnold Circus Parade between 1925 and 1955?|4000|What trick would you perform in a circus?
L|How many Cadillacs rolled through the record parade at the Orleans County Fair in Barton in 2011?|298|How would you decorate a car for a parade?
L|How many feet long is the underground tunnel in Danville's Great Vermont Corn Maze?|32|What's your trick for finding your way through a maze?
L|On Hot Dog Hysteria nights in 2024, how many cents bought a hot dog at Burlington's Centennial Field?|25|What goes on your perfect hot dog?
L|How many miles of public dirt roads did Vermont have in 2023?|8550|What's the bumpiest ride you've ever taken?
L|How many gallons of maple syrup did Shelburne Farms make in 2024?|1165|What's the most unusual thing you've put syrup on?
L|How many feet wide is the gap the bike ferry crosses on the Colchester Causeway?|200|Where would you put a shortcut on a route you take often?
L|How many cents did a movie ticket cost when Burlington's Majestic Theater opened in 1912?|5|Which movie could you happily watch twice in a row?
L|In 1919, Cabot Creamery's founders pitched in firewood and how many dollars per cow?|5|What would you make with a bucket of fresh milk?
L|How many miles does Vermont's Long Trail stretch from Massachusetts to Canada?|272|What snack would you save for the last mile?
L|How many granite stones form the circle of Burlington's Earth Clock at Oakledge Park?|14|Where's your favorite spot to watch the sun go down?
L|Counting concertgoers, how many people went to the Champlain Valley Fair in 2026?|118656|Which fair food would you follow your nose to find?
L|According to Burton's first employee, how many snowboards did the Londonderry crew make in 1978?|300|What design would you paint on a snowboard?
L|How many miles of shoreline does Lake Champlain have?|587|What's the best thing you've found on a beach?
L|How many dollars did it cost to build the Cornish-Windsor Covered Bridge in 1866?|9000|What two places would you connect with a secret bridge?
L|How many runners finished the full marathon solo at Burlington's first Vermont City Marathon in 1989?|414|What would you put on a sign to cheer someone on?
G|How many times did Kurt Steiner's stone skip across the water in a single throw in 2013?|88|What kind of rock makes you stop and pick it up?
G|In 2025, how many scoops of ice cream did Gökhan Şahin balance on one cone?|132|Which two flavors would you stack together?
G|How many miles per hour did a motorized toilet with a working flush reach in 2018?|70.5|What else in your house would you put wheels on?
G|How many tennis balls did Finley the golden retriever hold in his mouth at once in 2020?|6|What's the funniest thing you've seen a dog carry?
G|How many different rubber ducks were in Charlotte Lee's collection in November 2026?|12209|What would you collect if you had a whole room to fill?
G|In 2017, how many socks did Pavol Durdik pull onto one foot in 30 seconds?|28|Where do you think all the missing socks go?
G|How many spoons did Dalibor Jablanovic balance on his face at once in 2013?|31|What's the silliest thing you can balance on your head?
G|How many times did Dalton Meyer clap his hands in one minute in 2022?|1140|What's the last thing that made you clap?
G|How many feet across was Matt Funk and Lee Burgess's giant whoopee cushion in 2017?|25|What sound always makes you laugh?
G|How many pancakes did a Sydney restaurant pile into one record-breaking stack in 2025?|230|What would you hide halfway down a stack of pancakes?
G|How many bones are in a giraffe's neck?|7|What would you reach for if you were as tall as a giraffe?
G|How many seconds did NASA's little helicopter stay airborne on its first flight on Mars in 2021?|39.1|What would you name a helicopter you sent to Mars?
G|How many hula hoops did Marawa Ibrahim spin at once in 2015?|200|What's a trick you practiced until you finally got it?
G|How many hours did it take to roll out the world's longest noodle in 2017?|17|Do you twirl, slurp or cut your noodles?
G|In 2017, how many people dressed as penguins for a world record at Youngstown State University?|972|What costume would you love to wear with friends?
G|How many basketball dunks did Zac the parrot make in one minute in 2011?|22|Which animal would you pick first for your basketball team?
G|How many pounds did Chris Kent's record watermelon weigh in 2013?|350.5|How would you get a watermelon that big to a picnic?
G|In 1993, how many seconds did a record-setting pair take to make a bed, pillowcase and all?|14|Which chore would you turn into a race?
G|How many stitches hold the cover of a regulation baseball together?|108|What have you made or fixed with your own hands?
G|How many centimeters wide was the gap Truffles the guinea pig jumped across in April 2012?|48|Do you jump over puddles or right into them?`.split('\n').map((x) => { const [at, q, a, ask] = x.split('|'); return { at, q, a: +a, ask }; });

export const FOOD = ['What do you order when you can\'t decide?', 'What\'s the worst thing you ever ordered?', 'What food did you hate as a kid and love now?', 'What place that closed do you still miss?', 'What\'s the one dish you make that people ask for?', 'What would you eat every day if nobody judged you?', 'Who here would send food back?', 'What\'s the best meal you\'ve had this year?', 'What do you always steal off somebody else\'s plate?', 'Best breakfast around here. Fight about it.', 'What\'s a weird food combination you\'ll defend?'];
// What the spinner asks you. Everybody can answer these, including kids and people who just met.
// These only make sense after a Close Enough fact, or get a cute answer and no story.
const SKIP = new Set(["What would you keep at the top of your own lighthouse?", "What would you love to read inside your next fortune cookie?", "What would you carve into a pumpkin that big?", "What would you build out of a mountain of scrap wood?", "What would you hope to spot from a little submarine?", "What trick would you perform in a circus?", "How would you decorate a car for a parade?", "What snack would you save for the last mile?", "What design would you paint on a snowboard?", "What two places would you connect with a secret bridge?", "What would you put on a sign to cheer someone on?", "Which two flavors would you stack together?", "What else in your house would you put wheels on?", "What would you collect if you had a whole room to fill?", "What would you hide halfway down a stack of pancakes?", "What would you reach for if you were as tall as a giraffe?", "What would you name a helicopter you sent to Mars?", "Which animal would you pick first for your basketball team?", "How would you get a watermelon that big to a picnic?", "Which chore would you turn into a race?"]);
export const SPIN = [...FOOD.filter((x) => x.endsWith('?') && !x.startsWith('Who here')), ...NUMS.map((x) => x.ask), ...`What food have you tried and tried, and still don't like?|What does everybody seem to love that you just don't get?|What tiny thing will you argue about every time?|What have you lent out that never came back?|What surprised you about winter here?|What noise does your home make that would scare a guest?|What's the strangest thing in your bag, car or pockets right now?|What have you cooked that nobody could eat?|What did you once get blamed for that wasn't your fault?|What's the most Vermont thing you've seen lately?|What's the longest you've ever waited for something silly?|What song is stuck in your head for life?|What did you do the last time the power went out?|What small thing are you weirdly good at?|What got thrown out that you still want back?|What's the most lost you've ever been?|What's the farthest you've ever gone just to eat something?|What smell takes you straight back to a place?|What thing is always too hard to open?|When does a snack become dinner?|When does snow stop being pretty?|What's the worst part of eating outside?|What ruins a movie ending?|How big should a small ice cream be?|When does a muffin become cake?|What do you own that only works if you know the trick?|Where should glitter be allowed?|Who gets the biggest slice of cake?|When does a walk become a hike?|What story does your family tell about you way too often?`.split('|')].filter((q) => !SKIP.has(q));

// Read My Mind: prompt|one finger|two fingers
export const MIND = `Pick a button for your pillow.|Five more minutes of the same dream|Flip to the cool side
Pick a ride down a snowy hill.|A sofa with brakes|A bathtub with a steering wheel
Where would you put a secret slide?|From bed to breakfast|From the library to the pool
Who's on your side in a snowball fight?|A robot that never misses|A penguin that builds forts
Pick a doorbell sound.|A duck asking "Who is it?"|A tiny round of applause
Teach your dragon one trick.|Toast one marshmallow just right|Write your name in smoke
The moon has the night off. What takes its place?|A glowing disco ball|A clock you can see from anywhere
What guards the last cookie?|A goose with a whistle|A safe that asks riddles
Pick a terrible hiding spot.|Inside a drum in a parade|Under a blanket that giggles
Pick a bubble gum flavor.|The first bite of a warm brownie|The last sip of a strawberry shake
Your shadow learns a trick.|It dances when you stand still|It points the way when you're lost
Get six squirrels to a picnic before the dog wakes up.|One rocket sled|Six tiny skateboards
Pick your alarm sound.|A rooster whispering your name|A marching band getting closer
Pick one treasure from a pirate's chest.|A map that finds anything you lost|A key that opens one mystery door
What's hidden in your backpack?|A tent that pops out|A tunnel straight home
Add a sport to the Olympics.|Shopping cart figure skating|Underwater tag
Where do you sit on a flying school bus?|Up front to steer through clouds|In back to drop candy by parachute
You're in charge of rain today.|Make every drop play a note|Make it rain only on plants
Add a room to your submarine.|A glass room for watching whales|A garage for a smaller submarine
Who gets the spare seat on your bike?|A parrot that gives directions|A raccoon that packs snacks
Your blanket can fly. Where to at midnight?|A sleeping volcano|A bakery with fresh donuts
How do you cross the lake and stay dry?|Ride a giant rubber duck|Roll across in a bubble
How should your mail arrive?|A tiny train through the wall|An owl that waits for a reply
Pick a pet that fits in a teacup.|An elephant that sprays mist|A dinosaur that digs for treasure
Pick your hallway music.|Spy music on the way in|Victory music on the way out
You get one day off with no plans.|Out the door by eight|Still in pajamas at three
Somebody hands you a microphone.|Give a speech|Hand it to the next person
The last slice of pizza is just sitting there.|Take it|Ask everybody else first, slowly
You find a twenty on the sidewalk.|Spend it today|Put it somewhere safe and forget
You're early.|Go in anyway|Wait in the car
Pick your seat at the movies.|Right in the middle|On the aisle, for a quick escape
Something goes bump at night.|Go see what it was|Decide it was nothing
There's a big red button. The sign says don't.|Push it|Watch somebody else push it
Your suitcase, the night before a trip.|Packed since Tuesday|What suitcase?
You're lost.|Ask somebody|Insist you know where you are`.split('\n').map((x) => x.split('|'));
// Breaking News: what the first person says|for example|what the second person says|for example|the story
export const FLASH = `A farm animal|pig|A vehicle|truck|The {1} passed the driving test. We'll leave the {2} in the tree for now.
A dessert|pudding|A vehicle|bus|The new bridge is made of {1}. One {2} at a time, please.
A sandwich filling|mustard|A place in town|museum|A trail of {1} leads to the {2}. Detectives brought bread.
A bug|ant|A sport|diving|The {1} won gold in {2}. We're still looking for a medal small enough.
A sea animal|octopus|A soup ingredient|noodles|A message from the {1}. Adding {2} does not make the ocean soup.
A zoo animal|penguin|A kitchen tool|can opener|The zoo is closed. The {1} learned to use the {2}.
A pet|hamster|A room in a house|bathroom|The {1} declared the {2} a separate country. Bring snacks to cross the border.
One thing in a backpack|notebook|A number from two to ten|seven|Please claim the {1} at lost and found. It just hatched {2} more.
A fruit|pear|A musical instrument|tuba|The {1} has been stuck in the {2} since Tuesday. We're starting to like the sound.
A sea animal|seal|A pizza topping|pepperoni|The {1} will leave the pool on one condition. More {2}.
A bug|beetle|A vehicle|limousine|The {1} needs the whole {2} for the parade. Every cousin is coming.
A bird|crow|A dessert|brownies|The {1} built a nest out of {2}. Scientists are going back for seconds.
A snack|popcorn|Something at the playground|swing|Stay off the {2} unless you want to turn into {1}.
A sandwich filling|jelly|Something with a door|closet|The missing {1} sandwich just gave the secret knock from inside the {2}.
Something you can ride|scooter|A farm animal|goat|This is your captain. Stay on the {1} until the {2} finishes parking it.
A fruit|peach|A pet|puppy|We planted one {1} seed. Can anyone explain the {2} growing in the yard?
Something that floats|raft|A bird|duck|The {1} is ready for takeoff. Could the {2} please explain flying one more time?
An animal that jumps|frog|A piece of furniture|couch|The {1} just jumped over the {2}. Now it's the furniture's turn.
A vegetable|carrot|A tool|hammer|The {1} won the dance contest with a move called the Flying {2}.
Something in a bathroom|sink|A bird|owl|Stop asking the {1} for advice. It's just the {2} hiding behind it.
An animal|rabbit|A dessert|ice cream|The {1} just reached the center of the Earth. It's mostly {2} down there.
A machine|vacuum|An animal that swims|otter|The {1} now runs entirely on compliments. The {2} is in charge of saying nice things.
A pet|cat|A word you say on a call|goodbye|The {1} answered the phone and said "{2}." Somehow we now have six more pets.`.split('\n').map((x) => x.split('|'));

// One Clue: the word, then what pretend friends might write on the practice table
export const WORDS = `Volcano>lava,eruption,mountain,Hawaii
Pirate>parrot,treasure,ship,eyepatch
Popcorn>movie,butter,kernel,pop
Snowman>carrot,winter,melt,scarf
Dentist>teeth,drill,cavity,floss
Library>books,quiet,shelves,borrow
Penguin>waddle,ice,tuxedo,bird
Wedding>ring,cake,vows,bride
Camping>tent,fire,woods,marshmallow
Robot>metal,machine,future,beep
Vampire>blood,bat,fangs,garlic
Pancake>syrup,flip,breakfast,stack
Astronaut>space,moon,helmet,NASA
Lighthouse>beacon,coast,ships,tower
Umbrella>rain,handle,wet,Poppins
Kangaroo>pouch,hop,Australia,boxing
Spider>web,legs,Charlotte,creepy
Birthday>candles,cake,age,presents
Elevator>up,buttons,floors,stuck
Honey>bee,sweet,bear,hive
Desert>sand,camel,cactus,dry
Magician>rabbit,hat,wand,trick
Barber>scissors,haircut,shave,chair
Trophy>winner,gold,shelf,champion
Ghost>boo,haunted,sheet,Casper
Beach>sand,waves,towel,sunburn
Bakery>bread,flour,early,smell
Dragon>fire,wings,knight,scales
Homework>school,dog,pencil,due
Sailor>boat,Popeye,knots,sea
Hospital>doctor,nurse,bed,gown
Mosquito>itch,bite,buzz,summer
Museum>art,dinosaur,quiet,ticket
Zebra>stripes,Africa,horse,crossing
Blizzard>snow,wind,Vermont,shovel
Toast>butter,cheers,crispy,burnt
Detective>clue,Sherlock,mystery,magnifying
Parade>float,marching,candy,street
Pickle>jar,sour,green,sandwich
Submarine>underwater,yellow,sandwich,periscope
Ladder>climb,rungs,roof,paint
Circus>clown,tent,trapeze,popcorn
Avocado>toast,green,pit,guacamole
Bridge>troll,river,cross,London
Owl>hoot,wise,night,Potter
Shadow>dark,follow,sun,puppet
Thermometer>fever,temperature,mercury,mouth
Sandcastle>beach,bucket,tide,shovel
Mermaid>tail,ocean,Ariel,shells
Chimney>smoke,Santa,brick,sweep
Passport>travel,stamp,photo,border
Unicorn>horn,rainbow,magic,horse
Quicksand>sink,stuck,slow,jungle
Fossil>dinosaur,rock,old,bones
Compass>north,direction,needle,lost
Karaoke>sing,microphone,lyrics,brave
Lemonade>stand,sour,yellow,summer
Butterfly>caterpillar,wings,net,cocoon
Mailbox>letter,flag,bills,stamp
Rollercoaster>loop,scream,park,fast
Tornado>Dorothy,spin,Kansas,siren
Skeleton>bones,Halloween,closet,skull
Lifeguard>pool,whistle,tower,rescue
Campfire>smoke,stories,marshmallow,logs
Squirrel>acorn,tail,tree,nuts
Trampoline>jump,bounce,backyard,springs
Alarm>clock,wake,fire,loud
Igloo>ice,blocks,cold,dome
Bubble>gum,soap,pop,float
Goat>beard,cheese,farm,billy
Jungle>Tarzan,vines,monkey,gym
Moose>antlers,Canada,big,Maine
Orchestra>violin,conductor,music,pit
Puzzle>pieces,jigsaw,edges,solve
Sunburn>red,lotion,beach,peel
Tractor>farm,green,plow,slow
Tunnel>dark,train,dig,light
Waffle>syrup,iron,Belgian,squares
Wizard>wand,Oz,beard,spell
Skunk>smell,stripe,spray,Pepe
Cowboy>hat,horse,boots,lasso
Garlic>vampire,breath,clove,bread
Giraffe>neck,tall,spots,leaves
Hammock>swing,nap,trees,lazy
Jellyfish>sting,ocean,float,clear
Kite>wind,string,Franklin,sky
Llama>spit,wool,Peru,drama
Mirror>reflection,wall,vanity,seven
Octopus>eight,tentacles,ink,garden
Onion>cry,layers,rings,Shrek
Peacock>feathers,proud,blue,NBC
Raccoon>mask,trash,bandit,night
Referee>whistle,stripes,foul,penalty
Rocket>launch,space,countdown,fuel
Scarecrow>Oz,field,straw,brain
Sloth>slow,tree,lazy,hang
Snorkel>mask,breathe,reef,swim
Treasure>chest,map,gold,X
Turtle>shell,slow,ninja,race
Bagpipes>Scotland,kilt,loud,plaid
Creemee>maple,Vermont,cone,swirl
Fireworks>July,boom,sky,sparkler
Leftovers>fridge,Thanksgiving,microwave,container
Traffic>cars,jam,light,honk
Haircut>barber,short,bangs,Samson`.split('\n').map((x) => { const [w, c] = x.split('>'); return { w, c: c.split(',') }; });

// More One Clue words, tried out with eight writers each. No practice clues, so real tables only.
WORDS.push(...`Snow|Mud|Court|Apple|Pumpkin|Sun|Picnic|Roof|Leaf|Tent|Ice|Chocolate|Toy|Fire|Moon|Balloon|Pizza|Elephant|Dog|Sand|Snake|Pillow|Fork|Hand|Pencil|Star|Heart|Shell|Fan|Key|Arm|Window|Cloud|Towel|Leg|Chair|Ball|Drum|Piano|Camera|Dinosaur|Banana|Train|Head|Ear|Egg|Cheese|Corn|Bear|Goldfish|Hat|Eye|Match|Rice|Cap|Mask|Pin|Pool|Roll|Triangle|Dock|Snowplow|Flock|Market|Skating|Float|Cucumber|Stairs|Carol|Marshmallow|Trail|Hose|Yarn|Backpack|Helmet|Fountain|Globe|Magnet|Rake|Escalator|Microscope|Satellite|Port|Dam|Apron|Bulldozer|Crane|Parachute|Oven|Pan|Ticket|Pepper|Coin|Mint|Marble|Button|Sponge|Vacuum|Iron|Microwave|Tea|Needle|Microphone|Mustard|Olive|Television|Screen|Coconut|Cinnamon|Ginger|Plug|Wall|Pump|Hood|Screw|Nail|Deck|Drill|Mop|Paint|Pineapple|Frost|Knot|Current|Bank|Spring|Fall|Pitch|Draft|Press|Log|Pottery|Tower|Film|Meter|Deposit|Canal|Spark|Envelope|Light|Beam|Echo|Rubber|Lace|Stamp|Branch|Root|Spot|Check|Patch|Cross|Board|Frame|Costume|Ink|Gum|Jigsaw|Cork|Club|Change|Seal|Bow|Bolt|Bat|Fortune|Wish|Dream|Date|Ring|Bowl|Wing|Balance|Web|Sunflower|Curl|Eclipse|Chest|Cell|Constellation|Crater|Plastic|Spell|Grain|Palm`.split('|').map((w) => ({ w })));

// Words with a true line of local news shown after the reveal, until it's old. Sources: UVM, WAMC, Seven Days, Btown Brief (December 2026). The last part is what pretend friends write.
export const WORD_NEWS = `Snow|2027-03-31|Burlington went all the way to December 16 without any real snow this winter. That's the latest on record.|shovel,flake,white,sled
Skating|2027-03-15|Burlington's new waterfront rink isn't real ice. It's been too warm.|rink,blades,Olympics,falling
Cucumber|2027-04-30|A cucumber dish at Fancy's, in the Old North End, made the New York Times list of best dishes in America.|pickle,salad,spa,green
Stairs|2027-02-28|Four college student EMTs delivered a baby in a Winooski stairwell this December. It was the first delivery for all four.|climb,steps,railing,elevator
Microphone|2027-04-30|There's a new 35-seat comedy room in a basement on Main Street in Burlington.|karaoke,singer,loud,podcast
Pencil|2027-04-30|A storage room at the Soda Plant in Burlington is now a studio where anybody can make a zine.|eraser,yellow,school,sharpen
Toy|2027-02-28|UVM students rewired store-bought toys this month so kids with disabilities can work them with any part of the body.|Lego,Christmas,kid,play`.split('\n').map((x) => { const [w, until, t, c] = x.split('|'); return { w, until, t, c: c.split(',') }; });
WORD_NEWS.forEach((n) => { const x = WORDS.find((y) => y.w === n.w); if (x) x.c ??= n.c; else WORDS.push({ w: n.w, c: n.c }); });
