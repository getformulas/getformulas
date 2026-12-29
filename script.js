const directory = {
  Financial: "Mortgage|Loan|Auto Loan|Interest|Payment|Retirement|Amortization|Currency|Inflation|Finance|Mortgage Payoff|Income Tax|Compound Interest|Salary|401K|Interest Rate|Sales Tax|House Affordability|Savings|Rent|Marriage Tax|Estate Tax|Pension|Social Security|Annuity|Annuity Payout|Credit Card|Credit Card Payoff|Debt Payoff|Debt Consolidation|Repayment|Student Loan|College Cost|Simple Interest|CD|Bond|Mutual Fund|Roth IRA|IRA|RMD|VAT|Cash Back or Low Interest|Auto Lease|Depreciation|Average Return|Margin|Discount|Business Loan|Debt-to-Income Ratio|Real Estate|Take-Home Paycheck|Personal Loan|Boat Loan|Lease|Refinance|Budget|Rental Property|IRR|ROI|APR|FHA Loan|VA Mortgage|Home Equity Loan|HELOC|Down Payment|Rent vs Buy|Payback Period|Present Value|Future Value|Commission|UK Mortgage|Canadian Mortgage|Mortgage Amortization|Percent Off|EMI|GST",

  "Fitness & Health": "BMI|Calorie|Body Fat|BMR|Macro|Ideal Weight|Pregnancy|Pregnancy Weight Gain|Pregnancy Conception|Due Date|Pace|Carbohydrate|Lean Body Mass|Healthy Weight|Calories Burned|One Rep Max|Target Heart Rate|Protein|Fat Intake|TDEE|Ovulation|Conception|Period|GFR|Body Type|Body Surface Area|BAC|Army Body Fat|Anorexic BMI|Weight Watcher Points|Overweight",

  Math: "Scientific|Fraction|Percentage|Triangle|Volume|Standard Deviation|Random Number Generator|Number Sequence|Percent Error|Exponent|Binary|Hex|Half-Life|Quadratic Formula|Slope|Log|Area|Sample Size|Probability|Statistics|Mean Median Mode Range|Permutation and Combination|Z-score|Confidence Interval|Ratio|Distance|Circle|Surface Area|Pythagorean Theorem|Right Triangle|Root|Least Common Multiple|Greatest Common Factor|Factor|Rounding|Matrix|Scientific Notation|Big Number|Prime Factorization|Common Factor|Basic|Long Division|Average|P-value",

  "Date & Time": "Age|Date|Time|Hours|Time Card|Time Zone|Time Duration|Day Counter|Day of the Week|Sleep",

  Education: "GPA|Grade",

  "Construction & Engineering": "Concrete|Voltage Drop|BTU|Square Footage|Horsepower|Engine Horsepower|Stair|Resistor|Ohms Law|Electricity|Roofing|Tile|Mulch|Gravel|Tire Size",

  Converters: "Conversion|Height|Weight|Mass|Speed|Density|Fuel Cost|Gas Mileage|Mileage|Tip|Shoe Size Conversion|Bra Size|Molarity|Molecular Weight|Roman Numeral|Golf Handicap|Love|GDP|Wind Chill|Heat Index|Dew Point|Dice Roller",

  "Developer Utilities": "IP Subnet|Password Generator|Bandwidth|Base64 Encode Decode|URL Encode Decode",

  "For Your Site": "Mortgage for Your Site|Math for Your Site|Scientific for Your Site|Love for Your Site|Concrete for Your Site"
};

const tools = {};

function define(names, labels, explanation, fn) {
  names.split("|").forEach(name => {
    tools[name] = {
      labels: labels.split("|"),
      explanation,
      fn
    };
  });
}

function positive(...values) {
  if (values.some(v => v <= 0)) {
    throw Error("Values must be positive.");
  }
}

function nonnegative(...values) {
  if (values.some(v => v < 0)) {
    throw Error("Values cannot be negative.");
  }
}

function payment(principal, annualRate, months) {
  positive(principal, months);
  nonnegative(annualRate);

  if (!Number.isInteger(months)) {
    throw Error("Enter a whole number of payments.");
  }

  const r = annualRate / 1200;

  return r === 0
    ? principal / months
    : principal * r / -Math.expm1(-months * Math.log1p(r));
}

function loan(principal, rate, months) {
  const monthly = payment(principal, rate, months);

  return {
    "Monthly payment": monthly,
    "Total payments": monthly * months,
    "Total interest": monthly * months - principal
  };
}

define(
  "Mortgage|Loan|Auto Loan|Payment|Finance|EMI|Personal Loan|Business Loan|Boat Loan|Student Loan|FHA Loan|VA Mortgage|Home Equity Loan|Mortgage Amortization|Amortization",
  "Principal|Annual interest (%)|Number of monthly payments",
  "Fixed monthly payment = P × r / (1 − (1+r)^−n), where r is the monthly rate. Fees and taxes are excluded.",
  loan
);

