// Narration for the “Why does a network need layers?” chain. Keys are the exact on-screen caption (or question) text.
Guide.narrate({
  // hid-neuron
  "Two switches, A and B, each off (0) or on (1). We want a light that comes on only when both are on.":
    "Here are two switches, A and B. Each one is either off, which we write as zero, or on, which we write as one. We want a light that comes on only when both switches are on.",
  "Two switches can be set four ways. The light should come on for just one of them.":
    "There are four ways to set two switches. Both can be off, only B can be on, only A can be on, or both can be on, and the light should come on for just that last one.",
  "Simplest idea: multiply each switch by a number, a weight, and add. We choose 1 for both weights.":
    "The simplest idea is to multiply each switch by a number, called a weight, and add up the results. We pick one for both weights, so the two switches count equally.",
  "For A = 1 and B = 1: 1 × 1 + 1 × 1 = 2.":
    "With both switches on, each one contributes one times one, so adding them up gives two.",
  "The same for all four settings: the sums are 0, 1, 1 and 2.":
    "If we do the same for all four settings, both off gives zero, a single switch on gives one, and both on gives two.",
  "Only the sum of 2 should light up. Turn the light on when the sum is above…":
    "Only the sum of two should light up, so which number should the sum have to beat?",
  "Not quite: above 0 lights three. Above 1. The sums 0 and 1 stay off; only 2 lights up.":
    "Not quite, above zero would light three settings, because one, one and two are all above zero. The cutoff that works is above one, so zero and one stay dark and only two lights up.",
  "Right. Above 1. The sums 0 and 1 stay off; only 2 lights up.":
    "That's right, it's above one. The sums zero and one stay dark, and only two, with both switches on, lights up.",
  "Not quite: above 2 lights none. Above 1. The sums 0 and 1 stay off; only 2 lights up.":
    "Not quite, no sum is above two, so nothing would ever light up. Above one works, because zero and one stay dark and only two lights up.",
  "Above 1. The sums 0 and 1 stay off; only 2 lights up.":
    "The cutoff to use is one. A sum of one only reaches it, and two is the only sum that goes above it.",
  "Tidier: put the cutoff at 1.5, halfway between 1 and 2. Subtract 1.5 from the sum and test whether it’s above 0.":
    "We can make this tidier by putting the cutoff at one point five, halfway between one and two. Then we subtract one point five from every sum and just ask whether the result is above zero.",
  "That −1.5 is the bias. Our neurons all use one rule: the light is on if the sum, bias included, is above 0.":
    "That minus one point five is called the bias. It shifts the sum, so the only test we need is whether the result is above zero.",
  "Check A = 0, B = 1: 0 × 1 + 1 × 1 − 1.5 = −0.5. Below 0, so the light stays off.":
    "Let's check A off and B on. Zero plus one, minus one point five, gives minus zero point five, which is below zero, so the light stays off, just as we want.",
  "Weights, a bias, and a cut at 0: that is one artificial neuron. This one computes AND.":
    "Weights, a bias and a cut at zero together make one artificial neuron, and with these particular numbers it computes AND.",
  // hid-cut
  "New goal: the light comes on if at least one switch is on. That is called OR.":
    "Our new goal is a light that comes on if at least one switch is on. That rule is called OR.",
  "Keep both weights at 1. Which bias makes it OR?":
    "Keep both weights at one, and change only the bias. Which bias turns this neuron into OR?",
  "Not quite. Bias −0.5. The sums become −0.5, 0.5, 0.5 and 1.5.":
    "Not quite, the bias that works is minus zero point five, because now even one switch on gives a positive sum, while both off still comes out negative.",
  "Right. Bias −0.5. The sums become −0.5, 0.5, 0.5 and 1.5.":
    "That's right, a bias of minus zero point five works, because now even one switch on gives a positive sum, while both off still comes out negative.",
  "Bias −0.5. The sums become −0.5, 0.5, 0.5 and 1.5.":
    "A bias of minus zero point five works, because now even one switch on gives a positive sum, while both off still comes out negative.",
  "Three sums are now above 0, and the lights match the goal. Same neuron, new bias: it computes OR.":
    "Three sums are above zero, so three lights are on, exactly the settings OR asks for. It's the same neuron as before, and only the bias changed to make it compute OR.",
  "Now draw the four settings as a picture: A across, B up. Each corner shows its goal.":
    "Now we draw the four settings as a picture, with switch A running across and switch B running up, so the settings become the four corners of a square. Each corner shows whether its light should be on.",
  "Where is the sum exactly 0? Along a straight line: 1 × A + 1 × B − 0.5 = 0.":
    "With both weights set to one, the sum hits zero wherever A plus B equals one half, and those points form a straight line.",
  "On one side the sum is above 0 and the light is on. Here that side holds exactly the three lit corners.":
    "On one side of that line the sum is above zero and the light is on, and here that side holds exactly the three corners that should be lit.",
  "Set the bias back to −1.5 and the line slides: only one corner is past it. That is the AND neuron.":
    "If we set the bias back to minus one point five, the line slides over and only the corner with both switches on is past it. That's our AND neuron, seen as a line.",
  "Back to −0.5. Unless both weights are 0, our neuron makes one straight cut. Weights tilt it; the bias slides it.":
    "Let's go back to minus zero point five. As long as at least one weight isn't zero, the boundary is a straight line, with the weights setting its direction and the bias sliding it.",
  // hid-xor
  "New goal: on when exactly one switch is on, but not both. This is called XOR, “exclusive or”.":
    "For the next goal, the light should come on when exactly one switch is on, but not when both are. This rule is called ex-or, short for exclusive or.",
  "The OR line still has three corners on its lit side. But (1, 1) should now be off.":
    "The OR line still lights three corners. That's three out of four right, but the corner with both switches on should now be dark.",
  "Slide to the AND bias: (1, 1) is still wrong, and now (0, 1) and (1, 0) are wrong too. Only (0, 0) is right.":
    "Slide the line to the AND bias instead. The both-on corner is still wrong, and now the two corners with one switch on are wrong too, so only both-off is right, one out of four.",
  "Can any straight line put the two lit corners on one side and the two dark ones on the other?":
    "Can you find a straight line that separates the two lit corners from the two dark ones?",
  "Not quite. Let’s search. Tilt the line, flip it, slide it…":
    "Not quite, but let's check by trying. We'll tilt the line, flip it and slide it, and count how many corners come out right each time.",
  "Right. Let’s search. Tilt the line, flip it, slide it…":
    "That's right, but let's check by trying. We'll tilt the line, flip it and slide it, and count how many corners come out right each time.",
  "Let’s search. Tilt the line, flip it, slide it…":
    "Let's search by tilting the line, flipping it and sliding it, and count how many corners come out right each time.",
  "Never better than 3 of 4. The lit corners sit on one diagonal, the dark ones on the other.":
    "No attempt does better than three out of four. Look at where the corners sit, with the two lit ones on one diagonal and the two dark ones on the other.",
  "Both diagonals share one middle point. A straight cut would need that point on both sides at once.":
    "If a line separated the pairs, each diagonal would stay on its own side. But the two diagonals share a midpoint, and that point can't be on both sides.",
  "So one neuron with a hard cut can’t compute XOR from A and B. One straight cut isn’t enough.":
    "So one neuron with a hard cut can't compute ex-or from A and B, because a single straight cut just isn't enough.",
  // hid-layer
  "One straight cut isn’t enough. Idea: two neurons, each making its own cut, and a third that reads their lights.":
    "One straight cut isn't enough, so let's use more than one. We'll take two neurons that each make their own cut, and a third neuron that reads their two lights.",
  "The first is our OR neuron: weights 1 and 1, bias −0.5. Its cut leaves (0, 0) on the dark side.":
    "The first is the OR neuron we built earlier, with weights of one and one and a bias of minus zero point five. Its line leaves only the both-off corner on the dark side.",
  "Add a second neuron: AND, the same weights with bias −1.5. Its cut leaves only (1, 1) on the lit side.":
    "The second is our AND neuron, with the same weights and a bias of minus one point five, so its line leaves only the both-on corner on the lit side.",
  "A third neuron reads both lights: OR’s with weight 1, AND’s with weight −1, plus a bias of −0.5.":
    "The third neuron adds one for a light from OR, subtracts one for a light from AND, and then adds its own bias of minus zero point five.",
  "What does it output for A = 1, B = 1?":
    "Trace both switches on through the three neurons. Does the final light end up off or on?",
  "Right. Off. Both hidden lights are on, and AND’s −1 cancels OR’s +1: 1 − 1 − 0.5 = −0.5.":
    "That's right, it's off. Both hidden lights are on, so AND's minus one cancels OR's plus one, and what's left is the bias, minus zero point five, which is below zero.",
  "Not quite. Off. Both hidden lights are on, and AND’s −1 cancels OR’s +1: 1 − 1 − 0.5 = −0.5.":
    "Not quite, it's off. Both hidden lights are on, so AND's minus one cancels OR's plus one, and what's left is the bias, minus zero point five, which is below zero.",
  "Off. Both hidden lights are on, and AND’s −1 cancels OR’s +1: 1 − 1 − 0.5 = −0.5.":
    "It's off. Both hidden lights are on, so AND's minus one cancels OR's plus one, and what's left is the bias, minus zero point five, which is below zero.",
  "A = 0, B = 1: only OR lights up. 1 − 0 − 0.5 = 0.5, so the output is on.":
    "With A off and B on, only OR lights up. One, minus zero, minus zero point five gives zero point five, which is above zero, so the output is on.",
  "A = 1, B = 0: the same. On.":
    "A on and B off works the same way, and the output is on.",
  "Both off: neither hidden light is on, the output sum is −0.5, off. All four match XOR.":
    "With both switches off, neither hidden light is on. The output's sum is just its bias, minus zero point five, so it stays off. All four settings now match ex-or.",
  "In the picture, the lit corners are exactly the ones between the two cuts. Two cuts, combined, make a band.":
    "In the picture, the two lit corners are exactly the ones lying between the two lines, so two straight cuts, combined, carve out a band.",
  "The OR and AND neurons are a hidden layer: their lights are neither the input nor the answer.":
    "The OR and AND neurons form a hidden layer. They turn the switch settings into two new signals that the output neuron can use.",
  // hid-bend
  "Our neurons do two things: a weighted sum, then a bend. Our bend is the cut: 1 above 0, and 0 otherwise.":
    "Each of our neurons does two things, first a weighted sum and then a bend. Our bend is the cut, which gives one if the sum is above zero and zero otherwise.",
  "Remove the bend: each neuron passes its sum straight on. Trace A = 1, B = 1 again.":
    "Remove the cuts and each neuron just passes its sum along. With both switches on, the first two sums are one point five and zero point five, and the output is zero point five.",
  "Without bends, what will the output be for the four settings?":
    "Without bends, what will the output be for each of the four switch settings?",
  "Not quite. 0.5 every time. The output no longer depends on the switches at all.":
    "Not quite, it's zero point five every time. The output no longer depends on the switches at all, so the network can't tell the settings apart.",
  "Right. 0.5 every time. The output no longer depends on the switches at all.":
    "That's right, it's zero point five every time. The output no longer depends on the switches at all, so the network can't tell the settings apart.",
  "0.5 every time. The output no longer depends on the switches at all.":
    "It's zero point five every time. The output no longer depends on the switches at all, so the network can't tell the settings apart.",
  "Why? Write out the output sum with each hidden sum passed straight through.":
    "To see why, write the output's sum as one expression, with each hidden neuron's sum passed straight through.",
  "Multiply out. The A’s cancel, the B’s cancel, and 0.5 is left.":
    "The first sum includes A plus B, and subtracting the second sum takes that same A plus B away, so the biases leave us with zero point five.",
  "These weights happen to cancel the inputs. In general, layers without bends reduce to one weighted sum plus a bias.":
    "Here the inputs cancel because of the weights we chose. More generally, without bends we can replace the whole stack with one weighted sum and a bias for each output.",
  "Put the bends back and XOR works again. The bend is what lets a second layer do something new.":
    "Put the bends back, and ex-or works again. The bend is what lets a second layer do something the first layer couldn't.",
  "The cut at 0 isn’t the only bend. A common one in real networks, ReLU, turns negative sums into 0 and keeps the rest.":
    "The cut at zero isn't the only possible bend. A common one in real networks is called ray-loo, which turns negative sums into zero and keeps positive sums as they are.",
  // hid-backprop
  "Gradient descent needs slopes, as in the language model. The hard cut is flat except at its jump, so next we try a sigmoid.":
    "Gradient descent uses slopes to guide small weight changes, but the hard cut has zero slope everywhere except at the jump. So let's try a smooth curve called a sigmoid.",
  "Swap in the sigmoid. Trace A = 1, B = 0: lights glow part-way. OR 0.622, AND 0.378, output 0.437.":
    "With A on and B off, each sigmoid gives a number between zero and one. The neurons we called OR and AND now give partial signals, and the output comes out at about zero point four four.",
  "At (1, 0) the output is 0.437. With a 0.5 cutoff it predicts off, but XOR wants on: goal 1.":
    "Read the output as the network's chance that the light should be on. About zero point four four is below one half, so it predicts off, but ex-or wants this setting on, which makes the goal one.",
  "The penalty, as in the language model, is −ln(the model’s chance of on) ≈ 0.829.":
    "Since the goal is on, the penalty is minus the natural log of the chance the network gave to on. The smaller that chance, the bigger the penalty, and here it comes to about zero point eight three.",
  "Take one weight: A into OR, now 1. Its effect reaches the penalty only through OR and the output.":
    "Let's pick a single weight, the one from switch A into the OR neuron, which is one right now. It can only affect the penalty by changing OR's light, which then changes the output.",
  "Nudge it to 1.1 and work everything out again.":
    "Nudge that weight up a little, to one point one, and work everything out again from the start. Watch what happens to the penalty.",
  "The penalty fell. To lower it, should this weight go up or down?":
    "The penalty went down a little. So to lower it, should this weight go up or down?",
  "Right. Up. The nudge test gives a slope of about −0.13: negative, so raising the weight helps.":
    "That's right, raise the weight. Dividing the change in penalty, about minus zero point zero one three, by the weight change of zero point one gives a slope of about minus zero point one three.",
  "Not quite. Up. The nudge test gives a slope of about −0.13: negative, so raising the weight helps.":
    "Not quite, the weight should go up. Dividing the change in penalty, about minus zero point zero one three, by the weight change of zero point one gives a slope of about minus zero point one three.",
  "Up. The nudge test gives a slope of about −0.13: negative, so raising the weight helps.":
    "The weight should go up. Dividing the change in penalty, about minus zero point zero one three, by the weight change of zero point one gives a slope of about minus zero point one three.",
  "Undo the nudge and walk back. For a sigmoid with this penalty, the slope by the output sum is chance − 1 ≈ −0.563.":
    "Now undo the nudge and ask how fast the penalty changes with the output neuron's sum. For this sigmoid and penalty, it's the predicted chance minus the goal of one, about minus zero point five six three.",
  "One factor per link: × 1 for OR’s weight into the output, × 0.235 for the sigmoid’s slope, × 1 because A is 1.":
    "Then follow the links back, multiplying by one for the outgoing weight from OR, by about zero point two three five for its sigmoid slope, and by one again because A is on.",
  "Multiply: −0.132. The nudge test roughly agrees, but this needed no second run.":
    "Multiplied together, that's about minus zero point one three two. It's close to what the nudge test found, but this way we didn't need a second run.",
  "Backpropagation applies the chain rule backwards. Multiply slopes along each path and add where paths meet.":
    "Working backwards like this is called backpropagation. The chain rule tells us to multiply slopes along each path and add them where paths meet, which gives us the slopes we need to adjust the weights.",
})
