function percentage() {
  const a = Number(document.getElementById("p1").value);
  const b = Number(document.getElementById("p2").value);
  document.getElementById("pr").textContent =
    document.getElementById("p1").value !== "" &&
    document.getElementById("p2").value !== ""
      ? `${a}% of ${b} = ${(a * b / 100).toFixed(2)}`
      : "Enter both values";
}

function gst() {
  const amount = Number(document.getElementById("g1").value);
  const rate = Number(document.getElementById("g2").value);
  const tax = amount * rate / 100;
  document.getElementById("gr").textContent =
    document.getElementById("g1").value !== ""
      ? `GST: ₹${tax.toFixed(2)} | Total: ₹${(amount + tax).toFixed(2)}`
      : "Enter amount";
}

function emi() {
  const principal = Number(document.getElementById("e1").value);
  const annualRate = Number(document.getElementById("e2").value);
  const months = Number(document.getElementById("e3").value);
  const output = document.getElementById("er");

  if (principal <= 0 || months <= 0 || annualRate < 0) {
    output.textContent = "Enter a positive loan and months, and a valid interest rate.";
    return;
  }

  const monthlyRate = annualRate / 1200;
  const payment = monthlyRate === 0
    ? principal / months
    : principal * monthlyRate * Math.pow(1 + monthlyRate, months) /
      (Math.pow(1 + monthlyRate, months) - 1);

  output.textContent = `Monthly EMI: ₹${payment.toFixed(2)}`;
}

function age() {
  const value = document.getElementById("dob").value;
  const output = document.getElementById("ar");
  if (!value) {
    output.textContent = "Select your birth date";
    return;
  }

  const birth = new Date(value + "T00:00:00");
  const today = new Date();
  if (birth > today) {
    output.textContent = "Birth date cannot be in the future.";
    return;
  }

  let years = today.getFullYear() - birth.getFullYear();
  if (
    today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() &&
      today.getDate() < birth.getDate())
  ) years--;

  output.textContent = `Age: ${years} years`;
}

function searchTools() {
  const query = document.getElementById("search").value.toLowerCase();
  document.querySelectorAll(".tool").forEach(tool => {
    tool.style.display = tool.textContent.toLowerCase().includes(query)
      ? ""
      : "none";
  });
}

function sendEnquiry(event) {
  event.preventDefault();
  document.getElementById("success").textContent =
    "Thank you! Your enquiry was submitted successfully.";
  event.target.reset();
}

