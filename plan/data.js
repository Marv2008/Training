// Everything about the plan that you may want to change lives in this file.

// Ingredients: key: [name, aisle, tags]. The tags decide what the "Foods to avoid" setting removes.
// d dairy, e egg, w wheat/gluten, p peanut, t tree nut, f fish, s shellfish, y soy, m sesame, u mustard,
// k pork, b beef, c chicken or turkey, l beans and lentils
const ING = {
  oats:['Rolled oats','Grains','w'], bread:['Whole-grain bread','Grains','w'], pita:['Whole-wheat pita','Grains','w'],
  wrap:['Whole-wheat tortillas','Grains','w'], corn_t:['Corn tortillas','Grains',''], brice:['Brown rice','Grains',''],
  quinoa:['Quinoa','Grains',''], pasta:['Whole-wheat pasta','Grains','w'], popcorn:['Plain popcorn kernels','Grains',''],
  crackers:['Whole-grain crackers','Grains','w'], cereal:['High-fibre, low-sugar cereal','Grains','w'],
  yogurt:['Plain Greek yogurt','Dairy and eggs','d'], milk:['Milk','Dairy and eggs','d'], cheddar:['Cheddar cheese','Dairy and eggs','d'],
  cstring:['Cheese string','Dairy and eggs','d'], feta:['Feta cheese','Dairy and eggs','d'], cottage:['Cottage cheese','Dairy and eggs','d'],
  mozz:['Mozzarella cheese','Dairy and eggs','d'], egg:['Eggs','Dairy and eggs','e'],
  chicken:['Chicken breast or thighs','Meat and fish','c'], turkey:['Ground turkey','Meat and fish','c'], beef:['Lean ground beef','Meat and fish','b'],
  porkt:['Pork tenderloin','Meat and fish','k'], salmon:['Salmon fillets','Meat and fish','f'], tilapia:['White fish fillets','Meat and fish','f'],
  shrimp:['Shrimp, peeled','Meat and fish','s'], tofu:['Firm tofu','Produce','y'], tuna:['Canned tuna','Pantry','f'],
  blackb:['Canned black beans','Pantry','l'], chickp:['Canned chickpeas','Pantry','l'], kidney:['Canned kidney beans','Pantry','l'], lentil:['Dried red lentils','Pantry','l'],
  tomcan:['Canned diced tomatoes','Pantry',''], marin:['Tomato pasta sauce, no added sugar','Pantry',''], salsa:['Salsa','Pantry',''], coco:['Light coconut milk','Pantry','t'],
  pb:['Natural peanut butter','Pantry','p'], almond:['Almonds','Pantry','t'], walnut:['Walnuts','Pantry','t'], chia:['Chia seeds','Pantry',''], pumpk:['Pumpkin seeds','Pantry',''],
  sunb:['Sunflower seed butter','Pantry',''], hummus:['Hummus','Produce','ml'], olive:['Olive oil','Pantry',''], soy:['Reduced-sodium soy sauce','Pantry','yw'],
  mayo:['Mayonnaise','Pantry','eu'], mustard:['Dijon mustard','Pantry','u'], chili:['Chili powder','Pantry',''], curry:['Curry powder','Pantry','u'], cinn:['Cinnamon','Pantry',''], italian:['Italian herbs','Pantry',''],
  broth:['Low-sodium vegetable broth','Pantry',''], choc:['Dark chocolate','Pantry','dy'],
  berries:['Berries, fresh or frozen','Produce',''], banana:['Bananas','Produce',''], apple:['Apples','Produce',''], orange:['Oranges','Produce',''], lemon:['Lemon','Produce',''], lime:['Lime','Produce',''],
  avo:['Avocado','Produce',''], spin:['Baby spinach','Produce',''], lett:['Romaine lettuce','Produce',''], tom:['Tomatoes','Produce',''], cuke:['Cucumber','Produce',''],
  pepper:['Bell peppers','Produce',''], carrot:['Carrots','Produce',''], broc:['Broccoli','Produce',''], gbean:['Green beans','Produce',''], caul:['Cauliflower','Produce',''], zuc:['Zucchini','Produce',''],
  mush:['Mushrooms','Produce',''], onion:['Onions','Produce',''], garlic:['Garlic','Produce',''], ginger:['Fresh ginger','Produce',''], sweetp:['Sweet potatoes','Produce',''], potato:['Small potatoes','Produce',''],
  flour:['Whole-wheat flour','Baking','w'],
  strawb:['Frozen strawberries','Frozen',''], nutb:['Mixed nut butter with seeds','Pantry','tpm'], barley:['Pot barley','Grains','w'], squash:['Butternut squash','Produce',''], dill:['Fresh dill','Produce',''], celery:['Celery','Produce',''], haddock:['Frozen haddock fillets','Meat and fish','f'], trout:['Rainbow trout fillets','Meat and fish','f'], whiteb:['Canned white kidney beans','Pantry','l'], glentil:['Dried green or brown lentils','Pantry','l'], rotis:['Plain rotisserie chicken','Meat and fish','c'], noodles:['Whole-wheat noodles','Grains','we'], crisp:['Rye crispbreads','Grains','w'], cbroth:['Low-sodium chicken broth','Pantry','c'], steamv:['Microwave-steam vegetables','Frozen',''], herbs:['Dried thyme, oregano or rosemary','Pantry',''], jerk:['Allspice, cinnamon and nutmeg','Pantry',''], peas:['Frozen peas','Frozen',''], turm:['Turmeric','Pantry',''],
  almondf:['Almond flour','Baking','t'], bpow:['Baking powder','Baking',''], bsoda:['Baking soda','Baking',''], cocoa:['Unsweetened cocoa powder','Baking',''], maple:['Maple syrup','Baking',''],
  cabb:['Shredded cabbage','Produce',''], stirv:['Frozen stir-fry vegetables','Frozen',''], edam:['Frozen edamame','Frozen','y'], ccorn:['Frozen corn','Frozen','']
};
// Meals: [id, name, minutes, "ingredient:amount; ...", "step | step", how much it makes].
// Breakfast, lunch and snacks serve 1 and dinners serve 4. x is for baking.
const MEALS = {
b:[
['b1','Berry yogurt bowl',5,'yogurt:175 g; berries:1/2 cup; oats:2 tbsp; pumpk:1 tbsp; cinn:pinch','Spoon the yogurt into a bowl.|Top with berries, oats, seeds and cinnamon.'],
['b2','Peanut butter banana toast',5,'bread:2 slices; pb:2 tbsp; banana:1/2; cinn:pinch','Toast the bread.|Spread with peanut butter, then add banana slices and cinnamon.'],
['b3','Veggie egg wrap',10,'egg:2; spin:1 handful; pepper:1/4; wrap:1; salsa:2 tbsp; olive:1 tsp','Soften the pepper in the oil for 2 minutes, then add the spinach.|Scramble in the eggs until set.|Roll up in the tortilla with salsa.'],
['b4','Overnight oats',5,'oats:1/2 cup; milk:1/2 cup; yogurt:1/4 cup; chia:1 tbsp; berries:1/2 cup','Stir everything but the berries together in a jar the night before.|Chill overnight.|Top with berries in the morning.'],
['b5','Avocado egg toast',10,'bread:2 slices; avo:1/2; egg:1; tom:1/2','Boil or fry the egg.|Mash the avocado on toast.|Top with tomato and egg.'],
['b6','Apple cinnamon oatmeal',8,'oats:1/2 cup; milk:1 cup; apple:1/2; walnut:2 tbsp; cinn:1/2 tsp','Simmer the oats, milk and chopped apple for 5 minutes.|Stir in cinnamon and top with walnuts.'],
['b7','Cottage cheese and fruit',3,'cottage:3/4 cup; orange:1; pumpk:1 tbsp; crackers:5','Top the cottage cheese with orange pieces and seeds.|Eat with the crackers.'],
['b8','Breakfast beans and sweet potato',12,'sweetp:1 small; blackb:1/2 cup; salsa:3 tbsp; avo:1/4','Prick the sweet potato and microwave for 5 to 6 minutes, until soft.|Warm the beans.|Split the potato and fill with beans, salsa and avocado.'],
['b9','Cereal upgrade',3,'cereal:3/4 cup; milk:1 cup; berries:1/2 cup; almond:10','Pour the cereal and milk.|Add the berries and almonds.'],
['b10','Warm quinoa berry bowl',5,'quinoa:3/4 cup cooked; berries:1/2 cup; sunb:1 tbsp; pumpk:1 tbsp; cinn:pinch','Warm the cooked quinoa with a splash of water.|Stir in the seed butter and cinnamon.|Top with berries and pumpkin seeds.']],
l:[
['l1','Chicken hummus wrap',8,'wrap:1; chicken:100 g cooked; hummus:3 tbsp; cuke:1/4; spin:1 handful; carrot:1','Spread the hummus on the tortilla.|Add chicken, cucumber and spinach, then roll.|Have the carrot on the side.'],
['l2','Burrito bowl',10,'brice:3/4 cup cooked; blackb:1/2 cup; lett:1 cup; salsa:1/4 cup; cheddar:2 tbsp grated; avo:1/4','Layer warm rice and beans over lettuce.|Top with salsa, cheese and avocado.'],
['l3','Tuna and crunchy veg sandwich',8,'bread:2 slices; tuna:1 small can; mayo:1 tbsp; cuke:1/4; lett:2 leaves; apple:1','Mix the tuna with mayo and chopped cucumber.|Fill the sandwich with the tuna and lettuce.|Have the apple after.'],
['l4','Greek pita pocket',8,'pita:1; chickp:1/2 cup; feta:2 tbsp; tom:1/2; cuke:1/4; olive:1 tsp; lemon:squeeze','Toss everything but the pita together.|Spoon into the pita. Pack them apart for school.'],
['l5','Turkey taco lettuce bowl',15,'turkey:120 g; chili:1 tsp; lett:2 cups; ccorn:1/4 cup; salsa:1/4 cup; avo:1/4; corn_t:1','Brown the turkey with chili powder until no pink is left.|Pile on lettuce with corn, salsa and avocado.|Crisp the tortilla in a dry pan and crumble it on top.'],
['l6','Lentil soup and toast',10,'lentil:1/4 cup; broth:1 1/2 cups; carrot:1; tomcan:1/2 cup; bread:1 slice','Simmer everything but the bread for 20 minutes. Make a big pot and freeze portions.|Serve with toast.'],
['l7','Egg and avocado snack box',10,'egg:2; crackers:8; avo:1/2; pepper:1/2; orange:1','Hard-boil the eggs for 10 minutes, or do it the night before.|Pack with the crackers, avocado, pepper strips and orange.'],
['l8','Leftover pasta salad',8,'pasta:1 cup cooked; chicken:100 g cooked; broc:1 cup; tom:1/2; olive:2 tsp; lemon:squeeze','Toss cold pasta with the chicken and chopped vegetables.|Dress with oil and lemon.'],
['l9','Quinoa chicken salad',10,'quinoa:3/4 cup cooked; chicken:100 g cooked; cuke:1/2; tom:1; spin:1 handful; olive:2 tsp; lemon:squeeze','Chop the vegetables.|Toss everything together with oil and lemon.'],
['l10','Chickpea quinoa bowl',10,'quinoa:3/4 cup cooked; chickp:1/2 cup; pepper:1/2; cuke:1/2; pumpk:1 tbsp; olive:2 tsp; lime:squeeze','Chop the vegetables.|Toss everything together and finish with lime.']],
d:[
['d1','Sheet-pan chicken and veg',40,'chicken:600 g; broc:1 head; pepper:2; potato:500 g; olive:2 tbsp; italian:1 tbsp','Heat the oven to 425 F (220 C).|Toss the halved potatoes in half the oil and roast for 15 minutes.|Add chicken, vegetables, herbs and the rest of the oil. Roast for 20 more minutes, until the chicken reaches 165 F (74 C).'],
['d2','Turkey and bean chili',35,'turkey:450 g; kidney:1 can; blackb:1 can; tomcan:1 large can; onion:1; pepper:1; chili:2 tbsp','Brown the turkey with the onion and pepper.|Add the rinsed beans, tomatoes and chili powder.|Simmer for 20 minutes.'],
['d3','Salmon, green beans and rice',30,'salmon:4 fillets; gbean:400 g; brice:1 cup dry; lemon:1; olive:1 tbsp','Start the rice.|Roast the salmon and green beans with oil and lemon at 400 F (200 C) for 12 to 15 minutes, until the fish flakes.'],
['d4','Chicken stir-fry',25,'chicken:500 g; stirv:1 large bag; soy:3 tbsp; ginger:1 tbsp; garlic:2 cloves; brice:1 cup dry; olive:1 tbsp','Start the rice.|Cook sliced chicken in hot oil for 6 minutes, until no pink is left.|Add garlic, ginger and vegetables for 5 minutes, then the soy sauce.'],
['d5','Pasta night with hidden veg',30,'pasta:300 g; beef:400 g; marin:1 jar; zuc:1; mush:1 cup; spin:2 handfuls','Boil the pasta.|Brown the beef until no pink is left, then add grated zucchini and mushrooms.|Stir in the sauce and spinach. Serve with more sauce than pasta.'],
['d6','Fish tacos with slaw',25,'tilapia:500 g; corn_t:12; cabb:3 cups; lime:2; avo:1; salsa:1/2 cup; chili:1 tbsp; olive:1 tbsp','Rub the fish with chili powder and oil. Pan-cook for 3 to 4 minutes a side.|Toss the cabbage with lime.|Fill warm tortillas with fish, slaw, avocado and salsa.'],
['d7','Homemade pita pizzas',20,'pita:4; marin:1 cup; mozz:1 1/2 cups grated; pepper:1; mush:1 cup; lett:1 head; olive:1 tbsp','Heat the oven to 425 F (220 C).|Top the pitas with sauce, cheese and vegetables.|Bake for 10 minutes. Serve with a big salad.'],
['d8','Chickpea coconut curry',30,'chickp:2 cans; coco:1 can; tomcan:1 can; caul:1/2 head; spin:3 handfuls; curry:2 tbsp; onion:1; brice:1 cup dry','Start the rice.|Soften the onion, then stir in the curry powder.|Add everything but the spinach and simmer for 15 minutes. Stir in the spinach at the end.'],
['d9','Better burger night',30,'beef:500 g; bread:8 slices; lett:1 head; tom:2; sweetp:3; olive:2 tbsp','Cut the sweet potatoes into wedges, toss in oil and roast at 425 F (220 C) for 25 minutes.|Shape and cook 4 patties to 160 F (71 C).|Serve on toast with lettuce, tomato and wedges.'],
['d10','Chicken fajita bowls',25,'chicken:500 g; pepper:3; onion:1; blackb:1 can; brice:1 cup dry; chili:1 tbsp; lime:1; olive:1 tbsp','Start the rice.|Cook sliced chicken, peppers and onion with chili powder until the chicken has no pink left.|Serve over rice and beans with lime.'],
['d11','Shrimp and broccoli noodles',20,'shrimp:450 g; pasta:250 g; broc:1 head; soy:3 tbsp; garlic:3 cloves; olive:1 tbsp','Boil the pasta, adding the broccoli for the last 3 minutes.|Cook the shrimp and garlic in oil for 3 to 4 minutes, until pink.|Toss everything with soy sauce.'],
['d12','Roast pork, carrots and potatoes',40,'porkt:600 g; carrot:6; potato:500 g; mustard:1 tbsp; olive:2 tbsp; gbean:300 g','Roast the carrots and potatoes in oil at 425 F (220 C) for 15 minutes.|Add the mustard-rubbed pork for 20 to 25 minutes, until it reaches 145 F (63 C). Rest it for 3 minutes.|Steam the green beans.'],
['d13','Crispy tofu rice bowls',30,'tofu:2 blocks; edam:1 cup; carrot:3; cuke:1; brice:1 cup dry; soy:3 tbsp; olive:2 tbsp','Start the rice.|Fry cubed tofu in oil until golden, about 10 minutes.|Cook the edamame. Serve everything over rice with soy sauce.'],
['d14','Black bean and sweet potato tacos',30,'sweetp:2; blackb:2 cans; corn_t:12; cabb:2 cups; lime:1; salsa:1/2 cup; chili:1 tbsp; olive:1 tbsp','Roast cubed sweet potato with oil and chili powder at 425 F (220 C) for 20 minutes.|Warm the beans and tortillas.|Fill and top with cabbage, lime and salsa.'],
['d15','Veggie quinoa stuffed peppers',45,'pepper:4; quinoa:1 cup dry; tomcan:1 can; zuc:1; mush:1 cup; pumpk:1/4 cup; italian:1 tbsp; olive:1 tbsp','Cook the quinoa.|Fry the zucchini and mushrooms in oil, then mix in the quinoa, tomatoes, herbs and seeds.|Fill the halved peppers and bake at 400 F (200 C) for 25 minutes.']],
s:[
['s1','Apple and peanut butter',2,'apple:1; pb:1 tbsp','Slice the apple and dip.'],
['s2','Carrots and hummus',2,'carrot:2; hummus:1/4 cup','Cut the carrots into sticks and dip.'],
['s3','Cheese string and orange',1,'cstring:1; orange:1','Grab both and go.'],
['s4','Popcorn and almonds',5,'popcorn:2 tbsp; almond:10','Pop the corn in a lidded pot with a little oil.|Add the almonds.'],
['s5','Yogurt and berries',2,'yogurt:1/2 cup; berries:1/2 cup','Stir together.'],
['s6','Salted edamame',5,'edam:1 cup','Microwave with a splash of water for 3 minutes. Add a pinch of salt.'],
['s7','Boiled egg and cucumber',10,'egg:1; cuke:1/2','Boil the egg for 10 minutes. Slice the cucumber.'],
['s8','Dark chocolate and walnuts',1,'choc:2 squares; walnut:small handful','Have them together. Enjoy it, no guilt.'],
['s9','Banana and seed butter',2,'banana:1; sunb:1 tbsp','Slice the banana and top with seed butter.'],
['s10','Peppers and guacamole',4,'pepper:1; avo:1/2; lime:squeeze','Mash the avocado with lime.|Dip the pepper strips.']],
x:[
['x1','Banana oat blender muffins',35,'banana:3 ripe; oats:2 cups; egg:2; yogurt:1/2 cup; bpow:2 tsp; cinn:1 tsp; walnut:1/2 cup','Heat the oven to 350 F (175 C) and line a 12-cup muffin tin.|Blend everything but the walnuts until smooth.|Stir in the walnuts and fill the cups.|Bake for 18 to 20 minutes, until a toothpick comes out clean.','Makes 12'],
['x2','Fudgy black bean brownies',40,'blackb:1 can, rinsed; egg:2; cocoa:1/3 cup; olive:3 tbsp; maple:1/3 cup; bpow:1/2 tsp; choc:1/4 cup chopped','Heat the oven to 350 F (175 C) and line an 8-inch pan.|Blend everything but the chocolate until very smooth.|Pour in and scatter the chocolate on top.|Bake for 20 to 25 minutes. Cool fully before cutting.','Makes 12'],
['x3','Peanut butter oat cookies',25,'pb:1 cup; oats:1 cup; egg:1; maple:1/4 cup; bsoda:1/2 tsp; choc:1/4 cup chopped','Heat the oven to 350 F (175 C).|Mix everything in one bowl.|Scoop 14 balls onto a lined tray and flatten them.|Bake for 9 to 11 minutes. They firm up as they cool.','Makes 14'],
['x4','Cinnamon apple crisp',55,'apple:6; oats:1 cup; almondf:1/2 cup; walnut:1/2 cup; olive:1/4 cup; maple:2 tbsp; cinn:2 tsp','Heat the oven to 350 F (175 C).|Slice the apples into a baking dish and toss with half the cinnamon.|Mix the rest and crumble it over the top.|Bake for 40 minutes, until bubbling.','Serves 8'],
['x5','Cheddar zucchini muffins',40,'flour:2 cups; bpow:1 tbsp; zuc:1 1/2 cups grated; cheddar:1 cup grated; egg:2; milk:3/4 cup; olive:1/4 cup','Heat the oven to 375 F (190 C) and line a 12-cup muffin tin.|Squeeze the zucchini dry.|Mix the wet and dry ingredients separately, then fold together with the zucchini and cheese.|Bake for 20 to 24 minutes.','Makes 12'],
['x6','Three-ingredient flatbread',20,'flour:1 1/2 cups; yogurt:1 cup; bpow:2 tsp','Mix into a dough, adding a little flour if it is sticky.|Knead for 2 minutes and divide into 4.|Roll thin and cook in a hot dry pan for 2 to 3 minutes a side.','Makes 4'],
['x7','Crunchy seed crackers',65,'pumpk:1 cup; chia:1/3 cup; italian:1 tsp','Heat the oven to 325 F (165 C).|Stir everything with 3/4 cup water and a pinch of salt. Rest for 15 minutes, until thick.|Spread very thin on baking paper.|Bake for 45 to 50 minutes, until crisp, then snap into pieces.','Serves 6'],
['x8','Berry baked oatmeal',45,'oats:2 cups; milk:1 3/4 cups; egg:1; berries:2 cups; walnut:1/2 cup; bpow:1 tsp; cinn:2 tsp','Heat the oven to 375 F (190 C) and grease an 8-inch dish.|Mix everything together and pour it in.|Bake for 35 minutes. Cut into squares for quick breakfasts.','Serves 6']]
};
const AVOID=[['d','Dairy'],['e','Eggs'],['w','Wheat or gluten'],['p','Peanuts'],['t','Tree nuts'],['f','Fish'],['s','Shellfish'],['y','Soy'],['m','Sesame'],['u','Mustard'],['k','Pork'],['b','Beef'],['c','Chicken and turkey'],['l','Beans and lentils']];

