// Narration for the What is this flat worth? chain. Keys are the exact on-screen caption (or question) text.
Guide.narrate({
  'You want to sell a 70 m² flat. What is it worth?':
    'Imagine you\'re selling a flat of seventy square meters. How much might it sell for?',
  'Four similar flats nearby sold recently. For each, we know its size and the price it sold for.':
    'We\'ll work from four made-up sales of similar flats nearby, and for each one we know its size and how much it sold for.',
  'To keep the numbers small, we count size in tens of m² and price in €100k.':
    'Let\'s count size in tens of square meters and price in hundreds of thousands of euros, so twenty square meters becomes two and three hundred thousand euros becomes three.',
  'Now draw a chart: size along the bottom, price up the side.':
    'Next we put the sales on a chart, where further right means a bigger flat and higher up means a higher price.',
  'Each flat becomes a dot: across to its size, then up to its price.':
    'To turn a sold flat into a dot, go across to its size, then up to its price, and mark the spot.',
  'How closely do the four dots follow a straight line?':
    'Take a look at the four dots. How close would you say they come to lying on one straight line?',
  'Almost. Prices rise with size, but unevenly: the 50 m² and 60 m² flats sold for the same price.':
    'The dots almost line up. Prices generally rise with size, but the flats of fifty and sixty square meters sold for exactly the same price.',
  'Right. Almost. Prices rise with size, but unevenly: the 50 m² and 60 m² flats sold for the same price.':
    'That\'s right, the dots almost line up. Prices generally rise with size, but the flats of fifty and sixty square meters sold for exactly the same price.',
  'Not quite. Almost. Prices rise with size, but unevenly: the 50 m² and 60 m² flats sold for the same price.':
    'Not quite, the dots almost line up. Prices generally rise with size, but the flats of fifty and sixty square meters sold for exactly the same price.',
  'The 70 m² flat has a size but no price yet. Its dot must sit somewhere on this dashed line.':
    'Our own flat has a size, seventy square meters, but no price yet, so its dot belongs somewhere on this dashed line and we just don\'t know how high.',
  'We want a rule that turns a size into a price. The four sold flats are what it will learn from.':
    'What we want is a rule that takes a size and gives back a price. The four sold flats are the examples this rule will learn from.',
  'A simple rule where a bigger flat costs more: a straight line. Here is one we picked.':
    'The simplest rule where bigger means pricier is a straight line. We picked this one by hand as a first try, so it doesn\'t have to be good yet.',
  'A line like this is written price = w × size + b. Ours has w = 1 and b = 0.':
    'To predict a price, we multiply the size by a weight we\'ll call W and then add a bias we\'ll call B. Here W starts at one and B starts at zero.',
  'w sets the tilt: how much the price rises for each extra 10 m². Try w = 0.5.':
    'W sets the tilt. When we lower W to zero point five, each extra ten square meters adds half a price unit to the prediction, which is fifty thousand euros.',
  'b slides the whole line up or down: it’s where the line crosses size 0. Try b = 2.':
    'B moves the whole line up or down without tilting it, and it\'s the height where the line crosses size zero. Here we set B to two.',
  'Back to our start: w = 1 and b = 0. Like the knobs in the language model, training will tune them.':
    'Let\'s go back to W equals one and B equals zero. These two numbers are knobs, like the ones in the language model, and training will turn them for us.',
  'The line gives a guess for each flat. The 20 m² flat: 1 × 2 + 0 = 2.':
    'To get a guess from the line, multiply the size by W and add B. For the twenty square meter flat that\'s one times two, plus zero, which makes two, so two hundred thousand euros.',
  'What does this line guess for the 70 m² flat?':
    'Now it\'s your turn. Using the same rule, what does this line guess for the seventy square meter flat?',
  '1 × 7 + 0 = 7, so €700k: where the dashed line meets the line.':
    'One times seven, plus zero, is seven, so seven hundred thousand euros. You can also read it off the chart, right where the dashed line meets the line.',
  'Right. 1 × 7 + 0 = 7, so €700k: where the dashed line meets the line.':
    'That\'s right, it\'s seven hundred thousand euros, since one times seven, plus zero, is seven. You can also read it off the chart, right where the dashed line meets the line.',
  'Not quite. 1 × 7 + 0 = 7, so €700k: where the dashed line meets the line.':
    'Not quite, it\'s seven hundred thousand euros, since one times seven, plus zero, is seven. You can also read it off the chart, right where the dashed line meets the line.',
  'Some guesses land above the real price, some below. To improve the knobs, we first need to measure how wrong they are.':
    'Some of the line\'s guesses are too high, and some are too low. Before we can make the knobs better, we need a way to measure how wrong they are.',
  'Set the 70 m² flat aside for now. For the four sold flats, mark each miss: the gap from guess to real price.':
    'Put our own flat aside for now, since we don\'t know its price. For the four sold flats we do, so we can mark each miss, meaning the gap between the line\'s guess and the real price.',
  'Miss = real price − guess. It’s positive when a flat sold above the line, negative when below.':
    'We write a miss as the real price minus the guess. If a flat sold for more than the line guessed, its miss is positive, and if it sold for less, its miss is negative.',
  'For one score, add up the four misses. What do you get?':
    'One idea for a single score is to add the four misses together. What total do you get when you work it out?',
  '1 + 0.5 − 0.5 − 1 = 0. By this score the line is perfect, yet it misses every flat.':
    'One, plus zero point five, minus zero point five, minus one, equals zero. So by that score the line looks perfect, even though it misses every single flat.',
  'Right. 1 + 0.5 − 0.5 − 1 = 0. By this score the line is perfect, yet it misses every flat.':
    'That\'s right. One, plus zero point five, minus zero point five, minus one, equals zero. So by that score the line looks perfect, even though it misses every single flat.',
  'Not quite. 1 + 0.5 − 0.5 − 1 = 0. By this score the line is perfect, yet it misses every flat.':
    'Not quite. One, plus zero point five, minus zero point five, minus one, equals zero. So by that score the line looks perfect, even though it misses every single flat.',
  'Misses above and below cancel. Fix: square each miss. A square is never negative: (−1)² = 1.':
    'Opposite misses cancel when we add them. One way around that is to multiply each miss by itself, so minus one times minus one, for example, gives positive one.',
  'Squaring also makes big misses count extra: a miss of 1 costs 1, but a miss of 0.5 costs only 0.25.':
    'Squaring has a second effect too. It makes big misses count extra, so a miss of one costs one, but a miss of zero point five costs only zero point two five.',
  'Add the squares: 1 + 0.25 + 0.25 + 1 = 2.5.':
    'Then we add up the four squares. One, plus zero point two five, plus zero point two five, plus one makes two point five.',
  'Divide by the 4 flats: the average squared miss is 0.625. One number for how wrong the line is.':
    'Dividing the total by four, one for each flat, gives zero point six two five. That\'s the average squared miss, measured in squared price units.',
  'What error would a line get if it went through every dot?':
    'Picture a line that passed exactly through every dot. What error would that line get?',
  '0: no misses, nothing to square. Lower error, better line. Next: which way to turn the knobs?':
    'It would get zero, since every miss would be zero, and so would the average of their squares. So how can we bring our error down on these four sales?',
  'Right. 0: no misses, nothing to square. Lower error, better line. Next: which way to turn the knobs?':
    'That\'s right, it would get zero, since every miss would be zero, and so would the average of their squares. So how can we bring our error down on these four sales?',
  'Not quite. 0: no misses, nothing to square. Lower error, better line. Next: which way to turn the knobs?':
    'Not quite, it would get zero, since every miss would be zero, and so would the average of their squares. So how can we bring our error down on these four sales?',
  'Two knobs to turn. Test w first: hold b still, raise w a tiny bit to 1.001, and work out the error again.':
    'We have two knobs, W and B, so let\'s test W first. We keep B where it is, nudge W up a tiny bit, from one to one point zero zero one, and work out the error again.',
  'The error rose from 0.625 to 0.6288. Which way should w turn?':
    'The error went up, from zero point six two five to zero point six two eight eight. So which way should W turn if we want the error to get smaller?',
  'Down. Raising w made the error worse, so lowering w should help.':
    'W should go down. Nudging it up made the error worse, so turning it the other way should make it better.',
  'Right. Down. Raising w made the error worse, so lowering w should help.':
    'That\'s right, down. Nudging W up made the error worse, so turning it the other way should make it better.',
  'Not quite. Down. Raising w made the error worse, so lowering w should help.':
    'Not quite, it should go down. Nudging W up made the error worse, so turning it the other way should make it better.',
  'How steep? The error rose 0.0038 for a step of 0.001: a slope of about 3.8.':
    'If we divide the change in error, about zero point zero zero three eight, by the change in W, zero point zero zero one, we get an estimated slope of about three point eight.',
  'Each guess rises by size × the change in w. To start the slope calculation, multiply each original miss by size.':
    'Nudging works, but there\'s also an exact way. When W goes up, each guess rises by the flat\'s size times that change, so as a first step we multiply each miss of our starting line by that flat\'s size.',
  'Add them up: 2 + 2.5 − 3 − 9 = −7.5.':
    'Then we add those four results. Two, plus two point five, minus three, minus nine comes to minus seven point five.',
  'Slope of w = −2 × that sum ÷ 4 flats = 3.75. The test said about 3.8: close.':
    'Multiplying minus seven point five by minus two and dividing by four gives a slope of three point seven five. The factor of two comes from squaring, and the minus sign comes from subtracting the guess.',
  'Now b. Raising b lifts every guess by the same amount, so its slope is −2 × (sum of misses) ÷ 4.':
    'On to the second knob, B. Raising B lifts every guess by the same amount, whatever the size, so its slope uses the plain misses, minus two times their sum, divided by four.',
  'What is the slope for b?':
    'So what is the slope for B right now? Is it positive, zero or negative?',
  'Zero. The misses sum to zero, so the slope is zero. Even a tiny lift still raises the error a little.':
    'It\'s zero. The misses add up to zero, so the formula gives zero. With W at one, B is already at its best spot, and lifting it even a tiny bit still raises the error a little.',
  'Right. Zero. The misses sum to zero, so the slope is zero. Even a tiny lift still raises the error a little.':
    'That\'s right, it\'s zero. The misses add up to zero, so the formula gives zero. With W at one, B is already at its best spot, and lifting it even a tiny bit still raises the error a little.',
  'Not quite. Zero. The misses sum to zero, so the slope is zero. Even a tiny lift still raises the error a little.':
    'Not quite, it\'s zero. The misses add up to zero, so the formula gives zero. With W at one, B is already at its best spot, and lifting it even a tiny bit still raises the error a little.',
  'The sum of misses made a bad error score, but it is exactly what b’s slope is built from. Next: turn the knobs.':
    'There\'s a twist here. The sum of misses was a useless error score, but it\'s exactly what B\'s slope is built from. Now we know which way each knob should go, and next we turn them.',
  'Now step each knob against its slope, as in the language model. We choose the step size: 0.02.':
    'We move each knob against its slope, just as in the language model, so if raising a knob raises the error, we lower it. How big a step to take is up to us, and we pick zero point zero two.',
  'New knob = old knob − step size × slope. w drops to 0.925. b’s slope is 0, so b stays at 0.':
    'From each setting we subtract the step size times the slope. For W, one minus zero point zero two times three point seven five gives zero point nine two five, and B stays put because its slope is zero.',
  'Pass 1 done: the line tilts a little, and the error falls from 0.625 to 0.5491.':
    'That\'s one full pass over the four flats. The line tilts down a little, and the error drops from zero point six two five to zero point five four nine one.',
  'Every guess just dropped. On the next pass, which way will b move?':
    'W went down, so every guess just dropped a little. What do you think B will do on the next pass?',
  'Up. The misses sum to 1.65, so b’s slope is −0.825. Subtracting a negative number raises b.':
    'B goes up. The new guesses are too low on average, so B\'s slope is negative, minus zero point eight two five, and subtracting a negative number raises B.',
  'Right. Up. The misses sum to 1.65, so b’s slope is −0.825. Subtracting a negative number raises b.':
    'That\'s right, B goes up. The new guesses are too low on average, so B\'s slope is negative, minus zero point eight two five, and subtracting a negative number raises B.',
  'Not quite. Up. The misses sum to 1.65, so b’s slope is −0.825. Subtracting a negative number raises b.':
    'Not quite, B goes up. The new guesses are too low on average, so B\'s slope is negative, minus zero point eight two five, and subtracting a negative number raises B.',
  'Pass 2: both knobs step again. We round the numbers on screen, but training uses the full values.':
    'On pass two, both knobs step. The numbers on screen are rounded, but training keeps the full values. Now watch the loop repeat pass after pass, guessing, measuring, finding the slopes and stepping.',
  'Pass 1500: w = 0.7, b = 1.65. The error fell from 0.625 to 0.0625.':
    'After fifteen hundred passes, W rounds to zero point seven and B rounds to one point six five. The error is about zero point zero six two five, a tenth of where it started.',
  'Both slopes are near zero. To three decimal places, our settings match the best line for these four sales.':
    'Both slopes are now close to zero, so more steps would barely move the knobs. To three decimal places, these are the settings of the best straight line for these four sales.',
  'What does this line say the 70 m² flat is worth?':
    'Let\'s use the trained line on our own flat. What does it say the seventy square meter flat is worth?',
  '0.7 × 7 + 1.65 = 6.55: about €655k.':
    'Zero point seven times seven, plus one point six five, is six point five five, which is about six hundred fifty-five thousand euros.',
  'Right. 0.7 × 7 + 1.65 = 6.55: about €655k.':
    'That\'s right, it\'s about six hundred fifty-five thousand euros, since zero point seven times seven, plus one point six five, is six point five five.',
  'Not quite. 0.7 × 7 + 1.65 = 6.55: about €655k.':
    'Not quite, it\'s about six hundred fifty-five thousand euros, since zero point seven times seven, plus one point six five, is six point five five.',
  'The line still misses each sold flat a little. Could a bendier rule hit all four exactly?':
    'Even the best line still misses each sold flat by a little. So here\'s a tempting idea. Could a rule that bends hit all four dots exactly?',
  'Keep the line. Add a curve with four knobs, one each for the intercept, size, size² and size³.':
    'We keep the line and add a curve next to it. The curve has four knobs. One is for the intercept, like B, and there\'s one each for size, size squared and size cubed.',
  'We set its knobs so it passes through every dot. Its error on the four sold flats is 0; the line’s is 0.0625.':
    'We set the curve\'s knobs so it runs through every dot. On the four sold flats its error is zero, while the line\'s is zero point zero six two five, so on these flats the curve looks better.',
  'Each model guesses a price for the 70 m² flat: the line €655k, the curve €568k.':
    'Both models now price our seventy square meter flat. The line says about six hundred fifty-five thousand euros, and the curve says about five hundred sixty-eight thousand.',
  'Now it sells. For this example, we chose its sale price: €640k.':
    'Then the flat sells, for six hundred forty thousand euros. Like the other sales, that price is made up for the example, but now we can check both guesses.',
  'Which guess is closer to €640k: the line’s €655k or the curve’s €568k?':
    'The flat sold for six hundred forty thousand euros in our example. Which prediction came closer, the line\'s or the curve\'s?',
  'The line missed by about €15k. The curve missed by about €72k.':
    'The line was off by about fifteen thousand euros and the curve by about seventy-two thousand, so the rule that was perfect on the old sales did worse on the new one.',
  'Right. The line missed by about €15k. The curve missed by about €72k.':
    'That\'s right, the line was off by about fifteen thousand euros and the curve by about seventy-two thousand, so the rule that was perfect on the old sales did worse on the new one.',
  'Not quite. The line missed by about €15k. The curve missed by about €72k.':
    'Not quite, the line was off by about fifteen thousand euros and the curve by about seventy-two thousand, so the rule that was perfect on the old sales did worse on the new one.',
  'Squared misses on this new flat: line 0.0225, curve 0.52. The line wins by far.':
    'Back in our price units of a hundred thousand euros, we square each miss. The line scores about zero point zero two two five and the curve about zero point five two, so the line wins on this sale.',
  'The curve may have overfit. Fitting quirks in the training sales can hurt predictions on new flats.':
    'The curve may have overfit. By bending to hit every training sale exactly, it can pick up their quirks, not just the overall trend, and that can make its guesses for new flats worse.',
  'Fit on the training set. Save the test set for a final check after choosing the model.':
    'Here we used one sale to compare the models. In practice, you fit models on training data, compare them on separate validation data and then use fresh test data for the final check.',
  'One sale can’t settle it. Test on many unseen flats like the ones you want to price.':
    'And one sale can\'t settle the question. To trust a model, test it on many flats it has never seen, flats like the ones you actually want to price.',
})