function initInteractiveSections() {
  const formulas = {
    "Excel": {
      title: "Excel formulas",
      items: [
        ["SUM", "=SUM(A1:A10)", "Adds values. If A1:A3 contain 10, 20, and 30, the result is 60."],
        ["AVERAGE", "=AVERAGE(A1:A10)", "For 10, 20, and 30, the average is 20."],
        ["COUNT", "=COUNT(A1:A10)", "Counts cells containing numbers. Three numeric cells give 3."],
        ["MAX", "=MAX(A1:A10)", "For 10, 20, and 30, the largest value is 30."],
        ["MIN", "=MIN(A1:A10)", "For 10, 20, and 30, the smallest value is 10."],
        ["IF", '=IF(A1>=50,"Pass","Try again")', "If A1 is 65, the result is Pass."],
        ["COUNTIF", '=COUNTIF(A1:A10,">=50")', "For 40, 50, and 70, the result is 2."],
        ["SUMIF", '=SUMIF(A1:A10,"Paid",B1:B10)', "Adds values in B where the matching cell in A says Paid."],
        ["ROUND", "=ROUND(A1,2)", "Rounds to two decimal places. 12.345 becomes 12.35."],
        ["XLOOKUP", '=XLOOKUP(E2,A2:A20,B2:B20,"Not found")', "Finds E2 in column A and returns its matching value from column B."]
      ]
    },
    "Google Sheets": {
      title: "Google Sheets formulas",
      items: [
        ["SUM", "=SUM(A1:A10)", "For 5, 10, and 15, the result is 30."],
        ["AVERAGE", "=AVERAGE(A1:A10)", "For 5, 10, and 15, the result is 10."],
        ["COUNTIF", '=COUNTIF(A1:A10,">0")', "For -2, 0, 4, and 8, the result is 2."],
        ["FILTER", '=FILTER(A2:B20,B2:B20="Paid")', "Returns only rows whose status is Paid."],
        ["UNIQUE", "=UNIQUE(A2:A20)", "Returns each distinct value once."],
        ["SORT", "=SORT(A2:B20,2,FALSE)", "Sorts by the second column, largest first."],
        ["IF", '=IF(B2>=50,"Pass","Fail")', "If B2 is 75, the result is Pass."],
        ["IFERROR", '=IFERROR(A2/B2,"Check values")', "Shows Check values when the calculation fails."],
        ["COUNTA", "=COUNTA(A1:A10)", "Counts all nonempty cells, including text."],
        ["TODAY", "=TODAY()", "Displays the current date."]
      ]
    },
    "GST": {
      title: "GST formulas",
      items: [
        ["GST amount", "Taxable value × GST rate ÷ 100", "₹1,000 at 18% gives ₹180 GST."],
        ["Total with GST", "Taxable value × (1 + GST rate ÷ 100)", "₹1,000 at 18% gives ₹1,180 total."],
        ["Base from inclusive price", "Inclusive total ÷ (1 + GST rate ÷ 100)", "₹1,180 including 18% GST gives ₹1,000 before GST."],
        ["GST from inclusive price", "Inclusive total − Base from inclusive price", "₹1,180 minus ₹1,000 gives ₹180 GST."],
        ["CGST", "GST amount ÷ 2", "For ₹180 GST on an eligible intrastate sale, CGST is ₹90."],
        ["SGST", "GST amount ÷ 2", "For ₹180 GST on an eligible intrastate sale, SGST is ₹90."],
        ["IGST", "Taxable value × IGST rate ÷ 100", "₹1,000 at 18% IGST gives ₹180."],
        ["Net GST payable", "Output GST − eligible input tax credit", "₹500 output GST minus ₹200 eligible credit gives ₹300."]
      ]
    },
    "Finance": {
      title: "Finance formulas",
      items: [
        ["Simple interest", "Principal × annual rate × years ÷ 100", "₹10,000 at 8% for 2 years earns ₹1,600."],
        ["Compound amount", "Principal × (1 + rate ÷ 100)^years", "₹10,000 at 10% annually for 2 years becomes ₹12,100."],
        ["Compound interest", "Compound amount − Principal", "₹12,100 minus ₹10,000 gives ₹2,100 interest."],
        ["Profit", "Revenue − Cost", "₹15,000 revenue minus ₹10,000 cost gives ₹5,000 profit."],
        ["Profit margin", "Profit ÷ Revenue × 100", "₹5,000 profit on ₹15,000 revenue gives 33.33% margin."],
        ["Markup", "Profit ÷ Cost × 100", "₹5,000 profit on ₹10,000 cost gives 50% markup."],
        ["Discount amount", "Original price × discount rate ÷ 100", "₹2,000 at 15% off gives a ₹300 discount."],
        ["Final discounted price", "Original price − discount amount", "₹2,000 minus ₹300 gives ₹1,700."],
        ["Break-even units", "Fixed cost ÷ (Price per unit − Variable cost per unit)", "₹10,000 ÷ (₹100 − ₹60) = 250 units."],
        ["EMI", "P × r × (1+r)^n ÷ ((1+r)^n − 1)", "P is loan amount, r is monthly interest rate, and n is the number of months."]
      ]
    }
  };

  const business = {
    "Invoice": {
      title: "Invoice total",
      fields: [["Quantity", "quantity"], ["Price per item (₹)", "price"], ["GST rate (%)", "tax"]],
      calculate: values => {
        const subtotal = values.quantity * values.price;
        const tax = subtotal * values.tax / 100;
        return `Subtotal: ₹${subtotal.toFixed(2)} · GST: ₹${tax.toFixed(2)} · Total: ₹${(subtotal + tax).toFixed(2)}`;
      }
    },
    "Profit Margin": {
      title: "Profit margin",
      fields: [["Cost price (₹)", "cost"], ["Selling price (₹)", "selling"]],
      calculate: values => values.selling > 0
        ? `Profit: ₹${(values.selling - values.cost).toFixed(2)} · Margin: ${(((values.selling - values.cost) / values.selling) * 100).toFixed(2)}%`
        : "Selling price must be greater than zero."
    },
    "Salary": {
      title: "Net salary",
      fields: [["Gross salary (₹)", "gross"], ["Deductions (₹)", "deductions"]],
      calculate: values =>
        `Net salary: ₹${(values.gross - values.deductions).toFixed(2)}`
    },
    "Break-even": {
      title: "Break-even units",
      fields: [["Fixed costs (₹)", "fixed"], ["Selling price per unit (₹)", "selling"], ["Variable cost per unit (₹)", "variable"]],
      calculate: values => values.selling > values.variable
        ? `Break-even: ${Math.ceil(values.fixed / (values.selling - values.variable))} units`
        : "Selling price must be greater than variable cost."
    }
  };

  const conversions = {
    "Length": { "Meters": 1, "Kilometers": 1000, "Centimeters": 0.01, "Feet": 0.3048, "Inches": 0.0254 },
    "Weight": { "Kilograms": 1, "Grams": 0.001, "Pounds": 0.45359237, "Ounces": 0.028349523125 }
  };

  function panel(section) {
    let box = section.querySelector(".interactive-panel");
    if (!box) {
      box = document.createElement("div");
      box.className = "interactive-panel card";
      box.style.marginTop = "22px";
      section.appendChild(box);
    }
    box.replaceChildren();
    return box;
  }

  function heading(box, text) {
    const element = document.createElement("h3");
    element.textContent = text;
    box.appendChild(element);
  }

  function makeTabs(sectionId, handler) {
    const section = document.getElementById(sectionId);
    if (!section) return;

    section.querySelectorAll(".pills .pill").forEach(item => {
      const name = item.textContent.trim();
      item.setAttribute("role", "button");
      item.setAttribute("tabindex", "0");
      item.style.cursor = "pointer";

      const open = () => handler(section, name);
      item.addEventListener("click", open);
      item.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          open();
        }
      });
    });
  }

  makeTabs("formulas", (section, name) => {
    const group = formulas[name];
    if (!group) return;

    const box = panel(section);
    heading(box, group.title);

    group.items.forEach(([title, syntax, explanation]) => {
      const item = document.createElement("div");
      item.style.padding = "12px 0";
      item.style.borderTop = "1px solid #e1e5ef";

      const titleElement = document.createElement("strong");
      titleElement.textContent = title;

      const syntaxElement = document.createElement("code");
      syntaxElement.textContent = syntax;
      syntaxElement.style.display = "block";
      syntaxElement.style.margin = "8px 0";

      const description = document.createElement("p");
      description.textContent = explanation;

      item.append(titleElement, syntaxElement, description);
      box.appendChild(item);
    });
  });

  makeTabs("business", (section, name) => {
    const tool = business[name];
    if (!tool) return;

    const box = panel(section);
    heading(box, tool.title);
    const inputs = {};

    tool.fields.forEach(([labelText, key]) => {
      const label = document.createElement("label");
      label.textContent = labelText;
      label.style.display = "block";
      label.style.margin = "12px 0";

      const input = document.createElement("input");
      input.type = "number";
      input.min = "0";
      input.step = "any";
      input.style.display = "block";
      input.style.width = "min(100%, 350px)";
      input.style.padding = "10px";
      input.style.marginTop = "5px";

      label.appendChild(input);
      box.appendChild(label);
      inputs[key] = input;
    });

    const button = document.createElement("button");
    button.type = "button";
    button.className = "button";
    button.textContent = "Calculate";

    const output = document.createElement("p");
    output.className = "result";

    button.addEventListener("click", () => {
      if (Object.values(inputs).some(input =>
        input.value === "" || !input.checkValidity()
      )) {
        output.textContent = "Enter valid numbers in every field.";
        return;
      }

      const values = Object.fromEntries(
        Object.entries(inputs).map(([key, input]) =>
          [key, Number(input.value)]
        )
      );
      output.textContent = tool.calculate(values);
    });

    box.append(button, output);
  });

  makeTabs("converters", (section, name) => {
    const box = panel(section);
    heading(box, `${name} converter`);

    if (name === "Currency") {
      const message = document.createElement("p");
      message.textContent =
        "Live currency rates need a rate provider. This converter is not available yet.";
      box.appendChild(message);
      return;
    }

    const units = name === "Temperature"
      ? ["Celsius", "Fahrenheit", "Kelvin"]
      : Object.keys(conversions[name] || {});

    if (!units.length) return;

    const amount = document.createElement("input");
    amount.type = "number";
    amount.step = "any";
    amount.placeholder = "Enter value";
    amount.style.padding = "10px";

    const from = document.createElement("select");
    const to = document.createElement("select");

    [from, to].forEach(select => {
      select.style.padding = "10px";
      select.style.margin = "8px";
      units.forEach(unit => select.add(new Option(unit, unit)));
    });
    to.selectedIndex = 1;

    const output = document.createElement("p");
    output.className = "result";

    function update() {
      if (amount.value === "") {
        output.textContent = "";
        return;
      }

      const value = Number(amount.value);
      let converted;

      if (name === "Temperature") {
        const celsius = from.value === "Celsius" ? value
          : from.value === "Fahrenheit" ? (value - 32) * 5 / 9
          : value - 273.15;

        converted = to.value === "Celsius" ? celsius
          : to.value === "Fahrenheit" ? celsius * 9 / 5 + 32
          : celsius + 273.15;
      } else {
        converted =
          value * conversions[name][from.value] / conversions[name][to.value];
      }

      output.textContent =
        `${value} ${from.value} = ${converted.toFixed(4)} ${to.value}`;
    }

    [amount, from, to].forEach(control =>
      control.addEventListener("input", update)
    );

    box.append(amount, from, to, output);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initInteractiveSections);
} else {
  initInteractiveSections();
}
