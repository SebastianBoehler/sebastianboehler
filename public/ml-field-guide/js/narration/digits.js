// Narration for the “Is it a 1 or a 7?” chain. Keys are the exact on-screen caption (or question) text.
Guide.narrate({
  // dig-pixels
  "You can read both drawings at a glance. How could a computer tell them apart with arithmetic?":
    "Here are two hand drawings, and you can tell at a glance which digit is which. But a computer works with numbers, so how could it tell them apart using arithmetic?",
  "Someone gave us the right answers. We’ll keep them separate from the drawings.":
    "The person who drew these pictures labeled them one and seven. We'll keep the labels separate so the computer has to use the shapes to tell them apart.",
  "Look closer. Each drawing has five rows of five tiny squares.":
    "Look closely at either drawing and you'll see five rows of five squares, which gives us a place to record each bit of ink.",
  "These pictures use one number per square. Write 1 wherever there’s ink.":
    "Starting with the drawing on the left, we write a one in every square that has ink. Here a one just means ink, whatever digit we're drawing.",
  "What should go in the empty squares?":
    "What number would you put in the squares without ink?",
  "Right. Use 0 for empty. If every square said 1, we’d lose the drawing.":
    "That's right, empty squares get a zero. If every square said one, every drawing would turn into the same numbers and the shape would be lost.",
  "Not quite. Use 0 for empty. If every square said 1, we’d lose the drawing.":
    "Not quite, empty squares get a zero. If every square said one, every drawing would turn into the same numbers and the shape would be lost.",
  "Use 0 for empty. If every square said 1, we’d lose the drawing.":
    "Empty squares get a zero. If every square said one, every drawing would turn into the same numbers and the shape would be lost.",
  "Use the same rule for the 7. The positions of the ones trace its shape.":
    "The seven's ink gets ones too, and what makes it a seven is where those ones are.",
  "Each square is a pixel. Now we have numbers we can multiply. What should we multiply them by?":
    "Each of these squares is called a pixel, and five times five makes twenty-five pixels per picture. Now that the drawings are numbers, we can multiply them, but multiply them by what?",
  // dig-template
  "Let’s give a point for ink wherever a 7 needs it. Turn the drawing on the right into a scoring rule.":
    "Let's use the seven on the right as a scoring grid, giving a point whenever ink in the other drawing lines up with ink in this seven.",
  "These numbers are weights. Multiply the pixel by its weight at the same spot. Ink times zero adds nothing.":
    "The numbers in this scoring grid are called weights, and we multiply each pixel of the drawing by the weight in the same spot. Here there's ink, but the weight is zero, so it adds nothing.",
  "One square over, the weight is ready to give a point. But there’s no ink.":
    "One square over, the weight is one, ready to give a point. But this pixel is empty, and zero times one is still zero.",
  "Do that everywhere and add the products. None of the ink on this 1 hits a scoring square.":
    "Multiplying all twenty-five pairs and adding the results is called a dot product. Here the ink misses every scoring square, so the score for seven is zero.",
  "Keep the weights fixed. Put the picture of the 7 on the left.":
    "Now swap in the seven on the left. We'll leave the weights alone so both drawings get the same test.",
  "How many points will this drawing earn?":
    "If you count them up, how many points will this drawing earn on the scoring grid?",
  "Not quite. Its 7 ink squares each meet a weight of 1: 7 points. That it matches the digit’s name is a coincidence.":
    "Not quite, the seven has seven ink squares, and each one lands on a weight of one, so it earns seven points. It's just a coincidence that the score matches the digit's name.",
  "Right. Its 7 ink squares each meet a weight of 1: 7 points. That it matches the digit’s name is a coincidence.":
    "That's right, the seven has seven ink squares, and each one lands on a weight of one, so it earns seven points. It's just a coincidence that the score matches the digit's name.",
  "Its 7 ink squares each meet a weight of 1: 7 points. That it matches the digit’s name is a coincidence.":
    "The seven has seven ink squares, and each one lands on a weight of one, so it earns seven points. It's just a coincidence that the score matches the digit's name.",
  "This grid works like a template. But we drew it ourselves. Can we start with a blank grid instead?":
    "This grid works as a template that rewards ink in the right places but ignores extra ink elsewhere. Could the computer learn a template like this, starting from a blank grid?",
  // dig-learn
  "Give each answer its own grid of weights. Start both at zero so neither has a head start.":
    "Give each possible answer, one and seven, its own grid of weights. Start every weight at zero, so neither answer has a head start.",
  "Show the model the 1. Each grid multiplies and adds as before. Both scores are zero.":
    "Show the model the drawing of the one, and each grid multiplies and adds just as before. With every weight at zero, both scores come out zero.",
  "A tie gives each answer half the chance. Softmax turns scores into chances that add up to 100%.":
    "Equal scores are a tie, so each answer gets half the chance. Turning scores into chances that add up to a hundred percent is a step called softmax.",
  "The true digit got only half. Take minus the log of its chance: that’s the penalty, called log loss.":
    "The model gave the correct digit a fifty percent chance, and taking the negative natural log of that chance gives a penalty of about zero point six nine. This penalty is called log loss, and the lower the chance, the higher it gets.",
  "The targets are 1 for the true digit and 0 for the other. Here’s what to add to each weight to lower the penalty.":
    "Our targets are one for the correct digit and zero for the other. Subtract each chance from its target and multiply by the pixel, so for ink we add a half to the left weight and take a half from the right.",
  "The examples below the grids use ink. What change does an empty pixel make?":
    "The examples under the grids use an ink pixel. What change does an empty pixel make to its weight?",
  "Right. Zero times anything is zero. Only the ink changes weights. Blue squares now help the 1.":
    "That's right, for an empty pixel we multiply by zero, so the weight stays put. Under the ink, the left grid gains half a point per square and the right grid loses half.",
  "Not quite. Zero times anything is zero. Only the ink changes weights. Blue squares now help the 1.":
    "Not quite, for an empty pixel we multiply by zero, so the weight stays put. Under the ink, the left grid gains half a point per square and the right grid loses half.",
  "Zero times anything is zero. Only the ink changes weights. Blue squares now help the 1.":
    "For an empty pixel we multiply by zero, so the weight stays put. Under the ink, the left grid gains half a point per square and the right grid loses half.",
  "Now show the 7. Its ink raises weights on the right and lowers them on the left.":
    "This time the correct answer is seven, so the targets switch places. Wherever there's ink, the weights on the right go up and those on the left go down.",
  "Repeat with both drawings. Even when the rounded weights look the same, the penalty keeps shrinking here.":
    "Each pass uses both drawings. The model keeps more decimal places than we see, so even tiny changes can keep lowering the penalty on the one.",
  "Dark blue adds points. Pale blue takes them away. These shapes stand out because the drawings share no ink.":
    "In each grid, dark blue squares add points and pale blue squares take them away. The two shapes come out so cleanly because the one and the seven share no ink squares at all.",
  // dig-shift
  "Keep the weights for 1 in view. Bring back the drawing on the right. We’ll still score both answers.":
    "Keep the learned weights for one on the left, and bring back the drawing of the one on the right. We'll still work out a score for both answers.",
  "Only weights under ink count. Every mark on this drawing lands on a positive weight for 1.":
    "The model adds up the six weights under the ink, before any rounding. In the grid for one they're all positive and come to about three point one, while the other grid gives about minus three point one.",
  "The score for 1 wins easily. The model recognises the drawing it learned from.":
    "Softmax gives digit one almost a hundred percent, but so far we've only tested a drawing the model already saw during training.",
  "Slide the ink one square to the right. Leave the weights exactly where they are.":
    "Now slide the ink one square to the right, keeping its shape. The weights stay exactly where they were.",
  "What happens to the score for 1?":
    "With the ink in its new position, what happens to the score for digit one?",
  "Not quite. It falls. The upright stroke missed the blue column. Only the hook still earns points; three marks cost points.":
    "Not quite, the score for one falls to about minus one. Only the hook still hits a positive weight, and of the five squares in the upright stroke, three hit negative weights and two hit zeros.",
  "Right. It falls. The upright stroke missed the blue column. Only the hook still earns points; three marks cost points.":
    "That's right, the score for one falls to about minus one. Only the hook still hits a positive weight, and of the five squares in the upright stroke, three hit negative weights and two hit zeros.",
  "It falls. The upright stroke missed the blue column. Only the hook still earns points; three marks cost points.":
    "The score for one falls to about minus one. Only the hook still hits a positive weight, and of the five squares in the upright stroke, three hit negative weights and two hit zeros.",
  "The model now picks 7. Yet the 1 still has the same upright stroke, just one square over.":
    "So the model now guesses seven, at about eighty-eight percent, even though to us it's plainly still a one, with the same upright stroke just one square over.",
  "Could we teach the model to look for that stroke in more than one place?":
    "The trouble is that each weight belongs to one fixed square. Could we teach the model to look for that stroke in more than one place?",
  // dig-scan
  "Try a much smaller template. Choose three weights of 1 in a column so each ink spot earns a point.":
    "Instead of matching the whole drawing, let's look for a short upright stroke. Stack three weights of one in a column so each ink square underneath earns a point.",
  "Start at the top left. Count the ink under the three weights. Write the answer at the top left of a new grid.":
    "Place it at the top left of the drawing and count the ink under its three weights. There's none here, so we write zero at the top left of a new grid.",
  "Slide right one square. Now the window catches the little hook on the 1.":
    "Slide it one square to the right. Now the window catches the little hook on the one, a single ink square, so it scores one.",
  "What will the next window score?":
    "If we move the window one more square to the right, what score would we write down?",
  "Not quite. The whole window is full. That’s the strongest match we can get.":
    "Not quite, the score is three. All three squares have ink, so the window earns every point it can.",
  "Right. The whole window is full. That’s the strongest match we can get.":
    "Right, the score is three. All three squares have ink, so the window earns every point it can.",
  "The whole window is full. That’s the strongest match we can get.":
    "The score is three. All three squares have ink, so the window earns every point it can.",
  "Finish the row, then work back across the next one. Use the same weights every time.":
    "Finish this row, then work back across the next one. Because we use the same three weights each time, we're looking for the same stroke everywhere.",
  "The window fits in three rows of positions. Finish the last row to map every possible match.":
    "A window three squares tall fits in only three positions from top to bottom. Finish the last row, and the new grid maps how well the stroke matches at every position.",
  "If we only care whether the stroke is there, keep the biggest score.":
    "A single three tells us there's a full stroke somewhere. If we don't need its position, we can keep just the highest score, which is called max pooling.",
  "Move the ink back. The matches move with it, but the best score stays the same.":
    "Move the ink back to where it started, and the threes in the map shift one column to the left along with it. The best score is still three.",
  // dig-network
  "An upright stroke is only one clue. Look for a bar going across too, like the top of a 7. Keep the map.":
    "An upright stroke is only one clue. A seven has a bar going across its top, so we'll look for that too, and keep the map we just made.",
  "Turn a copy of the filter sideways. Its map counts the ink in each set of three squares side by side.":
    "That sliding template is called a filter. Turn a copy sideways and count the ink in each group of three neighboring squares across the drawing.",
  "Keep only full strokes. Mark each 3 with a 1 and everything else with a 0.":
    "We only want full strokes, so we subtract two from every count and turn anything below zero into zero. That makes a three into a one, and everything else into zero.",
  "Slide a second filter over each map. Add pairs of marks, down the top map and across the bottom one.":
    "A second filter adds neighboring pairs, down the top map and across the bottom map. A two means two full matches in a row along the same stroke.",
  "Keep the best count from each map. These two clues, called features, replace the original pixels for scoring.":
    "Keep the highest count in each map, which is two for upright and zero for across. These two numbers, called features, take the place of twenty-five pixels when we score the drawing.",
  "Use the same multiply-and-add rule. We choose weights so upright counts score for 1 and across counts for 7.":
    "We choose the weights by hand. For digit one, we multiply the upright count by one and the across count by zero, and for digit seven we reverse them. That gives scores of two and zero.",
  "Which digit will softmax favour?":
    "Softmax turns these two scores into chances. Which digit will it favour?",
  "Right. The upright count wins. Softmax gives the higher score the larger share.":
    "That's right, digit one scored two points against zero for seven, and softmax gives the higher score the larger share, about eighty-eight percent here.",
  "Not quite. The upright count wins. Softmax gives the higher score the larger share.":
    "Not quite, digit one scored two points against zero for seven, and softmax gives the higher score the larger share, about eighty-eight percent here.",
  "The upright count wins. Softmax gives the higher score the larger share.":
    "Digit one scored two points against zero for seven, and softmax gives the higher score the larger share, about eighty-eight percent here.",
  "Try the 7. Its top bar makes a full match across. No column has three ink squares in a row.":
    "The seven has one full match across its top and none down any column, so digit seven scores one and digit one scores zero. Softmax gives seven about seventy-three percent.",
  "Now try the shifted 1 that fooled the first model. Its upright matches moved, but their best count still wins.":
    "Finally, there's the shifted one that fooled the first model. Its upright matches moved one column over, but keeping only the best count ignores where they are. The best is still two, so one wins again.",
  "That’s a convolutional neural network. We chose the filters here. Real networks learn them from many examples.":
    "Sliding the same filter across a picture is called convolution, and here we built a tiny convolutional neural network by hand. In practice, these networks usually learn their filters from many examples.",
})
