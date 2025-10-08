
document.addEventListener("DOMContentLoaded", () => {
  const canvases = document.querySelectorAll("canvas");

  canvases.forEach(canvas => {
    const ctx = canvas.getContext("2d");
    let drawing = false;

    function resizeCanvas() {
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = width;
      canvas.height = height;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    function getMousePos(e) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - rect.left) * (canvas.width / rect.width),
        y: (e.clientY - rect.top) * (canvas.height / rect.height)
      };
    }

    canvas.addEventListener("mousedown", (e) => {
      drawing = true;
      const pos = getMousePos(e);
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
    });

    canvas.addEventListener("mousemove", (e) => {
      if (!drawing) return;
      const pos = getMousePos(e);
      ctx.lineTo(pos.x, pos.y);
      ctx.strokeStyle = "#134f83";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.stroke();
    });

    canvas.addEventListener("mouseup", () => drawing = false);
    canvas.addEventListener("mouseleave", () => drawing = false);

    canvas.addEventListener("dblclick", () => ctx.clearRect(0, 0, canvas.width, canvas.height));
  });
});


document.getElementById("downloadBtn").addEventListener("click", () => {
    window.print();  // same as pressing Ctrl + P
  });
  


  document.addEventListener("DOMContentLoaded", async () => {
  // 1. Get response_id from localStorage
  const responseId = localStorage.getItem("selected_response_id");
  if (!responseId) return;

  try {
    // 2. Fetch customer data from backend
    const res = await fetch(`http://localhost:3000/api/pdfcorporate-customer?id=${responseId}`);
    if (!res.ok) throw new Error('Failed to fetch data');

    const customer = await res.json();
    console.log("Fetched customer:", customer);

    // 3. Map labels to DB fields
    const fieldMap = {
      "Legal Status": "legal_status",
      "Company Name": "company_name",
      "Trade Name": "trade_name",
      "Business Activity": "business_activity"
    };

    // 4. Populate inputs
    document.querySelectorAll(".form-section .form-row").forEach(row => {
      const label = row.querySelector(".form-label").innerText.trim();
      const input = row.querySelector("input");
      if (input && fieldMap[label]) {
        input.value = customer[fieldMap[label]] || "";
      }
    });

  } catch (err) {
    console.error("Error:", err);
  }
});



document.addEventListener("DOMContentLoaded", async () => {
  const responseId = localStorage.getItem("selected_response_id");
  if (!responseId) return;

  try {
    const res = await fetch(`http://localhost:3000/api/pdfregistered-address?id=${responseId}`);
    if (!res.ok) throw new Error('Failed to fetch data');

    const address = await res.json();
    console.log("Fetched address:", address);

    // Map HTML labels to database fields
    const fieldMap = {
      "Office/Shop No": "office_no",
      "Building Name": "building_name",
      "Area Name": "area_name",
      "Street Name": "street_name",
      "Landmark": "landmark",
      "City": "city",
      "PO Box": "po_box",
      "Email": "email",
      "Emirates": "emirates",
      "Tel No": "tel_no",
      "Website": "website"
    };

    // Populate inputs
    document.querySelectorAll(".form-section .form-row").forEach(row => {
      const label = row.querySelector(".form-label").innerText.trim();
      const input = row.querySelector("input");
      if (input && fieldMap[label]) {
        input.value = address[fieldMap[label]] || "";
      }
    });

  } catch (err) {
    console.error("Error fetching address:", err);
  }
});

