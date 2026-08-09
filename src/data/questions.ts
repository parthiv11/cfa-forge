import type { Question, SubjectId } from '../types';
import { getCachedCustomQuestions } from '../lib/customBank';
import { EXTRA_QUESTIONS } from './questionsExtra';

const BASE_QUESTIONS: Question[] = [
  {
    "id": "q-001",
    "subjectId": "ethics",
    "chapterId": "ethics-1",
    "text": "Which Standard most directly addresses trading on material nonpublic information?",
    "options": [
      "Standard I(A) Knowledge of the Law",
      "Standard II(A) Material Nonpublic Information",
      "Standard III(A) Loyalty, Prudence, and Care",
      "Standard IV(A) Loyalty"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Standard II(A) prohibits acting on material nonpublic information.",
    "topic": "Fiduciary duty"
  },
  {
    "id": "q-002",
    "subjectId": "ethics",
    "chapterId": "ethics-2",
    "text": "A CFA candidate learns a tip that a client will announce a merger tomorrow. The most appropriate action is to:",
    "options": [
      "Trade for personal account only",
      "Recommend the stock to all clients",
      "Not trade or tip others until public",
      "Tell only family members"
    ],
    "correct": 2 as const,
    "difficulty": 3 as const,
    "explanation": "Acting on or tipping material nonpublic information violates Standard II(A).",
    "topic": "Material nonpublic info"
  },
  {
    "id": "q-003",
    "subjectId": "ethics",
    "chapterId": "ethics-3",
    "text": "GIPS primarily aims to:",
    "options": [
      "Guarantee investment performance",
      "Ensure fair representation and full disclosure of performance",
      "Replace local securities regulation",
      "Set portfolio risk limits"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "GIPS promotes fair representation and full disclosure of investment performance.",
    "topic": "Misrepresentation"
  },
  {
    "id": "q-004",
    "subjectId": "ethics",
    "chapterId": "ethics-4",
    "text": "Misrepresentation under the Standards includes:",
    "options": [
      "Guaranteeing a specific return without basis",
      "Disclosing conflicts of interest",
      "Reporting performance accurately",
      "Keeping client information confidential"
    ],
    "correct": 0 as const,
    "difficulty": 1 as const,
    "explanation": "Guaranteeing returns without a reasonable basis is misrepresentation.",
    "topic": "GIPS compliance"
  },
  {
    "id": "q-005",
    "subjectId": "ethics",
    "chapterId": "ethics-1",
    "text": "Loyalty to employers requires members to:",
    "options": [
      "Ignore client interests",
      "Act for the employer’s benefit and not cause harm",
      "Disclose all personal trades publicly",
      "Refuse all outside compensation"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Standard IV(A) requires loyalty to the employer while balancing client duties.",
    "topic": "Independence"
  },
  {
    "id": "q-006",
    "subjectId": "ethics",
    "chapterId": "ethics-2",
    "text": "Independence and objectivity is most threatened when an analyst:",
    "options": [
      "Uses third-party research with attribution",
      "Accepts expensive gifts from a corporate issuer before a report",
      "Attends an industry conference",
      "Updates a model with new data"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Gifts that could impair objectivity threaten Standard I(B).",
    "topic": "Loyalty"
  },
  {
    "id": "q-007",
    "subjectId": "ethics",
    "chapterId": "ethics-3",
    "text": "“Firewalls” in firms are primarily designed to:",
    "options": [
      "Increase trading commissions",
      "Restrict flow of material nonpublic information",
      "Eliminate all personal trading",
      "Replace compliance officers"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Information barriers help prevent misuse of MNPI.",
    "topic": "Fiduciary duty"
  },
  {
    "id": "q-008",
    "subjectId": "ethics",
    "chapterId": "ethics-4",
    "text": "When laws and the Code conflict, members should:",
    "options": [
      "Follow the less strict rule",
      "Follow whichever is more strict",
      "Ignore the Code",
      "Ask the issuer for guidance"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Members must follow the stricter of applicable law or the Code and Standards.",
    "topic": "Material nonpublic info"
  },
  {
    "id": "q-009",
    "subjectId": "ethics",
    "chapterId": "ethics-1",
    "text": "Soft dollar practices are acceptable when soft dollars:",
    "options": [
      "Benefit the firm’s marketing only",
      "Benefit clients and are disclosed appropriately",
      "Pay for office renovations",
      "Compensate portfolio managers personally"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Soft dollars must benefit clients and be properly disclosed.",
    "topic": "Misrepresentation"
  },
  {
    "id": "q-010",
    "subjectId": "ethics",
    "chapterId": "ethics-2",
    "text": "Priority of transactions generally requires that:",
    "options": [
      "Employee trades precede client trades",
      "Client and employer transactions take priority over personal trades",
      "Personal trades always come first",
      "All trades occur simultaneously"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Standard VI(B) prioritizes clients and employers over personal trades.",
    "topic": "GIPS compliance"
  },
  {
    "id": "q-011",
    "subjectId": "ethics",
    "chapterId": "ethics-3",
    "text": "A reasonable basis for a recommendation requires:",
    "options": [
      "A single rumor",
      "Appropriate research and investigation",
      "Matching a competitor’s rating",
      "Client preference alone"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Standard V(A) requires diligence and a reasonable basis.",
    "topic": "Independence"
  },
  {
    "id": "q-012",
    "subjectId": "ethics",
    "chapterId": "ethics-4",
    "text": "Preservation of confidentiality does NOT apply when:",
    "options": [
      "A client requests secrecy",
      "Disclosure is required by law",
      "The information is embarrassing",
      "A colleague is curious"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Legal requirements can override confidentiality duties.",
    "topic": "Loyalty"
  },
  {
    "id": "q-013",
    "subjectId": "quant",
    "chapterId": "quant-1",
    "text": "If the stated annual rate is 12% compounded monthly, EAR is closest to:",
    "options": [
      "12.00%",
      "12.36%",
      "12.68%",
      "12.55%"
    ],
    "correct": 2 as const,
    "difficulty": 3 as const,
    "explanation": "EAR = (1 + 0.12/12)^12 − 1 ≈ 12.68%.",
    "topic": "EAR"
  },
  {
    "id": "q-014",
    "subjectId": "quant",
    "chapterId": "quant-2",
    "text": "Which compounding frequency yields the highest EAR for a given stated rate?",
    "options": [
      "Annual",
      "Semi-annual",
      "Quarterly",
      "Continuous"
    ],
    "correct": 3 as const,
    "difficulty": 1 as const,
    "explanation": "Continuous compounding maximizes EAR for a given nominal rate.",
    "topic": "Annuity PV"
  },
  {
    "id": "q-015",
    "subjectId": "quant",
    "chapterId": "quant-3",
    "text": "An ordinary annuity of $500 per year for 5 years at 6% has PV closest to:",
    "options": [
      "$2,106",
      "$2,500",
      "$2,374",
      "$1,886"
    ],
    "correct": 0 as const,
    "difficulty": 1 as const,
    "explanation": "PV = 500 × (1 − 1.06^−5)/0.06 ≈ $2,106.",
    "topic": "Bayes"
  },
  {
    "id": "q-016",
    "subjectId": "quant",
    "chapterId": "quant-4",
    "text": "The geometric mean return is most useful for measuring:",
    "options": [
      "Average single-period return",
      "Compound growth over multiple periods",
      "Return variability",
      "Expected future return only"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Geometric mean captures compound growth across periods.",
    "topic": "Normal distribution"
  },
  {
    "id": "q-017",
    "subjectId": "quant",
    "chapterId": "quant-5",
    "text": "Bayes’ theorem updates:",
    "options": [
      "Prior probabilities using new information",
      "Sample means only",
      "Population parameters without data",
      "Correlation coefficients"
    ],
    "correct": 0 as const,
    "difficulty": 1 as const,
    "explanation": "Bayes updates priors with likelihood of new evidence.",
    "topic": "Sampling"
  },
  {
    "id": "q-018",
    "subjectId": "quant",
    "chapterId": "quant-6",
    "text": "For a normal distribution, approximately what % of observations lie within ±1 standard deviation?",
    "options": [
      "50%",
      "68%",
      "95%",
      "99%"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "About 68% of normal observations fall within one SD of the mean.",
    "topic": "Hypothesis testing"
  },
  {
    "id": "q-019",
    "subjectId": "quant",
    "chapterId": "quant-1",
    "text": "A Type I error occurs when the analyst:",
    "options": [
      "Fails to reject a false null",
      "Rejects a true null",
      "Accepts the alternative correctly",
      "Uses a larger sample"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Type I error is rejecting a true null hypothesis.",
    "topic": "EAR"
  },
  {
    "id": "q-020",
    "subjectId": "quant",
    "chapterId": "quant-2",
    "text": "Standard error of the sample mean decreases when:",
    "options": [
      "Sample size increases",
      "Population variance rises",
      "Confidence level falls",
      "Skewness increases"
    ],
    "correct": 0 as const,
    "difficulty": 1 as const,
    "explanation": "SE = σ/√n decreases as n increases.",
    "topic": "Annuity PV"
  },
  {
    "id": "q-021",
    "subjectId": "quant",
    "chapterId": "quant-3",
    "text": "Continuous compounding at 8% for 3 years grows $1 to closest to:",
    "options": [
      "$1.24",
      "$1.27",
      "$1.30",
      "$1.22"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "e^(0.08×3) ≈ 1.271.",
    "topic": "Bayes"
  },
  {
    "id": "q-022",
    "subjectId": "quant",
    "chapterId": "quant-4",
    "text": "The NPV of a project is positive when IRR is:",
    "options": [
      "Less than the required return",
      "Equal to zero",
      "Greater than the required return",
      "Undefined"
    ],
    "correct": 2 as const,
    "difficulty": 3 as const,
    "explanation": "Positive NPV implies IRR exceeds the discount rate (required return).",
    "topic": "Normal distribution"
  },
  {
    "id": "q-023",
    "subjectId": "quant",
    "chapterId": "quant-5",
    "text": "Variance of a random variable measures:",
    "options": [
      "Central tendency",
      "Dispersion around the mean",
      "Skewness only",
      "Sample size"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Variance is the expected squared deviation from the mean.",
    "topic": "Sampling"
  },
  {
    "id": "q-024",
    "subjectId": "quant",
    "chapterId": "quant-6",
    "text": "A 95% confidence interval is wider than a 90% interval because:",
    "options": [
      "It uses a smaller critical value",
      "It requires more confidence, hence a larger critical value",
      "Sample size is smaller by definition",
      "Variance is ignored"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Higher confidence needs a larger z/t critical value, widening the interval.",
    "topic": "Hypothesis testing"
  },
  {
    "id": "q-025",
    "subjectId": "quant",
    "chapterId": "quant-1",
    "text": "The harmonic mean is most appropriate for averaging:",
    "options": [
      "Growth rates over time",
      "Price multiples like P/E across observations",
      "Nominal interest rates",
      "Probabilities"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Harmonic mean is often used for averaging ratios such as P/E.",
    "topic": "EAR"
  },
  {
    "id": "q-026",
    "subjectId": "economics",
    "chapterId": "econ-1",
    "text": "Price elasticity of demand is unit elastic when absolute elasticity equals:",
    "options": [
      "0",
      "1",
      "Infinity",
      "0.5"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Unit elastic demand has |Ed| = 1.",
    "topic": "Elasticity"
  },
  {
    "id": "q-027",
    "subjectId": "economics",
    "chapterId": "econ-2",
    "text": "In perfect competition, long-run economic profit tends toward:",
    "options": [
      "Positive monopoly rents",
      "Zero",
      "Infinity",
      "Negative only"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Free entry drives long-run economic profit to zero.",
    "topic": "Perfect competition"
  },
  {
    "id": "q-028",
    "subjectId": "economics",
    "chapterId": "econ-3",
    "text": "Real GDP differs from nominal GDP by:",
    "options": [
      "Excluding government spending",
      "Adjusting for price changes",
      "Including intermediate goods only",
      "Ignoring exports"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Real GDP uses constant prices to remove inflation effects.",
    "topic": "GDP"
  },
  {
    "id": "q-029",
    "subjectId": "economics",
    "chapterId": "econ-4",
    "text": "A leading indicator of the business cycle is typically:",
    "options": [
      "Unemployment rate",
      "Building permits",
      "Corporate profits after trough",
      "CPI lagging component"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Building permits are a classic leading indicator.",
    "topic": "Business cycles"
  },
  {
    "id": "q-030",
    "subjectId": "economics",
    "chapterId": "econ-5",
    "text": "Expansionary monetary policy most directly aims to:",
    "options": [
      "Raise reserve requirements",
      "Increase money supply / lower policy rates",
      "Increase taxes",
      "Reduce government spending"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Central banks ease by expanding money or cutting policy rates.",
    "topic": "Monetary policy"
  },
  {
    "id": "q-031",
    "subjectId": "economics",
    "chapterId": "econ-6",
    "text": "A country has comparative advantage when it has:",
    "options": [
      "Absolute lower costs in all goods",
      "Lower opportunity cost in producing a good",
      "Higher tariffs",
      "Larger labor force only"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Comparative advantage is based on lower opportunity cost.",
    "topic": "Trade"
  },
  {
    "id": "q-032",
    "subjectId": "economics",
    "chapterId": "econ-1",
    "text": "Stagflation refers to:",
    "options": [
      "High growth and low inflation",
      "Stagnant growth with high inflation",
      "Deflation only",
      "Budget surplus"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Stagflation combines weak growth and high inflation.",
    "topic": "Elasticity"
  },
  {
    "id": "q-033",
    "subjectId": "economics",
    "chapterId": "econ-2",
    "text": "The IS curve represents equilibrium in the:",
    "options": [
      "Money market",
      "Goods market",
      "Labor market only",
      "Foreign exchange only"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "IS traces goods-market equilibrium across interest rates and output.",
    "topic": "Perfect competition"
  },
  {
    "id": "q-034",
    "subjectId": "economics",
    "chapterId": "econ-3",
    "text": "Crowding out occurs when government borrowing:",
    "options": [
      "Lowers interest rates",
      "Raises interest rates and reduces private investment",
      "Increases exports only",
      "Has no market effect"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Higher rates from public borrowing can crowd out private investment.",
    "topic": "GDP"
  },
  {
    "id": "q-035",
    "subjectId": "economics",
    "chapterId": "econ-4",
    "text": "Purchasing power parity relates exchange rates to:",
    "options": [
      "Interest differentials only",
      "Relative price levels",
      "Trade balances exclusively",
      "Gold reserves"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "PPP links currency values to relative purchasing power/price levels.",
    "topic": "Business cycles"
  },
  {
    "id": "q-036",
    "subjectId": "economics",
    "chapterId": "econ-5",
    "text": "Oligopoly markets are characterized by:",
    "options": [
      "Many price takers",
      "Few interdependent firms",
      "Zero barriers to entry",
      "Homogeneous perfect information always"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Oligopolies have few firms whose decisions are interdependent.",
    "topic": "Monetary policy"
  },
  {
    "id": "q-037",
    "subjectId": "economics",
    "chapterId": "econ-6",
    "text": "Automatic fiscal stabilizers include:",
    "options": [
      "Discretionary stimulus packages",
      "Unemployment insurance benefits",
      "One-time infrastructure bills",
      "Central bank QE"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Unemployment benefits rise automatically in downturns.",
    "topic": "Trade"
  },
  {
    "id": "q-038",
    "subjectId": "fsa",
    "chapterId": "fsa-1",
    "text": "Under the indirect method, depreciation is:",
    "options": [
      "Subtracted from net income",
      "Added back to net income in operating cash flow",
      "Ignored entirely",
      "Classified as financing"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Depreciation is a non-cash expense added back in operating CFO.",
    "topic": "Income statement"
  },
  {
    "id": "q-039",
    "subjectId": "fsa",
    "chapterId": "fsa-2",
    "text": "FIFO in a rising price environment typically reports:",
    "options": [
      "Lower COGS and higher inventory",
      "Higher COGS and lower inventory",
      "Identical results to LIFO",
      "No tax effects"
    ],
    "correct": 0 as const,
    "difficulty": 1 as const,
    "explanation": "FIFO leaves higher-cost recent purchases in inventory; COGS uses older cheaper units.",
    "topic": "Balance sheet"
  },
  {
    "id": "q-040",
    "subjectId": "fsa",
    "chapterId": "fsa-3",
    "text": "A company’s current ratio equals:",
    "options": [
      "Current assets / current liabilities",
      "Total assets / total equity",
      "EBIT / interest",
      "CFO / net income"
    ],
    "correct": 0 as const,
    "difficulty": 1 as const,
    "explanation": "Current ratio = CA / CL.",
    "topic": "Cash flow"
  },
  {
    "id": "q-041",
    "subjectId": "fsa",
    "chapterId": "fsa-4",
    "text": "Unearned revenue is best classified as:",
    "options": [
      "An asset",
      "A liability",
      "Equity",
      "Contra-equity"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Cash received before earning revenue creates a liability.",
    "topic": "Ratios"
  },
  {
    "id": "q-042",
    "subjectId": "fsa",
    "chapterId": "fsa-5",
    "text": "Capitalizing an expenditure rather than expensing it will initially:",
    "options": [
      "Decrease assets",
      "Increase assets and increase current-period expense",
      "Increase assets and decrease current-period expense",
      "Have no balance sheet effect"
    ],
    "correct": 2 as const,
    "difficulty": 3 as const,
    "explanation": "Capitalization creates an asset and defers expense via depreciation.",
    "topic": "Inventory"
  },
  {
    "id": "q-043",
    "subjectId": "fsa",
    "chapterId": "fsa-6",
    "text": "Free cash flow to the firm (FCFF) starts from:",
    "options": [
      "Dividends paid",
      "CFO adjusted for capex (and other items depending on definition)",
      "Interest expense only",
      "Treasury stock purchases"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "FCFF reflects cash available to all capital providers after operations and reinvestment.",
    "topic": "Depreciation"
  },
  {
    "id": "q-044",
    "subjectId": "fsa",
    "chapterId": "fsa-7",
    "text": "Goodwill arises primarily from:",
    "options": [
      "Internally generated brands",
      "Business combinations when purchase price exceeds fair value of net assets",
      "R&D expense",
      "Treasury stock"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Accounting goodwill is recognized in acquisitions.",
    "topic": "Income statement"
  },
  {
    "id": "q-045",
    "subjectId": "fsa",
    "chapterId": "fsa-8",
    "text": "Operating leverage is higher when:",
    "options": [
      "Fixed costs are a larger share of total costs",
      "Variable costs dominate",
      "Debt is zero",
      "Inventory turns faster"
    ],
    "correct": 0 as const,
    "difficulty": 1 as const,
    "explanation": "High fixed costs amplify EBIT sensitivity to sales — operating leverage.",
    "topic": "Balance sheet"
  },
  {
    "id": "q-046",
    "subjectId": "fsa",
    "chapterId": "fsa-1",
    "text": "Deferred tax liabilities typically arise when:",
    "options": [
      "Taxable income exceeds pretax accounting income temporarily",
      "Accounting income exceeds taxable income temporarily",
      "Cash taxes equal book tax expense always",
      "NOLs expire"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "If book income > taxable income now, future taxes create DTLs.",
    "topic": "Cash flow"
  },
  {
    "id": "q-047",
    "subjectId": "fsa",
    "chapterId": "fsa-2",
    "text": "The quick ratio excludes:",
    "options": [
      "Cash",
      "Inventory",
      "Receivables",
      "Marketable securities"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Quick ratio removes less liquid inventory from current assets.",
    "topic": "Ratios"
  },
  {
    "id": "q-048",
    "subjectId": "fsa",
    "chapterId": "fsa-3",
    "text": "Impairment of a long-lived asset under IFRS is tested when:",
    "options": [
      "Only every five years",
      "Indicators of impairment exist",
      "The asset is fully depreciated",
      "Dividends are paid"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Impairment testing is triggered by impairment indicators.",
    "topic": "Inventory"
  },
  {
    "id": "q-049",
    "subjectId": "fsa",
    "chapterId": "fsa-4",
    "text": "Revenue recognition under IFRS 15 focuses on:",
    "options": [
      "Cash collection only",
      "Transfer of control of goods/services to customers",
      "Matching principle exclusively",
      "Tax authority rules"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "IFRS 15 uses a control-based five-step model.",
    "topic": "Depreciation"
  },
  {
    "id": "q-050",
    "subjectId": "corporate",
    "chapterId": "corp-1",
    "text": "NPV is preferred over IRR when projects are:",
    "options": [
      "Independent and conventional only",
      "Mutually exclusive with different sizes/timing",
      "Never comparable",
      "Always identical"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "NPV better handles scale and timing conflicts between mutually exclusive projects.",
    "topic": "NPV"
  },
  {
    "id": "q-051",
    "subjectId": "corporate",
    "chapterId": "corp-2",
    "text": "WACC represents:",
    "options": [
      "Cost of equity only",
      "After-tax weighted average cost of capital",
      "Pretax cost of debt alone",
      "Dividend yield"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "WACC blends after-tax costs of capital sources by weight.",
    "topic": "WACC"
  },
  {
    "id": "q-052",
    "subjectId": "corporate",
    "chapterId": "corp-3",
    "text": "Increasing financial leverage typically:",
    "options": [
      "Reduces ROE volatility",
      "Increases ROE volatility and default risk",
      "Eliminates business risk",
      "Lowers interest coverage automatically"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Debt amplifies ROE swings and raises financial risk.",
    "topic": "Working capital"
  },
  {
    "id": "q-053",
    "subjectId": "corporate",
    "chapterId": "corp-4",
    "text": "Net working capital is:",
    "options": [
      "Current assets minus current liabilities",
      "Total assets minus total liabilities",
      "Cash only",
      "Long-term debt minus equity"
    ],
    "correct": 0 as const,
    "difficulty": 1 as const,
    "explanation": "NWC = CA − CL.",
    "topic": "Leverage"
  },
  {
    "id": "q-054",
    "subjectId": "corporate",
    "chapterId": "corp-5",
    "text": "A firm should accept a project if:",
    "options": [
      "IRR is below WACC",
      "NPV is positive",
      "Payback is maximized",
      "Accounting rate of return is minimized"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Positive NPV projects add value.",
    "topic": "Capital structure"
  },
  {
    "id": "q-055",
    "subjectId": "corporate",
    "chapterId": "corp-1",
    "text": "Pecking order theory suggests firms prefer:",
    "options": [
      "Equity first, then debt, then internal funds",
      "Internal funds, then debt, then equity",
      "Only external equity",
      "Random financing"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Pecking order: internal → debt → equity due to asymmetric information.",
    "topic": "NPV"
  },
  {
    "id": "q-056",
    "subjectId": "corporate",
    "chapterId": "corp-2",
    "text": "Degree of total leverage combines:",
    "options": [
      "Operating and financial leverage",
      "Only tax shields",
      "Working capital ratios",
      "Dividend payout only"
    ],
    "correct": 0 as const,
    "difficulty": 1 as const,
    "explanation": "DTL = DOL × DFL.",
    "topic": "WACC"
  },
  {
    "id": "q-057",
    "subjectId": "corporate",
    "chapterId": "corp-3",
    "text": "Flotation costs in project evaluation are best treated by:",
    "options": [
      "Ignoring them",
      "Adjusting initial outlay or cash flows rather than inflating WACC permanently",
      "Doubling WACC",
      "Expensing them in year 5"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Prefer adjusting project cash flows for flotation costs.",
    "topic": "Working capital"
  },
  {
    "id": "q-058",
    "subjectId": "corporate",
    "chapterId": "corp-4",
    "text": "Agency conflicts between managers and shareholders can be reduced by:",
    "options": [
      "Eliminating all debt",
      "Performance-based compensation and monitoring",
      "Banning dividends",
      "Maximizing perquisites"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Incentives and oversight align manager–shareholder interests.",
    "topic": "Leverage"
  },
  {
    "id": "q-059",
    "subjectId": "corporate",
    "chapterId": "corp-5",
    "text": "Liquidity ratios assess:",
    "options": [
      "Long-term solvency only",
      "Ability to meet short-term obligations",
      "Market share",
      "Tax efficiency"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Liquidity focuses on short-term claim coverage.",
    "topic": "Capital structure"
  },
  {
    "id": "q-060",
    "subjectId": "corporate",
    "chapterId": "corp-1",
    "text": "MM Proposition I (no taxes) implies firm value is:",
    "options": [
      "Maximized at 100% debt",
      "Independent of capital structure",
      "Minimized with any debt",
      "Equal to equity book value"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Without taxes/frictions, capital structure does not change firm value.",
    "topic": "NPV"
  },
  {
    "id": "q-061",
    "subjectId": "corporate",
    "chapterId": "corp-2",
    "text": "An increase in the corporate tax rate, holding else equal, makes interest tax shields:",
    "options": [
      "Less valuable",
      "More valuable",
      "Irrelevant",
      "Illegal"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Higher tax rates increase the value of deductible interest.",
    "topic": "WACC"
  },
  {
    "id": "q-062",
    "subjectId": "equity",
    "chapterId": "eq-1",
    "text": "A price-weighted index is most affected by:",
    "options": [
      "High-priced constituents",
      "Equal dollar weights",
      "Float adjustments only",
      "Dividend yields"
    ],
    "correct": 0 as const,
    "difficulty": 1 as const,
    "explanation": "Price-weighted indexes give more weight to higher-priced stocks.",
    "topic": "Market structure"
  },
  {
    "id": "q-063",
    "subjectId": "equity",
    "chapterId": "eq-2",
    "text": "Weak-form efficiency claims prices reflect:",
    "options": [
      "All public and private information",
      "Past market data (prices/volumes)",
      "Only analyst forecasts",
      "Macro data exclusively"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Weak form incorporates historical price and volume information.",
    "topic": "Indexes"
  },
  {
    "id": "q-064",
    "subjectId": "equity",
    "chapterId": "eq-3",
    "text": "Preferred stock typically:",
    "options": [
      "Has voting rights superior to common",
      "Pays a fixed dividend and has priority over common in dividends/liquidation",
      "Is always convertible",
      "Has unlimited life voting control"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Preferred usually offers fixed dividends and seniority to common.",
    "topic": "EMH"
  },
  {
    "id": "q-065",
    "subjectId": "equity",
    "chapterId": "eq-4",
    "text": "In a primary market transaction:",
    "options": [
      "Investors trade among themselves",
      "Issuers sell new securities to investors",
      "Only ETFs trade",
      "Short selling dominates"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Primary markets involve issuance of new securities.",
    "topic": "Preferred stock"
  },
  {
    "id": "q-066",
    "subjectId": "equity",
    "chapterId": "eq-5",
    "text": "Industry analysis often starts with:",
    "options": [
      "A random walk model only",
      "Porter’s five forces or similar competitive framework",
      "Technical chart patterns exclusively",
      "Tax-lot accounting"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Competitive structure frameworks guide industry analysis.",
    "topic": "Industry analysis"
  },
  {
    "id": "q-067",
    "subjectId": "equity",
    "chapterId": "eq-6",
    "text": "Gordon growth DDM value rises when:",
    "options": [
      "Required return rises",
      "Dividend growth rises (g < r)",
      "Payout falls permanently with no growth change",
      "Risk-free rate spikes with beta"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Higher sustainable g increases value when g < r.",
    "topic": "DDM"
  },
  {
    "id": "q-068",
    "subjectId": "equity",
    "chapterId": "eq-1",
    "text": "Market orders:",
    "options": [
      "Guarantee price but not execution",
      "Guarantee execution but not price",
      "Never fill",
      "Only work after hours"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Market orders prioritize immediate execution over price certainty.",
    "topic": "Market structure"
  },
  {
    "id": "q-069",
    "subjectId": "equity",
    "chapterId": "eq-2",
    "text": "Free float adjustment in indexes reduces weight of:",
    "options": [
      "Closely held shares not available to public",
      "All shares outstanding equally",
      "Only ADRs",
      "Government bonds"
    ],
    "correct": 0 as const,
    "difficulty": 1 as const,
    "explanation": "Float-adjusted indexes weight investable shares.",
    "topic": "Indexes"
  },
  {
    "id": "q-070",
    "subjectId": "equity",
    "chapterId": "eq-3",
    "text": "Semi-strong form efficiency implies abnormal returns cannot be earned using:",
    "options": [
      "Private information",
      "Publicly available information",
      "Inside information only",
      "Illegal tips"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Semi-strong assumes public info is already priced in.",
    "topic": "EMH"
  },
  {
    "id": "q-071",
    "subjectId": "equity",
    "chapterId": "eq-4",
    "text": "Enterprise value is closest to:",
    "options": [
      "Equity market cap only",
      "Equity market cap + net debt (and similar claims)",
      "Book value of equity",
      "Cash alone"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "EV ≈ market equity + net debt (+ other claims).",
    "topic": "Preferred stock"
  },
  {
    "id": "q-072",
    "subjectId": "equity",
    "chapterId": "eq-5",
    "text": "A stop-loss sell order becomes a market sell when:",
    "options": [
      "Price rises above the stop",
      "Price falls to or through the stop",
      "Volume spikes without price move",
      "Dividends are paid"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Stop-loss sell triggers when price hits the stop from above.",
    "topic": "Industry analysis"
  },
  {
    "id": "q-073",
    "subjectId": "equity",
    "chapterId": "eq-6",
    "text": "Justified leading P/E increases when:",
    "options": [
      "Required return increases",
      "Payout increases or growth improves (within model limits)",
      "Risk premium rises sharply",
      "ROE collapses"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Higher payout/growth (sustainably) supports higher justified P/E.",
    "topic": "DDM"
  },
  {
    "id": "q-074",
    "subjectId": "fixed-income",
    "chapterId": "fi-1",
    "text": "Macaulay duration is best described as:",
    "options": [
      "Bond’s maturity always",
      "Weighted-average time to receive cash flows",
      "Credit spread duration only",
      "YTM itself"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Macaulay duration is the PV-weighted average maturity of cash flows.",
    "topic": "Bond features"
  },
  {
    "id": "q-075",
    "subjectId": "fixed-income",
    "chapterId": "fi-2",
    "text": "If yields rise, bond prices:",
    "options": [
      "Rise",
      "Fall",
      "Remain unchanged for all bonds",
      "Only change for floaters"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Price and yield move inversely for fixed-coupon bonds.",
    "topic": "Yield measures"
  },
  {
    "id": "q-076",
    "subjectId": "fixed-income",
    "chapterId": "fi-3",
    "text": "Convexity implies that for a given yield decrease, price increase is:",
    "options": [
      "Less than duration predicts",
      "Greater than duration predicts",
      "Exactly duration’s linear estimate",
      "Zero"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Positive convexity adds extra price upside vs duration alone.",
    "topic": "Duration"
  },
  {
    "id": "q-077",
    "subjectId": "fixed-income",
    "chapterId": "fi-4",
    "text": "A floating-rate note’s coupon resets based on:",
    "options": [
      "Equity index only",
      "A reference rate plus quoted margin",
      "Fixed YTM forever",
      "Inflation caps exclusively"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "FRN coupons reset off a reference rate + margin.",
    "topic": "ABS"
  },
  {
    "id": "q-078",
    "subjectId": "fixed-income",
    "chapterId": "fi-5",
    "text": "Credit spread roughly measures:",
    "options": [
      "Liquidity only",
      "Yield compensation above a benchmark for credit risk",
      "Duration gap",
      "Repo haircut"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Credit spread compensates for credit (and related) risk vs benchmark.",
    "topic": "Credit risk"
  },
  {
    "id": "q-079",
    "subjectId": "fixed-income",
    "chapterId": "fi-6",
    "text": "Securitization typically:",
    "options": [
      "Keeps all loans on bank balance sheets unchanged",
      "Pools assets and issues tranched securities",
      "Eliminates all credit risk",
      "Is identical to covered bonds always"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "ABS/MBS structures pool assets and tranche cash flows.",
    "topic": "Convexity"
  },
  {
    "id": "q-080",
    "subjectId": "fixed-income",
    "chapterId": "fi-1",
    "text": "Modified duration estimates:",
    "options": [
      "Percentage price change for a yield change",
      "Default probability",
      "Convexity directly",
      "Accrued interest"
    ],
    "correct": 0 as const,
    "difficulty": 1 as const,
    "explanation": "ModDur ≈ −%ΔP / Δy.",
    "topic": "Bond features"
  },
  {
    "id": "q-081",
    "subjectId": "fixed-income",
    "chapterId": "fi-2",
    "text": "An inverted yield curve often signals:",
    "options": [
      "Strong expansion expectations always",
      "Market pricing of weaker future growth / easier policy",
      "Higher inflation certainty",
      "No information"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Inversions frequently precede slower growth/easier policy expectations.",
    "topic": "Yield measures"
  },
  {
    "id": "q-082",
    "subjectId": "fixed-income",
    "chapterId": "fi-3",
    "text": "Investment-grade bonds are generally rated:",
    "options": [
      "Below BB+",
      "BBB−/Baa3 or higher",
      "Only AAA",
      "Unrated only"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "IG starts at BBB−/Baa3 and above.",
    "topic": "Duration"
  },
  {
    "id": "q-083",
    "subjectId": "fixed-income",
    "chapterId": "fi-4",
    "text": "Pull to par means as maturity approaches, discount bond prices:",
    "options": [
      "Diverge from par",
      "Converge toward par (all else equal)",
      "Become zero",
      "Equal coupon rate"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Discount bonds accrete toward par as maturity nears.",
    "topic": "ABS"
  },
  {
    "id": "q-084",
    "subjectId": "fixed-income",
    "chapterId": "fi-5",
    "text": "Z-spread is the constant spread over:",
    "options": [
      "A single Treasury yield",
      "Spot rates that equates discounted cash flows to price",
      "The coupon rate",
      "Inflation breakevens only"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Z-spread is added to each spot rate in the discounting tree/curve.",
    "topic": "Credit risk"
  },
  {
    "id": "q-085",
    "subjectId": "fixed-income",
    "chapterId": "fi-6",
    "text": "Callable bonds typically offer higher yields than otherwise similar bullets because:",
    "options": [
      "They have less reinvestment risk for investors",
      "Investors face call/reinvestment risk",
      "They never trade",
      "Duration is always longer"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Call risk/reinvestment risk requires yield compensation.",
    "topic": "Convexity"
  },
  {
    "id": "q-086",
    "subjectId": "derivatives",
    "chapterId": "der-1",
    "text": "A long forward position profits when the underlying price at expiration is:",
    "options": [
      "Below the forward price",
      "Above the forward price",
      "Equal to zero",
      "Unchanged from initiation only"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Long forward payoff = ST − F0.",
    "topic": "Forwards"
  },
  {
    "id": "q-087",
    "subjectId": "derivatives",
    "chapterId": "der-2",
    "text": "Futures differ from forwards mainly because futures are:",
    "options": [
      "Unregulated OTC always",
      "Exchange-traded and marked to market",
      "Uncollateralized by design",
      "Non-standardized"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Futures are exchange-traded with daily settlement.",
    "topic": "Futures"
  },
  {
    "id": "q-088",
    "subjectId": "derivatives",
    "chapterId": "der-3",
    "text": "Put-call parity for European options on non-dividend stock links:",
    "options": [
      "Only vegas",
      "Call, put, stock, and risk-free bond values",
      "Futures margin only",
      "Implied vols across strikes exclusively"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Classic parity: C + PV(X) = P + S0 (European, no dividends).",
    "topic": "Options"
  },
  {
    "id": "q-089",
    "subjectId": "derivatives",
    "chapterId": "der-4",
    "text": "An option’s time value is:",
    "options": [
      "Intrinsic value",
      "Premium minus intrinsic value",
      "Strike price",
      "Delta alone"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Time value = option price − intrinsic value.",
    "topic": "Swaps"
  },
  {
    "id": "q-090",
    "subjectId": "derivatives",
    "chapterId": "der-5",
    "text": "A protective put combines:",
    "options": [
      "Long stock + long put",
      "Short stock + short put",
      "Long call + short stock",
      "Two short calls"
    ],
    "correct": 0 as const,
    "difficulty": 1 as const,
    "explanation": "Protective put hedges downside while retaining upside.",
    "topic": "Put-call parity"
  },
  {
    "id": "q-091",
    "subjectId": "derivatives",
    "chapterId": "der-1",
    "text": "At initiation, a plain vanilla interest rate swap typically has value:",
    "options": [
      "Deeply positive to fixed payer",
      "Close to zero",
      "Equal to notional",
      "Undefined"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "At-market swaps are priced to have near-zero value at start.",
    "topic": "Forwards"
  },
  {
    "id": "q-092",
    "subjectId": "derivatives",
    "chapterId": "der-2",
    "text": "Higher implied volatility increases:",
    "options": [
      "Only futures prices",
      "Option premiums (calls and puts), all else equal",
      "Bond YTM necessarily",
      "Spot FX only"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Vega is positive for long options.",
    "topic": "Futures"
  },
  {
    "id": "q-093",
    "subjectId": "derivatives",
    "chapterId": "der-3",
    "text": "European options can be exercised:",
    "options": [
      "Any time",
      "Only at expiration",
      "Only on dividends",
      "Never"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "European exercise is only at expiry.",
    "topic": "Options"
  },
  {
    "id": "q-094",
    "subjectId": "derivatives",
    "chapterId": "der-4",
    "text": "A covered call is:",
    "options": [
      "Long stock + short call",
      "Short stock + long call",
      "Long put + long call",
      "Two long straddles"
    ],
    "correct": 0 as const,
    "difficulty": 1 as const,
    "explanation": "Covered call: own the stock and sell a call.",
    "topic": "Swaps"
  },
  {
    "id": "q-095",
    "subjectId": "derivatives",
    "chapterId": "der-5",
    "text": "Forward price on a non-dividend stock rises when:",
    "options": [
      "Risk-free rate rises (carry increases)",
      "Risk-free rate falls",
      "Volatility rises only",
      "Skew flattens"
    ],
    "correct": 0 as const,
    "difficulty": 1 as const,
    "explanation": "F0 = S0 e^(rT); higher r raises forward.",
    "topic": "Put-call parity"
  },
  {
    "id": "q-096",
    "subjectId": "derivatives",
    "chapterId": "der-1",
    "text": "Margin in futures markets primarily:",
    "options": [
      "Pays the underwriter",
      "Collateralizes daily gains/losses",
      "Sets the spot price",
      "Eliminates basis risk"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Margins support mark-to-market settlement.",
    "topic": "Forwards"
  },
  {
    "id": "q-097",
    "subjectId": "derivatives",
    "chapterId": "der-2",
    "text": "A swap’s notional amount is:",
    "options": [
      "Always exchanged in interest rate swaps",
      "A reference amount for calculating payments",
      "The option premium",
      "The futures multiplier only"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Notional is the reference size for interest calculations.",
    "topic": "Futures"
  },
  {
    "id": "q-098",
    "subjectId": "alt-investments",
    "chapterId": "alt-1",
    "text": "Relative to traditional stocks/bonds, alternatives often offer:",
    "options": [
      "Perfect liquidity",
      "Potential diversification and different return drivers",
      "Guaranteed alpha",
      "Zero fees"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Alts can diversify via distinct risk premia, with liquidity/fee tradeoffs.",
    "topic": "Hedge funds"
  },
  {
    "id": "q-099",
    "subjectId": "alt-investments",
    "chapterId": "alt-2",
    "text": "Hedge fund “2 and 20” refers to:",
    "options": [
      "2% risk-free + 20% beta",
      "~2% management fee and ~20% performance fee",
      "2-year lockup only",
      "20 leverage max"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Classic fee structure is management + performance fees.",
    "topic": "Private equity"
  },
  {
    "id": "q-100",
    "subjectId": "alt-investments",
    "chapterId": "alt-3",
    "text": "Private equity value creation often includes:",
    "options": [
      "Public market making only",
      "Operational improvements, leverage, and governance changes",
      "Eliminating all debt",
      "Day trading"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "PE sponsors use ops, capital structure, and governance levers.",
    "topic": "Real estate"
  },
  {
    "id": "q-101",
    "subjectId": "alt-investments",
    "chapterId": "alt-4",
    "text": "IRR for a private investment is the discount rate that:",
    "options": [
      "Maximizes NPV",
      "Sets NPV of cash flows to zero",
      "Equals multiple of money always",
      "Ignores timing"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "IRR solves NPV = 0.",
    "topic": "Infrastructure"
  },
  {
    "id": "q-102",
    "subjectId": "alt-investments",
    "chapterId": "alt-5",
    "text": "Real estate investment can provide:",
    "options": [
      "No income ever",
      "Income and potential appreciation, with illiquidity",
      "Risk-free returns",
      "Daily NAV certainty always"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Property can yield income + appreciation but is often illiquid.",
    "topic": "Commodities"
  },
  {
    "id": "q-103",
    "subjectId": "alt-investments",
    "chapterId": "alt-6",
    "text": "Infrastructure assets are often characterized by:",
    "options": [
      "High correlation to tech stocks only",
      "Long-lived assets and relatively stable cash flows",
      "Zero regulation",
      "Infinite liquidity"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Infrastructure tends to be long-duration with steadier cash flows.",
    "topic": "Digital assets"
  },
  {
    "id": "q-104",
    "subjectId": "alt-investments",
    "chapterId": "alt-7",
    "text": "Digital assets introduce unique risks including:",
    "options": [
      "No custody risk",
      "Key management / custody and operational risks",
      "Perfect regulation globally",
      "Zero volatility"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Custody and operational controls are central crypto risks.",
    "topic": "IRR"
  },
  {
    "id": "q-105",
    "subjectId": "alt-investments",
    "chapterId": "alt-1",
    "text": "Commodities as an asset class can help portfolios mainly via:",
    "options": [
      "Guaranteed contango profits",
      "Inflation sensitivity and diversification",
      "Bond-like coupons",
      "Risk-free roll yields"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Commodities may diversify and hedge inflation; returns depend on roll/spot.",
    "topic": "Hedge funds"
  },
  {
    "id": "q-106",
    "subjectId": "alt-investments",
    "chapterId": "alt-2",
    "text": "A fund of hedge funds typically:",
    "options": [
      "Runs a single concentrated strategy only",
      "Allocates across multiple hedge fund managers",
      "Provides same-day full liquidity always",
      "Charges no fees"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "FoFs diversify across managers/strategies, usually with extra fees.",
    "topic": "Private equity"
  },
  {
    "id": "q-107",
    "subjectId": "alt-investments",
    "chapterId": "alt-3",
    "text": "Lockup periods in alternatives primarily:",
    "options": [
      "Increase daily liquidity",
      "Restrict redemptions for a set time",
      "Eliminate market risk",
      "Guarantee IRR"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Lockups limit investor exits for a period.",
    "topic": "Real estate"
  },
  {
    "id": "q-108",
    "subjectId": "alt-investments",
    "chapterId": "alt-4",
    "text": "Carried interest is best described as:",
    "options": [
      "Management salary",
      "Performance-based profit share to the GP",
      "Custody fee",
      "Audit expense"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Carry is the GP’s share of profits above hurdles.",
    "topic": "Infrastructure"
  },
  {
    "id": "q-109",
    "subjectId": "alt-investments",
    "chapterId": "alt-5",
    "text": "Natural resource investments include:",
    "options": [
      "Only software IP",
      "Timber, energy, and agriculture-related assets",
      "Municipal bonds exclusively",
      "Bank deposits"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Natural resources span timber, energy, farmland, etc.",
    "topic": "Commodities"
  },
  {
    "id": "q-110",
    "subjectId": "portfolio",
    "chapterId": "pm-1",
    "text": "Diversification reduces:",
    "options": [
      "Systematic risk completely",
      "Idiosyncratic risk as holdings become less correlated / more numerous",
      "Market beta to zero always",
      "Required return to Rf"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Diversification mainly reduces unsystematic risk.",
    "topic": "Diversification"
  },
  {
    "id": "q-111",
    "subjectId": "portfolio",
    "chapterId": "pm-2",
    "text": "CAPM expected return increases with:",
    "options": [
      "Idiosyncratic volatility only",
      "Beta",
      "Skewness exclusively",
      "Number of shares owned"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "CAPM prices systematic risk via beta.",
    "topic": "CAPM"
  },
  {
    "id": "q-112",
    "subjectId": "portfolio",
    "chapterId": "pm-3",
    "text": "The efficient frontier shows portfolios that:",
    "options": [
      "Maximize risk for a given return",
      "Minimize risk for a given expected return (or max return for risk)",
      "Include only individual stocks",
      "Ignore correlation"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Mean-variance efficient portfolios lie on the frontier.",
    "topic": "Efficient frontier"
  },
  {
    "id": "q-113",
    "subjectId": "portfolio",
    "chapterId": "pm-4",
    "text": "An IPS typically includes:",
    "options": [
      "Only stock tips",
      "Objectives, constraints, and guidelines for the portfolio",
      "Daily trade blotters",
      "Broker commissions only"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "The IPS frames return/risk objectives and constraints.",
    "topic": "IPS"
  },
  {
    "id": "q-114",
    "subjectId": "portfolio",
    "chapterId": "pm-5",
    "text": "Loss aversion is a behavioral bias where investors:",
    "options": [
      "Treat gains and losses symmetrically",
      "Feel losses more strongly than equivalent gains",
      "Ignore all reference points",
      "Always maximize utility rationally"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Prospect theory: losses loom larger than gains.",
    "topic": "Behavioral bias"
  },
  {
    "id": "q-115",
    "subjectId": "portfolio",
    "chapterId": "pm-6",
    "text": "Sharpe ratio equals:",
    "options": [
      "Return / beta",
      "(Rp − Rf) / σp",
      "Alpha / tracking error",
      "Dividend yield / duration"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Sharpe uses total volatility in the denominator.",
    "topic": "Risk management"
  },
  {
    "id": "q-116",
    "subjectId": "portfolio",
    "chapterId": "pm-1",
    "text": "Risk budgeting allocates:",
    "options": [
      "Cash only",
      "Risk contributions across positions/factors",
      "Voting rights",
      "Tax lots"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Risk budgets distribute active/total risk across bets.",
    "topic": "Diversification"
  },
  {
    "id": "q-117",
    "subjectId": "portfolio",
    "chapterId": "pm-2",
    "text": "Correlation of +1 between two assets means:",
    "options": [
      "No diversification benefit in volatility reduction beyond weights",
      "Perfect risk elimination",
      "Negative beta",
      "Zero covariance"
    ],
    "correct": 0 as const,
    "difficulty": 1 as const,
    "explanation": "Perfect positive correlation limits diversification benefits.",
    "topic": "CAPM"
  },
  {
    "id": "q-118",
    "subjectId": "portfolio",
    "chapterId": "pm-3",
    "text": "Market risk premium in CAPM is:",
    "options": [
      "Rf",
      "E(Rm) − Rf",
      "σm",
      "Dividend yield"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "MRP = expected market return minus risk-free rate.",
    "topic": "Efficient frontier"
  },
  {
    "id": "q-119",
    "subjectId": "portfolio",
    "chapterId": "pm-4",
    "text": "Rebalancing back to strategic weights primarily controls:",
    "options": [
      "Tax lot method",
      "Drift from target asset allocation",
      "Earnings releases",
      "Bid-ask bounce only"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Rebalancing maintains strategic allocation.",
    "topic": "IPS"
  },
  {
    "id": "q-120",
    "subjectId": "portfolio",
    "chapterId": "pm-5",
    "text": "Tracking error measures:",
    "options": [
      "Total portfolio volatility",
      "Volatility of active returns vs a benchmark",
      "Credit spread duration",
      "Skewness"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "TE is the SD of excess returns vs benchmark.",
    "topic": "Behavioral bias"
  },
  {
    "id": "q-121",
    "subjectId": "portfolio",
    "chapterId": "pm-6",
    "text": "A risk management process typically begins with:",
    "options": [
      "Buying puts only",
      "Risk identification",
      "Ignoring tail risks",
      "Maximizing leverage"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Identify risks before measuring/mitigating them.",
    "topic": "Risk management"
  },
  {
    "id": "q-122",
    "subjectId": "ethics",
    "chapterId": "ethics-1",
    "text": "A soft-dollar arrangement is most appropriate when it:",
    "options": [
      "Benefits only the firm",
      "Provides research that assists in investment decision-making for clients",
      "Pays for office furniture",
      "Funds personal travel"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Soft dollars should benefit clients via investment research.",
    "topic": "ethics"
  },
  {
    "id": "q-123",
    "subjectId": "ethics",
    "chapterId": "ethics-2",
    "text": "Diligence and reasonable basis require an analyst to:",
    "options": [
      "Copy peer ratings",
      "Investigate investments adequately before recommending",
      "Guarantee outcomes",
      "Avoid all third-party research"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Standard V(A) requires thorough investigation.",
    "topic": "ethics"
  },
  {
    "id": "q-124",
    "subjectId": "ethics",
    "chapterId": "ethics-3",
    "text": "When leaving an employer, a member generally may take:",
    "options": [
      "Client lists without permission",
      "Skills and knowledge in their head",
      "Confidential models marked proprietary",
      "Client statements photocopied"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "General skills may leave; confidential firm property may not.",
    "topic": "ethics"
  },
  {
    "id": "q-125",
    "subjectId": "ethics",
    "chapterId": "ethics-4",
    "text": "Fair dealing requires:",
    "options": [
      "Identical timing for every client always",
      "Fair opportunity for clients to act on recommendations",
      "Preferring larger accounts",
      "Sharing MNPI equally"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Clients should be treated fairly regarding investment actions.",
    "topic": "ethics"
  },
  {
    "id": "q-126",
    "subjectId": "ethics",
    "chapterId": "ethics-1",
    "text": "Disclosure of conflicts is required so that:",
    "options": [
      "Clients can assess objectivity",
      "Regulators collect fees",
      "Employers avoid taxes",
      "Markets remain closed"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Conflicts must be disclosed so clients can judge objectivity.",
    "topic": "ethics"
  },
  {
    "id": "q-127",
    "subjectId": "ethics",
    "chapterId": "ethics-2",
    "text": "Performance presentation should:",
    "options": [
      "Cherry-pick best accounts silently",
      "Be fair, accurate, and complete",
      "Hide fees",
      "Use only simulated results without disclosure"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Presentations must be fair, accurate, and complete.",
    "topic": "ethics"
  },
  {
    "id": "q-128",
    "subjectId": "ethics",
    "chapterId": "ethics-3",
    "text": "Loyalty, prudence, and care are owed primarily to:",
    "options": [
      "The employer always first",
      "Clients",
      "Broker dealers",
      "Rating agencies"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Duties of loyalty, prudence, and care run to clients.",
    "topic": "ethics"
  },
  {
    "id": "q-129",
    "subjectId": "ethics",
    "chapterId": "ethics-4",
    "text": "Using material nonpublic information is violated by:",
    "options": [
      "Trading after public release",
      "Acting on a confirmed tip before public dissemination",
      "Reading a research report",
      "Attending an earnings call"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Trading or tipping before public dissemination violates II(A).",
    "topic": "ethics"
  },
  {
    "id": "q-130",
    "subjectId": "ethics",
    "chapterId": "ethics-1",
    "text": "Additional compensation arrangements require:",
    "options": [
      "No disclosure if cash",
      "Written consent from employer before accepting",
      "Verbal approval only",
      "Automatic acceptance"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Written permission from the employer is required.",
    "topic": "ethics"
  },
  {
    "id": "q-131",
    "subjectId": "ethics",
    "chapterId": "ethics-2",
    "text": "Referral fees must be:",
    "options": [
      "Hidden from clients",
      "Disclosed to clients and employers before engagement",
      "Paid only in equity",
      "Banned in all cases"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Referral fees require disclosure to clients and employers.",
    "topic": "ethics"
  },
  {
    "id": "q-132",
    "subjectId": "ethics",
    "chapterId": "ethics-3",
    "text": "Knowledge of the law requires members to:",
    "options": [
      "Follow only firm policy",
      "Understand and comply with applicable laws and the Code",
      "Ignore stricter Code rules",
      "Defer entirely to counsel without judgment"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Members must know and follow applicable law and the Code.",
    "topic": "ethics"
  },
  {
    "id": "q-133",
    "subjectId": "ethics",
    "chapterId": "ethics-4",
    "text": "Plagiarism includes:",
    "options": [
      "Properly citing sources",
      "Copying others work without attribution",
      "Paraphrasing with citation",
      "Using public domain facts"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Using others work without attribution is plagiarism.",
    "topic": "ethics"
  },
  {
    "id": "q-134",
    "subjectId": "ethics",
    "chapterId": "ethics-1",
    "text": "A firm compliance program should:",
    "options": [
      "Exist only on paper",
      "Be designed to prevent and detect violations",
      "Eliminate all personal trading",
      "Replace legal counsel"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Programs should prevent and detect violations.",
    "topic": "ethics"
  },
  {
    "id": "q-135",
    "subjectId": "ethics",
    "chapterId": "ethics-2",
    "text": "Client confidentiality continues:",
    "options": [
      "Only during the relationship",
      "After the relationship ends, subject to legal exceptions",
      "Never after termination",
      "Only for institutional clients"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Confidentiality generally survives the relationship.",
    "topic": "ethics"
  },
  {
    "id": "q-136",
    "subjectId": "ethics",
    "chapterId": "ethics-3",
    "text": "Suitability analysis should consider:",
    "options": [
      "Only past returns",
      "Client objectives, constraints, and risk tolerance",
      "Broker commissions",
      "Peer portfolios exclusively"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Suitability depends on the client profile.",
    "topic": "ethics"
  },
  {
    "id": "q-137",
    "subjectId": "ethics",
    "chapterId": "ethics-4",
    "text": "Market manipulation includes:",
    "options": [
      "Legitimate hedging",
      "Spreading false rumors to move prices",
      "Best execution",
      "Block trading with disclosure"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "False rumors intended to distort prices are manipulation.",
    "topic": "ethics"
  },
  {
    "id": "q-138",
    "subjectId": "ethics",
    "chapterId": "ethics-1",
    "text": "Independence is threatened by:",
    "options": [
      "Transparent methodology",
      "Bonus tied to investment banking deal flow on covered issuers",
      "Peer review",
      "Fact checking"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Comp linked to banking deals can impair objectivity.",
    "topic": "ethics"
  },
  {
    "id": "q-139",
    "subjectId": "ethics",
    "chapterId": "ethics-2",
    "text": "Record retention typically requires keeping:",
    "options": [
      "Nothing after one week",
      "Adequate records supporting recommendations",
      "Only emails",
      "Only voice mails"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Maintain records supporting research and recommendations.",
    "topic": "ethics"
  },
  {
    "id": "q-140",
    "subjectId": "quant",
    "chapterId": "quant-1",
    "text": "The median is preferred over the mean when data are:",
    "options": [
      "Symmetric",
      "Highly skewed with outliers",
      "Binary only",
      "Missing entirely"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Median is robust to skew and outliers.",
    "topic": "quant"
  },
  {
    "id": "q-141",
    "subjectId": "quant",
    "chapterId": "quant-2",
    "text": "A discrete uniform distribution assigns:",
    "options": [
      "Unequal probabilities",
      "Equal probability to each outcome",
      "Zero probability to all outcomes",
      "Continuous density"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Each outcome is equally likely.",
    "topic": "quant"
  },
  {
    "id": "q-142",
    "subjectId": "quant",
    "chapterId": "quant-3",
    "text": "Covariance measures:",
    "options": [
      "Only volatility of one series",
      "Co-movement of two variables",
      "Skewness",
      "Kurtosis alone"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Covariance captures how two variables move together.",
    "topic": "quant"
  },
  {
    "id": "q-143",
    "subjectId": "quant",
    "chapterId": "quant-4",
    "text": "A 99% confidence interval is:",
    "options": [
      "Narrower than a 90% interval",
      "Wider than a 90% interval",
      "Identical always",
      "Independent of critical values"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Higher confidence widens the interval.",
    "topic": "quant"
  },
  {
    "id": "q-144",
    "subjectId": "quant",
    "chapterId": "quant-5",
    "text": "p-value is the probability, under H0, of:",
    "options": [
      "Accepting H0",
      "Observing a result at least as extreme as the sample",
      "Type II error exactly",
      "Population mean"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "p-value is the tail probability under the null.",
    "topic": "quant"
  },
  {
    "id": "q-145",
    "subjectId": "quant",
    "chapterId": "quant-6",
    "text": "Central limit theorem says sample means are approximately normal when:",
    "options": [
      "n is large enough",
      "Population is always normal",
      "Variance is zero",
      "Samples are dependent"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "For large n, the sampling distribution of the mean approaches normality.",
    "topic": "quant"
  },
  {
    "id": "q-146",
    "subjectId": "quant",
    "chapterId": "quant-1",
    "text": "EAR exceeds APR when compounding is:",
    "options": [
      "Annual only",
      "More frequent than annual",
      "Never",
      "Continuous only with APR equal to zero"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "More frequent compounding raises EAR above APR.",
    "topic": "quant"
  },
  {
    "id": "q-147",
    "subjectId": "quant",
    "chapterId": "quant-2",
    "text": "Permutation counts ordered arrangements; combination counts:",
    "options": [
      "Ordered sets",
      "Unordered sets",
      "Only infinite sets",
      "Probabilities"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Combinations ignore order.",
    "topic": "quant"
  },
  {
    "id": "q-148",
    "subjectId": "quant",
    "chapterId": "quant-3",
    "text": "A histogram displays:",
    "options": [
      "Time series only",
      "Frequency distribution of a variable",
      "Correlation matrix",
      "Option Greeks"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Histograms show frequencies by bins.",
    "topic": "quant"
  },
  {
    "id": "q-149",
    "subjectId": "quant",
    "chapterId": "quant-4",
    "text": "Sample variance uses n-1 in the denominator to:",
    "options": [
      "Reduce mean",
      "Provide an unbiased estimator of population variance",
      "Increase skew",
      "Ignore outliers"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Bessel correction yields unbiased sample variance.",
    "topic": "quant"
  },
  {
    "id": "q-150",
    "subjectId": "quant",
    "chapterId": "quant-5",
    "text": "Lognormal distribution is often used for:",
    "options": [
      "Bond ratings",
      "Asset prices that cannot be negative",
      "Interest rates that are always negative",
      "Counting defaults only"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Lognormal models support non-negative prices.",
    "topic": "quant"
  },
  {
    "id": "q-151",
    "subjectId": "quant",
    "chapterId": "quant-6",
    "text": "Monte Carlo simulation is useful when:",
    "options": [
      "Closed-form solutions are unavailable or complex",
      "Data never exist",
      "Variance is undefined always",
      "Samples must be size 1"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Simulation helps when analytics are intractable.",
    "topic": "quant"
  },
  {
    "id": "q-152",
    "subjectId": "quant",
    "chapterId": "quant-1",
    "text": "Continuously compounded return over horizon T is:",
    "options": [
      "ln(ST/S0)",
      "ST-S0",
      "ST/S0 - 1 only",
      "sigma * sqrt(T)"
    ],
    "correct": 0 as const,
    "difficulty": 1 as const,
    "explanation": "Continuously compounded return is the log price ratio.",
    "topic": "quant"
  },
  {
    "id": "q-153",
    "subjectId": "quant",
    "chapterId": "quant-2",
    "text": "Power of a test equals:",
    "options": [
      "Type I error rate",
      "1 - beta (probability of rejecting false H0)",
      "p-value",
      "Confidence level"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Power equals one minus Type II error probability.",
    "topic": "quant"
  },
  {
    "id": "q-154",
    "subjectId": "quant",
    "chapterId": "quant-3",
    "text": "Chebyshev inequality provides:",
    "options": [
      "Exact normal probabilities",
      "A distribution-free bound on deviation probability",
      "Only mean estimates",
      "Beta estimates"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Chebyshev bounds hold for any distribution with finite variance.",
    "topic": "quant"
  },
  {
    "id": "q-155",
    "subjectId": "quant",
    "chapterId": "quant-4",
    "text": "An annuity due differs from an ordinary annuity because payments occur:",
    "options": [
      "At period end",
      "At period beginning",
      "Never",
      "Randomly"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Annuity due pays at the start of each period.",
    "topic": "quant"
  },
  {
    "id": "q-156",
    "subjectId": "quant",
    "chapterId": "quant-5",
    "text": "Stratified sampling aims to:",
    "options": [
      "Ignore subgroups",
      "Ensure subgroups are represented in the sample",
      "Maximize bias",
      "Eliminate randomness entirely"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Strata improve representation of key subgroups.",
    "topic": "quant"
  },
  {
    "id": "q-157",
    "subjectId": "quant",
    "chapterId": "quant-6",
    "text": "Look-ahead bias occurs when a backtest uses:",
    "options": [
      "Only lagged data",
      "Information not yet available at the decision time",
      "Out-of-sample tests",
      "Transaction costs"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Using future information biases results.",
    "topic": "quant"
  },
  {
    "id": "q-158",
    "subjectId": "economics",
    "chapterId": "econ-1",
    "text": "GDP deflator reflects:",
    "options": [
      "Only food prices",
      "Broad price level of goods in GDP",
      "Unemployment",
      "Exchange rates only"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Deflator tracks prices of the GDP basket.",
    "topic": "economics"
  },
  {
    "id": "q-159",
    "subjectId": "economics",
    "chapterId": "econ-2",
    "text": "Natural rate of unemployment includes:",
    "options": [
      "Cyclical unemployment only",
      "Frictional and structural components",
      "Zero unemployment",
      "Only seasonal"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Natural rate embeds frictional and structural unemployment.",
    "topic": "economics"
  },
  {
    "id": "q-160",
    "subjectId": "economics",
    "chapterId": "econ-3",
    "text": "Currency appreciation tends to:",
    "options": [
      "Make exports cheaper abroad",
      "Make exports more expensive abroad",
      "Have no trade effects",
      "Eliminate imports"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Stronger currency raises foreign-currency price of exports.",
    "topic": "economics"
  },
  {
    "id": "q-161",
    "subjectId": "economics",
    "chapterId": "econ-4",
    "text": "Monopolistic competition features:",
    "options": [
      "Homogeneous products and price taking",
      "Product differentiation and many firms",
      "Single seller",
      "No entry"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Many firms sell differentiated products.",
    "topic": "economics"
  },
  {
    "id": "q-162",
    "subjectId": "economics",
    "chapterId": "econ-5",
    "text": "Ricardian equivalence suggests tax cuts financed by debt may:",
    "options": [
      "Always raise consumption a lot",
      "Be offset by higher private saving",
      "Eliminate deficits",
      "Ignore future taxes"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Households may save anticipating future taxes.",
    "topic": "economics"
  },
  {
    "id": "q-163",
    "subjectId": "economics",
    "chapterId": "econ-6",
    "text": "Velocity of money relates to:",
    "options": [
      "Only wage growth",
      "How quickly money circulates through the economy",
      "Stock turnover",
      "Bond duration"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Velocity measures money turnover in transactions.",
    "topic": "economics"
  },
  {
    "id": "q-164",
    "subjectId": "economics",
    "chapterId": "econ-1",
    "text": "A binding price ceiling typically creates:",
    "options": [
      "Surplus",
      "Shortage",
      "Equilibrium automatically",
      "No quantity effects"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Ceiling below equilibrium yields shortage.",
    "topic": "economics"
  },
  {
    "id": "q-165",
    "subjectId": "economics",
    "chapterId": "econ-2",
    "text": "Current account includes:",
    "options": [
      "Only FDI",
      "Trade in goods/services and income/transfers",
      "Only portfolio flows",
      "Central bank reserves alone"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Current account covers trade and primary/secondary income.",
    "topic": "economics"
  },
  {
    "id": "q-166",
    "subjectId": "economics",
    "chapterId": "econ-3",
    "text": "Phillips curve traditionally relates:",
    "options": [
      "Inflation and unemployment",
      "Money supply and gold",
      "Tariffs and quotas",
      "Only interest rates"
    ],
    "correct": 0 as const,
    "difficulty": 3 as const,
    "explanation": "Short-run Phillips curve links inflation and unemployment.",
    "topic": "economics"
  },
  {
    "id": "q-167",
    "subjectId": "economics",
    "chapterId": "econ-4",
    "text": "Quantitative easing involves:",
    "options": [
      "Raising reserve requirements",
      "Large-scale asset purchases by the central bank",
      "Increasing VAT",
      "Cutting all government spending"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "QE expands the central bank balance sheet via asset buys.",
    "topic": "economics"
  },
  {
    "id": "q-168",
    "subjectId": "economics",
    "chapterId": "econ-5",
    "text": "Giffen goods are rare cases where demand rises as:",
    "options": [
      "Income rises",
      "Price rises",
      "Price falls",
      "Substitutes vanish without income effects"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Giffen behavior: higher price, higher quantity demanded.",
    "topic": "economics"
  },
  {
    "id": "q-169",
    "subjectId": "economics",
    "chapterId": "econ-6",
    "text": "Open market operations primarily adjust:",
    "options": [
      "Tax rates",
      "Bank reserves and policy interest rates",
      "Minimum wage",
      "Import quotas"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "OMOs influence reserves and short rates.",
    "topic": "economics"
  },
  {
    "id": "q-170",
    "subjectId": "economics",
    "chapterId": "econ-1",
    "text": "Absolute advantage means producing a good with:",
    "options": [
      "Higher opportunity cost",
      "Fewer inputs / lower absolute cost",
      "More labor always",
      "Tariffs"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Absolute advantage is lower resource cost.",
    "topic": "economics"
  },
  {
    "id": "q-171",
    "subjectId": "economics",
    "chapterId": "econ-2",
    "text": "Structural unemployment results from:",
    "options": [
      "Temporary job search",
      "Mismatch of skills or location versus jobs",
      "Only recessions",
      "Voluntary leisure only"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Structural issues reflect lasting mismatches.",
    "topic": "economics"
  },
  {
    "id": "q-172",
    "subjectId": "economics",
    "chapterId": "econ-3",
    "text": "Inflation targeting frameworks focus policy on:",
    "options": [
      "A publicly stated inflation objective",
      "Gold convertibility only",
      "Fiscal surplus always",
      "Zero unemployment"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Central banks target an inflation rate.",
    "topic": "economics"
  },
  {
    "id": "q-173",
    "subjectId": "economics",
    "chapterId": "econ-4",
    "text": "Deadweight loss measures:",
    "options": [
      "Producer surplus only",
      "Efficiency loss from market distortions",
      "Accounting profit",
      "Seigniorage"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "DWL is lost total surplus from inefficiency.",
    "topic": "economics"
  },
  {
    "id": "q-174",
    "subjectId": "economics",
    "chapterId": "econ-5",
    "text": "A floating exchange rate is determined mainly by:",
    "options": [
      "Central peg alone",
      "Market supply and demand for the currency",
      "Fixed gold content",
      "UN mandate"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Floats are market-determined.",
    "topic": "economics"
  },
  {
    "id": "q-175",
    "subjectId": "economics",
    "chapterId": "econ-6",
    "text": "Potential GDP is associated with:",
    "options": [
      "Boom peak always",
      "Sustainable output given resources and technology",
      "Zero investment",
      "Trade embargo"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Potential output is sustainable capacity.",
    "topic": "economics"
  },
  {
    "id": "q-176",
    "subjectId": "fsa",
    "chapterId": "fsa-1",
    "text": "Accrual accounting recognizes revenues when:",
    "options": [
      "Cash is collected only",
      "Earned, regardless of cash timing within standards",
      "Ordered by the CEO",
      "Tax authorities demand"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Accrual basis recognizes when earned or incurred.",
    "topic": "fsa"
  },
  {
    "id": "q-177",
    "subjectId": "fsa",
    "chapterId": "fsa-2",
    "text": "LIFO reserve equals approximately:",
    "options": [
      "FIFO inventory minus LIFO inventory",
      "Cash minus debt",
      "Equity minus assets",
      "COGS only"
    ],
    "correct": 0 as const,
    "difficulty": 2 as const,
    "explanation": "LIFO reserve bridges FIFO and LIFO inventory.",
    "topic": "fsa"
  },
  {
    "id": "q-178",
    "subjectId": "fsa",
    "chapterId": "fsa-3",
    "text": "Operating cash flow is generally higher quality when:",
    "options": [
      "Driven by receivables growth only",
      "Supported by sustainable operations rather than one-offs",
      "Based solely on asset sales",
      "Ignoring working capital"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Sustainable operating cash is higher quality.",
    "topic": "fsa"
  },
  {
    "id": "q-179",
    "subjectId": "fsa",
    "chapterId": "fsa-4",
    "text": "Straight-line depreciation versus accelerated in early years typically yields:",
    "options": [
      "Higher early expense under straight-line",
      "Higher early expense under accelerated",
      "Identical annual expense always",
      "No P&L impact"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Accelerated methods front-load depreciation.",
    "topic": "fsa"
  },
  {
    "id": "q-180",
    "subjectId": "fsa",
    "chapterId": "fsa-5",
    "text": "Off-balance-sheet operating leases (pre-IFRS 16 style) understated:",
    "options": [
      "Only cash",
      "Assets and liabilities relative to capitalization",
      "Equity always upward",
      "Tax rates"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Operating lease accounting kept assets and liabilities off the balance sheet.",
    "topic": "fsa"
  },
  {
    "id": "q-181",
    "subjectId": "fsa",
    "chapterId": "fsa-6",
    "text": "Common-size income statements express items as percent of:",
    "options": [
      "Total assets",
      "Revenue",
      "Cash",
      "Equity"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Common-size P&L uses sales/revenue as base.",
    "topic": "fsa"
  },
  {
    "id": "q-182",
    "subjectId": "fsa",
    "chapterId": "fsa-7",
    "text": "Allowance for doubtful accounts is a:",
    "options": [
      "Liability",
      "Contra-asset",
      "Equity reserve always",
      "Cash account"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "ADA reduces gross receivables.",
    "topic": "fsa"
  },
  {
    "id": "q-183",
    "subjectId": "fsa",
    "chapterId": "fsa-8",
    "text": "Revaluation model under IFRS for PPE can:",
    "options": [
      "Never increase carrying amounts",
      "Increase carrying amounts above historical cost with OCI effects",
      "Only decrease values",
      "Apply only to inventory"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Revaluation may write assets up with OCI impacts.",
    "topic": "fsa"
  },
  {
    "id": "q-184",
    "subjectId": "fsa",
    "chapterId": "fsa-1",
    "text": "DuPont analysis decomposes ROE into:",
    "options": [
      "Only leverage",
      "Profit margin, asset turnover, and leverage",
      "Beta and alpha",
      "Duration and convexity"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Classic DuPont: margin times turnover times equity multiplier.",
    "topic": "fsa"
  },
  {
    "id": "q-185",
    "subjectId": "fsa",
    "chapterId": "fsa-2",
    "text": "Cash conversion cycle equals:",
    "options": [
      "DIO + DSO - DPO",
      "DIO - DSO",
      "Only DPO",
      "Inventory turns"
    ],
    "correct": 0 as const,
    "difficulty": 1 as const,
    "explanation": "CCC = days inventory + days receivables - days payables.",
    "topic": "fsa"
  },
  {
    "id": "q-186",
    "subjectId": "fsa",
    "chapterId": "fsa-3",
    "text": "Held-to-maturity debt securities are typically carried at:",
    "options": [
      "Fair value through NI always",
      "Amortized cost",
      "Lower of cost or market only",
      "Par forever"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "HTM uses amortized cost accounting.",
    "topic": "fsa"
  },
  {
    "id": "q-187",
    "subjectId": "fsa",
    "chapterId": "fsa-4",
    "text": "A qualified audit opinion indicates:",
    "options": [
      "Clean fair presentation",
      "Except for described matters, statements are fair",
      "Disclaimer of all opinions",
      "Fraud certainty"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Qualified means fair except for specified issues.",
    "topic": "fsa"
  },
  {
    "id": "q-188",
    "subjectId": "fsa",
    "chapterId": "fsa-5",
    "text": "Warranty expense recognition matches:",
    "options": [
      "Cash repairs only",
      "Estimated future warranty costs to the sales period",
      "Next year budget",
      "Tax refunds"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Accrue estimated warranty costs when revenue is recognized.",
    "topic": "fsa"
  },
  {
    "id": "q-189",
    "subjectId": "fsa",
    "chapterId": "fsa-6",
    "text": "Noncontrolling interest appears when:",
    "options": [
      "100% ownership",
      "Parent consolidates a less-than-wholly-owned subsidiary",
      "No subsidiaries exist",
      "Only associates are held"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "NCI arises in partial ownership consolidations.",
    "topic": "fsa"
  },
  {
    "id": "q-190",
    "subjectId": "fsa",
    "chapterId": "fsa-7",
    "text": "Channel stuffing temporarily boosts:",
    "options": [
      "Long-run demand",
      "Near-term revenue, often with receivable/inventory red flags",
      "Cash quality forever",
      "Audit fees downward"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Pulling sales forward can inflate near-term revenue.",
    "topic": "fsa"
  },
  {
    "id": "q-191",
    "subjectId": "fsa",
    "chapterId": "fsa-8",
    "text": "Comprehensive income includes net income plus:",
    "options": [
      "Only dividends",
      "Other comprehensive income items",
      "Share issuances",
      "Treasury purchases"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "CI = NI + OCI.",
    "topic": "fsa"
  },
  {
    "id": "q-192",
    "subjectId": "fsa",
    "chapterId": "fsa-1",
    "text": "Interest paid is classified under IFRS often in:",
    "options": [
      "Only investing",
      "Operating or financing (policy choice)",
      "Only equity",
      "Never in cash flow"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "IFRS allows operating or financing classification for interest paid.",
    "topic": "fsa"
  },
  {
    "id": "q-193",
    "subjectId": "fsa",
    "chapterId": "fsa-2",
    "text": "Inventory write-downs under IFRS are:",
    "options": [
      "Permanent always",
      "Reversible in some cases if value recovers",
      "Forbidden",
      "Only tax items"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "IFRS may reverse prior inventory write-downs; US GAAP generally does not.",
    "topic": "fsa"
  },
  {
    "id": "q-194",
    "subjectId": "corporate",
    "chapterId": "corp-1",
    "text": "Economic income focuses on:",
    "options": [
      "Accounting accruals only",
      "Change in market value plus distributions conceptually",
      "Taxable income",
      "Book depreciation"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Economic income relates to value change plus cash distributed.",
    "topic": "corporate"
  },
  {
    "id": "q-195",
    "subjectId": "corporate",
    "chapterId": "corp-2",
    "text": "A project IRR is the rate that:",
    "options": [
      "Maximizes payback",
      "Sets NPV to zero",
      "Equals WACC always",
      "Ignores cash flow timing"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "IRR solves NPV = 0.",
    "topic": "corporate"
  },
  {
    "id": "q-196",
    "subjectId": "corporate",
    "chapterId": "corp-3",
    "text": "Business risk is primarily driven by:",
    "options": [
      "Financial leverage only",
      "Operating cost structure and demand uncertainty",
      "Dividend policy alone",
      "Share count"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Business risk stems from operations and demand.",
    "topic": "corporate"
  },
  {
    "id": "q-197",
    "subjectId": "corporate",
    "chapterId": "corp-4",
    "text": "Optimal capital budget under capital rationing selects projects with:",
    "options": [
      "Lowest IRR only",
      "Highest NPV within the capital constraint",
      "Longest payback",
      "Largest size always"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Maximize value subject to budget limits.",
    "topic": "corporate"
  },
  {
    "id": "q-198",
    "subjectId": "corporate",
    "chapterId": "corp-5",
    "text": "Float in cash management refers to:",
    "options": [
      "Share count",
      "Delay between payment initiation and available funds movement",
      "Inventory days",
      "Option premium"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Float is timing gap in payment clearing.",
    "topic": "corporate"
  },
  {
    "id": "q-199",
    "subjectId": "corporate",
    "chapterId": "corp-1",
    "text": "A rights offering allows existing shareholders to:",
    "options": [
      "Force bankruptcy",
      "Buy new shares pro rata, limiting dilution if exercised",
      "Eliminate debt",
      "Set WACC"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Rights give pro-rata subscription privileges.",
    "topic": "corporate"
  },
  {
    "id": "q-200",
    "subjectId": "corporate",
    "chapterId": "corp-2",
    "text": "Static trade-off theory balances:",
    "options": [
      "Only taxes",
      "Tax shields of debt versus costs of financial distress",
      "Dividends versus buybacks only",
      "Inventory versus receivables"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Trade-off: interest tax shield against distress costs.",
    "topic": "corporate"
  },
  {
    "id": "q-201",
    "subjectId": "corporate",
    "chapterId": "corp-3",
    "text": "Operating breakeven quantity sets:",
    "options": [
      "EBIT = 0",
      "Net income to equity holders only",
      "Cash to zero always",
      "ROE = Rf"
    ],
    "correct": 0 as const,
    "difficulty": 2 as const,
    "explanation": "Operating breakeven is where EBIT is zero.",
    "topic": "corporate"
  },
  {
    "id": "q-202",
    "subjectId": "corporate",
    "chapterId": "corp-4",
    "text": "Agency cost of debt includes:",
    "options": [
      "Shareholder-manager perks only",
      "Actions transferring wealth from lenders to equityholders",
      "Audit fees alone",
      "Underwriter discounts only"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Debt agency costs arise from equity-creditor conflicts.",
    "topic": "corporate"
  },
  {
    "id": "q-203",
    "subjectId": "corporate",
    "chapterId": "corp-5",
    "text": "Inventory buildup that is unintentional often signals:",
    "options": [
      "Strong demand",
      "Weaker sales / potential obsolescence risk",
      "Perfect forecasting",
      "Higher margins forever"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Unplanned inventory growth can flag demand issues.",
    "topic": "corporate"
  },
  {
    "id": "q-204",
    "subjectId": "corporate",
    "chapterId": "corp-1",
    "text": "Project beta should reflect:",
    "options": [
      "Firm-wide historical beta always",
      "Risk of the project cash flows",
      "Risk-free rate",
      "Peer P/E"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Discount rates should match project risk.",
    "topic": "corporate"
  },
  {
    "id": "q-205",
    "subjectId": "corporate",
    "chapterId": "corp-2",
    "text": "Commercial paper is typically:",
    "options": [
      "Long-term secured mortgage",
      "Short-term unsecured corporate borrowing",
      "Equity warrant",
      "Perpetual preferred"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "CP is short-term unsecured paper.",
    "topic": "corporate"
  },
  {
    "id": "q-206",
    "subjectId": "corporate",
    "chapterId": "corp-3",
    "text": "A positive NPV project should be accepted because it:",
    "options": [
      "Maximizes accounting earnings this quarter only",
      "Increases shareholder wealth in PV terms",
      "Guarantees IRR < WACC",
      "Eliminates risk"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Positive NPV adds present value for owners.",
    "topic": "corporate"
  },
  {
    "id": "q-207",
    "subjectId": "corporate",
    "chapterId": "corp-4",
    "text": "Homemade leverage implies investors can:",
    "options": [
      "Never alter risk",
      "Replicate firm leverage effects in personal portfolios in an MM world",
      "Set corporate tax rates",
      "Force dividends"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Investors can borrow or lend personally under MM assumptions.",
    "topic": "corporate"
  },
  {
    "id": "q-208",
    "subjectId": "corporate",
    "chapterId": "corp-5",
    "text": "Sunk costs should be:",
    "options": [
      "Always included in NPV",
      "Excluded from incremental project analysis",
      "Capitalized forever",
      "Treated as revenues"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Sunk costs are not incremental.",
    "topic": "corporate"
  },
  {
    "id": "q-209",
    "subjectId": "corporate",
    "chapterId": "corp-1",
    "text": "Line of credit provides:",
    "options": [
      "Mandatory drawdowns",
      "Access to short-term borrowing capacity",
      "Equity issuance",
      "Only FX forwards"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "LOC facilities support short-term liquidity.",
    "topic": "corporate"
  },
  {
    "id": "q-210",
    "subjectId": "corporate",
    "chapterId": "corp-2",
    "text": "Degree of financial leverage rises with:",
    "options": [
      "More fixed operating costs only",
      "Greater interest burden relative to EBIT",
      "Higher variable costs",
      "Zero debt"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "DFL increases as interest becomes larger versus EBIT.",
    "topic": "corporate"
  },
  {
    "id": "q-211",
    "subjectId": "corporate",
    "chapterId": "corp-3",
    "text": "Share repurchase versus dividend, holding taxes aside, mainly differs in:",
    "options": [
      "Corporate cash leaving the firm",
      "How cash is distributed and share count effects",
      "Whether value can be created from thin air",
      "GAAP revenue"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Both distribute cash; mechanics and share count differ.",
    "topic": "corporate"
  },
  {
    "id": "q-212",
    "subjectId": "equity",
    "chapterId": "eq-1",
    "text": "A price-weighted index must be adjusted for:",
    "options": [
      "Splits of high-priced constituents",
      "Only dividends of all names",
      "Float only",
      "Bond coupons"
    ],
    "correct": 0 as const,
    "difficulty": 1 as const,
    "explanation": "Splits change prices and require divisor adjustment.",
    "topic": "equity"
  },
  {
    "id": "q-213",
    "subjectId": "equity",
    "chapterId": "eq-2",
    "text": "Active return equals:",
    "options": [
      "Portfolio return minus benchmark return",
      "Beta times market return",
      "Portfolio volatility",
      "Risk-free rate"
    ],
    "correct": 0 as const,
    "difficulty": 2 as const,
    "explanation": "Active return is portfolio minus benchmark return.",
    "topic": "equity"
  },
  {
    "id": "q-214",
    "subjectId": "equity",
    "chapterId": "eq-3",
    "text": "Dark pools are:",
    "options": [
      "Lit exchange central limit books only",
      "Private venues that hide pre-trade quotes",
      "Bond auction rooms",
      "Only OTC derivatives"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Dark pools obscure pre-trade transparency.",
    "topic": "equity"
  },
  {
    "id": "q-215",
    "subjectId": "equity",
    "chapterId": "eq-4",
    "text": "Preferred dividends are typically:",
    "options": [
      "Mandatory like interest always",
      "Contractual dividends with priority over common",
      "Voting by default",
      "Tax-free always"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Preferred usually has priority fixed dividends.",
    "topic": "equity"
  },
  {
    "id": "q-216",
    "subjectId": "equity",
    "chapterId": "eq-5",
    "text": "Industry life cycle decline stage often shows:",
    "options": [
      "Rapid new entrants",
      "Falling demand and consolidation pressure",
      "Peak innovation hiring",
      "Infinite growth"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Decline features shrinking demand and exits.",
    "topic": "equity"
  },
  {
    "id": "q-217",
    "subjectId": "equity",
    "chapterId": "eq-6",
    "text": "Asset-based equity valuation is most useful for:",
    "options": [
      "High-growth tech with few tangible assets",
      "Firms with substantial tangible assets",
      "Pure optionality stories",
      "Only banks deposits"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Asset approaches fit tangible-heavy situations.",
    "topic": "equity"
  },
  {
    "id": "q-218",
    "subjectId": "equity",
    "chapterId": "eq-1",
    "text": "Short selling profits when prices:",
    "options": [
      "Rise",
      "Fall",
      "Stay exactly flat always",
      "Only gap up"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Shorts benefit from price declines.",
    "topic": "equity"
  },
  {
    "id": "q-219",
    "subjectId": "equity",
    "chapterId": "eq-2",
    "text": "Free float excludes shares that are:",
    "options": [
      "Readily tradable",
      "Closely held or restricted from public trading",
      "In ETFs",
      "Listed ADRs always"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Float adjusts for non-investable holdings.",
    "topic": "equity"
  },
  {
    "id": "q-220",
    "subjectId": "equity",
    "chapterId": "eq-3",
    "text": "Behavioral challenge to EMH includes:",
    "options": [
      "No anomalies ever",
      "Limits to arbitrage and investor biases",
      "Perfect rationality always",
      "Zero trading costs"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Biases and frictions can allow mispricings to persist.",
    "topic": "equity"
  },
  {
    "id": "q-221",
    "subjectId": "equity",
    "chapterId": "eq-4",
    "text": "Enterprise value / EBITDA is often used because it:",
    "options": [
      "Facilitates comparison across capital structures versus equity multiples",
      "Equals P/E always",
      "Uses only book equity",
      "Excludes depreciation forever incorrectly on purpose"
    ],
    "correct": 0 as const,
    "difficulty": 1 as const,
    "explanation": "EV/EBITDA facilitates cross-capital-structure comparison.",
    "topic": "equity"
  },
  {
    "id": "q-222",
    "subjectId": "equity",
    "chapterId": "eq-5",
    "text": "A stop-buy order is typically used to:",
    "options": [
      "Protect long downside",
      "Enter a long if price breaks above a level",
      "Guarantee fill price",
      "Cancel all shorts"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Stop-buy triggers purchases on upside breakouts.",
    "topic": "equity"
  },
  {
    "id": "q-223",
    "subjectId": "equity",
    "chapterId": "eq-6",
    "text": "Return on equity rises with higher leverage if:",
    "options": [
      "ROA exceeds after-tax cost of borrowing sufficiently",
      "Interest rates are infinite",
      "Assets shrink with no effect",
      "Margins are negative always"
    ],
    "correct": 0 as const,
    "difficulty": 3 as const,
    "explanation": "Leverage helps ROE when returns beat borrowing costs.",
    "topic": "equity"
  },
  {
    "id": "q-224",
    "subjectId": "equity",
    "chapterId": "eq-1",
    "text": "Cyclical industries earnings are:",
    "options": [
      "Insensitive to GDP",
      "Highly sensitive to the economic cycle",
      "Always defensive",
      "Only regulated utilities"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Cyclicals move with the economy.",
    "topic": "equity"
  },
  {
    "id": "q-225",
    "subjectId": "equity",
    "chapterId": "eq-2",
    "text": "Sponsored ADR involves:",
    "options": [
      "No issuer involvement",
      "Issuer participation with the depositary",
      "Only 144A private stock",
      "Only preferred stock"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Sponsored ADRs have issuer involvement.",
    "topic": "equity"
  },
  {
    "id": "q-226",
    "subjectId": "equity",
    "chapterId": "eq-3",
    "text": "Intrinsic value estimate below market price suggests the stock is:",
    "options": [
      "Undervalued",
      "Overvalued if the estimate is reliable",
      "Fairly valued always",
      "Unrelated"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Market above intrinsic implies potentially overvalued.",
    "topic": "equity"
  },
  {
    "id": "q-227",
    "subjectId": "equity",
    "chapterId": "eq-4",
    "text": "Equal-weighted indexes give each constituent:",
    "options": [
      "Weight by price",
      "Same portfolio weight",
      "Weight by float only",
      "Zero weight"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Equal weight treats names the same.",
    "topic": "equity"
  },
  {
    "id": "q-228",
    "subjectId": "equity",
    "chapterId": "eq-5",
    "text": "Margin call occurs when equity in a margin account:",
    "options": [
      "Rises above maintenance",
      "Falls below maintenance margin requirement",
      "Hits infinite leverage safely",
      "Is unchanged"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Falling equity below maintenance triggers a call.",
    "topic": "equity"
  },
  {
    "id": "q-229",
    "subjectId": "equity",
    "chapterId": "eq-6",
    "text": "Company analysis follows industry analysis because:",
    "options": [
      "Industries do not matter",
      "Industry structure shapes company opportunity and risk",
      "Tickers sort alphabetically",
      "Only macro matters"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Industry context frames firm prospects.",
    "topic": "equity"
  },
  {
    "id": "q-230",
    "subjectId": "fixed-income",
    "chapterId": "fi-1",
    "text": "Bearer bonds differ from registered bonds in that ownership is:",
    "options": [
      "Always electronic",
      "Tied to physical possession of the certificate historically",
      "Only for municipals",
      "Impossible"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Bearer form attaches ownership to the certificate.",
    "topic": "fixed-income"
  },
  {
    "id": "q-231",
    "subjectId": "fixed-income",
    "chapterId": "fi-2",
    "text": "Yield to worst is:",
    "options": [
      "Highest potential YTM",
      "Lowest yield among relevant call/put/maturity scenarios",
      "Current yield only",
      "Spread to swaps"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "YTW is the most conservative embedded-option yield.",
    "topic": "fixed-income"
  },
  {
    "id": "q-232",
    "subjectId": "fixed-income",
    "chapterId": "fi-3",
    "text": "Key rate duration measures sensitivity to:",
    "options": [
      "Parallel shifts only",
      "Yield changes at specific maturity points on the curve",
      "Credit spreads only",
      "FX moves"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Key-rate durations isolate curve points.",
    "topic": "fixed-income"
  },
  {
    "id": "q-233",
    "subjectId": "fixed-income",
    "chapterId": "fi-4",
    "text": "Repo market provides:",
    "options": [
      "Equity underwriting",
      "Collateralized short-term financing",
      "Only insurance",
      "Perpetual capital"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Repos are collateralized money-market financings.",
    "topic": "fixed-income"
  },
  {
    "id": "q-234",
    "subjectId": "fixed-income",
    "chapterId": "fi-5",
    "text": "Credit migration risk is the risk that:",
    "options": [
      "Spreads never move",
      "Ratings change affecting value",
      "Coupons are fixed",
      "Duration is zero"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Migration is rating transition risk.",
    "topic": "fixed-income"
  },
  {
    "id": "q-235",
    "subjectId": "fixed-income",
    "chapterId": "fi-6",
    "text": "MBS prepayment risk rises when:",
    "options": [
      "Rates rise sharply",
      "Rates fall and refinancing increases",
      "Credit spreads explode only",
      "Repo fails"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Lower rates spur mortgage refinancing and prepayments.",
    "topic": "fixed-income"
  },
  {
    "id": "q-236",
    "subjectId": "fixed-income",
    "chapterId": "fi-1",
    "text": "Effective duration is appropriate when bonds have:",
    "options": [
      "No options",
      "Embedded options where cash flows change with yields",
      "Only equity conversion certainty",
      "Zero coupons without convexity"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Effective duration handles option-affected cash flows.",
    "topic": "fixed-income"
  },
  {
    "id": "q-237",
    "subjectId": "fixed-income",
    "chapterId": "fi-2",
    "text": "G-spread is a spread over:",
    "options": [
      "A government yield curve benchmark",
      "Swap curve only",
      "Inflation index",
      "Equity earnings yield"
    ],
    "correct": 0 as const,
    "difficulty": 2 as const,
    "explanation": "G-spread is versus the government curve.",
    "topic": "fixed-income"
  },
  {
    "id": "q-238",
    "subjectId": "fixed-income",
    "chapterId": "fi-3",
    "text": "Payment-in-kind bonds may:",
    "options": [
      "Always pay cash coupons",
      "Pay coupons in additional debt rather than cash",
      "Never compound",
      "Be risk-free"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "PIK allows non-cash coupon settlement.",
    "topic": "fixed-income"
  },
  {
    "id": "q-239",
    "subjectId": "fixed-income",
    "chapterId": "fi-4",
    "text": "Senior secured debt ranks:",
    "options": [
      "Below subordinated claims",
      "Above subordinated unsecured in priority of claims",
      "Equal to equity",
      "After preferred equity always"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Secured senior sits high in the capital structure.",
    "topic": "fixed-income"
  },
  {
    "id": "q-240",
    "subjectId": "fixed-income",
    "chapterId": "fi-5",
    "text": "Riding the yield curve strategy assumes:",
    "options": [
      "Curve inversion forever",
      "A stable upward-sloping curve so rolling down increases price",
      "Rates explode randomly with no edge",
      "Only credit trades"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Roll-down relies on a stable upward curve shape.",
    "topic": "fixed-income"
  },
  {
    "id": "q-241",
    "subjectId": "fixed-income",
    "chapterId": "fi-6",
    "text": "Negative convexity can appear in:",
    "options": [
      "Option-free Treasuries",
      "Callable bonds in certain rate regions",
      "Zero-coupon STRIPS always",
      "TIPS principal only"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Callables can exhibit negative convexity when call is likely.",
    "topic": "fixed-income"
  },
  {
    "id": "q-242",
    "subjectId": "fixed-income",
    "chapterId": "fi-1",
    "text": "Money duration equals approximately:",
    "options": [
      "Modified duration times dirty price factor",
      "YTM times par",
      "Coupon times years",
      "DV01 inverse only without price"
    ],
    "correct": 0 as const,
    "difficulty": 1 as const,
    "explanation": "Money duration scales modified duration by price.",
    "topic": "fixed-income"
  },
  {
    "id": "q-243",
    "subjectId": "fixed-income",
    "chapterId": "fi-2",
    "text": "Sinking fund provisions:",
    "options": [
      "Forbid early retirement",
      "Schedule periodic retirement of principal",
      "Eliminate credit risk",
      "Convert to equity automatically"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Sinking funds amortize principal over time.",
    "topic": "fixed-income"
  },
  {
    "id": "q-244",
    "subjectId": "fixed-income",
    "chapterId": "fi-3",
    "text": "OAS removes from Z-spread roughly the:",
    "options": [
      "Liquidity premium only",
      "Option cost embedded in the spread",
      "Inflation premium",
      "Tax effect only"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "OAS is option-adjusted spread.",
    "topic": "fixed-income"
  },
  {
    "id": "q-245",
    "subjectId": "fixed-income",
    "chapterId": "fi-4",
    "text": "Investment-grade credit analysis emphasizes:",
    "options": [
      "Equity story only",
      "Capacity to pay, covenants, and seniority",
      "Only technical charts",
      "Dividend cuts alone"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "IG analysis focuses on repayment capacity and structure.",
    "topic": "fixed-income"
  },
  {
    "id": "q-246",
    "subjectId": "fixed-income",
    "chapterId": "fi-5",
    "text": "Barbell portfolio versus bullet typically has:",
    "options": [
      "Same key-rate exposures always",
      "More exposure to short and long extremes",
      "Zero duration",
      "Only floating rates"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Barbells weight extremes; bullets concentrate mid curve.",
    "topic": "fixed-income"
  },
  {
    "id": "q-247",
    "subjectId": "fixed-income",
    "chapterId": "fi-6",
    "text": "Accrued interest is paid by the buyer to the seller for:",
    "options": [
      "Future coupons only",
      "Coupon earned since last pay date",
      "Principal amortization",
      "Credit default"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Buyer compensates seller for accrued coupon.",
    "topic": "fixed-income"
  },
  {
    "id": "q-248",
    "subjectId": "derivatives",
    "chapterId": "der-1",
    "text": "A long put payoff at expiration is:",
    "options": [
      "max(ST - X, 0)",
      "max(X - ST, 0)",
      "ST - F0",
      "Always X"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Put payoff is max(strike - spot, 0).",
    "topic": "derivatives"
  },
  {
    "id": "q-249",
    "subjectId": "derivatives",
    "chapterId": "der-2",
    "text": "Basis in futures is typically:",
    "options": [
      "Related to futures versus spot",
      "Only option premium",
      "Repo rate alone",
      "Dividend yield squared"
    ],
    "correct": 0 as const,
    "difficulty": 2 as const,
    "explanation": "Basis relates futures and spot prices.",
    "topic": "derivatives"
  },
  {
    "id": "q-250",
    "subjectId": "derivatives",
    "chapterId": "der-3",
    "text": "American options differ from European by:",
    "options": [
      "Settlement currency only",
      "Early exercise right",
      "Underlying type always",
      "Margin method only"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Americans may be exercised early.",
    "topic": "derivatives"
  },
  {
    "id": "q-251",
    "subjectId": "derivatives",
    "chapterId": "der-4",
    "text": "A calendar spread typically involves:",
    "options": [
      "Same expiry different underlyings",
      "Options with different expiries",
      "Only futures versus spots",
      "Two stocks"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Calendar spreads trade time to expiration differences.",
    "topic": "derivatives"
  },
  {
    "id": "q-252",
    "subjectId": "derivatives",
    "chapterId": "der-5",
    "text": "Variation margin:",
    "options": [
      "Is paid once at initiation only",
      "Settles daily mark-to-market gains and losses",
      "Replaces initial margin forever",
      "Is an option premium"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Variation margin covers daily mark-to-market.",
    "topic": "derivatives"
  },
  {
    "id": "q-253",
    "subjectId": "derivatives",
    "chapterId": "der-1",
    "text": "Rho measures sensitivity to:",
    "options": [
      "Volatility",
      "Interest rates",
      "Spot price",
      "Time decay"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Rho is rate sensitivity.",
    "topic": "derivatives"
  },
  {
    "id": "q-254",
    "subjectId": "derivatives",
    "chapterId": "der-2",
    "text": "A payer swaption gives the right to:",
    "options": [
      "Receive fixed",
      "Enter a swap paying fixed",
      "Cancel equity options",
      "Buy bonds only"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Payer swaption: option to pay fixed.",
    "topic": "derivatives"
  },
  {
    "id": "q-255",
    "subjectId": "derivatives",
    "chapterId": "der-3",
    "text": "Contango describes a curve where:",
    "options": [
      "Deferred futures below spot",
      "Deferred futures above near-term or spot in typical terminology",
      "Options are free",
      "Skew is flat"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Contango is an upward-sloping forward curve.",
    "topic": "derivatives"
  },
  {
    "id": "q-256",
    "subjectId": "derivatives",
    "chapterId": "der-4",
    "text": "Intrinsic value of a call is:",
    "options": [
      "max(ST - X, 0)",
      "Time value",
      "Vega",
      "Strike only"
    ],
    "correct": 0 as const,
    "difficulty": 3 as const,
    "explanation": "Call intrinsic is max(spot - strike, 0).",
    "topic": "derivatives"
  },
  {
    "id": "q-257",
    "subjectId": "derivatives",
    "chapterId": "der-5",
    "text": "Clearinghouses in futures markets primarily:",
    "options": [
      "Set fiscal policy",
      "Novate and guarantee trades between parties",
      "Issue corporate bonds",
      "Manage mutual funds"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "CCPs clear and mutualize counterparty risk.",
    "topic": "derivatives"
  },
  {
    "id": "q-258",
    "subjectId": "derivatives",
    "chapterId": "der-1",
    "text": "Theta is usually negative for long options because:",
    "options": [
      "Rates always fall",
      "Time decay erodes option value, all else equal",
      "Delta is zero",
      "Spot cannot move"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Long options typically lose value as expiry approaches.",
    "topic": "derivatives"
  },
  {
    "id": "q-259",
    "subjectId": "derivatives",
    "chapterId": "der-2",
    "text": "A reverse cash-and-carry trade is attractive when futures are:",
    "options": [
      "Rich versus fair value",
      "Cheap versus fair value",
      "Exactly fair always",
      "Unrelated to spot"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "If futures are underpriced, reverse cash-and-carry can apply.",
    "topic": "derivatives"
  },
  {
    "id": "q-260",
    "subjectId": "derivatives",
    "chapterId": "der-3",
    "text": "Notional principal in an IRS:",
    "options": [
      "Changes hands each period always",
      "Is reference amount for interest calculations",
      "Equals option premium",
      "Is equity par"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Notional is the calculation base.",
    "topic": "derivatives"
  },
  {
    "id": "q-261",
    "subjectId": "derivatives",
    "chapterId": "der-4",
    "text": "Delta hedging a long call involves:",
    "options": [
      "Buying delta shares",
      "Shorting roughly delta shares of the underlying",
      "Shorting puts only",
      "Ignoring spot"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Long call is long delta; hedge by shorting delta shares.",
    "topic": "derivatives"
  },
  {
    "id": "q-262",
    "subjectId": "derivatives",
    "chapterId": "der-5",
    "text": "Credit default swap protection buyer:",
    "options": [
      "Sells insurance",
      "Pays premium and receives protection on credit event",
      "Issues the bond",
      "Must hold the bond always"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Buyer pays spread for default protection.",
    "topic": "derivatives"
  },
  {
    "id": "q-263",
    "subjectId": "derivatives",
    "chapterId": "der-1",
    "text": "Synthetic long forward via options uses:",
    "options": [
      "Long put + short call",
      "Long call + short put",
      "Two short puts",
      "Only cash"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Call minus put synthesizes forward exposure.",
    "topic": "derivatives"
  },
  {
    "id": "q-264",
    "subjectId": "derivatives",
    "chapterId": "der-2",
    "text": "Open interest counts:",
    "options": [
      "Daily volume only",
      "Outstanding derivative contracts not yet closed",
      "Broker headcount",
      "Margin calls"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Open interest is outstanding uncleared positions.",
    "topic": "derivatives"
  },
  {
    "id": "q-265",
    "subjectId": "derivatives",
    "chapterId": "der-3",
    "text": "Implied vol is the volatility input that:",
    "options": [
      "Equals historical vol always",
      "Equates model price to market option price",
      "Ignores market prices",
      "Is set by accountants"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "IV is backed out from market premiums.",
    "topic": "derivatives"
  },
  {
    "id": "q-266",
    "subjectId": "alt-investments",
    "chapterId": "alt-1",
    "text": "J-curve in private equity describes:",
    "options": [
      "Linear coupon growth",
      "Early negative returns then later positive as investments mature",
      "Constant IRR",
      "Public market beta only"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "PE often shows early losses then gains — the J-curve.",
    "topic": "alt-investments"
  },
  {
    "id": "q-267",
    "subjectId": "alt-investments",
    "chapterId": "alt-2",
    "text": "Side pockets in hedge funds:",
    "options": [
      "Increase daily liquidity for all assets",
      "Segregate illiquid assets from the main portfolio",
      "Eliminate gates",
      "Guarantee redemptions"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Side pockets isolate illiquid positions.",
    "topic": "alt-investments"
  },
  {
    "id": "q-268",
    "subjectId": "alt-investments",
    "chapterId": "alt-3",
    "text": "Commodity roll return is earned from:",
    "options": [
      "Only spot appreciation",
      "Rolling futures positions along the curve",
      "Management fees",
      "Stock dividends"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Roll yield comes from rolling futures.",
    "topic": "alt-investments"
  },
  {
    "id": "q-269",
    "subjectId": "alt-investments",
    "chapterId": "alt-4",
    "text": "Dry powder refers to:",
    "options": [
      "Invested NAV only",
      "Committed but undeployed capital",
      "Carried interest paid",
      "Audit cash"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Dry powder is uncalled committed capital.",
    "topic": "alt-investments"
  },
  {
    "id": "q-270",
    "subjectId": "alt-investments",
    "chapterId": "alt-5",
    "text": "Real estate cap rate approximates:",
    "options": [
      "NOI / property value",
      "Debt / equity",
      "IRR forever",
      "Vacancy only"
    ],
    "correct": 0 as const,
    "difficulty": 2 as const,
    "explanation": "Cap rate is approximately NOI divided by value.",
    "topic": "alt-investments"
  },
  {
    "id": "q-271",
    "subjectId": "alt-investments",
    "chapterId": "alt-6",
    "text": "Clawback provisions can require GPs to:",
    "options": [
      "Raise management fees",
      "Return excess carry if later deals underperform",
      "Fire LPs",
      "Ignore hurdles"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Clawbacks reclaim over-distributed carry.",
    "topic": "alt-investments"
  },
  {
    "id": "q-272",
    "subjectId": "alt-investments",
    "chapterId": "alt-7",
    "text": "Farmland returns may include:",
    "options": [
      "Only FX",
      "Income from crops or leases and land appreciation",
      "Guaranteed LIBOR",
      "Option theta"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Farmland offers income plus land value changes.",
    "topic": "alt-investments"
  },
  {
    "id": "q-273",
    "subjectId": "alt-investments",
    "chapterId": "alt-1",
    "text": "High-water mark means incentive fees apply to:",
    "options": [
      "All gains every year regardless of past losses",
      "Profits above the previous peak NAV",
      "Management fees only",
      "Committed capital solely"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Fees apply on new profits above the prior high.",
    "topic": "alt-investments"
  },
  {
    "id": "q-274",
    "subjectId": "alt-investments",
    "chapterId": "alt-2",
    "text": "Secondaries markets in PE allow:",
    "options": [
      "Only IPOs",
      "LP interests to be sold before fund end",
      "Unlimited daily NAV for all funds",
      "Zero discounts"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Secondaries transfer LP stakes.",
    "topic": "alt-investments"
  },
  {
    "id": "q-275",
    "subjectId": "alt-investments",
    "chapterId": "alt-3",
    "text": "Infrastructure brownfield projects are:",
    "options": [
      "Brand new builds",
      "Existing operating assets",
      "Only venture startups",
      "Pure crypto"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Brownfield means already operating assets.",
    "topic": "alt-investments"
  },
  {
    "id": "q-276",
    "subjectId": "alt-investments",
    "chapterId": "alt-4",
    "text": "Contango in commodity futures can produce:",
    "options": [
      "Always positive roll",
      "Negative roll yield when rolling up the curve",
      "Zero basis always",
      "Equity-like dividends"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Rolling in contango can hurt returns.",
    "topic": "alt-investments"
  },
  {
    "id": "q-277",
    "subjectId": "alt-investments",
    "chapterId": "alt-5",
    "text": "Hurdle rate in PE is:",
    "options": [
      "Maximum leverage",
      "Minimum return before carry is paid",
      "Audit fee",
      "Marketing budget"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Preferred return before GP carry.",
    "topic": "alt-investments"
  },
  {
    "id": "q-278",
    "subjectId": "alt-investments",
    "chapterId": "alt-6",
    "text": "Timberland value drivers include:",
    "options": [
      "Only urban rents",
      "Biological growth, timber prices, and land value",
      "Software ARR",
      "Deposit betas"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Timber grows biologically and has price and land exposure.",
    "topic": "alt-investments"
  },
  {
    "id": "q-279",
    "subjectId": "alt-investments",
    "chapterId": "alt-7",
    "text": "Gate provisions allow funds to:",
    "options": [
      "Ignore all laws",
      "Limit redemptions in stressed periods",
      "Guarantee liquidity",
      "Eliminate lockups forever"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Gates restrict outflow pace.",
    "topic": "alt-investments"
  },
  {
    "id": "q-280",
    "subjectId": "alt-investments",
    "chapterId": "alt-1",
    "text": "Co-investments let LPs:",
    "options": [
      "Avoid all fees always",
      "Invest directly alongside the GP in deals",
      "Replace the GP",
      "Force public listing"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Co-invests participate deal-by-deal with the GP.",
    "topic": "alt-investments"
  },
  {
    "id": "q-281",
    "subjectId": "alt-investments",
    "chapterId": "alt-2",
    "text": "Blockchain settlement risk includes:",
    "options": [
      "Only inflation",
      "Key loss, forks, and smart-contract failures",
      "Duration alone",
      "Prepayment only"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Digital asset operational and tech risks are distinctive.",
    "topic": "alt-investments"
  },
  {
    "id": "q-282",
    "subjectId": "alt-investments",
    "chapterId": "alt-3",
    "text": "Vintage year diversification in PE spreads:",
    "options": [
      "Only public beta",
      "Commitment timing across cycles",
      "Currency solely",
      "Managers ages"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Vintages diversify entry-cycle exposure.",
    "topic": "alt-investments"
  },
  {
    "id": "q-283",
    "subjectId": "alt-investments",
    "chapterId": "alt-4",
    "text": "Mezzanine debt sits:",
    "options": [
      "Above senior secured always",
      "Between senior debt and equity in priority",
      "As common equity",
      "As cash"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Mezz is junior credit above equity.",
    "topic": "alt-investments"
  },
  {
    "id": "q-284",
    "subjectId": "portfolio",
    "chapterId": "pm-1",
    "text": "Strategic asset allocation sets:",
    "options": [
      "Daily tactical bets only",
      "Long-term target weights aligned to objectives",
      "Only security selection",
      "Brokerage schedule"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "SAA is the long-horizon policy mix.",
    "topic": "portfolio"
  },
  {
    "id": "q-285",
    "subjectId": "portfolio",
    "chapterId": "pm-2",
    "text": "Tactical asset allocation seeks to:",
    "options": [
      "Ignore valuations",
      "Over/underweight versus policy based on short-term views",
      "Eliminate rebalancing",
      "Set IPS legal text"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "TAA tilts around the strategic mix.",
    "topic": "portfolio"
  },
  {
    "id": "q-286",
    "subjectId": "portfolio",
    "chapterId": "pm-3",
    "text": "Information ratio equals:",
    "options": [
      "Active return / tracking error",
      "Sharpe times beta",
      "Sortino without downside",
      "Treynor times sigma"
    ],
    "correct": 0 as const,
    "difficulty": 3 as const,
    "explanation": "IR equals active return divided by tracking error.",
    "topic": "portfolio"
  },
  {
    "id": "q-287",
    "subjectId": "portfolio",
    "chapterId": "pm-4",
    "text": "Risk-free asset on the CAPM graph is where:",
    "options": [
      "Sigma equals market sigma",
      "Sigma equals 0 on the axis",
      "Beta is undefined",
      "Correlation is -1 always"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Rf sits at zero volatility.",
    "topic": "portfolio"
  },
  {
    "id": "q-288",
    "subjectId": "portfolio",
    "chapterId": "pm-5",
    "text": "Mental accounting leads investors to:",
    "options": [
      "Integrate all wealth rationally",
      "Treat money in separate buckets inconsistently",
      "Maximize utility always",
      "Ignore labels"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Separate mental accounts distort decisions.",
    "topic": "portfolio"
  },
  {
    "id": "q-289",
    "subjectId": "portfolio",
    "chapterId": "pm-6",
    "text": "Core-satellite approaches combine:",
    "options": [
      "Only passive",
      "A diversified core with active satellite bets",
      "Only futures",
      "No benchmarks"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Core holds broad exposure; satellites seek alpha.",
    "topic": "portfolio"
  },
  {
    "id": "q-290",
    "subjectId": "portfolio",
    "chapterId": "pm-1",
    "text": "Liquidity constraint in an IPS may limit:",
    "options": [
      "Return objectives wording only",
      "Allocations to illiquid alternatives",
      "Risk-free rate",
      "Benchmark choice solely"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Liquidity needs constrain illiquid holdings.",
    "topic": "portfolio"
  },
  {
    "id": "q-291",
    "subjectId": "portfolio",
    "chapterId": "pm-2",
    "text": "M-squared measure compares:",
    "options": [
      "Raw returns only",
      "Risk-adjusted performance versus market on same volatility scale",
      "Duration gaps",
      "Skew only"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "M-squared rescales Sharpe-like performance.",
    "topic": "portfolio"
  },
  {
    "id": "q-292",
    "subjectId": "portfolio",
    "chapterId": "pm-3",
    "text": "Two-fund separation implies risky investors hold:",
    "options": [
      "Unique stocks only",
      "A combination of the tangency portfolio and risk-free asset",
      "Only the risk-free asset",
      "Arbitrary undiversified bets"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Separation mixes tangency and Rf.",
    "topic": "portfolio"
  },
  {
    "id": "q-293",
    "subjectId": "portfolio",
    "chapterId": "pm-4",
    "text": "Confirmation bias causes investors to:",
    "options": [
      "Seek disconfirming evidence",
      "Overweight information that supports prior views",
      "Update Bayesian priors optimally",
      "Ignore all news"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "People favor confirming evidence.",
    "topic": "portfolio"
  },
  {
    "id": "q-294",
    "subjectId": "portfolio",
    "chapterId": "pm-5",
    "text": "Relative risk objectives are often expressed versus:",
    "options": [
      "Absolute cash only",
      "A benchmark",
      "Random walk with no reference",
      "Peer anecdotes only"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Relative risk is versus a stated benchmark.",
    "topic": "portfolio"
  },
  {
    "id": "q-295",
    "subjectId": "portfolio",
    "chapterId": "pm-6",
    "text": "Value at Risk estimates:",
    "options": [
      "Exact worst loss always",
      "A loss threshold not exceeded with a stated probability over a horizon",
      "Only average loss",
      "Volatility of Rf"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "VaR is a probabilistic loss quantile.",
    "topic": "portfolio"
  },
  {
    "id": "q-296",
    "subjectId": "portfolio",
    "chapterId": "pm-1",
    "text": "Rebalancing corridor approaches trade when weights:",
    "options": [
      "Never drift",
      "Breach preset bands around targets",
      "Hit exact daily targets only",
      "Ignore transaction costs always"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "Corridors trigger trades outside bands.",
    "topic": "portfolio"
  },
  {
    "id": "q-297",
    "subjectId": "portfolio",
    "chapterId": "pm-2",
    "text": "Sortino ratio uses:",
    "options": [
      "Total volatility",
      "Downside deviation in the denominator",
      "Beta only",
      "Skewness alone"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Sortino penalizes downside volatility.",
    "topic": "portfolio"
  },
  {
    "id": "q-298",
    "subjectId": "portfolio",
    "chapterId": "pm-3",
    "text": "Capital market line plots expected return against:",
    "options": [
      "Beta",
      "Total risk for efficient portfolios combining Rf and tangency",
      "Idiosyncratic risk only",
      "P/E"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "CML uses total risk for efficient combinations.",
    "topic": "portfolio"
  },
  {
    "id": "q-299",
    "subjectId": "portfolio",
    "chapterId": "pm-4",
    "text": "Security market line relates expected return to:",
    "options": [
      "Total sigma",
      "Beta",
      "Skew",
      "Liquidity solely"
    ],
    "correct": 1 as const,
    "difficulty": 1 as const,
    "explanation": "SML is expected return versus beta.",
    "topic": "portfolio"
  },
  {
    "id": "q-300",
    "subjectId": "portfolio",
    "chapterId": "pm-5",
    "text": "Regret aversion may cause investors to:",
    "options": [
      "Trade optimally",
      "Avoid actions that could produce emotional regret",
      "Maximize taxes",
      "Ignore benchmarks"
    ],
    "correct": 1 as const,
    "difficulty": 2 as const,
    "explanation": "Fear of regret distorts choices.",
    "topic": "portfolio"
  },
  {
    "id": "q-301",
    "subjectId": "portfolio",
    "chapterId": "pm-6",
    "text": "Portfolio planning process typically ends with:",
    "options": [
      "Ignoring feedback",
      "Monitoring and rebalancing against the IPS",
      "Deleting the IPS",
      "Only tax-lot harvesting without review"
    ],
    "correct": 1 as const,
    "difficulty": 3 as const,
    "explanation": "Ongoing monitoring closes the loop.",
    "topic": "portfolio"
  }
];

export const SEEDED_QUESTIONS: Question[] = [...BASE_QUESTIONS, ...EXTRA_QUESTIONS];

/** @deprecated Prefer getAllQuestions() so admin custom items are included. */
export const QUESTIONS: Question[] = SEEDED_QUESTIONS;

function readCustom(): Question[] {
  return getCachedCustomQuestions();
}

/** Seeded bank + admin custom overlays (custom id wins). */
export function getAllQuestions(): Question[] {
  const custom = readCustom();
  if (!custom.length) return SEEDED_QUESTIONS;
  const map = new Map<string, Question>();
  for (const q of SEEDED_QUESTIONS) map.set(q.id, q);
  for (const q of custom) map.set(q.id, q);
  return [...map.values()];
}

export function getQuestion(id: string) {
  return getAllQuestions().find((q) => q.id === id);
}

export function questionsForChapters(chapterIds: string[]) {
  const set = new Set(chapterIds);
  return getAllQuestions().filter((q) => set.has(q.chapterId));
}

export function questionsForSubject(subjectId: SubjectId) {
  return getAllQuestions().filter((q) => q.subjectId === subjectId);
}

export function questionBankStats() {
  const bySubject: Record<string, number> = {};
  const all = getAllQuestions();
  for (const q of all) bySubject[q.subjectId] = (bySubject[q.subjectId] || 0) + 1;
  return {
    total: all.length,
    seeded: SEEDED_QUESTIONS.length,
    custom: readCustom().length,
    bySubject,
  };
}
