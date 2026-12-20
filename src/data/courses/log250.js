// LOG 250: Logistics: CEO, Driver and Somehow Also the Customer (Madame Forklift)
// Real skill: running the logistics of a small delivery business. The order lifecycle, unit
// economics and break-even, delivery pricing, route planning and batching, inventory and reorder
// points, customer service, driver and food safety, and tracking numbers to grow. The jokes are about
// Madame Forklift being her own customer; the numbers and methods are real.
import { mcq, tf, fill, match, order, lec, read, slides, video, diagram, assign, lab, forum, quiz, exam, module, badge } from '../kit.js';

const svg = (vb, inner) => `<svg viewBox="${vb}" role="img"><defs><marker id="lga" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" class="an-head"/></marker></defs>${inner}</svg>`;
const box = (x, y, w, h, t, s, c = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" class="an-box an-c${c}"/><text x="${x + w / 2}" y="${y + h / 2 - (s ? 4 : -5)}" text-anchor="middle" class="an-t">${t}</text>${s ? `<text x="${x + w / 2}" y="${y + h / 2 + 14}" text-anchor="middle" class="an-s">${s}</text>` : ''}`;
const arr = (d) => `<path d="${d}" class="an-arrow" marker-end="url(#lga)"/>`;

const LIFECYCLE = svg('0 0 660 210', `
  ${['Order', 'Confirm', 'Prepare', 'Pick up', 'Deliver', 'Get paid', 'Feedback'].map((t, i) => box(8 + i * 93, 50, 84, 50, t, '', i % 5)).join('')}
  ${[0, 1, 2, 3, 4, 5].map((i) => arr(`M${92 + i * 93} 75 H${101 + i * 93}`)).join('')}
  <text x="330" y="140" text-anchor="middle" class="an-s">Three flows run through every step: the goods, the information (status, ETA), and the money.</text>
  <text x="330" y="165" text-anchor="middle" class="an-s">At Forklift Express all seven boxes are Madame Forklift. At a real company, each box is a place where things can go wrong.</text>`);

const BREAKEVEN = svg('0 0 560 260', `
  <path d="M60 220 H520 M60 220 V30" class="an-wire"/>
  <path d="M60 150 H520" class="an-dash"/><text x="520" y="144" text-anchor="end" class="an-s">fixed costs</text>
  <path d="M60 150 L520 60" class="an-arrow"/><text x="470" y="58" class="an-s">total costs</text>
  <path d="M60 220 L520 40" class="an-arrow"/><text x="470" y="34" class="an-s">revenue</text>
  <circle cx="303" cy="125" r="6" class="an-dot"/><text x="310" y="118" class="an-t">break-even</text>
  <text x="180" y="200" class="an-s">loss</text><text x="420" y="80" class="an-s">profit</text>
  <text x="290" y="245" text-anchor="middle" class="an-s">orders per month →</text>
  <text x="290" y="20" text-anchor="middle" class="an-s">Break-even orders = fixed costs ÷ (price − variable cost per order)</text>`);

const ROP = svg('0 0 560 230', `
  <path d="M50 200 H520 M50 200 V20" class="an-wire"/>
  <path d="M50 40 L170 160 L170 40 L290 160 L290 40 L410 160 L410 40 L520 150" class="an-arrow"/>
  <path d="M50 110 H520" class="an-dash"/><text x="520" y="104" text-anchor="end" class="an-s">reorder point</text>
  <path d="M50 170 H520" class="an-dash"/><text x="520" y="186" text-anchor="end" class="an-s">safety stock</text>
  <text x="280" y="220" text-anchor="middle" class="an-s">Stock falls as you sell. When it hits the reorder point, you order; it arrives just as you reach the safety stock.</text>`);

const q = {
  m1: [
    order('Put the order lifecycle in order.', ['Customer places the order', 'Restaurant or shop confirms', 'Order is prepared', 'Driver picks it up', 'Driver delivers it', 'Payment is collected', 'Feedback or review']),
    match('Match the flow to an example.', [['Goods', 'the food in the insulated bag'], ['Information', '"your driver is 5 minutes away"'], ['Money', 'cash on delivery handed to the driver']]),
    mcq('What is "last-mile delivery"?', ['The final trip from the shop or hub to the customer\'s door', 'The last mile of a marathon', 'A delivery that takes a mile', 'Madame Forklift\'s drive home'], 0),
    tf('Most customer complaints in delivery come from late or wrong orders, not from the price.', true, 'Reliability is what customers remember.'),
  ],
  m2: [
    mcq('Contribution margin per order is…', ['Price minus the variable cost of that order', 'Price minus rent', 'Total revenue', 'The tip'], 0),
    fill('Fixed costs are $600 a month. Each order earns $3.00 and costs $1.50 in variable costs. How many orders a month to break even? (number)', ['400'], '600 ÷ (3.00 − 1.50) = 400 orders.'),
    match('Fixed or variable?', [['Fuel', 'variable'], ['Insurance for the month', 'fixed'], ['Packaging per order', 'variable'], ['Phone plan', 'fixed'], ['Driver pay per delivery', 'variable']]),
    tf('If the contribution margin is negative, more orders make the business lose more money.', true),
    mcq('Madame Forklift delivers 17 orders to herself. That revenue is…', ['Not real revenue: it is her own money going in a circle', 'Great growth', 'Profit', 'Tax-free'], 0),
  ],
  m3: [
    mcq('Distance-based delivery zones are useful because…', ['Longer trips cost more, so the fee can follow the cost', 'They look nice', 'They confuse customers', 'They are required by law'], 0),
    mcq('A "free delivery over $25" rule mostly works by…', ['Raising the average order size so the margin covers the delivery', 'Losing money on purpose forever', 'Hiding the fee', 'Charging the driver'], 0),
    tf('Showing the full delivery fee before checkout builds trust.', true),
    mcq('Cash on delivery means you must also plan…', ['Change, safe cash handling, and recording each payment', 'Nothing', 'A gold-plated cash box', 'A second van'], 0),
  ],
  m4: [
    mcq('Batching means…', ['Taking several nearby orders in one trip', 'Cooking in batches', 'Delivering one order per trip always', 'Delivering to yourself'], 0),
    tf('Always driving to the nearest next stop (nearest neighbour) always gives the shortest route.', false, 'It is a good quick rule, but it can miss the best route. Small routes can be checked exactly.'),
    mcq('Two orders: hot soup and a box of phone chargers. Which goes first?', ['The hot soup', 'The chargers', 'Either', 'Neither; eat the soup'], 0, 'Time-sensitive items first.'),
    mcq('A delivery time window is…', ['The time range the customer expects the order', 'The window of the shop', 'How long the driver rests', 'A software update'], 0),
  ],
  m5: [
    fill('You sell 20 bottles a day. The supplier takes 3 days. You keep 20 bottles of safety stock. Reorder point? (number)', ['80'], '20 × 3 + 20 = 80 bottles.'),
    mcq('FIFO means…', ['First in, first out: sell the oldest stock first', 'Fast in, fast out', 'Fries in, fries out', 'Find it, figure it out'], 0),
    tf('Safety stock protects you from late suppliers and busy days.', true),
    mcq('Too much stock mostly costs you…', ['Cash tied up, space, and expired or damaged goods', 'Nothing', 'Happier customers', 'Free money'], 0),
  ],
  m6: [
    mcq('Best ETA promise?', ['A realistic range, then beat it', 'The fastest possible time, every time', 'No ETA', '"5 minutes" (Prof. Later style)'], 0),
    order('Order a good complaint response.', ['Listen to the whole complaint', 'Apologise sincerely', 'Solve it (replace, refund, or fix)', 'Thank them and follow up']),
    tf('Sending a short update when an order is late reduces anger more than silence.', true),
    mcq('A one-star review says the food was cold. Best public reply?', ['Apologise, explain the fix (new insulated bags), offer to make it right', 'Argue', 'Ignore it', 'Leave it on read like ADVISOR-9000'], 0),
  ],
  m7: [
    tf('The seatbelt goes on for every trip, including the 300-metre ones.', true, 'Many crashes happen close to home.'),
    match('Match the walk-around check to what you look for.', [['Tyres', 'pressure, tread depth, cuts or bulges'], ['Lights', 'headlights, brake lights and indicators all working'], ['Mirrors and windows', 'clean, uncracked, adjusted'], ['Fluids', 'oil, coolant and washer levels, no leaks'], ['Load', 'secured so nothing slides when you brake']]),
    mcq('Hot food should stay above about…', ['63 °C', '20 °C', '40 °C', 'Room temperature'], 0, 'Hot food kept hot (above about 63 °C), cold food kept cold (below about 5 °C).'),
    mcq('Using the phone while driving…', ['Is dangerous: pull over first', 'Is fine with one hand', 'Saves time', 'Is how Madame Forklift does customer service'], 0),
  ],
  m8: [
    match('Match the number to what it tells you.', [['On-time rate', 'how reliable you are'], ['Cost per delivery', 'how efficient each trip is'], ['Orders per driver-hour', 'how busy your drivers are'], ['Complaint rate', 'how happy customers are']]),
    mcq('When should a one-driver business hire a second driver?', ['When orders regularly wait because the driver is busy and the margin can pay for it', 'Immediately', 'Never', 'When the CEO gets bored'], 0),
    tf('A simple spreadsheet of every order (time, distance, fee, costs, on time?) is enough to start making good decisions.', true),
  ],
};

export default {
  code: 'LOG 250',
  slug: 'log250',
  title: 'Logistics: CEO, Driver and Somehow Also the Customer',
  instructor: 'forklift',
  credits: 4,
  kind: 'real',
  category: 'School of Logistics (One Van)',
  banner: 'linear-gradient(135deg,#E36414,#F6AA1C)',
  description: 'Madame Forklift runs Forklift Express, a delivery empire of exactly one van. She is the CEO, she is the driver, and through a series of events nobody can fully explain, she is also its most loyal customer. Behind the jokes is a real small-business logistics course: unit economics and break-even, pricing, route planning, inventory, customer service, driver and food safety, and the numbers that tell you when to grow.',
  skill: 'Run the logistics of a small delivery business: map the order lifecycle, work out unit economics and break-even, price deliveries, plan and batch routes, set reorder points, handle customers, keep drivers and food safe, and track the right numbers.',
  rejection: 'Your enrollment is out for delivery. The driver is also the CEO. She has signed for it herself.',
  announcements: [
    { by: 'forklift', title: 'Quarterly results', body: 'As CEO I approved the orders. As the driver I delivered them. As a customer I ordered 17 of them myself. Customer satisfaction: 100% (I am the customer). In Module 2 we learn why a business never counts its own orders.' },
    { by: 'forklift', title: 'Hiring', body: 'We are hiring a driver. Requirements: be me. (Module 8 explains when you should actually hire someone else.)' },
    { by: 'fixwell', title: 'TA note', body: 'All labs run in your browser. You do not need a van. Please do not bring a van to Building B.' },
    { by: 'gary', title: 'About the van\'s tablet', body: 'Madame Forklift brought the van\'s dashboard tablet to IT. It had 61 navigation apps open at once and was routing her to her own house. I turned it off and on again. It now routes her to her own house faster.' },
  ],
  participants: ['forklift', 'fixwell', 'gary', 'pocketson'],
  gradeFlavor: { letter: 'A (delivered)', comment: 'Your grade was delivered on time, to the right address, and nobody ate it on the way.' },
  badges: [
    badge('log-breakeven', '📈', 'Break-Even Driver', 'Submitted the unit-economics lab.', 'lab:log250-m2-4'),
    badge('log-route', '🗺', 'Shortest Route', 'Submitted the route-planning lab.', 'lab:log250-m4-3'),
    badge('log-ceo', '🚐', 'CEO, Driver AND Customer', 'Passed LOG 250. You may now deliver to yourself (it still does not count as revenue).', 'finish'),
  ],
  modules: [
    // ---------------------------------------------------------------- 1
    module('What logistics is', 'The order lifecycle, the three flows, and where deliveries go wrong.', [
      lec('Lecture 1: One woman, three roles', `The Forklift Express org chart:

- **CEO**: Madame Forklift
- **Head of Delivery**: Madame Forklift (the van)
- **Top Customer**: Madame Forklift

Madame Forklift calls this **vertical integration**. (Real vertical integration means owning several steps of your supply chain, for example a restaurant that also runs its own delivery. Being your own customer is not one of the steps.)

**Logistics** is getting the right thing to the right place at the right time, at a cost that still makes money. For a delivery business, every order goes through a **lifecycle**: order, confirm, prepare, pick up, deliver, get paid, feedback.

Three things flow through it:

- **Goods:** the actual food or parcel.
- **Information:** order details, address, status, ETA.
- **Money:** payment (card or cash on delivery), driver pay, refunds.

Most problems are **information** problems: a wrong address, an order nobody confirmed, a customer who was never told it would be late.`),
      diagram('Diagram: the order lifecycle', LIFECYCLE),
      assign('Assignment: map a real delivery', 'Think of the last delivery you ordered (food, a parcel, anything). Write down each step of its lifecycle, who did it, and one thing that could have gone wrong at each step. Then say which step you would improve first if it were your business, and why.', { min: 50, keywords: ['order', 'pick', 'deliver', 'pay', 'step'] }),
      quiz('Quiz 1: Logistics basics', q.m1, { time: 240 }),
      read('Reading: anatomy of a last-mile platform', `Most delivery apps you know are **two-sided platforms**: shops on one side, customers on the other, and drivers in the middle. Every idea in this course shows up inside one:

- **Three flows** (Module 1): the goods from the shop, the information in the app, the money from the customer to the shop and the driver.
- **Unit economics** (Module 2): what one order earns after driver time and fuel.
- **Pricing and zones** (Module 3): delivery fees by area, minimum orders.
- **Routes and batching** (Module 4): traffic, one-way streets, hills.
- **Trust:** each side has to be happy, or the others leave. Too few shops and customers stop opening the app; too few customers and shops stop answering orders; too little pay and drivers go elsewhere.

**Your homework:** open any delivery app or website you use and note two things it does to build trust with customers (for example, live tracking or clear fees) and one thing it does for shops.

Forklift Express is a one-sided platform. Madame Forklift is on both sides.`),
    ]),
    // ---------------------------------------------------------------- 2
    module('Unit economics and break-even', 'What one delivery really earns and costs, and how many you need to stop losing money.', [
      lec('Lecture 2: Does each order make money?', `Forget total revenue for a moment. Ask: **does one order make money?** That is **unit economics**.

**Per order:**

- **Revenue:** the delivery fee (and any commission from the shop).
- **Variable costs** (they grow with every order): fuel, wear and maintenance per km, driver pay per delivery, packaging, card or app fees.
- **Contribution margin** = revenue − variable costs. This is what each order contributes to paying the fixed costs.

**Per month:**

- **Fixed costs** (the same whether you do 10 or 500 orders): phone plan, insurance, app or website, parking, the van payment.

**Break-even** = fixed costs ÷ contribution margin per order. Below that number you lose money; above it you profit.

Example: fixed costs $600/month, fee $3.00, variable costs $1.50 → margin $1.50 → break-even = 600 ÷ 1.50 = **400 orders a month**.

And no: delivering to yourself is not revenue. It is your own money going in a circle, minus fuel.`),
      diagram('Diagram: the break-even chart', BREAKEVEN),
      video('Video: Break-even analysis explained in 5 minutes', 'C9TMrGoVfIc', 'Fixed costs, variable costs, contribution margin and the break-even point.'),
      lab('Lab 1: Price one delivery', 'calc', {
        title: 'Forklift Express unit economics',
        help: 'Set the fee and the costs. Make each order earn enough to break even at a realistic number of orders, without scaring customers away.',
        inputs: [
          { id: 'fee', label: 'Delivery fee', min: 1, max: 6, step: 0.5, value: 2, pre: '$' },
          { id: 'km', label: 'Average km per delivery (there and back)', min: 2, max: 16, step: 1, value: 8, unit: ' km' },
          { id: 'fuel', label: 'Fuel price per litre', min: 0.8, max: 1.6, step: 0.1, value: 1.1, pre: '$' },
          { id: 'cons', label: 'Van fuel use per 100 km', min: 6, max: 14, step: 0.5, value: 9, unit: ' L' },
          { id: 'pay', label: 'Driver pay per delivery', min: 0, max: 3, step: 0.25, value: 1, pre: '$' },
          { id: 'fixed', label: 'Fixed costs per month', min: 100, max: 900, step: 50, value: 500, pre: '$' },
        ],
        calc: (v) => {
          const fuel = (v.km * v.cons / 100) * v.fuel;
          const maint = v.km * 0.04;
          const pack = 0.15;
          const cost = fuel + maint + pack + v.pay;
          const margin = v.fee - cost;
          const be = margin > 0 ? Math.ceil(v.fixed / margin) : Infinity;
          const $ = (x) => `$${x.toFixed(2)}`;
          return {
            rows: [['Fuel per order', $(fuel)], ['Maintenance per order ($0.04/km)', $(maint)], ['Packaging', $(pack)], ['Driver pay', $(v.pay)], ['Variable cost per order', $(cost)], ['Contribution margin', $(margin)], ['Break-even orders per month', Number.isFinite(be) ? String(be) : 'never (you lose money on every order)']],
            checks: [[margin > 0, 'Every order makes money'], [margin >= 0.75, 'Margin of at least $0.75 per order'], [be <= 400, 'Break-even at 400 orders a month or fewer'], [v.fee <= 3.5, 'Fee of $3.50 or less (customers compare)'], [v.pay >= 1, 'Driver paid at least $1 per delivery (fair pay keeps drivers)']],
          };
        },
      }, 'Move the sliders. All five checks at once is possible, but not with every setting.'),
      quiz('Quiz 2: Unit economics', q.m2, { time: 300 }),
    ]),
    // ---------------------------------------------------------------- 3
    module('Pricing and the customer', 'Flat fees, distance zones, minimum orders, free-delivery thresholds and cash on delivery.', [
      lec('Lecture 3: Setting the delivery fee', `Common ways to price delivery:

- **Flat fee:** simple, but short trips subsidise long ones.
- **Distance zones:** zone 1 (close) cheaper, zone 3 (far) more expensive. The fee follows the cost.
- **Minimum order:** e.g. no delivery under $8, because tiny orders cannot cover the trip.
- **Free delivery over a threshold:** "free over $25". It works when the bigger basket pays for the delivery through the shop\'s margin. It loses money if you offer it on small orders.
- **Peak pricing:** a small extra fee at the busiest times or in bad weather, when drivers are scarce.

**Be transparent:** show the full fee before checkout. Surprise fees are the fastest way to lose a customer.

**Cash on delivery** is still common in many places. Plan for it: drivers carry change, cash is handed in and counted every day, and each payment is recorded against its order.

**Discounts cost money.** A 20% discount on a $2 margin is not a 20% problem; work out what is left per order before you run a promotion.`),
      slides('Slides: the same trip, three prices', [
        ['Flat $2', 'Close orders overpay, far orders underpay. Simple to explain.'],
        ['Zones: $1.5 / $2.5 / $3.5', 'Fair to customers and to you. Needs a clear zone map.'],
        ['Free over $25', 'Great for big grocery orders. Terrible for one sandwich.'],
        ['Madame Forklift\'s pricing', 'Free for Madame Forklift. Madame Forklift is the customer. Madame Forklift still pays for her own fuel.'],
      ]),
      forum('Forum: what fee would you pay?', 'What is the most you would pay for delivery of a $10 meal 4 km away? Would a free-delivery threshold change what you order? Your answers are real market research.'),
      quiz('Quiz 3: Pricing', q.m3, { time: 240 }),
    ], { surprise: { type: 'noshow', text: 'Madame Forklift is late to her own lecture. She is delivering it. To herself.', item: 0 } }),
    // ---------------------------------------------------------------- 4
    module('Routes and batching', 'Planning multi-stop runs, batching nearby orders, time windows and what goes first.', [
      lec('Lecture 4: The shortest way around', `A driver\'s time is the biggest cost after fuel. Good routing saves both.

- **Batch** nearby orders into one trip when their time windows allow it.
- **Zones:** split the city into areas so each driver stays local.
- **Time-sensitive first:** hot food before parcels; promised times before flexible ones.
- **The route problem:** visiting several stops and coming back by the shortest path is the famous **travelling salesman problem**. With 5 stops there are 120 possible orders: a computer can check them all. With 20 stops there are more orders than atoms on Earth, so real apps use clever shortcuts.
- **Nearest neighbour** (always go to the closest next stop) is a decent quick rule, but it can paint you into a corner and leave a long drive back.

Practical tools: map apps let you add several stops and reorder them; delivery apps optimise routes automatically. Your job is to know when the suggestion is silly (one-way streets, a stop with a strict time).`),
      video('Video: The travelling salesman problem explained in under 5 minutes', 'V4OKrnAxpiM', 'Why finding the shortest route gets hard so fast.'),
      lab('Lab 2: Plan the evening run', 'route', {
        title: 'Evening run from the Forklift Express depot',
        help: 'Tap the five stops in the order you would drive them. The route ends back at the depot. Then compare with the best possible route.',
        depot: { name: 'Depot', x: 50, y: 50 },
        stops: [{ name: 'Wren', x: 15, y: 20 }, { name: 'Milo', x: 80, y: 15 }, { name: 'Juniper', x: 88, y: 70 }, { name: 'Theo', x: 30, y: 85 }, { name: 'Madame F. (again)', x: 55, y: 25 }],
        kmPerUnit: 0.1, speedKmh: 25, stopMin: 3,
      }, 'Shorter is better. 100/100 means you found the best route.'),
      quiz('Quiz 4: Routes', q.m4, { time: 240 }),
    ], { surprise: { type: 'pop', text: 'Madame Forklift announced a pop quiz from the driver\'s seat. She was told to pull over first. She did.', quiz: quiz('Pop quiz: on the road', [
      tf('Hot food goes before parcels in a batched route.', true),
      mcq('5 stops can be visited in how many different orders?', ['25', '120', '10'], 1, '5 × 4 × 3 × 2 × 1 = 120.'),
    ], { time: 90, tries: 1 }) } }),
    // ---------------------------------------------------------------- 5
    module('Inventory and suppliers', 'How much stock to keep, when to reorder, safety stock and FIFO.', [
      lec('Lecture 5: Never run out, never overstock', `If you sell products (drinks, groceries, chargers), you need stock. Too little and you lose sales; too much and your cash sits on a shelf, expires or gets damaged.

- **Lead time:** how long the supplier takes to deliver after you order.
- **Reorder point** = daily demand × lead time + **safety stock**.
- **Safety stock:** extra units for busy days and late suppliers.

Example: you sell 20 bottles a day, the supplier takes 3 days, and you keep 20 extra. Reorder point = 20 × 3 + 20 = **80 bottles**. When you get down to 80, you order.

- **FIFO** (first in, first out): sell the oldest stock first, especially anything that expires.
- **Count regularly.** The spreadsheet says 40; the shelf says 31. Find out why (damage, mistakes, or Prof. Pocketson "borrowing" a few).
- **ABC:** spend most of your attention on the few items that make most of your sales.`),
      diagram('Diagram: stock over time and the reorder point', ROP),
      video('Video: Reorder point and safety stock in inventory management', 'LLKG2bs-HlA', 'How the reorder point formula works, with examples.'),
      lab('Lab 3: Set the reorder point', 'calc', {
        title: 'Cold brew cans for exam season',
        help: 'Cold brew cans sell faster during exams. Choose a reorder point and an order size that never run out but do not bury you in stock.',
        inputs: [
          { id: 'daily', label: 'Cans sold per day (exam season)', min: 10, max: 60, step: 5, value: 30 },
          { id: 'lead', label: 'Supplier lead time', min: 1, max: 7, step: 1, value: 3, unit: ' days' },
          { id: 'safety', label: 'Safety stock', min: 0, max: 150, step: 10, value: 20, unit: ' cans' },
          { id: 'rop', label: 'Your reorder point', min: 0, max: 400, step: 10, value: 60, unit: ' cans' },
          { id: 'qty', label: 'Order size', min: 50, max: 600, step: 50, value: 200, unit: ' cans' },
        ],
        calc: (v) => {
          const need = v.daily * v.lead + v.safety;
          const cover = Math.round(v.qty / v.daily);
          return {
            rows: [['Demand during the lead time', `${v.daily * v.lead} cans`], ['Formula reorder point (demand × lead + safety)', `${need} cans`], ['Your reorder point', `${v.rop} cans`], ['One order lasts about', `${cover} days`]],
            checks: [[v.safety >= v.daily, 'Safety stock covers at least one busy day'], [v.rop >= need, 'Reorder point is at or above the formula, so you do not run out'], [v.rop <= need + v.daily, 'Reorder point is not more than one day above the formula (no overstock)'], [cover >= v.lead && cover <= 14, 'Each order lasts between the lead time and two weeks']],
          };
        },
      }),
      quiz('Quiz 5: Inventory', q.m5, { time: 300 }),
    ]),
    // ---------------------------------------------------------------- 6
    module('Customer service', 'Realistic ETAs, status updates, complaints, refunds and reviews.', [
      lec('Lecture 6: When the CEO is the customer, service is perfect', `When Madame Forklift orders from Madame Forklift, customer service is flawless: she knows exactly where the driver is. Real customers do not, so:

- **ETAs:** give a realistic range ("25–35 minutes") and try to beat it. Promising 15 and arriving in 30 is worse than promising 35 and arriving in 30.
- **Updates:** confirm the order, say when it leaves, and tell people **before** they ask if it will be late. Silence makes 10 minutes feel like an hour.
- **Complaints:** use **LAST**: **L**isten fully, **A**pologise sincerely, **S**olve it (replace, refund, discount next time), **T**hank them, and follow up.
- **Refunds:** decide your rules in advance (wrong item: full refund or redelivery; late: a discount next time), so drivers and staff answer the same way.
- **Reviews:** reply calmly and publicly to bad reviews with the fix you made. Future customers read the reply more than the review.
- **Privacy:** customer phone numbers and addresses are not for anything except delivering their order.`),
      lab('Lab 4: Good service or bad service?', 'sorter', { title: 'Sort the responses', buckets: ['Good service', 'Bad service'], cards: [
        { text: '"Your order is running 10 minutes late, sorry! The driver is on the way."', bucket: 0, why: 'A proactive update.' },
        { text: 'Promising 15 minutes for a 35-minute trip', bucket: 1, why: 'Over-promising guarantees disappointment.' },
        { text: '"I\'m sorry it arrived cold. We\'ll send a fresh one now, at no charge."', bucket: 0, why: 'Apology plus a real fix.' },
        { text: 'Arguing with a one-star review', bucket: 1, why: 'Everyone reads it, nobody wins.' },
        { text: 'Saving a customer\'s number to message them personally later', bucket: 1, why: 'A misuse of their data.' },
        { text: 'Clear refund rules that every driver knows', bucket: 0, why: 'Consistent answers build trust.' },
        { text: 'Leaving complaints on read (the ADVISOR-9000 method)', bucket: 1, why: 'The complaint becomes a lost customer.' },
      ] }),
      quiz('Quiz 6: Customer service', q.m6, { time: 240 }),
    ], { surprise: { type: 'stolen', text: 'Prof. Pocketson ordered from Forklift Express. It arrived on time and sealed. He then acquired the lecture notes from the driver\'s clipboard, purely to demonstrate why clipboards should not be left on the passenger seat.', item: 0 } }),
    // ---------------------------------------------------------------- 7
    module('Driver and food safety', 'Seatbelts, the walk-around check, phones, weather, fatigue, lifting, and keeping food safe.', [
      lec('Lecture 7: The one-van rules', `The van is the company\'s most important asset, and the driver is more important than the van. (At Forklift Express, the driver is also the CEO, so this is doubly true.)

**Driver safety:**

- **Seatbelt on** for every trip, however short.
- **No phone while driving.** Pull over to read the next address, or let the navigation speak.
- **Weather:** in rain, slow down and leave a bigger gap; braking distances grow.
- **Fatigue:** tired drivers crash. Limit shifts and take breaks.
- **Lifting:** bend your knees, keep the load close, and use a trolley for heavy boxes.
- **Park safely:** hazard lights, no blocking crossings, handbrake on.

**Walk-around check (before the first trip):** tyres, lights and indicators, mirrors and windows, fluids, brakes, and the load secured so nothing slides.

**Food safety:**

- Keep **hot food hot** (above about 63 °C) and **cold food cold** (below about 5 °C), in insulated bags.
- Keep food **sealed**, separate raw and ready-to-eat items, and clean the bags regularly.
- Do not leave food in a hot van, and do not take detours with it.
- And never, ever eat the customer\'s fries. Even if you are the CEO. Even if you are also the customer.`),
      slides('Slides: the 2-minute walk-around check', [
        ['Tyres', 'Pressure looks right, enough tread, no cuts or bulges.'],
        ['Lights', 'Headlights, brake lights and indicators all work. Ask someone to watch, or check the reflection in a window.'],
        ['Mirrors and windows', 'Clean, uncracked, adjusted before you set off.'],
        ['Fluids', 'Oil, coolant and washer fluid at the right level; no puddles under the van.'],
        ['Brakes and load', 'Brakes feel firm at walking speed; every box is secured so nothing slides when you stop.'],
      ]),
      quiz('Quiz 7: Safety', q.m7, { time: 240 }),
    ], { surprise: { type: 'moved7pm', text: 'ADVISOR-9000 moved the safety module to 7:00 PM. It is dark at 7 PM. Turn your lights on.' } }),
    // ---------------------------------------------------------------- 8
    module('Records, numbers and growing', 'A simple order log, the four numbers that matter, and when to hire or partner.', [
      lec('Lecture 8: Track it, then grow it', `You cannot improve what you do not measure. Start with a simple **order log** (a spreadsheet is enough): time ordered, time delivered, distance, fee, costs, cash or card, on time yes/no, any complaint.

**Four numbers to watch every week:**

- **On-time rate:** % of orders delivered within the promised window.
- **Cost per delivery:** all variable costs ÷ orders.
- **Orders per driver-hour:** how busy your drivers are.
- **Complaint rate:** complaints ÷ orders.

**When to grow:**

- **Hire a second driver** when orders regularly wait because the driver is busy, **and** the margin per order can pay a second driver.
- **Partner** (with restaurants or shops) to get steady order volume.
- **Outsource** the parts you are bad at, focus on the part customers love.
- **Do not** grow a business that loses money per order. Fix the unit economics first (Module 2), then grow.

Madame Forklift\'s growth plan was to order more from herself. Do not do that.`),
      lab('Lab 5: Second driver, yes or no?', 'calc', {
        title: 'Should Forklift Express hire a second driver?',
        help: 'One driver can do about 3 deliveries an hour. Decide the hours and the pay, and see if a second driver helps or hurts.',
        inputs: [
          { id: 'orders', label: 'Orders per evening (6–10 PM)', min: 8, max: 30, step: 1, value: 18 },
          { id: 'margin', label: 'Margin per order before driver pay', min: 1, max: 4, step: 0.25, value: 2.5, pre: '$' },
          { id: 'pay', label: 'Second driver pay per evening', min: 10, max: 40, step: 5, value: 20, pre: '$' },
        ],
        calc: (v) => {
          const cap1 = 12; // 3 per hour × 4 hours
          const done1 = Math.min(v.orders, cap1);
          const done2 = Math.min(v.orders, cap1 * 2);
          const profit1 = done1 * v.margin;
          const profit2 = done2 * v.margin - v.pay;
          const lost = v.orders - done1;
          return {
            rows: [['One driver: orders delivered', `${done1} of ${v.orders}`], ['One driver: lost or very late orders', String(lost)], ['One driver: evening profit', `$${profit1.toFixed(2)}`], ['Two drivers: orders delivered', `${done2} of ${v.orders}`], ['Two drivers: evening profit (after the second driver\'s pay)', `$${profit2.toFixed(2)}`]],
            checks: [[profit2 > profit1, 'The second driver increases profit'], [done2 === v.orders, 'Every order gets delivered'], [v.pay >= 20, 'The second driver is paid at least $20 an evening (fair pay)']],
          };
        },
      }, 'Find a situation where hiring makes sense, and notice where it does not.'),
      assign('Final project: your delivery business plan', `Plan a small delivery business (real or imaginary) in your area:

- **What** you deliver and **to whom**.
- **Unit economics:** fee, variable costs per order, margin, fixed costs and break-even orders per month (show the numbers).
- **Pricing:** flat, zones, minimum order or threshold, and why.
- **Operations:** routes or zones, how orders and updates reach customers, how cash is handled.
- **Safety:** your driver and food safety rules.
- **The four numbers** you will track, and the target for each.`, { min: 90, keywords: ['fee', 'margin', 'break-even', 'fixed', 'route', 'safety', 'on-time', 'cost'] }),
      quiz('Quiz 8: Numbers and growth', q.m8, { time: 240 }),
    ]),
  ],
  midterm: exam('LOG 250 Midterm: Modules 1–4', [
    q.m1[0], q.m1[1], q.m1[2], q.m2[0], q.m2[1], q.m2[2], q.m2[3], q.m3[0], q.m3[1], q.m3[3], q.m4[0], q.m4[1], q.m4[2],
    fill('Fixed costs $450 a month, margin $1.80 per order. Break-even orders per month? (number)', ['250'], '450 ÷ 1.80 = 250.'),
  ], { time: 1200, tries: 2, after: 4 }),
  final: exam('LOG 250 Final Exam', [
    q.m1[3], q.m2[4], q.m3[2], q.m4[3], q.m5[0], q.m5[1], q.m5[2], q.m5[3], q.m6[0], q.m6[1], q.m6[2], q.m6[3], q.m7[0], q.m7[1], q.m7[2], q.m7[3], q.m8[0], q.m8[1], q.m8[2],
  ], { time: 1800, tries: 2 }),
};
