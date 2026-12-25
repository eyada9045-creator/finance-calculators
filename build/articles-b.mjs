/* Article content, part 2: mortgages, debt priorities, credit cards, APR. */

import { compoundInterest, simpleInterest } from '../assets/core.js';
import { fmtMoney } from '../assets/format.js';

/* The crossover figures come from the same maths the calculators use: a year of
   interest on the same $5,000, on each side of the comparison. */
const CARD_YEAR = simpleInterest({ principal: 5000, annualRate: 22.9, years: 1 }).interest;
const SAVINGS_GROSS = compoundInterest({ initial: 5000, monthlyContribution: 0, annualRate: 4, years: 1, periodsPerYear: 12 }).interest;
const SAVINGS_NET = SAVINGS_GROSS * 0.8;

export const articlesB = [
  {
    slug: 'what-a-mortgage-payment-is-made-of',
    title: 'What a Mortgage Payment Is Made Of',
    description:
      'Principal, interest, property tax and insurance, with real numbers, plus the costs that are not in the payment and surprise first-time buyers.',
    h1: 'What a mortgage payment is made of',
    standfirst:
      'Four parts go into a typical monthly payment. Only two of them pay off the house, and the other two rise even when the loan does not.',
    date: '2026-12-10',
    sections: [
      {
        h: 'The four parts',
        p: [
          'Principal is the part that reduces what you owe. Interest is the lender\u2019s charge on the balance. Property tax is the local authority\u2019s bill, usually collected monthly and held in escrow until it is due. Home insurance is the policy that protects the property, collected the same way.',
          'Of those four, only principal builds equity. Interest buys the use of the money, tax funds local services, and insurance buys protection. A payment of $2,296.20 is not $2,296.20 of house.',
        ],
      },
      {
        h: 'The same mortgage, itemised',
        p: [
          'A $300,000 mortgage at 6.5% over thirty years has a principal and interest payment of $1,896.20. Add $3,600 a year of property tax, which is $300 a month, and $1,200 a year of insurance, which is $100 a month, and the payment is $2,296.20.',
          'Over the full term the interest alone comes to $382,633.47, more than the amount borrowed. In the first month, $1,625 of the $1,896.20 is interest and only $271 goes to principal. That ratio is not a trick; it is what a 6.5% rate on a $300,000 balance costs.',
        ],
      },
      {
        h: 'Why escrow exists',
        p: [
          'Property tax and insurance arrive as large annual bills. Most lenders collect a twelfth of each every month, hold the money, and pay the bills when they fall due. The account is called escrow in the United States and a similar arrangement exists in most mortgage markets.',
          'The money is still yours. It is not a fee, and it does not earn interest for the lender in most jurisdictions. What it does do is make the monthly figure an estimate: if the tax assessment rises or the insurance premium changes, the monthly amount is recalculated, and the new figure can arrive with little warning.',
        ],
      },
      {
        h: 'Fifteen years against thirty',
        p: [
          'The same $300,000 at 5.75% over fifteen years costs $2,491.23 a month, about $595 more than the thirty-year payment at 6.5%. Total interest falls from $382,633.47 to $148,421.45.',
          'That is a saving of $234,212 in exchange for $595 a month for fifteen years, and it comes with a lower rate as well as a shorter term. Whether it fits depends on whether the higher payment survives a bad year: a payment you can barely make is a worse arrangement than a longer loan you can always pay.',
          "The payment difference is the part people underestimate. $595 a month is $7,140 a year, and it has to be affordable in the worst month of fifteen years, not the best. If a fifteen-year payment would put you one repair away from missing it, the thirty-year loan you overpay is the safer structure even though the arithmetic looks worse on paper.",
        ],
      },
      {
        h: 'What is not in the payment',
        p: [
          'Mortgage insurance is charged when the down payment is small, usually as a monthly premium or a single upfront fee. It protects the lender, not you, and it usually falls away once you have enough equity. It is not part of the numbers above.',
          'Association dues, maintenance, repairs and utilities are also outside the payment. A useful rule of thumb is to budget 1% of the property value a year for maintenance: on a $375,000 house that is $3,125 a year, or about $260 a month, which is real money that a mortgage calculator will never show you.',
        ],
      },
      {
        h: "The costs that arrive after you buy",
        p: [
          "The mortgage payment is not the cost of owning a home. Closing costs typically run 2% to 5% of the purchase price, which on a $375,000 house is $7,500 to $18,750 paid before you move in. Moving, immediate repairs and furniture are separate again.",
          "Then there is maintenance, which the mortgage does not cover and rent did. A working figure is 1% of the property value a year: about $3,125 on that house, or $260 a month, spent unevenly in bursts when a roof, a boiler or an appliance fails. Some of it is deferrable, none of it is avoidable forever.",
          "Property tax can also move after you buy. In many jurisdictions the assessment is reset to the purchase price, so the seller\u2019s tax bill is not your tax bill. Check the rate against the price you are paying, not against the previous owner\u2019s payment, and put the difference in the monthly figure before you decide the payment is affordable.",
        ],
      },
      {
        h: 'Price the payment before you commit',
        p: [
          'The mortgage payment calculator takes the loan amount, rate and term and adds annual tax and insurance, returning the total with each part broken out. Put in the tax figure from the listing and the insurance quote you were given, not national averages.',
          'If you are weighing a shorter term, run both and compare the interest line. The early payoff calculator answers the neighbouring question: what happens to the schedule if you add a fixed amount to the payment every month.',
        ],
      },
    ],
    calculators: ['mortgage-payment', 'loan-payment', 'early-loan-payoff'],
    related: ['fixed-and-variable-rates', 'how-loan-amortization-works'],
  },

  {
    slug: 'pay-off-debt-or-save-first',
    title: 'Pay Off Debt or Save First? A Rate Comparison',
    description:
      'Prepaying a loan earns a guaranteed return equal to its interest rate. Here is when that beats saving, and the cases where saving comes first.',
    h1: 'Pay off debt or save first? A rate comparison',
    standfirst:
      'Extra money can go to a loan or to a savings account. The comparison is arithmetic, not temperament, and the answer changes with the rate on the debt.',
    date: '2026-12-10',
    sections: [
      {
        h: 'Prepaying is an investment with a fixed return',
        p: [
          'Every dollar you put against a loan balance stops accruing interest at the loan rate for the rest of the term. That is a guaranteed, tax-free return equal to the rate, with no market risk. On a 6.5% loan, prepaying earns 6.5% for certain.',
          'A savings account paying 4% earns less than that, before tax. A diversified investment might beat 6.5% over twenty years, and might not, and will certainly not do it in a straight line. Comparing a certain 6.5% with an uncertain 7% is not a comparison of equals.',
        ],
      },
      {
        h: 'The numbers on a real loan',
        p: [
          'A $20,000 loan at 6.5% over five years costs $391.32 a month and $3,479.38 of interest. Adding $100 a month clears it in 47 months and saves $823.87. Adding $50 saves $468.43 and seven months.',
          'The saving is not linear in the extra amount, because each prepayment also removes the payments that would have come later. Early prepayments are worth more than late ones: the same $100 in month three avoids interest for almost five years, while in month fifty it avoids almost none.',
        ],
      },
      {
        h: 'When saving comes first anyway',
        p: [
          'An emergency fund comes before both. If a car repair or a lost job goes on a credit card at 22.9%, the debt you were avoiding costs more than the loan interest you were saving. Three to six months of essential expenses in an accessible account is the usual target, and it is not an investment.',
          'An employer pension match also comes first, because it is an immediate return that no loan prepayment can match. If your employer adds 50% of what you contribute, a 50% return in year one beats 6.5% every year until the loan is gone.',
        ],
      },
      {
        h: 'Where the crossover sits, in numbers',
        p: [
          `Take $5,000 and one year. Left on a card at 22.9% it costs ${fmtMoney(CARD_YEAR)} in interest. In a savings account at 4% it earns ${fmtMoney(SAVINGS_GROSS)}, and ${fmtMoney(SAVINGS_NET)} after 20% tax on the interest. The gap is ${fmtMoney(CARD_YEAR - SAVINGS_NET)} in the card's favour, which is why high-rate debt is paid before anything is saved beyond a buffer.`,
          'The crossover is the debt rate at which the two sides meet. Savings interest is usually taxed as it is earned, so a 4% account at a 20% tax rate is worth 3.2% in the comparison. A 3% mortgage is therefore cheaper than the after-tax savings rate, and prepaying it loses by a small margin; a 6.5% loan beats it comfortably, and a 22.9% card beats it by a distance.',
        ],
      },
      {
        h: 'The ordering that usually works',
        p: [
          'First, enough cash to cover a month of expenses. Second, any employer match. Third, high-interest debt, which in practice means credit cards and overdrafts. Fourth, a full emergency fund. Fifth, the choice between long-term investing and prepaying medium-rate loans such as mortgages.',
          'The order is a default, not a law. Someone with a stable income, a full emergency fund and a 3% mortgage may reasonably invest instead of prepaying. Someone with a variable-rate loan, an unstable income and no savings should not.',
        ],
      },
      {
        h: 'The liquidity cost nobody prices',
        p: [
          'Money paid into a loan is gone. You cannot spend it in an emergency without borrowing again, often at a worse rate. Money in a savings account earns less but remains available. The difference between the two returns is partly a fee for keeping the option to act.',
          'That is why the usual advice is to prepay with money you would not need, after the emergency fund exists, and not to drain savings to clear a loan that is already affordable.',
          "There is a second-order effect that favours the fund as well. A loan payment is fixed, so prepaying reduces the term rather than the monthly obligation. The cash flow only improves when the loan ends. A savings balance improves the cash flow the moment it exists, which is why it is the better hedge against uncertainty even when the rate on the debt is higher.",
        ],
      },
      {
        h: "Both paths on the same $10,000",
        p: [
          "Take $10,000 that is genuinely spare, a loan at 6.5% with five years left, and a savings account paying 4%. Put the money against the loan and you avoid 6.5% compounding on that amount. Leave it in savings and it earns 4% compounding. Over five years, $10,000 at 6.5% becomes $13,700; at 4% it becomes $12,166.53. The gap is $1,533.47 in favour of the loan.",
          "The comparison is not quite complete, because the loan payment stays the same when you prepay, so the term shortens and the freed-up payments arrive earlier than five years. That makes prepayment slightly better than the simple comparison suggests, not worse.",
          "Now change one number. If the loan is a fixed mortgage at 3% and the savings account pays 4%, the arithmetic reverses and the savings account wins. If the debt is a card at 22.9%, nothing in a savings account competes. The decision is not about discipline or temperament. It is about which rate is higher, adjusted for the value of keeping the money accessible.",
        ],
      },
      {
        h: 'Work out both sides',
        p: [
          'The early payoff calculator shows the months and interest saved by adding a fixed amount to a loan payment, which is the return on the prepayment side.',
          'The savings goal calculator shows how long a target takes at a given monthly amount and rate, which is the other side of the same decision. The credit card payoff calculator is the third: if the debt is on a card, its rate usually settles the argument on its own.',
        ],
      },
    ],
    calculators: ['early-loan-payoff', 'savings-goal', 'credit-card-payoff'],
    related: ['why-minimum-payments-keep-you-in-debt', 'simple-vs-compound-interest'],
  },

  {
    slug: 'why-minimum-payments-keep-you-in-debt',
    title: 'Why Minimum Credit Card Payments Keep You in Debt',
    description:
      'How card minimum payments are calculated, why a $5,000 balance can take 164 months to clear, and the payment change that fixes it.',
    h1: 'Why minimum credit card payments keep you in debt',
    standfirst:
      'A minimum payment is designed to keep the account current, not to clear the balance. On a $5,000 balance at 22.9%, paying it takes nearly fourteen years.',
    date: '2026-12-10',
    sections: [
      {
        h: 'How the minimum is calculated',
        p: [
          'Most cards set the minimum at a small percentage of the balance, often 1% to 3%, plus that month\u2019s interest and any fees, subject to a floor such as $25. As the balance falls, the minimum falls with it, which means the payment shrinks exactly as the debt becomes easier to clear.',
          'That is the structural problem. A fixed payment retires a debt on a schedule. A percentage payment retires it asymptotically, always taking a smaller bite as the balance shrinks.',
        ],
      },
      {
        h: 'A $5,000 balance in three scenarios',
        p: [
          'At 22.9% APR, interest alone on $5,000 is about $95 a month. Pay $100 and almost the entire payment goes to interest, which is roughly what a 2% minimum would ask for.',
          'Paying $100 a month clears the balance in 164 months and costs $11,307.83 in interest, more than twice the original spending. Paying $150 clears it in 54 months with $3,021.92 of interest. Paying $300 clears it in 21 months with $1,075.70.',
          'Tripling the payment cuts the interest by 90% and the time by 87%. The payment is the lever, not the rate, once the rate is fixed.',
        ],
      },
      {
        h: 'Why the balance does not move',
        p: [
          'Interest is charged before the payment is applied, so the payment has to exceed the monthly interest before anything at all reduces the balance. At 22.9%, that threshold is 1.91% of the balance every month. Below it, the balance grows even though you are paying.',
          'This is why a payment that feels substantial can leave the balance unchanged. It is also why the first months of any serious payoff plan feel unrewarding: the interest is charged first, and the visible progress comes later.',
        ],
      },
      {
        h: 'The other trap: new spending',
        p: [
          'Every payoff projection assumes no new purchases. A card that is still being used will outrun any payment plan, because the new spending is added to the balance before the payment reduces it, and new spending often carries the same rate.',
          'If the card is needed for daily spending, the workable arrangement is to stop carrying a balance: pay the statement in full each month, and keep the payoff of the old balance in a separate plan, or on a different card, until it is gone.',
          "The arithmetic of that arrangement is worth seeing. If you spend $800 a month on the card and pay it in full, no interest accrues on the new spending at all, and the old balance is the only thing generating interest. That separates the payoff plan from the spending, which is the only way a projection survives contact with a real month.",
        ],
      },
      {
        h: 'What actually works',
        p: [
          'Set a fixed payment rather than paying the minimum, and keep it fixed as the balance falls. The calculator on this site asks for a fixed monthly amount for exactly that reason: the minimum is a moving target, and a fixed number produces a date.',
          'If several cards are involved, pay the highest rate first while keeping the others current. That minimises total interest. Paying the smallest balance first costs more but clears accounts faster, which some people sustain when the highest-rate-first plan runs out of momentum.',
          'A balance transfer to a 0% card can help if the fee is low and the balance clears before the promotional rate ends. A typical 3% fee on $5,000 is $150, less than two months of interest at 22.9%. The risk is the balance still being there when the rate returns.',
        ],
      },
      {
        h: "Building a payment you can actually sustain",
        p: [
          "A payoff plan fails for one of two reasons: the payment is too small to make visible progress, or it is too large to survive an ordinary month. Both are fixable before you start.",
          "Start from a fixed amount you can pay in a bad month, not a good one. On a $5,000 balance, $150 is a payment that clears the debt in 54 months and still leaves room for a surprise. If $150 is impossible in a bad month, $100 is the honest starting point, and the plan is 164 months, which is a fact worth knowing rather than avoiding.",
          "Then automate it on payday, before the money is available to spend. Raise it by a fixed amount every six months rather than promising to raise it whenever things improve. A payment that grows by $25 twice a year cuts years off the schedule without ever feeling like a sacrifice, and it beats a plan that depends on remembering.",
        ],
      },
      {
        h: 'See your own date',
        p: [
          'The credit card payoff calculator takes a balance, an APR and a fixed payment and returns the months to clear, the total interest and the payoff month. It also compares a higher payment, so the saving is visible rather than theoretical.',
          'If the debt is spread across a loan as well as cards, the early payoff calculator shows what an extra amount does to a fixed-rate loan, and the loan payment calculator shows the schedule behind it.',
        ],
      },
    ],
    calculators: ['credit-card-payoff', 'early-loan-payoff', 'loan-payment'],
    related: ['simple-vs-compound-interest', 'apr-versus-interest-rate'],
  },

  {
    slug: 'apr-versus-interest-rate',
    title: 'APR vs Interest Rate: The Difference That Costs Money',
    description:
      'The interest rate prices the balance. The APR folds in fees. Knowing which one to use, and when, decides whether two offers compare fairly.',
    h1: 'APR and interest rate: the difference that costs money',
    standfirst:
      'Two numbers describe the same loan and they are not interchangeable. One prices the money, the other prices the deal.',
    date: '2026-12-10',
    sections: [
      {
        h: 'Two different questions',
        p: [
          'The interest rate is the price of borrowing the balance. It is what the monthly payment is calculated from, and it is the number you need if you want to know what you will pay each month.',
          'The APR is the interest rate plus the fees, expressed as a yearly rate over the term. It answers a different question: what does this deal cost in total, per year, including the cost of arranging it. Regulators require lenders to publish it because the interest rate alone hides fees.',
        ],
      },
      {
        h: 'Where the gap comes from',
        p: [
          'A $25,000 loan over five years at 7.5% with no fee has a payment of $500.95 and total interest of $5,056.92. The same amount at 6.9% with a $500 arrangement fee has a payment of $493.85 and total interest of $4,631.08.',
          'The lower rate saves $425.84 of interest and costs $500 in fees, so the cheaper-looking loan is $74.16 more expensive overall. The APR would show this, because the fee is folded into it. The interest rate cannot, because it never sees the fee.',
        ],
      },
      {
        h: 'Which one to use when',
        p: [
          'Use the interest rate to compute and compare monthly payments, and to work out what a loan costs if you hold it for its full term with no fees.',
          'Use the APR to compare offers from different lenders when fees differ, and use total cost, payments plus fees, when you want one number that cannot hide anything. The loan comparison calculator does the third, which is the least ambiguous of the three.',
        ],
      },
      {
        h: 'Where APR gets complicated',
        p: [
          'APR assumes you keep the loan for the whole term. If you repay early, the fees were spread over a period you did not use, so the real cost is higher than the APR suggests. For a loan you expect to exit early, compare the fees directly.',
          'APR also assumes the rate does not change. On a variable loan the APR is calculated at the starting rate and becomes stale the first time the rate resets. For a variable mortgage, the APR describes the first period only.',
          "The direction of the error is predictable: the APR understates the cost when you exit early, because the fees were spread over years you did not use. For a two-year hold on a five-year loan, the effective annual cost of the fees is roughly two and a half times what the APR implies.",
          'On credit cards, the APR is usually applied monthly as one twelfth of the annual figure, so the effective annual cost is slightly higher than the quoted APR. A card at 22.9% charged monthly costs 25.4% a year in compounding terms, which is worth knowing when you compare it with a loan quoted on a different basis.',
        ],
      },
      {
        h: 'The practical rule',
        p: [
          'If two offers have the same fees, compare the interest rate. If the fees differ, compare total cost, or the APR if total cost is hard to compute. If you plan to repay early, compare the fees separately and ignore the APR.',
          'Never compare a rate from one product with an APR from another. That is the most common way a comparison goes wrong, and it always goes wrong in the same direction: the product with the higher hidden cost looks cheaper.',
        ],
      },
      {
        h: "Why a card APR and a mortgage APR are not comparable",
        p: [
          "A mortgage APR folds arrangement fees, valuation fees and sometimes insurance into one rate over a term measured in decades. A credit card APR is the rate on the balance, with no fees included, applied monthly to whatever you owe. They are the same three letters describing different calculations.",
          "The result is that a card at 22.9% APR and a mortgage at 6.5% APR differ by more than the sixteen points between them, because the card compounds monthly on a balance that is never repaid and the mortgage amortises on a schedule that ends. Comparing the two APRs tells you the card is more expensive, which is true, but not how much more expensive it is to carry a balance for a year.",
          "For that comparison, use months and total interest: the credit card payoff calculator will show what a balance costs at a given payment, and the loan payment calculator will show the same for an amortising loan. The APR is a shopping aid for products of the same kind, not a universal exchange rate.",
        ],
      },
      {
        h: 'Put the numbers side by side',
        p: [
          'The loan comparison calculator takes two offers with their rates, terms and fees and returns total cost for each plus the difference, which is the comparison the APR is trying to make.',
          'The credit card payoff calculator shows what an APR costs in months and interest on a real balance, and the loan payment calculator gives the payment and schedule for any rate and term.',
        ],
      },
    ],
    calculators: ['loan-comparison', 'credit-card-payoff', 'loan-payment'],
    related: ['how-to-compare-two-loan-offers', 'why-minimum-payments-keep-you-in-debt'],
  },
];
