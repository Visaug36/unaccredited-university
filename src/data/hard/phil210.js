import { mcq, tf } from '../kit.js';
export default {
  1: [
    mcq('A classmate says "AI will replace all engineers". Which is the best Socratic follow-up?', ['"What do you mean by replace, and what evidence would show it?"', '"You\'re wrong."', '"Prove it or leave."', '"Okay."'], 0),
  ],
  2: [
    mcq('You read a worked solution and it all makes sense. What should you do next?', ['Cover it and solve the problem yourself from the start', 'Move on, you understand it', 'Read it again slowly', 'Highlight the key steps'], 0),
  ],
  3: [
    mcq('"If it rains, the match is cancelled. The match was cancelled. So it rained." This is…', ['Invalid (affirming the consequent)', 'Valid', 'Sound', 'A straw man'], 0),
    tf('A valid argument can have a false conclusion.', true, 'If at least one premise is false.'),
  ],
  4: [
    mcq('"We let Ivy use the Oracle once, and soon nobody will study at all." This is…', ['Slippery slope', 'Ad hominem', 'False dilemma', 'Post hoc'], 0),
  ],
  5: [
    mcq('An AI gives a citation with a DOI that does not open. Best conclusion?', ['Treat the claim as unverified until you find the real source', 'The DOI is just broken, trust it', 'Cite it anyway', 'The AI is always right'], 0),
  ],
  6: [
    mcq('The syllabus says nothing about AI. The safest move is…', ['Ask the instructor what is allowed before using it on graded work', 'Assume anything is allowed', 'Assume nothing exists', 'Ask Milo'], 0),
  ],
  7: [
    tf('If you need jargon to explain an idea, the Feynman technique says you have found a gap.', true),
  ],
};
