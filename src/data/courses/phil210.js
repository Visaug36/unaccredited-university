// PHIL 210: Socratic Staring (Dr. Sokrates Blankstare, corrections by TA Fixwell)
// Real skill: critical thinking and learning from worked solutions. Socratic questioning,
// studying a solution actively (self-explanation, cover-and-redo), arguments (premises,
// validity, soundness), logical fallacies, checking AI answers, using AI honestly within the
// rules, and the Feynman technique.
import { mcq, tf, match, order, lec, read, video, diagram, assign, lab, forum, quiz, exam, module, badge } from '../kit.js';

const svg = (vb, inner) => `<svg viewBox="${vb}" role="img"><defs><marker id="pha" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" class="an-head"/></marker></defs>${inner}</svg>`;
const box = (x, y, w, h, t, s, c = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" class="an-box an-c${c}"/><text x="${x + w / 2}" y="${y + h / 2 - (s ? 4 : -5)}" text-anchor="middle" class="an-t">${t}</text>${s ? `<text x="${x + w / 2}" y="${y + h / 2 + 14}" text-anchor="middle" class="an-s">${s}</text>` : ''}`;
const arr = (d) => `<path d="${d}" class="an-arrow" marker-end="url(#pha)"/>`;

const REDO_LOOP = svg('0 0 660 220', `
  ${[['Try first', '5 minutes'], ['Read it', 'the solution'], ['Self-explain', 'why each step?'], ['Cover + redo', 'from the start'], ['Tomorrow', 'a similar one']].map(([t, s], i) => box(8 + i * 130, 40, 116, 60, t, s, i % 5)).join('')}
  ${[0, 1, 2, 3].map((i) => arr(`M${124 + i * 130} 70 H${136 + i * 130}`)).join('')}
  <path d="M456 100 C 456 170, 216 170, 216 104" class="an-dash" marker-end="url(#pha)"/>
  <text x="336" y="176" text-anchor="middle" class="an-s">stuck while redoing? go back only to the step you missed</text>
  <text x="330" y="208" text-anchor="middle" class="an-s">Staring skips every box except "Read it".</text>`);

const q = {
  m1: [
    mcq('A Socratic question is one that…', ['Makes you examine a claim: what do you mean, how do you know, what follows?', 'Ends the discussion', 'Asks the Oracle', 'Has a yes/no answer only'], 0),
    match('Match the Socratic question to its type.', [['"What exactly do you mean by productive?"', 'clarifying'], ['"How do you know that?"', 'evidence'], ['"What are you assuming here?"', 'assumptions'], ['"If that is true, what else must be true?"', 'implications']]),
  ],
  m2: [
    mcq('Best way to learn from a worked solution?', ['Explain each step to yourself, then cover it and redo the problem alone', 'Stare at it for 40 minutes', 'Copy it neatly', 'Read it once quickly'], 0),
    tf('Feeling that a solution "makes sense" while reading is not proof that you could solve it alone.', true, 'That feeling is called the illusion of competence. Test yourself.'),
  ],
  m3: [
    mcq('An argument is "valid" when…', ['If the premises were true, the conclusion would have to be true', 'The conclusion is true', 'Many people agree with it', 'Dr. Blankstare said it'], 0),
    mcq('"All philosophers stare. Basil stares at the vending machine. So Basil is a philosopher." This is…', ['Invalid: staring does not make you a philosopher', 'Valid and sound', 'Valid but unsound', 'A proof'], 0),
  ],
  m4: [
    match('Match the fallacy.', [['"Ignore that point, the person making it failed one quiz"', 'ad hominem'], ['"So you want us to never use AI at all?"', 'straw man'], ['"Either you buy the premium planner or you will never be organised"', 'false dilemma'], ['"Duke Sudo says so, and the sunglasses mean expertise"', 'appeal to authority']]),
    tf('Pointing out a fallacy does not prove the conclusion is false; it shows the argument does not support it.', true),
  ],
  m5: [
    mcq('An AI gives a confident answer with a source. Best move?', ['Check it: open the source, test the code or redo the key step', 'Trust it, it sounded sure', 'Copy it into the assignment', 'Ask it if it is sure and accept "yes"'], 0),
    tf('AI models can invent facts, citations and code that look right but are wrong.', true),
  ],
  m6: [
    mcq('Your course says AI may be used for explanations but not for writing answers. You…', ['Use it to explain concepts, write your own answers, and say how you used it if asked', 'Submit the AI\'s answer as your own', 'Paste it and change a few words', 'Ask Milo for his copy'], 0),
  ],
  m7: [
    order('The Feynman technique, in order:', ['Pick the concept', 'Explain it in simple words, as if to a 12-year-old', 'Find the gaps where you got stuck and go back to the source', 'Simplify again and use an example']),
  ],
};

export default {
  code: 'PHIL 210',
  slug: 'phil210',
  title: 'Socratic Staring: Understanding Answers You Didn\'t Write',
  instructor: 'blankstare',
  credits: 3,
  kind: 'real',
  category: 'Department of Philosophy (Pending)',
  banner: 'linear-gradient(135deg,#5C5470,#7FB685)',
  description: 'Dr. Sokrates Blankstare 🏛 teaches the method: ask the Oracle (an AI chatbot), receive the answer, and stare at it without blinking, like an ancient philosopher, until understanding descends from the heavens. It has not descended yet. TA Fixwell teaches the method that works.',
  skill: 'Think critically and learn properly from solutions: ask Socratic questions, study worked solutions actively, break down arguments (premises, validity, soundness), spot common fallacies, check AI answers instead of trusting them, use AI honestly within course rules, and explain ideas simply with the Feynman technique.',
  rejection: 'Rejected. The only thing we know is that we know nothing about your enrollment.',
  announcements: [
    { by: 'blankstare', title: 'A thought', body: 'The only thing I know is that I know nothing. I have been staring at this announcement for an hour to be sure.' },
    { by: 'fixwell', title: 'TA note', body: 'Every lecture now comes with a correction. Dr. Blankstare has been informed, and stared at the message for most of the afternoon.' },
    { by: 'advisor', title: 'Office hours', body: 'PHIL 210 office hours have been moved to 7:00 PM. Reason: none given. Dr. Blankstare is still staring at the old time.' },
  ],
  participants: ['blankstare', 'fixwell', 'advisor', 'later'],
  gradeFlavor: { letter: '?', comment: 'The only thing we know is that we do not know your grade.' },
  badges: [
    badge('phil-redo', '📝', 'Covered and Redone', 'Finished the worked-solution lab.', 'lab:phil210-m2-3'),
    badge('phil-fallacy', '🎯', 'Fallacy Hunter', 'Finished the fallacy lab.', 'lab:phil210-m4-3'),
    badge('phil-ai', '🤖', 'Checked the Oracle', 'Finished the AI checking lab.', 'lab:phil210-m5-2'),
    badge('phil-pass', '🏛️', 'Knows That They Know Something', 'Passed PHIL 210.', 'finish'),
  ],
  modules: [
    // ---------------------------------------------------------------- 1
    module('The Question', 'Socrates asked questions. Dr. Blankstare asks the Oracle.', [
      lec('Lecture 1: Ask the Oracle', `The Socratic method has been updated. Socrates asked questions. **Dr. Blankstare asks the Oracle.**

Step 1: paste the homework into the Oracle.
Step 2: receive the full solution.
Step 3: do not copy it yet. First, you must stare.`, { fix: `Correction by TA Fixwell: the real **Socratic method** is asking questions that test an idea until you find what holds up.

Six kinds of Socratic questions:
1. **Clarify:** "What exactly do you mean by…?"
2. **Assumptions:** "What are you assuming?"
3. **Evidence:** "How do you know? What would change your mind?"
4. **Viewpoints:** "How would someone who disagrees see it?"
5. **Implications:** "If that is true, what follows?"
6. **The question itself:** "Why does this question matter?"

Use them on your own answers before anyone else does. "Why does step 3 follow from step 2?" is worth more than 40 minutes of staring.` }),
      video('Video: This tool will help improve your critical thinking (TED-Ed)', 'vNDYUlxNIAA'),
      read('Reading: The Apology of Blankstare', '"I am wiser than other people, because I know that I did not solve this. The Oracle solved this. I only understand it. Eventually." The original Socrates, for the record, said he was wise because he knew what he did not know, and then went and asked questions until he did.'),
      quiz('Quiz 1: The Socratic method', q.m1, { time: 150 }),
    ]),
    // ---------------------------------------------------------------- 2
    module('The Stare', 'Learning from a solution you did not write.', [
      lec('Lecture 2: Staring technique', `Hold the answer at eye level. Do not blink. Lean forward 15 degrees. Whisper "hmm".

After 40 minutes, understanding arrives. If it does not arrive, stare harder. If it still does not arrive, say "the only thing I know is that I know nothing" and submit anyway.`, { fix: `Correction by TA Fixwell: staring gives you the **illusion of competence**: it looks clear, so you think you could do it. Test that.

**Active study of a worked solution:**
1. **Try the problem first,** even for 5 minutes. Then look.
2. **Self-explain every step:** why this step, which rule, what changed?
3. **Mark the step you could not have thought of.** That is the lesson.
4. **Cover the solution and redo it** alone from the start.
5. **Do a similar problem** a day later without looking.

If you get stuck at step 4, go back only to the step you missed, not the whole thing.` }),
      diagram('Diagram: the cover-and-redo loop', REDO_LOOP, 'Five boxes. Staring is only the second one.'),
      lab('Lab 2: Stare or study?', 'sorter', { title: 'Which one actually helps?', buckets: ['Real learning', 'Staring'], cards: [
        { text: 'Cover the solution and redo it from the start', bucket: 0, why: 'Proves you can do it.' },
        { text: 'Read the solution three times and nod', bucket: 1, why: 'Feels good, fades fast.' },
        { text: 'Write why each step follows from the last', bucket: 0, why: 'Self-explanation.' },
        { text: 'Try the problem for 5 minutes before looking', bucket: 0, why: 'You notice what you were missing.' },
        { text: 'Lean forward 15 degrees and whisper "hmm"', bucket: 1, why: 'Dr. Blankstare\'s method. Mild neck strain.' },
        { text: 'Solve a similar problem tomorrow without notes', bucket: 0, why: 'Spaced self-testing.' },
      ] }),
      assign('Assignment: Stare log', 'Pick a solved problem from one of your real courses. First, stare at it like Dr. Blankstare for 2 minutes and write what you think you understand. Then cover it and redo it. Report which step you could not redo, why it works, and how long the cover-and-redo took.', { min: 50, keywords: ['step', 'redo', 'why'] }),
      quiz('Quiz 2: Worked solutions', q.m2, { time: 120 }),
    ]),
    // ---------------------------------------------------------------- 3
    module('Arguments', 'Premises, conclusions, validity and soundness.', [
      lec('Lecture 3: What makes an argument work', `An **argument** is **premises** (reasons) that support a **conclusion**.

- **Valid:** if the premises were true, the conclusion **must** be true. The form works.
- **Sound:** valid **and** the premises are actually true.

Example, valid and sound:
1. All humans are mortal.
2. Dr. Blankstare is human.
3. So Dr. Blankstare is mortal.

Example, valid but **unsound**:
1. Everyone who asks the Oracle gets an A.
2. Milo asks the Oracle.
3. So Milo gets an A. (Premise 1 is false. Ask Milo\'s transcript.)

Example, **invalid**:
1. All philosophers stare.
2. Basil stares (at the vending machine).
3. So Basil is a philosopher. (Other people stare too. Basil was choosing a snack.)

**To check an argument:** write out the premises, ask if the conclusion really follows, then ask if each premise is true.`),
      lab('Lab 3: Does it follow?', 'sorter', { title: 'Valid or invalid?', buckets: ['Valid', 'Invalid'], cards: [
        { text: 'If it rains, the ground gets wet. It rained. So the ground is wet.', bucket: 0, why: 'The classic valid form.' },
        { text: 'If it rains, the ground gets wet. The ground is wet. So it rained.', bucket: 1, why: 'A hose can wet the ground too.' },
        { text: 'All professors arrive on time. Prof. Later is a professor. So Prof. Later arrives on time.', bucket: 0, why: 'Valid form. The first premise is the problem: unsound. (He is five minutes away.)' },
        { text: 'Some students use AI. Ivy is a student. So Ivy uses AI.', bucket: 1, why: '"Some" does not guarantee Ivy.' },
        { text: 'No owls need umbrellas. Hoot Overdue is an owl. So Hoot Overdue needs no umbrella.', bucket: 0, why: 'Valid. Whether the first premise is true is between Hoot and the weather.' },
      ] }),
      quiz('Quiz 3: Arguments', q.m3, { time: 150 }),
    ]),
    // ---------------------------------------------------------------- 4
    module('Fallacies', 'Common ways arguments go wrong.', [
      lec('Lecture 4: The fallacy zoo', `A **fallacy** is a mistake in reasoning that can make a bad argument sound convincing.

- **Ad hominem:** attacking the person instead of the point.
- **Straw man:** twisting someone's view into a weaker one, then attacking that.
- **False dilemma:** only two options when there are more.
- **Appeal to authority:** "an expert said it", when they are not an expert on this, or no evidence is given.
- **Slippery slope:** "if we allow X, disaster Z will follow", with no reason for each step.
- **Bandwagon:** "everyone does it".
- **Hasty generalisation:** one or two cases turned into a rule.
- **Post hoc:** B came after A, so A caused B.

Spotting a fallacy means the argument does not support its conclusion. The conclusion could still be true for other reasons.`),
      video('Video: Logical fallacies explained in 11 minutes', 'pCg-SNOteQQ'),
      lab('Lab 4: Name the fallacy', 'sorter', { title: 'Which fallacy?', buckets: ['Ad hominem', 'Straw man', 'False dilemma', 'Post hoc'], cards: [
        { text: '"Don\'t listen to TA Fixwell about study plans, she is always busy."', bucket: 0, why: 'Attacks the person, not the point.' },
        { text: '"TA Fixwell says check AI answers. So she wants us to do everything by hand, like it is 1850?"', bucket: 1, why: 'Twists the view.' },
        { text: '"Either you copy the Oracle or you fail."', bucket: 2, why: 'You could also learn it.' },
        { text: '"I wore my lucky socks and passed, so the socks made me pass."', bucket: 3, why: 'After does not mean because of.' },
        { text: '"You failed one quiz? Then you\'re either a genius or hopeless."', bucket: 2, why: 'There are more options.' },
      ] }),
      quiz('Quiz 4: Fallacies', q.m4, { time: 150 }),
    ], { surprise: { type: 'noshow', text: 'Dr. Blankstare did not come. The doctor was found in the library, staring at the Module 4 slides, and reports being "almost there".', item: 0 } }),
    // ---------------------------------------------------------------- 5
    module('Checking the Oracle', 'How to check an AI answer before you trust it.', [
      lec('Lecture 5: The Oracle is sometimes wrong', `AI tools are useful and **confidently wrong** sometimes. They can invent facts, sources and code that look perfect.

**How to check an AI answer:**
- **Ask for the reasoning,** then check each step yourself (Module 2).
- **Run it:** test code with real inputs, including edge cases.
- **Open the sources.** Do they exist, and do they say that?
- **Cross-check** a key fact in a textbook, the lecture notes or an official site.
- **Change the question slightly.** If the answer flips, be careful.
- **Ask it to quiz you** instead of giving answers, so you practise retrieval.

A good prompt for learning: "Don't give me the answer. Give me a hint for the next step, then check my attempt."`),
      lab('Lab 5: Write a learning prompt', 'textcheck', { title: 'Use the Oracle to learn, not to copy', tasks: [
        {
          title: 'Ask for help without getting the answer', multiline: true, placeholder: 'I am stuck on…',
          text: 'Write a prompt for an AI tool about a homework problem you are stuck on. It should say what you tried, ask for a hint (not the full answer), and ask it to check your next attempt.',
          check: (v) => {
            const rules = [[/tried|attempt|my (work|answer|step)|so far/i.test(v), 'Says what you tried'], [/hint|nudge|clue/i.test(v), 'Asks for a hint'], [/(don'?t|do not|without) (give|show|tell)|not the (full )?(answer|solution)/i.test(v), 'Asks it not to give the full answer'], [/check|correct|feedback|review/i.test(v), 'Asks it to check your next attempt']];
            return { ok: rules.every((r) => r[0]), rules };
          },
          hint: 'I am stuck on this integral. So far I tried substitution with u = x² but got lost. Don\'t give me the full answer, just a hint for the next step, then check my attempt when I send it.',
        },
      ] }),
      quiz('Quiz 5: Checking AI', q.m5, { time: 120 }),
    ]),
    // ---------------------------------------------------------------- 6
    module('Honest Use', 'Using AI within the rules.', [
      lec('Lecture 6: What is allowed?', `Rules on AI differ between courses and universities. **Read the syllabus,** and ask the instructor when it is unclear.

**Usually fine:** asking AI to explain a concept, quiz you, or give feedback on your own draft, when the course allows it.
**Usually not fine:** submitting AI-written answers, code or essays as your own work, or using it in a closed-book exam.
**Be transparent:** if the course asks, say what you used and how.

Why it matters beyond the grade: the exam, the interview and the job will test **you**, not the Oracle.`),
      lab('Lab 6: Deadline night', 'cyoa', { title: 'Assignment due at midnight', start: 'a', nodes: {
        a: { text: '10 PM. Assignment due at midnight. The syllabus says AI may explain concepts but answers must be your own. Milo sends you the Oracle\'s full solution.', choices: [
          { label: 'Ignore the full solution, ask AI to explain the concept you are stuck on', to: 'b', pts: 3 },
          { label: 'Submit the Oracle\'s solution with your name on it', to: 'x1', pts: 0 },
        ] },
        b: { text: '11:15 PM. You understand it and wrote two answers. One question is still unclear.', choices: [
          { label: 'Submit what you have and email the professor a short question about the last part', to: 'win', pts: 3 },
          { label: 'Copy the last answer from Milo\'s copy of the Oracle\'s solution', to: 'x2', pts: 0 },
        ] },
        x1: { text: 'Three students submitted the same solution with the same mistake. Milo is one of them. Dr. Blankstare stares at the email from the department for a very long time.', end: true },
        x2: { text: 'The last answer is wrong (the Oracle made it up) and now it is also not yours.', end: true },
        win: { text: 'Mostly done, all yours, and the professor replies with a hint. Socrates would approve.', end: true },
      } }),
      quiz('Quiz 6: Honest use', q.m6, { time: 90 }),
    ]),
    // ---------------------------------------------------------------- 7
    module('Explain It Simply', 'The Feynman technique.', [
      lec('Lecture 7: If you cannot explain it, you do not know it yet', `The **Feynman technique** (named after a physicist famous for clear explanations):
1. Pick a concept.
2. **Explain it in plain words,** as if to a 12-year-old, out loud or on paper.
3. Where you get stuck or use jargon you cannot explain, that is a **gap**. Go back to the source.
4. Simplify again and add an **example**.

Dr. Blankstare\'s version: explain it to the campus owl, Hoot Overdue. If Hoot falls asleep, start again.`),
      assign('Assignment: Feynman one concept', 'Choose one concept from any of your real courses. Write a plain-language explanation for a 12-year-old (no unexplained jargon), add one example, and list the gap you found while writing it and how you filled it.', { min: 60, keywords: ['example', 'gap'] }),
      quiz('Quiz 7: Feynman', q.m7, { time: 90 }),
    ]),
    // ---------------------------------------------------------------- 8
    module('Enlightenment', 'The final dialogue.', [
      lec('Lecture 8: The final dialogue', `Final project: a short **Socratic dialogue**.

Pick a claim (for example: "Using AI for homework is always cheating", or "A tidy desk means a tidy mind"). Write a dialogue between Dr. Blankstare and a student, 10 to 15 lines, where questions test the claim: clarify it, find the assumptions, ask for evidence, consider other views and the implications.

End with what the dialogue concluded, or what is still unknown. "The only thing I know is that I know nothing" is allowed once.`),
      assign('Assignment: A Socratic dialogue (final)', 'Write the dialogue described in Lecture 8. Then, in 3 to 5 sentences, name one argument in it, say whether it is valid and sound, and point out any fallacy that appears.', { min: 100, keywords: ['valid', 'evidence', 'assum', 'fallacy'] }),
      forum('Discussion: Do you know nothing?', 'Post one thing you know. Dr. Blankstare will reply that you do not know it. Reply with a Socratic question.'),
    ]),
  ],
  midterm: exam('PHIL 210 Midterm: Modules 1–4', [...q.m1, ...q.m2, ...q.m3, ...q.m4], { time: 1200, tries: 2, after: 4 }),
  final: exam('PHIL 210 Final Exam', [q.m1[1], q.m2[0], q.m3[0], q.m4[0], ...q.m5, ...q.m6, ...q.m7], { time: 1200, tries: 2 }),
};
