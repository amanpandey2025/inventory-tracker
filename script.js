let coilData = [], masterData = [], filteredData = [];

// Load both data files
fetch("dummy_materials.json").then(r => r.json()).then(data => coilData = data);
fetch("convertcsv.json").then(r => r.json()).then(data => masterData = data.slice(1));

function showPage(id) {
  document.querySelectorAll(".page").forEach(p => p.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
  if (id === "summaryPage") setTimeout(() => loadSummaryCharts(filteredData.length ? filteredData : coilData), 100);
}

function searchCoil() {
  const val = document.getElementById("coilInput").value.trim();
  if (!val) return alert("Enter Coil Number");
  const res = coilData.find(d => d["Coil Number"] === val);
  if (!res) return document.getElementById("coilDetails").innerHTML = `<p>No data found for ${val}</p>`;
  const rows = Object.entries(res).map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('');
  document.getElementById("coilDetails").innerHTML = `<table><tbody>${rows}</tbody></table>`;
}

function loadProducts() {
  const rows = coilData.map(d => `<tr><td>${d["Product Code"]}</td><td>${d["Coil Number"]}</td></tr>`).join('');
  document.getElementById("coilDetails").innerHTML = `<h3>Products</h3><table><thead><tr><th>Product</th><th>Coil</th></tr></thead><tbody>${rows}</tbody></table>`;
}

function loadCoils() {
  const rows = coilData.map(d => `<tr><td>${d["Coil Number"]}</td><td>${d["Mother Coil Number"]}</td></tr>`).join('');
  document.getElementById("coilDetails").innerHTML = `<h3>Coils</h3><table><thead><tr><th>Coil</th><th>Mother Coil</th></tr></thead><tbody>${rows}</tbody></table>`;
}

function loadCustomers() {
  const rows = [...new Set(coilData.map(d => d["Customer Code"]))].map(d => `<tr><td>${d}</td></tr>`).join('');
  document.getElementById("coilDetails").innerHTML = `<h3>Customers</h3><table><thead><tr><th>Customer Code</th></tr></thead><tbody>${rows}</tbody></table>`;
}

function loadMaterials() {
  const rows = [...new Set(coilData.map(d => d["Material Code"]))].map(d => `<tr><td>${d}</td></tr>`).join('');
  document.getElementById("coilDetails").innerHTML = `<h3>Materials</h3><table><thead><tr><th>Material Code</th></tr></thead><tbody>${rows}</tbody></table>`;
}

function loadOnlyMasterData() {
  const rows = masterData.map(d => `<tr><td>${d.A}</td><td>${d.B}</td><td>${d.C}</td></tr>`).join('');
  document.getElementById("coilDetails").innerHTML = `<h3>Master Data</h3><table><thead><tr><th>Order Mat Code</th><th>Sales Org</th><th>Storage Loc</th></tr></thead><tbody>${rows}</tbody></table>`;
}

function loadFullData() {
  loadProducts();
  loadOnlyMasterData();
}

function loadSummaryCharts(data) {
  const ctx1 = document.getElementById("productChart").getContext("2d");
  const ctx2 = document.getElementById("weightChart").getContext("2d");
  const ctx3 = document.getElementById("customerChart").getContext("2d");

  const productCount = {};
  data.forEach(d => productCount[d["Product Code"]] = (productCount[d["Product Code"]] || 0) + 1);
  const labels = Object.keys(productCount).slice(0, 5);
  const values = labels.map(l => productCount[l]);

  new Chart(ctx1, {
    type: 'bar',
    data: {
      labels, datasets: [{ label: 'Top Products', data: values, backgroundColor: '#42a5f5' }]
    }
  });

  const weights = data.slice(0, 10).map(d => parseFloat(d["Coil Weight"]) || 0);
  const coils = data.slice(0, 10).map(d => d["Coil Number"]);
  new Chart(ctx2, {
    type: 'line',
    data: {
      labels: coils,
      datasets: [{ label: 'Coil Weights', data: weights, borderColor: '#ef5350', fill: false }]
    }
  });

  const custCount = {};
  data.forEach(d => custCount[d["Customer Code"]] = (custCount[d["Customer Code"]] || 0) + 1);
  const custLabels = Object.keys(custCount).slice(0, 5);
  const custData = custLabels.map(k => custCount[k]);
  new Chart(ctx3, {
    type: 'pie',
    data: {
      labels: custLabels,
      datasets: [{ data: custData, backgroundColor: ['#f06292', '#ba68c8', '#4db6ac', '#ffd54f', '#64b5f6'] }]
    }
  });
}

function applyFilters() {
  const year = document.getElementById("filterYear").value.trim();
  const tdc = document.getElementById("excludeTDC").value.trim().toLowerCase().split(",").map(d => d.trim());

  filteredData = coilData.filter(item => {
    const orderYear = getYearFromDate(item["Order Date"]);
    const tdcVal = item["TDC"]?.toLowerCase();

    const matchYear = !year || orderYear === year;
    const matchTDC = !tdc[0] || !tdc.some(t => tdcVal?.includes(t));

    return matchYear && matchTDC;
  });

  alert(`Filtered ${filteredData.length} records.`); 

  showPage("summaryPage");
  renderFilteredTable(filteredData); // ✅ Add this

}

// 🆕 Add this helper function:
function getYearFromDate(dateStr) {
  if (!dateStr) return "";
  const yearMatch = dateStr.match(/\d{4}/);  // match first 4-digit year
  return yearMatch ? yearMatch[0] : "";
}
function renderFilteredTable(dataArray) {
  if (!dataArray || dataArray.length === 0) {
    document.getElementById("summaryTableContainer").innerHTML = "<p>No records to display.</p>";
    return;
  }

  const keys = Object.keys(dataArray[0]);
  const tableHTML = `
    <table>
      <thead>
        <tr>${keys.map(k => `<th>${k}</th>`).join('')}</tr>
      </thead>
      <tbody>
        ${dataArray.map(row => `
          <tr>${keys.map(k => `<td>${row[k] || ''}</td>`).join('')}</tr>
        `).join('')}
      </tbody>
    </table>
  `;

  document.getElementById("summaryTableContainer").innerHTML = tableHTML;
}