define(
  "Mortgage Payoff|Debt Payoff|Credit Card Payoff|Credit Card|Repayment",
  "Balance|Annual interest (%)|Monthly payment",
  "Months = −ln(1 − monthly rate × balance / payment) / ln(1 + monthly rate).",
  (p, r, m) => {
    positive(p, m);
    nonnegative(r);

    const rate = r / 1200;

    if (m <= p * rate) {
      throw Error("Payment must exceed monthly interest.");
    }

    const n = rate
      ? -Math.log1p(-p * rate / m) / Math.log1p(rate)
      : p / m;

    return {
      "Estimated months": Math.ceil(n),
      "Approximate interest before final payment adjustment": m * n - p
    };
  }
);

define(
  "Interest|Simple Interest",
  "Principal|Annual rate (%)|Years",
  "Interest = principal × rate × years.",
  (p, r, y) => {
    nonnegative(p, r, y);

    return {
      Interest: p * r * y / 100,
      Total: p * (1 + r * y / 100)
    };
  }
);

define(
  "Compound Interest|Investment|CD|Mutual Fund|IRA|Roth IRA|401K|Future Value",
  "Starting balance|Annual rate (%)|Years|Compounds per year",
  "Future value = P × (1 + r / m)^(m × years). Excludes contributions and fees.",
  (p, r, y, m) => {
    nonnegative(p, y);
    positive(m);

    if (r <= -100 * m) {
      throw Error("Invalid rate.");
    }

    const f = p * (1 + r / 100 / m) ** (m * y);

    return {
      "Future value": f,
      Growth: f - p
    };
  }
);

define(
  "Savings|Retirement|Pension|College Cost",
  "Starting amount|Monthly contribution|Annual rate (%)|Years",
  "Monthly compounding with deposits at the end of each month. Values are projections.",
  (p, c, r, y) => {
    nonnegative(p, c, r, y);

    const n = y * 12;
    const m = r / 1200;

    const f = p * (1 + m) ** n +
      c * (m ? Math.expm1(n * Math.log1p(m)) / m : n);

    return {
      "Projected value": f,
      Contributions: p + c * n,
      Growth: f - p - c * n
    };
  }
);

define(
  "Inflation",
  "Current cost|Annual inflation (%)|Years",
  "Future cost = current cost × (1 + inflation)^years.",
  (p, r, y) => {
    nonnegative(p, y);

    if (r <= -100) {
      throw Error("Rate must exceed −100%.");
    }

    return {
      "Future cost": p * (1 + r / 100) ** y
    };
  }
);

define(
  "Present Value",
  "Future amount|Annual discount (%)|Years",
  "Present value = future amount / (1 + rate)^years.",
  (f, r, y) => {
    nonnegative(f, y);

    if (r <= -100) {
      throw Error("Invalid rate.");
    }

    return {
      "Present value": f / (1 + r / 100) ** y
    };
  }
);

define(
  "ROI",
  "Initial value|Final value",
  "Return = (final − initial) / initial × 100.",
  (a, b) => {
    positive(a);
    nonnegative(b);

    return {
      "Return (%)": (b - a) / a * 100
    };
  }
);

define(
  "Margin",
  "Revenue|Cost",
  "Margin = (revenue − cost) / revenue × 100.",
  (r, c) => {
    positive(r);
    nonnegative(c);

    return {
      Profit: r - c,
      "Margin (%)": (r - c) / r * 100
    };
  }
);

define(
  "Discount|Percent Off",
  "Original price|Discount (%)",
  "Final price = original × (1 − discount / 100).",
  (p, r) => {
    nonnegative(p, r);

    if (r > 100) {
      throw Error("Discount cannot exceed 100%.");
    }

    return {
      Savings: p * r / 100,
      "Final price": p * (1 - r / 100)
    };
  }
);

define(
  "Sales Tax|VAT|GST",
  "Pre-tax amount|Tax rate (%)",
  "Tax = amount × rate / 100.",
  (p, r) => {
    nonnegative(p, r);

    return {
      Tax: p * r / 100,
      Total: p * (1 + r / 100)
    };
  }
);

define(
  "Commission|Tip",
  "Amount|Rate (%)",
  "Amount × rate / 100.",
  (p, r) => {
    nonnegative(p, r);

    return {
      "Calculated amount": p * r / 100
    };
  }
);

define(
  "Debt-to-Income Ratio",
  "Monthly debt payments|Gross monthly income",
  "DTI = debt payments / gross income × 100.",
  (d, i) => {
    nonnegative(d);
    positive(i);

    return {
      "DTI (%)": d / i * 100
    };
  }
);

define(
  "Down Payment",
  "Purchase price|Down payment (%)",
  "Down payment = price × percentage / 100.",
  (p, r) => {
    positive(p);
    nonnegative(r);

    if (r > 100) {
      throw Error("Invalid percentage.");
    }

    return {
      "Down payment": p * r / 100,
      Remaining: p * (1 - r / 100)
    };
  }
);

define(
  "Depreciation",
  "Original value|Residual value|Useful life (years)",
  "Straight-line depreciation = (cost − residual) / life.",
  (p, v, y) => {
    positive(y);
    nonnegative(p, v);

    if (v > p) {
      throw Error("Residual exceeds cost.");
    }

    return {
      "Annual depreciation": (p - v) / y
    };
  }
);

