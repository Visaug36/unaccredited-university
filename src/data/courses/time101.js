// TIME 101: Time Management, Taught by a Man Who Is Five Minutes Away (Prof. Seymour Later, TA Fixwell)
// The core course (auto-enrolled for everyone). Prof. Later never shows up and is the bad example;
// TA Fixwell's corrections teach the real method: credit load and real workload, planning a semester
// from the syllabus, building a week, estimating honestly (planning fallacy) and time blocking,
// prioritising (urgent vs important), focus sessions and notifications, spaced study and active
// recall, and sleep.
import { mcq, tf, fill, match, order, lec, read, slides, video, anim, diagram, assign, lab, forum, quiz, exam, module, badge } from '../kit.js';

const svg = (vb, inner) => `<svg viewBox="${vb}" role="img">${inner}</svg>`;

const BAD_VS_GOOD = svg('0 0 600 210', `
  <text x="150" y="18" text-anchor="middle" class="an-t">ADVISOR-9000's Tuesday</text><text x="450" y="18" text-anchor="middle" class="an-t">A sane Tuesday</text>
  ${[8, 10, 12, 14, 16, 18, 20].map((h, i) => `<text x="8" y="${44 + i * 24}" class="an-s">${h}:00</text><path d="M48 ${40 + i * 24} H590" class="an-dash"/>`).join('')}
  <rect x="60" y="34" width="180" height="22" rx="5" class="an-box an-c3"/><text x="150" y="50" text-anchor="middle" class="an-s">class 8:00</text>
  <rect x="60" y="130" width="180" height="22" rx="5" class="an-box an-c3"/><text x="150" y="146" text-anchor="middle" class="an-s">class 17:00</text>
  <rect x="60" y="178" width="180" height="22" rx="5" class="an-box an-c3"/><text x="150" y="194" text-anchor="middle" class="an-s">class 19:00</text>
  <text x="150" y="100" text-anchor="middle" class="an-s">9-hour gap, used for nothing</text>
  <rect x="360" y="34" width="180" height="22" rx="5" class="an-box an-c0"/><text x="450" y="50" text-anchor="middle" class="an-s">class 9:00</text>
  <rect x="360" y="58" width="180" height="22" rx="5" class="an-box an-c0"/><text x="450" y="74" text-anchor="middle" class="an-s">class 10:00</text>
  <rect x="360" y="82" width="180" height="22" rx="5" class="an-box an-c2"/><text x="450" y="98" text-anchor="middle" class="an-s">lunch + walk</text>
  <rect x="360" y="106" width="180" height="22" rx="5" class="an-box an-c1"/><text x="450" y="122" text-anchor="middle" class="an-s">study block 13:00–15:00</text>
  <text x="450" y="160" text-anchor="middle" class="an-s">home before rush hour</text>`);

const EISENHOWER = svg('0 0 460 300', `
  <rect x="60" y="30" width="190" height="120" class="an-box an-c3"/><text x="155" y="80" text-anchor="middle" class="an-t">DO NOW</text><text x="155" y="100" text-anchor="middle" class="an-s">urgent + important</text><text x="155" y="118" text-anchor="middle" class="an-s">exam tomorrow</text>
  <rect x="250" y="30" width="190" height="120" class="an-box an-c0"/><text x="345" y="80" text-anchor="middle" class="an-t">SCHEDULE</text><text x="345" y="100" text-anchor="middle" class="an-s">important, not urgent</text><text x="345" y="118" text-anchor="middle" class="an-s">project due in 3 weeks</text>
  <rect x="60" y="150" width="190" height="120" class="an-box an-c1"/><text x="155" y="200" text-anchor="middle" class="an-t">DELEGATE / LIMIT</text><text x="155" y="220" text-anchor="middle" class="an-s">urgent, not important</text><text x="155" y="238" text-anchor="middle" class="an-s">most notifications</text>
  <rect x="250" y="150" width="190" height="120" class="an-box an-c4"/><text x="345" y="200" text-anchor="middle" class="an-t">DROP</text><text x="345" y="220" text-anchor="middle" class="an-s">neither</text><text x="345" y="238" text-anchor="middle" class="an-s">endless scrolling</text>
  <text x="250" y="20" text-anchor="middle" class="an-s">urgent ←   → not urgent</text>
  <text x="30" y="150" text-anchor="middle" class="an-s" transform="rotate(-90 30 150)">important ↑</text>`);

