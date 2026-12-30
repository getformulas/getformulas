// Build the hand-authored, crawlable calculator and formula guides.
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const calculators = [
  {
    slug:"discount-calculator", title:"Discount Calculator", category:"Shopping",
    description:"Calculate the sale price and money saved from an original price and discount percentage.",
    fields:[["Original price",1000,0],["Discount (%)",20,0,100]],
    expression:"[a*b/100, a*(1-b/100)]", labels:["Amount saved","Sale price"],
    formula:"Discount = original price × discount ÷ 100. Sale price = original price − discount.",
    example:"A price of 1,000 with a 20% discount saves 200. The sale price is 800.",
    note:"Use the same currency for both prices. This calculation excludes taxes, delivery fees and additional offers."
  },
  {
    slug:"gst-calculator", title:"GST Calculator", category:"Tax",
    description:"Calculate GST and the tax-inclusive price from a taxable amount and an entered GST rate.",
    fields:[["Taxable amount",1000,0],["GST rate (%)",18,0,100]],
    expression:"[a*b/100, a*(1+b/100)]", labels:["GST amount","Total including GST"],
    formula:"GST = taxable amount × GST rate ÷ 100. Total = taxable amount + GST.",
    example:"For a taxable amount of 1,000 and a rate of 18%, GST is 180 and the total is 1,180.",
    note:"Enter the rate applicable to the supply. This forward calculation does not determine the correct tax classification or split CGST and SGST."
  },
  {
    slug:"simple-interest-calculator", title:"Simple Interest Calculator", category:"Finance",
    description:"Calculate simple interest and the final amount from principal, annual interest rate and time.",
    fields:[["Principal",10000,0],["Annual rate (%)",8,0],["Years",3,0]],
    expression:"[a*b*c/100, a+a*b*c/100]", labels:["Interest","Total amount"],
    formula:"Simple interest = principal × annual rate × years ÷ 100.",
    example:"A principal of 10,000 at 8% for 3 years earns 2,400 in simple interest. The total is 12,400.",
    note:"Simple interest applies the rate only to the original principal. It does not include compounding, fees or taxes."
  },
  {
    slug:"compound-interest-calculator", title:"Compound Interest Calculator", category:"Finance",
    description:"Estimate compound interest with an annual rate, a term and a chosen compounding frequency.",
    fields:[["Principal",10000,0],["Annual rate (%)",8,0],["Years",3,0],["Compounds per year",12,1,365]],
    expression:"[a*Math.pow(1+b/100/d,d*c), a*Math.pow(1+b/100/d,d*c)-a]", labels:["Final balance","Interest earned"],
    formula:"A = P × (1 + r/n)^(n × t), where r is the annual rate as a decimal and n is compounds per year.",
    example:"At 10% compounded annually, 1,000 grows to 1,210 after 2 years. The interest is 210.",
    note:"Assumes a constant rate and no deposits, withdrawals, fees or taxes. Fractional years use the same exponent model."
  },
  {
    slug:"loan-emi-calculator", title:"Loan EMI Calculator", category:"Finance",
    description:"Estimate a fixed monthly loan payment using the loan amount, annual interest rate and number of months.",
    fields:[["Loan amount",100000,0.01],["Annual rate (%)",10,0],["Months",24,1,600]],
    expression:"[b===0?a/c:a*(b/1200)/(1-Math.pow(1+b/1200,-c)), (b===0?a/c:a*(b/1200)/(1-Math.pow(1+b/1200,-c)))*c-a]", labels:["Monthly payment","Total interest"],
    formula:"EMI = P × r × (1+r)^n ÷ ((1+r)^n − 1), where r is the monthly rate and n is the number of payments.",
    example:"A 120,000 loan at 0% over 12 months has a monthly payment of 10,000 and no interest.",
    note:"Assumes a fixed annual rate divided by 12 and equal end-of-month payments. Lender fees and actual repayment schedules can differ."
  },
  {
    slug:"electricity-cost-calculator", title:" Electricity Cost Calculator", category:"Daily use",
    description:"Estimate electricity consumption in kWh and cost from appliance power, usage hours and tariff.",
    fields:[["Power (watts)",1000,0],["Hours used",5,0],["Price per kWh",8,0]],
    expression:"[a*b/1000, a*b/1000*c]", labels:["Energy (kWh)","Estimated cost"],
    formula:"Energy (kWh) = watts × hours ÷ 1,000. Cost = kWh × price per kWh.",
    example:"A 1,000 W appliance running for 5 hours uses 5 kWh. At 8 per kWh, the estimated cost is 40.",
    note:"Rated power may differ from actual consumption. Fixed charges, taxes and tiered tariffs are excluded."
  },
  {
    slug:"fuel-cost-calculator", title:"Fuel Cost Calculator", category:"Travel",
    description:"Estimate trip fuel consumption and cost using distance, mileage in km per litre and fuel price.",
    fields:[["Distance (km)",240,0],["Mileage (km/L)",15,0.01],["Fuel price per litre",100,0]],
    expression:"[a/b, a/b*c]", labels:["Fuel needed (L)","Fuel cost"],
    formula:"Fuel needed = distance ÷ mileage. Fuel cost = fuel needed × price per litre.",
    example:"A 240 km journey at 15 km/L needs 16 litres. At 100 per litre, fuel costs 1,600.",
    note:"Use the total distance for the trip. Traffic, terrain and driving style can change real fuel economy."
  },
  {
    slug:"travel-time-calculator", title:"Travel Time Calculator", category:"Travel",
    description:"Estimate journey duration from distance and average speed in kilometres per hour.",
    fields:[["Distance (km)",150,0],["Average speed (km/h)",60,0.01]],
    expression:"[a/b, a/b*60]", labels:["Hours","Minutes"],
    formula:"Travel time = distance ÷ average speed.",
    example:"At an average speed of 60 km/h, a 150 km trip takes 2.5 hours, or 150 minutes.",
    note:"Include stops in your average speed if you want an estimate of total elapsed time."
  },
  {
    slug:"circle-area-calculator", title:"Circle Area Calculator", category:"Mathematics",
    description:"Calculate the area and circumference of a circle from its radius.",
    fields:[["Radius",3,0]],
    expression:"[Math.PI*a*a, 2*Math.PI*a]", labels:["Area (square units)","Circumference"],
    formula:"Area = πr². Circumference = 2πr, where r is the radius.",
    example:"A circle with radius 3 cm has area 9π cm², approximately 28.27 cm², and circumference 6π cm.",
    note:"Enter the radius, which is half the diameter. The area uses square units and circumference uses the same units as the radius."
  },
  {
    slug:"percentage-change-calculator", title:"Percentage Change Calculator", category:"Mathematics",
    description:"Calculate the percentage increase or decrease between an original value and a new value.",
    fields:[["Original value",80,0.000001],["New value",100,0]],
    expression:"[(b-a)/a*100]", labels:["Change (%)"],
    formula:"Percentage change = (new value − original value) ÷ original value × 100.",
    example:"A change from 80 to 100 is (100 − 80) ÷ 80 × 100 = 25%. A negative result indicates a decrease.",
    note:"This version accepts positive starting values and nonnegative ending values. Percentage change is undefined when the original value is zero."
  },
  {
    slug:"profit-margin-calculator", title:"Profit Margin Calculator", category:"Business",
    description:"Calculate profit and profit margin from revenue and costs using a simple margin formula.",
    fields:[["Revenue",20000,0.01],["Costs",15000,0]],
    expression:"[a-b, (a-b)/a*100]", labels:["Profit","Profit margin (%)"],
    formula:"Profit = revenue − costs. Profit margin = profit ÷ revenue × 100.",
    example:"Revenue of 20,000 and costs of 15,000 produce profit of 5,000 and a margin of 25%.",
    note:"The meaning of the margin depends on which costs you include. Gross margin and net margin use different cost definitions."
  }
];
const guides = [
  {
    slug:"excel-xlookup-guide", title:"Excel XLOOKUP Guide", category:"Excel",
    description:"Find a matching value with XLOOKUP, including a missing-value fallback and a worked example.",
    syntax:"=XLOOKUP(E2,A2:A10,C2:C10,\"Not found\")",
    example:"If A2:A4 contains IDs 101, 102, 103 and C2:C4 contains 40, 60, 80, set E2 to 102. =XLOOKUP(E2,A2:A4,C2:C4,\"Not found\") returns 60.",
    use:"Use XLOOKUP when a lookup column and a return column are separate. Exact match is the default. The optional fourth argument handles a missing match.",
    note:"XLOOKUP requires a supported Excel version such as Microsoft 365 or Excel 2021 and later. The lookup and return ranges should have matching lengths."
  },
  {
    slug:"excel-sumif-guide", title:"Excel SUMIF Guide", category:"Excel",
    description:"Sum values that meet one condition with SUMIF and a worked sales example.",
    syntax:"=SUMIF(A2:A10,\"North\",B2:B10)",
    example:"If A2:A4 is North, South, North and B2:B4 is 100, 200, 150, =SUMIF(A2:A4,\"North\",B2:B4) returns 250.",
    use:"SUMIF checks a criteria range and adds corresponding cells in the sum range. Use SUMIFS when you need several conditions.",
    note:"Keep the criteria and sum ranges aligned. Text criteria need quotation marks, and comparison criteria can be written as \">100\"."
  },
  {
    slug:"excel-countif-guide", title:"Excel COUNTIF Guide", category:"Excel",
    description:"Count cells matching a condition with COUNTIF, with examples for text and numeric criteria.",
    syntax:"=COUNTIF(A2:A20,\">=50\")",
    example:"For scores 40, 50 and 75 in A2:A4, =COUNTIF(A2:A4,\">=50\") returns 2.",
    use:"COUNTIF counts cells that match a single condition. Reference a cell containing the criterion when you want the condition to change.",
    note:"For multiple conditions use COUNTIFS. Check for numbers stored as text if the result is unexpected."
  },
  {
    slug:"excel-if-guide", title:"Excel IF Guide", category:"Excel",
    description:"Use the IF function to return different values based on a condition, with a practical example.",
    syntax:"=IF(A2>=50,\"Pass\",\"Review\")",
    example:"If A2 contains 62, =IF(A2>=50,\"Pass\",\"Review\") returns Pass. If A2 contains 42, it returns Review.",
    use:"IF evaluates a logical test and returns one value when it is true and another when it is false. Text results are enclosed in quotation marks.",
    note:"For several thresholds, consider IFS where available. Test boundary values such as exactly 50."
  },
  {
    slug:"excel-average-guide", title:"Excel AVERAGE Guide", category:"Excel",
    description:"Calculate the arithmetic mean of a cell range with AVERAGE and understand blank cells.",
    syntax:"=AVERAGE(A2:A10)",
    example:"If A2:A4 contains 10, 20 and 30, =AVERAGE(A2:A4) returns 20.",
    use:"AVERAGE adds numeric values and divides by the number of numeric values. In referenced ranges, blank cells and text are ignored while zero values are included.",
    note:"Use AVERAGEIF for one condition. A range with no numeric values returns a division-by-zero error."
  },
  {
    slug:"excel-vlookup-guide", title:"Excel VLOOKUP Guide", category:"Excel",
    description:"Look up a value in the first column of an Excel table using VLOOKUP with an exact match.",
    syntax:"=VLOOKUP(E2,A2:C10,3,FALSE)",
    example:"If A2:C3 contains rows 101, Pen, 20 and 102, Book, 50, then =VLOOKUP(102,A2:C3,3,FALSE) returns 50.",
    use:"VLOOKUP searches the first column of the table range and returns a value from the specified column number. FALSE requests an exact match.",
    note:"The return column must be to the right of the lookup column. XLOOKUP can search in either direction in supported Excel versions."
  }
];
const esc = s => String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const url = slug => "/guides/"+slug+".html";
const all = [...calculators,...guides];
const link = item => '<a href="'+url(item.slug)+'">'+esc(item.title.trim())+'</a>';
const analytics = `<script async src="https://www.googletagmanager.com/gtag/js?id=G-6BLJ0CHESW"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-6BLJ0CHESW');</script>
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4103170866879401" crossorigin="anonymous"></script>`;
function shell(title,description,canonical,body,extra="") {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | GetFormulas</title><meta name="description" content="${esc(description)}">
<link rel="canonical" href="https://www.getformulas.in${canonical}">
<meta property="og:title" content="${esc(title)} | GetFormulas"><meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="https://www.getformulas.in${canonical}"><meta property="og:type" content="website">
<link rel="icon" href="/favicon.png"><link rel="stylesheet" href="/guides/guide.css">${extra}${analytics}</head>
<body><header><a href="/"><img src="/getformulas-logo.png" alt="GetFormulas" width="660" height="170"></a>
<nav aria-label="Main navigation"><a href="/">Home</a><a href="/guides/">Tool guides</a><a href="/#formulas">Formulas</a><a href="/#directory">Calculators</a><a href="/ai-prompts.html">AI Prompts</a></nav></header>
<main>${body}</main><footer><a href="/">GetFormulas</a> · <a href="/privacy.html">Privacy</a> · <a href="/terms.html">Terms</a> · <a href="/#contact">Contact</a></footer></body></html>`;
}
fs.mkdirSync(path.join(root,"guides"),{recursive:true});
for (const item of all) {
  const calc=calculators.includes(item);
  const related=all.filter(x=>x!==item).sort((a,b)=>Number(b.category===item.category)-Number(a.category===item.category)).slice(0,4);
  const form=calc ? `<section class="box"><h2>Calculate</h2><form id="calc">${item.fields.map(([label,value,min,max],i)=>`<label for="f${i}">${esc(label)}</label><input id="f${i}" type="number" step="any" min="${min}" ${max===undefined?"":'max="'+max+'"'} value="${value}" required>`).join("")}
<button type="submit">Calculate</button><button type="reset" class="secondary">Reset</button><output id="result" aria-live="polite"></output></form></section>
<script>
const form=document.getElementById("calc"),result=document.getElementById("result");
form.addEventListener("submit",event=>{event.preventDefault();const [a,b,c,d]=Array.from(form.querySelectorAll("input"),el=>Number(el.value));
if (${item.slug==="loan-emi-calculator" ? "!Number.isInteger(c)" : item.slug==="compound-interest-calculator" ? "!Number.isInteger(d)" : "false"}) {result.textContent="Enter a whole number for the payment or compounding count.";return;}
const values=${item.expression};const labels=${JSON.stringify(item.labels)};
result.textContent=values.every(Number.isFinite)?values.map((v,i)=>labels[i]+": "+v.toLocaleString("en-IN",{maximumFractionDigits:2})).join(" · "):"Please check your inputs.";
});form.addEventListener("reset",()=>{result.textContent="";});form.requestSubmit();
</script>` : `<section class="box"><h2>Formula syntax</h2><code>${esc(item.syntax)}</code><h2>How it works</h2><p>${esc(item.use)}</p></section>`;
  const body=`<nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/guides/">Tool guides</a> / ${esc(item.title.trim())}</nav>
<article><p class="eyebrow">${esc(item.category)}</p><h1>${esc(item.title.trim())}</h1><p>${esc(item.description)}</p>
${form}<h2>${calc?"Formula":"Worked example"}</h2>${calc?`<p>${esc(item.formula)}</p><h2>Worked example</h2>`:""}<p>${esc(item.example)}</p>
<h2>Notes and limitations</h2><p>${esc(item.note)}</p></article>
<section><h2>Related guides</h2><nav class="related">${related.map(link).join("")}</nav></section>`;
  const structured={"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"Home",item:"https://www.getformulas.in/"},{"@type":"ListItem",position:2,name:"Tool guides",item:"https://www.getformulas.in/guides/"},{"@type":"ListItem",position:3,name:item.title.trim(),item:"https://www.getformulas.in"+url(item.slug)}]};
  fs.writeFileSync(path.join(root,"guides",item.slug+".html"),shell(item.title.trim(),item.description,url(item.slug),body,'<script type="application/ld+json">'+JSON.stringify(structured)+'</script>'));
}
const categories=[...new Set(all.map(x=>x.category))];
const directory=`<nav class="crumb"><a href="/">Home</a> / Tool guides</nav><h1>Calculator and Formula Guides</h1><p>Use focused calculators and Excel guides with formulas, worked examples and practical notes.</p>`+categories.map(cat=>`<section class="box"><h2>${esc(cat)}</h2><nav class="related">${all.filter(x=>x.category===cat).map(link).join("")}</nav></section>`).join("");
fs.writeFileSync(path.join(root,"guides","index.html"),shell("Calculator and Formula Guides","Browse calculators and Excel formula guides with worked examples.","/guides/",directory));
const existing=["/","/ai-prompts.html","/bmi-calculator","/percentage-calculator","/mortgage-calculator","/age-calculator","/excel-sum-formula","/guides/"];
const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...existing,...all.map(x=>url(x.slug))].map(p=>"  <url><loc>https://www.getformulas.in"+p+"</loc></url>").join("\n")+"\n</urlset>\n";
fs.writeFileSync(path.join(root,"sitemap.xml"),sitemap);
console.log("Built "+all.length+" guides and sitemap.");
