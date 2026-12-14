// Narration for the "What comes after b?" chain. Keys are the exact on-screen caption (or question) text.
Guide.narrate({
  // ---------- split ----------
  'Language models like the ones behind chat assistants learn by guessing what comes next in a piece of text.':
    "The language models behind chat assistants learn mostly by doing one thing over and over, reading some text, guessing what comes next and checking the guess. We'll build a tiny one from just a single word.",
  'If the whole word is one piece, there is nothing inside it left to guess.':
    "But if the whole word banana is one solid piece, there's nothing inside it to guess, because we'd see all of it at once.",
  'So we cut it into pieces. The simplest cut: one piece per letter.':
    "So we cut the word up, and the simplest way is to give every letter its own piece, B, A, N, A, N and A.",
  'Each piece is called a token. Now there is something to guess: after b comes a.':
    "These pieces are called tokens, and now there's a real question to ask. What comes after B? In our word, the answer is A.",
  'How many guesses like this does “banana” give us?':
    "If you count them up, how many guesses like that one can we get out of banana?",
  'Five. Every letter except the last has a next letter to guess.':
    "It's five. Banana has six letters, and every one of them has a letter after it to guess, except the final A, which has nothing after it.",
  'Right. Five. Every letter except the last has a next letter to guess.':
    "That's right, it's five. Banana has six letters, and every one of them has a letter after it to guess, except the final A, which has nothing after it.",
  'Not quite. Five. Every letter except the last has a next letter to guess.':
    "Not quite, it's five. There are six letters, but the last one has nothing after it, so only the first five give us something to guess.",
  'Letters work. But they are tiny, so a sentence turns into a long chain of guesses.':
    "Even this short word takes five guesses, so imagine working through a whole sentence one letter at a time.",
  'Could some pieces be bigger and still repeat? That’s the next film.':
    "Could some pieces be bigger than one letter and still show up again and again? A piece that repeats is one we can learn about, and that's where the next film picks up.",

  // ---------- merge ----------
  'Letters are tiny pieces. Bigger pieces would mean fewer guesses.':
    "Here are our six letter pieces again. If some pieces were bigger, the word would have fewer of them, and so fewer guesses to make.",
  'Idea: find two neighbours that often appear together, and glue them into one piece.':
    "One idea is to look for two letters that often sit side by side and glue them into a single piece, because a pair that keeps showing up is worth treating as one thing.",
  'List every pair of neighbours, sliding along one letter at a time.':
    "To start, we list every pair of neighbours, taking the first two letters and then sliding over by one letter each time. That gives five pairs, one for each of our five guesses.",
  'Which pair appears most often?':
    "Count them up and pick the pair you think shows up most often.",
  '“an” appears twice, and so does “na”. “ba” appears once.':
    "A-N shows up twice, and so does N-A, while B-A shows up only once, right at the start. So there's a tie at the top.",
  'Count again. “an” appears twice, and so does “na”. “ba” appears once.':
    "Try counting again. B-A shows up only once, right at the start, but A-N and N-A each show up twice, so those two tie for the top.",
  'That’s one of them. “an” appears twice, and so does “na”. “ba” appears once.':
    "That's one of them, since A-N and N-A both show up twice and tie for the top, while B-A shows up just once.",
  'Right. “an” appears twice, and so does “na”. “ba” appears once.':
    "That's right, A-N and N-A each show up twice, so they tie for the top, and B-A shows up just once.",
  'We glue one kind of pair at a time. Our rule for a tie: take the one that appears first. “an” starts at letter 2.':
    "A-N and N-A share letters, so we can't glue both everywhere. For a tie, our rule picks the pair we meet first, and A-N starts at the second letter, so it wins.",
  'Glue every “an”. Six pieces become four.':
    "We glue both A-Ns into single pieces, which leaves B, A-N, A-N and A, so six pieces have become four.",
  'Building a real tokenizer repeats this thousands of times on lots of text. Each glue step is saved as a rule for new text.':
    "This is called byte-pair encoding. To build a tokenizer this way, we count and merge pairs across lots of text, and save each merge as a rule for new text.",
  'Our word is now four tokens: b | an | an | a. That makes three guesses instead of five.':
    "Our word is now four tokens, B, A-N, A-N and A, so fewer, bigger pieces give us three guesses instead of five.",

  // ---------- address ----------
  'A model works by doing arithmetic. “b” is not a number, so first we need numbers that say which piece is which.':
    "A model works by calculating with numbers, but B is a piece of text, not a number. So first we need numbers that tell the model which piece it's looking at.",
  'List each different piece once, in the order it first appears. The second “an” is already on the list.':
    "We list the different pieces once each, in the order we first meet them, so B, then A-N, then A. The second A-N gets skipped, because it's already on the list.",
  'Simplest idea: number them. b is 1, an is 2, a is 3.':
    "The simplest idea is to number the pieces in list order, so B is one, A-N is two, and A is three.",
  'The average of b and a is 2, which is “an”. Does that tell us anything about these pieces?':
    "B is one and A is three, so their average is two, which is the number for A-N. Does that tell us anything about the pieces themselves?",
  'No. Number them b = 1, a = 2, an = 3 instead, and the same average is 1.5: no piece at all.':
    "It doesn't. If we swap the labels for A and A-N, B is still one but A is now two, and their average is one point five, which names no piece at all.",
  'Right. No. Number them b = 1, a = 2, an = 3 instead, and the same average is 1.5: no piece at all.':
    "Right, it doesn't. If we swap the labels for A and A-N, B is still one but A becomes two, and their average is one point five. The pattern depends on our labels.",
  'Not quite. No. Number them b = 1, a = 2, an = 3 instead, and the same average is 1.5: no piece at all.':
    "Not quite, it doesn't. If we swap the labels for A and A-N, B is still one but A becomes two, and their average is one point five, which names no piece at all.",
  'Numbers work fine as names. Doing maths with them invents relationships that aren’t there.':
    "So numbers are fine as name tags. The trouble starts when a model does arithmetic with them, because then it can find things like in-between or bigger-than, which we only invented by accident.",
  'Better: give every piece its own switch. For b, b’s switch is on and the others are off.':
    "A better idea is to give every piece on the list its own switch. To say B, we turn B's switch on, written as one, and leave the others off, written as zero, so B becomes one, zero, zero.",
  'What are the switches for “an”?':
    "Now it's your turn. Which pattern of switches would say A-N?",
  'It’s 0 1 0. Only the switch under “an” is on.':
    "It's zero, one, zero. Only the middle switch is on, the one under A-N, and the other two stay off.",
  'Right. It’s 0 1 0. Only the switch under “an” is on.':
    "That's right, zero, one, zero, since only the middle switch, the one under A-N, is on.",
  'Not quite. It’s 0 1 0. Only the switch under “an” is on.':
    "Not quite, it's zero, one, zero. A-N is second on the list, so only the second switch is on.",
  'No piece is bigger than another, and any two pieces differ in exactly two switches. No made-up order.':
    "To go from any piece to another, we turn one switch off and another on, so every move takes two changes. With just one switch on, this is called one-hot encoding.",
  'Back to b: 1 0 0. Next: what usually comes after b?':
    "Back to B, which is one, zero, zero. Now the model can point at a piece without inventing anything about it. Next, we'll ask what usually comes after B.",

  // ---------- count ----------
  'To guess what comes after b, look at what actually came after each piece. The list becomes the rows of a table.':
    "To guess what comes after B, we start simple and look at what actually came after each piece in our word. Our list of pieces becomes the rows of a table, with each row standing for the piece we're on now.",
  'Columns: the piece that comes next. Each cell will count how often that happened.':
    "The columns are the same three pieces, this time standing for the piece that comes next. So each cell counts how often the row piece was followed by the column piece.",
  'Walk along the word. b is followed by an: one tally in row b, column an.':
    "Now we walk along the word one pair at a time. B is followed by A-N, so one tally goes in row B, column A-N.",
  'Then an is followed by an: one tally in row an, column an.':
    "The first A-N is followed by another A-N, so that's one tally in row A-N, column A-N.",
  'That an is followed by a: one tally in row an, column a.':
    "Then that second A-N is followed by A, which puts one tally in row A-N, column A.",
  'The last a has nothing after it. Three pairs, three tallies. Every other cell is 0.':
    "The final A has nothing after it, so it adds nothing. Three pairs gave three tallies, matching our three guesses, and every other cell stays at zero.",
  'b’s switches, 1 0 0, sit beside the rows. Multiply each row by its switch and add: 1 × row b + 0 × the others.':
    "Now we line up B's switches with the rows, multiply row B by one and each of the other rows by zero, and then add the results column by column.",
  'What’s left is just row b: 0 1 0. Here, that’s all one-hot does: it picks a row.':
    "Multiplying by zero clears the other rows, so our switches have picked out row B. Here, zero, one, zero means one tally in the middle column and none in the others.",
  'Turn tallies into chances: divide by the row total. Row b has 1 tally, all for an: 100%.':
    "To turn tallies into chances, we divide each one by its row's total. Row B has just one tally, and it's for A-N, so after B, A-N gets one hundred percent.",
  'What comes after “an”?':
    "Now look at row A-N. Going by its tallies, what comes after A-N?",
  'Row an has two tallies, one for an and one for a. So 50% each.':
    "Row A-N has two tallies, one for A-N and one for A. Each is one out of two, so they get fifty percent each.",
  'Right. Row an has two tallies, one for an and one for a. So 50% each.':
    "That's right, row A-N has two tallies, one for A-N and one for A. Each is one out of two, so they get fifty percent each.",
  'Not quite. Row an has two tallies, one for an and one for a. So 50% each.':
    "Not quite, A-N was followed by both. Its row has two tallies, one for A-N and one for A, so each is one out of two, or fifty percent.",
  'And after a? Nothing: it’s the last piece, and we added no end marker. 0 ÷ 0 has no answer.':
    "And after A? Nothing ever came, because it's the last piece and we didn't add a marker for the end of the word. Zero tallies divided by a total of zero has no answer, so that row shows a question mark.",
  'Counting gives chances wherever we have tallies. Next: a model that learns its numbers instead of counting them.':
    "So counting gives us chances, but only where we have tallies. Next, we'll set up a model that doesn't count but learns its numbers instead.",

  // ---------- scores ----------
  'Counting pairs works, even on huge texts. Longer stretches rarely repeat, so counts run out. Models learn numbers instead.':
    "Counting pairs works even on large collections of text. But the further back we look, the more likely we are to meet a sequence we've never seen. How else could we make a guess?",
  'Make a second table with the same rows and columns. Each cell is a score: a knob that training can turn.':
    "Next to the tallies, we make a second table with the same rows and columns. Each cell holds a score, which you can think of as a knob that training can turn up or down to make the guesses better.",
  'We want to watch it learn from nothing. What should the knobs start at?':
    "We're starting from scratch, so what would you choose as the first value for the scores in this table?",
  'We choose 0 for every knob. Equal scores mean no favourite.':
    "We set every knob to zero. When all the scores in a row are equal, no next piece is favoured over another, so the model starts with no opinion.",
  'Copying the counts would skip the learning we want to watch. We choose 0 for every knob. Equal scores mean no favourite.':
    "Copying the tallies would give some pieces a head start. We'll set every score to zero so all three pieces start on equal terms.",
  'Right. We choose 0 for every knob. Equal scores mean no favourite.':
    "That's right, we set every knob to the same value, zero, and equal scores mean no next piece is favoured yet.",
  'Big models often start with small random numbers. Here, simpler: We choose 0 for every knob. Equal scores mean no favourite.':
    "Big models often do start with small random numbers, but here we keep it simpler and set every knob to zero. Equal scores mean no next piece is favoured yet.",
  'Keep the tallies on the left to compare with later. The knobs on the right are where the model starts.':
    "We'll keep the tallies on the left so we can compare later. The knobs on the right are the model's starting point, before it has learned anything.",
  'Row b of the knobs: 0, 0, 0. How do knobs become chances? Next film.':
    "Row B of the knobs reads zero, zero, zero, and these are scores, not chances. How do we turn them into chances? That's the next film.",

  // ---------- softmax ----------
  'Take the knobs for what comes after b: 0, 0, 0. We need chances that add up to 100%.':
    "Here's row B on its own, with three knobs, one for each piece that could come after B, all at zero. We need to turn them into chances that add up to one hundred percent.",
  'For counts we divided by the row total. Try that here: 0 ÷ 0.':
    "With the tallies, we divided each one by its row total, so let's try that on the scores. That gives zero divided by zero.",
  'Dividing by zero has no answer. We met that in the empty row for a. Here even row b has a total of 0.':
    "But dividing by zero has no answer. We hit the same wall in the empty row for A, and now even row B adds up to zero, so the old trick fails.",
  'Scores can also be negative. Try −1, 0 and 2. Their total is 1.':
    "There's a second problem, because knobs can be turned below zero. Let's test the rule on minus one, zero and two, values we picked just for this test, which add up to one.",
  'That gives −100%, 0% and 200%.':
    "Dividing each by that total of one gives minus one hundred percent, zero percent, and two hundred percent.",
  'Can a chance be −100% or 200%?':
    "Do you think a chance can be minus one hundred percent, or two hundred percent?",
  'A chance has to be between 0% and 100%. So first, make every score a positive amount.':
    "It can't. A chance has to land between zero and one hundred percent, and here the negative score drags the total down, which is how another one ends up over a hundred. So first, we turn every score into a positive amount.",
  'Right. A chance has to be between 0% and 100%. So first, make every score a positive amount.':
    "That's right, it can't. A chance has to land between zero and one hundred percent, and the negative score drags the total down, which pushes another one over a hundred. So first, we turn every score into a positive amount.",
  'Not quite. A chance has to be between 0% and 100%. So first, make every score a positive amount.':
    "Not quite, it can't. A chance has to land between zero and one hundred percent, because nothing can happen less than never, or more than always. So first, we turn every score into a positive amount.",
  'Use e to the power of the score (e ≈ 2.718). Every result is positive, and a bigger score stays bigger.':
    "We raise E, about two point seven one eight, to the power of each score. That gives about zero point three seven, exactly one, and about seven point three nine, all positive and still in order.",
  'Now divide each amount by their total, 8.76. The chances add up to 100%.':
    "Now we divide each amount by their total, about eight point seven six. That gives four point two, eleven point four and eighty-four point four percent, which together make one hundred percent.",
  'Back to our real knobs: 0, 0, 0. e⁰ = 1 for each, total 3, so each chance is 1 ÷ 3.':
    "Back to our real knobs, all at zero. E to the power of zero is one, as it is for any nonzero number. That makes a total of three, so each chance is one divided by three.",
  'Equal knobs, equal chances: exactly ⅓ each, shown as 33.3%. That’s the model’s first guess for what comes after b.':
    "This way of turning scores into chances is called softmax. Our three equal scores give one third each, shown as thirty-three point three percent, and that's our first prediction after B.",

  // ---------- loss ----------
  'The text tells us what really came after b: an.':
    "Now we check that guess. Our word tells us what really came after B, and it was A-N.",
  'The model gave an a 33.3% chance. We want one number that says how bad that guess was.':
    "The model gave A-N only a one-in-three chance, thirty-three point three percent. We want a single number that says how bad that guess was, where bigger means worse.",
  'Simplest idea: 100% minus the chance. Here’s that for a few guesses.':
    "The simplest idea is to subtract the chance of the right answer from one. A chance of ninety percent is zero point nine, for example, so the penalty would be zero point one.",
  '1% and 0.01% get almost the same penalty: 0.99 and 0.9999. Yet the second gave the truth a hundred times less chance.':
    "Compare the last two rows. Going from one percent down to zero point zero one percent leaves just a hundredth of the original chance, yet the penalty barely changes.",
  'Log loss fixes that. Penalty = −ln(chance). The less chance the truth got, the more it costs, without limit.':
    "Log loss uses the negative natural log of the chance instead. With it, those two guesses cost about four point six and nine point two, and the penalty can grow without limit.",
  'What penalty does a 100% guess on the right answer get?':
    "Now imagine a perfect guess, with one hundred percent on the right answer. What penalty does it get?",
  '−ln(1) = 0. Being sure of the truth costs nothing.':
    "It gets zero. One hundred percent is a chance of one, and the log of one is zero, so being completely sure of the truth costs nothing.",
  'Right. −ln(1) = 0. Being sure of the truth costs nothing.':
    "That's right, zero. One hundred percent is a chance of one, and the log of one is zero, so being completely sure of the truth costs nothing.",
  'Not quite. −ln(1) = 0. Being sure of the truth costs nothing.':
    "Not quite, it's zero. One hundred percent is a chance of one, and the log of one is zero, so being completely sure of the truth costs nothing.",
  'Our guess gave an 33.3%, so the penalty is 1.10. Training will try to shrink this number.':
    "Our model gave A-N one third, so its penalty is about one point one zero, and that's the number training will try to shrink.",

  // ---------- slope ----------
  'All three scores in row b affect the penalty. Test just one: b → an. It’s 0 now, and the penalty is 1.10.':
    "All three knobs in row B change the penalty, because they all feed into the chances. Let's test just one of them, the score for A-N after B. Right now it's zero, and the penalty is one point one zero.",
  'Test it: raise that score a little, to 0.1, and work everything out again.':
    "We turn that knob up a little, to zero point one, and redo the whole calculation, from amounts to chances to penalty. The chance of A-N rises to thirty-five point six percent.",
  'The penalty fell from 1.10 to 1.03. Raising this knob helps.':
    "The penalty started at about one point one zero, and after the test step it's about one point zero three.",
  'How steep is it? The penalty fell 0.066 over a step of 0.1: about −0.66 on average.':
    "Here we need the extra decimal places. The penalty fell by about zero point zero six six, and dividing that by the score change of zero point one gives an average slope of about minus zero point six six.",
  'Back at 0 there’s an exact shortcut: the chance the right answer got, minus 1. ⅓ − 1 = −⅔.':
    "For this combination of softmax and log loss, there's a shortcut for the exact slope at zero. We take the chance of the right answer and subtract one, and one third minus one is minus two thirds.",
  'The slope is negative. To lower the penalty, should the score go up or down?':
    "The slope is negative. If we want a smaller penalty, should this score go up, or down?",
  'Up. A negative slope means: as the score rises, the penalty falls.':
    "It should go up. A negative slope means the two move in opposite directions, so as the score rises, the penalty falls, exactly as our test step showed.",
  'Right. Up. A negative slope means: as the score rises, the penalty falls.':
    "That's right, up. A negative slope means the two move in opposite directions, so as the score rises, the penalty falls, exactly as our test step showed.",
  'Not quite. Up. A negative slope means: as the score rises, the penalty falls.':
    "Not quite, it should go up. A negative slope means the two move in opposite directions, so as the score rises, the penalty falls, exactly as our test step showed.",
  'Now we know which way to turn the knob, and how steep the hill is right where we stand.':
    "So the slope tells us two things, which way to turn the knob and how steep the penalty's hill is right where we stand. Move somewhere else, and the steepness can change.",

  // ---------- step ----------
  'Freeze the other two knobs at 0. Here’s the penalty for every setting of b → an. At 0 it’s 1.10.':
    "We hold the other two scores at zero. Moving right raises the score for A-N after B, and the height of the curve gives the penalty, which is about one point one zero at our starting score of zero.",
  'At 0 the slope is −⅔: the curve runs downhill to the right.':
    "At zero, the slope is minus two thirds, and the dashed line shows it, with the curve heading downhill as we move to the right.",
  'We choose a learning rate: 0.9. It multiplies the slope to decide how far we move.':
    "How far should we move? We pick a learning rate, here zero point nine because it keeps the arithmetic tidy, and multiplying it by the slope sets the size of our step.",
  'New score = old score − learning rate × slope. 0 − 0.9 × (−⅔) = 0.6.':
    "The new score is the old score minus the learning rate times the slope. Zero minus zero point nine times negative two thirds gives zero point six. Subtracting a negative number raises the score.",
  'Take the step. What happens to the chance of an?':
    "If we set the score to zero point six, what happens to the chance of A-N?",
  'It rises from 33.3% to 47.7%. The penalty falls from 1.10 to 0.74.':
    "It goes up, from thirty-three point three to forty-seven point seven percent, while the penalty drops from one point one zero to zero point seven four. After one step, the guess is already better.",
  'Right. It rises from 33.3% to 47.7%. The penalty falls from 1.10 to 0.74.':
    "That's right, it goes up, from thirty-three point three to forty-seven point seven percent, and the penalty drops from one point one zero to zero point seven four.",
  'Not quite. It rises from 33.3% to 47.7%. The penalty falls from 1.10 to 0.74.':
    "Not quite, it goes up, to forty-seven point seven percent. A bigger score makes a bigger amount, so A-N takes a bigger share of the total, and the penalty drops to zero point seven four.",
  'This curve keeps going down. On curves with a dip, too big a step can jump past the bottom. Too small, and training crawls.':
    "This particular curve just keeps going down, but many penalty curves have a dip, a lowest point. On those, a step that's too big can jump right past the bottom, and a step that's too small makes training crawl.",
  'We changed one knob for one example. Training starts over and moves every knob using all the examples together.':
    "We used one example to adjust one knob. Next we'll start over and use all three examples to work out a step for each knob.",

  // ---------- train ----------
  'Start over: all nine knobs back at 0. This time every knob learns from all three pairs at once.':
    "We reset all nine knobs to zero, and this time we'll judge the model by how well it predicts the next piece across all three pairs together.",
  'Left: chances from the tallies. Right: the model’s chances. Every knob is 0, so everything is 33.3%.':
    "On the left are the chances we got by counting, and on the right are the model's. With every knob at zero, each one is a third, or thirty-three point three percent.",
  'Each pass: guess all three pairs, average their penalties, and step every knob against its slope with rate 0.9.':
    "Each pass predicts the second piece of every pair from the first, averages the three penalties, and finds each knob's slope for that average. The step uses the same learning rate of zero point nine.",
  'Pass 1. Row b leans toward an. Row an leans toward an and a equally.':
    "After one pass, row B already leans toward A-N, at about forty percent. Row A-N leans toward A-N and A equally, because each followed it once.",
  'Keep repeating. Watch the chances settle.':
    "Watch the predictions on the right. How close do they get to the percentages on the left?",
  'Pass 50. After b: an at 95.2%. After an: an and a at about 49% each.':
    "After fifty passes, the model gives A-N a ninety-five point two percent chance after B. After A-N, it splits almost evenly, with about forty-nine percent each for A-N and A.",
  'Row a never had anything after it. What happened to its chances?':
    "Now look at row A. Nothing ever came after A in our word, so what do you think training did to that row?",
  'Nothing ever came after a, so no penalty ever touched that row. It stays at 33.3% each.':
    "Training left it alone. Since no pair ever started with A, no penalty ever depended on that row, so its slopes stayed at zero and its knobs never moved. It stays at a third each.",
  'Not quite. Nothing ever came after a, so no penalty ever touched that row. It stays at 33.3% each.':
    "Not quite. Since no pair ever started with A, no penalty ever depended on that row, so its slopes stayed at zero and its knobs never moved. It stays at a third each.",
  'Right. Nothing ever came after a, so no penalty ever touched that row. It stays at 33.3% each.':
    "That's right. Since no pair ever started with A, no penalty ever depended on that row, so its slopes stayed at zero and its knobs never moved. It stays at a third each.",
  'Nobody told the model to count. Shrinking the penalty brought its chances close to the shares in the tallies.':
    "Notice that nobody told the model to count. It only tried to shrink its penalty, and that alone pulled its chances close to the shares we got by counting.",
  'Large language models train with the same loop: guess, penalty, slopes, step. They have billions of knobs and use far more context.':
    "Large language models train with this same loop of guessing, measuring the penalty, finding the slopes and taking a step. They just have far more knobs, often billions, and they look much further back than one piece.",
})
