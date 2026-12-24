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
// GetFormulas: calculators
function percentage() {
  const first = document.getElementById("p1");
  const second = document.getElementById("p2");
  const result = document.getElementById("pr");

  if (first.value === "" || second.value === "") {
    result.textContent = "Enter both values";
    return;
  }

  const percent = Number(first.value);
  const number = Number(second.value);
  result.textContent =
    `${percent}% of ${number} = ${(percent * number / 100).toFixed(2)}`;
}

function gst() {
  const amountInput = document.getElementById("g1");
  const rateInput = document.getElementById("g2");
  const result = document.getElementById("gr");

  if (amountInput.value === "" || rateInput.value === "") {
    result.textContent = "Enter amount and GST rate";
    return;
  }

  const amount = Number(amountInput.value);
  const rate = Number(rateInput.value);
  const tax = amount * rate / 100;
  result.textContent =
    `GST: ₹${tax.toFixed(2)} | Total: ₹${(amount + tax).toFixed(2)}`;
}

function emi() {
  const principal = Number(document.getElementById("e1").value);
  const annualRate = Number(document.getElementById("e2").value);
  const months = Number(document.getElementById("e3").value);
  const result = document.getElementById("er");

  if (principal <= 0 || months <= 0 || annualRate < 0) {
    result.textContent =
      "Enter a positive loan and months, and a valid interest rate.";
    return;
  }

  const monthlyRate = annualRate / 1200;
  const payment = monthlyRate === 0
    ? principal / months
    : principal * monthlyRate * Math.pow(1 + monthlyRate, months) /
      (Math.pow(1 + monthlyRate, months) - 1);

  result.textContent = `Monthly EMI: ₹${payment.toFixed(2)}`;
}

function age() {
  const value = document.getElementById("dob").value;
  const result = document.getElementById("ar");

  if (!value) {
    result.textContent = "Select your birth date";
    return;
  }

  const birth = new Date(value + "T00:00:00");
  const today = new Date();

  if (birth > today) {
    result.textContent = "Birth date cannot be in the future.";
    return;
  }

  let years = today.getFullYear() - birth.getFullYear();
  if (
    today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() &&
      today.getDate() < birth.getDate())
  ) years--;

  result.textContent = `Age: ${years} years`;
}

function searchTools() {
  const query = document.getElementById("search").value.toLowerCase();
  document.querySelectorAll(".tool").forEach(tool => {
    tool.style.display =
      tool.textContent.toLowerCase().includes(query) ? "" : "none";
  });
}

function sendEnquiry(event) {
  event.preventDefault();
  document.getElementById("success").textContent =
    "Thank you! Your enquiry was submitted successfully.";
  event.target.reset();
}

