const groups = {
  "Excel formulas": [
    ["XLOOKUP","Write an XLOOKUP formula to find [lookup value] in [lookup range] and return [return range]. Show an exact-match example and handle missing matches."],
    ["Conditional totals","Write a SUMIFS formula to total [amount column] where [condition 1] and [condition 2]. Explain each range."],
    ["Logical decisions","Create an IF or IFS formula that classifies [values] using these rules [rules]. Include sample inputs and outputs."],
    ["Dynamic filtering","Write a FILTER formula for [table] that returns rows matching [criteria]. Include an empty-result message and Excel version requirements."],
    ["Date calculations","Write an Excel formula to calculate [working days / age / deadline] from [date cells]. Explain date assumptions and provide an example."],
    ["Fix formula errors","Review this Excel formula [formula] and error [error]. Identify the cause, provide a corrected version and explain the fix."],
    ["Clean text","Write an Excel formula using TRIM, CLEAN or other suitable functions to clean [sample text]. Explain the result."]
  ],
  "Excel tables & reports": [
    ["Monthly budget","Design an Excel monthly budget table with income, category, planned amount, actual amount and variance. Provide formulas and sample rows."],
    ["Invoice template","Create an Excel invoice template with item, quantity, unit price, discount, tax rate and total. Include formulas and explain tax assumptions."],
    ["Inventory tracker","Build an Excel inventory table with SKU, opening stock, receipts, sales, closing stock and a reorder alert. Include sample formulas."],
    ["Sales dashboard","Design an Excel sales dashboard from [column headings]. Specify data cleaning, pivot tables, KPIs, charts and refresh steps."],
    ["Student marksheet","Create an Excel marksheet with subject scores, maximum marks, percentage, grade and pass/fail using [grading rules]."]
  ],
  "Google Sheets": [
    ["Array formulas","Write an ARRAYFORMULA for [task] that fills down automatically. Show the starting cell and handle blank rows."],
    ["QUERY reports","Write a Google Sheets QUERY formula for [data range] to group and sum [column] by [category]. Explain the query."],
    ["Expense sheet","Design a Google Sheets expense tracker with categories, monthly totals and a chart. Include formulas and sample data."],
    ["Import data","Explain how to use IMPORTRANGE with [source spreadsheet] and [range], including access permissions and error checks."]
  ],
  "Mathematics": [
    ["Solve an equation","Solve [equation] step by step. State the domain, show each transformation and verify the answer."],
    ["Geometry formulas","Explain the formula for [shape or solid], define every variable, and solve a worked example using [dimensions]."],
    ["Calculus tutor","Differentiate or integrate [function]. Explain the rule used, show intermediate steps and check the result."],
    ["Practice questions","Generate 10 [grade level] mathematics questions on [topic] from easy to challenging. Put worked solutions after the questions."]
  ],
  "Finance": [
    ["Loan repayment","Explain the monthly payment formula for a loan of [principal] at [annual rate] for [term]. Show assumptions and an amortization example."],
    ["Compound interest","Calculate compound interest for [principal], [annual rate], [years] and [compounding frequency]. Show the formula and worked steps."],
    ["Savings planner","Create a savings projection using [starting balance], [monthly contribution], [rate] and [years]. Explain assumptions and provide a spreadsheet formula."],
    ["Cash flow","Design a monthly cash flow table for [business]. Include opening balance, inflows, outflows and closing balance with formulas."]
  ],
  "Business": [
    ["Profit margin","Explain gross and net profit margin using [revenue and costs]. Provide formulas and a worked example."],
    ["Break-even analysis","Calculate break-even units from fixed costs [amount], selling price [price] and variable cost [cost]. Explain the assumptions."],
    ["Business plan","Draft a practical business plan for [idea] in [market]. Include customers, competitors, pricing, costs and milestones."],
    ["KPI report","Create a KPI report outline for [business type]. Define each metric, calculation, data source and review frequency."]
  ],
  "Science": [
    ["Physics calculation","Solve [physics problem] using the relevant equations. Convert units, show steps and check dimensional consistency."],
    ["Chemistry equations","Explain how to balance [chemical equation]. Show the atom counts and verify conservation of mass."],
    ["Lab report","Draft a lab report structure for [experiment] with hypothesis, variables, method, results and limitations. Do not invent measurements."],
    ["Statistics","Analyze this dataset [data]. Explain mean, median, standard deviation and any limitations. Show calculations."]
  ],
  "Engineering": [
    ["Unit conversion","Convert [value and unit] to [target unit]. Show the conversion factor, calculation and final units."],
    ["Electrical basics","Explain Ohm's law for [given values]. Calculate the unknown quantity and state the assumptions."],
    ["Material estimate","Estimate [material] quantities for [dimensions]. Show units, formulas and a clearly stated allowance for waste."],
    ["Technical review","Review this engineering calculation [calculation]. Check units, assumptions and arithmetic, and flag items requiring professional verification."]
  ],
  "Coding & developer tools": [
    ["Debug code","Review this [language] code [code] and error [error]. Explain the root cause, provide a minimal fix and suggest a test."],
    ["Generate a function","Write a [language] function to [task]. Include input validation, examples and unit tests."],
    ["SQL query","Write a SQL query for [table schema] to [task]. Explain joins and aggregation, and state the SQL dialect."],
    ["Code review","Review this code [code] for correctness, security and maintainability. Prioritize findings and propose specific fixes."]
  ],
  "Writing & content": [
    ["Professional email","Draft a clear professional email to [recipient] about [topic]. Use a [tone] tone and include a specific next step."],
    ["Article outline","Create an article outline about [topic] for [audience]. Include headings, key points and suggested examples."],
    ["Rewrite text","Rewrite [text] for [audience] in a clear [tone] style. Preserve the meaning and flag ambiguous claims."],
    ["Social post","Draft three social posts about [topic] for [platform]. Tailor the length and tone to the audience [audience]."]
  ],
  "Education": [
    ["Study plan","Create a [number]-week study plan for [subject] at [level], with [hours] hours per week. Include practice and revision."],
    ["Explain simply","Explain [concept] to a [grade level] student using a simple example, then ask three comprehension questions."],
    ["Quiz generator","Create a 10-question quiz on [topic] for [level]. Include an answer key with explanations."],
    ["Lesson plan","Design a [duration]-minute lesson on [topic] for [grade]. Include objectives, activities and an assessment."]
  ],
  "Marketing & research": [
    ["SEO content brief","Create an SEO content brief for [topic] and [audience]. Include search intent, headings and questions to address. Avoid invented keyword volumes."],
    ["Market research","Outline a research plan for [product] in [market]. Separate assumptions from evidence and suggest credible sources to check."],
    ["Campaign ideas","Propose a campaign for [product] targeting [audience]. Include channels, messages, budget assumptions and measurable goals."],
    ["Summarize sources","Summarize these sources [text or links] for [audience]. Separate evidence from interpretation and identify missing information."]
  ],
  "Daily use": [
    ["Shopping comparison","Compare these products [details] against my budget [amount] and needs [needs]. Show a table of trade-offs and uncertainties."],
    ["Meal planning","Suggest a [number]-day meal plan for [people] using [ingredients] and respecting [dietary restrictions]. Include a shopping list."],
    ["Travel budget","Create a travel budget for [destination], [days] and [people]. Use my provided prices [prices] and label any estimates."],
    ["Home project","Plan [home project] with a materials list, quantity calculations, estimated costs from [prices] and a checklist."]
  ],
  "AI prompt creation": [
    ["Build a better prompt","Turn this goal [goal] into a clear AI prompt. Include context, constraints, desired output format and questions for missing information."],
    ["Improve an existing prompt","Review this prompt [prompt]. Identify ambiguity and rewrite it to produce more reliable, structured answers."],
    ["Structured output","Write a prompt that asks an AI assistant to produce [task] as a table with columns [columns]. Include quality checks."],
    ["Image prompt","Write an image-generation prompt for [subject] in [style]. Specify composition, lighting, colors, aspect ratio and details to avoid."]
  ]
};
Object.assign(groups, additionalGroups);
const categories = ["All prompts", ...Object.keys(groups), ...Object.keys(expandedGroups)];
const levels = ["Beginner","Intermediate","Advanced"];
const records = Object.entries(groups).flatMap(([category, entries]) => entries.map(([title, prompt], i) => ({category, title, prompt, level:levels[Math.min(2,Math.floor(i*3/entries.length))]})));
Object.entries(expandedGroups).forEach(([category,entries]) => entries.forEach(entry => records.push({category,...entry})));
records.sort((a,b)=>levels.indexOf(a.level)-levels.indexOf(b.level));
const categoryRoot = document.getElementById("categories");
const cards = document.getElementById("cards");
const search = document.getElementById("search");
const level = document.getElementById("level"), more = document.getElementById("more");
const requested = new URLSearchParams(location.search).get("category");
let active = categories.includes(requested) ? requested : categories[0], limit = 20;
function family(category) {
  const expanded=expandedGroups[category]?.[0]?.family;
  if (expanded) return ({image:"Images & design",video:"Video & audio",music:"Video & audio",audio:"Video & audio",code:"Coding & technology",sheet:"Formulas & learning",work:"Work & business",study:"Formulas & learning"})[expanded];
  if (/^Image generation|^AI photography|^AI art|^AI logos|^AI image|^AI product/.test(category)) return "Images & design";
  if (/^AI video|^AI animation|^AI 3D|^Audio|^AI music/.test(category)) return "Video & audio";
  if (/Coding|Web development|Backend|Programming|Research coding|Cybersecurity|automation/.test(category)) return "Coding & technology";
  if (/Excel|Google Sheets|Mathematics|Science|Engineering|formulas|Education|Data analysis|Data visualization/.test(category)) return "Formulas & learning";
  if (/Finance|Business|Marketing|SEO|Career|Office|Presentations|Social media/.test(category)) return "Work & business";
  return "Everyday & creative";
}
function renderCategories() {
  categoryRoot.replaceChildren();
  const add = (category,parent) => {
    const b=document.createElement("button");b.type="button";b.textContent=category;
    b.setAttribute("aria-pressed",String(category===active));
    b.onclick=()=>{active=category;limit=20;render();categoryRoot.querySelector('[aria-pressed="true"]')?.focus();};
    parent.append(b);
  };
  add(categories[0],categoryRoot);
  ["Images & design","Video & audio","Coding & technology","Formulas & learning","Work & business","Everyday & creative"].forEach(group=>{
    const items=categories.slice(1).filter(c=>family(c)===group);
    const section=document.createElement("details");section.open=items.includes(active);
    const h=document.createElement("summary");h.textContent=group;section.append(h);
    const list=document.createElement("div");list.className="category-list";
    items.forEach(c=>add(c,list));section.append(list);categoryRoot.append(section);
  });
}
function render() {
  renderCategories();
  const q = search.value.trim().toLowerCase();
  const filtered = records.filter(r => (active === categories[0] || r.category === active) && (level.value==="All" || r.level===level.value) && [r.category,r.title,r.prompt].join(" ").toLowerCase().includes(q));
  document.getElementById("heading").textContent = active;
  document.getElementById("count").textContent = filtered.length + " prompts";
  document.getElementById("empty").hidden = filtered.length > 0;
  cards.replaceChildren();
  more.hidden=filtered.length<=limit;
  filtered.slice(0,limit).forEach((r, i) => {
    const card = document.createElement("article"); card.className = "prompt";
    const tag = document.createElement("div"); tag.className = "tag"; tag.textContent = r.category+" · "+r.level;
    const title = document.createElement("h3"); title.textContent = r.title;
    const hint = document.createElement("p"); hint.textContent = "Edit the text in brackets for your task before copying.";
    const area = document.createElement("textarea"); area.value = r.prompt; area.setAttribute("aria-label", r.title + " prompt");
    area.addEventListener("input", () => {r.prompt = area.value;});
    const copy = document.createElement("button"); copy.type = "button"; copy.textContent = "Copy prompt";
    copy.onclick = async () => {
      const status = document.getElementById("status");
      try {
        if (!navigator.clipboard || !window.isSecureContext) throw Error("Clipboard unavailable");
        await navigator.clipboard.writeText(area.value);
        copy.textContent = "Copied"; status.textContent = "Prompt copied to clipboard.";
      } catch {
        area.focus(); area.select(); status.textContent = "Text selected. Press Ctrl+C or use your device's Copy command.";
      }
    };
    card.append(tag,title,hint,area,copy);
    const visual=getVisualExample(r.category,r.title) || expansionVisual(r);
    const example=document.createElement("details"); example.className="prompt-example";
    const summary=document.createElement("summary"); summary.textContent="View example";
    const exampleText=document.createElement("textarea");
    exampleText.readOnly=true;
    exampleText.value=visual && visual[1] ? visual[1] : fillExample(r.prompt,r.category);
    exampleText.setAttribute("aria-label",r.title+" filled example");
    const exampleLabel=document.createElement("p"); exampleLabel.textContent="Example prompt with sample inputs";
    example.append(summary,exampleLabel,exampleText);
    if (r.family) {
      const output=document.createElement("p");
      output.className="sample-output";
      output.textContent="Example direction · "+expansionDirection(r);
      example.append(output);
    }
    if (visual) {
      const figure=document.createElement("figure");
      const img=document.createElement("img");
      img.src="/prompt-images/"+visual[0]; img.alt="AI-generated visual inspiration for "+r.title;
      img.loading="lazy"; img.decoding="async";
      const caption=document.createElement("figcaption");
      caption.textContent=visual[1] ? "AI-generated example for this prompt" : "Related AI-generated visual inspiration";
      figure.append(img,caption); example.append(figure);
    }
    const copyExample=document.createElement("button"); copyExample.type="button"; copyExample.textContent="Copy example";
    copyExample.onclick=async()=>{
      const status=document.getElementById("status");
      try {
        if (!navigator.clipboard || !window.isSecureContext) throw Error("Clipboard unavailable");
        await navigator.clipboard.writeText(exampleText.value);
        copyExample.textContent="Copied"; status.textContent="Example copied to clipboard.";
      } catch {
        exampleText.focus(); exampleText.select(); status.textContent="Text selected. Use your device's Copy command.";
      }
    };
    example.append(copyExample); card.append(example); cards.append(card);
  });
}
search.addEventListener("input",()=>{limit=20;render();});
level.addEventListener("change",()=>{limit=20;render();});
more.addEventListener("click",()=>{limit+=20;render();});
render();

