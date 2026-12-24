function percentage(){
 const a=+p1.value,b=+p2.value;
 pr.textContent=Number.isFinite(a)&&Number.isFinite(b)?`${a}% of ${b} = ${(a*b/100).toFixed(2)}`:"Enter both values";
}
function gst(){
 const a=+g1.value,r=+g2.value,t=a*r/100;
 gr.textContent=a?`GST: ₹${t.toFixed(2)} | Total: ₹${(a+t).toFixed(2)}`:"Enter amount";
}
function emi(){
 const p=+e1.value,r=+e2.value/1200,n=+e3.value;
 er.textContent=p&&n?`Monthly EMI: ₹${(p*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1)).toFixed(2)}`:"Enter loan details";
}
function age(){
 const d=new Date(dob.value),today=new Date();
 if(isNaN(d))return ar.textContent="Select your birth date";
 let y=today.getFullYear()-d.getFullYear();
 if(today<new Date(today.getFullYear(),d.getMonth(),d.getDate()))y--;
 ar.textContent=`Age: ${y} years`;
}
function searchTools(){
 const q=search.value.toLowerCase();
 document.querySelectorAll(".tool").forEach(x=>x.style.display=x.textContent.toLowerCase().includes(q)?"block":"none");
}
function sendEnquiry(e){
 e.preventDefault();
 success.textContent="Thank you! Your enquiry was submitted successfully.";
 e.target.reset();
}
// Formula Library, Business Tools, and Converters
function initInteractiveSections() {
  const formulas = {
    "Excel": {
      title: "Excel formulas",
      items: [
        ["SUM", "=SUM(A1:A10)", "Adds the numbers in cells A1 through A10."],
        ["AVERAGE", "=AVERAGE(A1:A10)", "Finds the average of those numbers."],
        ["IF", '=IF(A1>=50,"Pass","Try again")', "Returns one result when a condition is true and another when false."]
      ]
    },
    "Google Sheets": {
      title: "Google Sheets formulas",
      items: [
        ["SUM", "=SUM(A1:A10)", "Adds a range of numbers."],
        ["COUNTIF", '=COUNTIF(A1:A10,">0")', "Counts cells that meet a condition."],
        ["FILTER", '=FILTER(A2:B20,B2:B20="Paid")', "Shows only rows that match a condition."]
      ]
    },
    "GST": {
      title: "GST formulas",
      items: [
        ["GST amount", "Amount × GST rate ÷ 100", "For ₹1,000 at 18%, GST is ₹180."],
        ["Total with GST", "Amount + GST amount", "₹1,000 + ₹180 = ₹1,180."],
        ["Base from inclusive price", "Total ÷ (1 + rate ÷ 100)", "Finds the price before GST."]
      ]
    },
    "Finance": {
      title: "Finance formulas",
      items: [
        ["Simple interest", "Principal × annual rate × years ÷ 100", "Calculates interest without compounding."],
        ["Profit margin", "(Revenue − Cost) ÷ Revenue × 100", "Shows profit as a percentage of revenue."],
        ["EMI", "P × r × (1+r)^n ÷ ((1+r)^n − 1)", "r is monthly interest rate; n is number of months."]
      ]
    }
  };

  const business = {
    "Invoice": {
      title: "Invoice total",
      fields: [["Quantity", "quantity"], ["Price per item (₹)", "price"], ["GST rate (%)", "tax"]],
      calculate: v => {
        const subtotal = v.quantity * v.price;
        return `Subtotal: ₹${subtotal.toFixed(2)} · GST: ₹${(subtotal * v.tax / 100).toFixed(2)} · Total: ₹${(subtotal * (1 + v.tax / 100)).toFixed(2)}`;
      }
    },
    "Profit Margin": {
      title: "Profit margin",
      fields: [["Cost price (₹)", "cost"], ["Selling price (₹)", "selling"]],
      calculate: v => v.selling > 0
        ? `Profit: ₹${(v.selling - v.cost).toFixed(2)} · Margin: ${(((v.selling - v.cost) / v.selling) * 100).toFixed(2)}%`
        : "Selling price must be greater than zero."
    },
    "Salary": {
      title: "Net salary",
      fields: [["Gross salary (₹)", "gross"], ["Deductions (₹)", "deductions"]],
      calculate: v => `Net salary: ₹${(v.gross - v.deductions).toFixed(2)}`
    },
    "Break-even": {
      title: "Break-even units",
      fields: [["Fixed costs (₹)", "fixed"], ["Selling price per unit (₹)", "selling"], ["Variable cost per unit (₹)", "variable"]],
      calculate: v => v.selling > v.variable
        ? `Break-even: ${Math.ceil(v.fixed / (v.selling - v.variable))} units`
        : "Selling price must be greater than variable cost."
    }
  };

  const conversions = {
    "Length": { units: { "Meters": 1, "Kilometers": 1000, "Centimeters": 0.01, "Feet": 0.3048, "Inches": 0.0254 } },
    "Weight": { units: { "Kilograms": 1, "Grams": 0.001, "Pounds": 0.45359237, "Ounces": 0.028349523125 } },
    "Temperature": { units: ["Celsius", "Fahrenheit", "Kelvin"] },
    "Currency": { units: ["INR", "USD", "EUR"] }
  };

  function panel(section) {
    let result = section.querySelector(".interactive-panel");
    if (!result) {
      result = document.createElement("div");
      result.className = "interactive-panel card";
      result.style.marginTop = "22px";
      section.appendChild(result);
    }
    return result;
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
    box.replaceChildren();

    const heading = document.createElement("h3");
    heading.textContent = group.title;
    box.appendChild(heading);

    group.items.forEach(([title, syntax, explanation]) => {
      const item = document.createElement("div");
      item.style.padding = "12px 0";
      item.style.borderTop = "1px solid #e1e5ef";

      const nameLine = document.createElement("strong");
      nameLine.textContent = title;
      const formulaLine = document.createElement("code");
      formulaLine.textContent = syntax;
      formulaLine.style.display = "block";
      formulaLine.style.margin = "8px 0";
      const description = document.createElement("p");
      description.textContent = explanation;

      item.append(nameLine, formulaLine, description);
      box.appendChild(item);
    });
  });

  makeTabs("business", (section, name) => {
    const tool = business[name];
    if (!tool) return;

    const box = panel(section);
    box.replaceChildren();

    const heading = document.createElement("h3");
    heading.textContent = tool.title;
    box.appendChild(heading);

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
      input.required = true;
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
      if (Object.values(inputs).some(input => input.value === "" || !input.checkValidity())) {
        output.textContent = "Enter valid numbers in every field.";
        return;
      }
      const values = Object.fromEntries(
        Object.entries(inputs).map(([key, input]) => [key, Number(input.value)])
      );
      output.textContent = tool.calculate(values);
    });

    box.append(button, output);
  });

  makeTabs("converters", (section, name) => {
    const converter = conversions[name];
    if (!converter) return;

    const box = panel(section);
    box.replaceChildren();

    const heading = document.createElement("h3");
    heading.textContent = `${name} converter`;
    box.appendChild(heading);

    if (name === "Currency") {
      const message = document.createElement("p");
      message.textContent = "Live currency rates need a rate provider. This converter is not available yet.";
      box.appendChild(message);
      return;
    }

    const amount = document.createElement("input");
    amount.type = "number";
    amount.step = "any";
    amount.placeholder = "Enter value";
    amount.style.padding = "10px";

    const units = Array.isArray(converter.units)
      ? converter.units
      : Object.keys(converter.units);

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
        converted = value * converter.units[from.value] / converter.units[to.value];
      }

      output.textContent = `${value} ${from.value} = ${converted.toFixed(4)} ${to.value}`;
    }

    [amount, from, to].forEach(control => control.addEventListener("input", update));
    box.append(amount, from, to, output);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initInteractiveSections);
} else {
  initInteractiveSections();
}