define(
  "Payback Period",
  "Initial investment|Annual net cash flow",
  "Simple payback = investment / annual cash flow.",
  (p, c) => {
    positive(p, c);

    return {
      Years: p / c
    };
  }
);

define(
  "Salary",
  "Hourly rate|Hours per week|Weeks per year",
  "Annual gross pay = hourly rate × hours × weeks.",
  (r, h, w) => {
    nonnegative(r, h, w);

    return {
      "Annual gross": r * h * w,
      "Monthly average": r * h * w / 12
    };
  }
);

define(
  "Take-Home Paycheck",
  "Gross pay|Total deductions",
  "Net pay = gross pay − deductions. Enter all deductions for the same period.",
  (g, d) => {
    nonnegative(g, d);

    return {
      "Net pay": g - d
    };
  }
);

define(
  "Budget|Rent",
  "Monthly income|Monthly expenses",
  "Balance = income − expenses.",
  (i, e) => {
    nonnegative(i, e);

    return {
      "Remaining balance": i - e
    };
  }
);

define(
  "Annuity|Annuity Payout",
  "Present balance|Annual rate (%)|Monthly payments",
  "End-of-month payout = balance × r / (1 − (1+r)^−n).",
  (p, r, n) => ({
    "Monthly payout": payment(p, r, n)
  })
);

define(
  "Interest Rate",
  "Interest earned|Principal|Years",
  "Simple annual rate = interest / principal / years × 100.",
  (i, p, y) => {
    positive(p, y);
    nonnegative(i);

    return {
      "Annual rate (%)": i / p / y * 100
    };
  }
);

define(
  "Average Return",
  "First period return (%)|Second period return (%)",
  "Arithmetic average = sum of returns / number of periods.",
  (a, b) => ({
    "Average return (%)": (a + b) / 2
  })
);

define(
  "BMI",
  "Weight (kg)|Height (cm)",
  "BMI = weight / height in metres squared. BMI is a screening measure.",
  (w, h) => {
    positive(w, h);

    return {
      BMI: w / (h / 100) ** 2
    };
  }
);

define(
  "Body Surface Area",
  "Weight (kg)|Height (cm)",
  "Mosteller estimate = √(height × weight / 3600).",
  (w, h) => {
    positive(w, h);

    return {
      "BSA (m²)": Math.sqrt(w * h / 3600)
    };
  }
);

define(
  "Pace",
  "Distance (km)|Time (minutes)",
  "Pace = time / distance.",
  (d, t) => {
    positive(d, t);

    return {
      "Minutes per km": t / d,
      "Speed (km/h)": d / t * 60
    };
  }
);

define(
  "One Rep Max",
  "Weight|Repetitions",
  "Epley estimate = weight × (1 + repetitions / 30).",
  (w, n) => {
    positive(w, n);

    if (n > 10 || !Number.isInteger(n)) {
      throw Error("Use 1–10 whole repetitions.");
    }

    return {
      "Estimated 1RM": n === 1 ? w : w * (1 + n / 30)
    };
  }
);

define(
  "Protein",
  "Daily calories|Protein percentage",
  "Protein grams = calories × percentage / 100 / 4.",
  (c, p) => {
    nonnegative(c, p);

    if (p > 100) throw Error("Invalid percentage.");

    return {
      "Protein (g)": c * p / 400
    };
  }
);

define(
  "Carbohydrate",
  "Daily calories|Carbohydrate percentage",
  "Carbohydrate grams = calories × percentage / 100 / 4.",
  (c, p) => {
    nonnegative(c, p);

    if (p > 100) throw Error("Invalid percentage.");

    return {
      "Carbohydrate (g)": c * p / 400
    };
  }
);

define(
  "Fat Intake",
  "Daily calories|Fat percentage",
  "Fat grams = calories × percentage / 100 / 9.",
  (c, p) => {
    nonnegative(c, p);

    if (p > 100) throw Error("Invalid percentage.");

    return {
      "Fat (g)": c * p / 900
    };
  }
);

define(
  "Percentage",
  "Percentage|Value",
  "Percentage of value = percentage × value / 100.",
  (p, v) => ({
    Result: p * v / 100
  })
);

define(
  "Percent Error",
  "Measured value|Reference value",
  "Absolute difference / absolute reference × 100.",
  (a, b) => {
    if (!b) throw Error("Reference cannot be zero.");

    return {
      "Error (%)": Math.abs((a - b) / b) * 100
    };
  }
);

define(
  "Exponent",
  "Base|Exponent",
  "Base raised to the exponent.",
  (a, b) => ({
    Result: a ** b
  })
);

define(
  "Root",
  "Number|Root degree",
  "Principal real root for a nonnegative number.",
  (a, b) => {
    positive(b);

    if (a < 0) {
      throw Error("Use a nonnegative number.");
    }

    return {
      Root: a ** (1 / b)
    };
  }
);

define(
  "Log",
  "Number|Base",
  "Logarithm = ln(number) / ln(base).",
  (a, b) => {
    positive(a, b);

    if (b === 1) {
      throw Error("Base cannot be 1.");
    }

    return {
      Logarithm: Math.log(a) / Math.log(b)
    };
  }
);

