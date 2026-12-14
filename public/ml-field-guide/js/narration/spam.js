// Narration for the Is this message spam? chain. Keys are the exact on-screen caption (or question) text.
Guide.narrate({
  'Five short example messages, like the ones on your phone.':
    'Here are five short messages, the kind you might get on your phone.',
  'Each one carries a label: spam or not spam. Usually a person marks them. These labelled examples are what we learn from.':
    'Each label tells us whether an example is spam. The program can learn from these labels and the words in the messages.',
  'Goal: a program that marks new messages by itself. It can’t understand words, but it can count them.':
    'We want the program to label new messages on its own, and our filter will use word counts as clues about which label to choose.',
  'As in the language model, first cut the text into tokens. Here, one token per word.':
    'As in the language model, the first step is to cut the text into tokens. This time, each token is simply a whole word.',
  '“Win” and “win” should count as the same word, so make everything lower case and drop the punctuation.':
    'If we counted words exactly as written, a capital W would give "win" its own separate entry. So we make everything lowercase and remove the punctuation, and both versions count together.',
  'Which word shows up in both spam and not-spam messages?':
    'Look through the cleaned-up words. Which one shows up in both the spam and the not-spam messages?',
  '“now” is on both sides. “win” shows up only in spam, “lunch” only in not spam.':
    'The word "now" appears on both sides, while "win" turns up only in spam and "lunch" only in messages that are not spam.',
  'Right. “now” is on both sides. “win” shows up only in spam, “lunch” only in not spam.':
    'That\'s right, the word "now" appears on both sides, while "win" turns up only in spam and "lunch" only in messages that are not spam.',
  'Not quite. “now” is on both sides. “win” shows up only in spam, “lunch” only in not spam.':
    'Not quite, it\'s the word "now" that appears on both sides, while "win" turns up only in spam and "lunch" only in messages that are not spam.',
  'Only “now” appears on both sides. Does it appear equally often on each? Next: count the words.':
    'So "now" is the only word on both sides, but is it just as common in each? To find out, we count.',
  'To compare words, list each different word once. Eight different words in all.':
    'To compare words, we first list every different word just once. Across all five messages, there are eight different words.',
  'Two columns, one per label. Each cell will count how often that word appears in that kind of message.':
    'Next to the list we add two columns, one for spam and one for not spam, and each cell counts how many times that word appeared in that kind of message.',
  'First spam message: win, cash, now. One tally each in the spam column.':
    'The first spam message says "win", "cash" and "now", so each of those words gets one tally in the spam column.',
  'Second spam message: win, big, now. “win” and “now” go up to 2.':
    'The second spam message says "win", "big" and "now", so "big" gets its first tally, and "win" and "now" each go up to two.',
  'Now the three not-spam messages. What will “now” get in the not-spam column?':
    'Next come the three messages that aren\'t spam. How many tallies do you think "now" will get in the not-spam column?',
  'Just 1: only “Lunch now?” says it. Cells no word landed in stay at 0.':
    'Just one, since only "Lunch now?" contains it out of those three messages. Any cell that no word landed in stays at zero.',
  'Right. Just 1: only “Lunch now?” says it. Cells no word landed in stay at 0.':
    'That\'s right, just one, since only "Lunch now?" contains it out of those three messages. Any cell that no word landed in stays at zero.',
  'Not quite. Just 1: only “Lunch now?” says it. Cells no word landed in stay at 0.':
    'Not quite, it\'s just one, since only "Lunch now?" contains it out of those three messages. Any cell that no word landed in stays at zero.',
  'Add up each column: the spam messages hold 6 words, the not-spam ones 7.':
    'When we add up each column, the two spam messages hold six words in total and the other three hold seven.',
  '“win” only in spam, “lunch” only in not spam, “now” on both sides. The table already leans.':
    'In these examples, "win" appears only in spam and "lunch" only in the other messages. The word "now" appears in both columns, twice in spam and once in the other column.',
  'But 2 out of 6 words is not the same as 2 out of 60. Next: turn counts into chances.':
    'But raw counts can mislead, because two out of six words is a lot, while two out of sixty would be much less. So next we turn counts into chances.',
  'Divide each count by its column’s total. In spam, 2 of the 6 words are “win”: 33.3%.':
    'Now we divide each count by the total in its column. In spam, "win" takes two of the six word positions, which is about thirty-three point three percent.',
  'Read it like this: pick a random word from the spam messages, and there’s a 33.3% chance it’s “win”.':
    'Imagine picking one of those six positions at random. Two contain "win", so the chance of picking "win" is exactly one in three.',
  'A new spam message says “lunch”. What chance does the spam column give that?':
    'Now suppose a new spam message contains the word "lunch". What chance does the spam column give that word?',
  '0%. From just two spam messages, the table concludes spam can never say “lunch”.':
    'It gives zero percent. "Lunch" never appeared in our two spam messages, so the table decides spam can never contain it, which is a big conclusion from very little data.',
  'Right. 0%. From just two spam messages, the table concludes spam can never say “lunch”.':
    'That\'s right, zero percent. "Lunch" never appeared in our two spam messages, so the table decides spam can never contain it, which is a big conclusion from very little data.',
  'Not quite. 0%. From just two spam messages, the table concludes spam can never say “lunch”.':
    'Not quite, it gives zero percent. "Lunch" never appeared in our two spam messages, so the table decides spam can never contain it, which is a big conclusion from very little data.',
  'Later, a message’s score multiplies its words’ chances. One 0, and the whole product is 0.':
    'Later, a message\'s score will multiply its words\' chances together. So if we score "win cash lunch" as spam, that single zero makes the whole product zero, however spammy the other words are.',
  'Spam never had “lunch”, and not spam never had “win”. Both scores are 0, so there’s nothing to compare. Unseen isn’t impossible.':
    'In the other column, "win" and "cash" both have zero chance, so both scores are zero. But a word can be missing from our few examples and still turn up in a new message.',
  'Fix: pretend every word turned up once more in each column. Add 1 to every count.':
    'The fix is to give each word on our list one extra tally in each column, so every count on the list stays above zero.',
  'Spam had 6 words. One extra for each of the 8 words on the list: what is the new total?':
    'The spam column held six words, and we just added one pretend sighting for each of the eight words on the list. So what\'s the new total?',
  '6 + 8 = 14. Not spam: 7 + 8 = 15.':
    'Six plus eight is fourteen. The not-spam column grows the same way, so seven plus eight makes fifteen.',
  'Right. 6 + 8 = 14. Not spam: 7 + 8 = 15.':
    'That\'s right, six plus eight is fourteen. The not-spam column grows the same way, so seven plus eight makes fifteen.',
  'Not quite. 6 + 8 = 14. Not spam: 7 + 8 = 15.':
    'Not quite, it\'s six plus eight, which is fourteen. The not-spam column grows the same way, so seven plus eight makes fifteen.',
  'Divide again. Pick a random word from spam now, and the chance it’s “lunch” is 1 in 14: 7.1%.':
    'Then we divide by the new totals. For "lunch" in spam, that\'s one added tally out of fourteen, which gives the model an estimate of about seven point one percent.',
  'Frequent words still get more. Every word on the list now has a small chance in both columns, instead of zero.':
    'Words we saw more often still get bigger chances. But now every word on the list has at least a small chance in both columns.',
  'One more ingredient. Before reading a single word, how likely is a message to be spam?':
    'We need one more ingredient. Before we read a single word, how likely is a message to be spam at all?',
  'If we go by the share of spam in our five messages, what’s our estimate before reading a new one?':
    'If we go by our five marked messages, what\'s our estimate that a new one is spam, before we\'ve read it?',
  '2 of the 5 messages are spam: 40%. The other 3 of 5 are not: 60%.':
    'Two of the five messages are spam, which makes forty percent, and the other three, sixty percent, are not.',
  'Right. 2 of the 5 messages are spam: 40%. The other 3 of 5 are not: 60%.':
    'That\'s right, it\'s forty percent, since two of the five messages are spam, and the other three, sixty percent, are not.',
  'Not quite. 2 of the 5 messages are spam: 40%. The other 3 of 5 are not: 60%.':
    'Not quite, it\'s forty percent, since two of the five messages are spam, and the other three, sixty percent, are not.',
  'That’s each label’s head start, before any word is read.':
    'Think of these as each label\'s head start, where each side begins before any word has a say.',
  'If 99 of every 100 messages were fine, it should take strong word evidence to call one spam. The head start does that.':
    'Imagine ninety-nine out of every hundred messages were genuine. Then the filter would start strongly in favor of genuine mail, and the words would need to give strong evidence to outweigh that lead.',
  'Ours comes from just 5 messages. A real filter estimates it from much more mail like the mail it will see.':
    'Five messages give us very little to go on. We\'d want many more, with a similar share of spam to the messages the filter will actually see.',
  'Two ingredients ready: a head start per label, a chance per word. Next: score a new message.':
    'Now both ingredients are ready, with a head start for each label and a chance for each word. Next we use them to score a new message.',
  'A new message arrives: “Big cash now!” Spam or not?':
    'A new message comes in, saying "Big cash now!" Is it spam or not?',
  'Split and clean it, as before: big, cash, now.':
    'First comes the same cleanup as before. We split it into words, make them lowercase and drop the punctuation, which leaves "big", "cash" and "now".',
  'Each label starts from its head start: 40% for spam, 60% for not spam.':
    'Each label begins at its head start, forty percent for spam and sixty percent for not spam.',
  'Then multiply in the chance of each word from the spam column.':
    'For spam, we start with forty percent and multiply by the spam column\'s chance for each word. That\'s about fourteen point three percent each for "big" and "cash", and twenty-one point four percent for "now".',
  'Same for not spam, with that column’s chances.':
    'For the other label, we start with sixty percent and multiply by about six point seven percent each for "big" and "cash", and thirteen point three percent for "now".',
  'Would “now cash big” get a different score?':
    'Suppose the same words came in a different order, like "now cash big". Would the score change?',
  'The same. Each label uses one chance per word, wherever the word appears, so order can’t matter.':
    'It stays the same. Each word brings one chance per label, wherever it sits in the message, and multiplying the same numbers in another order gives the same result, so order can\'t matter.',
  'Right. The same. Each label uses one chance per word, wherever the word appears, so order can’t matter.':
    'That\'s right, it stays the same. Each word brings one chance per label, wherever it sits in the message, and multiplying the same numbers in another order gives the same result, so order can\'t matter.',
  'Not quite. The same. Each label uses one chance per word, wherever the word appears, so order can’t matter.':
    'Not quite, it stays the same. Each word brings one chance per label, wherever it sits in the message, and multiplying the same numbers in another order gives the same result, so order can\'t matter.',
  'Real words hang together, even within spam. Treating each word as a separate draw is the naive part. It still often works well.':
    'In real messages, words hang together, so one word makes certain others more likely, even within spam. Treating each word as its own separate draw ignores that. That\'s the naive part, and it still often works well.',
  'Multiplying the exact fractions gives about 0.175% vs 0.0356%. Each word shrinks both. Only the comparison matters.':
    'Using the exact fractions gives about zero point one seven five percent for spam and zero point zero three five six percent for the other label. Both scores are tiny because each word multiplies them by a fraction.',
  'Each label’s share of the total: spam gets 83.1%. Not spam gets the rest.':
    'Add the two scores, then divide the spam score by that total. Spam gets about eighty-three point one percent of it, and that\'s the model\'s estimate for this message.',
  'The model estimates 83.1% spam. It can be wrong: we never checked how often scores like this are right. Should we hide it?':
    'If we collected messages with scores like this, how many would really be spam? We haven\'t checked that yet, so should we hide this one?',
  'Put the model’s 83.1% estimate on a scale from 0% to 100%. Is that enough to hide the message?':
    'Place that eighty-three point one percent on a scale from zero to a hundred percent. Is it high enough to hide the message?',
  'We need a line: above it, the spam folder. Start at 50%. Above that, our model thinks spam is the likelier label.':
    'We need a cut-off line, and anything above it goes to the spam folder. We\'ll start at fifty percent, because above that, the model thinks spam is the more likely label.',
  'A friend writes: “Big win! Lunch now?”':
    'Now a friend sends you a message that says "Big win! Lunch now?"',
  'Where will the filter put it?':
    'Where will the filter put your friend\'s message, in the inbox or the spam folder?',
  'Same table, same recipe, exact fractions: 72.5% spam.':
    'Using the same table, we multiply the chances for all four words into each label\'s starting score, and with unrounded values spam gets about seventy-two point five percent of the total.',
  'Right. Same table, same recipe, exact fractions: 72.5% spam.':
    'That\'s right, using the same table, we multiply the chances for all four words into each label\'s starting score, and with unrounded values spam gets about seventy-two point five percent of the total.',
  'Not quite. Same table, same recipe, exact fractions: 72.5% spam.':
    'Not quite, using the same table, we multiply the chances for all four words into each label\'s starting score, and with unrounded values spam gets about seventy-two point five percent of the total.',
  'That’s over the 50% line, so a friend’s message lands in the spam folder.':
    'Seventy-two point five is over the fifty percent line, so your friend\'s lunch invitation lands in the spam folder.',
  '“big” and “win” only ever came up in spam. The filter counts words. It has no idea what the friend meant.':
    'In our examples, "big" and "win" only ever came up in spam, so they push hard toward spam. The filter just counts words, and it has no idea what your friend meant.',
  'Where should the line go so the friend gets through, but “Big cash now!” is still caught?':
    'Where should the line go so your friend\'s message gets through, but "Big cash now!" is still caught?',
  '80% sits between 72.5% and 83.1%. The friend reaches the inbox; the other stays in spam.':
    'Eighty percent sits between the friend\'s seventy-two point five and the other message\'s eighty-three point one, so the friend reaches the inbox and "Big cash now!" stays in spam.',
  'Right. 80% sits between 72.5% and 83.1%. The friend reaches the inbox; the other stays in spam.':
    'That\'s right, eighty percent sits between the friend\'s seventy-two point five and the other message\'s eighty-three point one, so the friend reaches the inbox and "Big cash now!" stays in spam.',
  'Not quite. 80% sits between 72.5% and 83.1%. The friend reaches the inbox; the other stays in spam.':
    'Not quite, it\'s eighty percent, which sits between the friend\'s seventy-two point five and the other message\'s eighty-three point one, so the friend reaches the inbox and "Big cash now!" stays in spam.',
  'The price: spam scoring over 50% and up to 80% now reaches the inbox too. Raising the line hides fewer good messages, misses more spam.':
    'Messages scoring above fifty percent and up to eighty percent now reach the inbox. That can save genuine messages like your friend\'s, but it can also let more spam through.',
  'Where to put it depends on which mistake costs more. A missed spam is annoying; a lost message can matter more.':
    'So where should the line go? It depends on which mistake costs more. A spam message that slips through is annoying, but a lost message from a friend can matter more.',
})
