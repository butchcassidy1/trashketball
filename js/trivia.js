// Built-in trivia. One per line: difficulty (1 easy, 2 medium, 3 hard) | question | answer
(function (root) {
  const RAW = {
    'Animals': `
1|What is the largest animal on Earth?|The blue whale
1|How many legs does a spider have?|8
1|What do you call a baby kangaroo?|A joey
1|What is the tallest animal in the world?|The giraffe
1|What is the fastest land animal?|The cheetah
1|What black and white animal eats mostly bamboo?|The giant panda
1|What do caterpillars turn into?|Butterflies or moths
1|What is a group of lions called?|A pride
1|Which bird is famous for copying human speech?|The parrot
1|What is a female deer called?|A doe
2|How many hearts does an octopus have?|3
2|What is the largest living species of bird?|The ostrich
2|What is the only mammal that can truly fly?|The bat
2|What is a group of crows called?|A murder
2|What is a baby swan called?|A cygnet
2|Which mammal is known for laying eggs and having a duck-like bill?|The platypus
2|What is the largest species of cat in the wild?|The tiger
2|How many legs does a lobster have, counting its claws?|10
2|What is the slow-moving rainforest animal with two or three claws on its front feet?|The sloth
2|What is the largest land animal?|The African bush elephant (accept elephant)
3|What is a group of flamingos called?|A flamboyance
3|What is Oklahoma's state bird?|The scissor-tailed flycatcher
3|What is the study of insects called?|Entomology
3|What color is a polar bear's skin under its fur?|Black
3|What shape is wombat poop?|Cube-shaped
3|What is a baby puffin called?|A puffling
3|What is a shark's skeleton made of instead of bone?|Cartilage
3|What is a group of owls called?|A parliament
3|What is the largest living species of lizard?|The Komodo dragon
3|What is Oklahoma's state animal?|The American bison (or buffalo)`,
    'Science and space': `
1|What planet do we live on?|Earth
1|What is the closest star to Earth?|The Sun
1|What planet is known as the Red Planet?|Mars
1|What is frozen water called?|Ice
1|What force pulls things toward the ground?|Gravity
1|Which planet is famous for its big, bright rings?|Saturn
1|What gas do people need to breathe to stay alive?|Oxygen
1|What is the largest planet in our solar system?|Jupiter
1|What do plants need from the Sun to make food?|Light
1|What tool do scientists use to look at very tiny things?|A microscope
2|What is the chemical formula for water?|H2O
2|How many planets are in our solar system?|8
2|What is the largest organ of the human body?|The skin
2|What planet is closest to the Sun?|Mercury
2|What is the process plants use to turn sunlight into food?|Photosynthesis
2|What is molten rock called once it reaches Earth's surface?|Lava
2|What gas makes up most of the air we breathe?|Nitrogen
2|At what temperature does water freeze, in Fahrenheit?|32 degrees
2|What part of the cell is often called its powerhouse?|The mitochondria
2|Who was the first person to walk on the Moon?|Neil Armstrong
3|What is the hottest planet in our solar system?|Venus
3|What is the chemical symbol for gold?|Au
3|How many bones does an adult human usually have?|206
3|What is the smallest bone in the human body?|The stapes, or stirrup (in the ear)
3|What is the hardest natural mineral?|Diamond
3|What galaxy do we live in?|The Milky Way
3|What is the chemical symbol for iron?|Fe
3|What scale is used to rate how strong a tornado is in the United States?|The Enhanced Fujita (EF) scale
3|About how long does sunlight take to reach Earth?|About 8 minutes
3|What scientist developed the theory of general relativity?|Albert Einstein`,
    'Geography': `
1|What country is on the northern border of the United States?|Canada
1|What is the capital of the United States?|Washington, D.C.
1|What is the largest ocean on Earth?|The Pacific Ocean
1|How many states are in the United States?|50
1|What country is shaped like a boot?|Italy
1|What is the capital of Oklahoma?|Oklahoma City
1|What state is made up entirely of islands?|Hawaii
1|In which country would you find the ancient pyramids of Giza?|Egypt
1|What is the largest state by area?|Alaska
1|What state is directly south of Oklahoma?|Texas
2|What is the largest continent?|Asia
2|What is the capital of France?|Paris
2|What U.S. state has the smallest area?|Rhode Island
2|What is the tallest mountain in the world above sea level?|Mount Everest
2|What is the capital of Texas?|Austin
2|What river carved the Grand Canyon?|The Colorado River
2|How many continents are there?|7
2|What is the capital of Japan?|Tokyo
2|What two states border Oklahoma on the north?|Kansas and Colorado
2|What is the largest hot desert in the world?|The Sahara
3|How many states border Oklahoma?|6 (Texas, New Mexico, Colorado, Kansas, Missouri, Arkansas)
3|What is the capital of Australia?|Canberra
3|What is the smallest country in the world?|Vatican City
3|What is the largest country by area?|Russia
3|What is the capital of Canada?|Ottawa
3|What river forms most of Oklahoma's border with Texas?|The Red River
3|What is the largest island in the world?|Greenland
3|What is the deepest lake in the world?|Lake Baikal
3|What is the capital of Brazil?|Brasília
3|What is the highest point in Oklahoma?|Black Mesa`,
    'Sports': `
1|How many players from one team are on a basketball court at a time?|5
1|How many points is a touchdown worth, before the extra point?|6
1|In what sport do you hit a shuttlecock?|Badminton
1|How many strikes make an out in baseball?|3
1|What sport is played at Wimbledon?|Tennis
1|How many points is a free throw worth?|1
1|In which sport would you do a slam dunk?|Basketball
1|How many players from one team are on a soccer field at a time, counting the goalie?|11
1|What sport uses a puck?|Ice hockey
1|What do you call knocking down all ten pins with your first ball in bowling?|A strike
2|How many rings are on the Olympic flag?|5
2|What NBA team plays in Oklahoma City?|The Thunder
2|How high is a regulation basketball hoop, in feet?|10 feet
2|How many holes are in a standard round of golf?|18
2|How long is a football field from goal line to goal line, in yards?|100 yards
2|What do you call three goals by one player in a game?|A hat trick
2|How long is a marathon, to the nearest mile?|26 miles
2|What is a perfect score in a game of bowling?|300
2|How many innings are in a regulation Major League Baseball game?|9
2|What is it called when you hit a golf ball into the hole in one stroke?|A hole in one (or ace)
3|Who invented basketball?|James Naismith
3|What was used as the hoop in the very first basketball game?|Peach baskets
3|What country hosted the first modern Olympics, in 1896?|Greece
3|What is a score of zero called in tennis?|Love
3|Which Oklahoma-born athlete won the pentathlon and decathlon at the 1912 Olympics?|Jim Thorpe
3|What is one stroke under par called in golf?|A birdie
3|What color jersey does the overall leader wear in the Tour de France?|Yellow
3|How many feet is it from home plate to first base in Major League Baseball?|90 feet
3|What was the Oklahoma City Thunder's home city before 2008?|Seattle (the SuperSonics)
3|What Chicago Bulls star won six NBA titles and wore number 23?|Michael Jordan`,
    'Movies and TV': `
1|What kind of fish is Nemo?|A clownfish
1|In "Toy Story", what is the name of the cowboy?|Woody
1|What is the name of the snowman in "Frozen"?|Olaf
1|What color are the Minions?|Yellow
1|Who lives in a pineapple under the sea?|SpongeBob SquarePants
1|What kind of animal is Shrek's talking sidekick?|A donkey
1|What is the name of the lion cub who becomes king in "The Lion King"?|Simba
1|What superhero is also known as Peter Parker?|Spider-Man
1|What kind of animal is Scooby-Doo?|A dog
1|What does Cinderella leave behind at the ball?|A glass slipper
2|What school does Harry Potter attend?|Hogwarts
2|In "The Incredibles", what is the baby's name?|Jack-Jack
2|What is the name of the kingdom in "Black Panther"?|Wakanda
2|What kind of animal is Remy in "Ratatouille"?|A rat
2|Who is Batman's butler?|Alfred
2|What is the name of Han Solo's ship in "Star Wars"?|The Millennium Falcon
2|In "Moana", what demigod joins Moana on her voyage?|Maui
2|What is the name of the toy space ranger in "Toy Story"?|Buzz Lightyear
2|What metal is Captain America's shield mostly made of?|Vibranium
2|In "Inside Out", what color is Sadness?|Blue
3|What is the name of the boy who owns the toys in the first "Toy Story"?|Andy
3|What was the first full-length computer-animated movie?|Toy Story
3|What is the name of the dragon in "How to Train Your Dragon"?|Toothless
3|In "The Wizard of Oz", what is the name of Dorothy's dog?|Toto
3|What cartoon follows twins Dipper and Mabel through a strange town in Oregon?|Gravity Falls
3|What was Walt Disney's first full-length animated film?|Snow White and the Seven Dwarfs
3|What is the name of the clownfish dad in "Finding Nemo"?|Marlin
3|In "Star Wars", what planet does Luke Skywalker grow up on?|Tatooine
3|What is the robot's name in the Pixar movie about a trash-collecting robot?|WALL-E
3|In "Up", what is the name of the talking dog?|Dug`,
    'Food': `
1|What fruit is dried to make raisins?|Grapes
1|What is the main ingredient in guacamole?|Avocado
1|What food do bees make?|Honey
1|What vegetable are French fries made from?|Potatoes
1|What fruit is known for keeping the doctor away?|An apple
1|What country is sushi from?|Japan
1|What is ketchup mainly made from?|Tomatoes
1|What orange vegetable is said to be good for your eyes?|Carrots
1|What do you call a pizza folded in half and sealed?|A calzone
1|What drink is made by squeezing lemons and adding sugar and water?|Lemonade
2|What nut is used to make marzipan?|Almonds
2|What bean is chocolate made from?|The cacao (or cocoa) bean
2|What gives bread its rise?|Yeast
2|What do you call a dried plum?|A prune
2|What is the main ingredient in hummus?|Chickpeas
2|What country did tacos come from?|Mexico
2|What vegetable are pickles usually made from?|Cucumbers
2|What is tofu made from?|Soybeans
2|What spice comes from the bark of a tree and is used in rolls?|Cinnamon
2|What Italian cheese is traditionally used on a Margherita pizza?|Mozzarella
3|What is the most expensive spice in the world by weight?|Saffron
3|What fruit has its seeds on the outside?|The strawberry
3|What scale measures how hot a pepper is?|The Scoville scale
3|What Korean dish is made of spicy fermented cabbage?|Kimchi
3|What pasta's name means "little worms" in Italian?|Vermicelli
3|What seed pod does gumbo often use as a thickener?|Okra
3|What grain is used to make risotto?|Rice
3|What is Oklahoma's state vegetable?|Watermelon
3|What part of the plant is broccoli mostly made of?|Flower buds
3|What do we call the Japanese green horseradish served with sushi?|Wasabi`,
    'History': `
1|Who was the first president of the United States?|George Washington
1|What ship famously sank after hitting an iceberg in 1912?|The Titanic
1|What holiday celebrates the signing of the Declaration of Independence?|The Fourth of July (Independence Day)
1|Which president appears on the penny?|Abraham Lincoln
1|What civil rights leader gave the "I Have a Dream" speech?|Martin Luther King Jr.
1|What country gave the Statue of Liberty to the United States?|France
1|What were the warriors in armor who served medieval kings called?|Knights
1|What huge wall was built across northern China?|The Great Wall of China
1|Who refused to give up her bus seat in Montgomery, Alabama, in 1955?|Rosa Parks
1|What do we call the preserved, wrapped bodies of ancient Egyptians?|Mummies
2|In what year did Christopher Columbus first reach the Americas?|1492
2|What year was the Declaration of Independence adopted?|1776
2|Which brothers made the first successful airplane flight?|The Wright brothers
2|Which president issued the Emancipation Proclamation?|Abraham Lincoln
2|What ancient civilization built the Colosseum?|The Romans
2|What ship brought the Pilgrims to America in 1620?|The Mayflower
2|Who was president of the United States for most of World War II?|Franklin D. Roosevelt
2|What wall divided a German city until 1989?|The Berlin Wall
2|What was the 1849 rush to California about?|Gold
2|Who was the first woman to fly solo across the Atlantic Ocean?|Amelia Earhart
3|In what year did Oklahoma become a state?|1907
3|What were people who snuck into Oklahoma early to claim land called?|Sooners
3|What U.S. president bought the Louisiana Territory?|Thomas Jefferson
3|What disaster of dust storms hit Oklahoma in the 1930s?|The Dust Bowl
3|Who created a written system for the Cherokee language?|Sequoyah
3|What stone helped scholars read Egyptian hieroglyphs?|The Rosetta Stone
3|What was the first U.S. state to ratify the Constitution?|Delaware
3|In what year did humans first land on the Moon?|1969
3|What volcano buried the Roman city of Pompeii?|Mount Vesuvius
3|Who was the first woman to win a Nobel Prize?|Marie Curie`,
    'Mixed bag': `
1|How many days are in a leap year?|366
1|What color do you get when you mix blue and yellow paint?|Green
1|How many sides does a hexagon have?|6
1|How many letters are in the English alphabet?|26
1|What do you call a word that means the opposite of another word?|An antonym
1|How many months have 31 days?|7
1|What instrument has 88 keys?|A piano
1|What is the first month of the year?|January
1|How many colors are usually named in a rainbow?|7
1|What shape is a stop sign?|An octagon
2|In Minecraft, what green creature sneaks up and explodes?|A creeper
2|What is Mario's brother's name?|Luigi
2|How many squares are on a chessboard, counting only the small ones?|64
2|What is a word that reads the same forward and backward called?|A palindrome
2|How many strings does a standard guitar have?|6
2|Who painted the "Mona Lisa"?|Leonardo da Vinci
2|What chess piece can only move diagonally?|The bishop
2|In Monopoly, how much money do you usually collect for passing Go?|$200
2|What do the letters "www" stand for in a web address?|World Wide Web
2|Who wrote "Romeo and Juliet"?|William Shakespeare
3|What is the only letter that does not appear in any U.S. state name?|Q
3|How many minutes are in a full day?|1,440
3|What is the fear of spiders called?|Arachnophobia
3|What is the most common letter in English writing?|E
3|How many dots are on a standard six-sided die, in all?|21
3|What does the Roman numeral L stand for?|50
3|What Dutch artist painted "The Starry Night"?|Vincent van Gogh
3|What is a triangle with three different side lengths called?|Scalene
3|What is the name for a shape with 10 sides?|A decagon
3|What was the first toy advertised on television?|Mr. Potato Head`
  };
  const all = [];
  for (const cat in RAW) RAW[cat].trim().split('\n').forEach(l => { const [d, q, a] = l.split('|'); all.push({ id: 'tv:' + q, src: 'trivia', topic: cat, label: cat, d: +d, q, a }); });
  root.TBTrivia = { cats: Object.keys(RAW), all };
})(typeof window === 'undefined' ? globalThis : window);
