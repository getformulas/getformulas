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
function openTool(tool) {
  const box = document.getElementById("businessResult");

  const messages = {
    "Invoice": "Invoice tool selected. Add customer, items, quantity and price.",
    "Profit Margin": "Profit Margin = (Selling Price - Cost Price) ÷ Selling Price × 100",
    "Salary": "Salary tool selected. Calculate gross salary, deductions and net salary.",
    "Break-even": "Break-even = Fixed Costs ÷ (Selling Price - Variable Cost)"
  };

  box.textContent = messages[tool];
}