define(
  "Area|Square Footage",
  "Length|Width",
  "Rectangle area = length × width. Use the same units.",
  (a, b) => {
    nonnegative(a, b);

    return {
      "Area (square units)": a * b
    };
  }
);

define(
  "Triangle",
  "Base|Height",
  "Area = base × height / 2.",
  (a, b) => {
    nonnegative(a, b);

    return {
      Area: a * b / 2
    };
  }
);

define(
  "Volume|Concrete|Gravel|Mulch",
  "Length|Width|Depth",
  "Volume = length × width × depth. Use the same unit for all inputs.",
  (a, b, c) => {
    nonnegative(a, b, c);

    return {
      "Cubic units": a * b * c
    };
  }
);

define(
  "Circle",
  "Radius",
  "Area = πr²; circumference = 2πr.",
  r => {
    nonnegative(r);

    return {
      Area: Math.PI * r * r,
      Circumference: 2 * Math.PI * r
    };
  }
);

define(
  "Pythagorean Theorem|Right Triangle",
  "Leg a|Leg b",
  "Hypotenuse = √(a²+b²).",
  (a, b) => {
    positive(a, b);

    return {
      Hypotenuse: Math.hypot(a, b)
    };
  }
);

define(
  "Slope",
  "x1|y1|x2|y2",
  "Slope = (y2−y1)/(x2−x1).",
  (a, b, c, d) => {
    if (c === a) {
      throw Error("Vertical line has undefined slope.");
    }

    return {
      Slope: (d - b) / (c - a)
    };
  }
);

define(
  "Distance",
  "x1|y1|x2|y2",
  "Distance = √((x2−x1)²+(y2−y1)²).",
  (a, b, c, d) => ({
    Distance: Math.hypot(c - a, d - b)
  })
);

define(
  "Quadratic Formula",
  "a|b|c",
  "Roots = (−b ± √(b²−4ac)) / 2a.",
  (a, b, c) => {
    if (!a) throw Error("a cannot be zero.");

    const d = b * b - 4 * a * c;

    if (d < 0) {
      throw Error("No real roots.");
    }

    return {
      "Root 1": (-b + Math.sqrt(d)) / (2 * a),
      "Root 2": (-b - Math.sqrt(d)) / (2 * a)
    };
  }
);

define(
  "Half-Life",
  "Initial amount|Half-life|Elapsed time",
  "Remaining = initial × 0.5^(time / half-life).",
  (a, h, t) => {
    nonnegative(a, t);
    positive(h);

    return {
      Remaining: a * 0.5 ** (t / h)
    };
  }
);

define(
  "Ohms Law|Electricity",
  "Voltage|Resistance (ohms)",
  "Current = voltage / resistance; power = voltage × current.",
  (v, r) => {
    positive(r);

    return {
      "Current (A)": v / r,
      "Power (W)": v * v / r
    };
  }
);

define(
  "Density",
  "Mass|Volume",
  "Density = mass / volume.",
  (m, v) => {
    positive(v);
    nonnegative(m);

    return {
      Density: m / v
    };
  }
);

define(
  "Speed",
  "Distance|Time",
  "Speed = distance / time.",
  (d, t) => {
    nonnegative(d);
    positive(t);

    return {
      Speed: d / t
    };
  }
);

define(
  "Fuel Cost",
  "Distance|Fuel efficiency (distance per litre)|Price per litre",
  "Cost = distance / efficiency × price.",
  (d, e, p) => {
    nonnegative(d, p);
    positive(e);

    return {
      "Fuel cost": d / e * p
    };
  }
);

define(
  "Z-score",
  "Value|Mean|Standard deviation",
  "Z = (value − mean) / standard deviation.",
  (v, m, s) => {
    positive(s);

    return {
      "Z-score": (v - m) / s
    };
  }
);

define(
  "Probability",
  "Favourable outcomes|Total outcomes",
  "Probability = favourable / total for equally likely outcomes.",
  (a, b) => {
    positive(b);
    nonnegative(a);

    if (a > b) {
      throw Error("Favourable outcomes exceed total.");
    }

    return {
      "Probability (%)": a / b * 100
    };
  }
);

define(
  "GPA",
  "Total grade points earned|Total credits",
  "GPA = grade points / credits.",
  (p, c) => {
    positive(c);
    nonnegative(p);

    return {
      GPA: p / c
    };
  }
);

define(
  "House Affordability",
  "Monthly housing budget|Annual rate (%)|Months",
  "Loan supported by a principal-and-interest budget. Taxes and insurance are excluded.",
  (m, r, n) => {
    positive(m, n);
    nonnegative(r);

    const t = r / 1200;

    return {
      "Loan amount": t
        ? m * (-Math.expm1(-n * Math.log1p(t))) / t
        : m * n
    };
  }
);

define(
  "Refinance",
  "Closing costs|Monthly savings",
  "Break-even months = costs / monthly savings.",
  (c, s) => {
    nonnegative(c);
    positive(s);

    return {
      "Break-even months": c / s
    };
  }
);

