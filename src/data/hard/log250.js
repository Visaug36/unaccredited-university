import { mcq, tf, fill } from '../kit.js';
export default {
  1: [
    mcq('A customer gets the wrong order. In which part of the lifecycle did it probably go wrong?', ['Picking and packing at the store', 'Payment', 'The review', 'Marketing'], 0),
  ],
  2: [
    fill('Fixed costs $900/month. Each order earns $4 and costs $2.50 in fuel and packaging. Break-even orders per month? (number)', ['600'], '900 ÷ 1.50 = 600.'),
    tf('Madame Forklift ordering from her own business counts as real revenue for the business.', false, 'Money moving from Madame Forklift to Madame Forklift is not new income.'),
  ],
  3: [
    mcq('Free delivery over $20 makes average orders go from $14 to $22. The main reason it can pay off is…', ['Bigger orders raise the margin per trip', 'Delivery becomes free for the business', 'Customers tip more', 'It reduces distance'], 0),
  ],
  4: [
    mcq('Two drop-offs: hot food 2 km away and a pharmacy order 1 km away in another direction, both due in 30 min. Best order?', ['Hot food first, then the pharmacy (if both fit the window)', 'Always the nearest first', 'Pharmacy first because it is closer', 'Wait for a third order'], 0),
  ],
  5: [
    fill('You sell 15 units a day. Supplier delivery takes 4 days. Safety stock 20. Reorder point? (number)', ['80'], '15 × 4 + 20 = 80.'),
  ],
  6: [
    mcq('Order will be 25 minutes late. Best move?', ['Tell the customer now with a new realistic time and an apology', 'Say nothing and hope', 'Say "5 minutes"', 'Cancel it'], 0),
  ],
  7: [
    mcq('During the walk-around check you notice a puddle under the engine. What should you do?', ['Find out what is leaking (oil, coolant, brake fluid) before driving', 'Drive anyway, it is probably water', 'Park somewhere else', 'Top up the washer fluid'], 0),
  ],
  8: [
    mcq('Orders are often late at 8–10 PM and the driver is fully booked. The first sign it is time to add capacity is…', ['Consistent late deliveries at peak even with good routing', 'One busy Saturday', 'A friend wants a job', 'Revenue went down'], 0),
  ],
};