// Each Excel entry has: name, syntax, example, and use.
const excelFormulas = [
  ["SUM", "=SUM(number1,[number2],...)", "=SUM(A1:A10)", "Adds numbers in a range."],
  ["AVERAGE", "=AVERAGE(number1,[number2],...)", "=AVERAGE(A1:A10)", "Finds the arithmetic average."],
  ["COUNT", "=COUNT(value1,[value2],...)", "=COUNT(A1:A10)", "Counts cells containing numbers."],
  ["COUNTA", "=COUNTA(value1,[value2],...)", "=COUNTA(A1:A10)", "Counts nonempty cells."],
  ["MAX", "=MAX(number1,[number2],...)", "=MAX(A1:A10)", "Finds the largest number."],
  ["MIN", "=MIN(number1,[number2],...)", "=MIN(A1:A10)", "Finds the smallest number."],
  ["ROUND", "=ROUND(number,num_digits)", "=ROUND(12.345,2)", "Returns 12.35."],
  ["ROUNDUP", "=ROUNDUP(number,num_digits)", "=ROUNDUP(12.341,2)", "Rounds away from zero."],
  ["ROUNDDOWN", "=ROUNDDOWN(number,num_digits)", "=ROUNDDOWN(12.349,2)", "Rounds toward zero."],
  ["ABS", "=ABS(number)", "=ABS(-25)", "Returns 25."],
  ["MOD", "=MOD(number,divisor)", "=MOD(10,3)", "Returns the remainder, 1."],
  ["POWER", "=POWER(number,power)", "=POWER(2,3)", "Returns 8."],
  ["SQRT", "=SQRT(number)", "=SQRT(81)", "Returns 9."],
  ["SUMPRODUCT", "=SUMPRODUCT(array1,[array2],...)", "=SUMPRODUCT(A2:A5,B2:B5)", "Multiplies matching values and adds the results."],
  ["SUMIF", "=SUMIF(range,criteria,[sum_range])", '=SUMIF(A2:A10,"Paid",B2:B10)', "Adds values in B when A says Paid."],
  ["SUMIFS", "=SUMIFS(sum_range,criteria_range1,criteria1,...)", '=SUMIFS(C2:C20,A2:A20,"Paid",B2:B20,"North")', "Adds values meeting multiple conditions."],
  ["COUNTIF", "=COUNTIF(range,criteria)", '=COUNTIF(A1:A10,">=50")', "Counts values of at least 50."],
  ["COUNTIFS", "=COUNTIFS(criteria_range1,criteria1,...)", '=COUNTIFS(A2:A20,"Paid",B2:B20,"North")', "Counts rows meeting multiple conditions."],
  ["AVERAGEIF", "=AVERAGEIF(range,criteria,[average_range])", '=AVERAGEIF(A2:A10,">0")', "Averages positive numbers."],
  ["AVERAGEIFS", "=AVERAGEIFS(average_range,criteria_range1,criteria1,...)", '=AVERAGEIFS(C2:C20,A2:A20,"North")', "Averages values meeting conditions."],

  ["IF", "=IF(test,value_if_true,value_if_false)", '=IF(A1>=50,"Pass","Fail")', "Returns Pass when A1 is at least 50."],
  ["IFS", "=IFS(test1,result1,[test2,result2],...)", '=IFS(A1>=80,"A",A1>=60,"B",TRUE,"C")', "Tests several conditions in order."],
  ["AND", "=AND(logical1,[logical2],...)", "=AND(A1>0,B1>0)", "TRUE when every condition is true."],
  ["OR", "=OR(logical1,[logical2],...)", "=OR(A1>0,B1>0)", "TRUE when at least one condition is true."],
  ["NOT", "=NOT(logical)", "=NOT(A1>0)", "Reverses TRUE and FALSE."],
  ["XOR", "=XOR(logical1,[logical2],...)", "=XOR(A1>10,B1>10)", "TRUE when an odd number of conditions are true."],
  ["SWITCH", "=SWITCH(expression,value1,result1,...,[default])", '=SWITCH(A1,1,"Low",2,"Medium","High")', "Matches a value to a result."],
  ["IFERROR", "=IFERROR(value,value_if_error)", '=IFERROR(A1/B1,"Check values")', "Shows a message if the calculation fails."],
  ["IFNA", "=IFNA(value,value_if_na)", '=IFNA(XLOOKUP(A1,D:D,E:E),"Missing")', "Replaces only an #N/A error."],
  ["ISBLANK", "=ISBLANK(value)", "=ISBLANK(A1)", "Checks whether A1 is empty."],
  ["ISNUMBER", "=ISNUMBER(value)", "=ISNUMBER(A1)", "Checks whether A1 contains a number."],
  ["ISTEXT", "=ISTEXT(value)", "=ISTEXT(A1)", "Checks whether A1 contains text."],
  ["ISERROR", "=ISERROR(value)", "=ISERROR(A1/B1)", "Checks for any formula error."],
  ["ISNA", "=ISNA(value)", "=ISNA(A1)", "Checks specifically for #N/A."],
  ["ISFORMULA", "=ISFORMULA(reference)", "=ISFORMULA(A1)", "Checks whether A1 contains a formula."],
  ["ISEVEN", "=ISEVEN(number)", "=ISEVEN(4)", "Returns TRUE."],
  ["ISODD", "=ISODD(number)", "=ISODD(5)", "Returns TRUE."],
  ["LET", "=LET(name,value,calculation)", "=LET(x,A1*2,x+10)", "Names and reuses an intermediate value."],
  ["LAMBDA", "=LAMBDA(parameter,calculation)", "=LAMBDA(x,x*1.18)(100)", "Creates a custom calculation; this example returns 118."],

  ["XLOOKUP", "=XLOOKUP(lookup_value,lookup_array,return_array,[if_not_found])", '=XLOOKUP(E2,A2:A20,B2:B20,"Not found")', "Finds E2 in A and returns its matching B value."],
  ["VLOOKUP", "=VLOOKUP(lookup_value,table_array,col_index_num,[range_lookup])", "=VLOOKUP(E2,A2:C20,3,FALSE)", "Looks down the first column of a table."],
  ["HLOOKUP", "=HLOOKUP(lookup_value,table_array,row_index_num,[range_lookup])", "=HLOOKUP(B1,A1:F5,3,FALSE)", "Looks across the top row of a table."],
  ["INDEX", "=INDEX(array,row_num,[column_num])", "=INDEX(A2:C10,3,2)", "Returns the value at row 3, column 2."],
  ["MATCH", "=MATCH(lookup_value,lookup_array,[match_type])", "=MATCH(E2,A2:A20,0)", "Returns an exact-match position."],
  ["XMATCH", "=XMATCH(lookup_value,lookup_array,[match_mode])", '=XMATCH("Apple",A1:A10,0)', "Finds the position of Apple."],
  ["CHOOSE", "=CHOOSE(index_num,value1,[value2],...)", '=CHOOSE(2,"Red","Blue","Green")', "Returns Blue."],
  ["OFFSET", "=OFFSET(reference,rows,cols,[height],[width])", "=OFFSET(A1,2,1)", "Shifts a reference down two rows and right one column."],
  ["INDIRECT", "=INDIRECT(ref_text)", '=INDIRECT("A"&B1)', "Turns text into a cell reference."],
  ["ADDRESS", "=ADDRESS(row_num,column_num,[abs_num])", "=ADDRESS(3,2)", "Returns $B$3."],
  ["ROW", "=ROW([reference])", "=ROW(C5)", "Returns 5."],
  ["COLUMN", "=COLUMN([reference])", "=COLUMN(C5)", "Returns 3."],
  ["ROWS", "=ROWS(array)", "=ROWS(A1:A20)", "Returns 20."],
  ["COLUMNS", "=COLUMNS(array)", "=COLUMNS(A1:E1)", "Returns 5."],
  ["FORMULATEXT", "=FORMULATEXT(reference)", "=FORMULATEXT(B2)", "Displays the formula stored in B2."],
  ["HYPERLINK", "=HYPERLINK(link_location,[friendly_name])", '=HYPERLINK("https://example.com","Visit Site")', "Creates a clickable link."],

  ["FILTER", "=FILTER(array,include,[if_empty])", '=FILTER(A2:B20,B2:B20="Paid")', "Returns rows whose status is Paid."],
  ["UNIQUE", "=UNIQUE(array,[by_col],[exactly_once])", "=UNIQUE(A2:A20)", "Returns distinct values."],
  ["SORT", "=SORT(array,[sort_index],[sort_order],[by_col])", "=SORT(A2:B20,2,-1)", "Sorts by column 2, largest first."],
  ["SORTBY", "=SORTBY(array,by_array1,[sort_order1],...)", "=SORTBY(A2:B10,B2:B10,-1)", "Sorts using another range."],
  ["SEQUENCE", "=SEQUENCE(rows,[columns],[start],[step])", "=SEQUENCE(10,1,1,1)", "Generates numbers 1 through 10."],
  ["RANDARRAY", "=RANDARRAY([rows],[columns],[min],[max],[whole_number])", "=RANDARRAY(5,2,1,100,TRUE)", "Generates random whole numbers in a 5 by 2 array."],
  ["VSTACK", "=VSTACK(array1,[array2],...)", "=VSTACK(A2:C5,E2:G5)", "Stacks ranges vertically."],
  ["HSTACK", "=HSTACK(array1,[array2],...)", "=HSTACK(A2:B5,D2:E5)", "Places ranges side by side."],
  ["TOROW", "=TOROW(array,[ignore])", "=TOROW(A1:C3,1)", "Flattens a range into one row."],
  ["TOCOL", "=TOCOL(array,[ignore])", "=TOCOL(A1:C3,1)", "Flattens a range into one column."],
  ["WRAPROWS", "=WRAPROWS(vector,wrap_count,[pad_with])", "=WRAPROWS(A1:A9,3)", "Wraps a list into rows of three."],
  ["WRAPCOLS", "=WRAPCOLS(vector,wrap_count,[pad_with])", "=WRAPCOLS(A1:A9,3)", "Wraps a list into columns of three."],
  ["TAKE", "=TAKE(array,rows,[columns])", "=TAKE(A1:C10,3)", "Returns the first three rows."],
  ["DROP", "=DROP(array,rows,[columns])", "=DROP(A1:C10,1)", "Removes the first row."],
  ["CHOOSEROWS", "=CHOOSEROWS(array,row_num1,...)", "=CHOOSEROWS(A1:C10,1,5,10)", "Returns selected rows."],
  ["CHOOSECOLS", "=CHOOSECOLS(array,col_num1,...)", "=CHOOSECOLS(A1:E10,1,3)", "Returns selected columns."],
  ["EXPAND", "=EXPAND(array,rows,[columns],[pad_with])", '=EXPAND(A1:B2,4,4,"-")', "Expands a range and fills extra cells with dashes."],

  ["LEFT", "=LEFT(text,[num_chars])", '=LEFT("Excel",2)', "Returns Ex."],
  ["RIGHT", "=RIGHT(text,[num_chars])", '=RIGHT("Excel",2)', "Returns el."],
  ["MID", "=MID(text,start_num,num_chars)", '=MID("Excel",2,3)', "Returns xce."],
  ["LEN", "=LEN(text)", '=LEN("Excel")', "Returns 5."],
  ["TRIM", "=TRIM(text)", '=TRIM("  Hello  ")', "Removes extra spaces."],
  ["UPPER", "=UPPER(text)", '=UPPER("Excel")', "Returns EXCEL."],
  ["LOWER", "=LOWER(text)", '=LOWER("Excel")', "Returns excel."],
  ["PROPER", "=PROPER(text)", '=PROPER("john smith")', "Returns John Smith."],
  ["CONCAT", "=CONCAT(text1,[text2],...)", '=CONCAT(A1," ",B1)', "Joins text."],
  ["TEXTJOIN", "=TEXTJOIN(delimiter,ignore_empty,text1,...)", '=TEXTJOIN(", ",TRUE,A1:A3)', "Joins nonempty values with commas."],
  ["TEXT", "=TEXT(value,format_text)", '=TEXT(A1,"0.00")', "Formats a value as text."],
  ["TEXTSPLIT", "=TEXTSPLIT(text,col_delimiter,[row_delimiter])", '=TEXTSPLIT("A,B,C",",")', "Splits A,B,C into separate cells."],
  ["TEXTBEFORE", "=TEXTBEFORE(text,delimiter,[instance_num])", '=TEXTBEFORE("john@gmail.com","@")', "Returns john."],
  ["TEXTAFTER", "=TEXTAFTER(text,delimiter,[instance_num])", '=TEXTAFTER("john@gmail.com","@")', "Returns gmail.com."],
  ["FIND", "=FIND(find_text,within_text,[start_num])", '=FIND("E","Excel")', "Returns 1; case-sensitive."],
  ["SEARCH", "=SEARCH(find_text,within_text,[start_num])", '=SEARCH("ex","Excel")', "Returns 1; not case-sensitive."],
  ["SUBSTITUTE", "=SUBSTITUTE(text,old_text,new_text,[instance_num])", '=SUBSTITUTE("red car","red","blue")', "Returns blue car."],
  ["REPLACE", "=REPLACE(old_text,start_num,num_chars,new_text)", '=REPLACE("12345",2,3,"XXX")', "Returns 1XXX5."],
  ["REPT", "=REPT(text,number_times)", '=REPT("★",5)', "Repeats a character five times."],
  ["EXACT", "=EXACT(text1,text2)", '=EXACT("Hello","hello")', "Returns FALSE because the case differs."],
  ["VALUE", "=VALUE(text)", '=VALUE("250.5")', "Converts numeric text to a number."],
  ["NUMBERVALUE", "=NUMBERVALUE(text,[decimal_separator],[group_separator])", '=NUMBERVALUE("1.234,56",",",".")', "Returns 1234.56."],
  ["CLEAN", "=CLEAN(text)", "=CLEAN(A1)", "Removes nonprintable characters."],
  ["CHAR", "=CHAR(number)", "=CHAR(10)", "Returns a line-break character."],
  ["CODE", "=CODE(text)", '=CODE("A")', "Returns 65."],
  ["UNICHAR", "=UNICHAR(number)", "=UNICHAR(9989)", "Returns a Unicode check mark."],
  ["UNICODE", "=UNICODE(text)", '=UNICODE("A")', "Returns 65."],

  ["TODAY", "=TODAY()", "=TODAY()", "Returns the current date."],
  ["NOW", "=NOW()", "=NOW()", "Returns the current date and time."],
  ["DATE", "=DATE(year,month,day)", "=DATE(2026,12,24)", "Creates a date."],
  ["YEAR", "=YEAR(serial_number)", "=YEAR(A1)", "Extracts the year."],
  ["MONTH", "=MONTH(serial_number)", "=MONTH(A1)", "Extracts the month."],
  ["DAY", "=DAY(serial_number)", "=DAY(A1)", "Extracts the day."],
  ["TIME", "=TIME(hour,minute,second)", "=TIME(14,30,0)", "Creates a time for 2:30 PM."],
  ["HOUR", "=HOUR(serial_number)", "=HOUR(A1)", "Extracts the hour."],
  ["MINUTE", "=MINUTE(serial_number)", "=MINUTE(A1)", "Extracts the minute."],
  ["SECOND", "=SECOND(serial_number)", "=SECOND(A1)", "Extracts the second."],
  ["WEEKDAY", "=WEEKDAY(serial_number,[return_type])", "=WEEKDAY(A1,2)", "Returns Monday as 1 through Sunday as 7."],
  ["WEEKNUM", "=WEEKNUM(serial_number,[return_type])", "=WEEKNUM(A1)", "Returns the week number."],
  ["ISOWEEKNUM", "=ISOWEEKNUM(date)", "=ISOWEEKNUM(A1)", "Returns the ISO week number."],
  ["EDATE", "=EDATE(start_date,months)", "=EDATE(A1,3)", "Moves a date three months forward."],
  ["EOMONTH", "=EOMONTH(start_date,months)", "=EOMONTH(A1,0)", "Returns the month's last day."],
  ["WORKDAY", "=WORKDAY(start_date,days,[holidays])", "=WORKDAY(A1,10)", "Finds a date 10 workdays later."],
  ["NETWORKDAYS", "=NETWORKDAYS(start_date,end_date,[holidays])", "=NETWORKDAYS(A1,B1)", "Counts workdays between dates."],
  ["DAYS", "=DAYS(end_date,start_date)", "=DAYS(B1,A1)", "Counts calendar days between dates."],
  ["YEARFRAC", "=YEARFRAC(start_date,end_date,[basis])", "=YEARFRAC(A1,B1)", "Finds a fraction of a year."],

  ["MEDIAN", "=MEDIAN(number1,[number2],...)", "=MEDIAN(A1:A10)", "Finds the middle value."],
  ["MODE.SNGL", "=MODE.SNGL(number1,[number2],...)", "=MODE.SNGL(A1:A10)", "Finds the most frequent number."],
  ["STDEV.S", "=STDEV.S(number1,[number2],...)", "=STDEV.S(A1:A10)", "Calculates sample standard deviation."],
  ["STDEV.P", "=STDEV.P(number1,[number2],...)", "=STDEV.P(A1:A10)", "Calculates population standard deviation."],
  ["VAR.S", "=VAR.S(number1,[number2],...)", "=VAR.S(A1:A10)", "Calculates sample variance."],
  ["VAR.P", "=VAR.P(number1,[number2],...)", "=VAR.P(A1:A10)", "Calculates population variance."],
  ["RANK.EQ", "=RANK.EQ(number,ref,[order])", "=RANK.EQ(A2,$A$2:$A$10,0)", "Ranks a number, with the largest first."],
  ["LARGE", "=LARGE(array,k)", "=LARGE(A1:A10,2)", "Finds the second-largest value."],
  ["SMALL", "=SMALL(array,k)", "=SMALL(A1:A10,3)", "Finds the third-smallest value."],
  ["PERCENTILE.INC", "=PERCENTILE.INC(array,k)", "=PERCENTILE.INC(A1:A20,0.9)", "Finds the 90th percentile."],
  ["QUARTILE.INC", "=QUARTILE.INC(array,quart)", "=QUARTILE.INC(A1:A20,1)", "Finds the first quartile."],
  ["CORREL", "=CORREL(array1,array2)", "=CORREL(A1:A10,B1:B10)", "Measures correlation between ranges."],
  ["FORECAST.LINEAR", "=FORECAST.LINEAR(x,known_y,known_x)", "=FORECAST.LINEAR(13,B2:B12,A2:A12)", "Predicts a value from a linear trend."],
  ["SUBTOTAL", "=SUBTOTAL(function_num,ref1,...)", "=SUBTOTAL(9,A2:A50)", "Sums values in a filtered range."],
  ["AGGREGATE", "=AGGREGATE(function_num,options,array)", "=AGGREGATE(9,6,A2:A50)", "Sums while ignoring error values."],

  ["PMT", "=PMT(rate,nper,pv)", "=PMT(8%/12,60,500000)", "Calculates a loan payment."],
  ["FV", "=FV(rate,nper,pmt,[pv])", "=FV(8%/12,60,-1000)", "Calculates future value."],
  ["PV", "=PV(rate,nper,pmt,[fv])", "=PV(8%/12,60,-1000)", "Calculates present value."],
  ["NPV", "=NPV(rate,value1,[value2],...)", "=NPV(10%,B2:B6)", "Calculates net present value for regular periods."],
  ["IRR", "=IRR(values,[guess])", "=IRR(B2:B6)", "Finds return for regular cash-flow periods."],
  ["XNPV", "=XNPV(rate,values,dates)", "=XNPV(10%,B2:B6,A2:A6)", "Uses actual cash-flow dates for net present value."],
  ["XIRR", "=XIRR(values,dates)", "=XIRR(B2:B6,A2:A6)", "Uses actual cash-flow dates to find return."],
  ["IPMT", "=IPMT(rate,per,nper,pv)", "=IPMT(8%/12,1,60,500000)", "Finds the interest part of a loan payment."],
  ["PPMT", "=PPMT(rate,per,nper,pv)", "=PPMT(8%/12,1,60,500000)", "Finds the principal part of a loan payment."],
  ["NPER", "=NPER(rate,pmt,pv)", "=NPER(8%/12,-10000,500000)", "Finds the number of payment periods."],
  ["SLN", "=SLN(cost,salvage,life)", "=SLN(100000,10000,5)", "Returns 18000 straight-line depreciation per year."],
  ["EFFECT", "=EFFECT(nominal_rate,npery)", "=EFFECT(10%,12)", "Finds the effective annual rate."],
  ["NOMINAL", "=NOMINAL(effect_rate,npery)", "=NOMINAL(10.47%,12)", "Finds the nominal annual rate."]
];