const SPACING = svg('0 0 560 190', `
  <path d="M40 160 H540 M40 160 V20" class="an-axis"/><text x="290" y="182" text-anchor="middle" class="an-s">days</text><text x="44" y="16" class="an-s">how much you remember</text>
  <path d="M50 30 C 80 120, 110 140, 140 148" class="an-dash"/>
  <path d="M50 30 C 70 70, 90 85, 110 90 L110 34 C 140 70, 170 80, 200 84 L200 36 C 250 60, 300 66, 340 70 L340 38 C 400 52, 460 56, 530 58" class="an-curve"/>
  <text x="150" y="140" class="an-s">no review: forget fast</text><text x="380" y="34" class="an-s">each review flattens the curve</text>`);

const q = {
  m1: [
    mcq('A common rule of thumb for study time outside class is…', ['0 hours per credit', 'About 2–3 hours per credit per week', '10 hours per credit per day', 'Only before exams'], 1, 'A 15-credit semester is then roughly 30–45 hours a week outside class, plus class time.'),
    fill('15 credits × 2 hours outside class per credit. Hours per week outside class? (number only)', ['30'], '15 × 2 = 30.'),
    tf('Taking the maximum credits every semester is always the fastest way to graduate.', false, 'Overload often leads to dropped or failed courses, which costs more time. Sustainable beats maximum.'),
    mcq('Prof. Later says "credits are just a number, the work happens later". The real lesson is…', ['Credits are free', 'Each credit is a weekly commitment of hours, so choose a load that fits your work, commute, family and health', 'Always take 9 credits', 'Always take 24 credits'], 1, 'Load is a personal decision based on time and energy, not a fixed number.'),
  ],
  m2: [
    order('Put this prerequisite chain in order.', ['Calculus I', 'Calculus II', 'Differential Equations', 'Signals and Systems']),
    tf('Delaying one prerequisite can push back several later courses.', true, 'Chains cascade. Plan the longest chains first.'),
    mcq('The best time to put every deadline of the semester into one calendar is…', ['The night before the final', 'Week 1, straight from each syllabus', 'When a reminder email arrives', 'Later'], 1, 'A "syllabus harvest" in week 1 means no deadline surprises in week 9.'),
    mcq('Backward planning means…', ['Starting from the deadline and scheduling each step before it', 'Walking backwards to class', 'Doing the last step first', 'Planning after the deadline'], 0, 'Due in week 10? Draft by week 8, outline by week 6, sources by week 4.'),
  ],
  m3: [
    mcq('Which weekly pattern usually wastes the most time?', ['Classes back to back in the morning', 'One class at 8:00, one at 17:00 and one at 19:00 on the same day', 'Two classes and a study block', 'A free afternoon'], 1, 'Long gaps you cannot use well, plus commuting at the worst times.'),
    tf('Commute time should count as part of your weekly schedule.', true, 'An hour each way, five days a week, is 10 hours. Plan around it.'),
    mcq('A good use of a 2-hour gap between classes is…', ['Scrolling', 'A planned study block for a specific task', 'Waiting for Prof. Later', 'Leaving campus and coming back'], 1, 'Gaps become valuable when you decide in advance what they are for.'),
  ],
  m4: [
    mcq('Time blocking means…', ['Blocking people in your contacts', 'Giving every part of your day a planned job on the calendar', 'Working with no breaks', 'Never planning'], 1, 'You decide in advance what each block is for, then adjust as the day changes.'),
    tf('The planning fallacy is our tendency to underestimate how long tasks take, even when similar tasks ran late before.', true, 'Add a buffer: many people multiply their estimate by 1.5.'),
    mcq('You estimate a report will take 4 hours. Applying a 1.5× buffer you should block…', ['2 hours', '4 hours', '6 hours', '10 hours'], 2, '4 × 1.5 = 6.'),
    mcq('Prof. Later has said "five minutes away" for 40 minutes. This is a textbook case of…', ['The planning fallacy', 'Good time blocking', 'Spaced repetition', 'A rest day'], 0, 'Optimistic estimates, repeated, with no buffer.'),
  ],
  m5: [
    match('Place each task in the Eisenhower matrix.', [['Exam tomorrow', 'Do now'], ['Project due in 3 weeks', 'Schedule'], ['Most notifications', 'Limit / delegate'], ['Endless scrolling', 'Drop']]),
    tf('Important-but-not-urgent tasks are where most long-term progress happens.', true, 'Exercise, learning, planning and big projects rarely feel urgent until it is too late.'),
    mcq('A big task feels impossible to start. Best first move?', ['Wait for motivation', 'Break it into a small first step you can do in 15 minutes', 'Do it all at 3 AM', 'Start it later'], 1, 'Small concrete steps beat waiting to "feel ready".'),
  ],
  m6: [
    mcq('During a focus session, the phone works best…', ['Face down on the desk', 'In another room, with only the people who matter allowed through', 'In your hand, just in case', 'On loud'], 1, 'Even a phone lying face down pulls at your attention.'),
    mcq('The classic Pomodoro is…', ['5 minutes work, 25 minutes break', '25 minutes focused work, then a short break', 'Work until you drop', '2 hours of focus'], 1, '25 minutes work, 5 minutes break, a longer break after four rounds.'),
    tf('Allowing repeated calls through (a second call within a few minutes) is a good exception to keep in Do Not Disturb.', true, 'Two calls in a row often mean it is urgent.'),
    mcq('A thought pops up mid-session ("reply to Milo"). Best move?', ['Reply now', 'Write it on a distraction pad and deal with it on the break', 'Give up on the session', 'Open the group chat "for a second"'], 1, 'The pad keeps the thought without breaking the block.'),
  ],
  m7: [
    mcq('Spaced repetition means…', ['Studying everything the night before', 'Reviewing material over increasing intervals (1 day, 3 days, a week…)', 'Studying in space', 'Reading the same page 10 times in a row'], 1, 'Spacing reviews out beats cramming for long-term memory (the spacing effect).'),
    tf('Testing yourself (practice questions, flashcards) is usually more effective than just re-reading notes.', true, 'Retrieval practice strengthens memory more than re-reading.'),
    mcq('Interleaving means…', ['Mixing different problem types in one session', 'Doing 20 identical problems in a row', 'Studying with the lights off', 'Skipping every other lecture'], 0, 'Mixing forces you to choose the method, which is what the exam asks.'),
  ],
  m8: [
    mcq('Most adults need about…', ['4–5 hours of sleep', '7–9 hours of sleep', '12 hours of sleep', 'Sleep is optional'], 1, 'Teenagers need even more (around 8–10).'),
    tf('Pulling an all-nighter before an exam usually improves performance.', false, 'Sleep helps consolidate what you learned. Sleep loss hurts memory and attention.'),
    mcq('Caffeine\'s effects last a long time because…', ['It is a vitamin', 'Its half-life is several hours (around 5 on average), so an evening coffee is still in your system at bedtime', 'It never leaves the body', 'It only works in the morning'], 1, 'Cut caffeine in the afternoon if you sleep badly.'),
  ],
};

