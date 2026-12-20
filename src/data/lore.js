// =====================================================================
//  UNACCREDITED UNIVERSITY: the world file.
//  Every character, site-wide joke, event, fee and badge lives here.
//  No logic lives here, and no user progress (that is in Supabase).
//
//  Mini text format used in every "body":
//    blank line        -> new paragraph
//    "- item"          -> bullet list
//    **bold**          -> bold
//    {{code}}          -> inline code
//    ~~~ ... ~~~       -> code block (lines between two ~~~ lines)
//
//  Courses: one file per course in src/data/courses/, built with the
//  helpers in src/data/kit.js (modules, lessons, media, labs, quizzes,
//  midterm, final, badges, surprise events).
//  An optional "fix" on an item or quiz question shows a
//  "Correction by TA Fixwell" pop-up (for instructors who are
//  confidently wrong on purpose).
//
//  Item ids are built from course slug + module + position, so add
//  new items at the END of a module to keep everyone's progress.
//
//  Everyone in this file is fictional.
// =====================================================================

export const SITE = {
  name: 'UnaccreditedU',
  full: 'Unaccredited University',
  slogan: 'FAKE DEGREE. REAL SKILLS.',
  motto: 'Scientia · Probabiliter',
  marquee: '⚠ REGISTRATION CLOSES WHENEVER ADVISOR-9000 FEELS LIKE IT ⚠ ··· ⚠ TUITION INCREASED AGAIN (THE DEAN SAYS IT IS "FOR THE OWL") ⚠ ··· ⚠ LOST: ONE WALLET. SUSPECT: PROF. POCKETSON ⚠ ··· ⚠ PROF. LATER IS FIVE MINUTES AWAY ⚠',
  footer: 'Built with Supabase, Vite and an unreasonable number of quizzes.',
  accreditations: [
    'Accredited by ourselves (pending)',
    'ISO 9001-ish',
    'Approved by Hoot Overdue, the campus owl',
    'Member of the League of Turning It Off and On Again',
  ],
  studentOfTheMonth: {
    who: 'gary',
    reason: 'Not a student. Closed 212 tickets this month and still answered the 213th with "have you tried turning it off and on again?". It worked.',
  },
  loginTagline: 'Log in to continue your entirely real education',
};

// ---------------------------------------------------------------------
//  PEOPLE  (key -> character). Avatars live in public/img/cast/<key>.webp
// ---------------------------------------------------------------------
const pic = (key) => `/img/cast/${key}.webp`;

