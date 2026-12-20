// FIN 101: Your Wallet's Journey (Prof. Felix Pocketson)
// Real skill: personal finance, money safety and scam awareness. Tracking spending, budgeting
// (50/30/20, zero-based), emergency funds, compound interest, debt and fine print, scams
// (phishing texts, fake jobs, fake investments, verifying through official channels),
// pickpocket and card safety, inflation, and what to do when your wallet is gone.
// Framing: "know thy enemy": the professor is a (mostly) reformed gentleman thief, so he
// teaches you how to keep what is yours. Defensive skills only.
import { mcq, tf, fill, match, order, lec, read, slides, video, anim, diagram, assign, lab, forum, quiz, exam, module, badge } from '../kit.js';

const svg = (vb, inner) => `<svg viewBox="${vb}" role="img">${inner}</svg>`;

const SPLIT = svg('0 0 560 150', `
  <rect x="20" y="40" width="260" height="50" rx="8" class="an-box an-c0"/><text x="150" y="70" text-anchor="middle" class="an-t">50% Needs</text>
  <rect x="280" y="40" width="156" height="50" rx="8" class="an-box an-c1"/><text x="358" y="70" text-anchor="middle" class="an-t">30% Wants</text>
  <rect x="436" y="40" width="104" height="50" rx="8" class="an-box an-c2"/><text x="488" y="70" text-anchor="middle" class="an-t">20% Save</text>
  <text x="150" y="112" text-anchor="middle" class="an-s">rent, food, transport, bills</text><text x="358" y="112" text-anchor="middle" class="an-s">eating out, games, coffee</text><text x="488" y="112" text-anchor="middle" class="an-s">savings, extra debt</text>
  <text x="280" y="22" text-anchor="middle" class="an-t">The 50/30/20 starting point (adjust it to your life)</text>`);

const POCKETS = svg('0 0 560 200', `
  <text x="280" y="20" text-anchor="middle" class="an-t">Where thieves look first (and what to do instead)</text>
  ${[['Back pocket', 'front pocket or zipped inner pocket', 3], ['Open tote / backpack', 'zipped, worn in front in crowds', 3], ['Phone on café table', 'in hand or pocket, not at the edge', 1], ['Everything in one wallet', 'split cards and cash', 1], ['PIN written on card', 'memorise it, never write it down', 3]].map(([a, b, c], i) => `<rect x="20" y="${34 + i * 32}" width="200" height="26" rx="6" class="an-box an-c${c}"/><text x="30" y="${52 + i * 32}" class="an-t">${a}</text><path d="M226 ${47 + i * 32} H256" class="an-arrow"/><text x="264" y="${52 + i * 32}" class="an-s">${b}</text>`).join('')}`);

const SCAM_STOP = svg('0 0 600 200', `
  <text x="300" y="20" text-anchor="middle" class="an-t">Money, a code or a click? STOP · CHECK · VERIFY · REPORT</text>
  ${[['STOP', 'do not click,', 'reply or pay', 0], ['CHECK', 'urgency? secrecy?', 'a link? a code?', 1], ['VERIFY', 'through a channel', 'YOU choose', 2], ['REPORT', 'to the real company,', 'then warn others', 3]].map(([h, s1, s2, c], i) => `<rect x="${14 + i * 146}" y="40" width="132" height="76" rx="10" class="an-box an-c${c}"/><text x="${80 + i * 146}" y="68" text-anchor="middle" class="an-t">${h}</text><text x="${80 + i * 146}" y="88" text-anchor="middle" class="an-s">${s1}</text><text x="${80 + i * 146}" y="104" text-anchor="middle" class="an-s">${s2}</text>${i < 3 ? `<path d="M${148 + i * 146} 78 H${158 + i * 146}" class="an-arrow"/>` : ''}`).join('')}
  <text x="300" y="146" text-anchor="middle" class="an-s">Official channels: the number on the back of your card,</text>
  <text x="300" y="162" text-anchor="middle" class="an-s">the official app, or a website address you type yourself.</text>
  <text x="300" y="186" text-anchor="middle" class="an-s">Never a number, link or "agent" from inside the suspicious message.</text>`);

