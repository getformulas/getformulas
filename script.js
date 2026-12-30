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

// Formula Library — independent of the calculator directory.
// Paste this entire file at the end of script.js.
// It changes only the contents of section#formulas.
(() => {
  const groups = {
    "Excel": [
  [
    "SUM",
    "=SUM(number1,[number2],...)",
    "Adds numbers in a range.",
    "=SUM(A1:A10)",
    "Math & Trigonometry"
  ],
  [
    "AVERAGE",
    "=AVERAGE(number1,[number2],...)",
    "Finds the arithmetic average.",
    "=AVERAGE(A1:A10)",
    "Statistical"
  ],
  [
    "COUNT",
    "=COUNT(value1,[value2],...)",
    "Counts cells containing numbers.",
    "=COUNT(A1:A10)",
    "Statistical"
  ],
  [
    "COUNTA",
    "=COUNTA(value1,[value2],...)",
    "Counts nonempty cells.",
    "=COUNTA(A1:A10)",
    "Statistical"
  ],
  [
    "MAX",
    "=MAX(number1,[number2],...)",
    "Finds the largest number.",
    "=MAX(A1:A10)",
    "Statistical"
  ],
  [
    "MIN",
    "=MIN(number1,[number2],...)",
    "Finds the smallest number.",
    "=MIN(A1:A10)",
    "Statistical"
  ],
  [
    "ROUND",
    "=ROUND(number,num_digits)",
    "Returns 12.35.",
    "=ROUND(12.345,2)",
    "Math & Trigonometry"
  ],
  [
    "ROUNDUP",
    "=ROUNDUP(number,num_digits)",
    "Rounds away from zero.",
    "=ROUNDUP(12.341,2)",
    "Math & Trigonometry"
  ],
  [
    "ROUNDDOWN",
    "=ROUNDDOWN(number,num_digits)",
    "Rounds toward zero.",
    "=ROUNDDOWN(12.349,2)",
    "Math & Trigonometry"
  ],
  [
    "ABS",
    "=ABS(number)",
    "Returns 25.",
    "=ABS(-25)",
    "Math & Trigonometry"
  ],
  [
    "MOD",
    "=MOD(number,divisor)",
    "Returns the remainder, 1.",
    "=MOD(10,3)",
    "Math & Trigonometry"
  ],
  [
    "POWER",
    "=POWER(number,power)",
    "Returns 8.",
    "=POWER(2,3)",
    "Math & Trigonometry"
  ],
  [
    "SQRT",
    "=SQRT(number)",
    "Returns 9.",
    "=SQRT(81)",
    "Math & Trigonometry"
  ],
  [
    "SUMPRODUCT",
    "=SUMPRODUCT(array1,[array2],...)",
    "Multiplies matching values and adds the results.",
    "=SUMPRODUCT(A2:A5,B2:B5)",
    "Math & Trigonometry"
  ],
  [
    "SUMIF",
    "=SUMIF(range,criteria,[sum_range])",
    "Adds values in B when A says Paid.",
    "=SUMIF(A2:A10,\"Paid\",B2:B10)",
    "Math & Trigonometry"
  ],
  [
    "SUMIFS",
    "=SUMIFS(sum_range,criteria_range1,criteria1,...)",
    "Adds values meeting multiple conditions.",
    "=SUMIFS(C2:C20,A2:A20,\"Paid\",B2:B20,\"North\")",
    "Math & Trigonometry"
  ],
  [
    "COUNTIF",
    "=COUNTIF(range,criteria)",
    "Counts values of at least 50.",
    "=COUNTIF(A1:A10,\">=50\")",
    "Statistical"
  ],
  [
    "COUNTIFS",
    "=COUNTIFS(criteria_range1,criteria1,...)",
    "Counts rows meeting multiple conditions.",
    "=COUNTIFS(A2:A20,\"Paid\",B2:B20,\"North\")",
    "Statistical"
  ],
  [
    "AVERAGEIF",
    "=AVERAGEIF(range,criteria,[average_range])",
    "Averages positive numbers.",
    "=AVERAGEIF(A2:A10,\">0\")",
    "Statistical"
  ],
  [
    "AVERAGEIFS",
    "=AVERAGEIFS(average_range,criteria_range1,criteria1,...)",
    "Averages values meeting conditions.",
    "=AVERAGEIFS(C2:C20,A2:A20,\"North\")",
    "Statistical"
  ],
  [
    "IF",
    "=IF(test,value_if_true,value_if_false)",
    "Returns Pass when A1 is at least 50.",
    "=IF(A1>=50,\"Pass\",\"Fail\")",
    "Logical & Information"
  ],
  [
    "IFS",
    "=IFS(test1,result1,[test2,result2],...)",
    "Tests several conditions in order.",
    "=IFS(A1>=80,\"A\",A1>=60,\"B\",TRUE,\"C\")",
    "Logical & Information"
  ],
  [
    "AND",
    "=AND(logical1,[logical2],...)",
    "TRUE when every condition is true.",
    "=AND(A1>0,B1>0)",
    "Logical & Information"
  ],
  [
    "OR",
    "=OR(logical1,[logical2],...)",
    "TRUE when at least one condition is true.",
    "=OR(A1>0,B1>0)",
    "Logical & Information"
  ],
  [
    "NOT",
    "=NOT(logical)",
    "Reverses TRUE and FALSE.",
    "=NOT(A1>0)",
    "Logical & Information"
  ],
  [
    "XOR",
    "=XOR(logical1,[logical2],...)",
    "TRUE when an odd number of conditions are true.",
    "=XOR(A1>10,B1>10)",
    "Logical & Information"
  ],
  [
    "SWITCH",
    "=SWITCH(expression,value1,result1,...,[default])",
    "Matches a value to a result.",
    "=SWITCH(A1,1,\"Low\",2,\"Medium\",\"High\")",
    "Logical & Information"
  ],
  [
    "IFERROR",
    "=IFERROR(value,value_if_error)",
    "Shows a message if the calculation fails.",
    "=IFERROR(A1/B1,\"Check values\")",
    "Logical & Information"
  ],
  [
    "IFNA",
    "=IFNA(value,value_if_na)",
    "Replaces only an #N/A error.",
    "=IFNA(XLOOKUP(A1,D:D,E:E),\"Missing\")",
    "Logical & Information"
  ],
  [
    "ISBLANK",
    "=ISBLANK(value)",
    "Checks whether A1 is empty.",
    "=ISBLANK(A1)",
    "Logical & Information"
  ],
  [
    "ISNUMBER",
    "=ISNUMBER(value)",
    "Checks whether A1 contains a number.",
    "=ISNUMBER(A1)",
    "Logical & Information"
  ],
  [
    "ISTEXT",
    "=ISTEXT(value)",
    "Checks whether A1 contains text.",
    "=ISTEXT(A1)",
    "Logical & Information"
  ],
  [
    "ISERROR",
    "=ISERROR(value)",
    "Checks for any formula error.",
    "=ISERROR(A1/B1)",
    "Logical & Information"
  ],
  [
    "ISNA",
    "=ISNA(value)",
    "Checks specifically for #N/A.",
    "=ISNA(A1)",
    "Logical & Information"
  ],
  [
    "ISFORMULA",
    "=ISFORMULA(reference)",
    "Checks whether A1 contains a formula.",
    "=ISFORMULA(A1)",
    "Logical & Information"
  ],
  [
    "ISEVEN",
    "=ISEVEN(number)",
    "Returns TRUE.",
    "=ISEVEN(4)",
    "Logical & Information"
  ],
  [
    "ISODD",
    "=ISODD(number)",
    "Returns TRUE.",
    "=ISODD(5)",
    "Logical & Information"
  ],
  [
    "LET",
    "=LET(name,value,calculation)",
    "Names and reuses an intermediate value.",
    "=LET(x,A1*2,x+10)",
    "Logical & Information"
  ],
  [
    "LAMBDA",
    "=LAMBDA(parameter,calculation)",
    "Creates a custom calculation; this example returns 118.",
    "=LAMBDA(x,x*1.18)(100)",
    "Logical & Information"
  ],
  [
    "XLOOKUP",
    "=XLOOKUP(lookup_value,lookup_array,return_array,[if_not_found])",
    "Finds E2 in A and returns its matching B value.",
    "=XLOOKUP(E2,A2:A20,B2:B20,\"Not found\")",
    "Lookup & Reference"
  ],
  [
    "VLOOKUP",
    "=VLOOKUP(lookup_value,table_array,col_index_num,[range_lookup])",
    "Looks down the first column of a table.",
    "=VLOOKUP(E2,A2:C20,3,FALSE)",
    "Lookup & Reference"
  ],
  [
    "HLOOKUP",
    "=HLOOKUP(lookup_value,table_array,row_index_num,[range_lookup])",
    "Looks across the top row of a table.",
    "=HLOOKUP(B1,A1:F5,3,FALSE)",
    "Lookup & Reference"
  ],
  [
    "INDEX",
    "=INDEX(array,row_num,[column_num])",
    "Returns the value at row 3, column 2.",
    "=INDEX(A2:C10,3,2)",
    "Lookup & Reference"
  ],
  [
    "MATCH",
    "=MATCH(lookup_value,lookup_array,[match_type])",
    "Returns an exact-match position.",
    "=MATCH(E2,A2:A20,0)",
    "Lookup & Reference"
  ],
  [
    "XMATCH",
    "=XMATCH(lookup_value,lookup_array,[match_mode])",
    "Finds the position of Apple.",
    "=XMATCH(\"Apple\",A1:A10,0)",
    "Lookup & Reference"
  ],
  [
    "CHOOSE",
    "=CHOOSE(index_num,value1,[value2],...)",
    "Returns Blue.",
    "=CHOOSE(2,\"Red\",\"Blue\",\"Green\")",
    "Lookup & Reference"
  ],
  [
    "OFFSET",
    "=OFFSET(reference,rows,cols,[height],[width])",
    "Shifts a reference down two rows and right one column.",
    "=OFFSET(A1,2,1)",
    "Lookup & Reference"
  ],
  [
    "INDIRECT",
    "=INDIRECT(ref_text)",
    "Turns text into a cell reference.",
    "=INDIRECT(\"A\"&B1)",
    "Lookup & Reference"
  ],
  [
    "ADDRESS",
    "=ADDRESS(row_num,column_num,[abs_num])",
    "Returns $B$3.",
    "=ADDRESS(3,2)",
    "Lookup & Reference"
  ],
  [
    "ROW",
    "=ROW([reference])",
    "Returns 5.",
    "=ROW(C5)",
    "Lookup & Reference"
  ],
  [
    "COLUMN",
    "=COLUMN([reference])",
    "Returns 3.",
    "=COLUMN(C5)",
    "Lookup & Reference"
  ],
  [
    "ROWS",
    "=ROWS(array)",
    "Returns 20.",
    "=ROWS(A1:A20)",
    "Lookup & Reference"
  ],
  [
    "COLUMNS",
    "=COLUMNS(array)",
    "Returns 5.",
    "=COLUMNS(A1:E1)",
    "Lookup & Reference"
  ],
  [
    "FORMULATEXT",
    "=FORMULATEXT(reference)",
    "Displays the formula stored in B2.",
    "=FORMULATEXT(B2)",
    "Lookup & Reference"
  ],
  [
    "HYPERLINK",
    "=HYPERLINK(link_location,[friendly_name])",
    "Creates a clickable link.",
    "=HYPERLINK(\"https://example.com\",\"Visit Site\")",
    "Lookup & Reference"
  ],
  [
    "FILTER",
    "=FILTER(array,include,[if_empty])",
    "Returns rows whose status is Paid.",
    "=FILTER(A2:B20,B2:B20=\"Paid\")",
    "Dynamic Arrays"
  ],
  [
    "UNIQUE",
    "=UNIQUE(array,[by_col],[exactly_once])",
    "Returns distinct values.",
    "=UNIQUE(A2:A20)",
    "Dynamic Arrays"
  ],
  [
    "SORT",
    "=SORT(array,[sort_index],[sort_order],[by_col])",
    "Sorts by column 2, largest first.",
    "=SORT(A2:B20,2,-1)",
    "Dynamic Arrays"
  ],
  [
    "SORTBY",
    "=SORTBY(array,by_array1,[sort_order1],...)",
    "Sorts using another range.",
    "=SORTBY(A2:B10,B2:B10,-1)",
    "Dynamic Arrays"
  ],
  [
    "SEQUENCE",
    "=SEQUENCE(rows,[columns],[start],[step])",
    "Generates numbers 1 through 10.",
    "=SEQUENCE(10,1,1,1)",
    "Dynamic Arrays"
  ],
  [
    "RANDARRAY",
    "=RANDARRAY([rows],[columns],[min],[max],[whole_number])",
    "Generates random whole numbers in a 5 by 2 array.",
    "=RANDARRAY(5,2,1,100,TRUE)",
    "Dynamic Arrays"
  ],
  [
    "VSTACK",
    "=VSTACK(array1,[array2],...)",
    "Stacks ranges vertically.",
    "=VSTACK(A2:C5,E2:G5)",
    "Dynamic Arrays"
  ],
  [
    "HSTACK",
    "=HSTACK(array1,[array2],...)",
    "Places ranges side by side.",
    "=HSTACK(A2:B5,D2:E5)",
    "Dynamic Arrays"
  ],
  [
    "TOROW",
    "=TOROW(array,[ignore])",
    "Flattens a range into one row.",
    "=TOROW(A1:C3,1)",
    "Dynamic Arrays"
  ],
  [
    "TOCOL",
    "=TOCOL(array,[ignore])",
    "Flattens a range into one column.",
    "=TOCOL(A1:C3,1)",
    "Dynamic Arrays"
  ],
  [
    "WRAPROWS",
    "=WRAPROWS(vector,wrap_count,[pad_with])",
    "Wraps a list into rows of three.",
    "=WRAPROWS(A1:A9,3)",
    "Dynamic Arrays"
  ],
  [
    "WRAPCOLS",
    "=WRAPCOLS(vector,wrap_count,[pad_with])",
    "Wraps a list into columns of three.",
    "=WRAPCOLS(A1:A9,3)",
    "Dynamic Arrays"
  ],
  [
    "TAKE",
    "=TAKE(array,rows,[columns])",
    "Returns the first three rows.",
    "=TAKE(A1:C10,3)",
    "Dynamic Arrays"
  ],
  [
    "DROP",
    "=DROP(array,rows,[columns])",
    "Removes the first row.",
    "=DROP(A1:C10,1)",
    "Dynamic Arrays"
  ],
  [
    "CHOOSEROWS",
    "=CHOOSEROWS(array,row_num1,...)",
    "Returns selected rows.",
    "=CHOOSEROWS(A1:C10,1,5,10)",
    "Dynamic Arrays"
  ],
  [
    "CHOOSECOLS",
    "=CHOOSECOLS(array,col_num1,...)",
    "Returns selected columns.",
    "=CHOOSECOLS(A1:E10,1,3)",
    "Dynamic Arrays"
  ],
  [
    "EXPAND",
    "=EXPAND(array,rows,[columns],[pad_with])",
    "Expands a range and fills extra cells with dashes.",
    "=EXPAND(A1:B2,4,4,\"-\")",
    "Dynamic Arrays"
  ],
  [
    "LEFT",
    "=LEFT(text,[num_chars])",
    "Returns Ex.",
    "=LEFT(\"Excel\",2)",
    "Text"
  ],
  [
    "RIGHT",
    "=RIGHT(text,[num_chars])",
    "Returns el.",
    "=RIGHT(\"Excel\",2)",
    "Text"
  ],
  [
    "MID",
    "=MID(text,start_num,num_chars)",
    "Returns xce.",
    "=MID(\"Excel\",2,3)",
    "Text"
  ],
  [
    "LEN",
    "=LEN(text)",
    "Returns 5.",
    "=LEN(\"Excel\")",
    "Text"
  ],
  [
    "TRIM",
    "=TRIM(text)",
    "Removes extra spaces.",
    "=TRIM(\"  Hello  \")",
    "Text"
  ],
  [
    "UPPER",
    "=UPPER(text)",
    "Returns EXCEL.",
    "=UPPER(\"Excel\")",
    "Text"
  ],
  [
    "LOWER",
    "=LOWER(text)",
    "Returns excel.",
    "=LOWER(\"Excel\")",
    "Text"
  ],
  [
    "PROPER",
    "=PROPER(text)",
    "Returns John Smith.",
    "=PROPER(\"john smith\")",
    "Text"
  ],
  [
    "CONCAT",
    "=CONCAT(text1,[text2],...)",
    "Joins text.",
    "=CONCAT(A1,\" \",B1)",
    "Text"
  ],
  [
    "TEXTJOIN",
    "=TEXTJOIN(delimiter,ignore_empty,text1,...)",
    "Joins nonempty values with commas.",
    "=TEXTJOIN(\", \",TRUE,A1:A3)",
    "Text"
  ],
  [
    "TEXT",
    "=TEXT(value,format_text)",
    "Formats a value as text.",
    "=TEXT(A1,\"0.00\")",
    "Text"
  ],
  [
    "TEXTSPLIT",
    "=TEXTSPLIT(text,col_delimiter,[row_delimiter])",
    "Splits A,B,C into separate cells.",
    "=TEXTSPLIT(\"A,B,C\",\",\")",
    "Text"
  ],
  [
    "TEXTBEFORE",
    "=TEXTBEFORE(text,delimiter,[instance_num])",
    "Returns john.",
    "=TEXTBEFORE(\"john@gmail.com\",\"@\")",
    "Text"
  ],
  [
    "TEXTAFTER",
    "=TEXTAFTER(text,delimiter,[instance_num])",
    "Returns gmail.com.",
    "=TEXTAFTER(\"john@gmail.com\",\"@\")",
    "Text"
  ],
  [
    "FIND",
    "=FIND(find_text,within_text,[start_num])",
    "Returns 1; case-sensitive.",
    "=FIND(\"E\",\"Excel\")",
    "Text"
  ],
  [
    "SEARCH",
    "=SEARCH(find_text,within_text,[start_num])",
    "Returns 1; not case-sensitive.",
    "=SEARCH(\"ex\",\"Excel\")",
    "Text"
  ],
  [
    "SUBSTITUTE",
    "=SUBSTITUTE(text,old_text,new_text,[instance_num])",
    "Returns blue car.",
    "=SUBSTITUTE(\"red car\",\"red\",\"blue\")",
    "Text"
  ],
  [
    "REPLACE",
    "=REPLACE(old_text,start_num,num_chars,new_text)",
    "Returns 1XXX5.",
    "=REPLACE(\"12345\",2,3,\"XXX\")",
    "Text"
  ],
  [
    "REPT",
    "=REPT(text,number_times)",
    "Repeats a character five times.",
    "=REPT(\"★\",5)",
    "Text"
  ],
  [
    "EXACT",
    "=EXACT(text1,text2)",
    "Returns FALSE because the case differs.",
    "=EXACT(\"Hello\",\"hello\")",
    "Text"
  ],
  [
    "VALUE",
    "=VALUE(text)",
    "Converts numeric text to a number.",
    "=VALUE(\"250.5\")",
    "Text"
  ],
  [
    "NUMBERVALUE",
    "=NUMBERVALUE(text,[decimal_separator],[group_separator])",
    "Returns 1234.56.",
    "=NUMBERVALUE(\"1.234,56\",\",\",\".\")",
    "Text"
  ],
  [
    "CLEAN",
    "=CLEAN(text)",
    "Removes nonprintable characters.",
    "=CLEAN(A1)",
    "Text"
  ],
  [
    "CHAR",
    "=CHAR(number)",
    "Returns a line-break character.",
    "=CHAR(10)",
    "Text"
  ],
  [
    "CODE",
    "=CODE(text)",
    "Returns 65.",
    "=CODE(\"A\")",
    "Text"
  ],
  [
    "UNICHAR",
    "=UNICHAR(number)",
    "Returns a Unicode check mark.",
    "=UNICHAR(9989)",
    "Text"
  ],
  [
    "UNICODE",
    "=UNICODE(text)",
    "Returns 65.",
    "=UNICODE(\"A\")",
    "Text"
  ],
  [
    "TODAY",
    "=TODAY()",
    "Returns the current date.",
    "=TODAY()",
    "Date & Time"
  ],
  [
    "NOW",
    "=NOW()",
    "Returns the current date and time.",
    "=NOW()",
    "Date & Time"
  ],
  [
    "DATE",
    "=DATE(year,month,day)",
    "Creates a date.",
    "=DATE(2026,12,24)",
    "Date & Time"
  ],
  [
    "YEAR",
    "=YEAR(serial_number)",
    "Extracts the year.",
    "=YEAR(A1)",
    "Date & Time"
  ],
  [
    "MONTH",
    "=MONTH(serial_number)",
    "Extracts the month.",
    "=MONTH(A1)",
    "Date & Time"
  ],
  [
    "DAY",
    "=DAY(serial_number)",
    "Extracts the day.",
    "=DAY(A1)",
    "Date & Time"
  ],
  [
    "TIME",
    "=TIME(hour,minute,second)",
    "Creates a time for 2:30 PM.",
    "=TIME(14,30,0)",
    "Date & Time"
  ],
  [
    "HOUR",
    "=HOUR(serial_number)",
    "Extracts the hour.",
    "=HOUR(A1)",
    "Date & Time"
  ],
  [
    "MINUTE",
    "=MINUTE(serial_number)",
    "Extracts the minute.",
    "=MINUTE(A1)",
    "Date & Time"
  ],
  [
    "SECOND",
    "=SECOND(serial_number)",
    "Extracts the second.",
    "=SECOND(A1)",
    "Date & Time"
  ],
  [
    "WEEKDAY",
    "=WEEKDAY(serial_number,[return_type])",
    "Returns Monday as 1 through Sunday as 7.",
    "=WEEKDAY(A1,2)",
    "Date & Time"
  ],
  [
    "WEEKNUM",
    "=WEEKNUM(serial_number,[return_type])",
    "Returns the week number.",
    "=WEEKNUM(A1)",
    "Date & Time"
  ],
  [
    "ISOWEEKNUM",
    "=ISOWEEKNUM(date)",
    "Returns the ISO week number.",
    "=ISOWEEKNUM(A1)",
    "Date & Time"
  ],
  [
    "EDATE",
    "=EDATE(start_date,months)",
    "Moves a date three months forward.",
    "=EDATE(A1,3)",
    "Date & Time"
  ],
  [
    "EOMONTH",
    "=EOMONTH(start_date,months)",
    "Returns the month's last day.",
    "=EOMONTH(A1,0)",
    "Date & Time"
  ],
  [
    "WORKDAY",
    "=WORKDAY(start_date,days,[holidays])",
    "Finds a date 10 workdays later.",
    "=WORKDAY(A1,10)",
    "Date & Time"
  ],
  [
    "NETWORKDAYS",
    "=NETWORKDAYS(start_date,end_date,[holidays])",
    "Counts workdays between dates.",
    "=NETWORKDAYS(A1,B1)",
    "Date & Time"
  ],
  [
    "DAYS",
    "=DAYS(end_date,start_date)",
    "Counts calendar days between dates.",
    "=DAYS(B1,A1)",
    "Date & Time"
  ],
  [
    "YEARFRAC",
    "=YEARFRAC(start_date,end_date,[basis])",
    "Finds a fraction of a year.",
    "=YEARFRAC(A1,B1)",
    "Date & Time"
  ],
  [
    "MEDIAN",
    "=MEDIAN(number1,[number2],...)",
    "Finds the middle value.",
    "=MEDIAN(A1:A10)",
    "Statistical"
  ],
  [
    "MODE.SNGL",
    "=MODE.SNGL(number1,[number2],...)",
    "Finds the most frequent number.",
    "=MODE.SNGL(A1:A10)",
    "Statistical"
  ],
  [
    "STDEV.S",
    "=STDEV.S(number1,[number2],...)",
    "Calculates sample standard deviation.",
    "=STDEV.S(A1:A10)",
    "Statistical"
  ],
  [
    "STDEV.P",
    "=STDEV.P(number1,[number2],...)",
    "Calculates population standard deviation.",
    "=STDEV.P(A1:A10)",
    "Statistical"
  ],
  [
    "VAR.S",
    "=VAR.S(number1,[number2],...)",
    "Calculates sample variance.",
    "=VAR.S(A1:A10)",
    "Statistical"
  ],
  [
    "VAR.P",
    "=VAR.P(number1,[number2],...)",
    "Calculates population variance.",
    "=VAR.P(A1:A10)",
    "Statistical"
  ],
  [
    "RANK.EQ",
    "=RANK.EQ(number,ref,[order])",
    "Ranks a number, with the largest first.",
    "=RANK.EQ(A2,$A$2:$A$10,0)",
    "Statistical"
  ],
  [
    "LARGE",
    "=LARGE(array,k)",
    "Finds the second-largest value.",
    "=LARGE(A1:A10,2)",
    "Statistical"
  ],
  [
    "SMALL",
    "=SMALL(array,k)",
    "Finds the third-smallest value.",
    "=SMALL(A1:A10,3)",
    "Statistical"
  ],
  [
    "PERCENTILE.INC",
    "=PERCENTILE.INC(array,k)",
    "Finds the 90th percentile.",
    "=PERCENTILE.INC(A1:A20,0.9)",
    "Statistical"
  ],
  [
    "QUARTILE.INC",
    "=QUARTILE.INC(array,quart)",
    "Finds the first quartile.",
    "=QUARTILE.INC(A1:A20,1)",
    "Statistical"
  ],
  [
    "CORREL",
    "=CORREL(array1,array2)",
    "Measures correlation between ranges.",
    "=CORREL(A1:A10,B1:B10)",
    "Statistical"
  ],
  [
    "FORECAST.LINEAR",
    "=FORECAST.LINEAR(x,known_y,known_x)",
    "Predicts a value from a linear trend.",
    "=FORECAST.LINEAR(13,B2:B12,A2:A12)",
    "Statistical"
  ],
  [
    "SUBTOTAL",
    "=SUBTOTAL(function_num,ref1,...)",
    "Sums values in a filtered range.",
    "=SUBTOTAL(9,A2:A50)",
    "Database & Subtotals"
  ],
  [
    "AGGREGATE",
    "=AGGREGATE(function_num,options,array)",
    "Sums while ignoring error values.",
    "=AGGREGATE(9,6,A2:A50)",
    "Database & Subtotals"
  ],
  [
    "PMT",
    "=PMT(rate,nper,pv)",
    "Calculates a loan payment.",
    "=PMT(8%/12,60,500000)",
    "Financial"
  ],
  [
    "FV",
    "=FV(rate,nper,pmt,[pv])",
    "Calculates future value.",
    "=FV(8%/12,60,-1000)",
    "Financial"
  ],
  [
    "PV",
    "=PV(rate,nper,pmt,[fv])",
    "Calculates present value.",
    "=PV(8%/12,60,-1000)",
    "Financial"
  ],
  [
    "NPV",
    "=NPV(rate,value1,[value2],...)",
    "Calculates net present value for regular periods.",
    "=NPV(10%,B2:B6)",
    "Financial"
  ],
  [
    "IRR",
    "=IRR(values,[guess])",
    "Finds return for regular cash-flow periods.",
    "=IRR(B2:B6)",
    "Financial"
  ],
  [
    "XNPV",
    "=XNPV(rate,values,dates)",
    "Uses actual cash-flow dates for net present value.",
    "=XNPV(10%,B2:B6,A2:A6)",
    "Financial"
  ],
  [
    "XIRR",
    "=XIRR(values,dates)",
    "Uses actual cash-flow dates to find return.",
    "=XIRR(B2:B6,A2:A6)",
    "Financial"
  ],
  [
    "IPMT",
    "=IPMT(rate,per,nper,pv)",
    "Finds the interest part of a loan payment.",
    "=IPMT(8%/12,1,60,500000)",
    "Financial"
  ],
  [
    "PPMT",
    "=PPMT(rate,per,nper,pv)",
    "Finds the principal part of a loan payment.",
    "=PPMT(8%/12,1,60,500000)",
    "Financial"
  ],
  [
    "NPER",
    "=NPER(rate,pmt,pv)",
    "Finds the number of payment periods.",
    "=NPER(8%/12,-10000,500000)",
    "Financial"
  ],
  [
    "SLN",
    "=SLN(cost,salvage,life)",
    "Returns 18000 straight-line depreciation per year.",
    "=SLN(100000,10000,5)",
    "Financial"
  ],
  [
    "EFFECT",
    "=EFFECT(nominal_rate,npery)",
    "Finds the effective annual rate.",
    "=EFFECT(10%,12)",
    "Financial"
  ],
  [
    "NOMINAL",
    "=NOMINAL(effect_rate,npery)",
    "Finds the nominal annual rate.",
    "=NOMINAL(10.47%,12)",
    "Financial"
  ],
  [
    "INT",
    "=INT(number)",
    "Rounds down to the nearest integer.",
    "=INT(12.9)",
    "Math & Trigonometry"
  ],
  [
    "TRUNC",
    "=TRUNC(number,[num_digits])",
    "Removes decimal places without rounding.",
    "=TRUNC(12.345,1)",
    "Math & Trigonometry"
  ],
  [
    "CEILING.MATH",
    "=CEILING.MATH(number,[significance])",
    "Rounds up to a chosen multiple.",
    "=CEILING.MATH(23,5)",
    "Math & Trigonometry"
  ],
  [
    "FLOOR.MATH",
    "=FLOOR.MATH(number,[significance])",
    "Rounds down to a chosen multiple.",
    "=FLOOR.MATH(23,5)",
    "Math & Trigonometry"
  ],
  [
    "MROUND",
    "=MROUND(number,multiple)",
    "Rounds to the nearest multiple.",
    "=MROUND(17,5)",
    "Math & Trigonometry"
  ],
  [
    "RAND",
    "=RAND()",
    "Returns a random decimal from zero up to but below one.",
    "=RAND()",
    "Math & Trigonometry"
  ],
  [
    "RANDBETWEEN",
    "=RANDBETWEEN(bottom,top)",
    "Returns a random whole number within the specified bounds.",
    "=RANDBETWEEN(1,100)",
    "Math & Trigonometry"
  ],
  [
    "QUOTIENT",
    "=QUOTIENT(numerator,denominator)",
    "Returns the integer part of a division.",
    "=QUOTIENT(10,3)",
    "Math & Trigonometry"
  ],
  [
    "SIGN",
    "=SIGN(number)",
    "Returns -1, 0, or 1 according to a number's sign.",
    "=SIGN(-15)",
    "Math & Trigonometry"
  ],
  [
    "EVEN",
    "=EVEN(number)",
    "Rounds away from zero to an even integer.",
    "=EVEN(3)",
    "Math & Trigonometry"
  ],
  [
    "ODD",
    "=ODD(number)",
    "Rounds away from zero to an odd integer.",
    "=ODD(4)",
    "Math & Trigonometry"
  ],
  [
    "FACT",
    "=FACT(number)",
    "Calculates a factorial.",
    "=FACT(5)",
    "Math & Trigonometry"
  ],
  [
    "FACTDOUBLE",
    "=FACTDOUBLE(number)",
    "Calculates the double factorial of a number.",
    "=FACTDOUBLE(7)",
    "Math & Trigonometry"
  ],
  [
    "GCD",
    "=GCD(number1,[number2],...)",
    "Finds the greatest common divisor.",
    "=GCD(12,18)",
    "Math & Trigonometry"
  ],
  [
    "LCM",
    "=LCM(number1,[number2],...)",
    "Finds the least common multiple.",
    "=LCM(4,6)",
    "Math & Trigonometry"
  ],
  [
    "SUMSQ",
    "=SUMSQ(number1,[number2],...)",
    "Adds the squares of numbers.",
    "=SUMSQ(3,4)",
    "Math & Trigonometry"
  ],
  [
    "SUMX2MY2",
    "=SUMX2MY2(array_x,array_y)",
    "Adds differences between paired squares.",
    "=SUMX2MY2(A1:A3,B1:B3)",
    "Math & Trigonometry"
  ],
  [
    "SUMX2PY2",
    "=SUMX2PY2(array_x,array_y)",
    "Adds sums of paired squares.",
    "=SUMX2PY2(A1:A3,B1:B3)",
    "Math & Trigonometry"
  ],
  [
    "SUMXMY2",
    "=SUMXMY2(array_x,array_y)",
    "Adds squared differences between paired values.",
    "=SUMXMY2(A1:A3,B1:B3)",
    "Math & Trigonometry"
  ],
  [
    "ROMAN",
    "=ROMAN(number,[form])",
    "Converts a number to a Roman numeral.",
    "=ROMAN(2026)",
    "Math & Trigonometry"
  ],
  [
    "ARABIC",
    "=ARABIC(text)",
    "Converts a Roman numeral to a number.",
    "=ARABIC(\"MMXXVI\")",
    "Math & Trigonometry"
  ],
  [
    "PI",
    "=PI()",
    "Returns the value of pi.",
    "=PI()",
    "Math & Trigonometry"
  ],
  [
    "DEGREES",
    "=DEGREES(angle)",
    "Converts radians to degrees.",
    "=DEGREES(PI())",
    "Math & Trigonometry"
  ],
  [
    "RADIANS",
    "=RADIANS(angle)",
    "Converts degrees to radians.",
    "=RADIANS(180)",
    "Math & Trigonometry"
  ],
  [
    "SIN",
    "=SIN(number)",
    "Returns the sine of an angle in radians.",
    "=SIN(RADIANS(30))",
    "Math & Trigonometry"
  ],
  [
    "COS",
    "=COS(number)",
    "Returns the cosine of an angle in radians.",
    "=COS(RADIANS(60))",
    "Math & Trigonometry"
  ],
  [
    "TAN",
    "=TAN(number)",
    "Returns the tangent of an angle in radians.",
    "=TAN(RADIANS(45))",
    "Math & Trigonometry"
  ],
  [
    "ASIN",
    "=ASIN(number)",
    "Returns an angle whose sine is the given number, in radians.",
    "=ASIN(0.5)",
    "Math & Trigonometry"
  ],
  [
    "ACOS",
    "=ACOS(number)",
    "Returns an angle whose cosine is the given number, in radians.",
    "=ACOS(0.5)",
    "Math & Trigonometry"
  ],
  [
    "ATAN",
    "=ATAN(number)",
    "Returns an angle whose tangent is the given number, in radians.",
    "=ATAN(1)",
    "Math & Trigonometry"
  ],
  [
    "ATAN2",
    "=ATAN2(x_num,y_num)",
    "Returns the angle from x and y coordinates, in radians.",
    "=ATAN2(1,1)",
    "Math & Trigonometry"
  ],
  [
    "SINH",
    "=SINH(number)",
    "Returns the hyperbolic sine.",
    "=SINH(1)",
    "Math & Trigonometry"
  ],
  [
    "COSH",
    "=COSH(number)",
    "Returns the hyperbolic cosine.",
    "=COSH(1)",
    "Math & Trigonometry"
  ],
  [
    "TANH",
    "=TANH(number)",
    "Returns the hyperbolic tangent.",
    "=TANH(1)",
    "Math & Trigonometry"
  ],
  [
    "LOG",
    "=LOG(number,[base])",
    "Returns a logarithm in the specified base.",
    "=LOG(100,10)",
    "Math & Trigonometry"
  ],
  [
    "LOG10",
    "=LOG10(number)",
    "Returns the base-10 logarithm.",
    "=LOG10(1000)",
    "Math & Trigonometry"
  ],
  [
    "LN",
    "=LN(number)",
    "Returns the natural logarithm.",
    "=LN(10)",
    "Math & Trigonometry"
  ],
  [
    "EXP",
    "=EXP(number)",
    "Raises e to a specified power.",
    "=EXP(1)",
    "Math & Trigonometry"
  ],
  [
    "PRODUCT",
    "=PRODUCT(number1,[number2],...)",
    "Multiplies numbers together.",
    "=PRODUCT(A1:A5)",
    "Math & Trigonometry"
  ],
  [
    "COUNTBLANK",
    "=COUNTBLANK(range)",
    "Counts empty cells in a range.",
    "=COUNTBLANK(A1:A10)",
    "Statistical"
  ],
  [
    "DOLLAR",
    "=DOLLAR(number,[decimals])",
    "Formats a number as currency text using the current locale.",
    "=DOLLAR(1234.5,2)",
    "Text"
  ],
  [
    "FIXED",
    "=FIXED(number,[decimals],[no_commas])",
    "Rounds and formats a number as text.",
    "=FIXED(1234.567,1)",
    "Text"
  ],
  [
    "T",
    "=T(value)",
    "Returns text from a value or empty text for a number.",
    "=T(A1)",
    "Text"
  ],
  [
    "ARRAYTOTEXT",
    "=ARRAYTOTEXT(array,[format])",
    "Converts an array of values to text.",
    "=ARRAYTOTEXT(A1:A3)",
    "Text"
  ],
  [
    "VALUETOTEXT",
    "=VALUETOTEXT(value,[format])",
    "Converts one value to text.",
    "=VALUETOTEXT(A1)",
    "Text"
  ],
  [
    "CONCATENATE",
    "=CONCATENATE(text1,[text2],...)",
    "Joins text using the older compatibility function.",
    "=CONCATENATE(A1,\" \",B1)",
    "Text"
  ],
  [
    "ASC",
    "=ASC(text)",
    "Converts full-width characters to half-width characters where supported.",
    "=ASC(A1)",
    "Text"
  ],
  [
    "JIS",
    "=JIS(text)",
    "Converts half-width characters to full-width characters where supported.",
    "=JIS(A1)",
    "Text"
  ],
  [
    "BAHTTEXT",
    "=BAHTTEXT(number)",
    "Converts a number to Thai baht text.",
    "=BAHTTEXT(123)",
    "Text"
  ],
  [
    "PHONETIC",
    "=PHONETIC(reference)",
    "Extracts phonetic characters from East Asian text.",
    "=PHONETIC(A1)",
    "Text"
  ],
  [
    "DATEVALUE",
    "=DATEVALUE(date_text)",
    "Converts a recognized text date to an Excel date serial.",
    "=DATEVALUE(\"24-Dec-2026\")",
    "Date & Time"
  ],
  [
    "TIMEVALUE",
    "=TIMEVALUE(time_text)",
    "Converts recognized text time to a time serial.",
    "=TIMEVALUE(\"6:30 PM\")",
    "Date & Time"
  ],
  [
    "WORKDAY.INTL",
    "=WORKDAY.INTL(start_date,days,[weekend],[holidays])",
    "Moves by working days with a custom weekend pattern.",
    "=WORKDAY.INTL(A1,10,11)",
    "Date & Time"
  ],
  [
    "NETWORKDAYS.INTL",
    "=NETWORKDAYS.INTL(start_date,end_date,[weekend],[holidays])",
    "Counts working days with a custom weekend pattern.",
    "=NETWORKDAYS.INTL(A1,B1,11)",
    "Date & Time"
  ],
  [
    "DAYS360",
    "=DAYS360(start_date,end_date,[method])",
    "Counts days using a 360-day accounting year.",
    "=DAYS360(A1,B1)",
    "Date & Time"
  ],
  [
    "DATEDIF",
    "=DATEDIF(start_date,end_date,unit)",
    "Returns complete years, months, or days between dates.",
    "=DATEDIF(A1,B1,\"Y\")",
    "Date & Time"
  ],
  [
    "RANK.AVG",
    "=RANK.AVG(number,ref,[order])",
    "Ranks a value, averaging ranks for ties.",
    "=RANK.AVG(A2,$A$2:$A$10,0)",
    "Statistical"
  ],
  [
    "PERCENTRANK.INC",
    "=PERCENTRANK.INC(array,x,[significance])",
    "Returns a value's inclusive percentage rank.",
    "=PERCENTRANK.INC(A1:A20,A5)",
    "Statistical"
  ],
  [
    "PERCENTRANK.EXC",
    "=PERCENTRANK.EXC(array,x,[significance])",
    "Returns a value's exclusive percentage rank.",
    "=PERCENTRANK.EXC(A1:A20,A5)",
    "Statistical"
  ],
  [
    "PERCENTILE.EXC",
    "=PERCENTILE.EXC(array,k)",
    "Returns an exclusive percentile.",
    "=PERCENTILE.EXC(A1:A20,0.9)",
    "Statistical"
  ],
  [
    "QUARTILE.EXC",
    "=QUARTILE.EXC(array,quart)",
    "Returns an exclusive quartile.",
    "=QUARTILE.EXC(A1:A20,1)",
    "Statistical"
  ],
  [
    "FREQUENCY",
    "=FREQUENCY(data_array,bins_array)",
    "Counts values within numeric bins and spills results.",
    "=FREQUENCY(A2:A50,C2:C5)",
    "Statistical"
  ],
  [
    "AVEDEV",
    "=AVEDEV(number1,[number2],...)",
    "Returns average absolute deviation from the mean.",
    "=AVEDEV(A1:A10)",
    "Statistical"
  ],
  [
    "GEOMEAN",
    "=GEOMEAN(number1,[number2],...)",
    "Returns the geometric mean of positive values.",
    "=GEOMEAN(A1:A5)",
    "Statistical"
  ],
  [
    "HARMEAN",
    "=HARMEAN(number1,[number2],...)",
    "Returns the harmonic mean of positive values.",
    "=HARMEAN(A1:A5)",
    "Statistical"
  ],
  [
    "SKEW",
    "=SKEW(number1,[number2],...)",
    "Measures skewness in a sample.",
    "=SKEW(A1:A20)",
    "Statistical"
  ],
  [
    "SKEW.P",
    "=SKEW.P(number1,[number2],...)",
    "Measures skewness in a population.",
    "=SKEW.P(A1:A20)",
    "Statistical"
  ],
  [
    "KURT",
    "=KURT(number1,[number2],...)",
    "Measures the peakedness of a dataset.",
    "=KURT(A1:A20)",
    "Statistical"
  ],
  [
    "COVARIANCE.S",
    "=COVARIANCE.S(array1,array2)",
    "Calculates sample covariance.",
    "=COVARIANCE.S(A1:A10,B1:B10)",
    "Statistical"
  ],
  [
    "COVARIANCE.P",
    "=COVARIANCE.P(array1,array2)",
    "Calculates population covariance.",
    "=COVARIANCE.P(A1:A10,B1:B10)",
    "Statistical"
  ],
  [
    "RSQ",
    "=RSQ(known_y's,known_x's)",
    "Returns the square of the Pearson correlation coefficient.",
    "=RSQ(B2:B12,A2:A12)",
    "Statistical"
  ],
  [
    "SLOPE",
    "=SLOPE(known_y's,known_x's)",
    "Returns the slope of a fitted straight line.",
    "=SLOPE(B2:B12,A2:A12)",
    "Statistical"
  ],
  [
    "INTERCEPT",
    "=INTERCEPT(known_y's,known_x's)",
    "Returns the intercept of a fitted straight line.",
    "=INTERCEPT(B2:B12,A2:A12)",
    "Statistical"
  ],
  [
    "STEYX",
    "=STEYX(known_y's,known_x's)",
    "Estimates standard error for predicted y values.",
    "=STEYX(B2:B12,A2:A12)",
    "Statistical"
  ],
  [
    "TREND",
    "=TREND(known_y's,[known_x's],[new_x's],[const])",
    "Returns values along a linear trend.",
    "=TREND(B2:B12,A2:A12,A13:A15)",
    "Statistical"
  ],
  [
    "GROWTH",
    "=GROWTH(known_y's,[known_x's],[new_x's],[const])",
    "Returns values along an exponential trend.",
    "=GROWTH(B2:B12,A2:A12,A13:A15)",
    "Statistical"
  ],
  [
    "FORECAST.ETS",
    "=FORECAST.ETS(target_date,values,timeline,[seasonality],[data_completion],[aggregation])",
    "Forecasts a value using exponential smoothing.",
    "=FORECAST.ETS(A13,B2:B12,A2:A12)",
    "Statistical"
  ],
  [
    "FORECAST.ETS.CONFINT",
    "=FORECAST.ETS.CONFINT(target_date,values,timeline,[confidence_level],[seasonality],[data_completion],[aggregation])",
    "Estimates a confidence interval for an ETS forecast.",
    "=FORECAST.ETS.CONFINT(A13,B2:B12,A2:A12)",
    "Statistical"
  ],
  [
    "BINOM.DIST",
    "=BINOM.DIST(number_s,trials,probability_s,cumulative)",
    "Returns binomial probability or cumulative probability.",
    "=BINOM.DIST(3,10,0.5,FALSE)",
    "Statistical"
  ],
  [
    "NORM.DIST",
    "=NORM.DIST(x,mean,standard_dev,cumulative)",
    "Returns normal distribution probability or density.",
    "=NORM.DIST(70,65,10,TRUE)",
    "Statistical"
  ],
  [
    "NORM.INV",
    "=NORM.INV(probability,mean,standard_dev)",
    "Returns the value at a normal distribution probability.",
    "=NORM.INV(0.95,65,10)",
    "Statistical"
  ],
  [
    "NORM.S.DIST",
    "=NORM.S.DIST(z,cumulative)",
    "Returns standard normal distribution probability or density.",
    "=NORM.S.DIST(1.96,TRUE)",
    "Statistical"
  ],
  [
    "NORM.S.INV",
    "=NORM.S.INV(probability)",
    "Returns the standard normal value for a probability.",
    "=NORM.S.INV(0.975)",
    "Statistical"
  ],
  [
    "T.DIST",
    "=T.DIST(x,deg_freedom,cumulative)",
    "Returns Student's t distribution probability or density.",
    "=T.DIST(2,10,TRUE)",
    "Statistical"
  ],
  [
    "T.INV",
    "=T.INV(probability,deg_freedom)",
    "Returns a Student's t value for a probability.",
    "=T.INV(0.95,10)",
    "Statistical"
  ],
  [
    "CHISQ.DIST",
    "=CHISQ.DIST(x,deg_freedom,cumulative)",
    "Returns chi-square distribution probability or density.",
    "=CHISQ.DIST(3,5,TRUE)",
    "Statistical"
  ],
  [
    "CHISQ.TEST",
    "=CHISQ.TEST(actual_range,expected_range)",
    "Tests whether observed and expected frequencies differ.",
    "=CHISQ.TEST(A2:B3,D2:E3)",
    "Statistical"
  ],
  [
    "F.TEST",
    "=F.TEST(array1,array2)",
    "Compares the variances of two samples.",
    "=F.TEST(A2:A20,B2:B20)",
    "Statistical"
  ],
  [
    "T.TEST",
    "=T.TEST(array1,array2,tails,type)",
    "Returns a probability for a Student's t-test.",
    "=T.TEST(A2:A20,B2:B20,2,2)",
    "Statistical"
  ],
  [
    "Z.TEST",
    "=Z.TEST(array,x,[sigma])",
    "Returns a one-tailed z-test probability.",
    "=Z.TEST(A2:A20,50)",
    "Statistical"
  ],
  [
    "COMBIN",
    "=COMBIN(number,number_chosen)",
    "Counts combinations without repetition.",
    "=COMBIN(10,3)",
    "Math & Trigonometry"
  ],
  [
    "COMBINA",
    "=COMBINA(number,number_chosen)",
    "Counts combinations with repetition.",
    "=COMBINA(10,3)",
    "Math & Trigonometry"
  ],
  [
    "PERMUT",
    "=PERMUT(number,number_chosen)",
    "Counts ordered arrangements without repetition.",
    "=PERMUT(10,3)",
    "Math & Trigonometry"
  ],
  [
    "PERMUTATIONA",
    "=PERMUTATIONA(number,number_chosen)",
    "Counts ordered arrangements with repetition.",
    "=PERMUTATIONA(10,3)",
    "Math & Trigonometry"
  ],
  [
    "AREAS",
    "=AREAS(reference)",
    "Counts separate ranges in a reference.",
    "=AREAS((A1:A5,C1:C5))",
    "Lookup & Reference"
  ],
  [
    "LOOKUP",
    "=LOOKUP(lookup_value,lookup_vector,[result_vector])",
    "Finds an approximate match in sorted values.",
    "=LOOKUP(85,{0,60,80},{\"F\",\"C\",\"A\"})",
    "Lookup & Reference"
  ],
  [
    "GETPIVOTDATA",
    "=GETPIVOTDATA(data_field,pivot_table,[field1,item1],...)",
    "Retrieves a value from a PivotTable.",
    "=GETPIVOTDATA(\"Sales\",A3)",
    "Lookup & Reference"
  ],
  [
    "RTD",
    "=RTD(progID,server,topic1,[topic2],...)",
    "Retrieves real-time data from a registered COM server on supported desktop Excel.",
    "=RTD(\"my.server\",\"\",\"price\")",
    "Lookup & Reference"
  ],
  [
    "BYROW",
    "=BYROW(array,lambda(row))",
    "Applies a LAMBDA calculation to each row.",
    "=BYROW(A2:C10,LAMBDA(r,SUM(r)))",
    "Dynamic Arrays"
  ],
  [
    "BYCOL",
    "=BYCOL(array,lambda(column))",
    "Applies a LAMBDA calculation to each column.",
    "=BYCOL(A2:C10,LAMBDA(c,SUM(c)))",
    "Dynamic Arrays"
  ],
  [
    "MAP",
    "=MAP(array1,lambda(value))",
    "Maps a LAMBDA across array values.",
    "=MAP(A2:A10,LAMBDA(x,x*2))",
    "Dynamic Arrays"
  ],
  [
    "REDUCE",
    "=REDUCE([initial_value],array,lambda(accumulator,value))",
    "Accumulates one result from array values.",
    "=REDUCE(0,A2:A10,LAMBDA(a,v,a+v))",
    "Dynamic Arrays"
  ],
  [
    "SCAN",
    "=SCAN([initial_value],array,lambda(accumulator,value))",
    "Returns intermediate accumulated results.",
    "=SCAN(0,A2:A10,LAMBDA(a,v,a+v))",
    "Dynamic Arrays"
  ],
  [
    "MAKEARRAY",
    "=MAKEARRAY(rows,cols,lambda(row,col))",
    "Creates an array with a LAMBDA for every cell.",
    "=MAKEARRAY(3,3,LAMBDA(r,c,r*c))",
    "Dynamic Arrays"
  ],
  [
    "ISREF",
    "=ISREF(value)",
    "Tests whether a value is a reference.",
    "=ISREF(A1)",
    "Logical & Information"
  ],
  [
    "ISLOGICAL",
    "=ISLOGICAL(value)",
    "Tests whether a value is TRUE or FALSE.",
    "=ISLOGICAL(TRUE)",
    "Logical & Information"
  ],
  [
    "ISNONTEXT",
    "=ISNONTEXT(value)",
    "Tests whether a value is not text.",
    "=ISNONTEXT(A1)",
    "Logical & Information"
  ],
  [
    "ISERR",
    "=ISERR(value)",
    "Tests for errors other than #N/A.",
    "=ISERR(A1)",
    "Logical & Information"
  ],
  [
    "NA",
    "=NA()",
    "Returns the #N/A error value.",
    "=NA()",
    "Logical & Information"
  ],
  [
    "TYPE",
    "=TYPE(value)",
    "Returns a code describing a value's data type.",
    "=TYPE(A1)",
    "Logical & Information"
  ],
  [
    "CELL",
    "=CELL(info_type,[reference])",
    "Returns information about a cell.",
    "=CELL(\"address\",A1)",
    "Logical & Information"
  ],
  [
    "SHEET",
    "=SHEET([value])",
    "Returns a worksheet's position number.",
    "=SHEET(Sheet2!A1)",
    "Logical & Information"
  ],
  [
    "SHEETS",
    "=SHEETS([reference])",
    "Returns the number of sheets in a reference or workbook.",
    "=SHEETS()",
    "Logical & Information"
  ],
  [
    "CUMIPMT",
    "=CUMIPMT(rate,nper,pv,start_period,end_period,type)",
    "Finds cumulative interest paid over loan periods.",
    "=CUMIPMT(8%/12,60,500000,1,12,0)",
    "Financial"
  ],
  [
    "CUMPRINC",
    "=CUMPRINC(rate,nper,pv,start_period,end_period,type)",
    "Finds cumulative principal paid over loan periods.",
    "=CUMPRINC(8%/12,60,500000,1,12,0)",
    "Financial"
  ],
  [
    "DB",
    "=DB(cost,salvage,life,period,[month])",
    "Calculates fixed-declining balance depreciation.",
    "=DB(100000,10000,5,1)",
    "Financial"
  ],
  [
    "DDB",
    "=DDB(cost,salvage,life,period,[factor])",
    "Calculates double-declining balance depreciation.",
    "=DDB(100000,10000,5,1)",
    "Financial"
  ],
  [
    "SYD",
    "=SYD(cost,salvage,life,per)",
    "Calculates sum-of-years' digits depreciation.",
    "=SYD(100000,10000,5,1)",
    "Financial"
  ],
  [
    "FVSCHEDULE",
    "=FVSCHEDULE(principal,schedule)",
    "Finds future value with changing interest rates.",
    "=FVSCHEDULE(10000,{0.05,0.08,0.10})",
    "Financial"
  ],
  [
    "MIRR",
    "=MIRR(values,finance_rate,reinvest_rate)",
    "Finds modified internal rate of return.",
    "=MIRR(B2:B8,10%,8%)",
    "Financial"
  ],
  [
    "RATE",
    "=RATE(nper,pmt,pv,[fv],[type],[guess])",
    "Finds the interest rate per payment period.",
    "=RATE(60,-10000,500000)",
    "Financial"
  ],
  [
    "RRI",
    "=RRI(nper,pv,fv)",
    "Finds equivalent growth rate per period.",
    "=RRI(5,10000,15000)",
    "Financial"
  ],
  [
    "PDURATION",
    "=PDURATION(rate,pv,fv)",
    "Finds periods required to grow to a target value.",
    "=PDURATION(8%,10000,20000)",
    "Financial"
  ],
  [
    "DURATION",
    "=DURATION(settlement,maturity,coupon,yld,frequency,[basis])",
    "Finds annual Macaulay duration of a bond.",
    "=DURATION(DATE(2026,1,1),DATE(2031,1,1),5%,6%,2)",
    "Financial"
  ],
  [
    "YIELD",
    "=YIELD(settlement,maturity,rate,pr,redemption,frequency,[basis])",
    "Finds yield on a coupon-paying bond.",
    "=YIELD(DATE(2026,1,1),DATE(2031,1,1),5%,98,100,2)",
    "Financial"
  ],
  [
    "PRICE",
    "=PRICE(settlement,maturity,rate,yld,redemption,frequency,[basis])",
    "Finds price per 100 face value for a coupon-paying bond.",
    "=PRICE(DATE(2026,1,1),DATE(2031,1,1),5%,6%,100,2)",
    "Financial"
  ],
  [
    "INTRATE",
    "=INTRATE(settlement,maturity,investment,redemption,[basis])",
    "Finds interest rate for a fully invested security.",
    "=INTRATE(DATE(2026,1,1),DATE(2027,1,1),950,1000)",
    "Financial"
  ],
  [
    "RECEIVED",
    "=RECEIVED(settlement,maturity,investment,discount,[basis])",
    "Finds amount received at maturity for a discounted security.",
    "=RECEIVED(DATE(2026,1,1),DATE(2027,1,1),950,5%)",
    "Financial"
  ],
  [
    "ACOT",
    "=ACOT(number)",
    "Returns inverse cotangent in radians.",
    "=ACOT(1)",
    "Math & Trigonometry"
  ],
  [
    "ACOSH",
    "=ACOSH(number)",
    "Returns inverse hyperbolic cosine.",
    "=ACOSH(2)",
    "Math & Trigonometry"
  ],
  [
    "ASINH",
    "=ASINH(number)",
    "Returns inverse hyperbolic sine.",
    "=ASINH(1)",
    "Math & Trigonometry"
  ],
  [
    "ATANH",
    "=ATANH(number)",
    "Returns inverse hyperbolic tangent.",
    "=ATANH(0.5)",
    "Math & Trigonometry"
  ],
  [
    "COT",
    "=COT(number)",
    "Returns cotangent of an angle in radians.",
    "=COT(PI()/4)",
    "Math & Trigonometry"
  ],
  [
    "SEC",
    "=SEC(number)",
    "Returns secant of an angle in radians.",
    "=SEC(0)",
    "Math & Trigonometry"
  ],
  [
    "CSC",
    "=CSC(number)",
    "Returns cosecant of an angle in radians.",
    "=CSC(PI()/2)",
    "Math & Trigonometry"
  ],
  [
    "SQRTPI",
    "=SQRTPI(number)",
    "Returns the square root of number times pi.",
    "=SQRTPI(2)",
    "Math & Trigonometry"
  ],
  [
    "COMPLEX",
    "=COMPLEX(real,imaginary,[suffix])",
    "Creates a complex number.",
    "=COMPLEX(3,4)",
    "Math & Trigonometry"
  ],
  [
    "IMABS",
    "=IMABS(inumber)",
    "Finds the magnitude of a complex number.",
    "=IMABS(\"3+4i\")",
    "Math & Trigonometry"
  ],
  [
    "IMSUM",
    "=IMSUM(inumber1,[inumber2],...)",
    "Adds complex numbers.",
    "=IMSUM(\"1+2i\",\"3+4i\")",
    "Math & Trigonometry"
  ],
  [
    "IMPRODUCT",
    "=IMPRODUCT(inumber1,[inumber2],...)",
    "Multiplies complex numbers.",
    "=IMPRODUCT(\"1+2i\",\"3+4i\")",
    "Math & Trigonometry"
  ],
  [
    "MMULT",
    "=MMULT(array1,array2)",
    "Multiplies two matrices.",
    "=MMULT(A1:B2,D1:E2)",
    "Math & Trigonometry"
  ],
  [
    "MINVERSE",
    "=MINVERSE(array)",
    "Inverts a nonsingular square matrix.",
    "=MINVERSE(A1:B2)",
    "Math & Trigonometry"
  ],
  [
    "MDETERM",
    "=MDETERM(array)",
    "Finds a square matrix determinant.",
    "=MDETERM(A1:B2)",
    "Math & Trigonometry"
  ],
  [
    "MUNIT",
    "=MUNIT(dimension)",
    "Returns an identity matrix.",
    "=MUNIT(3)",
    "Math & Trigonometry"
  ],
  [
    "TRANSPOSE",
    "=TRANSPOSE(array)",
    "Swaps rows and columns.",
    "=TRANSPOSE(A1:C2)",
    "Lookup & Reference"
  ],
  [
    "ACCRINT",
    "=ACCRINT(issue,first_interest,settlement,rate,par,frequency)",
    "Calculates accrued interest on a security.",
    "=ACCRINT(DATE(2026,1,1),DATE(2026,7,1),DATE(2026,4,1),5%,1000,2)",
    "Financial"
  ],
  [
    "COUPDAYBS",
    "=COUPDAYBS(settlement,maturity,frequency)",
    "Counts days from the coupon period start to settlement.",
    "=COUPDAYBS(DATE(2026,3,1),DATE(2031,1,1),2)",
    "Financial"
  ],
  [
    "TBILLPRICE",
    "=TBILLPRICE(settlement,maturity,discount)",
    "Returns the price of a Treasury bill per 100 face value.",
    "=TBILLPRICE(DATE(2026,1,1),DATE(2026,6,1),5%)",
    "Financial"
  ],
  [
    "TBILLYIELD",
    "=TBILLYIELD(settlement,maturity,pr)",
    "Returns the yield of a Treasury bill.",
    "=TBILLYIELD(DATE(2026,1,1),DATE(2026,6,1),98)",
    "Financial"
  ],
  [
    "VDB",
    "=VDB(cost,salvage,life,start_period,end_period)",
    "Calculates variable declining balance depreciation.",
    "=VDB(10000,1000,5,0,1)",
    "Financial"
  ],
  [
    "ISPMT",
    "=ISPMT(rate,per,nper,pv)",
    "Calculates interest for an equal-principal loan.",
    "=ISPMT(8%/12,1,60,500000)",
    "Financial"
  ],
  [
    "COVAR",
    "=COVAR(array1,array2)",
    "Returns population covariance using a legacy function.",
    "=COVAR(A1:A5,B1:B5)",
    "Statistical"
  ],
  [
    "CONFIDENCE.NORM",
    "=CONFIDENCE.NORM(alpha,standard_dev,size)",
    "Returns a normal confidence interval margin.",
    "=CONFIDENCE.NORM(0.05,10,100)",
    "Statistical"
  ],
  [
    "CONFIDENCE.T",
    "=CONFIDENCE.T(alpha,standard_dev,size)",
    "Returns a t-based confidence interval margin.",
    "=CONFIDENCE.T(0.05,10,30)",
    "Statistical"
  ],
  [
    "POISSON.DIST",
    "=POISSON.DIST(x,mean,cumulative)",
    "Returns a Poisson probability.",
    "=POISSON.DIST(3,2,FALSE)",
    "Statistical"
  ],
  [
    "HYPGEOM.DIST",
    "=HYPGEOM.DIST(sample_s,number_sample, population_s,number_pop,cumulative)",
    "Returns hypergeometric probability.",
    "=HYPGEOM.DIST(2,5,10,30,FALSE)",
    "Statistical"
  ],
  [
    "EXPON.DIST",
    "=EXPON.DIST(x,lambda,cumulative)",
    "Returns exponential distribution probability.",
    "=EXPON.DIST(2,0.5,TRUE)",
    "Statistical"
  ],
  [
    "GAMMA",
    "=GAMMA(number)",
    "Returns the gamma function value.",
    "=GAMMA(5)",
    "Statistical"
  ],
  [
    "GAMMA.DIST",
    "=GAMMA.DIST(x,alpha,beta,cumulative)",
    "Returns a gamma distribution value.",
    "=GAMMA.DIST(2,3,1,TRUE)",
    "Statistical"
  ],
  [
    "BETA.DIST",
    "=BETA.DIST(x,alpha,beta,cumulative)",
    "Returns a beta distribution value.",
    "=BETA.DIST(0.5,2,3,TRUE)",
    "Statistical"
  ],
  [
    "F.DIST",
    "=F.DIST(x,deg_freedom1,deg_freedom2,cumulative)",
    "Returns an F distribution value.",
    "=F.DIST(2,5,10,TRUE)",
    "Statistical"
  ],
  [
    "T.DIST.2T",
    "=T.DIST.2T(x,deg_freedom)",
    "Returns a two-tailed Student t probability.",
    "=T.DIST.2T(2,10)",
    "Statistical"
  ],
  [
    "FISHER",
    "=FISHER(x)",
    "Returns the Fisher transformation.",
    "=FISHER(0.5)",
    "Statistical"
  ],
  [
    "FISHERINV",
    "=FISHERINV(y)",
    "Returns the inverse Fisher transformation.",
    "=FISHERINV(0.5)",
    "Statistical"
  ],
  [
    "GAMMALN",
    "=GAMMALN(x)",
    "Returns the natural logarithm of gamma.",
    "=GAMMALN(5)",
    "Statistical"
  ],
  [
    "ENCODEURL",
    "=ENCODEURL(text)",
    "Encodes text for a URL on supported platforms.",
    "=ENCODEURL(\"hello world\")",
    "Text"
  ],
  [
    "FILTERXML",
    "=FILTERXML(xml,xpath)",
    "Extracts XML using XPath on supported Windows versions.",
    "=FILTERXML(\"<a><b>42</b></a>\",\"//b\")",
    "Text"
  ],
  [
    "CONVERT",
    "=CONVERT(number,from_unit,to_unit)",
    "Converts between supported measurement units.",
    "=CONVERT(10,\"km\",\"mi\")",
    "Engineering & Conversion"
  ],
  [
    "DGET",
    "=DGET(database,field,criteria)",
    "Retrieves a single matching database record.",
    "=DGET(A1:D20,\"Sales\",F1:G2)",
    "Database & Subtotals"
  ],
  [
    "DSUM",
    "=DSUM(database,field,criteria)",
    "Sums matching database records.",
    "=DSUM(A1:D20,\"Sales\",F1:G2)",
    "Database & Subtotals"
  ],
  [
    "DAVERAGE",
    "=DAVERAGE(database,field,criteria)",
    "Averages matching database records.",
    "=DAVERAGE(A1:D20,\"Sales\",F1:G2)",
    "Database & Subtotals"
  ],
  [
    "DCOUNT",
    "=DCOUNT(database,field,criteria)",
    "Counts numeric matching records.",
    "=DCOUNT(A1:D20,\"Sales\",F1:G2)",
    "Database & Subtotals"
  ],
  [
    "DCOUNTA",
    "=DCOUNTA(database,field,criteria)",
    "Counts nonempty matching records.",
    "=DCOUNTA(A1:D20,\"Sales\",F1:G2)",
    "Database & Subtotals"
  ],
  [
    "DMAX",
    "=DMAX(database,field,criteria)",
    "Finds the largest matching record.",
    "=DMAX(A1:D20,\"Sales\",F1:G2)",
    "Database & Subtotals"
  ],
  [
    "DMIN",
    "=DMIN(database,field,criteria)",
    "Finds the smallest matching record.",
    "=DMIN(A1:D20,\"Sales\",F1:G2)",
    "Database & Subtotals"
  ],
  [
    "DSTDEV",
    "=DSTDEV(database,field,criteria)",
    "Estimates sample standard deviation for matching records.",
    "=DSTDEV(A1:D20,\"Sales\",F1:G2)",
    "Database & Subtotals"
  ],
  [
    "DVAR",
    "=DVAR(database,field,criteria)",
    "Estimates sample variance for matching records.",
    "=DVAR(A1:D20,\"Sales\",F1:G2)",
    "Database & Subtotals"
  ],
  [
    "INFO",
    "=INFO(type_text)",
    "Returns supported environment information.",
    "=INFO(\"system\")",
    "Logical & Information"
  ],
  [
    "N",
    "=N(value)",
    "Converts a value to a number.",
    "=N(TRUE)",
    "Logical & Information"
  ],
  [
    "PERCENTOF",
    "=PERCENTOF(data_subset,data_all)",
    "Returns the proportion of a subset in a total in supported Excel versions.",
    "=PERCENTOF(A1:A3,A1:A10)",
    "Statistical"
  ]
],
    "Mathematics": [],
    "Education": [
      ["Marks percentage", "Marks obtained / Total marks × 100", "Calculates the percentage score."],
      ["Attendance", "Classes attended / Classes held × 100", "Measures attendance percentage."],
      ["Weighted GPA", "Σ(Grade points × Credits) / Σ(Credits)", "Calculates GPA using the institution's grading scale."],
      ["Weighted score", "Σ(Score × Weight) / Σ(Weight)", "Combines assessments with different weights."],
      ["Z-score", "(Score − Mean) / Standard deviation", "Standardizes a score when deviation is positive."]
    ],
    "Financial": [
      ["Simple interest", "I = P × r × t / 100", "Calculates interest with annual percentage rate r and years t."],
      ["Compound amount", "A = P × (1 + r/n)^(nt)", "Projects growth with decimal annual rate r and n compounds per year."],
      ["Monthly loan payment", "M = P × r / (1 − (1+r)^(-n))", "Uses monthly decimal rate r and n payments. At zero rate use P/n."],
      ["CAGR", "((Ending value / Starting value)^(1/Years) − 1) × 100", "Measures annualized growth for positive values."],
      ["Net worth", "Assets − Liabilities", "Summarizes financial position."],
      ["Debt-to-income", "Monthly debt payments / Gross monthly income × 100", "Estimates the debt payment share of income."]
    ],
    "Internet & Networking": [
      ["Transfer time", "Seconds = File size (bits) / Speed (bits/s)", "Estimates transfer duration at constant speed."],
      ["Megabits to megabytes", "MB/s = Mbps / 8", "Converts decimal network speed units."],
      ["Packet loss", "(Sent − Received) / Sent × 100", "Measures the percentage of lost packets."],
      ["Bandwidth-delay product", "BDP (bits) = Bandwidth (bits/s) × RTT (s)", "Estimates data in flight."],
      ["IPv4 subnet size", "Addresses = 2^(32 − prefix length)", "Counts all addresses in an IPv4 prefix."]
    ],
    "Business": [
      ["Profit", "Revenue − Total cost", "Finds profit before any costs not included."],
      ["Profit margin", "Profit / Revenue × 100", "Measures profit as a share of revenue."],
      ["Markup", "(Selling price − Cost) / Cost × 100", "Measures markup relative to cost."],
      ["Break-even units", "Fixed costs / (Unit price − Unit variable cost)", "Estimates units needed to cover costs when contribution is positive."],
      ["GST amount", "Taxable price × GST rate / 100", "Calculates tax using a supplied applicable rate."]
    ],
    "Science": [
      ["Force", "F = m × a", "Calculates net force in newtons from mass and acceleration."],
      ["Kinetic energy", "KE = ½ × m × v²", "Calculates energy in joules using SI units."],
      ["Density", "ρ = m / V", "Finds mass per unit volume."],
      ["Pressure", "p = F / A", "Calculates average normal pressure."],
      ["Molarity", "M = Moles of solute / Litres of solution", "Finds concentration in mol/L."],
      ["Ideal gas law", "P × V = n × R × T", "Relates pressure, volume, amount and absolute temperature using consistent units."]
    ],
    "Engineering": [
      ["Ohm’s law", "V = I × R", "Relates voltage, current and resistance."],
      ["Electrical power", "P = V × I", "Calculates DC power in watts."],
      ["Stress", "σ = F / A", "Finds average normal stress."],
      ["Torque", "τ = r × F × sin(θ)", "Finds torque about a pivot."],
      ["Concrete volume", "V = Length × Width × Depth", "Estimates volume for a rectangular slab."],
      ["Efficiency", "Output power / Input power × 100", "Compares useful output with input power."]
    ],
    "Google Sheets": [
      ["Sum", "=SUM(A1:A10)", "Adds numeric cells."],
      ["Filter", '=FILTER(A2:B20,B2:B20="Paid")', "Returns matching rows."],
      ["Unique", "=UNIQUE(A2:A20)", "Returns distinct values."],
      ["Split text", '=SPLIT(A1,",")', "Splits text at commas."],
      ["Pattern match", '=REGEXMATCH(A1,"[0-9]")', "Checks whether text contains a digit."],
      ["Join text", '=JOIN(", ",A2:A5)', "Joins values with a comma and space."]
    ],
    "Developer Utilities": [
      ["Pagination offset", "Offset = (Page number − 1) × Page size", "Calculates the starting offset for one-based pages."],
      ["Total pages", "Math.ceil(Total items / Page size)", "Calculates pages for a positive page size."],
      ["Linear interpolation", "a + (b − a) × t", "Interpolates between two values for t from 0 to 1."],
      ["Aspect ratio", "New height = Original height / Original width × New width", "Resizes while keeping proportions."],
      ["Clamp", "Math.min(Math.max(value, min), max)", "Limits a number to a specified range."]
    ],
    "Daily Use": [
      ["Shopping discount", "Price × Discount % / 100", "Finds the amount saved."],
      ["Final shopping price", "Original price − Discount", "Finds the sale price before any extra tax."],
      ["GST amount", "Taxable price × GST rate / 100", "Calculates tax at the supplied rate."],
      ["Electricity units", "Watts × Hours / 1,000", "Converts energy use to kWh."],
      ["Electricity cost", "kWh × Price per kWh", "Estimates energy charges excluding fixed fees."],
      ["Fuel cost", "Distance (km) / Mileage (km/L) × Price per litre", "Estimates trip fuel cost."],
      ["Travel time", "Distance / Speed", "Estimates travel duration using consistent units."],
      ["Monthly savings", "Income − Expenses", "Estimates money remaining."],
      ["Paint quantity", "Wall area × Coats / Coverage per litre", "Estimates paint volume."],
      ["Tile quantity", "ceil(Floor area / Tile area)", "Estimates minimum tiles before waste allowance."],
      ["Study percentage", "Marks obtained / Total marks × 100", "Calculates a marks percentage."],
      ["Internet download time", "File size (bits) / Speed (bits/s)", "Estimates ideal download duration."],
      ["Recipe scaling", "Original quantity × New servings / Original servings", "Scales ingredient quantities."]
    ]
  };
  const maths = {
    "Class 1": [
      ["Addition", "a + b", "Combines two quantities."],
      ["Subtraction", "a − b", "Finds how much remains."],
      ["Successor", "n + 1", "Finds the next whole number."]
    ],
    "Class 2": [
      ["Multiplication", "a × b", "Counts equal groups."],
      ["Division", "a / b, b ≠ 0", "Shares a quantity equally."],
      ["Place value", "Digit × Place value", "Finds a digit's contribution to a number."]
    ],
    "Class 3": [
      ["Rectangle perimeter", "P = 2(l + w)", "Measures the boundary of a rectangle."],
      ["Elapsed minutes", "End time − Start time", "Finds elapsed time using the correct dates."],
      ["Half of a quantity", "x / 2", "Divides a quantity into two equal parts."]
    ],
    "Class 4": [
      ["Like fractions", "a/c + b/c = (a+b)/c", "Adds fractions with the same denominator."],
      ["Metric length", "Metres = Kilometres × 1,000", "Converts kilometres to metres."],
      ["Square area", "A = s²", "Finds the area of a square."]
    ],
    "Class 5": [
      ["Unlike fractions", "a/b + c/d = (ad+bc)/(bd)", "Adds fractions with nonzero denominators."],
      ["Cuboid volume", "V = l × w × h", "Finds volume of a rectangular solid."],
      ["Percentage", "Part / Whole × 100", "Expresses a part as a percentage."]
    ],
    "Class 6": [
      ["Ratio", "a : b", "Compares two quantities in the same units."],
      ["Absolute value", "|x| = x if x ≥ 0; −x if x < 0", "Measures distance from zero."],
      ["Triangle angle sum", "A + B + C = 180°", "Finds a missing interior angle."]
    ],
    "Class 7": [
      ["Simple interest", "I = P × R × T / 100", "Calculates interest at annual percentage rate R."],
      ["Average", "Mean = Sum / Count", "Summarizes a list of values."],
      ["Circle circumference", "C = 2πr", "Measures the distance around a circle."]
    ],
    "Class 8": [
      ["Linear equation", "ax + b = c → x = (c−b)/a", "Solves a linear equation for a ≠ 0."],
      ["Exponent product", "a^m × a^n = a^(m+n)", "Combines powers with the same base."],
      ["Cylinder volume", "V = πr²h", "Finds the volume of a cylinder."]
    ],
    "Class 9": [
      ["Heron’s formula", "A = √[s(s−a)(s−b)(s−c)], s = (a+b+c)/2", "Finds triangle area from valid side lengths."],
      ["Coordinate distance", "d = √[(x₂−x₁)² + (y₂−y₁)²]", "Measures distance between two points."],
      ["Experimental probability", "P = Times event occurs / Trials", "Estimates probability from observed trials."]
    ],
    "Class 10": [
      ["Quadratic roots", "x = (−b ± √(b²−4ac))/(2a)", "Solves ax²+bx+c=0 for a ≠ 0."],
      ["Arithmetic sequence", "aₙ = a + (n−1)d", "Finds a term with common difference d."],
      ["Pythagorean theorem", "c² = a² + b²", "Relates the sides of a right triangle."],
      ["Trig ratio", "sin θ = Opposite / Hypotenuse", "Relates sides in a right triangle."]
    ],
    "Intermediate": [
      ["Geometric sequence", "aₙ = ar^(n−1)", "Finds a term with common ratio r."],
      ["Derivative power rule", "d(xⁿ)/dx = n × x^(n−1)", "Differentiates powers of x."],
      ["Power integral", "∫xⁿ dx = x^(n+1)/(n+1) + C, n ≠ −1", "Finds an antiderivative."],
      ["Binomial coefficient", "n! / [r!(n−r)!]", "Counts selections without order."]
    ],
    "Higher Mathematics": [
      ["Product rule", "(uv)' = u'v + uv'", "Differentiates a product of functions."],
      ["Conditional probability", "P(A|B) = P(A ∩ B) / P(B)", "Finds probability given an event with positive probability."],
      ["Bayes’ theorem", "P(A|B) = P(B|A)P(A) / P(B)", "Updates probability using evidence."],
      ["Population variance", "σ² = Σ(xᵢ−μ)² / N", "Measures population dispersion."],
      ["Matrix determinant", "det([[a,b],[c,d]]) = ad − bc", "Calculates the determinant of a 2×2 matrix."]
    ]
  };
  // Shared mathematics topics from the supplied class-wise material.
  Object.keys(maths).filter(key => /^Class \d+$/.test(key)).forEach(key => delete maths[key]);
  Object.assign(maths, {
  "Class 1–3 · Shared topics": [
    [
      "Addition (Sum)",
      "a + b = c",
      "Finding the total when combining two groups or prices."
    ],
    [
      "Commutative Property of Addition",
      "a + b = b + a",
      "Adding numbers in any order gives the same total."
    ],
    [
      "Associative Property of Addition",
      "(a + b) + c = a + (b + c)",
      "Grouping three or more numbers easily during addition."
    ],
    [
      "Additive Identity",
      "a + 0 = a",
      "Adding zero leaves any number unchanged."
    ],
    [
      "Subtraction (Difference)",
      "a - b = c",
      "Finding how much is left over or the difference between two values."
    ],
    [
      "Subtraction Verification",
      "\\text{Difference} + \\text{Subtrahend} = \\text{Minuend}",
      "Checking if a subtraction answer is correct."
    ],
    [
      "Zero Subtraction Property",
      "a - 0 = a\\) and \\(a - a = 0",
      "Subtracting zero changes nothing; subtracting a number from itself gives zero."
    ],
    [
      "Multiplication as Repeated Addition",
      "a \\times n = \\underbrace{a + a + \\dots + a}_{n\\text{ times}}",
      "Quickly calculating totals of equal groups."
    ],
    [
      "Commutative Property of Multiplication",
      "a \\times b = b \\times a",
      "Multiplying in any order yields the same product."
    ],
    [
      "Associative Property of Multiplication",
      "(a \\times b) \\times c = a \\times (b \\times c)",
      "Grouping factors to simplify mental multiplication."
    ],
    [
      "Multiplicative Identity",
      "a \\times 1 = a",
      "Multiplying any number by \\(1\\) keeps it unchanged."
    ],
    [
      "Zero Property of Multiplication",
      "a \\times 0 = 0",
      "Multiplying any number by zero always results in zero."
    ],
    [
      "Division Algorithm (Remainder Check)",
      "\\text{Dividend} = (\\text{Divisor} \\times \\text{Quotient}) + \\text{Remainder}",
      "Verifying division calculations and finding missing dividends."
    ],
    [
      "Division by One",
      "a \\div 1 = a",
      "Dividing any number by \\(1\\) returns the same number."
    ],
    [
      "Self-Division",
      "a \\div a = 1 \\quad (a \\neq 0)",
      "Dividing any non-zero number by itself equals \\(1\\)."
    ],
    [
      "Zero Divided by a Number",
      "0 \\div a = 0 \\quad (a \\neq 0)",
      "Sharing zero items among any group gives zero each."
    ],
    [
      "Even + Even Number",
      "\\text{Even} + \\text{Even} = \\text{Even}",
      "Checking parity when adding even quantities."
    ],
    [
      "Odd + Odd Number",
      "\\text{Odd} + \\text{Odd} = \\text{Even}",
      "Checking parity when combining two odd numbers."
    ],
    [
      "Even + Odd Number",
      "\\text{Even} + \\text{Odd} = \\text{Odd}",
      "Predicting whether a sum will be odd or even."
    ],
    [
      "Successor of a Number",
      "\\text{Successor} = n + 1",
      "Finding the number that comes immediately after \\(n\\)."
    ],
    [
      "Predecessor of a Number",
      "\\text{Predecessor} = n - 1",
      "Finding the number that comes immediately before \\(n\\)."
    ],
    [
      "Place Value Formula",
      "\\text{Place Value} = \\text{Face Value} \\times \\text{Position Value}",
      "Expanding multi-digit numbers (e.g., \\(345 = 300 + 40 + 5\\))."
    ],
    [
      "Total Purchase Bill",
      "\\text{Total Cost} = \\text{Price of Item } 1 + \\text{Price of Item } 2 + \\dots",
      "Calculating shopping totals."
    ],
    [
      "Unit Cost Multiplication",
      "\\text{Total Cost} = \\text{Cost of } 1 \\text{ Item} \\times \\text{Quantity}",
      "Finding the price of multiple identical items."
    ],
    [
      "Balance / Change Returned",
      "\\text{Change} = \\text{Amount Paid} - \\text{Total Bill}",
      "Calculating money returned after paying cash."
    ],
    [
      "Currency Conversion (INR)",
      "1\\text{ Rupee (₹)} = 100\\text{ Paise}",
      "Converting rupees into paise and vice versa."
    ],
    [
      "Minutes to Seconds",
      "1\\text{ Minute} = 60\\text{ Seconds}",
      "Converting minutes into seconds."
    ],
    [
      "Hours to Minutes",
      "1\\text{ Hour} = 60\\text{ Minutes}",
      "Reading clocks and calculating elapsed time."
    ],
    [
      "Hours to Seconds",
      "1\\text{ Hour} = 3600\\text{ Seconds}",
      "Converting hours directly to seconds."
    ],
    [
      "Days to Hours",
      "1\\text{ Day} = 24\\text{ Hours}",
      "Calculating total hours across multiple days."
    ],
    [
      "Weeks to Days",
      "1\\text{ Week} = 7\\text{ Days}",
      "Converting weeks into days on a calendar."
    ],
    [
      "Months to Year",
      "1\\text{ Year} = 12\\text{ Months}",
      "Calculating age or duration in months."
    ],
    [
      "Ordinary Year Days",
      "1\\text{ Ordinary Year} = 365\\text{ Days} = 52\\text{ Weeks} + 1\\text{ Day}",
      "Calendar day calculations for non-leap years."
    ],
    [
      "Leap Year Days",
      "1\\text{ Leap Year} = 366\\text{ Days} = 52\\text{ Weeks} + 2\\text{ Days}",
      "Calendar calculations when February has \\(29\\) days."
    ],
    [
      "Decade & Century",
      "1\\text{ Decade} = 10\\text{ Years}, \\quad 1\\text{ Century} = 100\\text{ Years}, \\quad 1\\text{ Millennium} = 1000\\text{ Years}",
      "Historical and long-term time conversions."
    ],
    [
      "Perimeter of Any Closed Shape",
      "\\text{Perimeter} = \\text{Sum of All Outer Sides}",
      "Measuring boundary or fencing length."
    ],
    [
      "Perimeter of Equilateral Triangle",
      "P = 3 \\times \\text{Side}",
      "Finding the boundary of a triangle with three equal sides."
    ],
    [
      "Perimeter of Isosceles Triangle",
      "P = 2a + b",
      "Finding the boundary when two sides (\\(a\\)) are equal."
    ],
    [
      "Perimeter of Scalene Triangle",
      "P = a + b + c",
      "Finding the boundary when all three sides differ."
    ],
    [
      "Perimeter of Square",
      "P = 4 \\times \\text{Side}",
      "Calculating the border length of a square field or frame."
    ],
    [
      "Side of Square from Perimeter",
      "\\text{Side} = \\frac{\\text{Perimeter}}{4}",
      "Finding one side length when total perimeter is known."
    ],
    [
      "Perimeter of Rectangle",
      "P = 2 \\times (\\text{Length} + \\text{Breadth})",
      "Measuring rectangular borders, rooms, or gardens."
    ],
    [
      "Length of Rectangle from Perimeter",
      "\\text{Length} = \\frac{\\text{Perimeter}}{2} - \\text{Breadth}",
      "Finding missing length when perimeter and breadth are given."
    ],
    [
      "Breadth of Rectangle from Perimeter",
      "\\text{Breadth} = \\frac{\\text{Perimeter}}{2} - \\text{Length}",
      "Finding missing width when perimeter and length are given."
    ],
    [
      "Introductory Halves & Quarters",
      "\\frac{1}{2} + \\frac{1}{2} = 1, \\quad \\frac{1}{4} + \\frac{1}{4} + \\frac{1}{4} + \\frac{1}{4} = 1",
      "Splitting whole objects into equal halves and fourths."
    ],
    [
      "Number of Vertices, Edges & Faces of a Cube",
      "V = 8, \\quad E = 12, \\quad F = 6",
      "Identifying 3D box properties."
    ],
    [
      "Number of Vertices, Edges & Faces of a Cuboid",
      "V = 8, \\quad E = 12, \\quad F = 6",
      "Identifying rectangular prism properties."
    ],
    [
      "Sphere Properties",
      "V = 0, \\quad E = 0, \\quad F = 1\\text{ (curved)}",
      "Classifying ball-shaped objects."
    ],
    [
      "Cylinder Properties",
      "V = 0, \\quad E = 2\\text{ (curved)}, \\quad F = 3\\text{ (2 flat, 1 curved)}",
      "Classifying pipe or can shapes."
    ],
    [
      "Cone Properties",
      "V = 1, \\quad E = 1\\text{ (curved)}, \\quad F = 2\\text{ (1 flat, 1 curved)}",
      "Classifying funnel or ice-cream cone shapes."
    ],
    [
      "Line Symmetry of Square",
      "\\text{Lines of Symmetry} = 4",
      "Folding square shapes into identical halves."
    ],
    [
      "Line Symmetry of Rectangle",
      "\\text{Lines of Symmetry} = 2",
      "Identifying symmetry axes in rectangles."
    ],
    [
      "Line Symmetry of Equilateral Triangle",
      "\\text{Lines of Symmetry} = 3",
      "Finding reflection lines in regular triangles."
    ],
    [
      "Line Symmetry of Circle",
      "\\text{Lines of Symmetry} = \\text{Infinite}",
      "Any diameter divides a circle into two symmetric semicircles."
    ],
    [
      "Roman Numeral Addition Rule",
      "\\text{Smaller numeral after larger} \\implies \\text{Add (e.g., } VI = 5 + 1 = 6\\text{)}",
      "Reading clocks and chapter numbers."
    ],
    [
      "Roman Numeral Subtraction Rule",
      "\\text{Smaller numeral before larger} \\implies \\text{Subtract (e.g., } IV = 5 - 1 = 4\\text{)}",
      "Decoding values like \\(IV, IX, XL, XC, CD, CM\\)."
    ],
    [
      "Rounding to Nearest 10",
      "\\text{Units digit } < 5 \\to \\text{round down}; \\ge 5 \\to \\text{round up}",
      "Estimating quick sums and differences."
    ],
    [
      "Rounding to Nearest 100",
      "\\text{Tens digit } < 5 \\to \\text{round down}; \\ge 5 \\to \\text{round up}",
      "Estimating larger numbers."
    ],
    [
      "Half of a Number",
      "\\text{Half of } x = \\frac{x}{2}",
      "Splitting quantities equally between two people."
    ],
    [
      "Double of a Number",
      "\\text{Double of } x = 2x",
      "Scaling recipes or quantities by two."
    ]
  ],
  "Class 4–5 · Shared topics": [
    [
      "Kilometers to Meters",
      "1\\text{ km} = 1000\\text{ m}",
      "Converting road distances to meters."
    ],
    [
      "Meters to Centimeters",
      "1\\text{ m} = 100\\text{ cm}",
      "Measuring height or fabric length."
    ],
    [
      "Centimeters to Millimeters",
      "1\\text{ cm} = 10\\text{ mm}",
      "Measuring small objects on a ruler."
    ],
    [
      "Meters to Millimeters",
      "1\\text{ m} = 1000\\text{ mm}",
      "Engineering and ruler conversions."
    ],
    [
      "Hectometer & Decameter",
      "1\\text{ km} = 10\\text{ hm} = 100\\text{ dam}",
      "Full metric staircase conversions."
    ],
    [
      "Decimeter Conversion",
      "1\\text{ m} = 10\\text{ dm} = 100\\text{ cm}",
      "Converting between intermediate metric length units."
    ],
    [
      "Kilograms to Grams",
      "1\\text{ kg} = 1000\\text{ g}",
      "Grocery and kitchen weight conversions."
    ],
    [
      "Grams to Milligrams",
      "1\\text{ g} = 1000\\text{ mg}",
      "Medicine dosage and jewelry weight calculations."
    ],
    [
      "Quintal & Tonne",
      "1\\text{ Quintal} = 100\\text{ kg}, \\quad 1\\text{ Metric Tonne} = 1000\\text{ kg} = 10\\text{ Quintals}",
      "Agricultural and cargo weight measurements."
    ],
    [
      "Kiloliters to Liters",
      "1\\text{ kL} = 1000\\text{ L}",
      "Water tank and fuel capacity conversions."
    ],
    [
      "Liters to Milliliters",
      "1\\text{ L} = 1000\\text{ mL}",
      "Measuring milk, juice, and liquid medicines."
    ],
    [
      "Temperature (Celsius to Fahrenheit)",
      "F = \\left(C \\times \\frac{9}{5}\\right) + 32",
      "Converting weather or body temperature from \\({}^{\\circ }\\text{C}\\) to \\({}^{\\circ }\\text{F}\\)."
    ],
    [
      "Temperature (Fahrenheit to Celsius)",
      "C = (F - 32) \\times \\frac{5}{9}",
      "Converting \\({}^{\\circ }\\text{F}\\) readings back to \\({}^{\\circ }\\text{C}\\)."
    ],
    [
      "HCF and LCM Product Law",
      "\\text{HCF}(a, b) \\times \\text{LCM}(a, b) = a \\times b",
      "Finding the missing number, HCF, or LCM when the other three are known."
    ],
    [
      "Divisibility by 2",
      "\\text{Last digit } \\in \\{0, 2, 4, 6, 8\\}",
      "Testing if a number is divisible by \\(2\\) without dividing."
    ],
    [
      "Divisibility by 3",
      "\\text{Sum of digits is divisible by } 3",
      "Quick divisibility test for \\(3\\)."
    ],
    [
      "Divisibility by 4",
      "\\text{Number formed by last } 2 \\text{ digits is divisible by } 4",
      "Testing divisibility by \\(4\\) and leap years."
    ],
    [
      "Divisibility by 5",
      "\\text{Last digit is } 0 \\text{ or } 5",
      "Quick divisibility check for \\(5\\)."
    ],
    [
      "Divisibility by 6",
      "\\text{Divisible by both } 2 \\text{ and } 3",
      "Testing divisibility by \\(6\\)."
    ],
    [
      "Divisibility by 8",
      "\\text{Number formed by last } 3 \\text{ digits is divisible by } 8",
      "Testing divisibility of large numbers by \\(8\\)."
    ],
    [
      "Divisibility by 9",
      "\\text{Sum of digits is divisible by } 9",
      "Quick divisibility check for \\(9\\)."
    ],
    [
      "Divisibility by 10",
      "\\text{Last digit is } 0",
      "Testing divisibility by \\(10\\)."
    ],
    [
      "Divisibility by 11",
      "(\\text{Sum of odd-place digits}) - (\\text{Sum of even-place digits}) = 0 \\text{ or multiple of } 11",
      "Testing divisibility by \\(11\\)."
    ],
    [
      "Equivalent Fractions",
      "\\frac{a}{b} = \\frac{a \\times k}{b \\times k} = \\frac{a \\div k}{b \\div k} \\quad (k \\neq 0)",
      "Simplifying fractions or making common denominators."
    ],
    [
      "Mixed to Improper Fraction",
      "W\\frac{n}{d} = \\frac{(W \\times d) + n}{d}",
      "Converting mixed numbers before multiplying or dividing."
    ],
    [
      "Improper to Mixed Fraction",
      "\\frac{N}{D} = \\text{Quotient} \\frac{\\text{Remainder}}{D}",
      "Expressing answers in simplest mixed form."
    ],
    [
      "Like Fraction Addition/Subtraction",
      "\\frac{a}{c} \\pm \\frac{b}{c} = \\frac{a \\pm b}{c}",
      "Adding or subtracting fractions with identical denominators."
    ],
    [
      "Unlike Fraction Addition/Subtraction",
      "\\frac{a}{b} \\pm \\frac{c}{d} = \\frac{ad \\pm bc}{bd}",
      "Combining fractions with different denominators."
    ],
    [
      "Fraction Multiplication",
      "\\frac{a}{b} \\times \\frac{c}{d} = \\frac{a \\times c}{b \\times d}",
      "Finding a fraction of another fraction."
    ],
    [
      "Fraction Division (Keep-Change-Flip)",
      "\\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\times \\frac{d}{c}",
      "Dividing by a fraction using its reciprocal."
    ],
    [
      "Reciprocal (Multiplicative Inverse)",
      "\\text{Reciprocal of } \\frac{a}{b} = \\frac{b}{a} \\quad (a, b \\neq 0)",
      "Solving fraction division and algebraic equations."
    ],
    [
      "BODMAS / PEMDAS Order",
      "\\text{Brackets} \\to \\text{Orders} \\to \\text{Division} \\to \\text{Multiplication} \\to \\text{Addition} \\to \\text{Subtraction}",
      "Evaluating multi-operation expressions in the exact standard order."
    ],
    [
      "Fraction to Percentage",
      "\\text{Percentage} = \\left(\\frac{a}{b}\\right) \\times 100\\%",
      "Converting test marks or fractions into percentages."
    ],
    [
      "Percentage to Fraction",
      "x\\% = \\frac{x}{100}",
      "Converting percentages into decimals or fractions for calculation."
    ],
    [
      "Percentage of a Quantity",
      "x\\% \\text{ of } Y = \\frac{x}{100} \\times Y",
      "Calculating discounts, taxes, or tips."
    ],
    [
      "Profit Formula",
      "\\text{Profit} = \\text{Selling Price (SP)} - \\text{Cost Price (CP)} \\quad (\\text{when } \\text{SP} > \\text{CP})",
      "Calculating business gain on a sale."
    ],
    [
      "Loss Formula",
      "\\text{Loss} = \\text{Cost Price (CP)} - \\text{Selling Price (SP)} \\quad (\\text{when } \\text{CP} > \\text{SP})",
      "Calculating business loss on a sale."
    ],
    [
      "Profit Percentage",
      "\\text{Profit \\%} = \\left(\\frac{\\text{Profit}}{\\text{CP}}\\right) \\times 100",
      "Measuring gain relative to cost price."
    ],
    [
      "Loss Percentage",
      "\\text{Loss \\%} = \\left(\\frac{\\text{Loss}}{\\text{CP}}\\right) \\times 100",
      "Measuring loss relative to cost price."
    ],
    [
      "Selling Price from Profit %",
      "\\text{SP} = \\text{CP} \\times \\left(\\frac{100 + \\text{Profit \\%}}{100}\\right)",
      "Setting retail prices for a target profit margin."
    ],
    [
      "Selling Price from Loss %",
      "\\text{SP} = \\text{CP} \\times \\left(\\frac{100 - \\text{Loss \\%}}{100}\\right)",
      "Finding discounted clearance prices."
    ],
    [
      "Cost Price from Profit %",
      "\\text{CP} = \\frac{\\text{SP} \\times 100}{100 + \\text{Profit \\%}}",
      "Finding original cost when selling price and profit % are known."
    ],
    [
      "Cost Price from Loss %",
      "\\text{CP} = \\frac{\\text{SP} \\times 100}{100 - \\text{Loss \\%}}",
      "Finding original cost when selling price and loss % are known."
    ],
    [
      "Unitary Method (Cost of \\(n\\) items)",
      "\\text{Cost of } n \\text{ items} = \\left(\\frac{\\text{Cost of } m \\text{ items}}{m}\\right) \\times n",
      "Scaling prices or quantities via the value of a single unit."
    ],
    [
      "Average (Arithmetic Mean)",
      "\\text{Average} = \\frac{\\text{Sum of All Observations}}{\\text{Number of Observations}}",
      "Finding average marks, runs, or temperature."
    ],
    [
      "Sum from Average",
      "\\text{Sum of Observations} = \\text{Average} \\times \\text{Number of Observations}",
      "Finding total runs or score from a known average."
    ],
    [
      "Speed Formula",
      "\\text{Speed} = \\frac{\\text{Distance}}{\\text{Time}}",
      "Calculating travel speed of vehicles or runners."
    ],
    [
      "Distance Formula",
      "\\text{Distance} = \\text{Speed} \\times \\text{Time}",
      "Estimating how far you can travel in a given time."
    ],
    [
      "Time Formula",
      "\\text{Time} = \\frac{\\text{Distance}}{\\text{Speed}}",
      "Estimating journey duration."
    ],
    [
      "km/h to m/s Conversion",
      "\\text{Speed in m/s} = \\text{Speed in km/h} \\times \\frac{5}{18}",
      "Converting vehicle speeds into meters per second."
    ],
    [
      "m/s to km/h Conversion",
      "\\text{Speed in km/h} = \\text{Speed in m/s} \\times \\frac{18}{5}",
      "Converting running speeds into kilometers per hour."
    ],
    [
      "Area of Square",
      "A = \\text{Side}^2 = a^2",
      "Calculating floor tiling or land area of a square."
    ],
    [
      "Side of Square from Area",
      "\\text{Side} = \\sqrt{\\text{Area}}",
      "Finding the side length of a square plot from its area."
    ],
    [
      "Area of Rectangle",
      "A = \\text{Length} \\times \\text{Breadth} = l \\times b",
      "Calculating carpet, wall, or room area."
    ],
    [
      "Length of Rectangle from Area",
      "l = \\frac{\\text{Area}}{b}",
      "Finding missing length when area and breadth are known."
    ],
    [
      "Breadth of Rectangle from Area",
      "b = \\frac{\\text{Area}}{l}",
      "Finding missing breadth when area and length are known."
    ],
    [
      "Volume of Cube",
      "V = \\text{Side}^3 = a^3",
      "Calculating storage capacity of a cubical box or tank."
    ],
    [
      "Volume of Cuboid",
      "V = l \\times b \\times h",
      "Calculating volume of rectangular rooms, bricks, or tanks."
    ],
    [
      "Hectare & Are Conversions",
      "1\\text{ Are} = 100\\text{ m}^2, \\quad 1\\text{ Hectare} = 10,000\\text{ m}^2",
      "Measuring agricultural land areas."
    ],
    [
      "Square Meter to Square Centimeter",
      "1\\text{ m}^2 = 10,000\\text{ cm}^2",
      "Converting area units accurately."
    ],
    [
      "Cubic Meter to Liters",
      "1\\text{ m}^3 = 1000\\text{ Liters}, \\quad 1000\\text{ cm}^3 = 1\\text{ Liter}",
      "Finding water capacity in liters from tank dimensions."
    ],
    [
      "Angle Types",
      "\\text{Acute } (< 90^\\circ), \\quad \\text{Right } (= 90^\\circ), \\quad \\text{Obtuse } (90^\\circ < \\theta < 180^\\circ), \\quad \\text{Straight } (= 180^\\circ), \\quad \\text{Reflex } (180^\\circ < \\theta < 360^\\circ), \\quad \\text{Complete } (= 360^\\circ)",
      "Classifying geometric angles."
    ],
    [
      "Complementary Angles",
      "\\angle A + \\angle B = 90^\\circ",
      "Finding missing angles inside a right angle."
    ],
    [
      "Supplementary Angles",
      "\\angle A + \\angle B = 180^\\circ",
      "Finding missing angles on a straight line."
    ],
    [
      "Angles Around a Point",
      "\\text{Sum of all angles around a point} = 360^\\circ",
      "Solving pie chart and intersecting ray problems."
    ],
    [
      "Triangle Inequality Theorem",
      "a + b > c, \\quad b + c > a, \\quad c + a > b",
      "Checking whether three given lengths can form a valid triangle."
    ],
    [
      "Perimeter of Regular Pentagon",
      "P = 5a",
      "Finding boundary of a 5-sided regular polygon."
    ],
    [
      "Perimeter of Regular Hexagon",
      "P = 6a",
      "Finding boundary of a 6-sided regular polygon."
    ],
    [
      "Perimeter of Regular Octagon",
      "P = 8a",
      "Finding boundary of an 8-sided regular polygon."
    ],
    [
      "Scale Drawing Formula",
      "\\text{Actual Distance} = \\text{Map Distance} \\times \\text{Scale Factor}",
      "Reading maps and architectural blueprints."
    ]
  ],
  "Class 6–7 · Shared topics": [
    [
      "Integer Multiplication Signs",
      "(+a)(+b) = +ab, \\quad (-a)(-b) = +ab, \\quad (+a)(-b) = -ab, \\quad (-a)(+b) = -ab",
      "Determining signs when multiplying positive and negative numbers."
    ],
    [
      "Integer Division Signs",
      "\\frac{+a}{+b} = +\\frac{a}{b}, \\quad \\frac{-a}{-b} = +\\frac{a}{b}, \\quad \\frac{+a}{-b} = -\\frac{a}{b}, \\quad \\frac{-a}{+b} = -\\frac{a}{b}",
      "Determining signs when dividing signed integers."
    ],
    [
      "Absolute Value (Modulus)",
      "\\vert{}x\\vert{} = x \\text{ if } x \\ge 0; \\quad \\vert{}x\\vert{} = -x \\text{ if } x < 0",
      "Measuring distance from zero regardless of sign."
    ],
    [
      "Additive Inverse",
      "\\text{Additive inverse of } a \\text{ is } -a \\implies a + (-a) = 0",
      "Canceling terms when solving linear equations."
    ],
    [
      "Distributive Law over Subtraction",
      "a(b - c) = ab - ac",
      "Expanding brackets in algebra and mental math."
    ],
    [
      "Standard Form of Rational Number",
      "\\frac{p}{q} \\text{ where } q > 0 \\text{ and } \\gcd(p, q) = 1",
      "Writing fractions in lowest terms with positive denominators."
    ],
    [
      "Rational Number Between Two Numbers",
      "m = \\frac{a + b}{2}",
      "Finding a rational number midway between \\(a\\) and \\(b\\)."
    ],
    [
      "Ratio Simplification",
      "a : b = \\frac{a \\div \\gcd(a, b)}{b \\div \\gcd(a, b)}",
      "Expressing ratios in simplest form."
    ],
    [
      "Proportion Condition",
      "a : b :: c : d \\iff a \\times d = b \\times c",
      "Solving for an unknown term in a proportion."
    ],
    [
      "Fourth Proportional (\\(x\\))",
      "a : b :: c : x \\implies x = \\frac{b \\times c}{a}",
      "Finding the fourth value in a proportional set."
    ],
    [
      "Third Proportional (\\(x\\))",
      "a : b :: b : x \\implies x = \\frac{b^2}{a}",
      "Finding the third term in a continued proportion."
    ],
    [
      "Mean Proportional (\\(x\\))",
      "a : x :: x : b \\implies x = \\sqrt{a \\times b}",
      "Finding the geometric mean between two numbers."
    ],
    [
      "Direct Variation",
      "y = kx \\implies \\frac{y_1}{x_1} = \\frac{y_2}{x_2}",
      "Solving problems where both quantities increase or decrease together."
    ],
    [
      "Inverse Variation",
      "xy = k \\implies x_1 y_1 = x_2 y_2",
      "Solving speed-time and workers-days problems where one increases as the other decreases."
    ],
    [
      "Compound Ratio",
      "\\text{Compound ratio of } (a : b) \\text{ and } (c : d) = ac : bd",
      "Combining two or more ratios into one."
    ],
    [
      "Duplicate & Triplicate Ratio",
      "\\text{Duplicate of } a:b = a^2 : b^2; \\quad \\text{Triplicate of } a:b = a^3 : b^3",
      "Comparing areas and volumes of similar shapes."
    ],
    [
      "Product Law (Same Base)",
      "a^m \\times a^n = a^{m+n}",
      "Adding exponents when multiplying identical bases."
    ],
    [
      "Quotient Law (Same Base)",
      "\\frac{a^m}{a^n} = a^{m-n} \\quad (a \\neq 0)",
      "Subtracting exponents when dividing identical bases."
    ],
    [
      "Power of a Power",
      "(a^m)^n = a^{mn}",
      "Multiplying exponents when raising a power to another power."
    ],
    [
      "Power of a Product",
      "(a \\times b)^m = a^m \\times b^m",
      "Distributing an exponent across multiplied terms."
    ],
    [
      "Power of a Quotient",
      "\\left(\\frac{a}{b}\\right)^m = \\frac{a^m}{b^m} \\quad (b \\neq 0)",
      "Raising a fraction to a power."
    ],
    [
      "Zero Exponent Law",
      "a^0 = 1 \\quad (a \\neq 0)",
      "Simplifying any non-zero base raised to zero."
    ],
    [
      "Negative Exponent Law",
      "a^{-m} = \\frac{1}{a^m} \\quad \\text{and} \\quad \\left(\\frac{a}{b}\\right)^{-m} = \\left(\\frac{b}{a}\\right)^m",
      "Converting negative powers into positive reciprocals."
    ],
    [
      "Negative Base Parity",
      "(-1)^{\\text{even}} = +1, \\quad (-1)^{\\text{odd}} = -1",
      "Determining the sign of negative numbers raised to integer powers."
    ],
    [
      "Scientific Notation",
      "N = k \\times 10^n \\quad (1 \\le k < 10, \\; n \\in \\mathbb{Z})",
      "Writing very large or very small numbers compactly."
    ],
    [
      "Simple Interest (SI)",
      "\\text{SI} = \\frac{P \\times R \\times T}{100}",
      "Calculating interest earned or paid on principal \\(P\\) at rate \\(R\\%\\) for \\(T\\) years."
    ],
    [
      "Total Amount in SI",
      "A = P + \\text{SI} = P\\left(1 + \\frac{RT}{100}\\right)",
      "Finding total maturity value or loan repayment."
    ],
    [
      "Principal from SI",
      "P = \\frac{\\text{SI} \\times 100}{R \\times T}",
      "Finding initial investment from interest earned."
    ],
    [
      "Rate from SI",
      "R = \\frac{\\text{SI} \\times 100}{P \\times T}",
      "Finding annual interest rate."
    ],
    [
      "Time from SI",
      "T = \\frac{\\text{SI} \\times 100}{P \\times R}",
      "Finding investment duration in years."
    ],
    [
      "Percentage Increase",
      "\\text{Increase \\%} = \\left(\\frac{\\text{New Value} - \\text{Original Value}}{\\text{Original Value}}\\right) \\times 100",
      "Calculating population growth or salary hikes."
    ],
    [
      "Percentage Decrease",
      "\\text{Decrease \\%} = \\left(\\frac{\\text{Original Value} - \\text{New Value}}{\\text{Original Value}}\\right) \\times 100",
      "Calculating depreciation or price drops."
    ],
    [
      "New Value after \\(x\\%\\) Increase",
      "\\text{New Value} = \\text{Original} \\times \\left(1 + \\frac{x}{100}\\right)",
      "Direct calculation after a percentage rise."
    ],
    [
      "New Value after \\(x\\%\\) Decrease",
      "\\text{New Value} = \\text{Original} \\times \\left(1 - \\frac{x}{100}\\right)",
      "Direct calculation after a percentage drop."
    ],
    [
      "Linear Pair Axiom",
      "\\angle AOC + \\angle BOC = 180^\\circ",
      "Finding adjacent angles on a straight line."
    ],
    [
      "Vertically Opposite Angles",
      "\\angle 1 = \\angle 3 \\text{ and } \\angle 2 = \\angle 4",
      "Finding equal opposite angles when two lines intersect."
    ],
    [
      "Parallel Lines — Corresponding Angles",
      "\\angle 1 = \\angle 5",
      "Equating matching-position angles cut by a transversal."
    ],
    [
      "Parallel Lines — Alternate Interior Angles",
      "\\angle 3 = \\angle 6",
      "Equating Z-shaped interior angles between parallel lines."
    ],
    [
      "Parallel Lines — Co-interior Angles",
      "\\angle 3 + \\angle 5 = 180^\\circ",
      "Finding supplementary same-side interior angles."
    ],
    [
      "Angle Sum Property of Triangle",
      "\\angle A + \\angle B + \\angle C = 180^\\circ",
      "Finding the third angle of any triangle."
    ],
    [
      "Exterior Angle Theorem",
      "\\angle ACD = \\angle A + \\angle B",
      "Finding an exterior angle from two opposite interior angles."
    ],
    [
      "Pythagoras Theorem",
      "c^2 = a^2 + b^2",
      "Finding the hypotenuse of a right-angled triangle."
    ],
    [
      "Converse of Pythagoras (Finding a Leg)",
      "a = \\sqrt{c^2 - b^2}",
      "Finding base or height when hypotenuse and one side are known."
    ],
    [
      "Triangle Congruence Criteria",
      "\\text{SSS}, \\quad \\text{SAS}, \\quad \\text{ASA}, \\quad \\text{AAS}, \\quad \\text{RHS}",
      "Proving two triangles are identical in shape and size."
    ],
    [
      "Area of Triangle",
      "A = \\frac{1}{2} \\times \\text{Base} \\times \\text{Height}",
      "Calculating area of any triangle when base and altitude are known."
    ],
    [
      "Base of Triangle from Area",
      "\\text{Base} = \\frac{2 \\times \\text{Area}}{\\text{Height}}",
      "Finding base length from area and height."
    ],
    [
      "Height of Triangle from Area",
      "\\text{Height} = \\frac{2 \\times \\text{Area}}{\\text{Base}}",
      "Finding altitude from area and base."
    ],
    [
      "Area of Right Triangle",
      "A = \\frac{1}{2} \\times \\text{Product of Perpendicular Legs}",
      "Quick area calculation for right triangles."
    ],
    [
      "Area of Parallelogram",
      "A = \\text{Base} \\times \\text{Height}",
      "Calculating area of slanted four-sided parallel figures."
    ],
    [
      "Perimeter of Parallelogram",
      "P = 2(a + b)",
      "Finding outer boundary of a parallelogram."
    ],
    [
      "Diameter of Circle",
      "d = 2r",
      "Finding diameter from radius."
    ],
    [
      "Circumference of Circle",
      "C = 2\\pi r = \\pi d",
      "Measuring wheel perimeter or circular fencing."
    ],
    [
      "Radius from Circumference",
      "r = \\frac{C}{2\\pi}",
      "Finding radius when circular boundary length is known."
    ],
    [
      "Area of Circle",
      "A = \\pi r^2 = \\frac{\\pi d^2}{4}",
      "Calculating circular floor, garden, or plate area."
    ],
    [
      "Perimeter of Semicircle",
      "P = \\pi r + 2r = r(\\pi + 2)",
      "Measuring the boundary of a half-circle including its diameter."
    ],
    [
      "Area of Semicircle",
      "A = \\frac{1}{2}\\pi r^2",
      "Calculating area of a half-circle."
    ],
    [
      "Perimeter of Quadrant",
      "P = \\frac{\\pi r}{2} + 2r",
      "Measuring the boundary of a quarter-circle."
    ],
    [
      "Area of Quadrant",
      "A = \\frac{1}{4}\\pi r^2",
      "Calculating area of a quarter-circle."
    ],
    [
      "Area of Circular Path (Ring/Annulus)",
      "A = \\pi(R^2 - r^2) = \\pi(R + r)(R - r)",
      "Calculating area of a track or border around a circular park."
    ],
    [
      "Distance Covered by a Wheel in \\(N\\) Revolutions",
      "\\text{Distance} = N \\times 2\\pi r",
      "Calculating vehicle travel distance from wheel rotations."
    ],
    [
      "Number of Revolutions of a Wheel",
      "N = \\frac{\\text{Total Distance}}{2\\pi r}",
      "Finding how many times a wheel rotates over a given distance."
    ],
    [
      "Arithmetic Mean (Ungrouped)",
      "\\bar{x} = \\frac{\\sum x_i}{n}",
      "Calculating average value of a data list."
    ],
    [
      "Weighted Mean",
      "\\bar{x}_w = \\frac{\\sum w_i x_i}{\\sum w_i}",
      "Calculating average when items have different weights or frequencies."
    ],
    [
      "Range of Data",
      "\\text{Range} = \\text{Maximum Value} - \\text{Minimum Value}",
      "Measuring the spread between highest and lowest values."
    ],
    [
      "Median (Odd Number of Observations)",
      "\\text{Median} = \\left(\\frac{n + 1}{2}\\right)^{\\text{th}} \\text{ observation (in sorted order)}",
      "Finding the middle value of an odd-sized dataset."
    ],
    [
      "Median (Even Number of Observations)",
      "\\text{Median} = \\frac{\\left(\\frac{n}{2}\\right)^{\\text{th}} \\text{ term} + \\left(\\frac{n}{2} + 1\\right)^{\\text{th}} \\text{ term}}{2}",
      "Finding the middle value of an even-sized dataset."
    ],
    [
      "Mode",
      "\\text{Mode} = \\text{Value occurring most frequently}",
      "Identifying the most popular or common item in data."
    ],
    [
      "Basic Empirical Probability",
      "P(E) = \\frac{\\text{Number of Favourable Trials}}{\\text{Total Number of Trials}}",
      "Estimating chance from coin tosses or dice rolls."
    ],
    [
      "Regular Polygon Perimeter",
      "P = n \\times s",
      "Finding perimeter of any \\(n\\)-sided equilateral polygon."
    ],
    [
      "Linear Equation Balance Rule",
      "ax + b = c \\implies x = \\frac{c - b}{a} \\quad (a \\neq 0)",
      "Solving one-variable linear equations."
    ]
  ],
  "Class 8 · Shared topics": [
    [
      "Square of a Sum",
      "(a + b)^2 = a^2 + 2ab + b^2",
      "Expanding binomial squares and mental squaring (e.g., \\(102^{2}\\))."
    ],
    [
      "Square of a Difference",
      "(a - b)^2 = a^2 - 2ab + b^2",
      "Expanding subtraction squares (e.g., \\(98^{2}\\))."
    ],
    [
      "Difference of Squares",
      "a^2 - b^2 = (a + b)(a - b)",
      "Fast factorization and mental multiplication (e.g., \\(53 \\times 47\\))."
    ],
    [
      "Sum of Squares (Variant 1)",
      "a^2 + b^2 = (a + b)^2 - 2ab",
      "Finding \\(a^2 + b^2\\) when \\(a + b\\) and \\(ab\\) are known."
    ],
    [
      "Sum of Squares (Variant 2)",
      "a^2 + b^2 = (a - b)^2 + 2ab",
      "Finding \\(a^2 + b^2\\) when \\(a - b\\) and \\(ab\\) are known."
    ],
    [
      "Sum and Difference Squares Added",
      "(a + b)^2 + (a - b)^2 = 2(a^2 + b^2)",
      "Simplifying symmetric algebraic expressions."
    ],
    [
      "Sum and Difference Squares Subtracted",
      "(a + b)^2 - (a - b)^2 = 4ab",
      "Finding \\(4ab\\) or converting between \\((a+b)^2\\) and \\((a-b)^2\\)."
    ],
    [
      "Product of Two Binomials",
      "(x + a)(x + b) = x^2 + (a + b)x + ab",
      "Multiplying linear binomials and splitting the middle term."
    ],
    [
      "Product with Negative Constants",
      "(x - a)(x - b) = x^2 - (a + b)x + ab",
      "Factoring quadratics with positive constant and negative middle term."
    ],
    [
      "Reciprocal Square Identity 1",
      "\\left(x + \\frac{1}{x}\\right)^2 = x^2 + \\frac{1}{x^2} + 2",
      "Finding \\(x^2 + \\frac{1}{x^2}\\) when \\(x + \\frac{1}{x}\\) is given."
    ],
    [
      "Reciprocal Square Identity 2",
      "\\left(x - \\frac{1}{x}\\right)^2 = x^2 + \\frac{1}{x^2} - 2",
      "Finding \\(x^2 + \\frac{1}{x^2}\\) when \\(x - \\frac{1}{x}\\) is given."
    ],
    [
      "Degree of a Product of Polynomials",
      "\\deg(P(x) \\cdot Q(x)) = \\deg(P(x)) + \\deg(Q(x))",
      "Determining the highest power after multiplying polynomials."
    ],
    [
      "Pythagorean Triplet Generator",
      "(2m, \\; m^2 - 1, \\; m^2 + 1) \\quad (m > 1)",
      "Generating integer right-triangle side triples."
    ],
    [
      "Sum of First \\(n\\) Odd Natural Numbers",
      "1 + 3 + 5 + \\dots + (2n - 1) = n^2",
      "Expressing perfect squares as sums of consecutive odd numbers."
    ],
    [
      "Non-Square Numbers Between \\(n^{2}\\) and \\((n+1)^2\\)",
      "\\text{Count} = 2n",
      "Finding how many integers lie between two consecutive squares."
    ],
    [
      "Difference of Consecutive Squares",
      "(n + 1)^2 - n^2 = 2n + 1",
      "Quickly computing differences like \\(51^2 - 50^2\\)."
    ],
    [
      "Product Square Root Rule",
      "\\sqrt{a \\times b} = \\sqrt{a} \\times \\sqrt{b} \\quad (a, b \\ge 0)",
      "Simplifying radicals by prime factorization."
    ],
    [
      "Quotient Square Root Rule",
      "\\sqrt{\\frac{a}{b}} = \\frac{\\sqrt{a}}{\\sqrt{b}} \\quad (a \\ge 0, \\; b > 0)",
      "Finding square roots of fractions and decimals."
    ],
    [
      "Digits in Square Root",
      "\\text{If } N \\text{ has } n \\text{ digits, } \\sqrt{N} \\text{ has } \\frac{n}{2} \\text{ (even) or } \\frac{n+1}{2} \\text{ (odd) digits}",
      "Estimating the size of a square root before calculation."
    ],
    [
      "Product Cube Root Rule",
      "\\sqrt[3]{a \\times b} = \\sqrt[3]{a} \\times \\sqrt[3]{b}",
      "Finding cube roots via prime triplets."
    ],
    [
      "Quotient Cube Root Rule",
      "\\sqrt[3]{\\frac{a}{b}} = \\frac{\\sqrt[3]{a}}{\\sqrt[3]{b}} \\quad (b \\neq 0)",
      "Finding cube roots of fractional numbers."
    ],
    [
      "Negative Cube Root Rule",
      "\\sqrt[3]{-a} = -\\sqrt[3]{a}",
      "Computing cube roots of negative integers."
    ],
    [
      "Hardy-Ramanujan Taxicab Identity",
      "1729 = 12^3 + 1^3 = 10^3 + 9^3",
      "Smallest number expressible as the sum of two cubes in two different ways."
    ],
    [
      "Discount Formula",
      "\\text{Discount} = \\text{Marked Price (MP)} - \\text{Selling Price (SP)}",
      "Finding the price reduction offered on tag price."
    ],
    [
      "Discount Percentage",
      "\\text{Discount \\%} = \\left(\\frac{\\text{Discount}}{\\text{MP}}\\right) \\times 100",
      "Calculating percentage off on retail goods."
    ],
    [
      "Selling Price after Discount",
      "\\text{SP} = \\text{MP} \\times \\left(1 - \\frac{\\text{Discount \\%}}{100}\\right)",
      "Computing final sale price before tax."
    ],
    [
      "Marked Price from SP and Discount %",
      "\\text{MP} = \\frac{\\text{SP} \\times 100}{100 - \\text{Discount \\%}}",
      "Finding original tag price before discount."
    ],
    [
      "Successive Discounts (\\(d_1\\%\\) and \\(d_2\\%\\))",
      "\\text{Equivalent Single Discount \\%} = d_1 + d_2 - \\frac{d_1 d_2}{100}",
      "Finding net discount when two discounts are applied one after another."
    ],
    [
      "Sales Tax / GST Calculation",
      "\\text{Tax Amount} = \\frac{\\text{GST \\%}}{100} \\times \\text{SP}, \\quad \\text{Final Bill} = \\text{SP} + \\text{Tax Amount}",
      "Calculating total invoice amount including tax."
    ],
    [
      "Overhead Expenses in CP",
      "\\text{Effective CP} = \\text{Purchase Price} + \\text{Overhead Expenses (transport, repairs)}",
      "Finding true cost price before computing profit/loss."
    ],
    [
      "Compound Interest (Compounded Annually)",
      "A = P\\left(1 + \\frac{R}{100}\\right)^n, \\quad \\text{CI} = A - P",
      "Calculating compound growth on savings or loans annually."
    ],
    [
      "Compound Interest (Compounded Half-Yearly)",
      "A = P\\left(1 + \\frac{R}{200}\\right)^{2n}",
      "Calculating interest when compounded every \\(6\\) months."
    ],
    [
      "Compound Interest (Compounded Quarterly)",
      "A = P\\left(1 + \\frac{R}{400}\\right)^{4n}",
      "Calculating bank interest compounded every \\(3\\) months."
    ],
    [
      "Compound Interest (Compounded Monthly)",
      "A = P\\left(1 + \\frac{R}{1200}\\right)^{12n}",
      "Calculating monthly compounded balances."
    ],
    [
      "Compound Interest with Variable Annual Rates (\\(R_1, R_2, R_3\\))",
      "A = P\\left(1 + \\frac{R_1}{100}\\right)\\left(1 + \\frac{R_2}{100}\\right)\\left(1 + \\frac{R_3}{100}\\right)",
      "Calculating multi-year growth when interest rates change each year."
    ],
    [
      "Compound Interest for Fractional Time (\\(n\\frac{a}{b}\\) years)",
      "A = P\\left(1 + \\frac{R}{100}\\right)^n \\left(1 + \\frac{\\frac{a}{b}R}{100}\\right)",
      "Computing amount for periods like \\(2\\frac{1}{2}\\) years compounded annually."
    ],
    [
      "Population Growth Formula",
      "P_n = P_0\\left(1 + \\frac{R}{100}\\right)^n",
      "Predicting future population after \\(n\\) years at \\(R\\%\\) growth."
    ],
    [
      "Depreciation Formula",
      "V_n = V_0\\left(1 - \\frac{R}{100}\\right)^n",
      "Calculating reduced value of vehicles or machinery over time."
    ],
    [
      "Difference Between CI and SI for 2 Years",
      "\\text{CI} - \\text{SI} = P\\left(\\frac{R}{100}\\right)^2",
      "Quickly finding extra interest earned under compounding over \\(2\\) years."
    ],
    [
      "Difference Between CI and SI for 3 Years",
      "\\text{CI} - \\text{SI} = P\\left(\\frac{R}{100}\\right)^2\\left(3 + \\frac{R}{100}\\right)",
      "Quickly finding CI vs. SI difference over \\(3\\) years."
    ],
    [
      "Sum of Interior Angles of \\(n\\)-gon",
      "\\text{Sum} = (n - 2) \\times 180^\\circ",
      "Finding total interior angle sum of any polygon."
    ],
    [
      "Each Interior Angle of Regular \\(n\\)-gon",
      "\\theta_{\\text{int}} = \\frac{(n - 2) \\times 180^\\circ}{n}",
      "Finding one interior angle of a regular polygon."
    ],
    [
      "Sum of Exterior Angles of Any Convex Polygon",
      "\\text{Sum} = 360^\\circ",
      "Always \\(360^{\\circ }\\) regardless of the number of sides."
    ],
    [
      "Each Exterior Angle of Regular \\(n\\)-gon",
      "\\theta_{\\text{ext}} = \\frac{360^\\circ}{n}",
      "Finding exterior angle or number of sides (\\(n = \\frac{360^\\circ}{\\theta_{\\text{ext}}}\\))."
    ],
    [
      "Number of Diagonals in an \\(n\\)-sided Polygon",
      "D = \\frac{n(n - 3)}{2}",
      "Counting total diagonals inside any polygon."
    ],
    [
      "Angle Sum of a Quadrilateral",
      "\\angle A + \\angle B + \\angle C + \\angle D = 360^\\circ",
      "Finding the fourth angle of any four-sided shape."
    ],
    [
      "Area of Trapezium",
      "A = \\frac{1}{2} \\times (a + b) \\times h",
      "Finding area when one pair of opposite sides (\\(a, b\\)) is parallel."
    ],
    [
      "Area of Rhombus",
      "A = \\frac{1}{2} \\times d_1 \\times d_2",
      "Finding area of a diamond/rhombus from its two diagonals."
    ],
    [
      "Side of Rhombus from Diagonals",
      "s = \\frac{1}{2}\\sqrt{d_1^2 + d_2^2}",
      "Finding side length using perpendicular bisecting diagonals."
    ],
    [
      "Area of General Quadrilateral",
      "A = \\frac{1}{2} \\times d \\times (h_1 + h_2)",
      "Finding area using one diagonal (\\(d\\)) and two perpendicular offsets (\\(h_1, h_2\\))."
    ],
    [
      "Area of Kite",
      "A = \\frac{1}{2} \\times d_1 \\times d_2",
      "Finding area of a kite from its perpendicular diagonals."
    ],
    [
      "Lateral Surface Area (LSA) of Cube",
      "\\text{LSA} = 4a^2",
      "Finding area of the \\(4\\) vertical walls of a cube."
    ],
    [
      "Total Surface Area (TSA) of Cube",
      "\\text{TSA} = 6a^2",
      "Finding total wrapping/painting area of a cube."
    ],
    [
      "Diagonal of Cube",
      "d = \\sqrt{3}a",
      "Finding the longest rod that fits inside a cubical box."
    ],
    [
      "Lateral Surface Area (Area of 4 Walls) of Cuboid",
      "\\text{LSA} = 2h(l + b)",
      "Calculating wall painting area of a rectangular room."
    ],
    [
      "Total Surface Area (TSA) of Cuboid",
      "\\text{TSA} = 2(lb + bh + hl)",
      "Calculating total cardboard or surface area of a box."
    ],
    [
      "Diagonal of Cuboid",
      "d = \\sqrt{l^2 + b^2 + h^2}",
      "Finding the longest object that fits diagonally inside a rectangular room/box."
    ],
    [
      "Curved Surface Area (CSA) of Cylinder",
      "\\text{CSA} = 2\\pi rh",
      "Finding label area around a cylindrical can or pillar."
    ],
    [
      "Total Surface Area (TSA) of Closed Cylinder",
      "\\text{TSA} = 2\\pi r(r + h) = 2\\pi rh + 2\\pi r^2",
      "Finding total metal sheet required for a closed cylindrical drum."
    ],
    [
      "TSA of Open-Top Cylinder",
      "\\text{TSA}_{\\text{open}} = 2\\pi rh + \\pi r^2",
      "Finding surface area of an open cylindrical bucket or glass."
    ],
    [
      "Volume of Cylinder",
      "V = \\pi r^2 h",
      "Finding liquid capacity of cylindrical pipes, wells, and tanks."
    ],
    [
      "Euler's Formula for 3D Polyhedra",
      "F + V - E = 2",
      "Verifying faces, vertices, and edges of prisms and pyramids."
    ],
    [
      "Work Done Rate",
      "\\text{1 Day's Work} = \\frac{1}{\\text{Total Days to Complete Work}}",
      "Solving time-and-work problems."
    ],
    [
      "Combined Time for Two Workers (\\(A\\) and \\(B\\))",
      "T = \\frac{xy}{x + y}",
      "Finding days required when two people work together."
    ],
    [
      "Pipes & Cisterns (Filling + Emptying)",
      "\\text{Net 1-Hour Fill} = \\frac{1}{x} - \\frac{1}{y}",
      "Finding tank fill time when an inlet fills in \\(x\\) hrs and an outlet drains in \\(y\\) hrs."
    ],
    [
      "Man-Days Formula",
      "M_1 D_1 H_1 = M_2 D_2 H_2",
      "Scaling workforce, days, and daily working hours for equal work."
    ],
    [
      "Cartesian Quadrant Signs",
      "\\text{Q1 } (+, +), \\quad \\text{Q2 } (-, +), \\quad \\text{Q3 } (-, -), \\quad \\text{Q4 } (+, -)",
      "Plotting \\((x, y)\\) coordinates on graph paper."
    ],
    [
      "Equation of X-Axis & Y-Axis",
      "\\text{X-axis: } y = 0; \\quad \\text{Y-axis: } x = 0",
      "Identifying coordinates lying directly on the axes."
    ],
    [
      "Probability of an Event (Classical)",
      "P(E) = \\frac{n(E)}{n(S)}",
      "Computing theoretical probability in cards, dice, and coins."
    ],
    [
      "Complementary Event Probability",
      "P(\\bar{E}) = 1 - P(E)",
      "Finding the probability that an event does not happen."
    ]
  ],
  "Class 9 · Shared topics": [
    [
      "Rationalizing Denominator Type 1",
      "\\frac{1}{\\sqrt{a}} = \\frac{\\sqrt{a}}{a}",
      "Removing single square roots from denominators."
    ],
    [
      "Rationalizing Denominator Type 2",
      "\\frac{1}{\\sqrt{a} + \\sqrt{b}} = \\frac{\\sqrt{a} - \\sqrt{b}}{a - b}",
      "Rationalizing binomial surd denominators using conjugates."
    ],
    [
      "Rationalizing Denominator Type 3",
      "\\frac{1}{a + \\sqrt{b}} = \\frac{a - \\sqrt{b}}{a^2 - b}",
      "Simplifying expressions with mixed rational and irrational denominators."
    ],
    [
      "Surd Conjugates Product",
      "(\\sqrt{a} + \\sqrt{b})(\\sqrt{a} - \\sqrt{b}) = a - b",
      "Eliminating square roots during multiplication."
    ],
    [
      "Surd Binomial Square",
      "(\\sqrt{a} \\pm \\sqrt{b})^2 = a + b \\pm 2\\sqrt{ab}",
      "Expanding squares of radical expressions."
    ],
    [
      "Fractional Exponent Definition",
      "a^{m/n} = (\\sqrt[n]{a})^m = \\sqrt[n]{a^m} \\quad (a > 0)",
      "Converting between radical notation and rational exponents."
    ],
    [
      "Nested Radical Simplification",
      "\\sqrt{(a + b) \\pm 2\\sqrt{ab}} = \\sqrt{a} \\pm \\sqrt{b} \\quad (a > b > 0)",
      "Finding square roots of expressions like \\(\\sqrt{7+4\\sqrt{3}}\\)."
    ],
    [
      "Square of a Trinomial",
      "(a + b + c)^2 = a^2 + b^2 + c^2 + 2ab + 2bc + 2ca",
      "Expanding three-term squares."
    ],
    [
      "Trinomial with Minus Signs",
      "(a - b - c)^2 = a^2 + b^2 + c^2 - 2ab + 2bc - 2ca",
      "Expanding signed trinomial squares accurately."
    ],
    [
      "Cube of a Sum (Factored Form)",
      "(a + b)^3 = a^3 + b^3 + 3ab(a + b)",
      "Finding \\(a^3 + b^3\\) when \\(a + b\\) and \\(ab\\) are known."
    ],
    [
      "Cube of a Sum (Expanded Form)",
      "(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3",
      "Full polynomial expansion of a cubic binomial."
    ],
    [
      "Cube of a Difference (Factored Form)",
      "(a - b)^3 = a^3 - b^3 - 3ab(a - b)",
      "Finding \\(a^3 - b^3\\) when \\(a - b\\) and \\(ab\\) are known."
    ],
    [
      "Cube of a Difference (Expanded Form)",
      "(a - b)^3 = a^3 - 3a^2b + 3ab^2 - b^3",
      "Full polynomial expansion of \\((a - b)^3\\)."
    ],
    [
      "Sum of Two Cubes",
      "a^3 + b^3 = (a + b)(a^2 - ab + b^2)",
      "Factoring cubic sums in algebra."
    ],
    [
      "Difference of Two Cubes",
      "a^3 - b^3 = (a - b)(a^2 + ab + b^2)",
      "Factoring cubic differences in algebra."
    ],
    [
      "Sum of Cubes Variant",
      "a^3 + b^3 = (a + b)^3 - 3ab(a + b)",
      "Evaluating \\(a^3 + b^3\\) directly from sum and product."
    ],
    [
      "Difference of Cubes Variant",
      "a^3 - b^3 = (a - b)^3 + 3ab(a - b)",
      "Evaluating \\(a^3 - b^3\\) directly from difference and product."
    ],
    [
      "Three-Variable Cubic Identity",
      "a^3 + b^3 + c^3 - 3abc = (a + b + c)(a^2 + b^2 + c^2 - ab - bc - ca)",
      "Factoring symmetric three-variable cubic polynomials."
    ],
    [
      "Half-Square Form of Cubic Identity",
      "a^3 + b^3 + c^3 - 3abc = \\frac{1}{2}(a + b + c)[(a - b)^2 + (b - c)^2 + (c - a)^2]",
      "Proving \\(a^3 + b^3 + c^3 \\ge 3abc\\) or \\(a = b = c\\)."
    ],
    [
      "Conditional Cubic Identity",
      "\\text{If } a + b + c = 0, \\text{ then } a^3 + b^3 + c^3 = 3abc",
      "Instantly evaluating expressions like \\((-12)^3 + 7^3 + 5^3\\)."
    ],
    [
      "Reciprocal Cube Identity 1",
      "x^3 + \\frac{1}{x^3} = \\left(x + \\frac{1}{x}\\right)^3 - 3\\left(x + \\frac{1}{x}\\right)",
      "Evaluating reciprocal cubes when \\(x + \\frac{1}{x}\\) is given."
    ],
    [
      "Reciprocal Cube Identity 2",
      "x^3 - \\frac{1}{x^3} = \\left(x - \\frac{1}{x}\\right)^3 + 3\\left(x - \\frac{1}{x}\\right)",
      "Evaluating reciprocal cubes when \\(x - \\frac{1}{x}\\) is given."
    ],
    [
      "Sophie Germain Identity",
      "a^4 + 4b^4 = (a^2 + 2b^2 + 2ab)(a^2 + 2b^2 - 2ab)",
      "Factoring fourth-degree binomials."
    ],
    [
      "Zero of a Linear Polynomial",
      "p(x) = ax + b = 0 \\implies x = -\\frac{b}{a} \\quad (a \\neq 0)",
      "Finding the root of a linear polynomial."
    ],
    [
      "Remainder Theorem",
      "\\text{Remainder of } p(x) \\div (x - a) \\text{ is } p(a)",
      "Finding remainder without performing polynomial long division."
    ],
    [
      "Factor Theorem",
      "(x - a) \\text{ is a factor of } p(x) \\iff p(a) = 0",
      "Testing linear factors of higher-degree polynomials."
    ],
    [
      "Midpoint Theorem",
      "\\text{Segment joining midpoints of two sides of } \\triangle ABC: DE \\parallel BC \\text{ and } DE = \\frac{1}{2}BC",
      "Finding lengths and proving parallel lines inside triangles."
    ],
    [
      "Equal Base Triangles Area Theorem",
      "\\text{Triangles\\ on\\ the\\ same\\ base\\ and\\ between\\ same\\ parallels\\ have\\ equal\\ area}",
      "Comparing areas of geometric figures."
    ],
    [
      "Triangle vs. Parallelogram Area Theorem",
      "\\text{Area}(\\triangle) = \\frac{1}{2}\\text{Area}(\\text{Parallelogram on same base & parallels})",
      "Relating triangle and parallelogram areas."
    ],
    [
      "Median Area Bisection",
      "\\text{A\\ median\\ divides\\ a\\ triangle\\ into\\ two\\ triangles\\ of\\ equal\\ area}",
      "Splitting triangle areas into halves or sixths (via centroid)."
    ],
    [
      "Central Angle Theorem (Circles)",
      "\\text{Angle subtended by an arc at center} = 2 \\times \\text{Angle at remaining circle}",
      "Finding inscribed and central angles in circles."
    ],
    [
      "Angles in the Same Segment",
      "\\text{Angles\\ subtended\\ by\\ the\\ same\\ arc\\ in\\ the\\ same\\ segment\\ are\\ equal}",
      "Solving circle angle-chasing problems."
    ],
    [
      "Angle in a Semicircle",
      "\\text{Angle inscribed in a semicircle} = 90^\\circ",
      "Forming right triangles inside circles using the diameter."
    ],
    [
      "Cyclic Quadrilateral Opposite Angles",
      "\\angle A + \\angle C = 180^\\circ \\quad \\text{and} \\quad \\angle B + \\angle D = 180^\\circ",
      "Finding opposite angles of a four-sided figure inscribed in a circle."
    ],
    [
      "Cyclic Quadrilateral Exterior Angle",
      "\\text{Exterior angle} = \\text{Interior opposite angle}",
      "Solving cyclic polygon angle problems quickly."
    ],
    [
      "Perpendicular from Center to Chord",
      "\\text{Perpendicular from center bisects the chord } (AM = MB)",
      "Using Pythagoras theorem (\\(r^2 = d^2 + (c/2)^2\\)) to find chord length or radius."
    ],
    [
      "Chord-Radius-Distance Relation",
      "r^2 = d^2 + \\left(\\frac{L}{2}\\right)^2",
      "Computing chord length \\(L\\) at distance \\(d\\) from center."
    ],
    [
      "Semi-Perimeter of Triangle (\\(s\\))",
      "s = \\frac{a + b + c}{2}",
      "First step in applying Heron's formula."
    ],
    [
      "Heron's Formula",
      "\\text{Area} = \\sqrt{s(s - a)(s - b)(s - c)}",
      "Calculating triangle area when all three side lengths (\\(a, b, c\\)) are known."
    ],
    [
      "Area of Equilateral Triangle",
      "A = \\frac{\\sqrt{3}}{4}a^2",
      "Direct area formula when all three sides equal \\(a\\)."
    ],
    [
      "Height (Altitude) of Equilateral Triangle",
      "h = \\frac{\\sqrt{3}}{2}a",
      "Finding altitude of an equilateral triangle."
    ],
    [
      "Area of Isosceles Triangle (Equal sides \\(a\\), base \\(b\\))",
      "A = \\frac{b}{4}\\sqrt{4a^2 - b^2}",
      "Direct area calculation for isosceles triangles."
    ],
    [
      "Slant Height of Cone (\\(l\\))",
      "l = \\sqrt{r^2 + h^2}",
      "Finding slant edge length of a cone from radius and vertical height."
    ],
    [
      "Height of Cone from Slant Height",
      "h = \\sqrt{l^2 - r^2}",
      "Finding vertical height when slant height and radius are known."
    ],
    [
      "Radius of Cone from Slant Height",
      "r = \\sqrt{l^2 - h^2}",
      "Finding base radius when slant height and vertical height are known."
    ],
    [
      "Curved Surface Area (CSA) of Cone",
      "\\text{CSA} = \\pi rl",
      "Calculating canvas needed for a conical tent or birthday cap."
    ],
    [
      "Total Surface Area (TSA) of Cone",
      "\\text{TSA} = \\pi r(r + l) = \\pi rl + \\pi r^2",
      "Finding total surface area of a solid cone including its circular base."
    ],
    [
      "Volume of Cone",
      "V = \\frac{1}{3}\\pi r^2 h",
      "Calculating volume of conical funnels, heaps of grain, or cups (\\(1/3\\) of cylinder)."
    ],
    [
      "Surface Area of Sphere",
      "\\text{SA} = 4\\pi r^2 = \\pi d^2",
      "Calculating leather/material needed for a spherical ball."
    ],
    [
      "Volume of Sphere",
      "V = \\frac{4}{3}\\pi r^3 = \\frac{1}{6}\\pi d^3",
      "Calculating volume of spherical tanks, globes, or marbles."
    ],
    [
      "Total Surface Area (TSA) of Solid Hemisphere",
      "\\text{TSA} = 3\\pi r^2",
      "Finding total surface area of a solid half-sphere including its flat circular face."
    ],
    [
      "Volume of Hemisphere",
      "V = \\frac{2}{3}\\pi r^3",
      "Calculating capacity of hemispherical bowls or domes."
    ],
    [
      "Volume of Spherical Shell",
      "V = \\frac{4}{3}\\pi(R^3 - r^3)",
      "Finding metal volume in a hollow spherical ball."
    ],
    [
      "Volume of Hemispherical Shell",
      "V = \\frac{2}{3}\\pi(R^3 - r^3)",
      "Finding material volume in a thick hemispherical bowl."
    ],
    [
      "Outer & Inner CSA of Hemispherical Bowl",
      "\\text{Total Curved Area} = 2\\pi(R^2 + r^2), \\quad \\text{TSA} = 2\\pi(R^2 + r^2) + \\pi(R^2 - r^2) = \\pi(3R^2 + r^2)",
      "Painting or plating thick hollow bowls."
    ],
    [
      "Class Mark (Mid-Value) in Statistics",
      "\\text{Class Mark} = \\frac{\\text{Upper Class Limit} + \\text{Lower Class Limit}}{2}",
      "Finding representative midpoints for grouped frequency tables."
    ],
    [
      "Class Size (Width)",
      "h = \\text{Upper Limit} - \\text{Lower Limit}",
      "Determining interval width in histograms and grouped data."
    ],
    [
      "Experimental Probability",
      "P(E) = \\frac{\\text{Number of Trials Where } E \\text{ Happened}}{\\text{Total Number of Trials}}",
      "Computing empirical probability from survey or experiment logs."
    ],
    [
      "Sum of Probabilities of All Elementary Events",
      "P(E_1) + P(E_2) + \\dots + P(E_n) = 1",
      "Finding missing probabilities in a complete outcome table."
    ]
  ],
  "Class 10 · Shared topics": [
    [
      "Sec + Tan Reciprocal",
      "\\sec\\theta + \\tan\\theta = \\frac{1}{\\sec\\theta - \\tan\\theta}",
      "Solving Class 10 trigonometric proof identities fast"
    ],
    [
      "Csc + Cot Reciprocal",
      "\\csc\\theta + \\cot\\theta = \\frac{1}{\\csc\\theta - \\cot\\theta}",
      "Solving Class 10 cosecant-cotangent identity questions"
    ],
    [
      "Terminating Decimal Check",
      "\\text{Denominator } q = 2^n \\times 5^m \\quad (n, m \\ge 0)",
      "Checking if rational number \\(p/q\\) ends without repeating (Class 10)"
    ],
    [
      "Cosecant Standard Values",
      "\\csc 0^\\circ = \\infty, \\; \\csc 30^\\circ = 2, \\; \\csc 45^\\circ = \\sqrt{2}, \\; \\csc 60^\\circ = \\frac{2}{\\sqrt{3}}, \\; \\csc 90^\\circ = 1",
      "Direct lookup for Class 10 trigonometric value problems"
    ],
    [
      "Secant Standard Values",
      "\\sec 0^\\circ = 1, \\; \\sec 30^\\circ = \\frac{2}{\\sqrt{3}}, \\; \\sec 45^\\circ = \\sqrt{2}, \\; \\sec 60^\\circ = 2, \\; \\sec 90^\\circ = \\infty",
      "Direct lookup for Class 10 trigonometric value problems"
    ],
    [
      "Cotangent Standard Values",
      "\\cot 0^\\circ = \\infty, \\; \\cot 30^\\circ = \\sqrt{3}, \\; \\cot 45^\\circ = 1, \\; \\cot 60^\\circ = \\frac{1}{\\sqrt{3}}, \\; \\cot 90^\\circ = 0",
      "Direct lookup for Class 10 trigonometric value problems"
    ],
    [
      "Sixth Power Trig Identity",
      "\\sin^6\\theta + \\cos^6\\theta = 1 - 3\\sin^2\\theta\\cos^2\\theta",
      "Solving Class 10 Board Exam HOTS identity proofs"
    ],
    [
      "Leap Year 53 Sundays Prob.",
      "P(53\\text{ Sundays in Leap Year}) = \\frac{2}{7}",
      "Classic Class 10 board exam calendar probability question"
    ],
    [
      "Non-Leap Year 53 Sundays",
      "P(53\\text{ Sundays in Ordinary Year}) = \\frac{1}{7}",
      "Classic Class 10 board exam calendar probability question"
    ],
    [
      "Logarithm Definition (Class 10 State)",
      "a^x = N \\iff \\log_a N = x \\quad (a > 0, \\; a \\neq 1, \\; N > 0)",
      "Converting exponential equations to logarithmic form (TS/AP Class 10)"
    ],
    [
      "Set Union Cardinality (2 Sets)",
      "n(A \\cup B) = n(A) + n(B) - n(A \\cap B)",
      "Venn diagram word problems (Class 10 Sets chapter)"
    ],
    [
      "Quadratic Sum of Squares",
      "\\alpha^2 + \\beta^2 = (\\alpha + \\beta)^2 - 2\\alpha\\beta = \\frac{b^2 - 2ac}{a^2}",
      "Class 10 polynomial zero manipulation"
    ],
    [
      "AP Zero Term Condition",
      "a_m = n \\text{ and } a_n = m \\implies a_{m+n} = 0",
      "Classic Class 10 AP board exam shortcut"
    ],
    [
      "AP Equal Sum Condition",
      "S_m = S_n \\implies S_{m+n} = 0",
      "Classic Class 10 AP sum shortcut"
    ],
    [
      "Trigonometric Identity (a sin + b cos)",
      "\\text{If } a\\sin\\theta + b\\cos\\theta = c, \\text{ then } a\\cos\\theta - b\\sin\\theta = \\pm\\sqrt{a^2 + b^2 - c^2}",
      "Class 10 board exam HOTS trigonometry elimination identity"
    ],
    [
      "Cloud & Lake Reflection Height",
      "H = h\\left(\\frac{\\tan\\beta + \\tan\\alpha}{\\tan\\beta - \\tan\\alpha}\\right)",
      "Classic Class 10 trigonometry height of cloud above lake"
    ],
    [
      "Symmetric Sum of Zeros (Reciprocal Sq.)",
      "\\frac{1}{\\alpha^2} + \\frac{1}{\\beta^2} = \\frac{\\alpha^2 + \\beta^2}{(\\alpha\\beta)^2} = \\frac{b^2 - 2ac}{c^2}",
      "Class 10 polynomial board exam symmetric root evaluation"
    ],
    [
      "AP Ratio of \\(m\\text{th}\\) and \\(n\\text{th}\\) Terms",
      "m \\cdot a_m = n \\cdot a_n \\implies a_{m+n} = 0",
      "High-frequency Class 10 AP proof shortcut"
    ],
    [
      "Four Equal Circles in a Square",
      "r = \\frac{a}{4} \\quad \\vert{} \\quad \\text{Corner Gap Area} = a^2\\left(1 - \\frac{\\pi}{4}\\right)",
      "Shaded region between 4 touching circles inside a square (Class 10)"
    ],
    [
      "Capsule (Cylinder + 2 Hemispheres)",
      "\\text{TSA} = 2\\pi rh + 4\\pi r^2, \\quad V = \\pi r^2 h + \\frac{4}{3}\\pi r^3",
      "Class 10 surface area & volume of capsule/gulab jamun solid"
    ],
    [
      "Toy (Cone Mounted on Hemisphere)",
      "\\text{TSA} = \\pi rl + 2\\pi r^2, \\quad V = \\frac{1}{3}\\pi r^2 h + \\frac{2}{3}\\pi r^3",
      "Class 10 surface area & volume of conical-hemispherical toy"
    ],
    [
      "Trig Identity: \\(\\tan\\theta + \\cot\\theta\\)",
      "\\tan\\theta + \\cot\\theta = \\sec\\theta\\csc\\theta = \\frac{1}{\\sin\\theta\\cos\\theta}",
      "Frequent Class 10 trigonometric simplification identity"
    ],
    [
      "Trig Identity: \\(\\sec^2\\theta + \\csc^2\\theta\\)",
      "\\sec^2\\theta + \\csc^2\\theta = \\sec^2\\theta \\cdot \\csc^2\\theta",
      "Sum equals product identity in Class 10 trigonometry"
    ],
    [
      "Eliminating \\(\\theta \\) from \\(x = a\\cos\\theta, y = b\\sin\\theta\\)",
      "\\frac{x^2}{a^2} + \\frac{y^2}{b^2} = 1",
      "Classic Class 10 trigonometry parameter elimination question"
    ],
    [
      "Ogive Intersection X-Coordinate",
      "x\\text{-coordinate of Less-Than & More-Than Ogive} = \\text{Median}",
      "Graphical determination of Median in Class 10 Statistics"
    ],
    [
      "Symmetric Sum \\(\\alpha^2\\beta + \\alpha\\beta^2\\)",
      "\\alpha^2\\beta + \\alpha\\beta^2 = \\alpha\\beta(\\alpha + \\beta) = -\\frac{bc}{a^2}",
      "Class 10 polynomial board exam zero-manipulation shortcut"
    ],
    [
      "Quadratic with Roots \\(\\alpha^2/\\beta, \\beta^2/\\alpha\\)",
      "acx^2 + (b^2 - 3abc)x + c^2 = 0",
      "Forming transformed quadratic equations in Class 10 HOTS"
    ],
    [
      "AP Sum of First \\(p\\) Terms = \\(q\\), \\(q\\) = \\(p\\)",
      "S_{p+q} = -(p + q)",
      "Classic Class 10 AP board exam shortcut"
    ],
    [
      "Trigonometric Bounds (\\(0^\\circ \\le \\theta \\le 90^\\circ\\))",
      "0 \\le \\sin\\theta \\le 1, \\quad 0 \\le \\cos\\theta \\le 1, \\quad \\sec\\theta \\ge 1, \\quad \\csc\\theta \\ge 1",
      "Checking valid values in Class 10 Trigonometry MCQs"
    ],
    [
      "Minimum Value of \\(a\\tan^2\\theta + b\\cot^2\\theta\\)",
      "\\text{Min} = 2\\sqrt{ab} \\quad (\\text{occurs when } \\tan^2\\theta = \\sqrt{b/a})",
      "Finding minimum value using AM \\(\\ge \\) GM (Class 10 HOTS)"
    ],
    [
      "Minimum Value of \\(a\\sec^2\\theta + b\\csc^2\\theta\\)",
      "\\text{Min} = (\\sqrt{a} + \\sqrt{b})^2",
      "Class 10 / NTSE trigonometry optimization shortcut"
    ],
    [
      "Tower Height with Complementary Angles",
      "h = \\sqrt{a \\cdot b} \\quad (\\text{when } \\alpha + \\beta = 90^\\circ)",
      "Classic Class 10 board proof: height is geometric mean of distances \\(a, b\\)"
    ],
    [
      "Ogive Construction (Less-Than Plot)",
      "\\text{Plot } (\\text{Upper Class Limit}, \\; \\text{Cumulative Frequency})",
      "Drawing less-than cumulative frequency curve (Class 10)"
    ],
    [
      "Ogive Construction (More-Than Plot)",
      "\\text{Plot } (\\text{Lower Class Limit}, \\; \\text{More-Than CF})",
      "Drawing more-than cumulative frequency curve (Class 10)"
    ],
    [
      "Recurring Deposit (RD) Interest",
      "I = P \\times \\frac{n(n + 1)}{2 \\times 12} \\times \\frac{r}{100}",
      "Calculating interest on monthly bank recurring deposits (ICSE Class 10)"
    ],
    [
      "Annual Dividend Income (Shares)",
      "\\text{Annual Income} = \\text{Number of Shares} \\times \\text{Nominal Value} \\times \\frac{\\text{Dividend \\%}}{100}",
      "Calculating yearly dividend earned from company shares (ICSE Class 10)"
    ],
    [
      "CGST & SGST Split (Intra-State)",
      "\\text{CGST} = \\text{SGST} = \\frac{1}{2} \\times \\text{Total GST}",
      "Splitting GST equally between Central and State governments (Class 10)"
    ],
    [
      "Inclusion-Exclusion (3 Sets)",
      "n(A \\cup B \\cup C) = n(A) + n(B) + n(C) - n(A \\cap B) - n(B \\cap C) - n(C \\cap A) + n(A \\cap B \\cap C)",
      "Solving three-circle Venn diagram survey problems (Class 10 Sets)"
    ],
    [
      "Geometric Progression \\(n\\text{th}\\) Term",
      "a_n = a \\cdot r^{n-1}",
      "Finding terms in doubling/halving sequences (Class 10 State Boards)"
    ],
    [
      "Geometric Progression Sum (\\(n\\) Terms)",
      "S_n = \\frac{a(r^n - 1)}{r - 1} \\text{ } (r > 1) \\quad \\vert{} \\quad \\frac{a(1 - r^n)}{1 - r} \\text{ } (r < 1)",
      "Summing geometric series in Class 10 TS/AP State syllabus"
    ],
    [
      "2×2 Matrix Addition & Subtraction",
      "\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} \\pm \\begin{bmatrix} e & f \\\\ g & h \\end{bmatrix} = \\begin{bmatrix} a\\pm e & b\\pm f \\\\ c\\pm g & d\\pm h \\end{bmatrix}",
      "Adding/subtracting matrices element-by-element (ICSE Class 10)"
    ],
    [
      "2×2 Matrix Multiplication",
      "\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} \\begin{bmatrix} e & f \\\\ g & h \\end{bmatrix} = \\begin{bmatrix} ae+bg & af+bh \\\\ ce+dg & cf+dh \\end{bmatrix}",
      "Multiplying row-by-column in Class 10 Matrices"
    ],
    [
      "Logarithm Change of Base (Class 10)",
      "\\log_b a = \\frac{\\log_{10} a}{\\log_{10} b} = \\frac{1}{\\log_a b}",
      "Evaluating non-base-10 logs in State Board Class 10"
    ],
    [
      "Linear Inequation Interval Notation",
      "x \\in [a, b] \\iff a \\le x \\le b; \\quad x \\in (a, b) \\iff a < x < b",
      "Writing solution sets on real number lines (ICSE Class 10)"
    ],
    [
      "Parabola Opening Direction",
      "a > 0 \\implies \\text{Opens Upward (U)}; \\quad a < 0 \\implies \\text{Opens Downward } (\\cap)",
      "Identifying shape of quadratic polynomial graph (Class 10)"
    ],
    [
      "Cylinder with Conical Cavity TSA",
      "\\text{TSA} = 2\\pi rh + \\pi r^2 + \\pi rl = \\pi r(2h + r + l)",
      "Class 10 surface area when a cone is hollowed out of a cylinder"
    ],
    [
      "Cube with Hemispherical Depression TSA",
      "\\text{TSA} = 6a^2 - \\pi r^2 + 2\\pi r^2 = 6a^2 + \\pi r^2",
      "Class 10 board question: cube with hemisphere scooped from top face"
    ],
    [
      "Cube Surmounted by Hemisphere TSA",
      "\\text{TSA} = 6a^2 + \\pi r^2 \\quad (\\text{max } r = \\frac{a}{2})",
      "Class 10 board question: hemisphere placed on top of a cubical block"
    ],
    [
      "Reflection Across Line \\(y = x\\)",
      "(x, y) \\to (y, x)",
      "Finding mirror image across the \\(45^{\\circ }\\) identity line (ICSE Class 10)"
    ],
    [
      "Trig Identity: \\(\\frac{\\sin \\theta }{1+\\cos \\theta }\\)",
      "\\frac{\\sin\\theta}{1 + \\cos\\theta} = \\frac{1 - \\cos\\theta}{\\sin\\theta} = \\csc\\theta - \\cot\\theta",
      "Standard Class 10 Board Exam proof identity"
    ],
    [
      "Trig Identity: \\(\\frac{1+\\sin \\theta }{\\cos \\theta }\\)",
      "\\frac{1 + \\sin\\theta}{\\cos\\theta} = \\frac{\\cos\\theta}{1 - \\sin\\theta} = \\sec\\theta + \\tan\\theta",
      "Standard Class 10 Board Exam proof identity"
    ],
    [
      "Cumulative Frequency (More-Than)",
      "\\text{More-Than CF}_k = N - (f_1 + f_2 + \\dots + f_{k-1})",
      "Building \"more than or equal to\" frequency tables (Class 10)"
    ],
    [
      "Locus Equidistant from 2 Points",
      "Perpendicular Bisector of segment AB",
      "Finding path of a point moving equidistant from two fixed points (ICSE Class 10)"
    ],
    [
      "Dividing Line Segment in Ratio m : n",
      "Total equal arcs on ray = m + n",
      "Geometric construction step for internal segment division (Class 10)"
    ],
    [
      "Similar Triangle Construction Scale",
      "\\text{Scale factor } \\frac{p}{q}: \\text{ use } \\max(p, q) \\text{ equal divisions on ray}",
      "Constructing scaled triangles larger or smaller than original (Class 10)"
    ],
    [
      "Characteristic of \\(\\log_{10} N\\) (N ≥ 1)",
      "Characteristic = (Number of digits before decimal) - 1",
      "Finding integer part of common logarithm (State Board Class 10)"
    ],
    [
      "Number of Digits in \\(a^{n}\\)",
      "\\text{Digits} = \\lfloor n \\log_{10} a \\rfloor + 1",
      "Counting total digits in huge powers like 2¹⁰⁰ (TS/AP Class 10)"
    ]
  ]
});
  function mount() {
    const section = document.getElementById("formulas");
    if (!section) return;
    // Optional mathematical typesetting. The formulas remain readable as
    // LaTeX text if the typesetting service cannot load.
    if (!window.MathJax && !document.getElementById("fl-mathjax")) {
      window.MathJax = { startup: { typeset: false } };
      const loader = document.createElement("script");
      loader.id = "fl-mathjax";
      loader.src = "https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-chtml.js";
      loader.async = true;
      loader.onload = () => {
        if (window.MathJax.startup?.promise) {
          window.MathJax.startup.promise.then(() => window.MathJax.typesetPromise?.([section])).catch(() => {});
        }
      };
      document.head.append(loader);
    }
    const style = document.createElement("style");
    style.textContent = `
      #formulas .fl-layout{display:grid;grid-template-columns:220px minmax(0,1fr);gap:22px;align-items:start;margin-top:20px}
      #formulas .fl-side,#formulas .fl-card{background:#fff;color:#182440;border:1px solid #d8deeb;border-radius:14px;padding:16px}
      #formulas .fl-side button{display:block;width:100%;text-align:left;background:transparent;color:inherit;border:0;border-radius:7px;padding:9px;cursor:pointer}
      #formulas .fl-side button[aria-current="true"]{background:#6947c4;color:#fff}
      #formulas .fl-sub{padding-left:12px}
      #formulas .fl-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:14px}
      #formulas .fl-card{overflow-wrap:anywhere}
      #formulas .fl-equation{background:#eef0ff;color:#182440;padding:10px;border-radius:8px;white-space:pre-wrap;display:block}
      #formulas .fl-search{width:100%;max-width:600px;margin:8px 0 18px}
      #formulas .fl-copy{border:1px solid #d8deeb;background:transparent;color:inherit;padding:7px 12px;border-radius:8px;cursor:pointer}
      html[data-theme="dark"] #formulas .fl-side,html[data-theme="dark"] #formulas .fl-card{background:#1c263b;color:#e5eaff;border-color:#364159}
      @media(max-width:750px){#formulas .fl-layout{grid-template-columns:1fr}}
    `;
    document.head.append(style);
    section.innerHTML = '<span class="eyebrow">LEARN BETTER</span><h2>Formula Library</h2><p>Browse formulas by subject and study level.</p><label for="fl-search">Search this library</label><input class="fl-search" id="fl-search" type="search" placeholder="Search formula name or usage"><div class="fl-layout"><aside class="fl-side" aria-label="Formula categories"></aside><div class="fl-content"><h3 id="fl-heading"></h3><div class="fl-grid"></div></div></div><p><a class="action" href="#directory">Explore Calculators</a></p>';
    const side = section.querySelector(".fl-side");
    const grid = section.querySelector(".fl-grid");
    const heading = section.querySelector("#fl-heading");
    const search = section.querySelector("#fl-search");
    let active = "Excel", level = "Class 1", excelCategory = "All functions";
    function show() {
      side.replaceChildren();
      Object.keys(groups).forEach(category => {
        const b = document.createElement("button");
        b.type = "button"; b.textContent = category;
        b.setAttribute("aria-current", String(active === category));
        b.onclick = () => { active = category; search.value = ""; show(); };
        side.append(b);
        if (category === "Excel" && active === category) {
          const sub = document.createElement("div"); sub.className = "fl-sub";
          const categories = ["All functions", ...new Set(groups.Excel.map(row => row[4]))];
          categories.forEach(name => {
            const btn = document.createElement("button");
            btn.type = "button"; btn.textContent = name;
            btn.setAttribute("aria-current", String(excelCategory === name));
            btn.onclick = () => { excelCategory = name; search.value = ""; show(); };
            sub.append(btn);
          });
          side.append(sub);
        }
        if (category === "Mathematics" && active === category) {
          const sub = document.createElement("div"); sub.className = "fl-sub";
          Object.keys(maths).forEach(l => {
            const btn = document.createElement("button"); btn.type = "button"; btn.textContent = l;
            btn.setAttribute("aria-current", String(level === l));
            btn.onclick = () => { level = l; search.value = ""; show(); };
            sub.append(btn);
          });
          side.append(sub);
        }
      });
      cards();
    }
    function cards() {
      heading.textContent = active === "Mathematics" ? "Mathematics · " + level
        : active === "Excel" && excelCategory !== "All functions"
          ? "Excel · " + excelCategory : active + " Formulas";
      const entries = active === "Mathematics" ? maths[level]
        : active === "Excel" && excelCategory !== "All functions"
          ? groups.Excel.filter(row => row[4] === excelCategory) : groups[active];
      const q = search.value.trim().toLowerCase();
      grid.replaceChildren();
      entries.filter(row => row.join(" ").toLowerCase().includes(q)).forEach(([name, equation, usage, example]) => {
        const card = document.createElement("article"); card.className = "fl-card";
        const title = document.createElement("h3"); title.textContent = name;
        const code = document.createElement("code"); code.className = "fl-equation";
        code.textContent = active === "Mathematics" && equation.includes("\\")
          ? "\\(" + equation + "\\)" : equation;
        const p = document.createElement("p"); p.textContent = "Usage: " + usage;
        if (active === "Excel" && example) {
          const label = document.createElement("p"); label.textContent = "Syntax";
          const sampleLabel = document.createElement("p"); sampleLabel.textContent = "Example";
          const sample = document.createElement("code"); sample.className = "fl-equation";
          sample.textContent = example;
          card.append(title, label, code, sampleLabel, sample, p);
        }
        const copy = document.createElement("button"); copy.type = "button"; copy.className = "fl-copy"; copy.textContent = "Copy formula";
        copy.onclick = async () => {
          try { await navigator.clipboard.writeText(active === "Excel" && example ? example : equation); copy.textContent = "Copied"; }
          catch { copy.textContent = "Select formula to copy"; }
        };
        if (!(active === "Excel" && example)) card.append(title, code, p);
        card.append(copy); grid.append(card);
      });
      if (!grid.children.length) grid.textContent = "No matching formulas in this category.";
      if (window.MathJax?.typesetPromise) {
        window.MathJax.typesetPromise([grid]).catch(() => {});
      }
    }
    window.gfFormulaIndex = Object.fromEntries(Object.entries(groups).filter(([key])=>key !== "Mathematics"));
    window.gfMathIndex = maths;
    section.addEventListener("gf-library-select", e => {
      const {category,sub} = e.detail || {};
      if (!Object.prototype.hasOwnProperty.call(groups,category)) return;
      active=category;
      if (category === "Mathematics") level=Object.prototype.hasOwnProperty.call(maths,sub)?sub:Object.keys(maths)[0];
      if (category === "Excel") excelCategory=groups.Excel.some(row=>row[4]===sub)?sub:"All functions";
      search.value="";show();
    });
    search.addEventListener("input", cards);
    show();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();


// Separate formula and calculator navigation panels.
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", installGetFormulasNavigation);
else installGetFormulasNavigation();
function installGetFormulasNavigation() {
  const nav = document.querySelector('header nav');
  if (!nav || document.getElementById('gf-navigation-panel')) return;
  const triggers = {};
  for (const id of ['formulas','directory']) {
    const a = nav.querySelector('a[href="#' + id + '"]');
    if (a) triggers[id] = a;
  }
  if (!Object.keys(triggers).length) return;
  const css = document.createElement('style');
  css.textContent = `
    #gf-navigation-panel{position:fixed;z-index:10000;left:50%;transform:translateX(-50%);width:min(1180px,calc(100vw - 24px));overflow:auto;background:#fff;color:#182440;border:1px solid #d8deeb;border-radius:14px;box-shadow:0 14px 42px #18244030;padding:22px;box-sizing:border-box;text-align:left}
    #gf-navigation-panel[hidden]{display:none!important}
    #gf-navigation-panel .gf-menu-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:20px}
    #gf-navigation-panel h3{font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:#626b80;margin:0 0 8px}
    #gf-navigation-panel a,#gf-navigation-panel button{display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;text-align:left;background:transparent;color:inherit;border:0;border-radius:7px;padding:8px;font:inherit;font-size:14px;line-height:1.35;text-decoration:none;cursor:pointer}
    #gf-navigation-panel a:hover,#gf-navigation-panel button:hover,#gf-navigation-panel a:focus-visible,#gf-navigation-panel button:focus-visible{background:#eee8ff;color:#4930a3}
    #gf-navigation-panel .gf-menu-icon{font-weight:bold;color:#6947c4;background:#eee8ff;border-radius:5px;min-width:23px;height:23px;display:inline-grid;place-items:center}
    #gf-navigation-panel .gf-menu-all{font-weight:bold;border-bottom:1px solid #d8deeb;border-radius:0;margin-bottom:16px}
    header nav a[aria-controls="gf-navigation-panel"]::after{content:' ▾';font-size:.8em}
    header nav a[aria-controls="gf-navigation-panel"][aria-expanded="true"]::after{content:' ▴'}
    html[data-theme="dark"] #gf-navigation-panel{background:#1c263b;color:#e5eaff;border-color:#364159}
    html[data-theme="dark"] #gf-navigation-panel h3{color:#b8c4dd}
    html[data-theme="dark"] #gf-navigation-panel a:hover,html[data-theme="dark"] #gf-navigation-panel button:hover{background:#303c55;color:white}
    @media(max-width:600px){#gf-navigation-panel{padding:12px}#gf-navigation-panel .gf-menu-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}#gf-navigation-panel a,#gf-navigation-panel button{font-size:13px;padding:6px;overflow-wrap:anywhere}}
  `;
  document.head.append(css);
  const panel = document.createElement('div');
  panel.id = 'gf-navigation-panel'; panel.hidden = true;
  panel.setAttribute('aria-label','Browse navigation'); document.body.append(panel);
  let active = null;
  function close() {
    if (active) triggers[active].setAttribute('aria-expanded','false');
    active = null; panel.hidden = true;
  }
  function position() {
    if (!active) return;
    const top = Math.max(0,Math.min(window.innerHeight - 80,document.querySelector('header').getBoundingClientRect().bottom)) + 4;
    panel.style.top = top + 'px'; panel.style.maxHeight = Math.max(72,window.innerHeight-top-8) + 'px';
  }
  function navigate(id) {
    close();
    if (location.hash !== '#' + id) location.hash = id;
    else document.getElementById(id)?.scrollIntoView();
  }
  function add(parent,label,icon,action) {
    const b = document.createElement('button'); b.type = 'button';
    const mark = document.createElement('span'); mark.className='gf-menu-icon'; mark.textContent=icon; mark.setAttribute('aria-hidden','true');
    b.append(mark,document.createTextNode(label)); b.addEventListener('click',action); parent.append(b);
  }
  function formulaSelect(category,sub) {
    navigate('formulas');
    const side = document.querySelector('#formulas .fl-side');
    if (!side) return;
    const find = (root,name) => Array.from(root.querySelectorAll('button')).find(b=>b.textContent.trim()===name);
    const main = find(side,category); if (!main) return;
    main.click();
    if (sub) { const child = find(side,sub); if (child) child.click(); }
  }
  function show(id) {
    if (active === id) {close();return;}
    close(); active=id; triggers[id].setAttribute('aria-expanded','true');
    panel.replaceChildren();
    const all = document.createElement('a'); all.className='gf-menu-all'; all.href='#'+id;
    all.textContent=id==='formulas'?'Browse all formulas':'Browse all calculators';
    all.onclick=e=>{e.preventDefault();navigate(id);}; panel.append(all);
    const grid=document.createElement('div'); grid.className='gf-menu-grid';
    function group(title) { const g=document.createElement('div');const h=document.createElement('h3');h.textContent=title;g.append(h);grid.append(g);return g; }
    if (id==='formulas') {
      const categories=['Excel','Mathematics','Education','Financial','Internet & Networking','Business','Science','Engineering','Google Sheets','Developer Utilities','Daily Use'];
      const excel=['Math & Trigonometry','Statistical','Logical & Information','Lookup & Reference','Dynamic Arrays','Text','Date & Time','Financial','Database & Subtotals','Engineering & Conversion'];
      const levels=Array.from({length:10},(_,i)=>'Class '+(i+1)).concat(['Intermediate','Higher Mathematics']);
      for (const category of categories) {
        const g=group(category);
        const items=category==='Excel'?excel:category==='Mathematics'?levels:[];
        add(g,'All '+category,'ƒ',()=>formulaSelect(category));
        items.forEach(sub=>add(g,sub,category==='Excel'?'∑':'•',()=>formulaSelect(category,sub)));
      }
    } else if (typeof directory !== 'undefined' && typeof tools !== 'undefined') {
      for (const [category,list] of Object.entries(directory)) {
        const names=list.split('|').filter(n=>Object.prototype.hasOwnProperty.call(tools,n)||['Age','Date','Day Counter','Day of the Week'].includes(n));
        if (!names.length) continue;
        const g=group(category);
        names.forEach(name=>add(g,name,'▦',()=>{close();openTool(name,category);}));
      }
    }
    panel.append(grid);panel.hidden=false;position();panel.scrollTop=0;
  }
  for (const [id,a] of Object.entries(triggers)) {
    a.setAttribute('aria-controls',panel.id);a.setAttribute('aria-expanded','false');
    a.addEventListener('click',e=>{e.preventDefault();show(id);});
  }
  document.addEventListener('click',e=>{if(active&&!panel.contains(e.target)&&!Object.values(triggers).some(a=>a.contains(e.target)))close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){const a=triggers[active];close();a.focus();}});
  window.addEventListener('resize',position);window.addEventListener('scroll',position,{passive:true});
  window.addEventListener('hashchange',close);
}

// Compact homepage and separate page views.
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", installApprovedGetFormulasLayout);
else installApprovedGetFormulasLayout();
function installApprovedGetFormulasLayout() {
  const main=document.querySelector('main'), hero=document.getElementById('home'), directorySection=document.getElementById('directory');
  if(!main||!hero||!directorySection||document.getElementById('gf-home-search')) return;
  const css=document.createElement('style');
  css.textContent=`
    main > [hidden]{display:none!important}
    #home.gf-home{padding:clamp(28px,5vw,72px) max(20px,calc((100% - 1120px)/2));text-align:center;background:linear-gradient(125deg,#e2eaff,#eee4ff);color:#182440}
    .gf-home .gf-kicker{font-size:12px;font-weight:700;letter-spacing:.14em;color:#6243b4}
    .gf-home h1{font-size:clamp(34px,5vw,62px);line-height:1.08;margin:12px 0}
    .gf-home p{font-size:clamp(15px,2vw,19px);margin:10px auto 20px;max-width:650px}
    .gf-home .gf-home-form{display:flex;max-width:620px;margin:20px auto 14px;gap:8px}
    .gf-home input{flex:1;min-width:0;border:1px solid #cbd3e6;border-radius:10px;background:#fff;color:#182440;padding:12px 14px;font:inherit}
    .gf-home button,.gf-home .gf-home-link{cursor:pointer;font:inherit;border-radius:10px;padding:11px 16px;border:1px solid #c6c8e2;background:#fff;color:#302252;text-decoration:none}
    .gf-home .gf-primary,.gf-home .gf-home-form button{background:#6545bf;border-color:#6545bf;color:#fff}
    .gf-home .gf-actions{display:flex;justify-content:center;flex-wrap:wrap;gap:10px;margin:16px 0 28px}
    .gf-home .gf-home-content{border-top:1px solid #b9c2dd;padding-top:16px;text-align:left}
    .gf-home h2{font-size:22px;margin:12px 0}
    .gf-home .gf-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px}
    .gf-home .gf-cards button{text-align:left;min-height:54px;display:flex;align-items:center;gap:10px;box-shadow:0 3px 12px #29305b0d}
    .gf-home .gf-cards button:hover,.gf-home .gf-home-link:hover{border-color:#6545bf;transform:translateY(-1px)}
    .gf-home .gf-icon{color:#6545bf;font-weight:700;font-size:19px;min-width:25px;text-align:center}
    #directory .gf-directory-search{display:block;width:min(100%,520px);margin:8px 0 20px;box-sizing:border-box}
    #gf-search-results .gf-results-list{display:grid;gap:10px;max-width:820px}
    #gf-search-results button{padding:12px;text-align:left;border:1px solid #aab5cc;border-radius:10px;background:transparent;color:inherit;cursor:pointer;font:inherit}
    html[data-theme="dark"] #home.gf-home{background:linear-gradient(125deg,#17233c,#30204d);color:#e5eaff}
    html[data-theme="dark"] .gf-home .gf-kicker,html[data-theme="dark"] .gf-home .gf-icon{color:#c8b8ff}
    html[data-theme="dark"] .gf-home input,html[data-theme="dark"] .gf-home .gf-cards button,html[data-theme="dark"] .gf-home .gf-home-link{background:#1c263b;color:#e5eaff;border-color:#364159}
    @media(max-width:520px){.gf-home .gf-home-form{flex-wrap:wrap}.gf-home .gf-home-form input{flex-basis:65%}.gf-home .gf-cards{grid-template-columns:repeat(2,minmax(0,1fr))}.gf-home .gf-cards button{padding:9px;font-size:14px}}
  `;
  document.head.append(css);
  const calcSearch=document.getElementById('search');
  const searchLabel=document.createElement('label'); searchLabel.htmlFor='search'; searchLabel.textContent='Search calculators';
  if(calcSearch){calcSearch.classList.add('gf-directory-search');directorySection.prepend(searchLabel,calcSearch);}
  hero.classList.add('gf-home');
  hero.innerHTML=`<div class="gf-kicker">GETFORMULAS</div><h1>Formulas &amp; Calculators</h1><p>Find useful formulas and calculators for study, work and everyday life.</p>
    <form class="gf-home-form"><input id="gf-home-search" type="search" aria-label="Search formulas or calculators" placeholder="Search formulas or calculators"><button type="submit">Search</button></form>
    <div class="gf-actions"><a class="gf-home-link gf-primary" href="#formulas">Explore Formulas</a><a class="gf-home-link" href="#directory">Explore Calculators</a></div>
    <div class="gf-home-content"><h2>Popular Categories</h2><div class="gf-cards" id="gf-home-categories"></div><h2>Popular Calculators</h2><div class="gf-cards" id="gf-home-tools"></div></div>`;
  const results=document.createElement('section');results.id='gf-search-results';results.hidden=true;main.append(results);
  const routes=['home','formulas','directory','workspace','about','contact','gf-search-results'];
  function route(){
    let id=location.hash.slice(1)||'home';
    if(!routes.includes(id)||!document.getElementById(id)) id='home';
    if(id==='workspace'&&!document.getElementById('tool-title')?.textContent) id='directory';
    routes.forEach(key=>{const el=document.getElementById(key);if(el&&el.hidden!==(key!==id))el.hidden=key!==id;});
    document.querySelectorAll('header nav a').forEach(a=>{if(a.getAttribute('href')==='#'+id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  }
  function go(id){if(location.hash!=='#'+id)location.hash=id;route();window.scrollTo({top:0,behavior:'instant'});}
  window.addEventListener('hashchange',()=>{route();window.scrollTo({top:0,behavior:'instant'});});
  function formulaSelect(category,sub){document.getElementById('formulas')?.dispatchEvent(new CustomEvent('gf-library-select',{detail:{category,sub}}));go('formulas');}
  function calculatorSelect(name,category){if(typeof openTool==='function'){openTool(name,category);go('workspace');}}
  function tile(root,label,icon,action){const b=document.createElement('button');b.type='button';const i=document.createElement('span');i.className='gf-icon';i.textContent=icon;i.setAttribute('aria-hidden','true');b.append(i,document.createTextNode(label));b.onclick=action;root.append(b);}
  const cats=hero.querySelector('#gf-home-categories');
  [['Mathematics','∑'],['Excel','▦'],['Financial','$'],['Education','✎'],['Science','⚗'],['Engineering','⚙']].forEach(([name,icon])=>tile(cats,name,icon,()=>formulaSelect(name)));
  const toolRoot=hero.querySelector('#gf-home-tools');
  ['BMI','Age','EMI','Percentage'].forEach(name=>{
    const entry=Object.entries(directory).find(([,list])=>list.split('|').includes(name)&&Object.prototype.hasOwnProperty.call(tools,name)||list.split('|').includes(name)&&name==='Age');
    if(entry)tile(toolRoot,name+' Calculator','▦',()=>calculatorSelect(name,entry[0]));
  });
  hero.querySelector('form').addEventListener('submit',e=>{
    e.preventDefault();const q=hero.querySelector('#gf-home-search').value.trim().toLowerCase();if(!q)return;
    results.replaceChildren();const h=document.createElement('h2');h.textContent='Search results';const p=document.createElement('p');p.textContent='Results for “'+q+'”';const list=document.createElement('div');list.className='gf-results-list';results.append(h,p,list);
    const matches=(s)=>String(s).toLowerCase().includes(q);let count=0;
    function result(label,action){count++;if(count>100)return;const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;list.append(b);}
    for(const [category,rows] of Object.entries(window.gfFormulaIndex||{})){for(const row of rows){if(matches(row.join(' ')+' '+category))result('Formula · '+category+' · '+row[0],()=>formulaSelect(category,row[4]));}}
    for(const [level,rows] of Object.entries(window.gfMathIndex||{})){for(const row of rows){if(matches(row.join(' ')+' '+level))result('Formula · Mathematics · '+level+' · '+row[0],()=>formulaSelect('Mathematics',level));}}
    for(const [category,names] of Object.entries(directory)){for(const name of names.split('|')){if((Object.prototype.hasOwnProperty.call(tools,name)||['Age','Date','Day Counter','Day of the Week'].includes(name))&&matches(name+' '+category))result('Calculator · '+category+' · '+name,()=>calculatorSelect(name,category));}}
    if(!count){const p=document.createElement('p');p.textContent='No matching formulas or calculators.';list.append(p);}else if(count>100){const p=document.createElement('p');p.textContent='Showing the first 100 of '+count+' results. Try a more specific search.';list.append(p);}go('gf-search-results');
  });
  document.getElementById('back')?.addEventListener('click',()=>go('directory'));
  const workspace=document.getElementById('workspace');
  if(workspace)new MutationObserver(()=>{if(!workspace.hidden&&location.hash!=='#workspace')go('workspace');}).observe(workspace,{attributes:true,attributeFilter:['hidden']});
  route();
}

// Rich homepage highlights.
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",enhanceGetFormulasHomepage);
else enhanceGetFormulasHomepage();
function enhanceGetFormulasHomepage(){
  const home=document.getElementById('home');if(!home||!home.classList.contains('gf-home')||home.classList.contains('gf-rich-home'))return;
  const form=home.querySelector('.gf-home-form'),actions=home.querySelector('.gf-actions'),categories=home.querySelector('#gf-home-categories'),toolsRoot=home.querySelector('#gf-home-tools');
  if(!form||!actions||!categories||!toolsRoot)return;
  const style=document.createElement('style');style.textContent=`
    #home.gf-rich-home{padding:0!important;background:var(--gf-page,#f5f6fb);color:var(--gf-text,#19243d);text-align:left}
    #home.gf-rich-home{--gf-page:#f5f6fb;--gf-surface:#fff;--gf-text:#19243d;--gf-muted:#52617a;--gf-border:#dbe1ef;--gf-purple:#6040bc;--gf-soft:#ece6ff}
    html[data-theme="dark"] #home.gf-rich-home{--gf-page:#101625;--gf-surface:#1c263b;--gf-text:#e5eaff;--gf-muted:#bbc6df;--gf-border:#364159;--gf-purple:#c5b2ff;--gf-soft:#30264e}
    .gf-rich-home *{box-sizing:border-box}
    .gf-rich-home .gf-hero-band{background:linear-gradient(125deg,#e1eaff,#eee2ff);padding:clamp(28px,5vw,70px) 20px;color:#19243d;overflow:hidden}
    html[data-theme="dark"] .gf-rich-home .gf-hero-band{background:linear-gradient(125deg,#17233c,#30204d);color:#e5eaff}
    .gf-rich-home .gf-hero-inner,.gf-rich-home .gf-home-sections{max-width:1120px;margin:auto}
    .gf-rich-home .gf-hero-inner{display:grid;grid-template-columns:1.35fr .8fr;align-items:center;gap:28px}
    .gf-rich-home .gf-kicker{font-size:12px;font-weight:750;letter-spacing:.14em;color:#6243b4;text-transform:uppercase}
    html[data-theme="dark"] .gf-rich-home .gf-kicker{color:#c8b8ff}
    .gf-rich-home h1{font-size:clamp(34px,5vw,62px);line-height:1.08;margin:12px 0;letter-spacing:-.035em}
    .gf-rich-home .gf-hero-band p{font-size:clamp(16px,2vw,20px);margin:12px 0 20px;max-width:620px}
    .gf-rich-home .gf-home-form,.gf-rich-home .gf-actions{margin:14px 0;justify-content:flex-start;max-width:620px}
    .gf-rich-home .gf-home-form input{background:var(--gf-surface);color:var(--gf-text);border-color:var(--gf-border)}
    .gf-rich-home .gf-home-link{background:var(--gf-surface);color:var(--gf-text);border-color:var(--gf-border)}
    .gf-rich-home .gf-home-link.gf-primary,.gf-rich-home .gf-home-form button{background:#6545bf;border-color:#6545bf;color:white}
    .gf-rich-home .gf-illustration{width:100%;max-width:360px;justify-self:center;animation:gf-float 6s ease-in-out infinite}
    @keyframes gf-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
    .gf-rich-home .gf-home-sections{padding:24px 20px 36px}
    .gf-rich-home .gf-block{margin:0 0 28px}
    .gf-rich-home .gf-block h2{font-size:clamp(22px,3vw,30px);margin:5px 0 6px;color:var(--gf-text)}
    .gf-rich-home .gf-block p{color:var(--gf-muted);margin:6px 0 14px;font-size:15px}
    .gf-rich-home #gf-home-categories{grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:14px}
    .gf-rich-home #gf-home-categories button{display:flex;align-items:flex-start;gap:12px;min-height:108px;padding:16px;background:var(--gf-surface);color:var(--gf-text);border:1px solid var(--gf-border);border-radius:14px}
    .gf-rich-home .gf-icon{display:grid;place-items:center;min-width:36px;height:36px;border-radius:10px;background:var(--gf-soft);color:var(--gf-purple)}
    .gf-rich-home .gf-card-text{display:grid;gap:4px}
    .gf-rich-home .gf-card-text strong{font-size:16px}
    .gf-rich-home .gf-card-text small{font-size:13px;line-height:1.4;color:var(--gf-muted)}
    .gf-rich-home .gf-card-text em{font-size:12px;font-style:normal;font-weight:700;color:var(--gf-purple)}
    .gf-rich-home #gf-home-tools{grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}
    .gf-rich-home #gf-home-tools button{background:var(--gf-surface);color:var(--gf-text);border-color:var(--gf-border);min-height:48px;padding:10px;gap:7px}
    .gf-rich-home .gf-day{background:var(--gf-surface);border:1px solid var(--gf-border);border-left:4px solid #7958d4;border-radius:14px;padding:20px}
    .gf-rich-home .gf-day code{display:block;background:var(--gf-soft);color:var(--gf-text);border-radius:8px;padding:12px;white-space:normal;overflow-wrap:anywhere}
    .gf-rich-home .gf-day button,.gf-rich-home .gf-all-tools{display:inline-block;background:transparent;border:0;color:var(--gf-purple);font:inherit;font-weight:700;text-decoration:none;cursor:pointer;padding:8px 0}
    .gf-rich-home .gf-why{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
    .gf-rich-home .gf-why article{background:var(--gf-surface);border:1px solid var(--gf-border);border-radius:12px;padding:15px}
    .gf-rich-home .gf-why p{margin:4px 0 0}
    .gf-rich-home button:focus-visible,.gf-rich-home a:focus-visible{outline:3px solid #9578ef;outline-offset:3px}
    @media(max-width:760px){.gf-rich-home .gf-hero-inner{grid-template-columns:1fr}.gf-rich-home .gf-illustration{max-width:240px}.gf-rich-home #gf-home-categories{grid-template-columns:repeat(2,minmax(0,1fr))}.gf-rich-home .gf-why{grid-template-columns:1fr}}
    @media(max-width:440px){.gf-rich-home .gf-illustration{display:none}.gf-rich-home #gf-home-categories button{padding:10px;gap:7px}.gf-rich-home .gf-icon{min-width:27px;height:30px}.gf-rich-home .gf-home-sections{padding:18px 12px}}
    @media(prefers-reduced-motion:reduce){.gf-rich-home .gf-illustration{animation:none}}
  `;document.head.append(style);home.classList.add('gf-rich-home');
  const hero=document.createElement('div');hero.className='gf-hero-band';hero.innerHTML=`<div class="gf-hero-inner"><div class="gf-hero-copy"><div class="gf-kicker">Your formula &amp; calculator hub</div><h1>Find formulas. Solve problems.</h1><p>Explore formulas and interactive calculators for education, business, finance and everyday life.</p><div class="gf-form-slot"></div><div class="gf-action-slot"></div></div>
    <svg class="gf-illustration" viewBox="0 0 340 240" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gf-art-gradient" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#9d84ff"/><stop offset="1" stop-color="#4b9fe9"/></linearGradient><pattern id="gf-art-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M 20 0 L 0 0 0 20" fill="none" stroke="#8e88c9" stroke-opacity=".3"/></pattern></defs><rect x="30" y="28" width="274" height="183" rx="20" fill="#837ad2" fill-opacity=".13" stroke="#8e88c9" stroke-opacity=".6"/><rect x="46" y="48" width="242" height="145" rx="10" fill="url(#gf-art-grid)"/><path d="M60 165 Q95 166 120 128 T178 105 T268 62" stroke="url(#gf-art-gradient)" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="120" cy="128" r="6" fill="#8465dc"/><circle cx="178" cy="105" r="6" fill="#8465dc"/><rect x="12" y="10" width="62" height="43" rx="11" fill="#7154cc"/><text x="43" y="39" text-anchor="middle" font-size="25" fill="white">∑</text><rect x="250" y="177" width="76" height="45" rx="11" fill="#426dbf"/><text x="288" y="206" text-anchor="middle" font-size="21" fill="white">f(x)</text></svg></div>`;
  hero.querySelector('.gf-form-slot').replaceWith(form);hero.querySelector('.gf-action-slot').replaceWith(actions);
  const sections=document.createElement('div');sections.className='gf-home-sections';sections.innerHTML=`<div class="gf-block"><div class="gf-kicker">Explore by subject</div><h2>Popular Formula Categories</h2><p>Browse formulas by subject and study level.</p><div class="gf-cat-slot"></div></div>
    <div class="gf-block"><div class="gf-kicker">Quick tools</div><h2>Popular Calculators</h2><p>Open a calculator and enter your values.</p><div class="gf-tools-slot"></div><a class="gf-all-tools" href="#directory">View all calculators →</a></div>
    <div class="gf-block gf-day"><div class="gf-kicker">Formula of the day</div><h2 class="gf-day-title"></h2><p class="gf-day-use"></p><code class="gf-day-formula"></code><p class="gf-day-example"></p><button type="button" class="gf-day-more">Explore more formulas →</button></div>
    <div class="gf-block"><h2>Why GetFormulas?</h2><div class="gf-why"><article><strong>▦ Organized by subject</strong><p>Find formulas by topic and class level.</p></article><article><strong>⚡ Interactive tools</strong><p>Enter values and calculate results online.</p></article><article><strong>◎ Mobile friendly</strong><p>Browse on your phone, tablet or desktop.</p></article></div></div>`;
  sections.querySelector('.gf-cat-slot').replaceWith(categories);sections.querySelector('.gf-tools-slot').replaceWith(toolsRoot);home.replaceChildren(hero,sections);
  const descriptions={'Mathematics':'Class 1 to higher mathematics','Excel':'Functions, syntax and examples','Financial':'Interest, loans and savings','Education':'Grades and study calculations','Science':'Physics and chemistry formulas','Engineering':'Practical engineering equations'};
  categories.querySelectorAll('button').forEach(b=>{const name=Array.from(b.childNodes).filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();const icon=b.querySelector('.gf-icon')?.textContent||'∑';const mark=document.createElement('span');mark.className='gf-icon';mark.textContent=icon;mark.setAttribute('aria-hidden','true');const text=document.createElement('span');text.className='gf-card-text';const title=document.createElement('strong');title.textContent=name;const desc=document.createElement('small');desc.textContent=descriptions[name]||'Browse formulas';const more=document.createElement('em');more.textContent='Explore →';text.append(title,desc,more);b.replaceChildren(mark,text);});
  const scientific=Object.entries(directory).find(([,list])=>list.split('|').includes('Scientific')&&Object.prototype.hasOwnProperty.call(tools,'Scientific'));
  if(scientific){const b=document.createElement('button');b.type='button';b.textContent='Scientific Calculator';b.onclick=()=>{openTool('Scientific',scientific[0]);location.hash='workspace';};toolsRoot.append(b);}
  const days=[['Percentage','Find a part as a percentage of a whole.','Percentage = (Part ÷ Total) × 100','Example: (45 ÷ 60) × 100 = 75%','Mathematics'],['Rectangle Area','Find the area of a rectangle.','Area = Length × Width','Example: 8 × 5 = 40 square units','Mathematics'],['Simple Interest','Estimate interest on a principal amount.','Interest = Principal × Rate × Time ÷ 100','Example: 1,000 × 5 × 2 ÷ 100 = 100','Financial'],['Speed','Calculate average speed over a distance.','Speed = Distance ÷ Time','Example: 120 km ÷ 2 h = 60 km/h','Science'],['Electricity Cost','Estimate the cost of electricity used.','Cost = kWh × Price per kWh','Example: 10 kWh × 0.20 = 2.00','Daily Use'],['Shopping Discount','Find the amount saved on a purchase.','Discount = Price × Discount % ÷ 100','Example: 500 × 20 ÷ 100 = 100','Daily Use'],['Travel Time','Estimate travel time at a constant speed.','Time = Distance ÷ Speed','Example: 150 km ÷ 50 km/h = 3 h','Daily Use']];
  const day=days[Math.floor(Date.now()/86400000)%days.length];const box=sections.querySelector('.gf-day');box.querySelector('.gf-day-title').textContent=day[0];box.querySelector('.gf-day-use').textContent=day[1];box.querySelector('.gf-day-formula').textContent=day[2];box.querySelector('.gf-day-example').textContent=day[3];box.querySelector('.gf-day-more').onclick=()=>{document.getElementById('formulas')?.dispatchEvent(new CustomEvent('gf-library-select',{detail:{category:day[4]}}));location.hash='formulas';};
}


// Neon Orbital homepage design
;(() => {
  function installOrbitalHome() {
    const home = document.getElementById('home');
    const hero = home?.querySelector('.gf-hero-band');
    const oldArt = home?.querySelector('.gf-illustration');
    if (!hero || !oldArt || document.getElementById('gf-orbital-style')) return;
    const style = document.createElement('style');
    style.id = 'gf-orbital-style';
    style.textContent = [
      '#home.gf-rich-home .gf-hero-band,html[data-theme="dark"] #home.gf-rich-home .gf-hero-band{color:#f1f3ff;background:radial-gradient(ellipse at 78% 35%,#49276b 0%,transparent 46%),radial-gradient(ellipse at 12% 90%,#15365a 0%,transparent 40%),linear-gradient(125deg,#101d36,#1b1837);padding:clamp(32px,5vw,76px) clamp(18px,5vw,76px)}',
      '#home.gf-rich-home .gf-hero-inner{grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:clamp(16px,3vw,42px)}',
      '#home.gf-rich-home .gf-hero-band .gf-kicker{color:#bdb1ff}',
      '#home.gf-rich-home .gf-hero-band h1{color:#f1f3ff;font-size:clamp(38px,5.5vw,72px);line-height:1.04;letter-spacing:-.055em}',
      '#home.gf-rich-home .gf-hero-band p{color:#c7d1ed}',
      '#home.gf-rich-home .gf-hero-band .gf-home-form input{background:#202d49;border-color:#526185;color:#f1f3ff}',
      '#home.gf-rich-home .gf-hero-band input::placeholder{color:#bac6e0}',
      '#home.gf-rich-home .gf-hero-band .gf-home-link{background:#202d49;color:#f1f3ff;border-color:#526185}',
      '#home.gf-rich-home .gf-hero-band .gf-primary,#home.gf-rich-home .gf-hero-band .gf-home-form button{background:linear-gradient(120deg,#6545bf,#873cb4);border-color:#ad91f5;color:white}',
      '#home.gf-rich-home .gf-orbital-art{display:block;width:100%;max-width:520px;justify-self:center;height:auto;filter:drop-shadow(0 12px 24px #080d244d)}',
      '#home.gf-rich-home .gf-home-sections{padding:clamp(24px,4vw,48px) clamp(18px,5vw,76px)}',
      '#home.gf-rich-home .gf-block{margin-bottom:36px}',
      '#home.gf-rich-home #gf-home-categories button:hover,#home.gf-rich-home #gf-home-tools button:hover{border-color:#8b70e5;box-shadow:0 8px 22px #6545bf26}',
      '#home.gf-rich-home .gf-day{border-left:4px solid #8c65e8;border-radius:14px}',
      '@media(max-width:720px){#home.gf-rich-home .gf-hero-inner{grid-template-columns:1fr}#home.gf-rich-home .gf-orbital-art{max-width:340px}}'
    ].join('');
    document.head.append(style);
    const art = document.createElementNS('http://www.w3.org/2000/svg','svg');
    art.setAttribute('class','gf-orbital-art');
    art.setAttribute('viewBox','0 0 420 310');
    art.setAttribute('aria-hidden','true');
    art.innerHTML = '<defs><radialGradient id="gfo-glow"><stop stop-color="#7359ff" stop-opacity=".65"/><stop offset="1" stop-color="#6a3bff" stop-opacity="0"/></radialGradient><linearGradient id="gfo-ribbon"><stop stop-color="#54edff"/><stop offset=".25" stop-color="#207aff"/><stop offset=".5" stop-color="#a842ff"/><stop offset=".78" stop-color="#ff69d3"/><stop offset="1" stop-color="#ffb95a"/></linearGradient><filter id="gfo-blur"><feGaussianBlur stdDeviation="8"/></filter><path id="gfo-loop" d="M37 158 C65 48 138 53 209 155 C284 260 353 251 383 153 C352 47 281 56 209 155 C139 254 67 254 37 158Z"/></defs><ellipse cx="215" cy="155" rx="205" ry="148" fill="url(#gfo-glow)"/><g fill="none" stroke="#8d9dff" stroke-opacity=".35"><ellipse cx="212" cy="157" rx="194" ry="103" transform="rotate(-20 212 157)"/><ellipse cx="212" cy="157" rx="187" ry="76" transform="rotate(24 212 157)"/><circle cx="212" cy="157" r="126" stroke-dasharray="3 7"/></g><use href="#gfo-loop" fill="none" stroke="url(#gfo-ribbon)" stroke-width="38" filter="url(#gfo-blur)"/><use href="#gfo-loop" fill="none" stroke="#10132c" stroke-width="35"/><use href="#gfo-loop" fill="none" stroke="url(#gfo-ribbon)" stroke-width="26"/><use href="#gfo-loop" fill="none" stroke="#e9dcff" stroke-opacity=".65" stroke-width="3"/><g fill="#c8d3ff" font-family="Georgia" font-size="23"><text x="74" y="40">∑</text><text x="318" y="42">π</text><text x="165" y="285">ƒ(x)</text><text x="348" y="272">√</text></g><g fill="#67eaff"><circle cx="25" cy="106" r="3"/><circle cx="391" cy="88" r="4"/><circle cx="97" cy="269" r="3"/></g>';
    oldArt.replaceWith(art);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',installOrbitalHome);
  else installOrbitalHome();
})();


// Animated mathematical surface for the GetFormulas homepage.
;(() => {
  function installLiveGraph() {
    const hero = document.querySelector('#home .gf-hero-inner');
    const artwork = hero?.querySelector('.gf-orbital-art, .gf-illustration');
    if (!hero || !artwork || document.getElementById('gf-live-graph')) return;
    const style = document.createElement('style');
    style.textContent = [
      '#gf-live-graph{width:100%;max-width:520px;justify-self:center;min-width:0;color:#d6f9ff}',
      '#gf-live-graph svg{width:100%;height:auto;display:block;overflow:visible}',
      '#gf-live-graph .gf-graph-controls{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 10px;font:600 12px/1.4 Arial,sans-serif;letter-spacing:.04em}',
      '#gf-live-graph button{border:1px solid #526985;border-radius:8px;background:#202d49;color:#e5faff;padding:7px 11px;font:600 12px Arial,sans-serif;cursor:pointer}',
      '#gf-live-graph button:focus-visible{outline:2px solid #8ef5e2;outline-offset:3px}'
    ].join('');
    document.head.append(style);
    const box = document.createElement('div');
    box.id = 'gf-live-graph';
    box.innerHTML = '<svg viewBox="0 0 360 285" role="img" aria-label="Animated mathematical surface">' +
      '<defs><linearGradient id="gf-live-color" x2="1" y2="1"><stop stop-color="#91ffe6"/><stop offset=".5" stop-color="#52d7ed"/><stop offset="1" stop-color="#8d82ff"/></linearGradient>' +
      '<radialGradient id="gf-live-glow"><stop stop-color="#50dbd2" stop-opacity=".25"/><stop offset="1" stop-color="#50dbd2" stop-opacity="0"/></radialGradient></defs>' +
      '<ellipse cx="180" cy="145" rx="175" ry="135" fill="url(#gf-live-glow)"/>' +
      '<g stroke="#83bfce" stroke-opacity=".25" fill="none"><path d="M22 204L175 260L335 190L177 137Z M175 260V45"/>' +
      '<path d="M55 216L210 149M90 230L245 161M130 244L282 174M62 187L215 246M105 168L258 228M145 150L300 209"/></g>' +
      '<g class="gf-live-mesh" fill="none" stroke="url(#gf-live-color)" stroke-width="1.25" stroke-linecap="round"></g>' +
      '<g><rect x="14" y="14" width="87" height="29" rx="7" fill="#173944" stroke="#42727c"/>' +
      '<circle cx="27" cy="28" r="3" fill="#6be8d2"/><text x="37" y="32" fill="#c6fff2" font-size="10" font-family="monospace">LIVE GRAPH</text></g>' +
      '<g><rect x="246" y="229" width="95" height="31" rx="7" fill="#173944" stroke="#42727c"/>' +
      '<text x="259" y="249" fill="#b9f9ed" font-size="13" font-family="Georgia">z = f(x, y)</text></g></svg>' +
      '<div class="gf-graph-controls"><span>Mathematical surface</span><button type="button">Pause motion</button></div>';
    artwork.replaceWith(box);
    const mesh = box.querySelector('.gf-live-mesh');
    const button = box.querySelector('button');
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let paused = preference.matches, visible = true, frame = 0, time = 0, last = 0;
    const paths = [];
    for (let i = 0; i < 26; i++) {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('opacity', String(.48 + (i % 13) * .04));
      mesh.append(path);
      paths.push(path);
    }
    function draw() {
      paths.forEach((path, i) => {
        const fixed = (i % 13) / 12 * 2 - 1, swap = i >= 13;
        let d = '';
        for (let j = 0; j <= 36; j++) {
          const q = j / 18 - 1, u = swap ? q : fixed, v = swap ? fixed : q;
          const z = Math.sin(u * 2.3 + time) * Math.cos(v * 1.8 - time * .6);
          const x = 180 + 69 * (u - v), y = 155 + 23 * (u + v) - 39 * z;
          d += (j ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
        }
        path.setAttribute('d', d);
      });
    }
    function tick(now) {
      frame = 0;
      if (paused || !visible || document.hidden) return;
      if (!last || now - last >= 32) {
        if (last) time += Math.min(now - last, 80) * .00065;
        last = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      button.textContent = paused ? 'Play motion' : 'Pause motion';
      button.setAttribute('aria-pressed', String(paused));
      if (!paused && visible && !document.hidden) frame = requestAnimationFrame(tick);
    }
    button.addEventListener('click', () => { paused = !paused; sync(); });
    preference.addEventListener('change', e => { paused = e.matches; sync(); });
    document.addEventListener('visibilitychange', sync);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        sync();
      });
      observer.observe(box);
    }
    draw();
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', installLiveGraph);
  else installLiveGraph();
})();

// Orbiting formulas homepage
;(() => {
  function installOrbitingDesign() {
    const home = document.getElementById('home');
    const hero = home?.querySelector('.gf-hero-inner');
    const previous = hero?.querySelector('#gf-live-graph, .gf-orbital-art, .gf-illustration');
    if (!hero || !previous || document.getElementById('gf-orbiting-design-style')) return;
    const style = document.createElement('style');
    style.id = 'gf-orbiting-design-style';
    style.textContent = [
      'body:has(#home.gf-rich-home) > header{background:#191831;color:#f2eeff;border-color:#41375d}',
      'body:has(#home.gf-rich-home) > header a{color:#f2eeff}',
      '.gf-brand-mark{display:inline-grid;place-items:center;width:42px;height:42px;border-radius:12px;background:#bda3ff;color:#21163e;font:700 32px/1 Arial,sans-serif}',
      'body:has(#home.gf-rich-home) > header .brand{display:flex;align-items:center;gap:10px;font:750 24px/1.2 Arial,sans-serif;letter-spacing:-1px}',
      '#home.gf-rich-home{--gf-page:#191831;--gf-surface:#26213f;--gf-text:#f2eeff;--gf-muted:#c5bce1;--gf-border:#493d64;--gf-purple:#c5adff;--gf-soft:#342750;background:#191831;color:#f2eeff}',
      '#home.gf-rich-home .gf-hero-band,html[data-theme="dark"] #home.gf-rich-home .gf-hero-band{position:relative;overflow:hidden;color:#f2eeff;background:radial-gradient(ellipse at 74% 40%,#493078 0%,transparent 46%),linear-gradient(120deg,#1b254a,#1a1736);padding:clamp(30px,5vw,72px) clamp(18px,5vw,76px)}',
      '#home.gf-rich-home .gf-hero-band:before{content:"";position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(90deg,#a18bd51a 1px,transparent 1px),linear-gradient(#a18bd51a 1px,transparent 1px);background-size:48px 48px;opacity:.48}',
      '#home.gf-rich-home .gf-hero-inner{position:relative;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:clamp(16px,3vw,44px)}',
      '#home.gf-rich-home .gf-hero-band .gf-kicker{color:#c5adff}',
      '#home.gf-rich-home .gf-hero-band h1{color:#f2eeff;font-size:clamp(36px,5.4vw,72px);line-height:1.04;letter-spacing:-.055em}',
      '#home.gf-rich-home .gf-hero-band p{color:#d0c5ed}',
      '#home.gf-rich-home .gf-hero-band .gf-home-form input,#home.gf-rich-home .gf-hero-band .gf-home-link{background:#28223f;color:#f2eeff;border-color:#51436b}',
      '#home.gf-rich-home .gf-hero-band input::placeholder{color:#c8bce3}',
      '#home.gf-rich-home .gf-hero-band .gf-primary,#home.gf-rich-home .gf-hero-band .gf-home-form button{background:#bda3ff;color:#20133b;border-color:#bda3ff}',
      '#home.gf-rich-home .gf-home-sections{padding:clamp(24px,3vw,42px) clamp(18px,5vw,76px)}',
      '#home.gf-rich-home #gf-home-categories button,#home.gf-rich-home #gf-home-tools button{background:#26213f;color:#f2eeff;border-color:#493d64}',
      '#gf-orbiting-art{width:100%;max-width:540px;justify-self:center;min-width:0;color:#e6d6ff}',
      '#gf-orbiting-art svg{display:block;width:100%;height:auto;overflow:visible}',
      '#gf-orbiting-art .gf-ring{transform-origin:210px 155px;animation:gfOrbitSpin 24s linear infinite}',
      '#gf-orbiting-art .gf-ring-two{transform-origin:210px 155px;animation:gfOrbitSpin 32s linear infinite reverse}',
      '#gf-orbiting-art .gf-float{animation:gfOrbitFloat 5s ease-in-out infinite}',
      '#gf-orbiting-art .gf-float-two{animation:gfOrbitFloat 6s ease-in-out -2s infinite}',
      '#gf-orbiting-art.is-paused *{animation-play-state:paused!important}',
      '#gf-orbiting-art button{display:block;margin:0 auto;border:1px solid #51436b;border-radius:8px;background:#28223f;color:#e6d6ff;padding:7px 12px;font:600 12px Arial,sans-serif;cursor:pointer}',
      '@keyframes gfOrbitSpin{to{transform:rotate(360deg)}}',
      '@keyframes gfOrbitFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}',
      '@media(max-width:720px){#home.gf-rich-home .gf-hero-inner{grid-template-columns:1fr}#gf-orbiting-art{max-width:340px}}'
    ].join('');
    document.head.append(style);
    const copy = hero.querySelector('.gf-hero-copy');
    if (copy) {
      const kicker = copy.querySelector('.gf-kicker');
      const title = copy.querySelector('h1');
      const description = copy.querySelector('p');
      if (kicker) kicker.textContent = 'GetFormulas';
      if (title) title.textContent = 'Explore the formula universe.';
      if (description) description.textContent = 'Discover equations, examples and calculators for study and daily life.';
    }
    const brand = document.querySelector('header .brand');
    if (brand) {
      const mark = document.createElement('span');
      mark.className = 'gf-brand-mark';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = '∞';
      brand.replaceChildren(mark, document.createTextNode('GetFormulas'));
      brand.setAttribute('aria-label', 'GetFormulas');
    }
    const oldPause = previous.querySelector('button');
    if (oldPause?.textContent === 'Pause motion') oldPause.click();
    const art = document.createElement('div');
    art.id = 'gf-orbiting-art';
    art.innerHTML = '<svg viewBox="0 0 420 310" role="img" aria-label="Infinity ribbon with orbiting mathematical symbols">' +
      '<defs><linearGradient id="gf-orbit-ribbon" x2="1" y2=".5"><stop stop-color="#48d8ff"/><stop offset=".48" stop-color="#9876ff"/><stop offset="1" stop-color="#f383d9"/></linearGradient>' +
      '<radialGradient id="gf-orbit-halo"><stop stop-color="#8a5dff" stop-opacity=".36"/><stop offset="1" stop-color="#8a5dff" stop-opacity="0"/></radialGradient>' +
      '<path id="gf-orbit-loop" d="M37 158 C65 48 138 53 209 155 C284 260 353 251 383 153 C352 47 281 56 209 155 C139 254 67 254 37 158Z"/></defs>' +
      '<ellipse cx="210" cy="155" rx="200" ry="145" fill="url(#gf-orbit-halo)"/>' +
      '<g class="gf-ring"><g transform="rotate(23 210 155)" fill="none" stroke="#b697ff" stroke-opacity=".75"><ellipse cx="210" cy="155" rx="175" ry="80" stroke-width="1.5"/>' +
      '<circle cx="35" cy="155" r="4" fill="#e3a3ff" stroke="none"/><circle cx="385" cy="155" r="5" fill="#87c5ff" stroke="none"/></g></g>' +
      '<g class="gf-ring-two" fill="none" stroke="#81a2ff" stroke-opacity=".65"><circle cx="210" cy="155" r="116" stroke-dasharray="4 7"/><circle cx="210" cy="39" r="4" fill="#9cd8ff"/></g>' +
      '<use href="#gf-orbit-loop" fill="none" stroke="#21183c" stroke-width="33" stroke-linejoin="round"/>' +
      '<use href="#gf-orbit-loop" fill="none" stroke="url(#gf-orbit-ribbon)" stroke-width="25" stroke-linejoin="round"/>' +
      '<g class="gf-float" fill="#d7baff" font-family="Georgia,serif" font-size="28"><text x="49" y="46">∑</text><text x="351" y="260">π</text></g>' +
      '<g class="gf-float-two" fill="#c4e5ff" font-family="Georgia,serif" font-size="24"><text x="310" y="41">ƒ(x)</text><text x="71" y="270">√x</text></g></svg>' +
      '<button type="button">Pause motion</button>';
    previous.replaceWith(art);
    const button = art.querySelector('button');
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let paused = preference.matches;
    function sync() {
      art.classList.toggle('is-paused', paused);
      button.textContent = paused ? 'Play motion' : 'Pause motion';
      button.setAttribute('aria-pressed', String(paused));
    }
    button.addEventListener('click', () => { paused = !paused; sync(); });
    preference.addEventListener('change', e => { paused = e.matches; sync(); });
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', installOrbitingDesign);
  else installOrbitingDesign();
})();

// Formula generator homepage trial. Remove this block to restore Orbiting formulas.
;(() => {
  function installFormulaGeneratorTrial() {
    const art = document.getElementById('gf-orbiting-art');
    const copy = document.querySelector('#home .gf-hero-copy');
    if (!art || !copy || document.getElementById('gf-generator-trial')) return;
    const style = document.createElement('style');
    style.id = 'gf-generator-trial';
    style.textContent = [
      '#home.gf-rich-home .gf-hero-band{background:radial-gradient(ellipse at 76% 40%,#573264,transparent 48%),linear-gradient(125deg,#1b254a,#211832)}',
      '#gf-formula-generator{position:relative;width:100%;max-width:440px;justify-self:center;box-sizing:border-box;padding:24px;border:1px solid #655074;border-radius:18px;background:linear-gradient(145deg,#30233f,#211e39);color:#f5edff;box-shadow:0 16px 45px #100c2538}',
      '#gf-formula-generator:before{content:"";position:absolute;inset:-1px;border-radius:18px;pointer-events:none;background:linear-gradient(110deg,transparent 30%,#ec94db30 50%,transparent 70%);background-size:250% 100%;animation:gfGeneratorGlow 8s ease-in-out infinite}',
      '#gf-formula-generator label{display:block;font:600 14px Arial,sans-serif;color:#e1c8f4;margin:10px 0 7px}',
      '#gf-formula-generator .gf-gen-kicker{font:700 11px Arial,sans-serif;letter-spacing:1.7px;color:#e6a9df;text-transform:uppercase}',
      '#gf-formula-generator select{display:block;box-sizing:border-box;width:100%;border:1px solid #70547f;border-radius:9px;background:#28213e;color:#f5edff;padding:11px;font:16px Arial,sans-serif}',
      '#gf-formula-generator .gf-gen-expression{font:700 clamp(22px,3vw,35px)/1.35 Georgia,serif;color:#f1b4e4;overflow-wrap:anywhere;margin:20px 0 6px}',
      '#gf-formula-generator .gf-gen-rule{color:#d5c5e7;font:14px/1.5 Arial,sans-serif;margin:0 0 16px}',
      '#gf-formula-generator button{border:0;border-radius:10px;padding:12px 17px;background:#e6a5df;color:#28132f;font:700 15px Arial,sans-serif;cursor:pointer}',
      '#gf-formula-generator :focus-visible{outline:2px solid #e6a5df;outline-offset:3px}',
      '#gf-formula-generator .gf-gen-updated{animation:gfGeneratorUpdate .35s ease-out}',
      '@keyframes gfGeneratorGlow{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}',
      '@keyframes gfGeneratorUpdate{from{opacity:.35;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}',
      '@media(prefers-reduced-motion:reduce){#gf-formula-generator:before,#gf-formula-generator .gf-gen-updated{animation:none}}'
    ].join('');
    document.head.append(style);
    const title = copy.querySelector('h1'), description = copy.querySelector('p'), kicker = copy.querySelector('.gf-kicker');
    if (title) title.textContent = 'Generate a formula example.';
    if (description) description.textContent = 'Choose a topic and generate a worked example for study and daily life.';
    if (kicker) kicker.textContent = 'Interactive examples';
    const panel = document.createElement('section');
    panel.id = 'gf-formula-generator';
    panel.setAttribute('aria-label','Formula example generator');
    panel.innerHTML = '<div class="gf-gen-kicker">Formula generator</div><label for="gf-gen-topic">Formula topic</label><select id="gf-gen-topic"><option value="area">Rectangle area</option><option value="percent">Percentage</option><option value="speed">Speed</option><option value="interest">Simple interest</option></select><div class="gf-gen-expression" aria-live="polite"></div><p class="gf-gen-rule"></p><button type="button">Generate example</button>';
    art.replaceWith(panel);
    const topic = panel.querySelector('select'), expression = panel.querySelector('.gf-gen-expression'), rule = panel.querySelector('.gf-gen-rule');
    let last = '';
    function generate() {
      let result, explanation;
      const n = (min,max) => Math.floor(Math.random()*(max-min+1))+min;
      do {
        const a=n(3,18), b=n(2,12);
        if (topic.value === 'area') { result='A = '+a+' × '+b+' = '+(a*b); explanation='Area = length × width'; }
        else if (topic.value === 'percent') { const p=n(1,9)*5, amount=n(2,20)*10; result=p+'% of '+amount+' = '+(p*amount/100); explanation='Percentage × amount ÷ 100'; }
        else if (topic.value === 'speed') { result='v = '+(a*b)+' ÷ '+b+' = '+a; explanation='Speed = distance ÷ time (using consistent units)'; }
        else { const principal=a*100, rate=b, years=n(1,5); result='I = '+principal+' × '+rate+'% × '+years+' = '+(principal*rate*years/100); explanation='Simple interest = principal × annual rate × years'; }
      } while (result === last);
      last=result;
      expression.textContent=result; rule.textContent=explanation;
      expression.classList.remove('gf-gen-updated'); void expression.offsetWidth; expression.classList.add('gf-gen-updated');
    }
    topic.addEventListener('change',generate);
    panel.querySelector('button').addEventListener('click',generate);
    generate();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',installFormulaGeneratorTrial);
  else installFormulaGeneratorTrial();
})();

// Equation constellation homepage design.
;(() => {
  function installConstellation() {
    const previous = document.getElementById('gf-formula-generator') || document.getElementById('gf-orbiting-art');
    const copy = document.querySelector('#home .gf-hero-copy');
    if (!previous || !copy || document.getElementById('gf-constellation')) return;
    const style = document.createElement('style');
    style.id = 'gf-constellation-style';
    style.textContent = [
      '#home.gf-rich-home .gf-hero-band,html[data-theme="dark"] #home.gf-rich-home .gf-hero-band{background:radial-gradient(ellipse at 76% 42%,#294674 0%,transparent 48%),linear-gradient(125deg,#192844,#17233b);color:#eef5ff}',
      '#home.gf-rich-home .gf-hero-band:before{background-image:linear-gradient(90deg,#8dbaff20 1px,transparent 1px),linear-gradient(#8dbaff20 1px,transparent 1px);opacity:.65}',
      '#home.gf-rich-home .gf-hero-band h1{color:#eef5ff}',
      '#home.gf-rich-home .gf-hero-band p{color:#c3d8fa}',
      '#home.gf-rich-home .gf-hero-band .gf-kicker{color:#8dbaff}',
      '#home.gf-rich-home .gf-hero-band .gf-home-form input,#home.gf-rich-home .gf-hero-band .gf-home-link{background:#22334f;color:#eef5ff;border-color:#40577e}',
      '#home.gf-rich-home .gf-hero-band .gf-primary,#home.gf-rich-home .gf-hero-band .gf-home-form button{background:#8dbaff;color:#142744;border-color:#8dbaff}',
      'body:has(#gf-constellation) > header{background:#192439;border-color:#354c6c;color:#eef5ff}',
      'body:has(#gf-constellation) > header a{color:#eef5ff}',
      'body:has(#gf-constellation) .gf-brand-mark{background:#8dbaff;color:#17233b}',
      '#home.gf-rich-home{--gf-page:#192439;--gf-surface:#23324b;--gf-text:#eef5ff;--gf-muted:#bbceec;--gf-border:#3a5071;--gf-purple:#8dbaff;--gf-soft:#2c4265;background:#192439;color:#eef5ff}',
      '#gf-constellation{width:100%;max-width:480px;justify-self:center;color:#a5c9ff}',
      '#gf-constellation svg{display:block;width:100%;height:auto;overflow:visible}',
      '#gf-constellation .gf-stars{transform-origin:160px 120px}',
      '#gf-constellation.is-playing .gf-stars{animation:gfConstellationDrift 4s ease-in-out infinite alternate}',
      '#gf-constellation.is-playing .gf-star-pulse{animation:gfConstellationPulse 3s ease-in-out infinite alternate}',
      '#gf-constellation.is-playing .gf-star-pulse:nth-of-type(2n){animation-delay:-1.5s}',
      '@keyframes gfConstellationDrift{from{transform:translateY(-3px)}to{transform:translateY(5px)}}',
      '@keyframes gfConstellationPulse{from{opacity:.65}to{opacity:1}}',
      '@media(prefers-reduced-motion:reduce){#gf-constellation .gf-stars,#gf-constellation .gf-star-pulse{animation:none!important}}',
      '#gf-connection-links{display:flex;flex-wrap:wrap;gap:9px;margin:12px 0 20px}',
      '#gf-connection-links button{background:#23324b;color:#e6f0ff;border:1px solid #40577e;border-radius:10px;padding:10px 15px;font:600 15px Arial,sans-serif;cursor:pointer}',
      '#gf-connection-links button:hover{background:#30486c}',
      '#gf-motion-control{border:0;border-radius:10px;background:#8dbaff;color:#142744;padding:12px 16px;font:700 15px Arial,sans-serif;cursor:pointer;margin-top:12px}',
      '#gf-motion-control:focus-visible,#gf-connection-links button:focus-visible{outline:2px solid #8dbaff;outline-offset:3px}'
    ].join('');
    document.head.append(style);
    const title=copy.querySelector('h1'), desc=copy.querySelector('p'), kicker=copy.querySelector('.gf-kicker');
    if(title) title.textContent='Navigate a universe of equations.';
    if(desc) desc.textContent='Explore connected subjects in a gently moving constellation.';
    if(kicker) kicker.textContent='Connected knowledge';
    const art=document.createElement('div'); art.id='gf-constellation';
    art.innerHTML='<svg viewBox="0 0 320 240" role="img" aria-label="Connected physics and mathematics equations"><g class="gf-stars"><g stroke="#719be8" stroke-opacity=".75" fill="none"><path d="M35 64 L145 105 258 42 285 163 145 105 81 199 35 64 M81 199 L285 163 M145 105 L170 205 285 163"/></g><g fill="#304c79" stroke="#92baff"><circle class="gf-star-pulse" cx="35" cy="64" r="22"/><circle class="gf-star-pulse" cx="145" cy="105" r="36"/><circle class="gf-star-pulse" cx="258" cy="42" r="24"/><circle class="gf-star-pulse" cx="285" cy="163" r="22"/><circle class="gf-star-pulse" cx="81" cy="199" r="22"/><circle class="gf-star-pulse" cx="170" cy="205" r="21"/></g><g fill="#e3efff" font-family="Georgia,serif" text-anchor="middle" font-size="18"><text x="35" y="70">π</text><text x="145" y="111">E=mc²</text><text x="258" y="48">∑</text><text x="285" y="169">√x</text><text x="81" y="205">f(x)</text><text x="170" y="211">Δ</text></g></g></svg>';
    previous.replaceWith(art);
    const control=document.createElement('button'); control.id='gf-motion-control'; control.type='button';
    const actions=copy.querySelector('.gf-actions');
    (actions || copy).append(control);
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)'); let playing=!reduced.matches;
    function sync(){art.classList.toggle('is-playing',playing);control.textContent=playing?'Pause motion':'Play motion';control.setAttribute('aria-pressed',String(playing));}
    control.addEventListener('click',()=>{playing=!playing;sync();}); reduced.addEventListener('change',e=>{playing=!e.matches;sync();});sync();
    const links=document.createElement('div');links.id='gf-connection-links';
    ['Physics','Mathematics','Science'].forEach(name=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.addEventListener('click',()=>{document.getElementById('formulas')?.dispatchEvent(new CustomEvent('gf-library-select',{detail:{category:name==='Mathematics'?'Mathematics':'Science'}}));location.hash='formulas';});links.append(b);});
    const block=document.createElement('div');block.className='gf-block';const heading=document.createElement('h2');heading.textContent='Explore connections';block.append(heading,links);
    document.querySelector('#home .gf-home-sections')?.prepend(block);
    const brand=document.querySelector('header .gf-brand-mark');if(brand)brand.textContent='✧';
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',installConstellation);
  else installConstellation();
})();