export const PEOPLE = {
  dean: {
    name: 'Ollie Overbudget', nick: 'The Dean', role: 'Dean', group: 'director',
    major: 'Institutional Optimism', color: '#0F4C5C', photo: pic('dean'),
    title: 'Dean of Unaccredited University',
    bio: 'Founded the university after reading half a brochure about universities. Signs every tuition increase personally, with a fountain pen, while humming. Believes every problem can be solved with a new building, and is currently raising money for Building A.',
    quote: 'Every great institution started somewhere. We started here, and we are staying here.',
    status: 'raising tuition (lovingly) 📈',
  },
  advisor: {
    name: 'ADVISOR-9000', nick: 'The Registrar', role: 'Academic Advisor (bot)', group: 'staff',
    major: 'Scheduling (destructive)', color: '#5C5470', photo: pic('advisor'),
    title: 'Head Academic Advisor, Department of Read Receipts',
    bio: 'A registrar chatbot with one job and three favourite time slots: 8:00 AM, 5:00 PM and 7:00 PM. Reads every message instantly. Replies to none of them. Has moved your lab to Saturday "for balance".',
    quote: '"Your request is important to us." (Read ✓✓)',
    status: 'read ✓✓',
  },
  pocketson: {
    name: 'Prof. Felix Pocketson', nick: 'The Gentleman Thief', role: 'Professor of Personal Finance', group: 'faculty',
    major: 'Personal Finance & Scam Awareness', color: '#E36414', photo: pic('pocketson'),
    title: 'Chair of Defensive Economics (reformed, mostly)',
    bio: 'Spent twenty years relieving people of their wallets, then realised he knew more about protecting money than anyone alive. Now teaches budgeting, saving and scam awareness, on the principle that nobody knows locks like a former lock enthusiast. Please count your pens after office hours.',
    quote: 'I never steal from students anymore. I only borrow their attention, permanently.',
    status: 'returning a wallet he "found" 👜',
  },
  nullptr: {
    name: 'Dr. Connie Nullptr', nick: 'Segfault Survivor', role: 'Professor of C++', group: 'faculty',
    major: 'Systems Programming', color: '#0F4C5C', photo: pic('nullptr'),
    title: 'Professor of C++ and Memory Forensics',
    bio: 'Takes every segmentation fault personally and narrates memory bugs like a crime scene. Keeps a small memorial on her desk for every pointer that was used after delete. Despite all this, the kindest grader on campus: she gives partial credit for code that compiles with warnings.',
    quote: 'It compiled. That is not the same thing as it worked.',
    status: 'interviewing a dangling pointer 🔍',
  },
  registra: {
    name: 'R-220 "Registra"', nick: 'Registra', role: 'Professor of Assembly Language', group: 'faculty',
    major: 'RISC-V Assembly', color: '#5C5470', photo: pic('registra'),
    title: 'Retired Robot, Department of Low-Level Opinions',
    bio: 'A retired industrial robot who thinks in RISC-V and calls every human "high-level". Her firmware is from 1987, so some of her lectures are confidently out of date; TA Fixwell corrects each one. Refuses to use any variable name longer than a register name.',
    quote: 'BEEP. Your feelings are not stored in a register. Irrelevant.',
    status: 'shifting left 2 bits ⚙️',
  },
  sudo: {
    name: 'Duke Sudo', nick: 'The Hacker', role: 'Lecturer in Command-Line Studies', group: 'faculty',
    major: 'Terminal Confidence', color: '#1B1F2A', photo: pic('sudo'),
    title: 'Self-Appointed Root of the Department of Computing',
    bio: 'Wears sunglasses indoors and types sudo in front of everything, including his lunch order. Owns a hoodie that says "I AM ROOT" and a laptop that, as of this semester, has no files. TA Fixwell sits next to him at all times, one hand near the Enter key.',
    quote: 'Real hackers do not read the manual. They ARE the manual.',
    status: 'reinstalling his operating system (again) 💻',
  },
  gary: {
    name: 'Gary Rebootsky', nick: 'Gary from IT', role: 'The Entire IT Department', group: 'staff',
    major: 'Everyday IT Troubleshooting', color: '#7FB685', photo: pic('gary'),
    title: 'Head (and only member) of IT Services',
    bio: 'The only IT person on campus. Has 4,812 open tickets, a mug of coffee that went cold in a previous semester, and one answer that fixes most of them. Teaches IT 999 between tickets, which means during tickets.',
    quote: 'Have you tried turning it off and on again? Off first. Then on.',
    status: 'ticket #4,813 just came in ☕',
  },
  later: {
    name: 'Prof. Seymour Later', nick: 'Five Minutes Away', role: 'Professor of Time Management', group: 'faculty',
    major: 'Time Management', color: '#F6AA1C', photo: pic('later'),
    title: 'Professor of Time Management (on his way)',
    bio: 'Has never arrived at his own lecture. Is always "five minutes away", "just parking" or "basically there". Teaches the core course anyway, through voice memos recorded while running. TA Fixwell teaches the actual method in the corrections, and it works.',
    quote: 'I am literally at the door. (He was not at the door.)',
    status: 'five minutes away 🏃',
  },
  forklift: {
    name: 'Madame Forklift', nick: 'CEO, Driver, Customer', role: 'Professor of Logistics', group: 'faculty',
    major: 'Logistics & Operations', color: '#E36414', photo: pic('forklift'),
    title: 'Founder of Forklift Express (fleet: one van)',
    bio: 'Runs a one-van delivery empire in which she is the CEO, the dispatcher, the driver and, on slow days, the customer. Knows the cost of every kilometre and the margin on every sandwich. Teaches the real economics of running deliveries.',
    quote: 'If you cannot tell me the cost per delivery, you do not have a business. You have a hobby with a van.',
    status: 'on route 4 of 3 🚚',
  },
  blankstare: {
    name: 'Dr. Sokrates Blankstare', nick: 'The Philosopher', role: 'Professor of Philosophy', group: 'faculty',
    major: 'Critical Thinking', color: '#5C5470', photo: pic('blankstare'),
    title: 'Professor of Staring, Department of Philosophy',
    bio: 'Stares at AI-generated answers for hours without blinking, then asks one question: "But how do you KNOW?". Students find this unsettling until they realise it is the most useful question in the course.',
    quote: 'An answer you cannot explain is not yours. It is a rental.',
    status: 'still staring 👁️',
  },
  fixwell: {
    name: 'Tamsin Fixwell', nick: 'TA Fixwell', role: 'Teaching Assistant (all courses)', group: 'staff',
    major: 'Correcting Professors', color: '#7FB685', photo: pic('fixwell'),
    title: 'Teaching Assistant, Department of Actually Correct Answers',
    bio: 'The teaching assistant for every course, because every course needs one. Calm, precise and very kind. Writes a correction under every lecture that needs one, which is most of them. If you learn anything here, it was probably her.',
    quote: 'Small correction: …',
    status: 'correcting slide 14 ✏️',
  },
};

