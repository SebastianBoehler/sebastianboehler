// Narration for the "How does a next-word guesser become an assistant?" chain. Keys are the exact on-screen caption (or question) text.
Guide.narrate({
  // fm-scale
  'Cover the last word of a sentence. Our tiny model gives three possible endings equal chances.':
    `Here's a sentence with its last word hidden. The capital of France is... We gave Paris, Lyon and the word What equal scores of zero, so each has a one-in-three chance.`,
  'Uncover the word. The text itself tells us what the model should have guessed.':
    `Now reveal the hidden word, and it's Paris. Nobody had to label anything, because the text itself holds the right answer.`,
  'As in “banana”, the less chance Paris got, the bigger the penalty.':
    `As in banana, we use the chance of the actual next word to work out a penalty. A one-in-three chance for Paris gives a penalty of about one point one.`,
  'For the Paris score, the slope is its chance minus one. A negative slope means raising the score helps.':
    `To find the slope for Paris, we subtract one from its chance, because Paris was the next word. One third minus one gives about minus zero point six seven.`,
  'Turn just this one knob. We chose a step size of 1.5 so the change is easy to see.':
    `We chose a learning rate of one point five so the change is easy to see. Subtracting that rate times the slope from zero gives a new Paris score of one.`,
  'What will happen to the penalty for this sentence?':
    `Paris now has a higher score, so what happens to the penalty for this sentence? Does it rise or fall?`,
  'Right. Paris now gets 57.6%. Its penalty drops from 1.10 to 0.55.':
    `That's right, the penalty falls. Paris now has a fifty-seven point six percent chance, which brings the penalty down from about one point one to zero point five five.`,
  'Not quite. Paris now gets 57.6%. Its penalty drops from 1.10 to 0.55.':
    `Not quite, the penalty actually falls. Paris now has a fifty-seven point six percent chance, which brings the penalty down from about one point one to zero point five five.`,
  'Paris now gets 57.6%. Its penalty drops from 1.10 to 0.55.':
    `The penalty falls. Paris now has a fifty-seven point six percent chance, which brings the penalty down from about one point one to zero point five five.`,
  'Now imagine doing this for every next piece in trillions of pieces of text, from books to web pages.':
    `Now imagine making predictions across trillions of tokens from books and web pages. Real networks use all those penalties to adjust weights that are shared across many predictions.`,
  'To guess well, it helps to learn both a pattern, “a city goes here”, and a fact, “Paris goes with France”.':
    `Learning from text this way is called pretraining. A model can pick up a pattern, like expecting a city name here, and a fact, like Paris being the capital of France.`,

  // fm-generate
  'This time the ending is missing. Always taking the top choice would give us the same ending every time.':
    `This time the model has to write the ending itself. If it always took the top choice, it would write exactly the same ending every single time.`,
  'Instead, draw according to the chances. Can we make Paris win more often without training again?':
    `Instead, we can draw at random using the chances on the screen, and Paris would win about fifty-eight percent of the time. Could we make it win more often without training again?`,
  'Divide the scores by 0.5 before softmax. That doubles the gap between Paris and the others.':
    `One trick is to divide every score by zero point five before softmax. The Paris score of one becomes two while the others stay at zero, and Paris jumps to about seventy-nine percent.`,
  'What if we divide the original scores by two?':
    `Suppose we divide the original scores by two. Compared with leaving them alone, does Paris win more often or less often?`,
  'Right. The gap shrinks. Lyon and What both get more of a chance.':
    `That's right, dividing by two shrinks the Paris score to one half, so the gap gets smaller. Paris falls to about forty-five percent, and Lyon and the word What rise to about twenty-seven percent each.`,
  'Not quite. The gap shrinks. Lyon and What both get more of a chance.':
    `Not quite, Paris actually wins less often. Dividing by two shrinks its score to one half, so the gap gets smaller. Paris falls to about forty-five percent, and Lyon and the word What rise to about twenty-seven percent each.`,
  'The gap shrinks. Lyon and What both get more of a chance.':
    `Dividing by two shrinks the Paris score to one half, so the gap gets smaller. Paris falls to about forty-five percent, and Lyon and the word What rise to about twenty-seven percent each.`,
  'This divisor is called temperature. Set it back to one for our draw.':
    `The number we divide by is called the temperature. A low temperature favours the leader and a high one spreads the chances out, but for our draw we set it back to one.`,
  'Give each piece its share of a strip, in row order. Paris gets the first part, then Lyon, then “What”.':
    `Lay the chances end to end along a strip. Paris gets the first fifty-seven point six percent, and Lyon and the word What split the rest equally.`,
  'Give every spot the same chance. Our draw lands 40% of the way along, inside Paris. Add Paris.':
    `In a random draw, every spot is equally likely. For this example we chose a spot forty percent of the way along, which falls inside the Paris section, so we add Paris.`,
  'Now the model reads the longer text. A full stop is a likely next piece.':
    `With Paris added, we need fresh scores. In our example, a full stop now has about an eighty-four percent chance, well ahead of the other two choices.`,
  'Draw again. This spot falls in the first part too. Append the full stop and we have a sentence.':
    `Our second example spot is seventy percent of the way along, in the first section again, so we add a full stop. Drawing tokens this way is called sampling.`,

  // fm-continue
  'The model finished a sentence about France. Let’s ask it for the same fact.':
    `Our model just finished a sentence about France, so let's ask it for the same fact, this time as a question.`,
  'Keep the model exactly as it is. Change only the text it reads.':
    `Keep the model fixed and ask, What is the capital of France? We chose new example scores to show how the next guess can depend on the wording.`,
  'If we take the most likely piece, how does the reply start?':
    `If we simply take the most likely piece, what is the first word of the reply?`,
  'Right. “What” wins. Imagine a geography quiz with a list of questions.':
    `That's right, the word What wins, with about fifty-eight percent. That may seem odd, but picture a geography quiz sheet with one question after another, where each question is followed by another question.`,
  'Not quite. “What” wins. Imagine a geography quiz with a list of questions.':
    `Not quite, it's the word What that wins, with about fifty-eight percent. That may seem odd, but picture a geography quiz sheet with one question after another, where each question is followed by another question.`,
  '“What” wins. Imagine a geography quiz with a list of questions.':
    `The word What wins, with about fifty-eight percent. That may seem odd, but picture a geography quiz sheet with one question after another, where each question is followed by another question.`,
  'After “What”, the next guess changes. Now “is” leads.':
    `What could follow that first word? With about a sixty-seven percent chance, the leading choice would give us the opening, What is...`,
  'Add “is” and guess again. The start of another question is taking shape.':
    `Add that second word and guess again, and the top choice would give us three words in a row, What is the...`,
  'Keep going one piece at a time. We might get a perfectly good second quiz question.':
    `If we skip ahead a few guesses, we might get another quiz question, such as, What is the capital of Italy? That would still leave our first question unanswered.`,
  'Go back to the first choice. The model could answer, but continuing a quiz fits too.':
    `Go back to that first choice, where Paris was possible too. The model's training text may hold questions that get answers and questions that just keep coming, so both fit.`,
  'How can we show it that we want an answer here?':
    `So how can we show the model that here, we want an answer, not another question?`,

  // fm-tune
  'Give the model examples of what people want after a question. Here’s one about Italy.':
    `One way is to show the model examples of the replies people want, like this one. What is the capital of Italy? Rome.`,
  'Here’s another. Each question leads straight to a city name.':
    `Here's another. What is the capital of Japan? Tokyo. In every example, the question goes straight to a city name.`,
  'For France, we supply Paris as the reply. Follow just this example through training.':
    `For our France question, the example reply is Paris, and we'll follow just this one example through a training step.`,
  'Paris gets only 21.2%. Use the same penalty we used for a missing word.':
    `Right now Paris gets only about twenty-one percent. Measured with the same penalty as before, that comes to about one point five five.`,
  'Again, the slope is the chance of Paris minus one. Take the same size step.':
    `Subtract one from the chance for Paris to get a slope of about minus zero point seven nine. Using our learning rate of one point five, the new Paris score is about one point one eight.`,
  'Will the new Paris score beat the score for “What”?':
    `Compare the new Paris score with the score for What. Will Paris now come out ahead?`,
  'Right. Paris takes the lead. Its chance rises from 21.2% to 46.7%.':
    `That's right, one point one eight beats one, so Paris takes the lead. Its chance more than doubles, from about twenty-one percent to about forty-seven percent.`,
  'Not quite. Paris takes the lead. Its chance rises from 21.2% to 46.7%.':
    `Not quite, one point one eight beats one, so Paris does take the lead. Its chance more than doubles, from about twenty-one percent to about forty-seven percent.`,
  'Paris takes the lead. Its chance rises from 21.2% to 46.7%.':
    `One point one eight beats one, so Paris takes the lead. Its chance more than doubles, from about twenty-one percent to about forty-seven percent.`,
  'Ask again. This time the most likely first piece answers the question.':
    `Ask the question again, and now the most likely first piece is Paris, an actual answer.`,
  'The training rule stayed the same. We changed what we asked the model to copy.':
    `We used the same rule for calculating the penalty and slope, with the same learning rate, but this time we trained on example replies. That's called supervised fine-tuning.`,

  // fm-prefer
  'Suppose we draw these two short answers. Both name a city. Only one names the capital.':
    `Now suppose we draw two short replies from the model, Paris and Lyon. Both are city names and both sound like answers, but only Paris is the capital.`,
  'A person chooses Paris. Now we have a comparison between two replies.':
    `A person prefers Paris to Lyon. That tells us which of the two replies to favour, without the person having to write a new reply.`,
  'Compare only these two scores with softmax. Leave “What” out of this calculation.':
    `Leave the word What out for now. With only Paris and Lyon in the calculation, softmax gives Paris about seventy-six and a half percent of the pair's total.`,
  'Apply the same penalty to this pair. The slope for Lyon is the opposite of the slope for Paris.':
    `Use log loss on just this pair. Subtracting one from the share for Paris gives its slope, about minus zero point two three, and for Lyon it's about plus zero point two three.`,
  'Which change would favour the person’s choice?':
    `The person preferred Paris, so which change to the two scores would favour their choice?`,
  'Right. Use our usual step size. Raise the Paris score and lower the Lyon score by the same amount.':
    `That's right, we multiply the size of either slope by our learning rate of one point five. That raises the Paris score and lowers the Lyon score by about zero point three five each.`,
  'Not quite. Use our usual step size. Raise the Paris score and lower the Lyon score by the same amount.':
    `Not quite, we move against each slope. With a learning rate of one point five, the Paris score rises by about zero point three five, and the Lyon score falls by the same amount.`,
  'Use our usual step size. Raise the Paris score and lower the Lyon score by the same amount.':
    `Multiplying the size of either slope by our learning rate of one point five raises the Paris score and lowers the Lyon score by about zero point three five each.`,
  'Check all three chances again. Paris rises from 46.7% to 57.5%.':
    `Now bring the word What back and check all three chances. Paris rises from about forty-seven percent to fifty-seven and a half percent, and Lyon falls below nine percent.`,
  'This step favoured Paris. If the person had chosen Lyon, we’d have reinforced a wrong answer.':
    `This step favoured Paris only because the person chose Paris. Had they picked Lyon, the same update would have strengthened a wrong answer. Learning from comparisons like this is called preference tuning.`,

  // fm-reuse
  'We trained a copy to chat. Do we have to start from scratch to get code or a translation?':
    `We tuned a copy of the model to chat. But if we want it to write code or translate, do we need to train a new model from scratch?`,
  'Go back to the original model, before it saw our example replies. The expensive part is already done.':
    `Go back to the original pretrained model, before any example replies. Learning from all that text was the expensive part, and it's already done.`,
  'Keep its weights fixed. Add an instruction to the question. Here a city name leads. Base models don’t always follow.':
    `Without touching the weights, the model's learned numbers, we add the instruction, Answer with one city. In these example scores, Paris now leads, though a pretrained model may need more guidance.`,
  'Change just the instruction. A Python answer might start with “print”, as in print("Paris").':
    `Now ask for the answer in Python instead, where the print function can display the name Paris. In this example, the most likely first piece is print.`,
  'If we ask it to translate the question into French, which piece comes first?':
    `Next, we ask it to translate the question into French. Which piece is likely to come first?`,
  'Right. “Quelle est la capitale de la France ?” starts with “Quelle”.':
    `That's right, this French translation starts with Quelle. We're translating the question itself, so the first piece is a question word.`,
  'Not quite. “Quelle est la capitale de la France ?” starts with “Quelle”.':
    `Not quite, we're translating the question itself, so this French version starts with a question word, Quelle.`,
  '“Quelle est la capitale de la France ?” starts with “Quelle”.':
    `This French translation starts with Quelle. We're translating the question itself, so the first piece is a question word.`,
  'Ask for search terms. The model might write “France capital” for a search engine to look up.':
    `Ask for a short search query, and the model might write France capital, ready for a search engine. Actually running the search is a separate step.`,
  'For these four examples we changed only the instructions. The model’s weights stayed fixed.':
    `For chat, code, translation and search, we changed only the instructions in the text, and the model itself stayed exactly the same. Steering a model with its input text is called prompting.`,
  'One expensive round of training can serve many jobs. Give the model context or fine-tune a copy.':
    `So one expensive round of pretraining can serve many jobs. We can give the model the right context or fine-tune a copy, which usually takes far less work. A shared base like this is called a foundation model.`,
})