const q = {
  // Module 1: tracking
  m1: [
    mcq('First step to fixing your money is…', ['Buying stocks', 'Tracking where your money actually goes for a month', 'A new credit card', 'Hoping'], 1, 'You cannot plan what you have not measured.'),
    match('Fixed or variable?', [['Rent', 'Fixed (same each month)'], ['Groceries', 'Variable'], ['Phone plan', 'Fixed (usually)'], ['Eating out', 'Variable']]),
    tf('Small daily purchases (coffee, snacks, delivery fees) rarely add up to much.', false, '$4 a day is about $120 a month and $1,460 a year.'),
    fill('You spend $5 a day on coffee. Roughly how much per year? (number only)', ['1825', '1,825', '$1825', '$1,825'], '5 × 365 = 1,825.'),
  ],
  // Module 2: budgeting
  m2: [
    mcq('In the 50/30/20 guideline, the 20% goes to…', ['Wants', 'Needs', 'Savings and paying down debt', 'Taxes'], 2, '50% needs, 30% wants, 20% savings/debt. It is a popular starting point, not a law.'),
    mcq('A zero-based budget means…', ['You spend zero', 'Income minus planned spending and saving equals zero: every dollar gets a job', 'You save everything', 'No budget'], 1, 'Every dollar is assigned, including to savings.'),
    fill('Income $1,200/month. With 50/30/20, how much goes to savings? (number only)', ['240', '$240'], '20% of 1,200 = 240.'),
    tf('If your rent alone is 60% of your income, the 50/30/20 rule is broken forever.', false, 'Adjust: needs may be 65% for a while. Cut wants and keep saving something, even 5–10%.'),
  ],
  // Module 3: emergency fund and compounding
  m3: [
    mcq('A common guideline for an emergency fund is…', ['One week of expenses', '3 to 6 months of essential expenses', 'Ten years of salary', 'Nothing, use a credit card'], 1, 'Start with a small goal (one month), then build to 3–6 months.'),
    tf('"Pay yourself first" means moving money to savings as soon as you are paid, before spending.', true, 'Automating it makes it happen without willpower.'),
    mcq('Compound interest means you earn interest on…', ['Only your original deposit', 'Your deposit and on the interest already earned', 'Other people\'s money', 'Nothing'], 1, 'Interest on interest: growth speeds up over time.'),
    fill('$1,000 at 10% per year, compounded yearly. Value after 2 years? (number only)', ['1210', '1,210', '$1210', '$1,210'], '1,000 × 1.1 × 1.1 = 1,210.'),
  ],
  // Module 4: debt and fine print
  m4: [
    mcq('Paying only the minimum on a credit card balance usually…', ['Clears it fast', 'Keeps you in debt for years and costs a lot of interest', 'Improves the interest rate', 'Is free'], 1, 'Most of the minimum payment goes to interest at first.'),
    mcq('Which debt should you usually pay off first (avalanche method)?', ['The smallest balance', 'The one with the highest interest rate', 'The newest one', 'The one from a friend'], 1, 'Highest rate first saves the most money. (The snowball method, smallest first, can help motivation.)'),
    tf('A "0% interest" offer can still cost money through fees or high interest after the promo ends.', true, 'Always read when the promo ends and what the rate becomes.'),
    fill('Borrow $500 at 2% simple interest per month for 6 months. Total interest? (number only)', ['60', '$60'], '500 × 0.02 × 6 = 60.'),
    fill('A gym says "only $15 a month!" The contract has a 12-month minimum and a $60 yearly fee. Real cost for one year? (number only)', ['240', '$240'], '12 × 15 + 60 = 240, so about $20 a month, not $15.'),
    mcq('A contract "renews automatically for 12 months unless cancelled in writing 30 days before the end". This means…', ['If you forget to cancel in writing in time, you pay for another year', 'You can cancel any time by phone', 'It ends by itself', 'It is free after a year'], 0, 'Put the cancellation deadline in your calendar the day you sign.'),
  ],
  // Module 5: scams
  m5: [
    mcq('"Guaranteed 10% per month, no risk, invite friends for bonuses." This is most likely…', ['A great investment', 'A Ponzi or pyramid scheme', 'A savings account', 'A government bond'], 1, 'High guaranteed returns + recruiting = classic Ponzi/pyramid red flags. Early people are paid with later people\'s money.'),
    tf('A real employer will never ask you to pay a fee before you start a job.', true, 'Paying to get a job is a common scam.'),
    order('Order the steps when a "bank" calls asking for your card code.', ['Do not share any code or PIN', 'Hang up', 'Call the bank yourself using the number on your card or official app', 'Report the attempt']),
    mcq('Biggest single red flag of almost every scam?', ['Polite language', 'Pressure to act right now', 'A logo', 'Good grammar'], 1, 'Urgency stops you from checking. Slow down.'),
    mcq('A text says: "Your parcel is on hold. Pay the $1.99 redelivery fee here: parcel-redeliver-now.co". Best move?', ['Pay, it is only $1.99', 'Do not tap the link; check the tracking number on the courier\'s official app or a website you type yourself', 'Reply STOP', 'Forward it to friends to ask'], 1, 'The tiny fee is bait to steal your card details. Verify through a channel you choose.'),
    mcq('Which link is most likely fake if your bank is mybank.com?', ['mybank.com/login (typed by you)', 'rnybank.com/secure-login', 'The login screen inside your official banking app', 'mybank.com/help'], 1, '"rn" next to each other looks like "m". Look-alike addresses are the core trick of phishing.'),
    mcq('A "remote data-entry job" pays $40 an hour, interviews only by chat, and asks you to receive money into your account and forward most of it to someone else. This is…', ['A great first job', 'Money muling: you would be moving stolen money and could face legal trouble', 'Normal payroll', 'An internship'], 1, 'Real jobs never route money through your personal account.'),
    match('Match the scam to its tell.', [['Fake investment', 'Guaranteed high returns and pressure to recruit'], ['Fake job', 'You pay first, or you move money for them'], ['Phishing text', 'Urgent link to log in or pay a tiny fee'], ['Recovery scam', 'Someone offers to get your lost money back, for a fee']]),
    tf('If a message shows the correct logo and your real name, it must be genuine.', false, 'Logos are easy to copy and names leak in data breaches. Judge the request, not the decoration.'),
    mcq('An investment "guarantees" 10% per month, compounded. On paper, $1,000 would become about how much after 12 months?', ['About $3,138', '$2,200', '$1,120', '$1,100'], 0, '1,000 × 1.1¹² ≈ 3,138: over 200% a year, guaranteed. No legitimate investment promises that.'),
  ],
  // Module 6: pickpockets and cards
  m6: [
    mcq('Where should your wallet be in a crowded market?', ['Back pocket', 'Front pocket or a zipped inner pocket', 'Open tote bag', 'In your hand, waving'], 1, 'Back pockets and open bags are the easiest targets.'),
    tf('A stranger bumping into you or spilling something on you can be a distraction while someone else takes your wallet.', true, 'Distraction is the main pickpocket technique. Check your belongings after any "accident".'),
    mcq('At an ATM you should…', ['Let the friendly stranger help', 'Cover the keypad with your hand and check for loose or odd parts on the card slot', 'Write the PIN on the card', 'Use the one in the dark alley'], 1, 'Skimmers copy cards; hidden cameras or shoulder-surfers steal the PIN.'),
    order('Your wallet is gone. Put the steps in order.', ['Freeze or block your cards in the bank app or by phone', 'Check recent transactions and report any fraud', 'Report the theft to the police and keep the report', 'Replace ID and cards; change passwords if your phone was taken too']),
  ],
  // Module 7: inflation and risk
  m7: [
    mcq('Inflation of 20% a year means $100 in cash buys about…', ['the same next year', 'what about $83 buys today, a year from now', 'twice as much', '$120 of goods'], 1, '100 / 1.2 ≈ 83. Cash under the mattress loses purchasing power.'),
    tf('A "real" return roughly equals the interest rate minus inflation.', true, '5% interest with 8% inflation is about −3% real.'),
    mcq('Splitting savings across more than one place (and currency, where sensible) mainly…', ['Guarantees profit', 'Reduces the damage if one of them fails', 'Is illegal', 'Removes all risk'], 1, 'Diversification lowers risk; it does not remove it. Banking crises in several countries have frozen savings overnight, which is why one basket is dangerous.'),
    tf('A price that rises 50% and then falls 50% ends up where it started.', false, '100 × 1.5 × 0.5 = 75. Percentage changes multiply, they do not add.'),
  ],
};