// Extra participant labels (only for the Participants list)
export const EXTRA_PARTICIPANTS = {
  hoot: 'Hoot Overdue (campus owl)',
};

// ---------------------------------------------------------------------
//  COURSES live one per file in src/data/courses/ (see kit.js for helpers)
// ---------------------------------------------------------------------
export { COURSES, loadCourse, prefetchCourses } from './courses/index.js';

// ---------------------------------------------------------------------
//  Prof. Later's excuse generator (TIME 101 page)
// ---------------------------------------------------------------------
export const EXCUSES = {
  openers: ['So sorry everyone,', 'I am literally at the door but', 'Quick update:', 'Start without me,', 'Good news and bad news:'],
  middles: [
    'my calendar was set to a different time zone',
    'I was early, but for next week',
    'the elevator had a meeting',
    'my alarm went off in a dream',
    'I took a shortcut that was longer',
    'my coffee needed a second coffee',
    'I stopped to plan my week',
    'the parking spot was five minutes away too',
    'my phone was on 1%',
    'I was time-blocking and blocked myself out',
  ],
  closers: ['five minutes', 'start with the reading', 'TA Fixwell has the slides', 'basically there', 'next week for sure'],
};

// ---------------------------------------------------------------------
//  EVENTS
// ---------------------------------------------------------------------
export const EVENTS = [
  {
    id: 'later-keynote', title: 'Keynote: Punctuality as a Lifestyle', host: 'later',
    when: 'Monday, 9:00 AM sharp', where: 'The Lecture Hall Nobody Can Find',
    body: 'Prof. Seymour Later delivers his long-awaited talk on being on time. He has confirmed he will attend, in person, from the start.',
    status: 'cancelled', cancelReason: 'POSTPONED 4 minutes before the start. Reason: running five minutes late (for three days).',
  },
  {
    id: 'scam-clinic', title: 'Scam Clinic: Bring Your Weirdest Text Messages', host: 'pocketson',
    when: 'Wednesday, 5:00 PM', where: 'Building B, Room 101 (count your belongings on entry and exit)',
    body: 'Prof. Pocketson reads real-looking scam messages aloud and explains, with professional respect, exactly how each one works and how to shut it down. Free tea. Hold on to your cup.',
    status: 'scheduled',
  },
  {
    id: 'it-day', title: 'IT Open Day: Bring Your Broken Laptop', host: 'gary',
    when: 'Every day, 25 hours', where: 'Gary\'s desk (follow the sound of fans)',
    body: 'Gary will look at your laptop, sigh gently, and turn it off and on again. Backups will be discussed.',
    status: 'scheduled',
  },
  {
    id: 'staring-contest', title: 'Annual Staring Contest vs. an AI Answer', host: 'blankstare',
    when: 'Thursday, 7:00 PM (ADVISOR-9000\'s favourite slot)', where: 'Philosophy corridor',
    body: 'Dr. Blankstare stares at a confident AI answer until either the answer cites a source or he blinks. He has never blinked.',
    demo: 'stare', status: 'scheduled',
  },
  {
    id: 'van-day', title: 'Fleet Day: The Van Is Open for Tours', host: 'forklift',
    when: 'Saturday, 10:00 AM', where: 'Parking lot, spot 1 (the fleet)',
    body: 'Madame Forklift presents the entire Forklift Express fleet. Tour length: one van. Includes a live talk on cost per delivery.',
    status: 'scheduled',
  },
];

// ---------------------------------------------------------------------
//  ADVISOR'S OFFICE (ADVISOR-9000)
// ---------------------------------------------------------------------
export const ADVISOR = {
  intro: 'Welcome to the Advisor\'s Office. ADVISOR-9000 will design your schedule with care, precision and a deep commitment to the 8:00 AM slot. Engineering majors automatically receive the Premium Schedule.',
  majors: [
    { name: 'Computer Engineering', engineering: true },
    { name: 'Mechanical Engineering', engineering: true },
    { name: 'Computer Science', engineering: false },
    { name: 'Business', engineering: false },
    { name: 'Graphic Design', engineering: false },
    { name: 'Undeclared (Professionally)', engineering: false },
  ],
  slots: ['8:00 AM', '5:00 PM', '7:00 PM'],
  days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  notes: [
    'Golden gap: 9 hours between your first and second class. Enjoy campus.',
    'Credits: we gave you {credits}. Never anything in between.',
    'Your Friday 8 AM lab is non-negotiable.',
    'Two exams on the same day, as a treat.',
    'The prerequisite for your final project is offered after you graduate.',
    'Your lunch break was moved to 7:00 PM.',
  ],
  hellNotes: [
    'PREMIUM SCHEDULE ACTIVATED 🔥 (engineering detected)',
    'Saturday 8 AM lab added "for balance".',
    'Lunch break removed. Our records show you did not use it.',
  ],
  whatsappAutoLines: ['Read ✓✓', 'Read ✓✓', 'typing...', 'Read ✓✓', 'ADVISOR-9000 is online (rescheduling someone else)', 'Read ✓✓'],
  whatsappBio: 'Head Academic Advisor · automated · read ✓✓',
};