define(
  "Cash Back or Low Interest",
  "Cash rebate|Monthly payment without rebate|Monthly payment with rebate|Months",
  "Compare total payment savings with the cash rebate. Other costs must be equal.",
  (c, a, b, n) => {
    nonnegative(c, a, b, n);

    return {
      "Payment savings": (a - b) * n,
      "Net advantage of rebate": c - (a - b) * n
    };
  }
);

define(
  "Real Estate|Rental Property",
  "Purchase price|Annual net operating income",
  "Capitalization rate = annual net operating income / purchase price × 100.",
  (p, i) => {
    positive(p);

    return {
      "Cap rate (%)": i / p * 100
    };
  }
);

define(
  "Currency",
  "Amount|Exchange rate (target per source)",
  "Converted amount = amount × manually supplied exchange rate. No live rates are fetched.",
  (a, r) => {
    nonnegative(a);
    positive(r);

    return {
      "Converted amount": a * r
    };
  }
);

define(
  "Bond",
  "Face value|Annual coupon rate (%)|Market price",
  "Annual coupon = face value × coupon rate. Current yield = coupon / market price.",
  (f, r, p) => {
    positive(f, p);
    nonnegative(r);

    return {
      "Annual coupon": f * r / 100,
      "Current yield (%)": f * r / p
    };
  }
);

define(
  "Ratio",
  "First value|Second value",
  "Ratio as first divided by second.",
  (a, b) => {
    if (!b) {
      throw Error("Second value cannot be zero.");
    }

    return {
      Ratio: a / b
    };
  }
);

define(
  "Rounding",
  "Number|Decimal places",
  "Round to the requested decimal places.",
  (a, b) => {
    if (!Number.isInteger(b) || b < 0 || b > 10) {
      throw Error("Choose 0–10 decimal places.");
    }

    return {
      Rounded: Number(a.toFixed(b))
    };
  }
);

const categoryRoot = document.getElementById("categories");
const search = document.getElementById("search");

function render() {
  categoryRoot.replaceChildren();

  let count = 0;
  const q = search.value.trim().toLowerCase();

  Object.entries(directory).forEach(([category, list]) => {
    const dateTools = ["Age", "Date", "Day Counter", "Day of the Week"];

const names = list.split("|").filter(name =>
  (Object.prototype.hasOwnProperty.call(tools, name) ||
   dateTools.includes(name)) &&
  name.toLowerCase().includes(q)
);

    if (!names.length) return;

    count += names.length;

    const section = document.createElement("section");
    section.className = "category";

    const heading = document.createElement("h3");
    heading.textContent = category;

    const grid = document.createElement("div");
    grid.className = "grid";

    names.forEach(name => {
      const button = document.createElement("button");

      button.className = "tool";
      button.type = "button";

      button.textContent =
        name.endsWith("Generator") || name.endsWith("Site")
          ? name
          : name + " Calculator";

      button.addEventListener("click", () => {
        openTool(name, category);
      });

      grid.append(button);
    });

    section.append(heading, grid);
    categoryRoot.append(section);
  });

  document.getElementById("empty").hidden = count > 0;
}

function openTool(name, category) {
  const workspace = document.getElementById("workspace");
  const form = document.getElementById("tool-form");
  const result = document.getElementById("result");
  const desc = document.getElementById("description");
  const formula = document.getElementById("formula");

  workspace.hidden = false;
  form.replaceChildren();
  result.textContent = "";

  document.getElementById("tool-title").textContent =
    name + " Calculator";

  if (["Age", "Date", "Day Counter", "Day of the Week"].includes(name)) {
    openDates(name, workspace, form, result, desc, formula);
    return;
  }

  const tool = tools[name];

  desc.textContent =
    category + " · Results are estimates. Use consistent units.";

  formula.textContent = tool ? tool.explanation : "";

  if (!tool) {
    desc.textContent =
      "This calculator is listed for future development. Its calculation module is not yet available.";
  } else {
    tool.labels.forEach((label, i) => {
      const l = document.createElement("label");

      l.textContent = label;
      l.htmlFor = "field" + i;

      const input = document.createElement("input");

      input.id = "field" + i;
      input.type = "number";
      input.step = "any";
      input.required = true;

      form.append(l, input);
    });

    const submit = document.createElement("button");

    submit.type = "submit";
    submit.textContent = "Calculate";

    const reset = document.createElement("button");

    reset.type = "reset";
    reset.textContent = "Reset";

    form.append(submit, reset);

    form.onsubmit = e => {
      e.preventDefault();

      const values = Array.from(
        form.querySelectorAll("input"),
        input => input.valueAsNumber
      );

      try {
        if (values.some(v => !Number.isFinite(v))) {
          throw Error("Enter valid numbers.");
        }

        const answer = tool.fn(...values);

        result.textContent = Object.entries(answer)
          .map(([key, value]) => {
            if (!Number.isFinite(value)) {
              throw Error("Result outside supported range.");
            }

            return key + ": " + value.toLocaleString(
              "en-US",
              { maximumFractionDigits: 4 }
            );
          })
          .join("\n");

      } catch (error) {
        result.textContent = error.message;
      }
    };

    form.onreset = () => {
      result.textContent = "";
    };
  }

  workspace.scrollIntoView({ behavior: "smooth" });
}

