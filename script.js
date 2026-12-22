function percentage(){var a=Number(p1.value),b=Number(p2.value);pr.textContent=a&&b?a+'% of '+b+' = '+(a*b/100):'Enter both values.'}
function gst(){var a=Number(g1.value),r=Number(g2.value),t=a*r/100;gr.textContent=a?'GST: Rs '+t.toFixed(2)+' | Total: Rs '+(a+t).toFixed(2):'Enter an amount.'}
function emi(){var p=Number(e1.value),r=Number(e2.value)/1200,n=Number(e3.value);var x=r?p*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1):p/n;er.textContent=p&&n?'Monthly EMI: Rs '+x.toFixed(2):'Enter valid values.'}
function age(){var d=new Date(dob.value),now=new Date();var y=now.getFullYear()-d.getFullYear();if(now.getMonth()<d.getMonth()||now.getMonth()==d.getMonth()&&now.getDate()<d.getDate())y--;ar.textContent=dob.value?'Age: '+y+' years':'Select a birth date.'}
function searchTools(){var q=search.value.toLowerCase();document.querySelectorAll('.tool').forEach(function(x){x.style.display=x.innerText.toLowerCase().includes(q)?'block':'none'})}