export default {
  code: 'TIME 101',
  slug: 'time101',
  title: 'Time Management, Taught by a Man Who Is Five Minutes Away',
  instructor: 'later',
  co: ['fixwell'],
  credits: 3,
  kind: 'core',
  excuseGenerator: true,
  category: 'Core (mandatory for everyone)',
  banner: 'linear-gradient(135deg,#0F4C5C,#F6AA1C)',
  description: 'The core course of Unaccredited University. Prof. Seymour Later has never once arrived at his own lecture; he is always five minutes away. His voice memos, recorded in traffic, are the perfect example of what not to do. TA Tamsin Fixwell corrects every one of them and teaches the method that works: a credit load you can carry, a semester planned from the syllabus, a week without wasted gaps, honest estimates, time blocking, priorities, focus sessions, spaced study and sleep.',
  skill: 'Plan a semester and a week you can sustain: turn credits into real hours, harvest every deadline from the syllabus, build a week around your commute, estimate with buffers and time-block, prioritise with the Eisenhower matrix, run focus sessions with smart notification settings, study with spacing and active recall, and protect your sleep.',
  rejection: 'Your enrollment will be processed later. (Prof. Later is processing it. He is five minutes away.)',
  announcements: [
    { by: 'later', title: 'On my way', body: 'Five minutes away. Start without me. Do not start the quiz without me. Actually, start the quiz.' },
    { by: 'fixwell', title: 'TA note', body: 'Every lecture in this course is a voice memo from Prof. Later, followed by a correction from me. Read both. The memo shows the habit; the correction shows the fix.' },
    { by: 'advisor', title: 'Schedule update', body: 'TIME 101 has been moved to 7:00 PM. The previous time was also 7:00 PM. This message has been read.' },
    { by: 'dean', title: 'Why this course is mandatory', body: 'Every student takes TIME 101, because every student will one day be five minutes away from something. We would like that day to be rare.' },
  ],
  participants: ['later', 'fixwell', 'advisor', 'dean'],
  gradeFlavor: { letter: 'A (on time)', comment: 'Your grade arrived on time. Your professor is still five minutes away.' },
  badges: [
    badge('time-hours', '⏳', 'Hours Accounted For', 'Submitted the credit-load calculator lab.', 'lab:time101-m1-3'),
    badge('time-architect', '🗓️', 'Schedule Architect', 'Submitted a weekly schedule in the builder.', 'lab:time101-m3-3'),
    badge('time-matrix', '🧭', 'Urgent vs Important', 'Submitted the Eisenhower sorting lab.', 'lab:time101-m5-4'),
    badge('time-focus', '🔕', 'Smart Silence', 'Submitted the focus settings lab.', 'lab:time101-m6-5'),
    badge('time-mid', '⏱️', 'Halfway, On Time', 'Took the TIME 101 midterm.', 'midterm'),
    badge('time-pass', '🏁', 'Arrived Before the Professor', 'Passed TIME 101. You were early. He was not.', 'finish'),
  ],
  modules: [
    // ---------------------------------------------------------------- 1
    module('Where the hours actually go', 'What a credit costs in hours, and how to choose a load you can carry.', [
      lec('Lecture 1: Credits are just a number (voice memo)', `*Voice memo from Prof. Later, recorded at a red light:*

"Welcome, everyone. Sorry, I am five minutes away. Quick note on credits: they are just a number on your transcript. Take as many as you can, the work happens later. I always say: why do it now when you can do it later? Okay, light is green, see you in five."`, { fix: `Correction by TA Fixwell: a credit is a **weekly commitment of hours**, not a number.

- A common rule of thumb is **2–3 hours of work outside class per credit per week**.
- **15 credits** ≈ 15 hours in class + **30–45 hours** outside = a full-time job or more.
- Labs, projects and hard courses often take more.
- Now add your **commute**, any **job**, family duties, sport and **sleep**, and see what is really left.

**Choosing a load:** list your fixed commitments, estimate study hours per course, and pick a load that leaves room for sleep and life. A course you fail or drop costs more time than a lighter semester.

"The work happens later" is how the work happens at 3 AM.` }),
      anim('Chart: a week at 15 credits (illustrative)', 'bars', 'One possible week. Your numbers will differ.', { bars: [['In class', 15], ['Study outside class', 35], ['Commute', 10], ['Sleep', 56], ['Everything else', 52]], unit: ' h', max: 60 }),
      lab('Lab 1: The credit-load calculator', 'calc', {
        title: 'How many credits fit in your week?',
        help: 'Slide to your real numbers. The week has 168 hours; see what is left after everything that is not optional.',
        inputs: [
          { id: 'cr', label: 'Credits this semester', min: 6, max: 24, step: 1, value: 18 },
          { id: 'per', label: 'Study hours outside class per credit', min: 1, max: 3, step: 0.5, value: 1.5, unit: ' h' },
          { id: 'sleep', label: 'Sleep per night', min: 5, max: 9, step: 0.5, value: 6.5, unit: ' h' },
          { id: 'commute', label: 'Commute per week', min: 0, max: 15, step: 1, value: 6, unit: ' h' },
          { id: 'job', label: 'Paid work per week', min: 0, max: 30, step: 2, value: 10, unit: ' h' },
        ],
        calc: (v) => {
          const school = v.cr * (1 + v.per);
          const sleep = v.sleep * 7;
          const life = 21; // meals, chores, getting ready: about 3 hours a day
          const left = 168 - school - sleep - v.commute - v.job - life;
          return {
            rows: [['Class + study hours per week', `${school} h`], ['Sleep per week', `${sleep} h`], ['Meals, chores, getting ready (about 3 h a day)', `${life} h`], ['Hours left for rest, friends and the unexpected', `${left} h`]],
            checks: [[v.sleep >= 7, 'At least 7 hours of sleep a night'], [v.per >= 2, 'At least 2 study hours per credit (honest estimate)'], [left >= 14, 'At least 14 free hours a week (2 a day) as a buffer'], [school <= 60, 'School work stays at 60 hours a week or less']],
          };
        },
      }, 'Find a credit load where all four checks pass with your real commute and job.'),
      assign('Assignment: your real week', `List your fixed weekly commitments with hours (classes, commute, work, family, sport, volunteering, sleep). Then:

- How many hours are left for studying?
- Using 2 hours per credit, how many credits can you realistically carry?`, { min: 50, keywords: ['hours', 'credits', 'commute', 'sleep', 'study', 'week'] }),
      quiz('Quiz 1: Workload', q.m1, { time: 300 }),
    ], { surprise: { type: 'noshow', text: 'Prof. Later is five minutes away. He has been five minutes away since 9:00.', item: 0 } }),
    // ---------------------------------------------------------------- 2
    module('Planning the semester', 'Harvest every deadline in week 1, plan backwards, and protect your prerequisite chains.', [
      lec('Lecture 2: I plan the semester in week 14 (voice memo)', `*Voice memo from Prof. Later, recorded in a parking lot:*

"Planning the semester? I do it in week 14. By then you know which deadlines are real, because they are the ones that are tomorrow. The syllabus is more of a suggestion. I have not read mine. Parking now. Five minutes."`, { fix: `Correction by TA Fixwell: plan the semester **once, in week 1**, and adjust as you go.

**1. Syllabus harvest (30 minutes, week 1):** open every syllabus and copy every quiz, lab, project, midterm and final into **one calendar**. Add the grading weights next to each.

**2. Spot the crunch weeks.** Three deadlines in week 9? You know that now, not in week 9.

**3. Plan backwards** from each big deadline: project due in week 10 → draft by week 8 → outline by week 6 → sources by week 4. Put each step in the calendar.

**4. Protect the prerequisite chains.** Draw your program's chains (Calculus I → II → Differential Equations → Signals…). Plan the longest chains first; one delay early can push several courses later. Check which courses run only in fall or only in spring.

**5. Registration:** prepare a plan A and a plan B before it opens. Popular sections fill fast.` }),
      read('Case file: the reading list that arrived later', `Milo did not read the syllabus. In week 9 he discovered three things at once: a project worth 30% due Friday, a lab report due Thursday, and a midterm on Wednesday. All three had been in the syllabus since week 1.

Wren did a 30-minute syllabus harvest in week 1. She saw the same week 9, started the project in week 6, and spent week 9 studying for the midterm.

Same courses. Same week 9. One calendar.`),
      assign('Assignment: harvest your syllabi', `Take the syllabi of your real courses (or one course if that is all you have). List every graded item with its date and weight, then name your two heaviest weeks and one backward plan (three steps with dates) for the biggest deadline.`, { min: 50, keywords: ['deadline', 'week', 'weight', 'calendar', 'plan'] }),
      quiz('Quiz 2: The semester plan', q.m2, { time: 240 }),
    ]),
    // ---------------------------------------------------------------- 3
    module('Building the week', 'Avoid the 8–5–7 day, respect your commute, and use gaps on purpose.', [
      lec('Lecture 3: Principles of a good week', `Prof. Later did not record a memo for this one. TA Fixwell writes:

- **Cluster classes** on fewer days or in compact blocks, so gaps are either short or long enough to use.
- **Count your commute.** If the bus takes an hour, an 8:00 class means leaving before 7:00. Avoid travelling in rush hour when you can.
- **Plan the gaps.** A 2-hour gap is a study block with a specific task, not dead time.
- **Protect one rest day**, or at least one free evening.
- **Do not stack** three hard courses (or exams) on the same day.
- **Leave buffers** for errands, illness and the unexpected. Something always comes up.`),
      diagram('Diagram: ADVISOR-9000\'s Tuesday vs a sane Tuesday', BAD_VS_GOOD),
      lab('Lab 2: build a week that survives contact with reality', 'schedule', { title: 'Build your week', help: 'Place each session. Tap a session, then a slot. Make all the checks green.', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], slots: ['8:00', '10:00', '12:00', '14:00', '16:00', '19:00'], items: [
        { id: 'c1', name: 'Circuits lecture' }, { id: 'c2', name: 'Circuits lecture 2' }, { id: 'd1', name: 'Diff Eq' }, { id: 'd2', name: 'Diff Eq 2' },
        { id: 'p1', name: 'Programming' }, { id: 'p2', name: 'Programming lab' }, { id: 's1', name: 'Study block' }, { id: 's2', name: 'Study block' },
        { id: 'g', name: 'Gym / football' },
      ], rules: ['restDay', 'maxPerDay:3', 'noBackToBack', 'noLate'], note: 'ADVISOR-9000 will move it to 7 PM either way.' }, 'Nine sessions, six days. Keep a rest day, max three per day, breaks between sessions, nothing at 19:00.'),
      quiz('Quiz 3: The weekly schedule', q.m3, { time: 240 }),
    ], { surprise: { type: 'moved7pm', text: 'ADVISOR-9000 moved this module to 7:00 PM. The module is about not having classes at 7:00 PM.' } }),
    // ---------------------------------------------------------------- 4
    module('Estimating honestly and time blocking', 'Stop underestimating, add buffers, and give every hour a job.', [
      lec('Lecture 4: Everything takes five minutes (voice memo)', `*Voice memo from Prof. Later, recorded on a roundabout:*

"Estimating is easy. Everything takes five minutes. The report? Five minutes. Grading? Five minutes. Getting to campus? Five minutes, which is why I am five minutes away. If something takes longer, that is the task's fault. Third exit. No, fourth."`, { fix: `Correction by TA Fixwell: that is the **planning fallacy**: we consistently underestimate how long things take, even when we know similar tasks ran late before. Prof. Later is not a bad person. He is an optimistic estimator with no buffer.

**Fix your estimates:**
- Look at how long a **similar task took last time** (keep notes).
- Break big tasks into parts and estimate each part.
- **Add a buffer.** Many people multiply their estimate by **1.5**.

**Time blocking:** plan the day as blocks on the calendar: "13:00–15:00 Diff Eq problem set", "15:00–15:30 break and walk", "20:00 gym".
- Plan tomorrow\'s blocks **the evening before** (10 minutes).
- Put the **hardest work in your best-energy hours**.
- Group small tasks (messages, errands) into **one block** instead of scattering them.
- When the plan breaks (it will), **re-plan the rest of the day** instead of giving up on it.` }),
      video('Video: Time block planning', 'HOcH2Piu4GI'),
      lab('Lab 3: The buffer calculator', 'calc', {
        title: 'Will this week actually fit?',
        help: 'Estimate three tasks for this week, choose a buffer, and compare with the free study hours you really have.',
        inputs: [
          { id: 'a', label: 'Lab report (your estimate)', min: 1, max: 10, step: 0.5, value: 3, unit: ' h' },
          { id: 'b', label: 'Problem set (your estimate)', min: 1, max: 10, step: 0.5, value: 4, unit: ' h' },
          { id: 'c', label: 'Reading + notes (your estimate)', min: 1, max: 10, step: 0.5, value: 2, unit: ' h' },
          { id: 'buf', label: 'Buffer multiplier', min: 1, max: 2, step: 0.1, value: 1, unit: '×' },
          { id: 'free', label: 'Free study hours this week', min: 4, max: 30, step: 1, value: 12, unit: ' h' },
        ],
        calc: (v) => {
          const raw = v.a + v.b + v.c;
          const planned = Math.round(raw * v.buf * 10) / 10;
          const realistic = Math.round(raw * 1.5 * 10) / 10;
          return {
            rows: [['Raw estimate', `${raw} h`], ['With your buffer', `${planned} h`], ['If reality is 1.5× your raw estimate', `${realistic} h`], ['Free hours this week', `${v.free} h`]],
            checks: [[v.buf >= 1.3, 'Buffer of at least 1.3×'], [planned <= v.free, 'The buffered plan fits in your free hours'], [realistic <= v.free, 'Even a 1.5× overrun still fits'], [v.free - planned <= 8, 'Not more than 8 spare hours unplanned (use them on purpose)']],
          };
        },
      }, 'If the plan only fits with no buffer, the plan does not fit.'),
      forum('Discussion: plan tomorrow in blocks', 'Post tomorrow\'s plan as time blocks (leave out private details). After the day, reply to your own post: what ran over, and by how much?'),
      quiz('Quiz 4: Estimating and time blocking', q.m4, { time: 240 }),
    ], { surprise: { type: 'noshow', text: 'Prof. Later estimated he would arrive in five minutes. TA Fixwell has added a 1.5× buffer. He is now seven and a half minutes away.', item: 0 } }),
    // ---------------------------------------------------------------- 5
    module('Prioritising', 'Urgent vs important, and how to start what you keep postponing.', [
      lec('Lecture 5: The Eisenhower matrix', `*Voice memo from Prof. Later:* "My priority system: if it is due today, I do it tomorrow. If it is due tomorrow, I do it later. Everything else, I do much later."

TA Fixwell: here is the system that works. Sort tasks on two questions: **is it important?** (does it move your goals) and **is it urgent?** (does it need doing now).

- **Urgent + important → do now** (exam tomorrow, a real deadline).
- **Important, not urgent → schedule it** (the project due in three weeks, exercise, learning). This box is where long-term progress lives, so give it calendar time.
- **Urgent, not important → limit or delegate** (most notifications and interruptions).
- **Neither → drop** (endless scrolling).

**Starting the task you keep postponing:** break it into a first step you can do in 15 minutes ("open the file and write the headings"). Starting is the hardest part.`),
      diagram('Diagram: the Eisenhower matrix', EISENHOWER),
      video('Video: The Eisenhower matrix, explained in 2 minutes', 'tT89OZ7TNwc'),
      lab('Lab 4: sort the to-do list', 'sorter', { title: 'Urgent and important?', help: 'Put each task where it belongs.', buckets: ['Do now', 'Schedule', 'Limit / delegate', 'Drop'], cards: [
        { text: 'Final exam tomorrow at 9', bucket: 0, why: 'Urgent and important.' },
        { text: 'Capstone project due in 4 weeks', bucket: 1, why: 'Important, not urgent yet: schedule blocks now.' },
        { text: 'Group chat asking "who\'s coming tonight?"', bucket: 2, why: 'Feels urgent, rarely important. Answer in one batch.' },
        { text: 'Watching short videos "for 5 minutes"', bucket: 3, why: 'Neither. (It was never 5 minutes.)' },
        { text: 'Weekly gym session', bucket: 1, why: 'Important for health, never urgent: schedule it.' },
        { text: 'Registration closes tonight', bucket: 0, why: 'Urgent and important.' },
      ] }),
      quiz('Quiz 5: Prioritising', q.m5, { time: 240 }),
    ]),
    // ---------------------------------------------------------------- 6
    module('Focus sessions and notifications', 'One task, one block, phone in the other room, and the right people still able to reach you.', [
      lec('Lecture 6: How to focus for 50 minutes', `*Voice memo from Prof. Later:* "I focus best with all notifications on. That way I know immediately when I am late."

TA Fixwell: attention is a budget. Each notification costs the seconds you spend on it **and** the time your brain needs to get back to where it was. So the goal is not "silent forever"; it is **choosing when you can be interrupted, and by whom.**

**A focus session:**
1. **Pick one task** and write it down: "Problem set 4, questions 1 to 5".
2. **Set a block:** 25 to 50 minutes on a timer, then a 5 to 10 minute break. After four blocks, a longer break. (25 + 5 is the classic **Pomodoro**.)
3. **Phone in another room**, on a Study Focus / Do Not Disturb. Even a phone lying face down on the desk pulls at your attention.
4. **Close extra tabs.** Use full-screen or a site blocker for the sites that eat you.
5. **Distraction pad:** when a thought pops up, write it on paper and go back. Deal with the list on the break.

**Do Not Disturb, done right:** allow your family and close contacts, keep **repeated calls** allowed (a second call within a few minutes rings through), and put it on a **schedule** for study hours and sleep.

**The notification diet (15 minutes, once):** keep calls, messages from people, calendar and security alerts; turn off games, shopping, likes and "we miss you"; mute busy group chats and check them on your terms.`),
      anim('Animation: one focus block', 'steps', 'A 50-minute block, step by step.', { steps: ['Write down the one task', 'Phone to another room, Study Focus on', 'Timer: 50 minutes', 'Distracting thought? Write it down, keep going', 'Timer rings: 10-minute real break', 'Next block, or check your distraction pad'] }),
      video('Video: How to get your brain to focus (TEDx)', 'Hu4Yvq-g7_Y'),
      video('Video: Beginner\'s guide to the Pomodoro technique', 'z1BvrkPF2LE'),
      lab('Lab 5: set up your Study Focus', 'sorter', { title: 'Allow through or silence during study?', buckets: ['Allow through', 'Silence until the break'], cards: [
        { text: 'Calls from your parents', bucket: 0, why: 'Family can reach you. Most of their calls are quick.' },
        { text: 'A second call from anyone within three minutes', bucket: 0, why: 'Repeated calls often mean something urgent.' },
        { text: 'A class group chat with 300 messages a day', bucket: 1, why: 'Read it on the break.' },
        { text: 'Social media likes', bucket: 1, why: 'They will still be there in 40 minutes.' },
        { text: 'Your university\'s emergency alerts', bucket: 0, why: 'Safety alerts should always reach you.' },
        { text: 'A game\'s "your energy is full!" alert', bucket: 1, why: 'The game can wait.' },
        { text: 'Prof. Later\'s "five minutes away" texts', bucket: 1, why: 'They will still be true in 40 minutes.' },
      ] }),
      quiz('Quiz 6: Focus', q.m6, { time: 240 }),
    ], { surprise: { type: 'note', text: '📵 **Note from TA Fixwell:** Prof. Later tried to join this module by video call. His notifications were so loud that nobody could hear the lecture. We have kept it as a demonstration.' } }),
    // ---------------------------------------------------------------- 7
    module('Studying on a schedule', 'Spaced repetition, active recall and interleaving.', [
      lec('Lecture 7: I study the night before (voice memo)', `*Voice memo from Prof. Later, recorded at 2 AM:*

"Students ask me how I studied. Simple: the night before. One long session, all the chapters, re-reading my notes until they look familiar. Familiar means learned. I passed everything. Eventually."`, { fix: `Correction by TA Fixwell: "it looks familiar" is the **illusion of competence**. Recognising a page is not the same as being able to produce the answer.

- **Active recall (retrieval practice):** close the notes and **test yourself**: past exams, flashcards, explaining it out loud. It feels harder than re-reading, which is exactly why it works.
- **Spaced repetition:** review new material after about **1 day, 3 days, 1 week, 2 weeks**. Each review flattens the forgetting curve. Spaced study beats one long cram for anything you need beyond tomorrow.
- **Interleaving:** mix problem types in a session instead of doing 20 of the same kind, so you practise choosing the method.
- **Schedule it:** put short review blocks in the calendar from week 1, not week 14.` }),
      diagram('Diagram: the forgetting curve and spaced reviews', SPACING),
      video('Video: Spaced repetition in learning theory', 'cVf38y07cfk'),
      assign('Assignment: a spaced review plan', `Pick one real course. Write a two-week review plan: what you will review on which days (use roughly 1, 3, 7 and 14 days), how you will test yourself each time (flashcards, past questions, explaining out loud), and where interleaving fits.`, { min: 50, keywords: ['review', 'day', 'test', 'flashcards', 'week'] }),
      quiz('Quiz 7: Study technique', q.m7, { time: 240 }),
    ], { surprise: { type: 'pop', text: 'Prof. Later scheduled a pop quiz and then did not come to it. It is happening anyway.', quiz: quiz('Pop quiz', [
      tf('Re-reading notes is the single most effective study method.', false, 'Self-testing beats re-reading.'),
      mcq('How long is a classic Pomodoro work interval?', ['5 minutes', '25 minutes', '90 minutes', '3 hours'], 1, '25 minutes.'),
    ], { time: 90, tries: 1 }) } }),
    // ---------------------------------------------------------------- 8
    module('Sleep, energy and your semester plan', 'The part of the schedule everyone deletes first, and the final project.', [
      lec('Lecture 8: Sleep is part of the schedule', `*Voice memo from Prof. Later:* "I sleep later."

TA Fixwell:
- Most adults need **7–9 hours** of sleep; teenagers about **8–10**.
- Sleep is when the brain **consolidates** what you learned that day. Cutting it to study more often means remembering less.
- **All-nighters** before exams hurt attention, memory and mood. A shorter study session plus sleep usually beats a longer one without.
- **Caffeine** has a half-life of several hours (around 5 hours on average), so an afternoon coffee is still working at bedtime.
- A **regular wake-up time**, even on weekends, makes falling asleep easier.
- **Screens and late heavy meals** push sleep later. Put the phone away 30 minutes before bed and charge it outside the bedroom.

If you constantly feel exhausted despite enough sleep, talk to a doctor.`),
      video('Video: Sleep is your superpower (TED)', '5MuIMqhT8DM', 'A sleep scientist on what sleep does for memory and health.'),
      quiz('Quiz 8: Sleep', q.m8, { time: 240 }),
      lec('Lecture 9: Putting it together', `Prof. Later promised to present the final project brief in person. TA Fixwell is presenting it.

Your semester plan has five parts:

- **Load:** credits chosen and why, with estimated weekly hours (Module 1).
- **Calendar:** every deadline harvested, crunch weeks marked, one backward plan (Module 2).
- **The week:** classes, commute, study blocks, focus sessions, rest day, sleep window (Modules 3, 6 and 8).
- **Estimates:** your buffer rule (Module 4).
- **Exam prep:** spaced review blocks scheduled from week 1 (Module 7).`),
      assign('Final project: write your semester plan', `Write your plan using the five parts above. Include your weekly schedule (a simple list per day is fine), your sleep window, your buffer rule, and two rules you will follow when the week goes wrong.`, { min: 90, keywords: ['credits', 'deadline', 'study', 'commute', 'sleep', 'review', 'block', 'buffer'] }),
    ], { surprise: { type: 'noshow', text: 'Prof. Later is five minutes away from the final project brief. TA Fixwell has started without him, as usual.', item: 3 } }),
  ],
  midterm: exam('TIME 101 Midterm: Modules 1–4', [
    ...q.m1, ...q.m2, ...q.m3, ...q.m4,
  ], { time: 1200, tries: 2, after: 4 }),
  final: exam('TIME 101 Final Exam', [
    q.m1[1], q.m1[2], q.m2[2], q.m2[3], q.m3[0], q.m4[1], q.m4[2], ...q.m5, ...q.m6, ...q.m7, ...q.m8,
  ], { time: 1800, tries: 2 }),
};