function openDates(
  name,
  workspace,
  form,
  result,
  desc,
  formula
) {
  desc.textContent = "Select calendar dates.";

  formula.textContent =
    "Dates are compared in UTC calendar days to avoid daylight-saving differences.";

  const count = name === "Day of the Week" ? 1 : 2;

  for (let i = 0; i < count; i++) {
    const label = document.createElement("label");

    label.textContent = i === 0
      ? (name === "Age" ? "Date of birth" : "Start date")
      : "End date";

    const input = document.createElement("input");

    input.type = "date";
    input.required = true;

    label.append(input);
    form.append(label);
  }

  const submit = document.createElement("button");

  submit.type = "submit";
  submit.textContent = "Calculate";

  const reset = document.createElement("button");

  reset.type = "reset";
  reset.textContent = "Reset";

  form.append(submit, reset);

  form.onsubmit = e => {
    e.preventDefault();

    const dates = Array.from(
      form.querySelectorAll("input"),
      input => new Date(input.value + "T00:00:00Z")
    );

    if (dates.some(d => !Number.isFinite(+d))) {
      result.textContent = "Enter valid dates.";
      return;
    }

    if (count === 1) {
      result.textContent = dates[0].toLocaleDateString(
        "en-US",
        {
          weekday: "long",
          timeZone: "UTC"
        }
      );

      return;
    }

    const [start, end] = dates;

    if (end < start) {
      result.textContent =
        "End date must be on or after start date.";

      return;
    }

    function addMonths(date, n) {
      const d = new Date(+date);
      const day = d.getUTCDate();

      d.setUTCDate(1);
      d.setUTCMonth(d.getUTCMonth() + n);

      const last = new Date(+d);

      last.setUTCMonth(last.getUTCMonth() + 1, 0);

      d.setUTCDate(
        Math.min(day, last.getUTCDate())
      );

      return d;
    }

    let months =
      (end.getUTCFullYear() - start.getUTCFullYear()) * 12 +
      end.getUTCMonth() - start.getUTCMonth();

    if (addMonths(start, months) > end) {
      months--;
    }

    const days = Math.round(
      (end - start) / 86400000
    );

    const remainder = Math.round(
      (end - addMonths(start, months)) / 86400000
    );

    result.textContent =
      Math.floor(months / 12) + " years, " +
      months % 12 + " months, " +
      remainder + " days\n" +
      "Total: " + days + " days (" +
      days * 24 + " hours)";
  };

  form.onreset = () => {
    result.textContent = "";
  };

  workspace.scrollIntoView({ behavior: "smooth" });
}

document.getElementById("back").onclick = () => {
  document.getElementById("workspace").hidden = true;

  document.getElementById("directory").scrollIntoView({
    behavior: "smooth"
  });
};

search.addEventListener("input", render);

render();
(function () {
  const toggle = document.getElementById("theme-toggle");
  if (!toggle) return;

  const root = document.documentElement;
  let saved = null;

  try {
    saved = localStorage.getItem("getformulas-theme");
  } catch {}

  function applyTheme(theme) {
    const dark = theme === "dark";

    root.dataset.theme = theme;
    toggle.textContent = dark ? "☀️" : "🌙";
    toggle.setAttribute(
      "aria-label",
      dark ? "Enable light mode" : "Enable dark mode"
    );
    toggle.setAttribute("aria-pressed", String(dark));
    toggle.title = dark ? "Light mode" : "Dark mode";
  }

  applyTheme(saved === "dark" ? "dark" : "light");

  toggle.addEventListener("click", function () {
    const theme = root.dataset.theme === "dark"
      ? "light"
      : "dark";

    applyTheme(theme);

    try {
      localStorage.setItem("getformulas-theme", theme);
    } catch {}
  });
})();
// Load after script.js. Uses its define(), positive() and nonnegative() helpers.
define("HELOC", "Drawn balance|Annual interest (%)",
  "Interest-only monthly payment = balance × annual rate / 1200. Principal remains due.",
  (p,r)=>{nonnegative(p,r); return {"Monthly interest only":p*r/1200,"Principal outstanding":p};});
define("Debt Consolidation", "Combined balance|Annual interest (%)|Months",
  "Fixed-rate consolidation payment, excluding fees.", loan);
define("UK Mortgage|Canadian Mortgage", "Principal|Annual nominal rate (%)|Months",
  "Illustrative monthly amortization using a monthly rate of annual rate / 12. Local compounding conventions may differ.", loan);
define("Rent vs Buy", "Monthly rent|Monthly ownership cost|Years",
  "Simple cash outlay comparison. Excludes appreciation, equity and transaction costs.",
  (r,o,y)=>{nonnegative(r,o,y);return {"Rent outlay":r*y*12,"Ownership outlay":o*y*12,"Difference":(o-r)*y*12};});