export default {
  code: 'FIN 101',
  slug: 'fin101',
  title: 'Your Wallet\'s Journey: Personal Finance & Scam Awareness',
  instructor: 'pocketson',
  credits: 4,
  kind: 'real',
  category: 'Faculty of Acquisition',
  banner: 'linear-gradient(135deg,#1B1F2A,#5C5470)',
  description: 'Prof. Felix Pocketson, gentleman thief (reformed, mostly), has acquired chargers, seats, the Wi-Fi password and one entire Tuesday. Now he teaches you how to keep your money: tracking spending, budgeting, emergency funds, compound interest, debt and fine print, scams of every flavour, pickpockets and card safety. Know thy enemy. Your enemy is teaching. Official textbook: his own memoir, in four parts (Awareness, Opportunity, Execution, Mastery), every lesson flipped into how not to become the victim.',
  textbook: 'Your Wallet\'s Journey from Your Pocket to Mine, by Prof. Felix Pocketson (annotated by TA Fixwell)',
  skill: 'Track your spending, build a 50/30/20 or zero-based budget, start an emergency fund, understand compound interest, debt, fine print and inflation, spot phishing texts, fake jobs and fake investments, verify requests through official channels, and protect your wallet, phone and cards, plus what to do when they are gone.',
  rejection: 'Enrollment failed: your seat in this course was acquired.',
  announcements: [
    { by: 'pocketson', title: '[This announcement has been acquired]', body: 'This announcement was here. Now it is not. Check your pockets. Then do Module 5, so it does not happen again.' },
    { by: 'fixwell', title: 'Lost and found', body: 'Three chargers, two wallets and the projector remote were found in Prof. Pocketson\'s swag bag. He says they "followed him". Please collect them from Building B.' },
    { by: 'pocketson', title: 'Course philosophy', body: 'The only thing I know is that I know nothing. Except where you keep your wallet. This course exists so that I know nothing about that either.' },
    { by: 'dean', title: 'A note on tuition', body: 'FIN 101 students will be pleased to learn that tuition has risen again. Please apply everything from Module 7 to it.' },
  ],
  participants: ['pocketson', 'fixwell', 'dean', 'advisor'],
  gradeFlavor: { letter: 'A (acquired)', comment: 'You had an A. Prof. Pocketson took it. You now have whatever he left.' },
  badges: [
    badge('fin-budget', '📒', 'Every Dollar Has a Job', 'Submitted the budget lab.', 'lab:fin101-m2-4'),
    badge('fin-scamspotter', '🚨', 'Scam Spotter', 'Survived the urgent text without tapping the link.', 'lab:fin101-m5-6'),
    badge('fin-unrobbable', '🛡️', 'Un-Pickpocketable', 'Survived market day with Prof. Pocketson and kept your wallet.', 'lab:fin101-m6-5'),
    badge('fin-graduate', '💼', 'Wallet Still Here', 'Passed FIN 101. Check your pocket anyway.', 'finish'),
  ],
  modules: [
    module('Part I · Awareness: Where does your money go?', 'Income, expenses, needs vs wants, and tracking.', [
      lec('Lecture 1: Track before you plan', `Before you budget, **measure**. For 30 days, write down every expense (a notes app or a free budgeting app works).

- **Income:** what actually arrives (after deductions), including side jobs and allowances.
- **Fixed expenses:** roughly the same each month (rent, phone plan, subscriptions, transport pass).
- **Variable expenses:** groceries, fuel, eating out, gifts.
- **Needs** keep you housed, fed, healthy and able to work. **Wants** make life nicer.

Most people are surprised by the small daily things: coffee, delivery fees, in-game purchases. **$4 a day is about $1,460 a year.**`),
      lab('Lab 1: Need or want?', 'sorter', { title: 'Need or want?', help: 'Sort these. Some depend on your life; go with the usual answer.', buckets: ['🏠 Need', '🎮 Want'], cards: [
        { text: 'Rent', bucket: 0, why: 'Housing is a need.' }, { text: 'Basic groceries', bucket: 0, why: 'Food is a need.' },
        { text: 'Delivery from a restaurant 4× a week', bucket: 1, why: 'Food is a need, delivery is a want.' }, { text: 'Transport to class or work', bucket: 0, why: 'Needed to earn and study.' },
        { text: 'A new phone when yours works fine', bucket: 1, why: 'Upgrade = want.' }, { text: 'Medicine you were prescribed', bucket: 0, why: 'Health is a need.' },
        { text: 'Gaming subscription', bucket: 1, why: 'Fun, not essential.' }, { text: 'Electricity and water bills', bucket: 0, why: 'A need in every home.' },
      ] }),
      assign('Assignment: one week of spending', `Write down (roughly) what you spent in the last 7 days, grouped into needs and wants. Then answer:

- What surprised you?
- Which one want would you cut first, and how much would that save in a year?`, { min: 50, keywords: ['need', 'want', 'year', 'save', 'spent', 'week'] }),
      quiz('Quiz 1: Tracking', q.m1, { time: 300 }),
      read('Textbook: Chapter 1: The Abundance Illusion', `*Or: Why Your Wallet Is Actually a Shared Resource, and the Professor Has a Spreadsheet to Prove It*

Prof. Pocketson\'s old world view: other people\'s things are a "vast, glittering, essentially boundless buffet". **The flip:** your money is not boundless. The first defence against him, and against running out by the 20th of the month, is knowing exactly where it goes. That is this module\'s tracking habit.`),
      read('About the textbook', `The official textbook is Prof. Pocketson\'s memoir, *Your Wallet\'s Journey from Your Pocket to Mine*: 156 pages in four parts (**Awareness, Opportunity, Execution, Mastery**). This course follows the same four parts.

Every chapter is written from the thief\'s side. Every reading in this course ends with **the flip**: the same idea turned into a habit that keeps your money where it is. TA Fixwell has annotated the margins. Her notes are the ones to trust.`),
    ]),
    module('Part I · Awareness: Budgeting that survives real life', '50/30/20, zero-based budgets, and adjusting when life does not fit the rule.', [
      lec('Lecture 2: Two budgeting methods', `**50/30/20** (a popular rule of thumb from personal-finance books): about **50% needs**, **30% wants**, **20% savings and extra debt payments**. It is a **starting point**, not a law.

**Zero-based budgeting:** income − (planned spending + saving) = **0**. Every dollar gets a job before the month starts, including "fun" and "savings".

**When life does not fit** (student, high rent, family support): needs might be 65–70% for a while. Then keep wants small and save *something* automatically, even 5–10%, and raise it when income rises.

**Review monthly.** A budget is a plan you adjust, not a punishment.`),
      diagram('Diagram: 50/30/20', SPLIT),
      video('Video: The 50/30/20 budget rule, explained in 7 minutes', 'hsuxzTsBMMI'),
      lab('Lab 2: Build a budget that balances', 'budget', { title: 'Your monthly budget', help: 'Income is $1,200 a month. Give every dollar a job and try to hit the 50/30/20 checks.', income: 1200, step: 10, categories: [
        { id: 'rent', name: 'Rent / share of rent', kind: 'need', min: 300, max: 600, value: 400 },
        { id: 'food', name: 'Groceries', kind: 'need', min: 120, max: 400, value: 200 },
        { id: 'trans', name: 'Transport', kind: 'need', min: 40, max: 200, value: 80 },
        { id: 'bills', name: 'Phone, electricity, internet', kind: 'need', min: 40, max: 150, value: 60 },
        { id: 'fun', name: 'Eating out & going out', kind: 'want', min: 0, max: 400, value: 250 },
        { id: 'subs', name: 'Games & subscriptions', kind: 'want', min: 0, max: 150, value: 60 },
        { id: 'emerg', name: 'Emergency fund', kind: 'save', min: 0, max: 400, value: 50 },
        { id: 'goal', name: 'Savings goal (laptop, trip)', kind: 'save', min: 0, max: 400, value: 0 },
      ] }, 'Slide the categories. The checks update live. Essentials cannot go below their minimum.'),
      quiz('Quiz 2: Budgeting', q.m2, { time: 300 }),
      read('Textbook: Chapter 2: Redefining Ownership', `*Or: It Is in His Pocket, But Is It Really His? Yes. It Is. It Is Your Wallet.*

The professor argues that ownership is "a brief and essentially unremarkable episode". **The flip:** a budget is you deciding, in advance, who owns every dollar: rent, food, savings, fun. Money without a job tends to wander off. Ask the professor.

**Bonus, Chapter 3: The Blind Spots of Everyday People** ("A Loving, Unsolicited Audit of Why You Keep Losing Things"): your brain runs on about 20 watts and skips the boring stuff, like checking your account. Automate what autopilot forgets: card alerts, automatic transfers to savings.`),
    ]),
    module('Part II · Opportunity: Emergency funds and making money grow', 'Your safety net first, then compound interest.', [
      lec('Lecture 3: The emergency fund', `An **emergency fund** is cash you keep for real emergencies: losing a job, medical bills, a broken laptop you need for class.

- A common guideline is **3 to 6 months of essential expenses**. Start smaller: one month, or even $300.
- Keep it **separate** from your spending money and **easy to reach** (not invested in something that can crash).
- **Pay yourself first:** move a fixed amount to savings the day you get paid, automatically if you can.

Without an emergency fund, every surprise becomes debt.`),
      lec('Lecture 4: Compound interest', `**Simple interest** is paid on the original amount only. **Compound interest** is paid on the amount *plus* the interest already earned.

$1,000 at 10% a year:
- Year 1: 1,000 × 1.1 = **$1,100**
- Year 2: 1,100 × 1.1 = **$1,210** (the extra $10 is interest on interest)

Formula: **A = P × (1 + r)ⁿ**. Time is the biggest ingredient, so starting early, even with small amounts, matters more than starting big later.

The same maths works **against** you with debt: unpaid credit card interest compounds too.`),
      anim('Interactive: watch savings compound', 'compound', 'Move the sliders: monthly saving and yearly return. Notice how the last bars grow faster.'),
      video('Video: Simple vs compound interest', 'ueE1BuRJcQU'),
      quiz('Quiz 3: Saving and compounding', q.m3, { time: 360 }),
      read('Textbook: Chapter 4: Environmental Awareness', `*Or: How a Gentleman Thief Reads a Room Before He Reads the Menu*

The professor used to scan every room for what was unguarded. **The flip:** scan your own life the same way. What could go wrong this year (a phone screen, a laptop, a month without income)? An emergency fund is your answer to everything his chapter calls an "opportunity".`),
    ]),
    module('Part II · Opportunity: Debt, credit and fine print', 'Interest, minimum payments, reading contracts, and paying debt off smartly.', [
      lec('Lecture 5: How debt costs you', `- **Interest rate / APR:** the yearly cost of borrowing. Credit cards and "buy now, pay later" late fees can be very expensive.
- **Minimum payments** keep the account in good standing but mostly pay interest at first, so the balance barely shrinks.
- **"0% interest" offers** often end after a promo period or come with fees. Read when it ends and what happens after.
- **Simple interest example:** $500 at 2% per month for 6 months = 500 × 0.02 × 6 = **$60**.

**Paying it off:**
- **Avalanche:** extra money to the **highest interest rate** first. Saves the most money.
- **Snowball:** smallest balance first. Quick wins help motivation.

Either way: stop adding new debt, pay more than the minimum, and build the emergency fund so the next surprise does not go on the card.

**Read the fine print** of any contract (phone plan, gym, loan, rental): price changes, **automatic renewal** and how to cancel, early-exit fees, and words like "up to", "from" and "starting at", which describe the best case, not yours. Work out the **real yearly cost**, and put the cancellation deadline in your calendar the day you sign.`),
      read('Case file: lending to friends', `Prof. Pocketson\'s rule: "Never lend. Simply borrow, permanently." He has a perfect record of never being owed anything.`, { fix: `**Correction by TA Fixwell:** lend only what you can afford to lose. Write down the amount and the date, and agree on when it will be paid back. A clear, friendly message today saves a friendship later. And if you borrow, pay it back on time, which is the part the professor skipped.` }),
      forum('Discussion: one money habit you want to change', 'Name one habit (spending, saving or debt) and one small, specific step you will take this month. Reply to one classmate with encouragement.'),
      quiz('Quiz 4: Debt and fine print', q.m4, { time: 360 }),
      read('Textbook: Chapter 5: Timing Windows', `*Or: The Science of the Exactly Wrong Moment to Look Away, Which Is All of Them*

The professor waits for the moment your attention drops. So does interest: one missed payment, one "I\'ll pay it next month", and the debt grows while you look away. **The flip:** pay on time, automate the minimum, and attack the highest rate first.

**Chapter 6** was acquired. It was on the syllabus. Now it is not. Prof. Pocketson denies everything, from inside a coat that rattles.`),
    ], { surprise: { type: 'stolen', text: 'Prof. Pocketson acquired one of this week\'s readings. For practice. It came back with a thank-you note.', item: 1 } }),
    module('Part III · Execution: Scams', 'Fake investments, fake jobs, phishing texts and calls, and the official-channel rule that beats almost all of them.', [
      lec('Lecture 6: How scams work', `Prof. Pocketson\'s professional opinion: scammers are thieves who could not be bothered to leave the house.

- **Fake investment schemes:** "guaranteed" high returns, "no risk", a countdown, screenshots of other people\'s profits, and bonuses for **recruiting** friends. Ponzi and pyramid schemes pay early members with later members\' money until they collapse. Crypto "doublers", trading "bots that make 1% a day" and fake trading apps that show big profits but never let you withdraw are modern versions. If someone famous seems to endorse it in an ad, the endorsement is almost certainly fake.
- **Fake jobs:** you pay a "training", "uniform" or "equipment" fee first, or the "job" is receiving money into your account and forwarding it (that is **money muling**, and it is illegal). Real employers pay you.
- **Fake bank or delivery calls and texts:** "your card is blocked, tell us the code we just sent", "pay $1.99 to release your parcel". The code *is* your account. No real bank asks for it.
- **Romance and friend scams:** someone you met online, or a hacked friend\'s account, suddenly needs money or a gift card.
- **Marketplace scams:** fake payment screenshots, "accidental" overpayments you must refund, deposits for items you never see.
- **Recovery scams:** after you lose money, someone offers to get it back, for a fee. They are the same people, or their cousins.

**Almost every scam has the same red flag: pressure to act now.** Slow down, verify through a channel you choose, and ask someone you trust.`),
      lec('Lecture 7: Phishing texts and the official-channel rule', `A phishing message (by text it is called **smishing**, by phone **vishing**) has four parts. Learn to see them:

- **A sender you cannot check:** an unknown number, a name that is only a label, an email address that is almost right.
- **Urgency or fear:** "within 1 hour", "your account will be closed", "final notice".
- **A link or a number to contact:** a look-alike address such as **rnybank.com** ("r" + "n" looks like "m") or **mybank-secure-login.co**.
- **An ask:** log in, pay a small fee, read out a code, install an app, or keep it secret.

**The official-channel rule:** never use the link, number or "agent" that came *inside* the message. Instead:

- call the number on the **back of your card** or on the company\'s official website, typed by you;
- open the **official app** you already have, and check for alerts there;
- for a "friend" with a new number, **call their old number** or ask something only they would know.

**If you already clicked or paid:** call your bank through its official number and freeze the card, change the password from the real site (and anywhere you reused it), turn on two-factor authentication, report the message, and warn your contacts if your account was used. Acting in the first hour matters most. Feeling embarrassed is normal; scammers are professionals, and reporting quickly is what limits the damage.`),
      diagram('Diagram: STOP · CHECK · VERIFY · REPORT', SCAM_STOP),
      video('Video: Ponzi schemes explained', 'CPmaAZgsSSg'),
      lab('Lab 3: Scam or fine?', 'sorter', { title: 'Scam or fine?', help: 'Sort each message.', buckets: ['🚨 Scam', '✅ Fine'], cards: [
        { text: '"Invest $500, get $1,500 in 30 days, guaranteed. Bring 3 friends for a bonus."', bucket: 0, why: 'Guaranteed high return + recruiting.' },
        { text: '"This is your bank. Read me the 6-digit code to unlock your card."', bucket: 0, why: 'Banks never ask for codes.' },
        { text: 'Your salary notification inside your official banking app', bucket: 1, why: 'Inside the app you opened.' },
        { text: '"You got the job! Pay $80 for the uniform before your first day."', bucket: 0, why: 'You pay them? No.' },
        { text: 'A classmate borrows $20 in person and pays you back next week', bucket: 1, why: 'Normal (unless it is Prof. Pocketson).' },
        { text: '"Mom, I lost my phone, this is my new number, send money urgently"', bucket: 0, why: 'Call the old number or ask a question only they know.' },
        { text: '"Parcel on hold. Pay $1.99 redelivery fee: parcel-redeliver-now.co"', bucket: 0, why: 'Tiny fee, look-alike link: card-detail theft.' },
        { text: '"Earn $300 a day! Receive payments into your account and forward 90% to our partners."', bucket: 0, why: 'Money muling. Real jobs never route money through you.' },
        { text: 'A card alert for a purchase you just made yourself, with no link and no request', bucket: 1, why: 'Expected, matches what you did, asks for nothing.' },
        { text: '"Our trading app shows you made 240%! Pay a 20% release fee to withdraw."', bucket: 0, why: 'Fake profits you can never withdraw without "fees".' },
      ] }),
      lab('Lab 4: The urgent text', 'cyoa', { title: 'The urgent text', start: 'a', nodes: {
        a: { art: '📱', text: 'Friday, 11:48 PM. A text: **"MyBank: unusual payment of $640 blocked. If this was not you, secure your account now: rnybank-secure.co"**', choices: [
          { label: 'Tap the link, quickly, before the $640 is gone', to: 'click', pts: 0, note: 'Urgency did exactly its job.' },
          { label: 'Do not tap. Open the official MyBank app you already have', to: 'app', pts: 3 },
          { label: 'Reply "STOP" to the number', to: 'reply', pts: 1, note: 'Replying tells them your number is active.' },
        ] },
        click: { art: '🎣', text: 'A login page that looks exactly like MyBank. It asks for your username, password, and then "the code we just sent you".', choices: [
          { label: 'Type everything in', to: 'gave', pts: 0 },
          { label: 'Stop. Look at the address: "rnybank", not "mybank". Close it', to: 'app', pts: 2, note: 'Checking the address saved you.' },
        ] },
        reply: { art: '💬', text: 'Two minutes later your phone rings. "Hello, MyBank fraud team. To cancel the payment, please read me the code we are sending."', choices: [
          { label: 'Read out the code', to: 'gave', pts: 0 },
          { label: 'Hang up and call the number on the back of your card', to: 'call', pts: 3 },
        ] },
        app: { art: '🏦', text: 'The official app shows no blocked payment and no alert. Your account looks normal.', choices: [
          { label: 'Done. Delete the text and move on', to: 'ok', pts: 1 },
          { label: 'Report the text as junk or scam and warn the class group chat', to: 'report', pts: 3 },
        ] },
        call: { art: '☎️', text: 'The real bank confirms: no blocked payment, they never call asking for codes. They thank you for checking.', choices: [
          { label: 'Report the text and the call, then warn your friends', to: 'report', pts: 3 },
        ] },
        gave: { art: '😬', text: 'Thirty seconds later: "Payment of $640 approved". The code was the approval. Call the bank on its official number right now, freeze the card, change your password and turn on two-factor authentication. Speed limits the damage.', end: true },
        ok: { art: '🙂', text: 'Safe. Next time, also report it: one report can stop the same text reaching hundreds of people.', end: true },
        report: { art: '🛡️', text: 'Safe, verified, reported. Prof. Pocketson is genuinely impressed and slightly disappointed. Check your pocket.', end: true },
      } }, 'Make choices. Verifying through your own channel scores best.'),
      quiz('Quiz 5: Scams', q.m5, { time: 420 }),
      read('Textbook: Chapter 7: The Art of Approach', `*Or: The Professor Never Looks Like He Is Doing Anything. That Is the Whole Point.*

The book\'s central idea: "the execution requires nothing that looks like execution". Scammers work the same way: the friendly message, the official-looking logo, the "quick favour". **The flip:** judge the request, not the politeness. Urgency, secrecy, "pay first" and "read me the code" are the tells, however nice the approach.`),
    ]),
    module('Part III · Execution: Pickpockets, cards and the day your wallet disappears', 'Know thy enemy: how thieves work, and how to make yourself a bad target.', [
      lec('Lecture 8: Making yourself a bad target', `Prof. Pocketson\'s confession: thieves want **easy**. Do not be easy.

- **Front pockets** or zipped inner pockets. Never the back pocket in crowds.
- **Bags zipped**, worn in front on buses, in markets and at concerts.
- **Phone in hand or pocket**, not on the café table edge, not in a jacket hanging on the chair.
- **Split your money:** some cash in one place, a card in another. Do not carry every card.
- **Distraction is the technique:** a bump, a spill, someone asking for directions with a map, a crowd forming suddenly. After any "accident", check your things.
- **ATMs:** cover the keypad, look for loose or bulky parts on the card slot, prefer ATMs inside banks, and do not accept help from strangers.
- **Cards:** turn on transaction notifications, set spending limits, and know how to **freeze your card in the app** in 10 seconds.`),
      diagram('Diagram: easy target vs bad target', POCKETS),
      video('Video: 10 travel safety tips, avoid pickpockets and crime', '2Cmly6O8peY'),
      video('Video: How to spot, avoid and report a card skimmer', 'q-GcOz6TRS4'),
      lab('Lab 5: Market day with Prof. Pocketson', 'cyoa', { title: 'Market day with Prof. Pocketson', start: 'start', nodes: {
        start: { art: '🛍️', text: 'Saturday. You are going to a crowded market with **$120**, your card and your phone. Prof. Pocketson is "also shopping". Where is your wallet?', choices: [
          { label: 'Back pocket, like always', to: 'back', pts: 0, note: 'Prof. Pocketson tips his hat.' },
          { label: 'Front pocket, phone in the other front pocket', to: 'front', pts: 2 },
          { label: 'Zipped inner jacket pocket, $40 cash separately', to: 'front', pts: 3, note: 'Split money: even if one is lost, you are not stranded.' },
        ] },
        back: { art: '🦝', text: 'Someone bumps into you near the vegetables and apologises a lot. Your back pocket feels light.', choices: [
          { label: 'Shrug, maybe you imagined it', to: 'late', pts: 0 },
          { label: 'Check immediately; it is gone. Freeze the card in the app right now', to: 'freeze', pts: 2, note: 'Fast freeze = the thief gets nothing from the card.' },
        ] },
        front: { art: '🥕', text: 'A man spills juice on your shirt and starts wiping it, very helpful. Another man stands very close.', choices: [
          { label: 'Let them help, how kind', to: 'spill', pts: 0 },
          { label: 'Step back, hand on your pocket, say "thanks, I\'m fine" and walk away', to: 'atm', pts: 3, note: 'The spill is a classic distraction.' },
        ] },
        spill: { art: '🧃', text: 'They leave quickly. Your phone is gone.', choices: [{ label: 'Borrow a phone, lock or erase yours remotely, change your passwords', to: 'phone', pts: 2 }, { label: 'Wait for it to come back', to: 'late', pts: 0 }] },
        phone: { art: '📱', text: 'You use a friend\'s phone to locate and lock yours (Find My / Find My Device), sign out of your email from another device, and report it. Annoying, but under control.', end: true },
        atm: { art: '🏧', text: 'You need cash. There is an ATM in a dark corner with a slightly loose card slot, and one inside the bank across the street.', choices: [
          { label: 'Use the corner one, it\'s closer', to: 'skim', pts: 0 },
          { label: 'Use the one inside the bank and cover the keypad', to: 'safe', pts: 3 },
        ] },
        skim: { art: '💳', text: 'A week later, $300 in strange transactions appear. The slot was a skimmer.', choices: [{ label: 'Freeze the card, report the transactions to the bank, file a police report', to: 'freeze', pts: 2 }] },
        freeze: { art: '🧊', text: 'Card frozen within minutes. The bank opens a dispute. You file a police report and order a new card. Lesson learned, damage limited.', end: true },
        late: { art: '😬', text: 'You notice an hour later, after several card payments. You freeze everything and report it, but some money may be hard to recover. Speed matters.', end: true },
        safe: { art: '😎', text: 'You go home with your wallet, phone and money. Prof. Pocketson shakes your hand. Check your pocket.', end: true },
      } }, 'Make choices. The better your habits, the higher your score.'),
      quiz('Quiz 6: Physical and card safety', q.m6, { time: 300 }),
      read('Textbook: Chapter 8: Precision and Efficiency, and Chapter 9: Exit Strategy', `*Or: Why the Professor Never Took Anything He Did Not Want · Or: The Art of Being Long Gone While Still Sitting Right There*

The professor takes one thing, cleanly, then asks whether anyone would like more tea. **The flip:** make yourself a bad target (front pocket, zipped bag, phone not on the table), and have your own exit strategy ready: the 10-minute plan for the day your wallet disappears (freeze cards, check transactions, report, replace).`),
    ], { surprise: { type: 'noshow', text: 'Prof. Pocketson is late. Someone lost a charger and he is "helping them look".', item: 0 } }),
    module('Part IV · Mastery: Inflation and an unstable economy', 'Why cash loses value, real returns, and spreading risk.', [
      lec('Lecture 9: Inflation and real returns', `**Inflation** is prices going up over time, so the same money buys less.

- With 20% inflation, $100 next year buys roughly what **$83** buys today (100 / 1.2).
- **Real return ≈ interest rate − inflation.** Earning 5% when inflation is 8% means you are losing about 3% a year in buying power.
- **Percentage changes multiply.** A price that rises 50% and then falls 50% ends at 75% of where it started (1.5 × 0.5 = 0.75), not back at 100%. The same goes for a discount followed by a price rise.

**Spreading risk (diversification):** keeping everything in one place, one bank, one currency or one asset means one failure can wipe you out. Banking crises in several countries have frozen people\'s savings overnight. Diversifying lowers risk; nothing removes it completely.

**Be careful with "investments":** if you do not understand how it makes money, do not put money in it. That leads straight back to the scams module (Module 5).`),
      slides('Slides: money in hard times', [
        ['Protect first', 'Emergency fund in an accessible form, essentials covered, no new expensive debt.'],
        ['Spread it', 'Not all in one place or one form. Understand the risk of each.'],
        ['Skills are the best investment', 'Courses, certificates, a side skill: nobody can freeze them in a bank.'],
        ['Ignore "get rich fast"', 'In hard times, scams multiply. Guaranteed high returns do not exist.'],
      ]),
      quiz('Quiz 7: Inflation and risk', q.m7, { time: 300 }),
      read('Textbook: Chapter 10: Risk Management', `*Or: How the Professor Was Never Once Caught in Any Way That Produced Consequences*

The professor avoids "exposure points". **The flip:** your savings have exposure points too: one bank, one currency, one place. Spread the risk, understand inflation, and never keep everything where one event can take it.`),
    ], { surprise: { type: 'pop', text: 'Dr. Blankstare wandered in, stared at the board without blinking, asked "but how do you KNOW it is 20%?" and left a pop quiz.', quiz: quiz('Pop quiz: quick money maths', [
      fill('20% of $900? (number only)', ['180', '$180'], '0.2 × 900 = 180.'),
      tf('An emergency fund should be invested in the riskiest thing you can find.', false, 'It should be safe and easy to reach.'),
    ], { time: 90, tries: 1 }) } }),
    module('Part IV · Mastery: Final project: your money plan', 'Put it all together in one plan you will actually use.', [
      lec('Lecture 10: The one-page money plan', `Your plan fits on one page:

- **Monthly income** (realistic, after deductions).
- **Budget** with needs, wants and savings, and the method you chose (50/30/20 or zero-based).
- **Emergency fund goal** and how much per month goes to it.
- **Debt plan** if you have any (avalanche or snowball).
- **Safety checklist:** card notifications on, how to freeze your card, where your wallet goes in crowds, and your rule for messages that ask for money, codes or clicks (verify through an official channel).
- **Review date:** the same day every month.`),
      assign('Final project: write your money plan', `Write your own one-page plan using the template in the lecture. Use real or realistic numbers. Include at least:

- your budget split with amounts;
- your emergency fund target and monthly amount;
- three safety habits you will keep, including how you will check a suspicious message;
- what you would do in the first 10 minutes if your wallet disappeared.`, { min: 90, keywords: ['budget', 'emergency', 'needs', 'wants', 'save', 'freeze', 'card', 'scam', 'verify'] }),
      read('Textbook: Chapter 11: Consistency Over Luck, and Chapter 12: The Ethics of Acquisition', `*Or: The Professor Is Not Lucky. He Is Simply Always Like This, in Every Room · Or: He Has Thought About This More Than You Would Expect*

"The professor is not lucky." The same is true of people with healthy money: it is not luck, it is the same small habits every month. **The flip:** your money plan is your consistency system. And on ethics, the course\'s official position (TA Fixwell\'s): return the charger.`),
      slides('Slides: the 10-minute "wallet is gone" card', [
        ['Minute 1–2: freeze', 'Freeze or block every card in the bank app, or call the number from the bank\'s official website.'],
        ['Minute 3–5: check', 'Look at recent transactions. Screenshot anything you did not make and report it to the bank.'],
        ['Minute 6–8: phone and accounts', 'If your phone went too: lock or erase it remotely, change your email password first, then the rest.'],
        ['Minute 9–10: report and replace', 'File a police report, keep the reference, then start replacing ID and cards. Keep this card somewhere that is not your wallet.'],
      ]),
    ]),
  ],
  midterm: exam('FIN 101 Midterm: Modules 1–4', [
    q.m1[0], q.m1[2], q.m1[3], q.m2[0], q.m2[1], q.m2[2], q.m2[3], q.m3[0], q.m3[2], q.m3[3], q.m4[0], q.m4[1], q.m4[3], q.m4[4],
  ], { time: 1200, tries: 2, after: 4 }),
  final: exam('FIN 101 Final Exam', [
    q.m1[1], q.m2[0], q.m3[1], q.m3[3], q.m4[1], q.m4[2], q.m7[0], q.m7[1], q.m7[2], q.m7[3], q.m5[0], q.m5[1], q.m5[2], q.m5[3], q.m5[4], q.m5[5], q.m5[6], q.m6[0], q.m6[1], q.m6[2], q.m6[3],
    mcq('Someone says "I can double your money in a month, but you have to decide tonight". Best answer?', ['Send half', 'No. Guaranteed fast returns plus pressure are scam signs', 'Ask for a screenshot of their profits', 'Bring friends'], 1, 'Both red flags at once.'),
  ], { time: 1800, tries: 2 }),
};
