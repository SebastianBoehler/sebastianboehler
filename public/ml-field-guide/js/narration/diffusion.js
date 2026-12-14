// Narration for the "How does noise become a picture?" chain. Keys are the exact on-screen caption (or question) text.
Guide.narrate({
  // ---------- dif-mix ----------
  'How could we teach a machine to clear up a picture? First we need a way to mess one up.':
    "How could we teach a machine to clean up a noisy picture? It needs messy pictures to practise on, ones where we know the answer, so first we mess one up on purpose.",
  'Keep the cross. Beside it, draw a random number for each square. This jumble is noise.':
    "Here's a cross, where each square holds an amount of ink. Beside it we draw one random number for each square, some positive and some negative, and that random grid is called noise.",
  'Mix matching squares. Start with the whole picture and no noise.':
    "Match each square in the cross with the same square in the noise. At first we multiply the picture by one and the noise by zero, so we see just the cross.",
  'Turn the picture down a little and the noise up. Watch the top left corner.':
    "Next comes zero point nine six times the picture plus zero point two eight times the noise. Watch the top left corner, where the cross has no ink, so any change there comes from the noise.",
  'Square each amount. We chose them so the squares add up to one, which keeps the overall spread of values steady.':
    "This time the multipliers are zero point eight and zero point six. If we square them and add, zero point six four plus zero point three six makes one, and that's how we choose how much noise to mix in.",
  'Now the noise has a larger multiplier than the picture.':
    "Then the multipliers switch places, so the picture gets zero point six and the noise gets zero point eight.",
  'Only a faint trace of the cross is left in the numbers.':
    "At zero point two eight picture and zero point nine six noise, the cross is hard to see, but it's still in the numbers, just faint.",
  'If the picture amount falls to zero, what stays?':
    "Suppose the picture amount drops all the way to zero. What's left in the grid then?",
  'Not quite. The last grid now matches the noise exactly. Any picture would give this result with this noise.':
    "Not quite, because with zero times the picture and one times the noise, no trace of the cross is left. The last grid is exactly the noise we drew, and any picture mixed with this noise would end up here.",
  'Right. The last grid now matches the noise exactly. Any picture would give this result with this noise.':
    "That's right, with zero times the picture and one times the noise, the last grid is exactly the noise we drew. Any picture mixed with this noise would end up here.",
  'The last grid now matches the noise exactly. Any picture would give this result with this noise.':
    "With zero times the picture and one times the noise, the last grid is exactly the noise we drew. Any picture mixed with this noise would end up here.",

  // ---------- dif-guess ----------
  'Go back to a step where some of the cross still shows. We know exactly what we mixed in.':
    "Let's go back to step two, where the cross still shows through. We did the mixing ourselves, so we know both ingredients, the picture and the noise.",
  'Give the machine just the mix and the step number. Hide both ingredients.':
    "Then we hide both ingredients, so the machine only gets the mixed grid and the number of the step it came from.",
  'Look at the centre square. How much noise did we draw for it before multiplying?':
    "Look at the centre square, where the mixed value is about zero point eight six. What noise number did we draw for this square before we scaled it down?",
  'The machine can use the whole grid to guess. Let’s try a made-up answer for the centre.':
    "A real machine can use the whole grid to make its guess, but for now we'll just try a made-up answer for the centre, zero point five.",
  'Now uncover the noise we saved. We can check the guess without asking anyone to label the picture.':
    "Time to reveal the noise we saved. For the centre we drew about zero point one, and because we made the mess ourselves, we can check the guess without anyone labelling anything.",
  'How do we stop opposite misses from cancelling out?':
    "Some guesses miss high and some miss low, so how do we stop those opposite misses from cancelling each other out?",
  'Not quite. Square the difference, so misses in either direction count. This is the cost for one square.':
    "Not quite, we square the difference. Our guess of zero point five was about zero point four too high, so squaring gives a cost of about zero point one six, and a miss just as far below would cost the same.",
  'Right. Square the difference, so misses in either direction count. This is the cost for one square.':
    "That's right. Our guess of zero point five was about zero point four too high, so squaring the difference gives a cost of about zero point one six, and a miss just as far below would cost the same.",
  'Square the difference, so misses in either direction count. This is the cost for one square.':
    "Our guess of zero point five was about zero point four too high, so squaring the difference gives a cost of about zero point one six, and a miss just as far below would cost the same.",
  'Training repeats this across pictures and noise levels, changing the network to lower the average cost.':
    "To train a network, we'd repeat this with many pictures, noise levels and fresh noise, adjusting the weights to bring down the average cost.",

  // ---------- dif-sample ----------
  'This time we want to make a picture. Start with fresh noise. There’s no original hidden in it.':
    "This time we flip the job around and make a picture, starting from brand new noise. Nothing was mixed into it, so there's no original to recover.",
  'We have just a cross, a ring and a bar. We can calculate the best guess for squared error.':
    "Our whole collection is just three pictures, a cross, a ring and a bar. With so few, we can work out the best clean guess for squared error exactly, instead of training a network to estimate it.",
  'There’s no clue yet. The guess blends all three. At this step the noise is the entire grid on the left.':
    "Pure noise gives no clue which picture we're heading for, so the clean guess on the right blends all three. At this step, the noise is simply the whole grid on the left.",
  'Mix a little of the clean guess into the noise. That gives the next grid on the left.':
    "For one step, we take zero point two eight times the clean guess plus zero point nine six times the noise, and that makes the next grid on the left, with a little less noise.",
  'Now that the grid has changed, which guess should we use?':
    "The grid on the left just changed, so should we keep the old clean guess, or make a new one?",
  'Not quite. Guess the noise again. Subtract its share and undo the picture scaling to get a new clean guess.':
    "Not quite, we make a fresh guess for the new grid. To get the clean picture from a noise estimate, we subtract the estimated noise contribution and divide by the picture multiplier.",
  'Right. Guess the noise again. Subtract its share and undo the picture scaling to get a new clean guess.':
    "That's right, we make a fresh guess for the new grid. To get the clean picture from a noise estimate, we subtract the estimated noise contribution and divide by the picture multiplier.",
  'Guess the noise again. Subtract its share and undo the picture scaling to get a new clean guess.':
    "We make a fresh guess for the new grid. To get the clean picture from a noise estimate, we subtract the estimated noise contribution and divide by the picture multiplier.",
  'Remix with less noise. Each time the left grid changes, the clean guess on the right follows.':
    "We remix again with less noise. Every time the left grid changes, we guess again, so the picture on the right keeps updating.",
  'The guess on the right is losing the bar along the bottom.':
    "Look at the bottom corners on the right. Only the bar had ink there, and as they fade, the bar is losing its share of the guess.",
  'The top of the ring fills in as we turn the noise down.':
    "As the noise goes down, the ring takes over the guess, and its top edge fills in.",
  'At the last step we keep just the clean guess. This draw gave us a ring.':
    "For the last mix we set the noise multiplier to zero and keep just the latest clean guess, and this time it looks like a ring.",

  // ---------- dif-jump ----------
  'Keep the ring we made. Could we get it in one jump from the same starting noise?':
    "Here's the ring we built in small steps, next to the noise we started from. Could we have got there in a single jump?",
  'Here are all the originals we could have used in training. Each gets the same chance.':
    "These are all the pictures we could have trained on, the cross, the ring and the bar. Before we see any clue, each one is equally likely.",
  'Which original does pure noise favour?':
    "Does the starting noise favor any one of these pictures?",
  'Not quite. They’re still tied. With no clues, which clean guess costs least on average?':
    "Not quite, pure noise holds no clue about the picture, so all three are still tied at one third. With no clues at all, which single clean guess would cost the least on average?",
  'Right. They’re still tied. With no clues, which clean guess costs least on average?':
    "That's right, pure noise holds no clue, so all three are still tied at one third. With no clues at all, which single clean guess would cost the least on average?",
  'They’re still tied. With no clues, which clean guess costs least on average?':
    "Pure noise holds no clue, so all three are still tied at one third. With no clues at all, which single clean guess would cost the least on average?",
  'Take the centre. Only the cross has ink there. The best guess under squared error is one third ink.':
    "Take the centre square. Only the cross has ink there, so it's full ink one time in three, and for squared error the best guess is the average, one third ink.",
  'Average every square the same way. All three outlines end up in the same picture.':
    "Average each square this way and you can see all three outlines at once. That's what a single guess from pure noise gives us under squared error.",
  'Small steps kept some of the random pattern. That let later guesses favour one shape.':
    "Small steps worked differently. Each step kept part of the random pattern, and that pattern let later guesses lean toward one shape.",
  'How does a noisy grid give one shape more of a say?':
    "So how does a noisy grid give one shape more say than the others?",

  // ---------- dif-map ----------
  'Keep just two squares from each original. Read the centre first, then the marked square near the top.':
    "To see this, we keep just two squares from each picture, first the centre square and then the marked square near the top.",
  'Write down their ink amounts. A dark square gives one, a pale square gives zero.':
    "Write down how much ink each one holds. The cross gives one and zero, the ring gives zero and one, and the bar gives zero and zero.",
  'Now each picture is a dot. The centre square sets how far right. The other sets how far up.':
    "Each picture now becomes a dot on a map, where the centre square says how far right it sits and the top square says how far up.",
  'Undo the picture scaling so that only noise shifts the dot. Try this noisy pair in blue.':
    "If we divide the mix by the picture multiplier, the picture is back at full strength with noise added on top. Here's a test point we chose, at zero point nine two across and zero point six two up.",
  'Which clean dot is nearest to the blue one?':
    "Which of the three clean dots is closest to the blue one?",
  'Right. The cross is closest. Give closer dots higher scores. Softmax turns these scores into chances.':
    "That's right, the cross is closest. We give closer dots higher scores, and a step called softmax turns those scores into chances, about sixty-seven percent cross, twenty percent ring and thirteen percent bar.",
  'Not quite. The cross is closest. Give closer dots higher scores. Softmax turns these scores into chances.':
    "Not quite, it's the cross that's closest. We give closer dots higher scores, and a step called softmax turns those scores into chances, about sixty-seven percent cross, twenty percent ring and thirteen percent bar.",
  'The cross is closest. Give closer dots higher scores. Softmax turns these scores into chances.':
    "The cross is closest. We give closer dots higher scores, and a step called softmax turns those scores into chances, about sixty-seven percent cross, twenty percent ring and thirteen percent bar.",
  'Average the clean dots using those chances. The arrow points to that guess, between the originals.':
    "Then we average the three clean dots, weighting each by its chance. The arrow points to that average, which is our best guess, and it lands between the originals, nearest the cross.",
  'Two more noisy pairs get their own arrows. Each has a different mix of chances.':
    "Two more noisy dots get the same treatment. Each sits somewhere else, so each gets its own chances and its own arrow.",
  'Halve the noise size. Each dot slides halfway along its arrow.':
    "Halve the noise size, from zero point five to zero point two five, and each dot slides halfway along its arrow, keeping half of the noise we estimated.",
  'Work out the arrows again. With less noise, the closest picture now has much more pull.':
    "Work out new arrows from the new spots. With less noise, being close matters more, so the nearest picture pulls much harder.",
  'Halve the noise size again. Watch the dots separate.':
    "Halve the noise size again, to zero point one two five, and watch the dots drift apart, each toward its own picture.",
  'At the last step, go all the way to each new guess. Here each lands almost exactly on an original.':
    "On the last step, each dot goes all the way to its newest guess and lands almost exactly on one of the originals.",
  'With the exact best guess, every run ends on a training picture. Real networks only approximate it, so they make new ones.':
    "Our three guesses landed very close to the examples, though a guess can still blend pictures if more than one looks likely. Real networks learn from many examples and can generate pictures they've never seen.",

  // ---------- dif-prompt ----------
  'Go back to the first blue dot. Without a word, all three originals have a say.':
    "Let's go back to the first blue dot, with no word given. All three originals pull on it, mostly the cross but the ring and the bar too.",
  'Suppose each picture has a name. Ask for “cross”. Only one picture in our tiny set fits.':
    "Now suppose each picture has a name, and we ask for cross. In our tiny set, only one picture has that name, so the arrow points straight at it.",
  'Keep the dot. Ask for “ring” instead. What changes?':
    "And if we ask for a ring instead, what changes on the map?",
  'Not quite. The arrow turns. The starting dot stays put.':
    "Not quite, we're using the same noisy pair, so the dot stays put. Asking for a ring changes the clean guess, and the arrow turns toward the ring.",
  'Right. The arrow turns. The starting dot stays put.':
    "That's right, the arrow swings toward the ring and the dot stays where it is, because the word changes the guess, not the noise we started from.",
  'The arrow turns. The starting dot stays put.':
    "The arrow swings toward the ring and the dot stays where it is, because the word changes the guess, not the noise we started from.",
  'Now use all the squares again. Start two runs with identical noise and give them different words.':
    "Back to full pictures, with all twenty-five squares. We start two runs from exactly the same noise, and the left one gets the word cross while the right one gets ring.",
  'Even the first small step differs. Each word changes the clean guess we mix in.':
    "Even after the first small step the two grids differ, because each word changes the clean guess that gets mixed in.",
  'Watch the middle column of the cross emerge on the left.':
    "On the left, watch the middle column of the cross start to appear.",
  'The right grid favours ink around the edge.':
    "On the right, the ink gathers around the edge, where the ring is.",
  'Same starting noise, same steps. Only the word changed.':
    "With the same starting noise and the same steps, only the word was different.",
  'Our labels each fit just one picture. In a real model, the same words can fit many different pictures.':
    "In our toy, each word fits exactly one picture. In a real model, a word like ring fits many different pictures, and the starting noise helps decide which one you get.",
})
