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
  const input = document.getElementById("search");
  const query = input.value.trim().toLowerCase();
  document.querySelectorAll(".tool").forEach(tool => {
    tool.style.display = tool.textContent.toLowerCase().includes(query) ? "" : "none";
  });
  let results = document.getElementById("formula-search-results");
  if (!results) {
    results = document.createElement("div");
    results.id = "formula-search-results";
    results.setAttribute("aria-live", "polite");
    results.style.cssText = "width:min(650px,90%);margin:0 auto 24px;padding:18px;text-align:left;background:#fff;border:1px solid #d8ddec;border-radius:10px";
    input.insertAdjacentElement("afterend", results);
  }
  results.replaceChildren();
  results.hidden = !query;
  if (!query) return;
  const entries = excelFormulas.map(([name, syntax, example, use]) => ({ category: "Excel", name, syntax, example, use }));
  Object.entries(otherFormulas).forEach(([category, group]) => {
    group.items.forEach(([name, syntax, explanation, use]) => {
      entries.push({ category, name, syntax, example: use ? explanation : "", use: use || explanation });
    });
  });
  const matches = entries.filter(item =>
    [item.name, item.category, item.syntax, item.example, item.use]
      .some(value => value.toLowerCase().includes(query))
  );
  matches.sort((a, b) => {
    const rank = item => item.name.toLowerCase() === query ? 0
      : item.name.toLowerCase().startsWith(query) ? 1 : 2;
    return rank(a) - rank(b) || a.name.localeCompare(b.name);
  });
  if (!matches.length) {
    results.textContent = "No matching formulas found.";
    return;
  }
  const first = matches[0];
  const heading = document.createElement("h3");
  heading.textContent = `${first.category}: ${first.name}`;
  const syntax = document.createElement("p");
  syntax.textContent = `Formula: ${first.syntax}`;
  const example = document.createElement("p");
  example.textContent = first.example ? `Example: ${first.example}` : "";
  const use = document.createElement("p");
  use.textContent = `Use: ${first.use}`;
  const open = document.createElement("button");
  open.type = "button";
  open.className = "button";
  open.textContent = "Open in Formula Library";
  open.addEventListener("click", () => {
    const section = document.getElementById("formulas");
    showFormulaGuide(section, first.category);
    if (first.category === "Excel") {
      const filter = section.querySelector(".interactive-panel input[type='search']");
      filter.value = first.name;
      filter.dispatchEvent(new Event("input"));
    }
    section.scrollIntoView({ behavior: "smooth" });
  });
  results.append(heading, syntax, example, use, open);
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
  ["NOMINAL", "=NOMINAL(effect_rate,npery)", "=NOMINAL(10.47%,12)", "Finds the nominal annual rate."],
  ["INT","=INT(number)","=INT(12.9)","Rounds down to the nearest integer."],
  ["TRUNC","=TRUNC(number,[num_digits])","=TRUNC(12.345,1)","Removes decimal places without rounding."],
  ["CEILING.MATH","=CEILING.MATH(number,[significance])","=CEILING.MATH(23,5)","Rounds up to a chosen multiple."],
  ["FLOOR.MATH","=FLOOR.MATH(number,[significance])","=FLOOR.MATH(23,5)","Rounds down to a chosen multiple."],
  ["MROUND","=MROUND(number,multiple)","=MROUND(17,5)","Rounds to the nearest multiple."],
  ["RAND","=RAND()","=RAND()","Returns a random decimal from zero up to but below one."],
  ["RANDBETWEEN","=RANDBETWEEN(bottom,top)","=RANDBETWEEN(1,100)","Returns a random whole number within the specified bounds."],
  ["QUOTIENT","=QUOTIENT(numerator,denominator)","=QUOTIENT(10,3)","Returns the integer part of a division."],
  ["SIGN","=SIGN(number)","=SIGN(-15)","Returns -1, 0, or 1 according to a number's sign."],
  ["EVEN","=EVEN(number)","=EVEN(3)","Rounds away from zero to an even integer."],
  ["ODD","=ODD(number)","=ODD(4)","Rounds away from zero to an odd integer."],
  ["FACT","=FACT(number)","=FACT(5)","Calculates a factorial."],
  ["FACTDOUBLE","=FACTDOUBLE(number)","=FACTDOUBLE(7)","Calculates the double factorial of a number."],
  ["GCD","=GCD(number1,[number2],...)","=GCD(12,18)","Finds the greatest common divisor."],
  ["LCM","=LCM(number1,[number2],...)","=LCM(4,6)","Finds the least common multiple."],
  ["SUMSQ","=SUMSQ(number1,[number2],...)","=SUMSQ(3,4)","Adds the squares of numbers."],
  ["SUMX2MY2","=SUMX2MY2(array_x,array_y)","=SUMX2MY2(A1:A3,B1:B3)","Adds differences between paired squares."],
  ["SUMX2PY2","=SUMX2PY2(array_x,array_y)","=SUMX2PY2(A1:A3,B1:B3)","Adds sums of paired squares."],
  ["SUMXMY2","=SUMXMY2(array_x,array_y)","=SUMXMY2(A1:A3,B1:B3)","Adds squared differences between paired values."],
  ["ROMAN","=ROMAN(number,[form])","=ROMAN(2026)","Converts a number to a Roman numeral."],
  ["ARABIC","=ARABIC(text)","=ARABIC(\"MMXXVI\")","Converts a Roman numeral to a number."],
  ["PI","=PI()","=PI()","Returns the value of pi."],
  ["DEGREES","=DEGREES(angle)","=DEGREES(PI())","Converts radians to degrees."],
  ["RADIANS","=RADIANS(angle)","=RADIANS(180)","Converts degrees to radians."],
  ["SIN","=SIN(number)","=SIN(RADIANS(30))","Returns the sine of an angle in radians."],
  ["COS","=COS(number)","=COS(RADIANS(60))","Returns the cosine of an angle in radians."],
  ["TAN","=TAN(number)","=TAN(RADIANS(45))","Returns the tangent of an angle in radians."],
  ["ASIN","=ASIN(number)","=ASIN(0.5)","Returns an angle whose sine is the given number, in radians."],
  ["ACOS","=ACOS(number)","=ACOS(0.5)","Returns an angle whose cosine is the given number, in radians."],
  ["ATAN","=ATAN(number)","=ATAN(1)","Returns an angle whose tangent is the given number, in radians."],
  ["ATAN2","=ATAN2(x_num,y_num)","=ATAN2(1,1)","Returns the angle from x and y coordinates, in radians."],
  ["SINH","=SINH(number)","=SINH(1)","Returns the hyperbolic sine."],
  ["COSH","=COSH(number)","=COSH(1)","Returns the hyperbolic cosine."],
  ["TANH","=TANH(number)","=TANH(1)","Returns the hyperbolic tangent."],
  ["LOG","=LOG(number,[base])","=LOG(100,10)","Returns a logarithm in the specified base."],
  ["LOG10","=LOG10(number)","=LOG10(1000)","Returns the base-10 logarithm."],
  ["LN","=LN(number)","=LN(10)","Returns the natural logarithm."],
  ["EXP","=EXP(number)","=EXP(1)","Raises e to a specified power."],
  ["PRODUCT","=PRODUCT(number1,[number2],...)","=PRODUCT(A1:A5)","Multiplies numbers together."],
  ["COUNTBLANK","=COUNTBLANK(range)","=COUNTBLANK(A1:A10)","Counts empty cells in a range."],
  ["DOLLAR","=DOLLAR(number,[decimals])","=DOLLAR(1234.5,2)","Formats a number as currency text using the current locale."],
  ["FIXED","=FIXED(number,[decimals],[no_commas])","=FIXED(1234.567,1)","Rounds and formats a number as text."],
  ["T","=T(value)","=T(A1)","Returns text from a value or empty text for a number."],
  ["ARRAYTOTEXT","=ARRAYTOTEXT(array,[format])","=ARRAYTOTEXT(A1:A3)","Converts an array of values to text."],
  ["VALUETOTEXT","=VALUETOTEXT(value,[format])","=VALUETOTEXT(A1)","Converts one value to text."],
  ["CONCATENATE","=CONCATENATE(text1,[text2],...)","=CONCATENATE(A1,\" \",B1)","Joins text using the older compatibility function."],
  ["ASC","=ASC(text)","=ASC(A1)","Converts full-width characters to half-width characters where supported."],
  ["JIS","=JIS(text)","=JIS(A1)","Converts half-width characters to full-width characters where supported."],
  ["BAHTTEXT","=BAHTTEXT(number)","=BAHTTEXT(123)","Converts a number to Thai baht text."],
  ["PHONETIC","=PHONETIC(reference)","=PHONETIC(A1)","Extracts phonetic characters from East Asian text."],
  ["DATEVALUE","=DATEVALUE(date_text)","=DATEVALUE(\"24-Dec-2026\")","Converts a recognized text date to an Excel date serial."],
  ["TIMEVALUE","=TIMEVALUE(time_text)","=TIMEVALUE(\"6:30 PM\")","Converts recognized text time to a time serial."],
  ["WORKDAY.INTL","=WORKDAY.INTL(start_date,days,[weekend],[holidays])","=WORKDAY.INTL(A1,10,11)","Moves by working days with a custom weekend pattern."],
  ["NETWORKDAYS.INTL","=NETWORKDAYS.INTL(start_date,end_date,[weekend],[holidays])","=NETWORKDAYS.INTL(A1,B1,11)","Counts working days with a custom weekend pattern."],
  ["DAYS360","=DAYS360(start_date,end_date,[method])","=DAYS360(A1,B1)","Counts days using a 360-day accounting year."],
  ["DATEDIF","=DATEDIF(start_date,end_date,unit)","=DATEDIF(A1,B1,\"Y\")","Returns complete years, months, or days between dates."],
  ["RANK.AVG","=RANK.AVG(number,ref,[order])","=RANK.AVG(A2,$A$2:$A$10,0)","Ranks a value, averaging ranks for ties."],
  ["PERCENTRANK.INC","=PERCENTRANK.INC(array,x,[significance])","=PERCENTRANK.INC(A1:A20,A5)","Returns a value's inclusive percentage rank."],
  ["PERCENTRANK.EXC","=PERCENTRANK.EXC(array,x,[significance])","=PERCENTRANK.EXC(A1:A20,A5)","Returns a value's exclusive percentage rank."],
  ["PERCENTILE.EXC","=PERCENTILE.EXC(array,k)","=PERCENTILE.EXC(A1:A20,0.9)","Returns an exclusive percentile."],
  ["QUARTILE.EXC","=QUARTILE.EXC(array,quart)","=QUARTILE.EXC(A1:A20,1)","Returns an exclusive quartile."],
  ["FREQUENCY","=FREQUENCY(data_array,bins_array)","=FREQUENCY(A2:A50,C2:C5)","Counts values within numeric bins and spills results."],
  ["AVEDEV","=AVEDEV(number1,[number2],...)","=AVEDEV(A1:A10)","Returns average absolute deviation from the mean."],
  ["GEOMEAN","=GEOMEAN(number1,[number2],...)","=GEOMEAN(A1:A5)","Returns the geometric mean of positive values."],
  ["HARMEAN","=HARMEAN(number1,[number2],...)","=HARMEAN(A1:A5)","Returns the harmonic mean of positive values."],
  ["SKEW","=SKEW(number1,[number2],...)","=SKEW(A1:A20)","Measures skewness in a sample."],
  ["SKEW.P","=SKEW.P(number1,[number2],...)","=SKEW.P(A1:A20)","Measures skewness in a population."],
  ["KURT","=KURT(number1,[number2],...)","=KURT(A1:A20)","Measures the peakedness of a dataset."],
  ["COVARIANCE.S","=COVARIANCE.S(array1,array2)","=COVARIANCE.S(A1:A10,B1:B10)","Calculates sample covariance."],
  ["COVARIANCE.P","=COVARIANCE.P(array1,array2)","=COVARIANCE.P(A1:A10,B1:B10)","Calculates population covariance."],
  ["RSQ","=RSQ(known_y's,known_x's)","=RSQ(B2:B12,A2:A12)","Returns the square of the Pearson correlation coefficient."],
  ["SLOPE","=SLOPE(known_y's,known_x's)","=SLOPE(B2:B12,A2:A12)","Returns the slope of a fitted straight line."],
  ["INTERCEPT","=INTERCEPT(known_y's,known_x's)","=INTERCEPT(B2:B12,A2:A12)","Returns the intercept of a fitted straight line."],
  ["STEYX","=STEYX(known_y's,known_x's)","=STEYX(B2:B12,A2:A12)","Estimates standard error for predicted y values."],
  ["TREND","=TREND(known_y's,[known_x's],[new_x's],[const])","=TREND(B2:B12,A2:A12,A13:A15)","Returns values along a linear trend."],
  ["GROWTH","=GROWTH(known_y's,[known_x's],[new_x's],[const])","=GROWTH(B2:B12,A2:A12,A13:A15)","Returns values along an exponential trend."],
  ["FORECAST.ETS","=FORECAST.ETS(target_date,values,timeline,[seasonality],[data_completion],[aggregation])","=FORECAST.ETS(A13,B2:B12,A2:A12)","Forecasts a value using exponential smoothing."],
  ["FORECAST.ETS.CONFINT","=FORECAST.ETS.CONFINT(target_date,values,timeline,[confidence_level],[seasonality],[data_completion],[aggregation])","=FORECAST.ETS.CONFINT(A13,B2:B12,A2:A12)","Estimates a confidence interval for an ETS forecast."],
  ["BINOM.DIST","=BINOM.DIST(number_s,trials,probability_s,cumulative)","=BINOM.DIST(3,10,0.5,FALSE)","Returns binomial probability or cumulative probability."],
  ["NORM.DIST","=NORM.DIST(x,mean,standard_dev,cumulative)","=NORM.DIST(70,65,10,TRUE)","Returns normal distribution probability or density."],
  ["NORM.INV","=NORM.INV(probability,mean,standard_dev)","=NORM.INV(0.95,65,10)","Returns the value at a normal distribution probability."],
  ["NORM.S.DIST","=NORM.S.DIST(z,cumulative)","=NORM.S.DIST(1.96,TRUE)","Returns standard normal distribution probability or density."],
  ["NORM.S.INV","=NORM.S.INV(probability)","=NORM.S.INV(0.975)","Returns the standard normal value for a probability."],
  ["T.DIST","=T.DIST(x,deg_freedom,cumulative)","=T.DIST(2,10,TRUE)","Returns Student's t distribution probability or density."],
  ["T.INV","=T.INV(probability,deg_freedom)","=T.INV(0.95,10)","Returns a Student's t value for a probability."],
  ["CHISQ.DIST","=CHISQ.DIST(x,deg_freedom,cumulative)","=CHISQ.DIST(3,5,TRUE)","Returns chi-square distribution probability or density."],
  ["CHISQ.TEST","=CHISQ.TEST(actual_range,expected_range)","=CHISQ.TEST(A2:B3,D2:E3)","Tests whether observed and expected frequencies differ."],
  ["F.TEST","=F.TEST(array1,array2)","=F.TEST(A2:A20,B2:B20)","Compares the variances of two samples."],
  ["T.TEST","=T.TEST(array1,array2,tails,type)","=T.TEST(A2:A20,B2:B20,2,2)","Returns a probability for a Student's t-test."],
  ["Z.TEST","=Z.TEST(array,x,[sigma])","=Z.TEST(A2:A20,50)","Returns a one-tailed z-test probability."],
  ["COMBIN","=COMBIN(number,number_chosen)","=COMBIN(10,3)","Counts combinations without repetition."],
  ["COMBINA","=COMBINA(number,number_chosen)","=COMBINA(10,3)","Counts combinations with repetition."],
  ["PERMUT","=PERMUT(number,number_chosen)","=PERMUT(10,3)","Counts ordered arrangements without repetition."],
  ["PERMUTATIONA","=PERMUTATIONA(number,number_chosen)","=PERMUTATIONA(10,3)","Counts ordered arrangements with repetition."],
  ["AREAS","=AREAS(reference)","=AREAS((A1:A5,C1:C5))","Counts separate ranges in a reference."],
  ["LOOKUP","=LOOKUP(lookup_value,lookup_vector,[result_vector])","=LOOKUP(85,{0,60,80},{\"F\",\"C\",\"A\"})","Finds an approximate match in sorted values."],
  ["GETPIVOTDATA","=GETPIVOTDATA(data_field,pivot_table,[field1,item1],...)","=GETPIVOTDATA(\"Sales\",A3)","Retrieves a value from a PivotTable."],
  ["RTD","=RTD(progID,server,topic1,[topic2],...)","=RTD(\"my.server\",\"\",\"price\")","Retrieves real-time data from a registered COM server on supported desktop Excel."],
  ["BYROW","=BYROW(array,lambda(row))","=BYROW(A2:C10,LAMBDA(r,SUM(r)))","Applies a LAMBDA calculation to each row."],
  ["BYCOL","=BYCOL(array,lambda(column))","=BYCOL(A2:C10,LAMBDA(c,SUM(c)))","Applies a LAMBDA calculation to each column."],
  ["MAP","=MAP(array1,lambda(value))","=MAP(A2:A10,LAMBDA(x,x*2))","Maps a LAMBDA across array values."],
  ["REDUCE","=REDUCE([initial_value],array,lambda(accumulator,value))","=REDUCE(0,A2:A10,LAMBDA(a,v,a+v))","Accumulates one result from array values."],
  ["SCAN","=SCAN([initial_value],array,lambda(accumulator,value))","=SCAN(0,A2:A10,LAMBDA(a,v,a+v))","Returns intermediate accumulated results."],
  ["MAKEARRAY","=MAKEARRAY(rows,cols,lambda(row,col))","=MAKEARRAY(3,3,LAMBDA(r,c,r*c))","Creates an array with a LAMBDA for every cell."],
  ["ISREF","=ISREF(value)","=ISREF(A1)","Tests whether a value is a reference."],
  ["ISLOGICAL","=ISLOGICAL(value)","=ISLOGICAL(TRUE)","Tests whether a value is TRUE or FALSE."],
  ["ISNONTEXT","=ISNONTEXT(value)","=ISNONTEXT(A1)","Tests whether a value is not text."],
  ["ISERR","=ISERR(value)","=ISERR(A1)","Tests for errors other than #N/A."],
  ["NA","=NA()","=NA()","Returns the #N/A error value."],
  ["TYPE","=TYPE(value)","=TYPE(A1)","Returns a code describing a value's data type."],
  ["CELL","=CELL(info_type,[reference])","=CELL(\"address\",A1)","Returns information about a cell."],
  ["SHEET","=SHEET([value])","=SHEET(Sheet2!A1)","Returns a worksheet's position number."],
  ["SHEETS","=SHEETS([reference])","=SHEETS()","Returns the number of sheets in a reference or workbook."],
  ["CUMIPMT","=CUMIPMT(rate,nper,pv,start_period,end_period,type)","=CUMIPMT(8%/12,60,500000,1,12,0)","Finds cumulative interest paid over loan periods."],
  ["CUMPRINC","=CUMPRINC(rate,nper,pv,start_period,end_period,type)","=CUMPRINC(8%/12,60,500000,1,12,0)","Finds cumulative principal paid over loan periods."],
  ["DB","=DB(cost,salvage,life,period,[month])","=DB(100000,10000,5,1)","Calculates fixed-declining balance depreciation."],
  ["DDB","=DDB(cost,salvage,life,period,[factor])","=DDB(100000,10000,5,1)","Calculates double-declining balance depreciation."],
  ["SYD","=SYD(cost,salvage,life,per)","=SYD(100000,10000,5,1)","Calculates sum-of-years' digits depreciation."],
  ["FVSCHEDULE","=FVSCHEDULE(principal,schedule)","=FVSCHEDULE(10000,{0.05,0.08,0.10})","Finds future value with changing interest rates."],
  ["MIRR","=MIRR(values,finance_rate,reinvest_rate)","=MIRR(B2:B8,10%,8%)","Finds modified internal rate of return."],
  ["RATE","=RATE(nper,pmt,pv,[fv],[type],[guess])","=RATE(60,-10000,500000)","Finds the interest rate per payment period."],
  ["RRI","=RRI(nper,pv,fv)","=RRI(5,10000,15000)","Finds equivalent growth rate per period."],
  ["PDURATION","=PDURATION(rate,pv,fv)","=PDURATION(8%,10000,20000)","Finds periods required to grow to a target value."],
  ["DURATION","=DURATION(settlement,maturity,coupon,yld,frequency,[basis])","=DURATION(DATE(2026,1,1),DATE(2031,1,1),5%,6%,2)","Finds annual Macaulay duration of a bond."],
  ["YIELD","=YIELD(settlement,maturity,rate,pr,redemption,frequency,[basis])","=YIELD(DATE(2026,1,1),DATE(2031,1,1),5%,98,100,2)","Finds yield on a coupon-paying bond."],
  ["PRICE","=PRICE(settlement,maturity,rate,yld,redemption,frequency,[basis])","=PRICE(DATE(2026,1,1),DATE(2031,1,1),5%,6%,100,2)","Finds price per 100 face value for a coupon-paying bond."],
  ["INTRATE","=INTRATE(settlement,maturity,investment,redemption,[basis])","=INTRATE(DATE(2026,1,1),DATE(2027,1,1),950,1000)","Finds interest rate for a fully invested security."],
  ["RECEIVED","=RECEIVED(settlement,maturity,investment,discount,[basis])","=RECEIVED(DATE(2026,1,1),DATE(2027,1,1),950,5%)","Finds amount received at maturity for a discounted security."]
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
   ["TODAY", "=TODAY()", "Returns the current date."],