const otherFormulas = {
  "Google Sheets": {
    title: "Google Sheets formulas",
    items: [
      ["SUM", "=SUM(A1:A10)", "Adds a range of numbers."],
      ["AVERAGE", "=AVERAGE(A1:A10)", "Finds the average."],
      ["COUNTIF", '=COUNTIF(A1:A10,">0")', "Counts positive values."],
      ["FILTER", '=FILTER(A2:B20,B2:B20="Paid")', "Returns rows marked Paid."],
      ["UNIQUE", "=UNIQUE(A2:A20)", "Returns distinct values."],
      ["SORT", "=SORT(A2:B20,2,FALSE)", "Sorts by the second column."],
      ["IF", '=IF(B2>=50,"Pass","Fail")', "Returns Pass when B2 is at least 50."],
      ["IFERROR", '=IFERROR(A2/B2,"Check values")', "Shows a message when a calculation fails."],
      ["COUNTA", "=COUNTA(A1:A10)", "Counts nonempty cells."],
      ["TODAY", "=TODAY()", "Returns the current date."]
    ]
  },
  "GST": {
    title: "GST formulas",
    items: [
      ["GST amount", "Taxable value × GST rate ÷ 100", "₹1,000 at 18% gives ₹180 GST."],
      ["Total with GST", "Taxable value × (1 + GST rate ÷ 100)", "₹1,000 at 18% gives ₹1,180 total."],
      ["Base from inclusive price", "Inclusive total ÷ (1 + GST rate ÷ 100)", "₹1,180 including 18% GST gives ₹1,000 before GST."],
      ["GST from inclusive price", "Inclusive total − base price", "₹1,180 minus ₹1,000 gives ₹180 GST."],
      ["CGST", "GST amount ÷ 2", "For ₹180 GST on an eligible intrastate sale, CGST is ₹90."],
      ["SGST", "GST amount ÷ 2", "For ₹180 GST on an eligible intrastate sale, SGST is ₹90."],
      ["IGST", "Taxable value × IGST rate ÷ 100", "₹1,000 at 18% IGST gives ₹180."],
      ["Net GST payable", "Output GST − eligible input tax credit", "₹500 minus ₹200 gives ₹300."]
    ]
  },
  "Finance": {
    title: "Finance formulas",
    items: [
      ["Simple interest", "Principal × annual rate × years ÷ 100", "₹10,000 at 8% for 2 years earns ₹1,600."],
      ["Compound amount", "Principal × (1 + rate ÷ 100)^years", "₹10,000 at 10% annually for 2 years becomes ₹12,100."],
      ["Compound interest", "Compound amount − Principal", "₹12,100 minus ₹10,000 gives ₹2,100 interest."],
      ["Profit", "Revenue − Cost", "₹15,000 minus ₹10,000 gives ₹5,000 profit."],
      ["Profit margin", "Profit ÷ Revenue × 100", "₹5,000 profit on ₹15,000 revenue gives 33.33%."],
      ["Markup", "Profit ÷ Cost × 100", "₹5,000 profit on ₹10,000 cost gives 50%."],
      ["Discount", "Original price × discount rate ÷ 100", "₹2,000 at 15% off gives ₹300."],
      ["Break-even units", "Fixed cost ÷ (Price − Variable cost)", "₹10,000 ÷ (₹100 − ₹60) = 250 units."],
      ["EMI", "P × r × (1+r)^n ÷ ((1+r)^n − 1)", "r is monthly rate; n is months."]
    ]
  }
};