document.addEventListener("DOMContentLoaded", async () => {
  const responseId = localStorage.getItem("selected_response_id");
  if (!responseId) return;

  try {
    const res = await fetch(`http://localhost:3000/api/pdfincorporation-details?id=${responseId}`);
    if (!res.ok) throw new Error('Failed to fetch incorporation details');

    const data = await res.json();
    console.log("Incorporation details:", data);

    // Map labels to database fields
    const fieldMap = {
      "License No": "license_no",
      "Place of Issue": "place_of_issue",
      "Expiry Date": "expiry_date",
      "Date of Incorporation": "date_of_incorporation",
      "Issuing Authority": "issuing_authority",
      "VAT Registration No": "vat_registration_no",
      "MOL / Freezone No": "mol_freezone_no",
      "Number of Years in Business": "years_in_business"
    };

    // Helper to format ISO date for input[type=date]
    const formatDateForInput = (isoDateStr) => {
      if (!isoDateStr) return "";
      const date = new Date(isoDateStr);
      if (isNaN(date)) return "";
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`; // YYYY-MM-DD for input[type=date]
    };

    // Populate inputs
    document.querySelectorAll(".form-section .form-row").forEach(row => {
      const label = row.querySelector(".form-label").innerText.trim();
      const input = row.querySelector("input");
      if (input && fieldMap[label]) {
        // For date fields, convert ISO to YYYY-MM-DD
        if (label === "Expiry Date" || label === "Date of Incorporation") {
          input.value = formatDateForInput(data[fieldMap[label]]);
        } else {
          input.value = data[fieldMap[label]] || "";
        }
      }
    });

  } catch (err) {
    console.error("Error fetching incorporation details:", err);
  }
});



document.addEventListener("DOMContentLoaded", async () => {
  const responseId = localStorage.getItem("selected_response_id");
  if (!responseId) return;

  // ---------------- Ownership ----------------
  try {
    const resOwner = await fetch(`http://localhost:3000/api/pdfownership-details?id=${responseId}`);
    if (!resOwner.ok) throw new Error("Failed to fetch ownership details");

    const owners = await resOwner.json();
    console.log("Ownership data:", owners);

    const tbodyOwner = document.querySelector("#ownershipTable tbody");
    tbodyOwner.innerHTML = "";

    owners.forEach((owner, index) => {
      const tr = document.createElement("tr");

      const tdNumber = document.createElement("td");
      tdNumber.contentEditable = "true";
      tdNumber.innerText = index + 1;
      tr.appendChild(tdNumber);

      const tdName = document.createElement("td");
      tdName.contentEditable = "true";
      tdName.innerText = owner.name_of_owner || "";
      tr.appendChild(tdName);

      const tdNationality = document.createElement("td");
      tdNationality.contentEditable = "true";
      tdNationality.innerText = owner.nationality || "";
      tr.appendChild(tdNationality);

      const tdId = document.createElement("td");
      tdId.contentEditable = "true";
      tdId.innerText = owner.id_type_number || "";
      tr.appendChild(tdId);

      const tdShare = document.createElement("td");
      tdShare.contentEditable = "true";
      tdShare.innerText = owner.share_percentage != null ? owner.share_percentage : "";
      tr.appendChild(tdShare);

      tbodyOwner.appendChild(tr);
    });

  } catch (err) {
    console.error("Error fetching ownership details:", err);
  }

  // ---------------- Authorized Representatives ----------------
  try {
    const resRep = await fetch(`http://localhost:3000/api/pdfauthorized-representatives?id=${responseId}`);
    if (!resRep.ok) throw new Error("Failed to fetch authorized representative details");

    const reps = await resRep.json();
    console.log("Authorized Representative data:", reps);

    const tbodyRep = document.querySelector("#authorizedTable tbody");
    tbodyRep.innerHTML = "";

    reps.forEach((rep, index) => {
      const tr = document.createElement("tr");

      const tdName = document.createElement("td");
      tdName.contentEditable = "true";
      tdName.innerText = rep.name_of_employee || "";
      tr.appendChild(tdName);

      const tdDesignation = document.createElement("td");
      tdDesignation.contentEditable = "true";
      tdDesignation.innerText = rep.designation || "";
      tr.appendChild(tdDesignation);

      const tdId = document.createElement("td");
      tdId.contentEditable = "true";
      tdId.innerText = rep.id_type_number || "";
      tr.appendChild(tdId);

      const tdCanvas = document.createElement("td");
      tdCanvas.style.height = "80px";
      const canvas = document.createElement("canvas");
      canvas.width = 150;
      canvas.height = 80;
      tdCanvas.appendChild(canvas);
      tr.appendChild(tdCanvas);

      if (rep.specimen_signature_base64) {
        const img = new Image();
        img.onload = () => {
          const ctx = canvas.getContext("2d");
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          const scale = Math.min(canvas.width / img.width, canvas.height / img.height);
          const x = (canvas.width / 2) - (img.width / 2) * scale;
          const y = (canvas.height / 2) - (img.height / 2) * scale;
          ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
        };
        img.src = `data:image/png;base64,${rep.specimen_signature_base64}`;
      }

      tbodyRep.appendChild(tr);
    });

  } catch (err) {
    console.error("Error fetching authorized representative details:", err);
  }
});



document.addEventListener("DOMContentLoaded", async () => {
  const responseId = localStorage.getItem("selected_response_id");
  if (!responseId) return;

  try {
    const res = await fetch(`http://localhost:3000/api/pdfauthorized-signatory?id=${responseId}`);
    if (!res.ok) throw new Error("Failed to fetch authorized signatory details");

    const data = await res.json();
    console.log("Authorized Signatory data:", data);

    // Find the <h2> by text and get the next table's tbody
    let tbody = null;
    const h2s = document.querySelectorAll("h2");
    h2s.forEach(h2 => {
      if (h2.innerText.trim() === "Authorized Signatory Details") {
        const table = h2.nextElementSibling; // next element should be the table
        if (table && table.tagName === "TABLE") {
          tbody = table.querySelector("tbody");
        }
      }
    });

    if (!tbody) return console.error("Authorized Signatory table not found");

    tbody.innerHTML = ""; // clear placeholder rows

    data.forEach(signatory => {
      const tr = document.createElement("tr");

      // Name
      const tdName = document.createElement("td");
      tdName.contentEditable = "true";
      tdName.innerText = signatory.name || "";
      tr.appendChild(tdName);

      // Designation
      const tdDesignation = document.createElement("td");
      tdDesignation.contentEditable = "true";
      tdDesignation.innerText = signatory.designation || "";
      tr.appendChild(tdDesignation);

      // Signature
      const tdCanvas = document.createElement("td");
      tdCanvas.style.height = "80px";
      const canvas = document.createElement("canvas");
      canvas.width = 150;
      canvas.height = 80;
      tdCanvas.appendChild(canvas);
      tr.appendChild(tdCanvas);

      if (signatory.signature_base64) {
        const img = new Image();
        img.onload = () => {
          const ctx = canvas.getContext("2d");
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          const scale = Math.min(canvas.width / img.width, canvas.height / img.height);
          const x = (canvas.width - img.width * scale) / 2;
          const y = (canvas.height - img.height * scale) / 2;
          ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
        };
        img.src = `data:image/png;base64,${signatory.signature_base64}`;
      }

      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error("Error fetching authorized signatory details:", err);
  }
});


document.addEventListener("DOMContentLoaded", async () => {
  const responseId = localStorage.getItem("selected_response_id");
  if (!responseId) return;

  try {
    const res = await fetch(`http://localhost:3000/api/pdfcontact-person-details?id=${responseId}`);
    if (!res.ok) throw new Error("Failed to fetch contact person details");

    const data = await res.json();
    console.log("Contact Person data:", data);

    if (data.length > 0) {
      const contact = data[0]; // assuming one contact person, adjust if multiple
      document.getElementById("contact-name").value = contact.name || "";
      document.getElementById("contact-designation").value = contact.designation || "";
      document.getElementById("contact-telephone").value = contact.telephone || "";
      document.getElementById("contact-email").value = contact.email || "";
      document.getElementById("contact-mobile").value = contact.mobile_number || "";
    }

  } catch (err) {
    console.error("Error fetching contact person details:", err);
  }
});

document.addEventListener("DOMContentLoaded", async () => {
  const responseId = localStorage.getItem("selected_response_id");
  if (!responseId) return;

  try {
    const res = await fetch(`http://localhost:3000/api/pdflocal-bank-details?id=${responseId}`);
    if (!res.ok) throw new Error("Failed to fetch local bank details");

    const data = await res.json();
    console.log("Local Bank data:", data);

    if (data.length > 0) {
      const bank = data[0]; // assuming one bank record, adjust if multiple
      document.getElementById("bank-iban").value = bank.iban_number || "";
      document.getElementById("bank-name").value = bank.bank_name || "";
      document.getElementById("bank-branch").value = bank.branch_name || "";
    }

  } catch (err) {
    console.error("Error fetching local bank details:", err);
  }
});




async function loadSignatory(selectedResponseId) {
    const response = await fetch(`http://localhost:3000/api/pdffauthorized-signatory?response_id=${selectedResponseId}`);
    
    if (!response.ok) {
        alert('Signatory not found');
        return;
    }

    const data = await response.json();

    document.getElementById('name').value = data.name || '';
    document.getElementById('designation').value = data.designation || '';
    document.getElementById('company-stamp').src = data.company_stamp || '';

    if (data.signature) {
        const canvas = document.getElementById('signature');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        img.onload = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        };
        img.src = data.signature;
    }
}

// Example: Use selected_response_id from your frontend
const selectedResponseId = localStorage.getItem("selected_response_id");
loadSignatory(selectedResponseId);




const selectedId = localStorage.getItem("selected_response_id");

    if (selectedId) {
      fetch(`http://localhost:3000/pdfget-wps-data/${selectedId}`)
        .then(res => res.json())
        .then(data => {
          document.getElementById("wps_employees").value = data.no_of_employees || "";
          document.getElementById("wps_salary_total").value = data.aggregate_salary || "";
        })
        .catch(err => console.error("Error fetching data:", err));
    }



    if (selectedId) {
      // ✅ Fetch WPS data
      fetch(`http://localhost:3000/pdfget-annual-wps/${selectedId}`)
        .then(res => res.json())
        .then(data => {
          document.getElementById("wps_no_of_transactions").innerText = data.no_of_transactions || "";
          document.getElementById("wps_trans_upto_100k").innerText = data.trans_upto_100k || "";
          document.getElementById("wps_trans_101k_to_500k").innerText = data.trans_101k_to_500k || "";
          document.getElementById("wps_trans_501k_to_1m").innerText = data.trans_501k_to_1m || "";
          document.getElementById("wps_trans_1m_to_1_5m").innerText = data.trans_1m_to_1_5m || "";
          document.getElementById("wps_trans_above_1_5m").innerText = data.trans_above_1_5m || "";
        })
        .catch(err => console.error("WPS data fetch error:", err));

      // ✅ Fetch VAT data
      fetch(`http://localhost:3000/pdfget-annual-vat/${selectedId}`)
        .then(res => res.json())
        .then(data => {
          document.getElementById("vat_no_of_transactions").innerText = data.no_of_transactions || "";
          document.getElementById("vat_trans_upto_100k").innerText = data.trans_upto_100k || "";
          document.getElementById("vat_trans_101k_to_500k").innerText = data.trans_101k_to_500k || "";
          document.getElementById("vat_trans_501k_to_1m").innerText = data.trans_501k_to_1m || "";
          document.getElementById("vat_trans_1m_to_1_5m").innerText = data.trans_1m_to_1_5m || "";
          document.getElementById("vat_trans_above_1_5m").innerText = data.trans_above_1_5m || "";
        })
        .catch(err => console.error("VAT data fetch error:", err));
    } else {
      console.error("No selected_response_id found in localStorage");
    }


    async function fetchAuthSignature() {
  const responseId = localStorage.getItem("selected_response_id") || 3;

  try {
    const res = await fetch(`http://localhost:3000/pdfget-signature/${responseId}`);
    if (!res.ok) throw new Error(`Failed to fetch signature. Status: ${res.status}`);
    const data = await res.json();

    // Name & Designation
    document.getElementById("auth-signatory-name").value = data.name || "";
    document.getElementById("auth-signatory-designation").value = data.designation || "";

    // Signature Canvas
    if (data.signatureBase64) {
      const canvas = document.getElementById("auth-signature-canvas");
      const ctx = canvas.getContext("2d");
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = `data:image/png;base64,${data.signatureBase64}`;
    }

    // Company Stamp Image
    if (data.companyStampBase64) {
      document.getElementById("auth-company-stamp").src = `data:image/png;base64,${data.companyStampBase64}`;
    }

  } catch (err) {
    console.error("Error fetching signature data:", err);
  }
}

// Call on page load
document.addEventListener("DOMContentLoaded", fetchAuthSignature);




async function fetchSiteVisitData() {
  const responseId = localStorage.getItem("selected_response_id") || 1; // default 1

  // Helper to format time correctly for <input type="time">
  function formatTimeForInput(timeValue) {
    if (!timeValue) return "";
    
    if (typeof timeValue === "string") {
      // If it's full DateTime string like "1970-01-01T16:42:00.0000000"
      if (timeValue.includes('T')) {
        const timePart = timeValue.split('T')[1]; // "16:42:00.0000000"
        return timePart ? timePart.substring(0,5) : ""; // HH:mm
      }
      // If it's just time string like "16:42:00.0000000"
      return timeValue.substring(0,5); // HH:mm
    }

    // If it's a Date object
    if (timeValue instanceof Date) {
      const hours = String(timeValue.getHours()).padStart(2,'0');
      const minutes = String(timeValue.getMinutes()).padStart(2,'0');
      return `${hours}:${minutes}`;
    }

    return "";
  }

  try {
    const res = await fetch(`http://localhost:3000/pdfget-site-visit/${responseId}`);
    if (!res.ok) throw new Error(`Failed to fetch data. Status: ${res.status}`);
    
    const data = await res.json();
    if (!data) return;

    // Populate fields
    document.getElementById("sv-company-name").value = data.company_name || "";
    document.getElementById("sv-site-visited-by").value = data.site_visited_by || "";
    document.getElementById("sv-date").value = data.date_of_visit ? data.date_of_visit.split('T')[0] : "";
    document.getElementById("sv-time").value = formatTimeForInput(data.time_of_visit);
    document.getElementById("sv-interviewed-official").value = data.interviewed_official || "";
    document.getElementById("sv-next-visit").value = data.next_site_visit_date ? data.next_site_visit_date.split('T')[0] : "";
    document.getElementById("sv-no-of-employees").value = data.no_of_employees || "";
    document.getElementById("sv-no-of-photos").value = data.no_of_photographs || "";

  } catch (err) {
    console.error("Error fetching site visit data:", err);
  }
}

// Call the function on page load
document.addEventListener("DOMContentLoaded", fetchSiteVisitData);


async function fetchQuestionsData() {
  const responseId = localStorage.getItem("selected_response_id") || 11;

  try {
    // Fetch warehouse details
    const warehouseRes = await fetch(`http://localhost:3000/pdfget-warehouse-details/${responseId}`);
    const warehouseData = warehouseRes.ok ? await warehouseRes.json() : null;

    // Fetch detailed findings
    const findingsRes = await fetch(`http://localhost:3000/pdfget-detailed-findings/${responseId}`);
    const findingsData = findingsRes.ok ? await findingsRes.json() : null;

    // Populate textareas
    document.getElementById("warehouse-details").value = warehouseData?.details || "";
    document.getElementById("detailed-findings").value = findingsData?.details || "";

  } catch (err) {
    console.error("Error fetching questions data:", err);
  }
}

document.addEventListener("DOMContentLoaded", fetchQuestionsData);


async function fetchSiteVisitSignatures() {
  const responseId = localStorage.getItem("selected_response_id") || 1;

  try {
    const res = await fetch(`http://localhost:3000/pdfget-site-visit-signatures/${responseId}`);
    if (!res.ok) throw new Error(`Failed to fetch data. Status: ${res.status}`);

    const data = await res.json();
    if (!data) return;

    // Populate names
    document.getElementById("visited-by-name").value = data.visited_by_name || "";
    document.getElementById("area-manager-name").value = data.area_manager_name || "";

    // Helper to draw binary signature on canvas
    function drawSignature(canvasId, binaryData) {
      if (!binaryData) return;
      const canvas = document.getElementById(canvasId);
      const ctx = canvas.getContext("2d");

      // Convert SQL Server VARBINARY (Buffer) to base64
      const base64String = btoa(
        new Uint8Array(binaryData.data).reduce((data, byte) => data + String.fromCharCode(byte), '')
      );

      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = "data:image/png;base64," + base64String;
    }

    // Draw signatures
    drawSignature("visited-by-canvas", data.name_signature);
    drawSignature("area-manager-canvas", data.area_manager_signature);

  } catch (err) {
    console.error("Error fetching site visit signatures:", err);
  }
}

// Call on page load
document.addEventListener("DOMContentLoaded", fetchSiteVisitSignatures);


async function fetchDocumentsChecklist() {
  const responseId = localStorage.getItem("selected_response_id") || 12;

  try {
    const res = await fetch(`http://localhost:3000/pdfget-documents-checklist/${responseId}`);
    if (!res.ok) throw new Error(`Failed to fetch data. Status: ${res.status}`);

    const data = await res.json();
    if (!data) return;

    // Helper to check checkboxes based on fetched value
    function checkCheckboxes(containerId, value) {
      if (!value) return;
      const container = document.getElementById(containerId);
      const inputs = container.querySelectorAll('input[type="checkbox"]');
      inputs.forEach(input => {
        if (value.includes(input.value)) {
          input.checked = true;
        }
      });
    }

    checkCheckboxes("registration-documents", data.registration_documents);
    checkCheckboxes("owners-partners", data.owners_partners_directors);
    checkCheckboxes("authorized-signatories", data.authorized_signatories);
    checkCheckboxes("authorized-representatives", data.authorized_representatives);
    checkCheckboxes("other-documents", data.other_documents);

  } catch (err) {
    console.error("Error fetching documents checklist:", err);
  }
}

// Call on page load
document.addEventListener("DOMContentLoaded", fetchDocumentsChecklist);








async function fetchPreparedBy() {
  const responseId = localStorage.getItem("selected_response_id") || 1;

  try {
    const res = await fetch(`http://localhost:3000/pdfget-prepared-by/${responseId}`);
    if (!res.ok) throw new Error(`Failed to fetch data. Status: ${res.status}`);

    const data = await res.json();
    if (!data) return;

    // Populate text fields
    document.getElementById("prepared-by-name").value = data.name || "";
    document.getElementById("prepared-by-empno").value = data.employee_no || "";
    document.getElementById("prepared-by-designation").value = data.designation || "";
    document.getElementById("prepared-by-dept").value = data.department || "";
    document.getElementById("prepared-by-date").value = data.date ? data.date.split('T')[0] : "";

    // Draw signature on canvas
    if (data.signature) {
      const canvas = document.getElementById("prepared-by-signature");
      const ctx = canvas.getContext("2d");

      // Convert SQL Server VARBINARY (Buffer) to base64
      const base64String = btoa(
        new Uint8Array(data.signature.data).reduce((data, byte) => data + String.fromCharCode(byte), '')
      );

      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = "data:image/png;base64," + base64String;
    }

  } catch (err) {
    console.error("Error fetching 'Prepared By' data:", err);
  }
}

// Call function on page load
document.addEventListener("DOMContentLoaded", fetchPreparedBy);

async function fetchReviewedBy() {
  const responseId = localStorage.getItem("selected_response_id") || 1;

  try {
    const res = await fetch(`http://localhost:3000/pdfget-reviewed-by/${responseId}`);
    if (!res.ok) throw new Error(`Failed to fetch data. Status: ${res.status}`);

    const data = await res.json();
    if (!data) return;

    // Populate fields
    document.getElementById("reviewed-by-name").value = data.name || "";
    document.getElementById("reviewed-by-empno").value = data.employee_no || "";
    document.getElementById("reviewed-by-designation").value = data.designation || "";
    document.getElementById("reviewed-by-dept").value = data.department || "";
    document.getElementById("reviewed-by-date").value = data.date ? data.date.split('T')[0] : "";

    // Render signature
    if (data.signature) {
      const canvas = document.getElementById("reviewed-by-signature");
      const ctx = canvas.getContext("2d");

      const base64String = btoa(
        new Uint8Array(data.signature.data).reduce((data, byte) => data + String.fromCharCode(byte), '')
      );

      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = "data:image/png;base64," + base64String;
    }

  } catch (err) {
    console.error("Error fetching 'Reviewed By' data:", err);
  }
}

// Call on page load
document.addEventListener("DOMContentLoaded", fetchReviewedBy);

async function fetchVerifiedApprovedBy() {
  const responseId = localStorage.getItem("selected_response_id") || 1;

  try {
    const res = await fetch(`http://localhost:3000/pdfget-verified-approved-by/${responseId}`);
    if (!res.ok) throw new Error(`Failed to fetch data. Status: ${res.status}`);

    const data = await res.json();
    if (!data) return;

    // Populate fields
    document.getElementById("verified-approved-name").value = data.name || "";
    document.getElementById("verified-approved-empno").value = data.employee_no || "";
    document.getElementById("verified-approved-designation").value = data.designation || "";
    document.getElementById("verified-approved-dept").value = data.department || "";
    document.getElementById("verified-approved-date").value = data.date ? data.date.split('T')[0] : "";

    // Render signature
    if (data.signature) {
      const canvas = document.getElementById("verified-approved-signature");
      const ctx = canvas.getContext("2d");

      const base64String = btoa(
        new Uint8Array(data.signature.data).reduce((data, byte) => data + String.fromCharCode(byte), '')
      );

      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = "data:image/png;base64," + base64String;
    }

  } catch (err) {
    console.error("Error fetching 'Verified & Approved By' data:", err);
  }
}

// Call on page load
document.addEventListener("DOMContentLoaded", fetchVerifiedApprovedBy);


async function fetchFollowUpCallReport() {
  const responseId = localStorage.getItem("selected_response_id") || 1;

  try {
    const res = await fetch(`http://localhost:3000/pdfget-follow-up-call/${responseId}`);
    if (!res.ok) throw new Error(`Failed to fetch data. Status: ${res.status}`);

    const data = await res.json();
    if (!data || data.length === 0) return;

    const tbody = document.querySelector("#follow-up-call-table tbody");
    tbody.innerHTML = ""; // clear existing rows

    data.forEach(record => {
      const tr = document.createElement("tr");

      // Date
      const tdDate = document.createElement("td");
      tdDate.style.border = "1px solid #cfd8e3";
      tdDate.style.padding = "6px";
      tdDate.contentEditable = true;
      tdDate.textContent = record.date ? record.date.split('T')[0] : "";
      tr.appendChild(tdDate);

      // Customer Details
      const tdDetails = document.createElement("td");
      tdDetails.style.border = "1px solid #cfd8e3";
      tdDetails.style.padding = "6px";
      tdDetails.contentEditable = true;
      tdDetails.textContent = record.details || "";
      tr.appendChild(tdDetails);

      // Signature
      const tdSign = document.createElement("td");
      tdSign.style.border = "1px solid #cfd8e3";
      tdSign.style.padding = "6px";
      tdSign.style.height = "80px";

      const canvas = document.createElement("canvas");
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.style.border = "none";
      tdSign.appendChild(canvas);

      if (record.visiting_officer_signature) {
        const ctx = canvas.getContext("2d");
        const base64String = btoa(
          new Uint8Array(record.visiting_officer_signature.data)
            .reduce((data, byte) => data + String.fromCharCode(byte), '')
        );
        const img = new Image();
        img.onload = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        };
        img.src = "data:image/png;base64," + base64String;
      }

      tr.appendChild(tdSign);
      tbody.appendChild(tr);
    });

  } catch (err) {
    console.error("Error fetching follow-up call report:", err);
  }
}

// Call function on page load
document.addEventListener("DOMContentLoaded", fetchFollowUpCallReport);


async function fetchRiskScore() {
  const responseId = localStorage.getItem("selected_response_id") || 1;

  try {
    const res = await fetch(`http://localhost:3000/pdfget-risk-score/${responseId}`);
    if (!res.ok) throw new Error(`Failed to fetch data. Status: ${res.status}`);

    const data = await res.json();
    if (!data || !data.risk) return;

    // Uncheck all first
    const checkboxes = document.querySelectorAll('input[name="risk_score"]');
    checkboxes.forEach(cb => cb.checked = false);

    // Check the one that matches
    checkboxes.forEach(cb => {
      if (cb.parentNode.textContent.trim() === data.risk) {
        cb.checked = true;
      }
    });

  } catch (err) {
    console.error("Error fetching risk score:", err);
  }
}

// Call function on page load
document.addEventListener("DOMContentLoaded", fetchRiskScore);


async function fetchCCOApproval() {
  const responseId = localStorage.getItem("selected_response_id") || 1;

  try {
    const res = await fetch(`http://localhost:3000/pdfget-cco-approval/${responseId}`);
    if (!res.ok) throw new Error(`Failed to fetch data. Status: ${res.status}`);

    const data = await res.json();
    if (!data) return;

    // Find the container div based on h4 text
    const allDivs = document.querySelectorAll('div');
    let container = null;
    allDivs.forEach(div => {
      const h4 = div.querySelector('h4');
      if (h4 && h4.textContent.trim() === "Chief Compliance Officer") {
        container = div;
      }
    });
    if (!container) return;

    // Select elements inside container
    const checkboxes = container.querySelectorAll('input[type="checkbox"]');
    const nameInput = container.querySelector('input[type="text"]');
    const dateInput = container.querySelector('input[type="date"]');
    const canvas = container.querySelector('canvas');
    const ctx = canvas.getContext('2d');

    // Fill Name and Date
    if (nameInput) nameInput.value = data.name || "";
    if (dateInput) dateInput.value = data.date ? data.date.split('T')[0] : "";

    // Mark Approved / Rejected checkbox
    checkboxes.forEach(cb => cb.checked = false);
    if (data.status) {
      if (data.status.toLowerCase() === 'approved') checkboxes[0].checked = true;
      else if (data.status.toLowerCase() === 'rejected') checkboxes[1].checked = true;
    }

    // Draw signature (browser-friendly)
    if (data.signature && canvas) {
      // data.signature should be sent from server as Base64 string already
      const img = new Image();
      img.onload = function() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = 'data:image/png;base64,' + data.signature;
    }

  } catch (err) {
    console.error("Error fetching CCO approval data:", err);
  }
}

document.addEventListener("DOMContentLoaded", fetchCCOApproval);

// Call on page load
document.addEventListener("DOMContentLoaded", fetchCCOApproval);


async function fetchManagerApproval() {
  const responseId = localStorage.getItem("selected_response_id") || 1;

  try {
    const res = await fetch(`http://localhost:3000/pdfget-manager-approval/${responseId}`);
    if (!res.ok) throw new Error(`Failed to fetch data. Status: ${res.status}`);

    const data = await res.json();
    if (!data) return;

    // Find container div with h4 text "Manager in Charge"
    const allDivs = document.querySelectorAll('div');
    let container = null;
    allDivs.forEach(div => {
      const h4 = div.querySelector('h4');
      if (h4 && h4.textContent.trim() === "Manager in Charge") {
        container = div;
      }
    });
    if (!container) return;

    // Select elements inside container
    const checkboxes = container.querySelectorAll('input[type="checkbox"]');
    const nameInput = container.querySelector('input[type="text"]');
    const dateInput = container.querySelector('input[type="date"]');
    const canvas = container.querySelector('canvas');
    const ctx = canvas.getContext('2d');

    // Fill Name and Date
    if (nameInput) nameInput.value = data.name || "";
    if (dateInput) dateInput.value = data.date ? data.date.split('T')[0] : "";

    // Mark Approved / Rejected checkbox
    checkboxes.forEach(cb => cb.checked = false);
    if (data.status) {
      if (data.status.toLowerCase() === 'approved') checkboxes[0].checked = true;
      else if (data.status.toLowerCase() === 'rejected') checkboxes[1].checked = true;
    }

    // Draw signature (browser-friendly)
    if (data.signature && canvas) {
      // data.signature must be Base64 string from server
      const img = new Image();
      img.onload = function() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = 'data:image/png;base64,' + data.signature;
    }

  } catch (err) {
    console.error("Error fetching Manager approval data:", err);
  }
}

document.addEventListener("DOMContentLoaded", fetchManagerApproval);



async function fetchQuestionsAndResponses() {
  const responseId = localStorage.getItem("selected_response_id") || 3;

  try {
    const res = await fetch(`http://localhost:3000/pdfget-questions-responses/${responseId}`);
    if (!res.ok) throw new Error(`Failed to fetch data. Status: ${res.status}`);

    const data = await res.json();
    const container = document.getElementById("questions-container");
    container.innerHTML = '';

    // Group responses by question_id
    const grouped = {};
    data.forEach(item => {
      const key = item.question_id ?? 'null';
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(item);
    });

    let count = 1;
    for (const key in grouped) {
      const items = grouped[key];

      if (key !== 'null') {
        // Yes/No question
        const questionText = items[0].question_text;
        const responseText = items[0].response_text?.toLowerCase();
        const qDiv = document.createElement('div');
        qDiv.innerHTML = `
          <p><strong>${count}. ${questionText}</strong></p>
          <label><input type="radio" name="q${count}" value="Yes" ${responseText === 'yes' ? 'checked' : ''}> Yes</label>
          &nbsp;&nbsp;
          <label><input type="radio" name="q${count}" value="No" ${responseText === 'no' ? 'checked' : ''}> No</label>
        `;
        container.appendChild(qDiv);
      } else {
        // Multi-checkbox question (question_id = null)
        const answers = items
          .map(i => i.response_text)
          .filter(Boolean)
          .flatMap(t => t.split(',').map(a => a.trim().toLowerCase())); // normalize

        const uniqueAnswers = [...new Set(answers)];
        const possibleOptions = ["cash", "online transfer", "cheque"]; // all possible checkboxes

        const qDiv = document.createElement('div');
        qDiv.innerHTML = `<p style="margin-top:15px;"><strong>${count}. How do you want to transfer money?</strong></p>`;

        possibleOptions.forEach(option => {
          const label = document.createElement('label');
          const checked = uniqueAnswers.includes(option.toLowerCase()) ? 'checked' : '';
          label.innerHTML = `<input type="checkbox" name="q${count}" value="${option}" ${checked}> ${option}<br>`;
          qDiv.appendChild(label);
        });

        container.appendChild(qDiv);
      }

      count++;
    }

  } catch (err) {
    console.error("Error fetching questions and responses:", err);
  }
}

document.addEventListener("DOMContentLoaded", fetchQuestionsAndResponses);

const coverUpload = document.getElementById('coverUpload');
const coverPreview = document.getElementById('coverPreview');

const backCoverUpload = document.getElementById('backCoverUpload');
const backCoverPreview = document.getElementById('backCoverPreview');

// Function to show alert inside .page and auto-hide after 4s
function showAlert(message) {
    const page = document.querySelector('.page') || document.body;
    const alertDiv = document.createElement('div');
    alertDiv.textContent = message;
    Object.assign(alertDiv.style, {
        position: 'fixed',
        top: '10px',
        left: '50%',
        transform: 'translateX(-50%)',
        backgroundColor: '#ff4d4d',
        color: 'white',
        padding: '10px 20px',
        borderRadius: '5px',
        fontWeight: 'bold',
        boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
        zIndex: '10000'
    });
    page.appendChild(alertDiv);
    setTimeout(() => alertDiv.remove(), 4000);
}

// Common image upload handler (for front & back)
function handleImageUpload(inputElement, previewElement, storageKey, label) {
    const file = inputElement.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        const imgData = e.target.result;
        const img = new Image();
        img.onload = function() {
            if (img.width === 598 && img.height === 843) {
                previewElement.src = imgData;
                previewElement.style.display = 'block';
                localStorage.setItem(storageKey, imgData);
            } else {
                previewElement.style.display = 'none';
                showAlert(`${label} invalid size! Required: 598x843px. Your image: ${img.width}x${img.height}px`);
            }
        };
        img.src = imgData;
    };
    reader.readAsDataURL(file);
}

// Load stored images on page load
window.addEventListener('load', () => {
    const storedFront = localStorage.getItem('coverImage');
    const storedBack = localStorage.getItem('backCoverImage');

    if (storedFront) {
        coverPreview.src = storedFront;
        coverPreview.style.display = 'block';
    }
    if (storedBack) {
        backCoverPreview.src = storedBack;
        backCoverPreview.style.display = 'none';
    }
});

// Upload handlers
coverUpload.addEventListener('change', () =>
    handleImageUpload(coverUpload, coverPreview, 'coverImage', 'Front Cover')
);

backCoverUpload.addEventListener('change', () =>
    handleImageUpload(backCoverUpload, backCoverPreview, 'backCoverImage', 'Back Cover')
);







