// Narration for the “How does a network remember?” chain. Keys are the exact on-screen caption (or question) text.
Guide.narrate({
  // rnn-tie
  "Back to “banana”. The table counts which piece comes next. Read across a row to see the counts.":
    "Here's banana in four pieces, B, A-N, A-N and A. Pick the row for the current piece and read across to see how often each piece came next.",
  "Find the row for “an”. Both copies of “an” send us to this same row.":
    "Both A-N tickets lead to the same row. The table only looks at the current ticket, so it can't tell which copy we're on.",
  "After the first “an” comes another “an”.":
    "After the first A-N comes another A-N, which is one count in this row.",
  "After the second “an” comes “a”.":
    "After the second A-N comes the piece A, and that's the row's other count.",
  "Using just this row, which piece gets the higher chance?":
    "Going by the counts, what chances does this row give A-N and A?",
  "Not quite. Divide by the row total. “an” and “a” each get 50%.":
    "Not quite, it's a tie. We saw A-N twice, so we divide each count by two, and since A-N and A each followed once, each gets fifty percent.",
  "Right. Divide by the row total. “an” and “a” each get 50%.":
    "That's right, it's a tie. We saw A-N twice, so we divide each count by two, and since A-N and A each followed once, each gets fifty percent.",
  "Divide by the row total. “an” and “a” each get 50%.":
    "Dividing each count by the row total of two gives A-N and A fifty percent each, so it's a tie.",
  "Go back to the first “an”. The chances stay the same, even though the next piece changes.":
    "Back at the first A-N, we use the same row, so we get the same fifty-fifty chances, even though the piece that really comes next is different.",
  "We can tell the two places apart by reading from the start. Could the model keep a trace of what it read?":
    "We can tell the two copies of A-N apart, because we read the word from the start and know where we are. Could the model keep a trace of what it has already read?",
  // rnn-state
  "Let’s carry one number along the word. Start it at zero.":
    "Let's carry one number along as a memory, starting it at zero before we read anything.",
  "Each piece picks a weight. We also pick a weight for the old memory and an extra amount called a bias.":
    "We'll choose the weights by hand, so B gets minus one and A-N gets zero point two five. We'll also keep half the old memory and add an extra amount called a bias, set to zero.",
  "Add the three parts. A function called tanh squeezes the sum between minus one and one.":
    "We add the piece's weight, half the old memory and the bias, and then a function called tan H squeezes that sum between minus one and one.",
  "Read “b”. Its negative weight gives us a negative memory.":
    "For B, the starting memory and the bias are both zero, which leaves minus one, and tan H turns that into about minus zero point seven six.",
  "Read “an”. Add its weight to half the old memory. The result is still negative.":
    "Half the old memory is about minus zero point three eight, so adding zero point two five for A-N still leaves a negative sum. After tan H, the memory is about minus zero point one three.",
  "The next “an” has the same weight. What changed?":
    "The next piece is A-N again, with the same weight, so what's different this time?",
  "Right. The old memory is closer to zero. This time the sum turns positive.":
    "That's right, the old memory is closer to zero. Half of it now takes away less than A-N adds, so the sum turns positive, and tan H gives about zero point one eight.",
  "Not quite. The old memory is closer to zero. This time the sum turns positive.":
    "Not quite, what changed is that the old memory is closer to zero. Half of it now takes away less than A-N adds, so the sum turns positive, and tan H gives about zero point one eight.",
  "The old memory is closer to zero. This time the sum turns positive.":
    "The old memory is closer to zero. Half of it now takes away less than A-N adds, so the sum turns positive, and tan H gives about zero point one eight.",
  "The same piece now leaves two different memories. We call this running number the hidden state.":
    "After the first A-N the memory was negative, and after the second it was positive. This running number is called the hidden state.",
  // rnn-unroll
  "Let’s spread the calculation out. Each ticket gets a place for its turn.":
    "Let's lay out the three turns in order. We stop before the final A because there's no next piece to predict after it.",
  "The network reads “b” with an empty memory and writes its first result.":
    "Start at B with zero in memory. The first box does the calculation we just saw and writes the result below.",
  "Pass that result to the next turn. The network now reads “an”.":
    "Follow the arrow from that result to the next box, which combines it with the weight for the first A-N.",
  "At the next “an”, which memory goes in?":
    "On the third turn, at the second A-N, which memory gets fed in?",
  "Not quite. The most recent one. It already carries a trace of “b”.":
    "Not quite, it's the most recent memory, the one written after B and A-N, and it already carries a trace of B passed along from the first turn.",
  "Right. The most recent one. It already carries a trace of “b”.":
    "That's right, we use the memory from after the first A-N, and it already carries a trace of B from the turn before.",
  "The most recent one. It already carries a trace of “b”.":
    "It's the most recent memory, and it already carries a trace of B, passed along from the first turn.",
  "We drew the network three times. It uses the very same weights and bias at every turn.":
    "These three boxes show one network at three different times. Each ticket picks from the same table of weights, and the bias stays the same.",
  "Feeding the result back in makes this a recurrent neural network. The drawing shows it unrolled in time.":
    "Because each result is fed back in at the next turn, this is called a recurrent neural network. Drawing every turn side by side, like this, is called unrolling it in time.",
  "Now we have different memories after the two copies of “an”. Can we turn them into different guesses?":
    "Now the two copies of A-N leave different memories. Can we turn those memories into different guesses about what comes next?",
  // rnn-guess
  "Keep the memories. We need a score for every possible next piece.":
    "For each memory, we'll give a score to each of the three possible next pieces, B, A-N and A.",
  "Choose these rules by hand. A negative memory helps “an”. A positive one helps “a”.":
    "We'll choose opposite weights so the sign of the memory matters. The memory gets multiplied by minus six for A-N and by six for A, and B always scores minus two.",
  "Try the first “an”. Multiplying two negatives gives “an” a positive score.":
    "After the first A-N, the memory is about minus zero point one three. Multiplying by minus six gives A-N a score of about positive zero point seven eight, and A gets the opposite score.",
  "Use softmax again to turn scores into chances. Another “an” leads with 78.6%.":
    "Softmax turns the three scores into chances that add up to a hundred percent, and another A-N comes out on top at seventy-eight point six percent.",
  "Move to the second “an”. The memory changed sign. Apply the same rules.":
    "At the second A-N, the memory is positive, about zero point one eight, and we apply exactly the same rules.",
  "Which piece will get the highest chance now?":
    "Which piece gets the highest chance this time?",
  "Not quite. “a” gets 86.5%. That matches the last ticket.":
    "Not quite, A has the highest score, so softmax gives it the largest chance, about eighty-six point five percent. That matches the last ticket in banana.",
  "Right. “a” gets 86.5%. That matches the last ticket.":
    "That's right, A has the highest score, so softmax gives it the largest chance, about eighty-six point five percent. That matches the last ticket in banana.",
  "“a” gets 86.5%. That matches the last ticket.":
    "A has the highest score, so softmax gives it the largest chance, about eighty-six point five percent. That matches the last ticket in banana.",
  "The counting table tied. Here, the earlier tickets changed the guess through the memory.":
    "The table gave both copies the same chances, but the network carried a different memory into each A-N, so it could make two different guesses.",
  // rnn-back
  "Train on just the last guess. The penalty is minus the natural log of the chance we gave “a”.":
    "This time we'll train on the final guess alone. Taking the negative natural log of the chance for A gives a penalty of about zero point one four five.",
  "How fast would this penalty change if we raised the bias? That’s the slope we need.":
    "We'll adjust just one number, the bias. If we raised it a little, how fast would this penalty change? That rate is the slope we need.",
  "First find how fast the penalty changes with the last memory, using the chances for “a” and “an”.":
    "First, how does the penalty change with the last memory? Take the chance for A, subtract one and then the chance for A-N, and multiply by six from our scoring rule. That comes to about minus one point three nine.",
  "Multiply by the slope of tanh to see how much the last use of the bias contributes.":
    "The bias acts through tan H, whose slope is one minus the square of the memory, about zero point nine seven here. Multiplying the two slopes gives about minus one point three four.",
  "That memory depended on the one before. Multiply back through the link and the earlier tanh.":
    "The previous turn used the bias too. Multiplying by a half for the link between turns, and then by the slope of tan H at that earlier turn, gives its share, about minus zero point six six.",
  "Does the bias used at “b” also affect this last guess?":
    "Does the bias we added when reading B also affect the final guess?",
  "Right. Yes. Follow the memory back one more step to “b”.":
    "That's right, it does. The bias at B affects the next memory, which in turn affects the last one. Following both links back gives a contribution of about minus zero point one four.",
  "Not quite. Yes. Follow the memory back one more step to “b”.":
    "Not quite, it does matter, because the bias at B affects the next memory, which in turn affects the last one. Following both links back gives a contribution of about minus zero point one four.",
  "Yes. Follow the memory back one more step to “b”.":
    "Yes, it does. The bias at B affects the next memory, which in turn affects the last one. Following both links back gives a contribution of about minus zero point one four.",
  "All three turns used the same bias. Add their shares to get its slope.":
    "A change to the shared bias affects all three turns. Add their contributions and the slope comes to about minus two point one four.",
  "The slope is negative, so raising the bias lowers the penalty. We change only the bias, by a step of 0.01.":
    "Multiply the negative slope by our step size of zero point zero one and subtract that from zero, which gives a bias near zero point zero two one. The last penalty drops to about zero point one zero six.",
  "The last penalty fell. But the bias is shared, so the first guess moved too: “an” drops from 78.6% to 73.6%.":
    "But that same bias also changed the prediction after the first A-N, where the chance of another A-N dropped from seventy-eight point six percent to seventy-three point six percent.",
  "Add the penalties from all three guesses. The total rose, so this step made the word worse overall.":
    "Add up all three penalties, including the one for the prediction after B, and the total has risen from about zero point three nine to zero point four one. So helping the last guess hurt the word overall.",
  "Real training adds every step’s penalty first. Tracing slopes back through the steps is backpropagation through time.":
    "To train on the whole word, we can combine the penalties before updating the weights. Tracing slopes backward through the turns is called backpropagation through time.",
  // rnn-fade
  "Return to the original bias. Imagine a longer string, “b” followed by more and more copies of “an”.":
    "Set the bias back to zero, and imagine starting with B and then adding more and more copies of A-N.",
  "Change the memory after “b” by a tiny amount. At the start we see the whole change.":
    "Suppose we nudge the memory just after B. Before we read another piece, we still have the whole change, which is our starting point of one hundred percent.",
  "The next step halves the change before tanh squeezes it a little more.":
    "At the next step the old memory is multiplied by one half, so the change is halved, and then tan H squeezes it a little more. About forty-nine percent gets through.",
  "After another multiplier just under half, roughly how much of the original change remains?":
    "The step after that multiplies by just under a half again, so roughly how much of the original change is left?",
  "Right. Multiply the two slopes. Less than a quarter gets through.":
    "That's right, just under a quarter gets through. Each step passes on a little less than half of what it gets, and multiplying those two fractions leaves about twenty-four percent.",
  "Not quite. Multiply the two slopes. Less than a quarter gets through.":
    "Not quite, just under a quarter gets through. Each step passes on a little less than half of what it gets, and multiplying those two fractions leaves about twenty-four percent.",
  "Multiply the two slopes. Less than a quarter gets through.":
    "Each step passes on a little less than half of what it gets, and multiplying those two fractions leaves about twenty-four percent, just under a quarter.",
  "Keep reading “an”. Each step here passes on less than half of the change.":
    "As we keep reading more copies of A-N, each step passes on less than half of what it receives, and after four steps, under five percent is left.",
  "After eight steps only about 0.12% gets through. The bar almost disappears.":
    "After eight steps, only about zero point one two percent of the original change remains, a little over one part in a thousand.",
  "The same multipliers act on a slope travelling backwards. A late mistake barely reaches the clue from “b”.":
    "On the way back, those same factors multiply the slope, which leaves almost no signal from a late mistake to tell the network what to change back at B.",
  "That’s a vanishing gradient. What if the model could look straight back at an earlier ticket?":
    "This is called a vanishing gradient. What if, instead of passing everything along step by step, the model could look straight back at an earlier ticket?",
})