["VLOOKUP", "=VLOOKUP(E2,A2:C20,3,FALSE)", "Finds a value in a table and returns the matching result."],
["HLOOKUP", "=HLOOKUP(B1,A1:G3,3,FALSE)", "Searches across the first row and returns a matching value."],
["INDEX", "=INDEX(B2:B20,5)", "Returns a value from a specific position."],
["MATCH", "=MATCH(\"Apple\",A2:A20,0)", "Returns the position of a matching value."],
["IFERROR", "=IFERROR(A2/B2,\"Invalid\")", "Shows a custom result when a formula has an error."],
["REGEXMATCH", "=REGEXMATCH(A2,\"gmail.com\")", "Checks whether text matches a pattern."],
["REGEXEXTRACT", "=REGEXEXTRACT(A2,\"@(.*)\")", "Extracts matching text from a cell."],
["REGEXREPLACE", "=REGEXREPLACE(A2,\"[0-9]\",\"\")", "Replaces text matching a pattern."],
["SPLIT", "=SPLIT(A2,\",\")", "Splits text into separate cells."],
["JOIN", '=JOIN(", ",A2:A5)', "Combines multiple values into one text string."],
  ["MAX", "=MAX(A1:A10)", "Returns the largest value."],
["MIN", "=MIN(A1:A10)", "Returns the smallest value."],
["ROUND", "=ROUND(A1,2)", "Rounds a number to two decimal places."],
["LEFT", "=LEFT(A2,5)", "Returns characters from the left side."],
["RIGHT", "=RIGHT(A2,5)", "Returns characters from the right side."],
["LEN", "=LEN(A2)", "Counts characters in a cell."],
["TRIM", "=TRIM(A2)", "Removes extra spaces from text."],
["TEXTJOIN", '=TEXTJOIN(", ",TRUE,A2:A5)', "Joins text values together."]  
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
      ["Simple interest","Principal × annual rate × years ÷ 100","₹10,000 × 8 × 2 ÷ 100 = ₹1,600","Interest without compounding; enter the annual rate as a percentage."],
      ["Simple interest total","Principal + simple interest","₹10,000 + ₹1,600 = ₹11,600","Find the repayment or investment value after simple interest."],
      ["Compound amount","Principal × (1 + annual rate ÷ 100)^years","₹10,000 × 1.10² = ₹12,100","Find the future amount with annual compounding."],
      ["Compound interest","Compound amount − Principal","₹12,100 − ₹10,000 = ₹2,100","Find only the interest earned through compounding."],
      ["Compound annual growth rate (CAGR)","((Ending value ÷ Beginning value)^(1 ÷ years) − 1) × 100","(₹12,100 ÷ ₹10,000)^(1 ÷ 2) − 1 = 10%","Find the annualized growth rate over multiple years."],
      ["Future value of one sum","Present value × (1 + rate per period)^periods","₹10,000 × 1.10² = ₹12,100","Estimate the future value of one deposit."],
      ["Present value of one sum","Future value ÷ (1 + rate per period)^periods","₹12,100 ÷ 1.10² = ₹10,000","Discount a future amount to today's value."],
      ["Profit","Revenue − Total cost","₹15,000 − ₹10,000 = ₹5,000","Find earnings after costs."],
      ["Profit margin","(Revenue − Total cost) ÷ Revenue × 100","₹5,000 ÷ ₹15,000 × 100 = 33.33%","Compare profit with sales revenue; revenue must be above zero."],
      ["Markup","(Selling price − Cost price) ÷ Cost price × 100","(₹150 − ₹100) ÷ ₹100 × 100 = 50%","Compare profit with cost; cost must be above zero."],
      ["Gross profit","Sales revenue − Cost of goods sold","₹50,000 − ₹30,000 = ₹20,000","Find profit before operating expenses."],
      ["Gross margin","Gross profit ÷ Sales revenue × 100","₹20,000 ÷ ₹50,000 × 100 = 40%","Measure gross profit as a share of sales."],
      ["Net profit margin","Net profit ÷ Revenue × 100","₹8,000 ÷ ₹50,000 × 100 = 16%","Measure final profit as a share of revenue."],
      ["Discount amount","Original price × Discount rate ÷ 100","₹2,000 × 15 ÷ 100 = ₹300","Find the amount reduced from a price."],
      ["Discounted price","Original price − Discount amount","₹2,000 − ₹300 = ₹1,700","Find the final price after a discount."],
      ["Break-even units","Fixed costs ÷ (Selling price per unit − Variable cost per unit)","₹10,000 ÷ (₹100 − ₹60) = 250 units","Find units needed to cover costs; unit contribution must be positive."],
      ["Contribution margin per unit","Selling price per unit − Variable cost per unit","₹100 − ₹60 = ₹40","Find how much each sale contributes to fixed costs and profit."],
      ["EMI","P × r × (1 + r)^n ÷ ((1 + r)^n − 1)","For P = ₹12,000, 12% annual rate and 12 months, EMI ≈ ₹1,066.19","Find a fixed monthly loan payment; r is annual rate ÷ 1200 and n is months."],
      ["Zero-interest EMI","Loan principal ÷ Number of months","₹12,000 ÷ 12 = ₹1,000 per month","Use when the monthly interest rate is zero."],
      ["Loan total payment","Monthly EMI × Number of months","₹1,000 × 12 = ₹12,000","Find total paid over the loan term."],
      ["Loan total interest","Loan total payment − Principal","₹13,000 − ₹12,000 = ₹1,000","Find interest paid over the full loan term."],
      ["Return on investment (ROI)","(Final value − Initial cost) ÷ Initial cost × 100","(₹12,000 − ₹10,000) ÷ ₹10,000 × 100 = 20%","Compare gain with initial investment."],
      ["Current ratio","Current assets ÷ Current liabilities","₹2,00,000 ÷ ₹1,00,000 = 2","Measure short-term ability to pay liabilities."],
      ["Debt-to-equity ratio","Total debt ÷ Shareholders' equity","₹5,00,000 ÷ ₹10,00,000 = 0.5","Compare debt with owners' equity."],
      ["Working capital","Current assets − Current liabilities","₹2,00,000 − ₹1,00,000 = ₹1,00,000","Find short-term funds available after current liabilities."]
    ]
  }};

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

  group.items.forEach(([title, formula, explanation, use]) => {
    const item = document.createElement("article");
    item.style.cssText = "padding:12px 0;border-top:1px solid #e1e5ef";

    const heading = document.createElement("h4");
    heading.textContent = title;

    const code = document.createElement("code");
    code.textContent = formula;
    code.style.display = "block";

    const description = document.createElement("p");
    description.textContent = use ? `Example: ${explanation}` : explanation;

    item.append(heading, code, description);
    if (use) {
      const useLine = document.createElement("p");
      useLine.textContent = `Use: ${use}`;
      item.appendChild(useLine);
    }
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
function calculatorInput(value) {
  const display = document.getElementById("calcDisplay");

  if (display.value === "0" && value !== ".") {
    display.value = value;
  } else {
    display.value += value;
  }
}

function clearCalculator() {
  document.getElementById("calcDisplay").value = "0";
}

function deleteCalculator() {
  const display = document.getElementById("calcDisplay");

  display.value = display.value.length > 1
    ? display.value.slice(0, -1)
    : "0";
}

function calculateResult() {
  const display = document.getElementById("calcDisplay");

  try {
    if (!/^[0-9+\-*/%. ]+$/.test(display.value)) {
      throw new Error("Invalid input");
    }

    display.value = Function(
      `"use strict"; return (${display.value})`
    )();
  } catch {
    display.value = "Error";
  }
}
function calculatorInput(value) {
  const display = document.getElementById("calcDisplay");

  if (!display) return;

  if (display.value === "Error") {
    display.value = "0";
  }

  if (display.value === "0" && value !== ".") {
    display.value = value;
  } else {
    display.value += value;
  }
}

function clearCalculator() {
  const display = document.getElementById("calcDisplay");
  if (display) display.value = "0";
}

function deleteCalculator() {
  const display = document.getElementById("calcDisplay");
  if (!display) return;

  display.value =
    display.value.length > 1
      ? display.value.slice(0, -1)
      : "0";
}

function calculateResult() {
  const display = document.getElementById("calcDisplay");
  if (!display) return;

  try {
    if (!/^[0-9+\-*/%. ]+$/.test(display.value)) {
      throw new Error("Invalid calculation");
    }

    display.value = Function(
      '"use strict"; return (' + display.value + ')'
    )();
  } catch (error) {
    display.value = "Error";
  }
}
{
  name: "COUNT",
  syntax: "=COUNT(value1, [value2], ...)",
  example: "=COUNT(A1:A10)",
  use: "Counts cells containing numbers."
},
{
  name: "COUNTA",
  syntax: "=COUNTA(value1, [value2], ...)",
  example: "=COUNTA(A1:A10)",
  use: "Counts non-empty cells."
},
{
  name: "COUNTBLANK",
  syntax: "=COUNTBLANK(range)",
  example: "=COUNTBLANK(A1:A10)",
  use: "Counts blank cells."
},
{
  name: "SUMIF",
  syntax: "=SUMIF(range, criteria, [sum_range])",
  example: '=SUMIF(A1:A10, ">50", B1:B10)',
  use: "Adds values that meet one condition."
},
{
  name: "SUMIFS",
  syntax: "=SUMIFS(sum_range, criteria_range1, criteria1, ...)",
  example: '=SUMIFS(C2:C20, A2:A20, "Paid", B2:B20, ">100")',
  use: "Adds values matching multiple conditions."
},
{
  name: "AVERAGEIF",
  syntax: "=AVERAGEIF(range, criteria, [average_range])",
  example: '=AVERAGEIF(A1:A10, ">50")',
  use: "Calculates an average using one condition."
},
{
  name: "AVERAGEIFS",
  syntax: "=AVERAGEIFS(average_range, criteria_range1, criteria1, ...)",
  example: '=AVERAGEIFS(C2:C20, A2:A20, "Sales")',
  use: "Calculates an average using multiple conditions."
},
{
  name: "MAXIFS",
  syntax: "=MAXIFS(max_range, criteria_range1, criteria1, ...)",
  example: '=MAXIFS(C2:C20, A2:A20, "Paid")',
  use: "Returns the largest value matching conditions."
},
{
  name: "MINIFS",
  syntax: "=MINIFS(min_range, criteria_range1, criteria1, ...)",
  example: '=MINIFS(C2:C20, A2:A20, "Paid")',
  use: "Returns the smallest value matching conditions."
},
{
  name: "PRODUCT",
  syntax: "=PRODUCT(number1, [number2], ...)",
  example: "=PRODUCT(A1:A5)",
  use: "Multiplies numbers together."
}