// ---------------------------------------------------------------------
//  SIS (Student Information System)
// ---------------------------------------------------------------------
export const SIS = {
  standing: 'Good standing (provisionally, pending the owl)',
  perCredit: 850,
  fees: [
    { name: 'Building A Construction Fee (there is no Building A)', amount: 1250 },
    { name: 'ADVISOR-9000 Reply Fee (never used)', amount: 99 },
    { name: 'Wallet Insurance (Prof. Pocketson-related)', amount: 310 },
    { name: 'Turning It Off and On Again Service Fee', amount: 42 },
    { name: 'Owl Maintenance (Hoot Overdue)', amount: 180 },
    { name: 'Fee for Reading This Bill', amount: 50 },
  ],
  holds: [
    'Hold: Library fine for a book Prof. Pocketson "borrowed"',
    'Hold: Unreturned charger (last seen in Gary\'s ticket queue)',
    'Hold: Advisor approval pending (ADVISOR-9000, read ✓✓)',
    'Hold: Prof. Later said he would sign your form (five minutes ago)',
    'Hold: Building A survey not completed',
  ],
  grades: [
    { min: 90, letter: 'A', label: 'Actually Learned It' },
    { min: 80, letter: 'B', label: 'Basically There' },
    { min: 70, letter: 'C', label: 'Compiled With Warnings' },
    { min: 60, letter: 'D', label: 'Debugging' },
    { min: 0, letter: 'F', label: 'Five Minutes Away' },
  ],
  sessionExpiredMessages: [
    'Your session has expired. Reason: none given.',
    'Session expired because ADVISOR-9000 opened your file.',
    'Session timed out (Gary is turning the server off and on again).',
  ],
  requestTypes: ['Official transcript', 'Course withdrawal', 'Complaint', 'Schedule change (good luck)', 'Tuition refund (very good luck)'],
};

// Statuses for anyone whose profile is not linked to a character
export const DEFAULT_STATUSES = ['studying (allegedly) 📚', 'waiting for ADVISOR-9000 to reply ⏳', 'five minutes away 🏃', 'turning it off and on again 🔁'];

// ---------------------------------------------------------------------
//  BADGES (site-wide). Course badges live in each course file.
//  "on" is the trigger the engine listens for.
// ---------------------------------------------------------------------
export const BADGES = [
  { id: 'survived-8am', icon: '⏰', name: 'Survived the 8 AM', desc: 'Finished your first module. It met at 8 AM.', on: 'module' },
  { id: 'left-on-read', icon: '✓✓', name: 'Left on Read', desc: 'Messaged ADVISOR-9000. It read it.', on: 'msg-advisor' },
  { id: 'perfect-score', icon: '💯', name: 'Suspiciously Perfect', desc: 'Scored 100% on any quiz or exam.', on: 'perfect' },
  { id: 'midterm-survivor', icon: '🩹', name: 'Midterm Survivor', desc: 'Sat a midterm.', on: 'midterm' },
  { id: 'final-boss', icon: '🐉', name: 'Final Boss', desc: 'Sat a final exam.', on: 'final' },
  { id: 'graduate', icon: '🎓', name: 'Actually Graduated', desc: 'Finished a full course. Nobody expected this.', on: 'finish' },
  { id: 'polymath', icon: '🧠', name: 'Polymath (Allegedly)', desc: 'Finished 5 courses.', on: 'finish5' },
  { id: 'add-drop', icon: '🔄', name: 'Add/Drop Artist', desc: 'Enrolled, then unenrolled. Very decisive.', on: 'drop' },
  { id: 'showed-up', icon: '🏃', name: 'Showed Up', desc: 'Posted in the campus room. More than Prof. Later has done.', on: 'room' },
  { id: 'forum-regular', icon: '💬', name: 'Forum Regular', desc: 'Posted in a course forum.', on: 'forum' },
  { id: 'lab-rat', icon: '🧪', name: 'Lab Rat', desc: 'Completed your first lab.', on: 'lab' },
];