define("Lease|Auto Lease", "Capitalized cost|Residual value|Months|Money factor|Monthly tax",
  "Estimated payment = (cost − residual) / months + (cost + residual) × money factor + tax.",
  (c,v,n,f,t)=>{nonnegative(c,v,f,t);positive(n);if(v>c)throw Error("Residual exceeds cost.");return {"Monthly payment":(c-v)/n+(c+v)*f+t};});
define("APR", "Amount financed after upfront fees|Monthly payment|Number of payments",
  "Estimated nominal annual percentage rate from equal end-of-month payments. Actual disclosure rules vary.",
  (p,m,n)=>{
    positive(p,m,n);
    if(!Number.isInteger(n)||n>1200)throw Error("Enter 1–1200 whole payments.");
    if(m*n<p)throw Error("This estimate supports nonnegative rates.");
    const pv=r=>r===0?m*n:m*(-Math.expm1(-n*Math.log1p(r)))/r;
    let lo=0,hi=1;
    while(pv(hi)>p && hi<1024)hi*=2;
    if(pv(hi)>p)throw Error("Rate outside supported range.");
    for(let i=0;i<100;i++){const mid=(lo+hi)/2;if(pv(mid)>p)lo=mid;else hi=mid;}
    return {"Estimated APR (%)":(lo+hi)/2*1200};
  });
define("IRR", "Initial investment|Year 1 net cash flow|Year 2 net cash flow|Year 3 net cash flow",
  "Annual IRR for three nonnegative year-end cash flows. Solves NPV = 0.",
  (p,a,b,c)=>{
    positive(p);nonnegative(a,b,c);positive(a+b+c);
    const npv=r=>-p+a/(1+r)+b/(1+r)**2+c/(1+r)**3;
    let lo=-0.999999,hi=1;
    while(npv(hi)>0&&hi<1e8)hi=hi*2+1;
    if(npv(lo)<0||npv(hi)>0)throw Error("Rate outside supported range.");
    for(let i=0;i<120;i++){const mid=(lo+hi)/2;if(npv(mid)>0)lo=mid;else hi=mid;}
    return {"Annual IRR (%)":(lo+hi)*50};
  });
define("Income Tax|Marriage Tax|Estate Tax", "Taxable amount|Rate (%)",
  "Illustrative single-rate tax only. Enter an applicable effective rate. Progressive brackets, exemptions and local rules are excluded.",
  (p,r)=>{nonnegative(p,r);if(r>100)throw Error("Rate exceeds 100%.");return {"Illustrative tax":p*r/100};});
define("RMD", "Prior year end balance|Applicable distribution factor",
  "Illustrative required distribution = prior year-end balance / applicable IRS factor. Verify eligibility and the correct table independently.",
  (p,f)=>{nonnegative(p);positive(f);return {"Estimated distribution":p/f};});
define("Social Security", "Monthly benefit supplied by agency|Months of payments",
  "Total benefits at a constant monthly amount. Does not determine eligibility or benefit amount.",
  (p,n)=>{nonnegative(p,n);return {"Total benefits":p*n};});
define("BMR", "Weight (kg)|Height (cm)|Age (years)|Equation constant (5 or -161)",
  "Mifflin–St Jeor resting energy estimate = 10w + 6.25h − 5age + constant. Adult estimate.",
  (w,h,a,k)=>{positive(w,h,a);if(a<18||![5,-161].includes(k))throw Error("Use adult age and constant 5 or -161.");return {"Estimated kcal/day":10*w+6.25*h-5*a+k};});
define("TDEE", "Resting kcal per day|Activity multiplier",
  "Estimated total daily energy = resting energy × activity multiplier.",
  (b,m)=>{positive(b,m);return {"Estimated kcal/day":b*m};});
define("Macro", "Daily kcal|Protein %|Carbohydrate %|Fat %",
  "Protein and carbohydrate supply about 4 kcal/g, fat about 9 kcal/g.",
  (c,p,h,f)=>{positive(c);nonnegative(p,h,f);if(Math.abs(p+h+f-100)>0.01)throw Error("Percentages must total 100.");return {"Protein (g)":c*p/400,"Carbohydrate (g)":c*h/400,"Fat (g)":c*f/900};});
define("Calorie", "Protein grams|Carbohydrate grams|Fat grams",
  "Estimated energy = 4 × protein + 4 × carbohydrate + 9 × fat.",
  (p,c,f)=>{nonnegative(p,c,f);return {"Estimated kcal":4*p+4*c+9*f};});
define("Lean Body Mass|Body Fat", "Weight (kg)|Body fat (%)",
  "Lean mass = weight × (1 − body fat fraction). Body fat mass = weight × fraction.",
  (w,f)=>{positive(w);nonnegative(f);if(f>100)throw Error("Invalid percentage.");return {"Lean mass (kg)":w*(1-f/100),"Fat mass (kg)":w*f/100};});
define("Healthy Weight|Overweight", "Height (cm)|Weight (kg)",
  "Adult BMI screening and reference weight range for BMI 18.5–24.9. Individual health needs vary.",
  (h,w)=>{positive(h,w);const m=h/100;return {"BMI":w/m**2,"Reference lower kg":18.5*m*m,"Reference upper kg":24.9*m*m};});
