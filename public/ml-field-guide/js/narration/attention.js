// Narration for the "What does “it” mean?" chain. Keys are the exact on-screen caption (or question) text.
Guide.narrate({
  // att-map
  'Who ran? The cat. How much of that meaning can we put into numbers?':
    `The cat ran because it saw dogs, so we know who ran. But how much of what we know about the word cat can we put into numbers?`,
  'The one-hot switches from “banana” tell us which word we picked.':
    `Remember the one-hot switches from the banana films? Every word has its own switch, and only the one for cat is on, which tells us which word it is and nothing more.`,
  'But “dogs” and “ran” both have their switches off. Which is more like “cat”?':
    `Dogs and ran both have their switches off, so the switches make them look equally unlike cat. They can't tell us which of the two is really more like cat.`,
  'Let’s give each word a pair of numbers. We’ll choose them by hand to draw a map.':
    `So let's give every word two numbers instead. We'll pick them by hand for now, which lets us draw each word as a point on a map.`,
  'Start at zero. The first number for “cat” tells us how far to go right.':
    `The pair for cat is three and one. Starting from the corner marked zero, the first number, three, says to move three squares to the right.`,
  'The second tells us how far to go up. Now “cat” has a place on the map.':
    `The second number, one, takes us up one square, and now cat has its own spot on the map.`,
  'Which pair will land closer to “cat”?':
    `Dogs has the pair four and one, and ran has zero and four. If you picture them on the map, which one will land closer to cat?`,
  'Right. “dogs” lands just one square away. We chose nearby places for the two animals.':
    `That's right, dogs lands at four and one, just one square to the right of cat, while ran ends up far away near the top. We placed the two animals close on purpose.`,
  'Not quite. “dogs” lands just one square away. We chose nearby places for the two animals.':
    `Not quite, ran ends up far away near the top, while dogs lands at four and one, just one square to the right of cat. We placed the two animals close on purpose.`,
  '“dogs” lands just one square away. We chose nearby places for the two animals.':
    `Dogs lands at four and one, just one square to the right of cat, while ran ends up far away near the top. We placed the two animals close on purpose.`,
  'A pair like this is a vector. Real models learn much longer vectors from the way words are used.':
    `A list of numbers like this is called a vector, and the vector we look up for a token is called its embedding. Real models often learn hundreds or thousands of numbers per token from text.`,

  // att-dot
  'We can see the animals sit together. How could a computer compare them without a picture?':
    `We can see that cat and dogs are close. How could we compare them using just their numbers?`,
  'Look from zero towards each animal. Both points lie mostly to the right.':
    `Draw a line from zero to cat, and another to dogs. Both lines point mostly to the right, so they head in a similar direction.`,
  'Multiply their first numbers together.':
    `First multiply the first numbers, three for cat times four for dogs, which gives twelve.`,
  'Then multiply their second numbers together and add the two products.':
    `Do the same with the second numbers, and one times one is one. Adding the two results, twelve plus one, gives a match score of thirteen.`,
  'Now compare “cat” with “ran”. One points mostly right, the other straight up.':
    `Next, compare cat with ran. The line for cat points mostly right, but the line for ran points straight up.`,
  'Will this score be higher or lower?':
    `Cat and dogs scored thirteen. Do you think cat and ran will score higher or lower?`,
  'Not quite. Lower. The first product is zero, so only the second one contributes.':
    `Not quite, it's lower. Three times zero is zero, so the first part adds nothing, and only one times four is left, for a score of just four.`,
  'Right. Lower. The first product is zero, so only the second one contributes.':
    `That's right, it's lower. Three times zero is zero, so the first part adds nothing, and only one times four is left, for a score of just four.`,
  'Lower. The first product is zero, so only the second one contributes.':
    `It comes out lower. Three times zero is zero, so the first part adds nothing, and only one times four is left, for a score of just four.`,
  'This score is a dot product. Length counts too: “saw” scores 7 with “cat”, beating closer “because” at 5.':
    `That sum is called a dot product, and both direction and length matter. With cat, the longer vector for saw scores seven, while the word because sits closer to cat yet scores only five.`,

  // att-it
  'Now take “it”. The map gives us one point. Can that point tell us who saw the dogs?':
    `The word it starts at one and zero on our map. Can that point alone tell us who saw the dogs?`,
  'Read the sentence. We know “it” refers to the cat.':
    `Read the whole sentence. The cat ran because it saw dogs, and as readers, we know that it means the cat.`,
  'Change just one word. Now a fox ran because it saw dogs.':
    `Now swap just one word, and the sentence becomes, the fox ran because it saw dogs. This time, it means the fox.`,
  'Did the starting point for “it” move?':
    `The meaning of it just changed. Did its starting point on the map change too?`,
  'Not quite. “it” didn’t move. The model looked up exactly the same numbers.':
    `Not quite, the point for it stayed exactly where it was. The model looks up the same pair, one and zero, whatever the rest of the sentence says.`,
  'Right. “it” didn’t move. The model looked up exactly the same numbers.':
    `That's right, the point for it stayed exactly where it was. The model looks up the same pair, one and zero, whatever the rest of the sentence says.`,
  '“it” didn’t move. The model looked up exactly the same numbers.':
    `The point for it stayed exactly where it was, because the model looks up the same pair, one and zero, whatever the rest of the sentence says.`,
  'Put the cat back. The meaning changes again, but the numbers still don’t.':
    `Put the cat back, and the word it means the cat again, yet its numbers are still one and zero. On its own, that pair can't know who it refers to.`,
  'Stop at “it”, as if we had to guess the next word. We can only look back.':
    `Let's stop at the word it. To guess what comes next, we can use everything we've read so far, including it, but the rest of the sentence stays hidden.`,
  'Could the earlier words lend “it” some of their numbers?':
    `The clue to who it is sits in those earlier words. Could they lend it some of their numbers?`,

  // att-mix
  'We could average all the words. But should “the” count as much as “cat”?':
    `A simple average would give each earlier word an equal share. Should the first word count as much as cat?`,
  'Score each word against “it”. Start with the dot product for “the”.':
    `Take the dot product of the pair for it, one and zero, with the first word's pair, zero and one. Both products are zero, so their sum is zero too.`,
  'Use the same calculation for every other word before “it”.':
    `Repeat that for the other three words, and since the pair for it is one and zero, only the first number of each pair counts here.`,
  'Which word will get the biggest share?':
    `Looking at the four scores, which word do you think will get the biggest share of the mix?`,
  'Not quite. “cat” scores highest. Keep just the scores.':
    `Not quite, it's cat that scores highest, with three. The only other word with a positive score is because, which scores one.`,
  'Right. “cat” scores highest. Keep just the scores.':
    `That's right, cat scores highest, with three. The only other word with a positive score is because, which scores one.`,
  '“cat” scores highest. Keep just the scores.':
    `Cat scores highest, with three, and the only other word with a positive score is because, which scores one.`,
  'In “banana”, softmax gave us chances. Here it gives us weights, each word’s share of the mix.':
    `In banana, softmax gave us chances. Here it gives each word its share of the mix, called a weight, and even a score of zero gets a small share.`,
  'Multiply each pair by its share. For “cat”, keep about 81% of both numbers.':
    `Now bring back each word's pair and scale it by that word's share. For cat, that means the pair three and one keeps about eighty-one percent of each number.`,
  'These are the pieces each word contributes. We round them for display.':
    `Cat contributes about two point four three and zero point eight one. We round these numbers for display, but keep the full values for the sum.`,
  'Add the first numbers together. Then add the second numbers. That gives “it” a new pair.':
    `Adding the pieces up, first numbers with first numbers and second with second, gives the word it a new pair of about two point five four and one point two three.`,
  'Watch “it” move. “cat” supplied most of the mix, so the new point lands close to “cat”.':
    `The point for it moves close to cat, because cat supplied most of the mix. Remember that we picked the starting points by hand.`,
  'This way of choosing how much to take from each word is called attention.':
    `Score the earlier words, turn scores into shares, and mix. Choosing how much to take from each word is called attention.`,

  // att-qkv
  '“cat” used the same numbers to make a match and to pass information on. What if those jobs need different numbers?':
    `Just now, the pair for cat did two jobs. It was matched against the word it, and that same pair was also what got mixed in. What if those jobs worked better with different numbers?`,
  'Try a table. Take the dot product of each row with the pair for “cat”. Each row gives one number.':
    `One way to turn one pair into another is a small table with two rows. Take the dot product of each row with cat's pair, three and one, and you get four, then zero.`,
  'We chose these rows to add the two numbers and then give zero. This pair says what “cat” looks for.':
    `We picked these rows on purpose, so the first adds the two numbers and the second always gives zero. We'll treat the result, four and zero, as what cat is looking for.`,
  'For what “cat” offers as a match, use a second table. This one ignores the second number.':
    `A second table makes what cat offers when another word looks for a match. It keeps the first number and drops the second, so cat offers three and zero.`,
  'A third table decides what to pass on. Here it doubles the second number.':
    `The third table keeps the first number and doubles the second, so the pair three and one becomes the pair three and two.`,
  'Which pair goes into the weighted mix?':
    `We now have three pairs for three jobs. When we mix words together by their shares, which of these pairs gets mixed?`,
  'Not quite. We mix what the words pass on. Those pairs are called values.':
    `Not quite, the mix is made from what each word passes on, and those pairs are called values. The other two only help decide the shares.`,
  'Right. We mix what the words pass on. Those pairs are called values.':
    `That's right, the mix is made from what each word passes on, and those pairs are called values. The other two only help decide the shares.`,
  'We mix what the words pass on. Those pairs are called values.':
    `The mix is made from what each word passes on, and those pairs are called values. The other two only help decide the shares.`,
  'What we look for is the query. What we match it against is the key.':
    `What a word looks for is called its query, and what it offers for matching is its key. Here, we score a match by taking their dot product.`,
  'Start again from the original pair for “it”. Apply the same tables. Real models learn these tables during training.':
    `Try the same tables on the original pair for it, one and zero, and all three outputs happen to be one and zero as well. In a real model, training adjusts the tables.`,

  // att-block
  'Let’s run a tiny model. Start with one pair per word. Watch the column for “it”.':
    `Let's put the pieces together into a tiny model, where each of the five words starts with its own pair. Keep your eye on the column for it, on the right.`,
  'Match queries to earlier keys and mix values. Our toy skips each word itself, except “the”. Real models don’t.':
    `Each query matches earlier keys, and the shares tell us how to mix the values. In our toy, only the first word uses itself, but typical transformer language models let each word include itself.`,
  'Now a small neural network changes each pair separately. It uses the same rule for every word.':
    `The same small network works on each pair separately. It subtracts a quarter of the second number from the first, halves the second number, and replaces any negative result with zero.`,
  'That’s the core of a transformer block. Real blocks add each result to the old pair, so “cat” isn’t lost.':
    `That's the core of a transformer block. Notice that cat now has the same pair as the first word. Typical blocks add each update to its input, which helps preserve the original information.`,
  'Feed those new pairs into another block. First mix information across words again.':
    `Now feed these new pairs into a second block. It starts with attention again, so each word can borrow once more from the words before it.`,
  'Then change each pair separately again. Large models stack many blocks like this.':
    `Again, the small network works on each pair separately. We reused the same rules in both blocks, but large models often stack many blocks, each with its own learned numbers.`,
  'The last pair for “it” now carries clues from the earlier words. Use it to guess what comes next.':
    `The last pair, shown rounded to two and one, carries clues from the earlier words, so let's use it to predict what comes next.`,
  'We’ll allow just three next words and choose a simple rule to score each. Real models learn the scoring table.':
    `We chose three rules. Saw takes the first number, about two, and ran takes the second, about one. For the last word, we subtract the first number from the second, which gives about minus one.`,
  'After softmax, which word will be most likely?':
    `These three scores now go through softmax. Which word do you think ends up most likely?`,
  'Right. “saw” has the highest score. Softmax gives it the biggest chance, just as in “banana”.':
    `That's right, saw has the highest score, so softmax gives it the biggest chance, just over seventy percent. Softmax keeps the order of the scores, as it did in the banana films.`,
  'Not quite. “saw” has the highest score. Softmax gives it the biggest chance, just as in “banana”.':
    `Not quite, it's saw that has the highest score, so softmax gives it the biggest chance, just over seventy percent. Softmax keeps the order of the scores, as it did in the banana films.`,
  '“saw” has the highest score. Softmax gives it the biggest chance, just as in “banana”.':
    `Saw has the highest score, so softmax gives it the biggest chance, just over seventy percent. Softmax keeps the order of the scores, as it did in the banana films.`,
  'Take the top guess (models often sample instead). It matches our sentence because we picked the numbers.':
    `Our top guess is saw, because we chose the rules that way. Real models learn how to score tokens, and they often draw one according to its chance instead.`,
})
