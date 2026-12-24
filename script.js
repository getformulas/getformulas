function percentage() {
  const percentageValue = Number(document.getElementById("percent").value);
  const numberValue = Number(document.getElementById("number").value);
  const result = document.getElementById("percentageResult");

  if (!Number.isFinite(percentageValue) || !Number.isFinite(numberValue)) {
    result.textContent = "Enter both values.";
    return;
  }

  result.textContent =
    `${percentageValue}% of ${numberValue} = ` +
    `${(percentageValue * numberValue / 100).toFixed(2)}`;
}

function gst() {
  const amount = Number(document.getElementById("amount").value);
  const rate = Number(document.getElementById("gstRate").value);
  const result = document.getElementById("gstResult");

  if (!Number.isFinite(amount) || !Number.isFinite(rate)) {
    result.textContent = "Enter amount and GST rate.";
    return;
  }

  const tax = amount * rate / 100;
  result.textContent =
    `GST: ₹${tax.toFixed(2)} | Total: ₹${(amount + tax).toFixed(2)}`;
}

function emi() {
  const principal = Number(document.getElementById("loan").value);
  const annualRate = Number(document.getElementById("interest").value);
  const months = Number(document.getElementById("months").value);
  const result = document.getElementById("emiResult");

  if (principal <= 0 || annualRate < 0 || months <= 0) {
    result.textContent = "Enter valid loan details.";
    return;
  }

  const monthlyRate = annualRate / 1200;
  const payment = monthlyRate === 0
    ? principal / months
    : principal * monthlyRate * Math.pow(1 + monthlyRate, months) /
      (Math.pow(1 + monthlyRate, months) - 1);

  result.textContent = `Monthly EMI: ₹${payment.toFixed(2)}`;
}

function searchTools() {
  const query = document.getElementById("search").value.toLowerCase();

  document.querySelectorAll(".tool-card").forEach(card => {
    const visible = card.textContent.toLowerCase().includes(query);
    card.style.display = visible ? "" : "none";
  });
}

function showToolPanel(toolName) {
  const panel = document.getElementById("toolPanel");
  panel.hidden = false;
  panel.innerHTML = `
    <h3>${toolName}</h3>
    <p>Select a file to start using this tool.</p>
    <input type="file" id="toolFile">
    <button type="button" onclick="startTool('${toolName}')">
      Start tool
    </button>
    <button type="button" onclick="closeToolPanel()">Close</button>
    <p id="toolStatus"></p>
  `;
}

function startTool(toolName) {
  const file = document.getElementById("toolFile").files[0];
  const status = document.getElementById("toolStatus");

  if (!file) {
    status.textContent = "Please select a file first.";
    return;
  }

  status.textContent =
    `${toolName} selected. Connect this button to your backend API to process the file.`;
}

function closeToolPanel() {
  document.getElementById("toolPanel").hidden = true;
}

document.querySelectorAll(".tool-card").forEach(card => {
  card.addEventListener("click", () => showToolPanel(card.dataset.tool));
});