// Walking plan. Each list has six steps; the plan moves up a step every 2 weeks, for 12 weeks.
// Speeds are km/h for the "Middle" pace. They are starting points; the talk test decides.
const STEPS={
  steady:[12,16,20,25,30,35],                              // minutes at a comfortable pace
  mix:[[5,1,2],[6,1,2],[6,2,2],[7,2,2],[6,3,2],[7,3,2]],   // rounds, brisk minutes, easy minutes
  hill:[[3,2],[3,3],[4,3],[5,4],[5,5],[6,5]],              // rounds of 3 min up / 2 min flat, incline %
  row:[[4,1,1.5],[5,1,1],[5,2,1],[5,3,1],[5,4,1],[6,4,1]], // rounds, rowing minutes, easy minutes
  ball:[2,2,3,3,4,4],                                      // minutes per volleyball drill (there are six)
  walk:[15,20,25,30,35,40],
  long:[25,30,35,40,50,60]
};
// Four workouts a week: three active days and one yoga day. The days are chosen in the app (0 is Monday).
const PLAN0='2027-01-03'; // week 1 starts on this Sunday; weeks run Sunday to Saturday
const DAYS0={cardio:[0,2,5],yoga:6};
// What the first, second and third active day of the week are. Lists take turns, one per week.
const CARDIO=[['steady','hill','mix'],['row'],['ball','long']];
const KIND={
  rest:['Rest day','No workout today. Short walks after meals are plenty.'],
  steady:['Steady treadmill walk','One comfortable pace. Good for a show or a podcast.'],
  mix:['Brisk and easy mix','Short brisk bits with easy walking between. Time flies.'],
  hill:['Hill walk','The treadmill does the hills. Your legs get stronger, no weights.'],
  row:['Rowing machine','Short rows with easy breaks. Works your whole body, no weights.'],
  ball:['Volleyball practice','Skills you can do alone with a ball and a wall. A real game or team practice counts too.'],
  after:['After-meal walk','Ten easy minutes. Around the block, or on the treadmill.'],
  walk:['Outdoor walk','Any route you like. Music, a friend or a dog all welcome.'],
  long:['Long weekend walk','Pick somewhere nice and bring someone along.'],
  yoga:['Easy yoga','Slow and beginner friendly. Your calm workout of the week.'],
  yoga2:['Standing yoga','A bit more balance and leg work, still no equipment.'],
  sleep:['Bedtime yoga','Quiet poses on the floor or the bed. Put the phone away after.'],
  flex:['Full-body stretch','Every big muscle, one at a time. Best after a walk, a row or volleyball.'],
  stretch:['Quick stretch','The short version for after a workout.'],
  extra:['Five easy moves','Optional. No equipment, just you and a chair.']
};
// Pose pictures: [head x, head y, lines]. Drawn on a 120 by 92 box with the floor at 87.
const POSE={
  stand:[60,16,'M52 87L60 52L68 87M60 52V26M50 52L60 30L70 52'], reach:[60,20,'M54 87L60 52L66 87M60 52V30M48 6L60 32L72 6'],
  cat:[28,68,'M40 87V60Q60 36 80 60V86H100'], cow:[27,50,'M40 87V59Q60 76 80 58V86H100'],
  child:[43,78,'M72 86H98L92 72Q70 58 50 76L20 86'], dog:[46,74,'M94 87L64 36L24 87'],
  lunge:[61,24,'M106 86H86L64 64L40 60V87M64 64L61 34M54 10L61 36L66 10'], warrior:[60,20,'M28 87L32 58L62 58L100 87M60 58V30M22 36H98'],
  tree:[60,20,'M60 87V54L80 64L62 72M60 54V30M60 34L46 20L60 4L74 20L60 34'], cobra:[35,46,'M108 86L62 84Q44 82 39 58M40 62L32 87'],
  bridge:[18,80,'M28 82L60 62L84 60V87M30 85H58'], fold:[83,58,'M44 82H108V70M44 82Q48 56 74 62L102 76'],
  butter:[60,34,'M60 78V46M60 78L32 72L58 86M60 78L88 72L62 86M58 84L46 64L60 50L74 64L62 84'], twist:[60,34,'M60 78V46M60 78L36 84H74M60 78L84 84H48M60 50L34 72M60 50L86 82'],
  sit:[60,34,'M60 78V46M60 78L36 84H74M60 78L84 84H48M36 76L46 62L60 50L74 62L84 76'], neck:[67,36,'M60 78V46M60 78L36 84H74M60 78L84 84H48M36 76L46 62L60 50L74 62L84 76'],
  knees:[18,79,'M28 82H62L58 58L80 60M34 80L60 62'], wall:[28,80,'M92 8V87M38 83H86L88 24M42 86H60'], rest:[16,80,'M26 83H108M32 86H58'],
  lietwist:[18,78,'M28 82H62L76 66L94 84M36 82L34 62'],
  calf:[41,27,'M22 8V87M24 42L45 38L60 58L46 68L48 87M60 58L92 87'], quad:[60,16,'M60 87V52L62 70L82 62M60 52V26M60 30L82 60M60 30L36 42'],
  side:[75,22,'M52 87L60 54L68 87M60 54Q62 40 68 32M67 34L92 12M67 34L58 52'], cross:[60,16,'M52 87L60 52L68 87M60 52V26M60 30L36 32M60 30L48 42L46 28'], chest:[58,16,'M54 87L60 52L66 87M60 52L58 26M58 30L74 44L84 52']
};
// Yoga and stretch sessions: [picture, name, seconds, how to]. The seconds include getting into the pose.
const CALM={
  yoga:[['sit','Sit and breathe',60,'Sit cross-legged, on a cushion if you like. Breathe in through your nose and out slowly.'],['neck','Neck stretch',40,'Let one ear drop toward your shoulder. Switch sides halfway.'],['cat','Cat',40,'On hands and knees, breathe out and round your back up.'],['cow','Cow',40,'Breathe in, let your belly drop and look forward. Go back and forth.'],['child','Child\'s pose',60,'Sit back on your heels and reach forward. Rest your forehead down.'],['dog','Downward dog',45,'Lift your hips high. Bent knees are fine.'],['lunge','Low lunge, left',45,'Left foot forward, right knee down. Reach up, or keep your hands on your thigh.'],['lunge','Low lunge, right',45,'Switch legs. Put a folded towel under your knee if it is sore.'],['cobra','Baby cobra',40,'Lie on your front. Lift your chest a little, elbows close.'],['bridge','Bridge',45,'On your back with knees bent. Press your feet down and lift your hips.'],['butter','Butterfly',50,'Sit with the soles of your feet together. Let your knees relax.'],['rest','Rest',90,'Lie on your back, arms loose. Nothing to do but breathe.']],
  yoga2:[['stand','Stand tall',40,'Feet under your hips, arms loose. Take slow breaths.'],['reach','Reach up',40,'Breathe in and reach up. Breathe out and lower. Repeat.'],['side','Side bend',50,'One arm overhead, lean gently. Switch sides halfway.'],['dog','Downward dog',50,'Hips high. Pedal your feet, one heel at a time.'],['lunge','Low lunge, left',45,'Left foot forward, right knee down. Reach up.'],['lunge','Low lunge, right',45,'Switch legs.'],['warrior','Warrior, left',50,'Wide step. Bend your left knee over your ankle and stretch your arms out.'],['warrior','Warrior, right',50,'Turn and bend your right knee.'],['tree','Tree, left',45,'Stand on your left leg. Rest the other foot on your calf, never on your knee. Hold a wall if you wobble.'],['tree','Tree, right',45,'Switch legs. Wobbling is normal.'],['child','Child\'s pose',60,'Sit back, reach forward and rest.'],['fold','Seated forward fold',50,'Legs out, knees soft. Reach toward your shins.'],['twist','Seated twist',60,'Sit tall and turn gently. Switch sides halfway.'],['rest','Rest',90,'Lie down and let everything go loose.']],
  sleep:[['sit','Slow breathing',60,'Breathe in for 4 counts and out for 6. Keep it comfortable.'],['neck','Neck stretch',40,'Ear toward shoulder. Switch sides halfway.'],['child','Child\'s pose',70,'Rest your forehead on the bed or a pillow.'],['knees','Knees to chest',50,'On your back, hug your knees and rock a little.'],['lietwist','Lying twist',80,'Let both knees fall to one side. Switch sides halfway.'],['wall','Legs up the wall',100,'Scoot close to a wall and rest your legs on it.'],['rest','Rest',80,'Lie still and let your breathing slow down.']],
  flex:[['calf','Calf, left',40,'Hands on a wall, left leg back, heel down.'],['calf','Calf, right',40,'Switch legs. Keep the back heel down.'],['quad','Front of thigh, left',40,'Hold a wall. Bring your left heel toward your bottom.'],['quad','Front of thigh, right',40,'Switch legs. Knees close together.'],['lunge','Front of hip, left',40,'Kneel on your left knee, right foot forward. Ease your hips forward.'],['lunge','Front of hip, right',40,'Switch legs.'],['side','Side stretch',50,'One arm overhead, lean gently. Switch sides halfway.'],['cross','Shoulders',50,'Pull one arm across your chest. Switch halfway. Great after volleyball.'],['chest','Chest',40,'Clasp your hands behind you and lift your chest.'],['fold','Back of legs',50,'Sit with your legs out and reach forward. Soft knees.'],['butter','Inner thighs',45,'Soles of your feet together. Let your knees relax.'],['twist','Back',60,'Sit tall and turn gently. Switch sides halfway.'],['child','Child\'s pose',45,'Sit back, reach forward and breathe.']],
  stretch:[['calf','Calf stretch, left',40,'Hands on a wall, left leg back, heel down.'],['calf','Calf stretch, right',40,'Switch legs. Keep the back heel down.'],['quad','Front of thigh, left',40,'Hold a chair. Bring your left heel toward your bottom.'],['quad','Front of thigh, right',40,'Switch legs. Stand tall.'],['fold','Back of legs',40,'Sit with your legs out. Reach forward until you feel a mild stretch.'],['cross','Shoulders',40,'Pull one arm across your chest. Switch halfway.']]
};
const EXTRA=[['Sit to stand','Stand up from a chair, then sit back down slowly.'],['Wall push-ups','Hands on a wall, bend and straighten your arms.'],['Calf raises','Hold a chair. Up on your toes, slowly down.'],['Glute bridges','Lie down with knees bent. Lift your hips, then lower.'],['March on the spot','Lift your knees and swing your arms.']];
const HABITS=[['walk','10-minute walk after a meal','Moving after eating helps your body use the sugar.'],['water','Water as my main drink','Plain or sparkling both count.'],['veg','Veggies at two meals','Raw, frozen or cooked.'],['bfast','Ate breakfast','Even a quick one.'],['sleep','Screens off an hour before bed','Teens need 8 to 10 hours of sleep.']];
const BALL=[['Warm up','Jog on the spot, swing your arms, and side-shuffle across the room.'],['Passing','Forearms together, bend your knees. Bump the ball to yourself or off the wall.'],['Setting','Hands above your forehead in a triangle. Set to yourself or the wall.'],['Footwork','Shuffle left and right, then sprint to an imaginary net.'],['Serving arm','Toss and hit with an open hand at a spot on the wall. No wall? Practise just the toss.'],['Cool down','Walk around, then roll your shoulders and wrists.']];
// Reminders: [key, calendar title, default time, minutes, days, on at first]. Workout days come from the days chosen in the app.
const REMIND=[['work','Workout time','17:00',30,'',true],['b','Walk after breakfast','08:00',10,'SA,SU',false],['l','Walk after lunch','12:45',10,'MO,TU,WE,TH,FR,SA,SU',true],['d','Walk after dinner','18:45',10,'MO,TU,WE,TH,FR,SA,SU',true]];
// The family menu: the same four-week rotation as the Garage Gym page (../for-two/). If that page's menu changes, change it here too.
// Amounts are one teen portion. Grains are larger than on the Garage Gym page because teens are still growing.
const FAM0='2026-12-28', FAMKIND=['batch','fish','batch','fish','batch','easy','batch'];
const BATCH='Warm up a portion from the family batch until it is steaming.';
const FAM={
b:[['fb1','Egg muffins, yogurt and toast',5,'egg:2 (for 2 muffins); spin:1 handful; zuc:1/8; cheddar:1 tbsp grated; yogurt:1/2 cup; strawb:1/2 cup; bread:1 or 2 slices','Warm 2 or 3 egg muffins from the family batch for 45 seconds.|Serve with the yogurt, strawberries and toast.'],
['fb2','Strawberry oatmeal bowl',8,'oats:1/2 cup; yogurt:1/2 cup; cottage:1/4 cup; strawb:1/2 cup; almond:2 tbsp chopped','Simmer the oats in 1 cup of water for 5 minutes.|Top with the yogurt, cottage cheese, strawberries and almonds.']],
l:[['fl1','Herb chicken bowl',5,'chicken:120 g cooked; brice:1 cup cooked; broc:3/4 cup; carrot:1; zuc:1/4; yogurt:2 tbsp; dill:1 tsp; herbs:pinch; olive:1 tsp','Take a lunch bowl from the family batch: chicken, rice and roasted vegetables.|Top with the yogurt-dill sauce.'],
['fl2','Turkey meatball bowl',5,'turkey:150 g (4 or 5 meatballs); barley:1 cup cooked; caul:3/4 cup; carrot:1; gbean:1/2 cup; oats:1 tbsp; egg:a little; spin:a little; yogurt:2 tbsp; dill:1 tsp; olive:1 tsp','Take a lunch bowl from the family batch: meatballs, barley and roasted vegetables.|Warm until steaming, then add the yogurt-dill sauce.'],
['fl3','Ginger-turmeric chicken bowl',5,'chicken:120 g cooked; quinoa:1 cup cooked; squash:1/2 cup; carrot:1; gbean:1/2 cup; ginger:1 tsp; turm:pinch; yogurt:2 tbsp; dill:1 tsp; olive:1 tsp','Take a lunch bowl from the family batch: chicken, quinoa and roasted vegetables.|Top with the yogurt-dill sauce.'],
['fl4','Rosemary chicken and chickpea bowl',5,'chicken:120 g cooked; chickp:1 cup; caul:3/4 cup; carrot:1; cuke:1/4; herbs:pinch; yogurt:2 tbsp; dill:1 tsp; olive:1 tsp','Take a lunch bowl from the family batch: chicken, chickpeas and roasted vegetables.|Add the cucumber and the yogurt-dill sauce.']],
batch:[['fd1','Turkey and white bean stew',10,'turkey:150 g; whiteb:1/4 can; carrot:1/2; zuc:1/4; gbean:1/4 cup; potato:1/4; cbroth:1 cup; herbs:pinch; ginger:pinch; barley:1 cup cooked',BATCH+'|Serve over the barley.'],
['fd2','Chicken and lentil stew',10,'chicken:150 g; glentil:3 tbsp dry; carrot:1/2; zuc:1/4; potato:1/4; cbroth:1 cup; herbs:pinch; ginger:pinch; gbean:1 cup; olive:2 tsp',BATCH+'|Steam the green beans and toss them in the oil.'],
['fd3','Turkey, mushroom and barley soup',10,'turkey:150 g; mush:60 g; carrot:1/2; celery:1/2 stalk; barley:2 tbsp dry; cbroth:1 cup; gbean:1/4 cup; whiteb:1/8 can; herbs:pinch; broc:1 1/2 cups; olive:2 tsp',BATCH+'|Steam the broccoli and toss it in the oil.'],
['fd4',"Turkey shepherd's pie",10,'turkey:150 g; potato:120 g; caul:1/8 head; carrot:1/2; mush:30 g; peas:1/4 cup; flour:1 tsp; cbroth:1/4 cup; herbs:pinch; gbean:1 cup; olive:2 tsp',BATCH+'|Steam the green beans and toss them in the oil.']],
fish:[['fd5','Baked salmon, rice and green beans',20,'salmon:1 fillet; brice:1 cup cooked; gbean:1 1/2 cups; dill:1 tsp; olive:2 tsp','Rub the salmon with oil and dill. Bake at 400 F (200 C) for 12 to 15 minutes, until it flakes.|Steam the green beans for 5 minutes.|Serve with the rice.'],
['fd6','Baked haddock and potatoes',35,'haddock:1 fillet; potato:200 g; broc:1 1/2 cups; yogurt:2 tbsp; dill:1 tsp; olive:1 tbsp','Roast the potato chunks in oil at 425 F (220 C) for 15 minutes.|Add the fish and broccoli for 12 to 15 minutes, until the fish flakes.|Top with the yogurt-dill sauce.'],
['fd7','Salmon and sweet potato',45,'salmon:1 fillet; sweetp:1; broc:1 1/2 cups; yogurt:2 tbsp; dill:1 tsp; olive:2 tsp','Bake the sweet potato at 400 F (200 C) for 40 minutes, until soft.|Add the salmon for the last 12 to 15 minutes, until it flakes.|Steam the broccoli. Top with the yogurt-dill sauce.'],
['fd8','Baked trout and quinoa',25,'trout:1 fillet; quinoa:1 cup cooked; gbean:1 cup; carrot:1; yogurt:2 tbsp; dill:1 tsp; olive:1 tbsp','Bake the trout with a little oil at 400 F (200 C) for 10 to 12 minutes, until it flakes.|Steam the green beans and carrots.|Serve with the quinoa and the yogurt-dill sauce.']],
easy:[['fd9','Rotisserie chicken night',10,'rotis:120 g, skin off; steamv:1/2 bag; brice:1 cup cooked','Steam the vegetables as the bag says.|Warm the rice until steaming.|Serve with the chicken.'],
['fd10','Ginger shrimp and rice',20,'shrimp:150 g; stirv:2 cups; ginger:1 tsp; soy:2 tsp; almond:2 tbsp chopped; brice:1 cup cooked; olive:2 tsp','Fry the vegetables and ginger in oil for 5 minutes.|Add the shrimp for 3 to 4 minutes, until pink, then the soy sauce.|Serve over rice with the almonds.'],
['fd11','Mild jerk chicken',35,'chicken:150 g; jerk:pinch of each; herbs:pinch; brice:1 cup cooked; carrot:1; gbean:1 cup; olive:2 tsp','Rub the chicken with the spices and half the oil.|Roast with the vegetables at 425 F (220 C) for 20 to 25 minutes, until the chicken reaches 165 F (74 C).|Serve with rice.'],
['fd12','Chicken noodle soup',20,'rotis:120 g, skin off; noodles:1 1/2 cups cooked; carrot:1; celery:1 stalk; spin:1 handful; cbroth:2 cups; olive:2 tsp','Simmer the carrot and celery in the broth for 10 minutes.|Add the cooked noodles, chicken and spinach until steaming.']],
s:[['fs1','Boiled eggs and cucumber',2,'egg:2; cuke:1/4','Take the eggs from the family batch and slice the cucumber.'],['fs2','Apple and mixed nut butter',2,'apple:1; nutb:1 tbsp','Slice the apple and dip.'],['fs3','Cottage cheese and strawberries',2,'cottage:1/2 cup; strawb:1/2 cup','Stir together.'],['fs4','Cheese string and crispbreads',1,'cstring:1; crisp:2','Grab both and go.']]
};
for(const k in FAM)MEALS[{b:'b',l:'l',s:'s'}[k]||'d'].push(...FAM[k].map(m=>[...m,'One portion']));