const businessTools = {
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

const conversionUnits = {
  "Length": {
    "Meters": 1,
    "Kilometers": 1000,
    "Centimeters": 0.01,
    "Feet": 0.3048,
    "Inches": 0.0254
  },
  "Weight": {
    "Kilograms": 1,
    "Grams": 0.001,
    "Pounds": 0.45359237,
    "Ounces": 0.028349523125
  }
};

function getPanel(section) {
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

function addHeading(box, text) {
  const heading = document.createElement("h3");
  heading.textContent = text;
  box.appendChild(heading);
}

function connectTabs(sectionId, handler) {
  const section = document.getElementById(sectionId);
  if (!section) return;

  section.querySelectorAll(".pills .pill").forEach(item => {
    const name = item.textContent.trim();
    item.style.cursor = "pointer";

    if (item.tagName !== "BUTTON") {
      item.setAttribute("role", "button");
      item.setAttribute("tabindex", "0");
    }

    item.addEventListener("click", () => handler(section, name));
    item.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        handler(section, name);
      }
    });
  });
}

function showFormulaGuide(section, name) {
  const box = getPanel(section);

  if (name === "Excel") {
    addHeading(box, `Excel formulas (${excelFormulas.length})`);

    const search = document.createElement("input");
    search.type = "search";
    search.placeholder = "Search Excel formulas...";
    search.setAttribute("aria-label", "Search Excel formulas");
    search.style.cssText =
      "width:100%;max-width:520px;padding:12px;margin:12px 0 20px;border:1px solid #ccd3e2;border-radius:8px";
    box.appendChild(search);

    const list = document.createElement("div");
    box.appendChild(list);

    function render() {
      list.replaceChildren();
      const query = search.value.trim().toLowerCase();
      const matches = excelFormulas.filter(entry =>
        entry.some(value => value.toLowerCase().includes(query))
      );

      matches.forEach(([title, syntax, example, use]) => {
        const item = document.createElement("article");
        item.style.cssText =
          "padding:16px 0;border-top:1px solid #e1e5ef";

        const heading = document.createElement("h4");
        heading.textContent = title;

        const syntaxLine = document.createElement("p");
        syntaxLine.textContent = `Syntax: ${syntax}`;

        const exampleLine = document.createElement("p");
        exampleLine.textContent = `Example: ${example}`;

        const useLine = document.createElement("p");
        useLine.textContent = `Use: ${use}`;

        item.append(heading, syntaxLine, exampleLine, useLine);
        list.appendChild(item);
      });

      if (!matches.length) {
        const empty = document.createElement("p");
        empty.textContent = "No formulas found.";
        list.appendChild(empty);
      }
    }

    search.addEventListener("input", render);
    render();
    return;
  }

  const group = otherFormulas[name];
  if (!group) return;

  addHeading(box, group.title);

  group.items.forEach(([title, formula, explanation]) => {
    const item = document.createElement("article");
    item.style.cssText = "padding:12px 0;border-top:1px solid #e1e5ef";

    const heading = document.createElement("h4");
    heading.textContent = title;

    const code = document.createElement("code");
    code.textContent = formula;
    code.style.display = "block";

    const description = document.createElement("p");
    description.textContent = explanation;

    item.append(heading, code, description);
    box.appendChild(item);
  });
}

