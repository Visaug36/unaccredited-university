import { mcq, tf, fill } from '../kit.js';
export default {
  1: [
    fill('You buy a $3 snack 5 days a week. Roughly how much per year? (number, 52 weeks)', ['780'], '3 × 5 × 52 = 780.'),
    mcq('Which one is a variable expense?', ['Groceries', 'Rent', 'A fixed phone plan', 'Tuition installment'], 0),
  ],
  2: [
    fill('Income $1,500. Using 50/30/20, how much for wants? (number)', ['450'], '30% of 1,500 = 450.'),
    mcq('Zero-based budget: income $900, you planned $850. What is missing?', ['Assigning the last $50 a job (savings, debt, a goal)', 'Nothing, under budget is perfect', 'Spending $50 more on fun', 'Letting Prof. Pocketson hold it for you'], 0),
  ],
  3: [
    fill('$2,000 at 5% per year, compounded yearly. Value after 2 years? (number)', ['2205'], '2000 × 1.05² = 2205.'),
    mcq('Two classmates, Wren and Milo, save $100/month at the same rate. Wren starts 5 years earlier. Why does Wren end up with much more than 5 years of extra deposits?', ['Wren\'s early money had more years to compound', 'Wren is lucky', 'Banks prefer Wren', 'Wren does not; it is exactly 5 × 1,200 more'], 0),
  ],
  4: [
    mcq('Avalanche: debts at 8%, 24% and 15%. You pay minimums on all and put extra on…', ['The 24% debt', 'The 8% debt', 'The smallest balance', 'Split it evenly'], 0),
    fill('Borrow $1,000 at 3% simple interest per month for 4 months. Total interest? (number)', ['120'], '1000 × 0.03 × 4 = 120.'),
  ],
  5: [
    mcq('A "bank" calls: "Your account is locked, read me the code we just texted you." The code message says "never share this code". What is happening?', ['A scam: the code lets them into your account or approve a payment', 'A normal security check', 'Your bank testing you', 'Prof. Pocketson\'s cousin, who is legit'], 0),
    tf('A scheme that pays you a small profit at first is less likely to be a scam.', false, 'Ponzi schemes pay early investors with newer investors\' money to build trust.'),
    mcq('You lost $300 to a fake trading app. A week later someone messages: "We are a recovery agency. Pay $150 and we will get your $300 back." This is most likely…', ['A recovery scam: a second scam aimed at people who were already scammed', 'A real refund service', 'The police', 'A good deal: you would end up $150 ahead'], 0, 'Report the original scam to your bank and the authorities through official channels. Never pay to "recover" money.'),
  ],
  6: [
    mcq('Someone spills juice on you in a crowd and helps "clean" you. The main danger is…', ['A distraction theft: someone may be taking your wallet or phone', 'Your shirt stains', 'Nothing, they are being kind', 'Losing the juice'], 0),
  ],
  7: [
    mcq('Savings earn 5% a year while inflation is 15%. Your real return is roughly…', ['−10%', '+5%', '+20%', '0%'], 0),
  ],
  8: [
    mcq('In what order should most students build their money plan?', ['Track spending → budget → emergency fund → pay high-interest debt → invest', 'Invest first → budget later', 'Pay all debt → then track spending', 'Emergency fund → stop tracking'], 0),
  ],
};
