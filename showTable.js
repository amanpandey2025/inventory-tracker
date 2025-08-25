// showTable.js: JavaScript to load data, apply filters, and render the table
$(document).ready(function() {
  let dummyData = [], convertData = [], table;

  // Load JSON data using Fetch API (returns a Promise):contentReference[oaicite:7]{index=7}
  fetch('dummy_materials.json')
    .then(res => res.json())
    .then(data => {
      dummyData = data;
      return fetch('convertcsv.json');
    })
    .then(res => res.json())
    .then(data => {
      convertData = data;
      initFilters();
      updateTable();
    });

  // Populate filter dropdowns based on loaded data
  function initFilters() {
    // Populate Year filter from unique order years
    const yearSet = new Set(dummyData.map(item => new Date(item['Order Date']).getFullYear()));
    yearSet.forEach(y => {
      $('#yearFilter').append(`<option value="${y}">${y}</option>`);
    });
    // Populate TDC filter from unique TDC values
    const tdcSet = new Set(dummyData.map(item => item['TDC']));
    tdcSet.forEach(tdc => {
      $('#tdcFilter').append(`<option value="${tdc}">${tdc}</option>`);
    });
  }

  // Re-draw table when filters change
  $('#yearFilter, #tdcFilter').on('change', updateTable);

  function updateTable() {
    const year = $('#yearFilter').val();
    const excludeList = $('#tdcFilter').val() || [];

    // Apply filters: year and excluding selected TDCs
    const filtered = dummyData.filter(item => {
      let ok = true;
      if (year) {
        ok = (new Date(item['Order Date']).getFullYear().toString() === year);
      }
      if (ok && excludeList.length) {
        ok = !excludeList.includes(item['TDC']);
      }
      return ok;
    });

    // Compute summary totals
    const totalWeight = filtered.reduce((sum, itm) => sum + (parseFloat(itm['Coil Weight']) || 0), 0);
    const productCounts = {};
    filtered.forEach(itm => {
      const name = itm['Product Name'];
      productCounts[name] = (productCounts[name] || 0) + 1;
    });
    $('#summary').html(
      `Showing ${filtered.length} records (Total Weight: ${totalWeight.toFixed(2)})<br>` +
      `Count by product: ${Object.entries(productCounts).map(([prod, cnt]) => `${prod}: ${cnt}`).join(', ')}`
    );

    // Populate table body with filtered rows
    const tbody = $('#showTable tbody');
    tbody.empty();
    filtered.forEach(itm => {
      // Use first element of Material Code array if present
      const mcode = Array.isArray(itm['Material Code']) ? itm['Material Code'][0] : itm['Material Code'];
      // Find matching storage location and sales org from convertcsv.json
      const match = convertData.find(c => c.A === mcode.toString());
      const storage = match ? match.C : '';
      const salesOrg = match ? match.B : '';
      // Create table row
      const row = `
        <tr>
          <td>${mcode}</td>
          <td>${itm['Material Description']}</td>
          <td>${itm['Product Name']}</td>
          <td>${itm['Coil Number']}</td>
          <td>${itm['Coil Weight']}</td>
          <td>${itm['TDC']}</td>
          <td>${itm['Order Date']}</td>
          <td>${storage}</td>
          <td>${salesOrg}</td>
        </tr>`;
      tbody.append(row);
    });

    // Initialize or refresh DataTable (enable vertical scrolling):contentReference[oaicite:8]{index=8}
    if ($.fn.dataTable.isDataTable('#showTable')) {
      table.destroy();
    }
    table = $('#showTable').DataTable({
      scrollY: '300px',
      scrollCollapse: true,
      paging: true
    });
  }
});