function showBusinessTool(section, name) {
  const tool = businessTools[name];
  if (!tool) return;

  const box = getPanel(section);
  addHeading(box, tool.title);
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
    input.style.cssText =
      "display:block;width:min(100%,350px);padding:10px;margin-top:5px";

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
}

function showConverter(section, name) {
  const box = getPanel(section);
  addHeading(box, `${name} converter`);

  if (name === "Currency") {
    const message = document.createElement("p");
    message.textContent =
      "Live currency rates need a rate provider. This converter is not available yet.";
    box.appendChild(message);
    return;
  }

  const units = name === "Temperature"
    ? ["Celsius", "Fahrenheit", "Kelvin"]
    : Object.keys(conversionUnits[name] || {});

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
        value * conversionUnits[name][from.value] /
        conversionUnits[name][to.value];
    }

    output.textContent =
      `${value} ${from.value} = ${converted.toFixed(4)} ${to.value}`;
  }

  [amount, from, to].forEach(control =>
    control.addEventListener("input", update)
  );

  box.append(amount, from, to, output);
}

function initInteractiveSections() {
  connectTabs("formulas", showFormulaGuide);
  connectTabs("business", showBusinessTool);
  connectTabs("converters", showConverter);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initInteractiveSections);
} else {
  initInteractiveSections();
}