define("Ideal Weight", "Height (cm)|Reference BMI",
  "Reference weight = chosen BMI × height in metres squared. This is not an individual treatment target.",
  (h,b)=>{positive(h,b);return {"Reference weight (kg)":b*(h/100)**2};});
define("Calories Burned", "MET value|Weight (kg)|Minutes",
  "Estimated gross kcal = MET × 3.5 × weight / 200 × minutes.",
  (m,w,t)=>{positive(m,w);nonnegative(t);return {"Estimated kcal":m*3.5*w/200*t};});
define("Target Heart Rate", "Age|Intensity (%)",
  "Rough estimate = (220 − age) × intensity. Individual maximum heart rate varies substantially.",
  (a,i)=>{positive(a,i);if(a>=220||i>100)throw Error("Invalid inputs.");return {"Estimated bpm":(220-a)*i/100};});
define("Scientific Notation", "Number",
  "Express a number in scientific notation. Result uses the JavaScript numeric range.",
  n=>{const e=n===0?0:Math.floor(Math.log10(Math.abs(n)));return {"Exponent":e,"Coefficient":n/10**e};});
define("Basic|Long Division|Fraction", "Numerator|Denominator",
  "Quotient = numerator / denominator.",
  (a,b)=>{if(!b)throw Error("Denominator cannot be zero.");return {"Quotient":a/b};});
define("Average", "First value|Second value|Third value",
  "Arithmetic mean of three values.",(a,b,c)=>({"Mean":(a+b+c)/3}));
define("Standard Deviation", "Value 1|Value 2|Value 3",
  "Sample standard deviation of three values.",
  (a,b,c)=>{const m=(a+b+c)/3;return {"Sample standard deviation":Math.sqrt(((a-m)**2+(b-m)**2+(c-m)**2)/2)};});
define("Statistics|Mean Median Mode Range", "Value 1|Value 2|Value 3",
  "Summary of three values. Mode is omitted when all values are distinct.",
  (a,b,c)=>{const v=[a,b,c].sort((x,y)=>x-y);const out={"Mean":(a+b+c)/3,"Median":v[1],"Range":v[2]-v[0]};if(a===b||a===c)out["Mode"]=a;else if(b===c)out["Mode"]=b;return out;});
define("Surface Area", "Cube side length",
  "Surface area of a cube = 6 × side².",a=>{positive(a);return {"Square units":6*a*a};});
define("Least Common Multiple|Greatest Common Factor|Common Factor", "Integer A|Integer B",
  "GCD uses Euclid's algorithm. LCM = |a × b| / GCD.",
  (a,b)=>{if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||(!a&&!b))throw Error("Enter safe integers, at least one nonzero.");let x=Math.abs(a),y=Math.abs(b);while(y){[x,y]=[y,x%y];}return {"GCD":x,"LCM":Math.abs(a/x*b)};});
define("Grade", "Marks obtained|Total marks",
  "Percentage = obtained / total × 100. Letter grades depend on your institution.",
  (a,b)=>{nonnegative(a);positive(b);if(a>b)throw Error("Marks exceed total.");return {"Percentage":a/b*100};});
define("Hours|Time Duration", "Hours|Minutes|Seconds",
  "Convert a duration into total seconds and decimal hours.",
  (h,m,s)=>{nonnegative(h,m,s);return {"Total seconds":3600*h+60*m+s,"Total hours":h+m/60+s/3600};});
define("Time Card", "Hours worked|Hourly rate",
  "Gross pay before deductions = hours × hourly rate.",
  (h,r)=>{nonnegative(h,r);return {"Gross pay":h*r};});
define("Voltage Drop", "Current (A)|One-way length (m)|Conductor area (mm²)|Resistivity (ohm mm²/m)",
  "DC two-conductor voltage drop = 2 × current × length × resistivity / area.",
  (i,l,a,r)=>{nonnegative(i,l,r);positive(a);return {"Voltage drop (V)":2*i*l*r/a};});
define("Horsepower|Engine Horsepower", "Power (kW)",
  "Mechanical horsepower = kW / 0.745699872.",
  k=>{nonnegative(k);return {"Mechanical hp":k/0.745699872};});
define("Resistor", "Voltage (V)|Current (A)",
  "Resistance = voltage / current.",(v,i)=>{positive(i);return {"Resistance (ohms)":v/i};});
define("Molarity", "Moles of solute|Solution volume (litres)",
  "Molarity = moles / litres.",(n,v)=>{nonnegative(n);positive(v);return {"mol/L":n/v};});
define("Molecular Weight", "Mass (g)|Moles",
  "Molar mass = mass / moles.",(m,n)=>{nonnegative(m);positive(n);return {"g/mol":m/n};});
define("Bandwidth", "Data transferred (MB)|Seconds",
  "Throughput in decimal Mbps = MB × 8 / seconds.",
  (d,t)=>{nonnegative(d);positive(t);return {"Mbps":d*8/t};});
define("Gas Mileage|Mileage", "Distance|Fuel used",
  "Fuel economy = distance / fuel used, in your chosen units.",
  (d,f)=>{nonnegative(d);positive(f);return {"Distance per fuel unit":d/f};});

// Refresh the directory after registering the additional modules.
render();
