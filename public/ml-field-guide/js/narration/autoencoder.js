// Narration for the "Can a picture be squeezed into two numbers?" chain. Keys are the exact on-screen caption (or question) text.
Guide.narrate({
  // ---------- ae-pixels ----------
  'We were given five tiny pictures. In each one, a bar of ink stands somewhere near the middle.':
    "Look at the five pictures from left to right, and you'll see the bar move a little farther to the right in each one.",
  'To a computer, each is 25 numbers, one per square: 1 is full ink, 0 is empty, 0.5 is half.':
    "A computer doesn't see a bar, it sees twenty-five numbers, one for each square. One means full ink, zero means empty, and zero point five means half.",
  'Do these five pictures really need all 25 numbers each?':
    "Could we keep fewer than twenty-five numbers for each picture and still rebuild it exactly?",
  'Look closer. In all five, every row is a copy of the top row. Keep one row: 5 numbers.':
    "Look closer, because in every picture each row is an exact copy of the top row. So a single row says it all, with five numbers instead of twenty-five.",
  'Right. In all five, every row is a copy of the top row. Keep one row: 5 numbers.':
    "That's right, in every picture each row is an exact copy of the top row. So a single row says it all, with five numbers instead of twenty-five.",
  'In all five, every row is a copy of the top row. Keep one row: 5 numbers.':
    "In every picture, each row is an exact copy of the top row. So a single row says it all, with five numbers instead of twenty-five.",
  'The two outer columns are empty in all five pictures. Drop them: 3 numbers left.':
    "The two outer columns are empty in every picture. Since we already know they're zero, we can drop them and keep just three numbers.",
  'Add up the three middle numbers. In every picture they make exactly 1: the bar’s ink is only shared out.':
    "Add up the three middle squares in one row and the total is always one, even when the ink is split between columns.",
  'The left one is 0.5 and the middle one is 0.5. What must the right one be?':
    "In this picture, the left number and the middle one are both zero point five. So what must the right one be?",
  'Right. 0.5 + 0.5 + 0 = 1. Know two, and the third follows: 2 numbers describe each picture.':
    "That's right, zero point five plus zero point five plus zero makes one. Since the total is always one, knowing two numbers gives you the third, so two numbers describe each picture.",
  'Not quite. 0.5 + 0.5 + 0 = 1. Know two, and the third follows: 2 numbers describe each picture.':
    "Not quite, the right one is zero, because the three have to add up to one and the first two already make one. Knowing two numbers gives you the third, so two numbers describe each picture.",
  '0.5 + 0.5 + 0 = 1. Know two, and the third follows: 2 numbers describe each picture.':
    "Zero point five plus zero point five plus zero makes one. Since the total is always one, knowing two numbers gives you the third, so two numbers describe each picture.",
  'The bar’s position alone would also do. But a machine that only multiplies and adds needs two. Can it find them?':
    "We could describe the bar with just one number, its position. But to rebuild all five pictures using only weighted sums and a starting amount, our machine needs two. Can it find them?",

  // ---------- ae-encode ----------
  'A machine can’t stare. It can multiply and add. Hand it all 25 numbers of the middle-bar picture.':
    "Let's hand our machine all twenty-five numbers from the picture with the bar in the middle, and it'll combine them by multiplying and adding.",
  'Beside it, a grid of 25 weights. We start them at small random numbers.':
    "Next to it is a grid of twenty-five weights, one for each square, and they start as small random numbers between minus zero point three and zero point three.",
  'Multiply each pixel by the weight in the same square, then add it all up. Empty squares add nothing.':
    "Multiply each square by the weight in the same spot and add everything up. Empty squares are zero, so only the five inked squares count, and their weights add up to zero point two.",
  'One grid of weights gives one number. How do we get a second number?':
    "One grid of weights gave us one number, so how could we get a second one?",
  'Right. A second grid, with its own random weights, gives a second number: −0.5.':
    "That's right, a second grid with its own random weights gives a second number. Here the weights under the bar add up to minus zero point five.",
  'Not quite. A second grid, with its own random weights, gives a second number: −0.5.':
    "Not quite, because the same grid would just give the same number again. A second grid with its own random weights gives a new number, minus zero point five.",
  'A second grid, with its own random weights, gives a second number: −0.5.':
    "A second grid with its own random weights gives a second number. Here the weights under the bar add up to minus zero point five.",
  '25 numbers in, 2 numbers out. This half is called the encoder, and its 2 numbers are the picture’s code.':
    "Twenty-five numbers went in, and two came out. This squeezing half is called the encoder, and those two numbers are the picture's code.",
  'Even with random weights, each of the five pictures gets its own code. Can we turn a code back into its picture?':
    "With these random weights, the five pictures happen to get five different codes. Can we turn each code back into its picture?",

  // ---------- ae-decode ----------
  'Fold the encoder away: picture in, two numbers out.':
    "Let's tuck the encoder into a single step, where a picture goes in and two numbers come out.",
  'Now the way back. Each output square is a weighted sum of the two numbers, plus a starting amount.':
    "The decoder goes the other way. To rebuild each square, it multiplies the two code numbers by that square's own weights, adds them up, and then adds a starting amount.",
  'Top-middle square: its two decoder weights, random to start, times the code. The starting amount is 0.':
    "For the top middle square, the random weights give us zero point two times zero point two, plus zero point one times minus zero point five. With a starting amount of zero, that comes to minus zero point zero one.",
  'The input had 1 there. How far off? Output minus input, squared, so misses up and down both count.':
    "Subtract the original value of one from minus zero point zero one, and the difference is minus one point zero one. Squaring that gives about one point zero two, so misses in opposite directions won't cancel.",
  'Average the squared misses over all 25 squares of all five pictures. That one number is the penalty.':
    "Do the same for every square of every picture, and average the squared misses. That single number, about zero point one eight for now, is the penalty we want to shrink.",
  'We want both halves to learn together. Which weights do we train?':
    "Which weights should we train so the whole system can learn to copy these pictures?",
  'One half alone would also help. Every weight in both halves, and each starting amount, steps downhill along its slope.':
    "Training just one half could help, but here we train both together. On each pass, the slopes tell us how to adjust the weights and starting amounts to reduce the penalty.",
  'Right. Every weight in both halves, and each starting amount, steps downhill along its slope.':
    "That's right, we train both halves together. On each pass, the slope for each weight and starting amount tells us how to adjust it.",
  'Every weight in both halves, and each starting amount, steps downhill along its slope.':
    "We train both halves together. On each pass, the slope for each weight and starting amount tells us how to adjust it.",
  'After 200 passes, every square matches to two decimal places. We used the full code and rounded only for display.':
    "After two hundred passes, every square matches the input to two decimal places. The decoder uses the full code, even though we round the numbers on screen.",
  'Try the left and right bars too. Both look just like their inputs.':
    "Try the left bar and the right bar too, and both come out looking just like what went in.",
  'Squeeze through a narrow middle, rebuild, and learn by copying: that’s an autoencoder.':
    "Squeeze the picture through a narrow middle, rebuild it, and learn by trying to copy the input. That whole setup is called an autoencoder.",

  // ---------- ae-map ----------
  'Each picture has a code: two numbers. Use them as a position on a map: first number across, second number up.':
    "Every picture now has a code of two numbers, and we can use them as a position on a map. The first number says how far across, and the second says how far up.",
  'The middle-bar picture has the code (0.32, 1.46). Put it there.':
    "For the middle bar, the first number is about zero point three two and the second is about one point four six. Both are positive, so we move right and up from zero.",
  'The left-bar picture has the code (−1.35, −0.66). Put it there too.':
    "The left bar's code is about minus one point three five and minus zero point six six. Both are negative, so this time we move left and down from zero.",
  'The half-left picture averages the left and middle bars. Where do its weighted sums put it?':
    "The half-left picture is exactly the average of the left bar and the middle bar. Where will the encoder's weighted sums put it?",
  'Not quite. Each weighted sum averages the two endpoint sums, so the code lands exactly halfway between them.':
    "Not quite, because the weighted sum of an average is the average of the two weighted sums. So each code number is halfway between theirs, and the dot sits exactly halfway between the two.",
  'Right. Each weighted sum averages the two endpoint sums, so the code lands exactly halfway between them.':
    "That's right, the weighted sum of an average is the average of the two weighted sums. So each code number is halfway between theirs, and the dot sits exactly halfway between the two.",
  'Each weighted sum averages the two endpoint sums, so the code lands exactly halfway between them.':
    "The weighted sum of an average is the average of the two weighted sums. So each code number is halfway between theirs, and the dot sits exactly halfway between the two.",
  'Place the other two and join all five in bar order. They trace a bent path.':
    "Place the last two pictures and connect all five in order of where the bar stands. Instead of sitting on one straight line, the dots trace a bent path.",
  'We joined the dots in bar order. The encoder saw pixels, but no labels telling it the bar’s position.':
    "We drew those lines in bar order ourselves. The encoder only ever saw pixels, and nobody told it where any bar was.",
  'So the codes form a map of the pictures. What is at the empty spots between the points?':
    "So the codes form a map of the pictures, but most of that map is empty. What's at the empty spots between the points?",

  // ---------- ae-walk ----------
  'Any point on the map can go into the decoder. Start at the left bar’s code: out comes the left bar.':
    "Any point on the map can go into the decoder, not just our five. Start at the left bar's code, and out comes the left bar.",
  'Walk halfway to its neighbour. The decoder draws a bar between the two: a picture it was never shown.':
    "Stop halfway to the next dot, and each row has about three quarters of its ink on the left and one quarter in the middle. We've made a picture from outside the training set.",
  'Keep walking along the path. The bar slides smoothly towards the middle.':
    "Keep walking along the path, and the bar slides smoothly toward the middle.",
  'Now jump back to the left bar and aim straight at the right bar, across the gap.':
    "Jump back to the left bar, and this time aim straight at the right bar, cutting across the gap instead of following the path.",
  'Halfway along this straight line, what will the decoder draw?':
    "Halfway along this straight line, what do you think the decoder will draw?",
  'Not quite. Two faint bars, half of each end. The straight line never passes the middle bar.':
    "Not quite, we get two faint bars. Since our decoder uses weighted sums plus a starting amount, halfway between the codes it gives the average of the two pictures.",
  'Right. Two faint bars, half of each end. The straight line never passes the middle bar.':
    "That's right, we get two faint bars. Since our decoder uses weighted sums plus a starting amount, halfway between the codes it gives the average of the two pictures.",
  'Two faint bars, half of each end. The straight line never passes the middle bar.':
    "We get two faint bars. Since our decoder uses weighted sums plus a starting amount, halfway between the codes it gives the average of the two pictures.",
  'Here the shortcut blends two bars. Following the bent path instead takes us through the middle bar.':
    "So the shortcut just blends two bars. To see one bar move across, we'd follow the bent path, which takes us through the middle bar.",

  // ---------- ae-vae ----------
  'To make a new picture, pick a random point on the map and decode it.':
    "Could the decoder make new pictures? Let's pick a random point on the map and decode it.",
  'It decodes to ink below 0 and above 1. Shading stops at those limits, but the numbers show how far past them it goes.':
    "Some squares come out below zero and some above one, which real ink can't do. The shading stops at the limits, but the numbers show how far past them the decoder went.",
  'A second random point gives ink below 0. No picture has less than no ink.':
    "A second random point also gives squares below zero, and no picture can have less than no ink.",
  'Our codes sit on a thin bent line, with empty space all around. The decoder was never trained on that space.':
    "The five final codes trace a narrow path. Training asked the decoder to rebuild those five pictures, but it never required every other point on the map to give valid ink amounts.",
  'The encoder can give each picture a cloud of likely codes. We sample one and try to rebuild the picture.':
    "Imagine the encoder giving each picture a cloud of possible codes. During training, we'd pick one at random from that cloud and ask the decoder to rebuild the picture. The circles illustrate that idea.",
  'A penalty called KL divergence nudges each cloud towards the same bell curve, centred at zero with spread 1.':
    "A second penalty, called K L divergence, nudges each cloud toward the same bell shape, which in each direction is centered at zero with a spread of one.",
  'What is the goal of training on samples from these clouds?':
    "So what's the goal of training on random samples from these clouds?",
  'Not quite. The decoder practises rebuilding each picture from many possible codes. Some samples can still look wrong.':
    "Not quite, the decoder gets many chances to rebuild the same picture from slightly different codes. That encourages similar pictures for nearby codes, though some samples can still look wrong.",
  'Right. The decoder practises rebuilding each picture from many possible codes. Some samples can still look wrong.':
    "That's right, the decoder gets many chances to rebuild the same picture from slightly different codes. That encourages similar pictures for nearby codes, though some samples can still look wrong.",
  'The decoder practises rebuilding each picture from many possible codes. Some samples can still look wrong.':
    "The decoder gets many chances to rebuild the same picture from slightly different codes. That encourages similar pictures for nearby codes, though some samples can still look wrong.",
  'To generate with a variational autoencoder (VAE), draw a code from the shared bell curve and decode it.':
    "This setup is called a variational autoencoder, and to make a new picture with it, you draw a random code from that shared bell curve and decode it.",
  'We trained only the plain autoencoder. These clouds illustrate how VAE training would differ.':
    "We only trained the plain autoencoder here, and the clouds just sketch how training would change, so every picture we saw came from the plain model.",
  'Stable Diffusion works in such a compressed code: it generates the code, and an autoencoder’s decoder draws the image.':
    "Big image generators can use this idea too. Stable Diffusion, for example, works in an autoencoder's compressed code, so it generates a code and lets the autoencoder's decoder turn it into the full image.",
})
