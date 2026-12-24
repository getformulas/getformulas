function percentage() {
  const a = Number(document.getElementById("p1").value);
  const b = Number(document.getElementById("p2").value);

  document.getElementById("pr").textContent =
    a && b ? `${a}% of ${b} = ${(a * b / 100).toFixed(2)}` : "Enter both values";
}

function gst() {
  const amount = Number(document.getElementById("g1").value);
  const rate = Number(document.getElementById("g2").value);
  const tax = amount * rate / 100;

  document.getElementById("gr").textContent =
    amount ? `GST: ₹${tax.toFixed(2)} | Total: ₹${(amount + tax).toFixed(2)}` : "Enter amount";
}

function emi() {
  const principal = Number(document.getElementById("e1").value);
  const rate = Number(document.getElementById("e2").value) / 1200;
  const months = Number(document.getElementById("e3").value);

  if (!principal || !months) {
    document.getElementById("er").textContent = "Enter loan details";
    return;
  }

  const payment = principal * rate * Math.pow(1 + rate, months) /
    (Math.pow(1 + rate, months) - 1);

  document.getElementById("er").textContent =
    `Monthly EMI: ₹${payment.toFixed(2)}`;
}

function age() {
  const birth = new Date(document.getElementById("dob").value);

  if (isNaN(birth)) {
    document.getElementById("ar").textContent = "Select your birth date";
    return;
  }

  const today = new Date();
  let years = today.getFullYear() - birth.getFullYear();

  if (
    today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() &&
      today.getDate() < birth.getDate())
  ) {
    years--;
  }

  document.getElementById("ar").textContent = `Age: ${years} years`;
}

function searchTools() {
  const query = document.getElementById("search").value.toLowerCase();

  document.querySelectorAll(".tool").forEach(tool => {
    tool.style.display = tool.textContent.toLowerCase().includes(query)
      ? "block"
      : "none";
  });
}

function openTool(tool) {
  document.getElementById("businessResult").textContent =
    `${tool} tool selected.`;
}

function openConverter(type) {
  document.getElementById("converterResult").textContent =
    `${type} converter selected.`;
}

function sendEnquiry(event) {
  event.preventDefault();

  document.getElementById("success").textContent =
    "Thank you! Your enquiry was submitted successfully.";

  event.target.reset();
}
