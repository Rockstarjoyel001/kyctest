
function editCell(cell) {
  if(cell.querySelector('input')) return; // already editing
  const currentText = cell.textContent === 'Click to enter' ? '' : cell.textContent;
  cell.textContent = '';
  const input = document.createElement('input');
  input.type = 'text';
  input.value = currentText;
  input.style.width = '100%';
  input.onblur = function() {
    cell.textContent = input.value || 'Click to enter';
  };
  input.onkeydown = function(e) {
    if(e.key === 'Enter') {
      input.blur();
    }
  };
  cell.appendChild(input);
  input.focus();
}

function addRow() {
  const table = document.getElementById('ownership-table').getElementsByTagName('tbody')[0];
  const newRow = table.insertRow();
  for(let i = 0; i < 5; i++) {
    const newCell = newRow.insertCell();
    newCell.setAttribute('contenteditable', 'true');
  }
}






// Submit data
function submitForm() {
  function showToast(message, duration = 4000) {
  const toast = document.createElement("div");
  toast.textContent = message;
  toast.style.position = "fixed";
  toast.style.bottom = "60px";
  toast.style.left = "50%";
  toast.style.transform = "translateX(-50%)";
  toast.style.background = "red";
  toast.style.color = "white";
  toast.style.padding = "12px 25px";
  toast.style.borderRadius = "12px";
  toast.style.boxShadow = "0 4px 15px rgba(0,0,0,0.3)";
  toast.style.fontFamily = "'Saira', sans-serif";
  toast.style.fontSize = "1rem";
  toast.style.fontWeight = "600";
  toast.style.zIndex = "9999";
  toast.style.textAlign = "center";
  toast.style.opacity = "0";
  toast.style.transition = "opacity 0.4s ease, transform 0.4s ease";
  document.body.appendChild(toast);

  // Animate in
  setTimeout(() => {
    toast.style.opacity = "1";
    toast.style.transform = "translateX(-50%) translateY(-10px)";
  }, 50);

  // Animate out and remove
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(-50%) translateY(0)";
    setTimeout(() => toast.remove(), 400);
  }, duration);
}

  const table = document.getElementById('ownership-table').getElementsByTagName('tbody')[0];
  const data = [];
  for(const row of table.rows){
    const rowData = [];
    for(const cell of row.cells){
      rowData.push(cell.textContent.trim());
      if(cell.textContent.trim() === ''){
        showToast('Please fill all ownership fields.');
        return;
      }
    }
    data.push(rowData);
  }
  console.log('Ownership Data:', data);
  showToast('Form submitted! Check console for Ownership Data.');
}

function addAuthorizedRow() {
  const table = document.getElementById('authorized-table').getElementsByTagName('tbody')[0];
  const newRow = table.insertRow();
  for(let i = 0; i < 4; i++) {
    const newCell = newRow.insertCell();
    newCell.setAttribute('contenteditable', 'true');
  }
}


function addSignatoryRow() {
  const table = document.getElementById('signatory-table').getElementsByTagName('tbody')[0];
  const newRow = table.insertRow();
  for(let i = 0; i < 3; i++) {
    const newCell = newRow.insertCell();
    newCell.setAttribute('contenteditable', 'true');
  }
}

const canvas = document.getElementById('signatory-canvas');
const ctx = canvas.getContext('2d');
let drawing = false;

canvas.addEventListener('mousedown', () => { drawing = true; });
canvas.addEventListener('mouseup', () => { drawing = false; ctx.beginPath(); });
canvas.addEventListener('mouseout', () => { drawing = false; ctx.beginPath(); });
canvas.addEventListener('mousemove', drawSignature);

function drawSignature(e) {
  if(!drawing) return;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#000';
  ctx.lineTo(e.offsetX, e.offsetY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(e.offsetX, e.offsetY);
}

// Clear Signature
function clearSignature() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// Preview Company Stamp
function previewStamp(event) {
  const stampPreview = document.getElementById('stamp-preview');
  const file = event.target.files[0];
  if(file){
    const reader = new FileReader();
    reader.onload = function(e){
      stampPreview.src = e.target.result;
      stampPreview.style.display = 'block';
    }
    reader.readAsDataURL(file);
  } else {
    stampPreview.src = '';
    stampPreview.style.display = 'none';
  }
}
 const sigCanvas = document.getElementById('signature-pad');
  const sigCtx = sigCanvas.getContext('2d');
  let isDrawing = false;

  sigCanvas.addEventListener('mousedown', () => { isDrawing = true; });
  sigCanvas.addEventListener('mouseup', () => { isDrawing = false; sigCtx.beginPath(); });
  sigCanvas.addEventListener('mouseout', () => { isDrawing = false; sigCtx.beginPath(); });
  sigCanvas.addEventListener('mousemove', drawSig);

  function drawSig(e) {
    if(!isDrawing) return;
    sigCtx.lineWidth = 2;
    sigCtx.lineCap = 'round';
    sigCtx.strokeStyle = '#000';
    sigCtx.lineTo(e.offsetX, e.offsetY);
    sigCtx.stroke();
    sigCtx.beginPath();
    sigCtx.moveTo(e.offsetX, e.offsetY);
  }

  // Clear Signature
  function resetSignature() {
    sigCtx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
  }

  // Company Stamp Preview
  function showStampPreview(event) {
    const previewEl = document.getElementById('company-stamp-preview');
    const file = event.target.files[0];
    if(file){
      const reader = new FileReader();
      reader.onload = function(e){
        previewEl.src = e.target.result;
        previewEl.style.display = 'block';
      }
      reader.readAsDataURL(file);
    } else {
      previewEl.src = '';
      previewEl.style.display = 'none';
    }
  }

// Generic signature drawing function
function enableSiteReportSignature(canvasId) {
  const canvas = document.getElementById(canvasId);
  const ctx = canvas.getContext('2d');
  let drawing = false;

  canvas.addEventListener('mousedown', () => drawing = true);
  canvas.addEventListener('mouseup', () => { drawing = false; ctx.beginPath(); });
  canvas.addEventListener('mouseout', () => { drawing = false; ctx.beginPath(); });
  canvas.addEventListener('mousemove', (e) => {
    if(!drawing) return;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#000';
    ctx.lineTo(e.offsetX, e.offsetY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(e.offsetX, e.offsetY);
  });
}

// Clear canvas function
function clearSiteReportCanvas(canvasId) {
  const canvas = document.getElementById(canvasId);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// Initialize both canvases
enableSiteReportSignature('siteReport-visited-canvas');
enableSiteReportSignature('siteReport-manager-canvas');
   // Signature Draw Function
  function initSignaturePad(canvasId) {
    const canvas = document.getElementById(canvasId);
    const ctx = canvas.getContext('2d');
    let drawing = false;

    canvas.addEventListener('mousedown', () => { drawing = true; });
    canvas.addEventListener('mouseup', () => { drawing = false; ctx.beginPath(); });
    canvas.addEventListener('mouseout', () => { drawing = false; ctx.beginPath(); });
    canvas.addEventListener('mousemove', function(e) {
      if(!drawing) return;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#000';
      ctx.lineTo(e.offsetX, e.offsetY);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(e.offsetX, e.offsetY);
    });
  }

  // Clear specific canvas
  function clearCanvas(id) {
    const canvas = document.getElementById(id);
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  // Initialize both canvases
  window.onload = () => {
    initSignaturePad('area-manager-canvas');
    initSignaturePad('site-visit-canvas');
  }

  const buttons = document.querySelectorAll('button');
  buttons.forEach(btn => {
    btn.addEventListener('mouseover', () => { btn.style.backgroundColor = '#005fa3'; });
    btn.addEventListener('mouseout', () => { btn.style.backgroundColor = '#0077cc'; });
  });




let followUpCanvasCount = 1;

function clearCanvas(btn){
  const canvasId = btn.getAttribute('data-canvas-id');
  const canvas = document.getElementById(canvasId);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
}

function enableFollowUpSignatures(){
  const canvases = document.querySelectorAll('canvas[id^="sig-followup-"]');
  canvases.forEach(canvas => {
    if(canvas.getAttribute('data-drawn')) return;
    const ctx = canvas.getContext('2d');
    let drawing = false;
    canvas.addEventListener('mousedown', () => drawing = true);
    canvas.addEventListener('mouseup', () => { drawing = false; ctx.beginPath(); });
    canvas.addEventListener('mouseout', () => { drawing = false; ctx.beginPath(); });
    canvas.addEventListener('mousemove', (e) => {
      if(!drawing) return;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#000';
      ctx.lineTo(e.offsetX, e.offsetY);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(e.offsetX, e.offsetY);
    });
    canvas.setAttribute('data-drawn','true');
  });
}

function addFollowUpRow() {
  followUpCanvasCount++;
  const tableBody = document.querySelector('#followup-table tbody');
  const newCanvasId = `sig-followup-${followUpCanvasCount}`;
  const newRow = document.createElement('tr');
  newRow.style.backgroundColor = "#fff";
  newRow.style.transition = "background 0.3s";

  newRow.innerHTML = `
    <td style="border-bottom:1px solid #ccc; padding:8px; vertical-align: top;">
      <input type="date" name="followupDate" 
             style="width:100%; box-sizing:border-box; padding:8px; border:1px solid #ccc; border-radius:5px; font-size:14px; font-family:inherit; transition:border-color 0.3s;"
             onfocus="this.style.borderColor='#0077cc';" onblur="this.style.borderColor='#ccc';">
    </td>
    <td style="border-bottom:1px solid #ccc; padding:8px; vertical-align: top;">
      <textarea name="followupDetails" rows="3" placeholder="Enter call details..." 
                style="width:100%; box-sizing:border-box; padding:8px; border:1px solid #ccc; border-radius:5px; font-size:14px; font-family:inherit; resize: vertical; min-height:70px; transition:border-color 0.3s;"
                onfocus="this.style.borderColor='#0077cc';" onblur="this.style.borderColor='#ccc';"></textarea>
    </td>
    <td style="border-bottom:1px solid #ccc; padding:8px; text-align:center; vertical-align: top; background-color:#f9f9f9; border-radius:5px;">
      <canvas id="${newCanvasId}" width="250" height="80" 
              style="border:1px solid #ccc; border-radius:5px; cursor:crosshair; display:block; margin:0 auto; background-color:#fff;"></canvas>
      <button type="button" data-canvas-id="${newCanvasId}" onclick="clearCanvas(this)" 
              style="background-color:#0077cc; color:#fff; border:none; padding:5px 12px; border-radius:5px; cursor:pointer; margin-top:6px; font-size:14px; transition: background 0.3s;"
              onmouseover="this.style.backgroundColor='#005fa3';" onmouseout="this.style.backgroundColor='#0077cc';">
        Clear
      </button>
    </td>
  `;
  
  tableBody.appendChild(newRow);
  enableFollowUpSignatures();
}


// Initialize signature for first row
enableFollowUpSignatures();






function enableChelistSignature(className) {
  const canvases = document.querySelectorAll('.' + className);
  canvases.forEach(canvas => {
    if(canvas.getAttribute('data-active')) return; // already initialized
    const ctx = canvas.getContext('2d');
    let drawing = false;

    canvas.addEventListener('mousedown', () => drawing = true);
    canvas.addEventListener('mouseup', () => { drawing = false; ctx.beginPath(); });
    canvas.addEventListener('mouseout', () => { drawing = false; ctx.beginPath(); });
    canvas.addEventListener('mousemove', (e) => {
      if(!drawing) return;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#000';
      ctx.lineTo(e.offsetX, e.offsetY);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(e.offsetX, e.offsetY);
    });

    canvas.setAttribute('data-active', 'true');
  });
}

// Clear canvas by class
function clearChelistCanvas(className) {
  const canvases = document.querySelectorAll('.' + className);
  canvases.forEach(canvas => {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  });
}

// Initialize all canvases
enableChelistSignature('chelist-prepared');
enableChelistSignature('chelist-reviewed');
enableChelistSignature('chelist-verified');






  // Clear specific canvas function
  function finalApproval_clearCanvas(canvasId){
    const canvas = document.getElementById(canvasId);
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
  }

  // Initialize drawing on canvases
  function finalApproval_initCanvas(canvasId){
    const canvas = document.getElementById(canvasId);
    const ctx = canvas.getContext('2d');
    let drawing = false;

    canvas.addEventListener('mousedown', () => drawing = true);
    canvas.addEventListener('mouseup', () => { drawing = false; ctx.beginPath(); });
    canvas.addEventListener('mouseout', () => { drawing = false; ctx.beginPath(); });
    canvas.addEventListener('mousemove', (e) => {
      if(!drawing) return;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#000';
      ctx.lineTo(e.offsetX, e.offsetY);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(e.offsetX, e.offsetY);
    });
  }

  // Initialize both canvases
  window.onload = () => {
    finalApproval_initCanvas('finalApproval_cco_canvas');
    finalApproval_initCanvas('finalApproval_mic_canvas');

    // Optional: Only allow one checkbox selection per role
    document.querySelectorAll('.finalApproval_cco_checkbox').forEach(cb => {
      cb.addEventListener('change', function(){
        document.querySelectorAll('.finalApproval_cco_checkbox').forEach(other => {
          if(other !== cb) other.checked = false;
        });
      });
    });
    document.querySelectorAll('.finalApproval_mic_checkbox').forEach(cb => {
      cb.addEventListener('change', function(){
        document.querySelectorAll('.finalApproval_mic_checkbox').forEach(other => {
          if(other !== cb) other.checked = false;
        });
      });
    });
  }



const riskCheckboxes = document.querySelectorAll('input[name="risk_score"]');
  riskCheckboxes.forEach(cb => {
    cb.addEventListener('change', () => {
      if (cb.checked) {
        riskCheckboxes.forEach(other => {
          if (other !== cb) other.checked = false;
        });
      }
    });
  });


let authorizedSignatoryCount = 1;

// Add new row with canvas
function addAuthorizedSignatoryRow() {
    authorizedSignatoryCount++;
    const tableBody = document.querySelector('#authorized-signatory-table tbody');
    const newCanvasId = `authorized-signatory-canvas-${authorizedSignatoryCount}`;
    
    const newRow = document.createElement('tr');
    newRow.innerHTML = `
      <td contenteditable="true" style="border:1px solid #ccc; padding:8px;"></td>
      <td contenteditable="true" style="border:1px solid #ccc; padding:8px;"></td>
      <td style="border:1px solid #ccc; padding:8px; text-align:center;">
        <canvas id="${newCanvasId}" class="authorized-signatory-canvas" width="240" height="100" 
                style="border:1px solid #ccc; border-radius:4px; cursor:crosshair;"></canvas>
        <br>
        <button type="button" class="authorized-signatory-clear" data-canvas-id="${newCanvasId}" 
                style="background-color:#0077cc; color:#fff; border:none; padding:5px 10px; border-radius:4px; cursor:pointer; margin-top:5px;"
                onclick="clearAuthorizedSignatoryCanvas(this)">Clear</button>
      </td>
    `;
    tableBody.appendChild(newRow);

    // Enable drawing for new canvas
    enableAuthorizedSignatoryDrawing();
}

// Clear canvas function
function clearAuthorizedSignatoryCanvas(btn) {
    const canvasId = btn.getAttribute('data-canvas-id');
    const canvas = document.getElementById(canvasId);
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
}

// Enable drawing for all authorized signatory canvases
function enableAuthorizedSignatoryDrawing() {
    const canvases = document.querySelectorAll('.authorized-signatory-canvas');
    canvases.forEach(canvas => {
        if(canvas.getAttribute('data-drawn')) return; // prevent duplicate listeners
        const ctx = canvas.getContext('2d');
        let drawing = false;

        canvas.addEventListener('mousedown', () => drawing = true);
        canvas.addEventListener('mouseup', () => { drawing = false; ctx.beginPath(); });
        canvas.addEventListener('mouseout', () => { drawing = false; ctx.beginPath(); });
        canvas.addEventListener('mousemove', (e) => {
            if(!drawing) return;
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
            ctx.strokeStyle = '#000';
            ctx.lineTo(e.offsetX, e.offsetY);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(e.offsetX, e.offsetY);
        });

        canvas.setAttribute('data-drawn', 'true');
    });
}

// Initialize first canvas
enableAuthorizedSignatoryDrawing();






let specimenCount = 1;

// Add new row with drawable canvas
function addSpecimenRow() {
    specimenCount++;
    const tableBody = document.querySelector('#specimen-table tbody');
    const newCanvasId = `specimen-canvas-${specimenCount}`;

    const newRow = document.createElement('tr');
    newRow.innerHTML = `
      <td contenteditable="true" style="border:1px solid #ccc; padding:8px;"></td>
      <td contenteditable="true" style="border:1px solid #ccc; padding:8px;"></td>
      <td contenteditable="true" style="border:1px solid #ccc; padding:8px;"></td>
      <td style="border:1px solid #ccc; padding:8px; text-align:center;">
        <canvas id="${newCanvasId}" class="specimen-canvas" width="170" height="100" 
                style="border:1px solid #ccc; border-radius:4px; cursor:crosshair;"></canvas>
        <br>
        <button type="button" class="specimen-clear" data-canvas-id="${newCanvasId}" 
                style="background-color:#0077cc; color:#fff; border:none; padding:5px 10px; border-radius:4px; cursor:pointer; margin-top:5px;"
                onclick="clearSpecimenCanvas(this)">Clear</button>
      </td>
    `;
    tableBody.appendChild(newRow);

    enableSpecimenDrawing(); // enable drawing for new canvas
}

// Clear canvas
function clearSpecimenCanvas(btn) {
    const canvasId = btn.getAttribute('data-canvas-id');
    const canvas = document.getElementById(canvasId);
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
}

// Enable drawing on all specimen canvases
function enableSpecimenDrawing() {
    const canvases = document.querySelectorAll('.specimen-canvas');
    canvases.forEach(canvas => {
        if(canvas.getAttribute('data-drawn')) return; // prevent multiple listeners
        const ctx = canvas.getContext('2d');
        let drawing = false;

        canvas.addEventListener('mousedown', () => drawing = true);
        canvas.addEventListener('mouseup', () => { drawing = false; ctx.beginPath(); });
        canvas.addEventListener('mouseout', () => { drawing = false; ctx.beginPath(); });
        canvas.addEventListener('mousemove', (e) => {
            if(!drawing) return;
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
            ctx.strokeStyle = '#000';
            ctx.lineTo(e.offsetX, e.offsetY);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(e.offsetX, e.offsetY);
        });

        canvas.setAttribute('data-drawn', 'true');
    });
}

// Initialize first canvas
enableSpecimenDrawing();






 const finalApprovalCheckboxes = document.querySelectorAll('.finalApproval_cco_checkbox');
  finalApprovalCheckboxes.forEach(cb => {
    cb.addEventListener('change', () => {
      if(cb.checked){
        finalApprovalCheckboxes.forEach(other => {
          if(other !== cb) other.checked = false;
        });
      }
    });
  });




function addQuestion(container, questionText, questionId, responseId) {
  const questionDiv = document.createElement('div');
  questionDiv.style.marginBottom = '15px';

  const label = document.createElement('label');
  label.textContent = questionText;
  label.style.fontWeight = '600';
  label.style.display = 'block';
  label.style.marginBottom = '6px';

  const checkboxContainer = document.createElement('div');
  checkboxContainer.style.display = 'flex';
  checkboxContainer.style.gap = '20px';
  checkboxContainer.style.flexWrap = 'wrap';
  checkboxContainer.style.alignItems = 'center';

  const yesWrapper = document.createElement('div');
  yesWrapper.style.display = 'flex';
  yesWrapper.style.alignItems = 'center';
  const yesCheckbox = document.createElement('input');
  yesCheckbox.type = 'checkbox';
  yesCheckbox.name = `question_${questionId}`;
  yesCheckbox.value = 'Yes';
  yesCheckbox.dataset.questionId = questionId;
  yesCheckbox.dataset.responseId = responseId;
  yesCheckbox.onclick = () => {
    noCheckbox.checked = false;
  };
  const yesLabel = document.createElement('label');
  yesLabel.textContent = 'Yes';
  yesLabel.htmlFor = yesCheckbox.id;
  yesLabel.style.marginLeft = '5px';
  yesWrapper.appendChild(yesCheckbox);
  yesWrapper.appendChild(yesLabel);

  const noWrapper = document.createElement('div');
  noWrapper.style.display = 'flex';
  noWrapper.style.alignItems = 'center';
  const noCheckbox = document.createElement('input');
  noCheckbox.type = 'checkbox';
  noCheckbox.name = `question_${questionId}`;
  noCheckbox.value = 'No';
  noCheckbox.dataset.questionId = questionId;
  noCheckbox.dataset.responseId = responseId;
  noCheckbox.onclick = () => {
    yesCheckbox.checked = false;
  };
  const noLabel = document.createElement('label');
  noLabel.textContent = 'No';
  noLabel.htmlFor = noCheckbox.id;
  noLabel.style.marginLeft = '5px';
  noWrapper.appendChild(noCheckbox);
  noWrapper.appendChild(noLabel);

  checkboxContainer.appendChild(yesWrapper);
  checkboxContainer.appendChild(noWrapper);
  questionDiv.appendChild(label);
  questionDiv.appendChild(checkboxContainer);
  container.appendChild(questionDiv);
}

async function loadAMLQuestions() {
  const container = document.getElementById('aml-questions-container');
  const responseId = 1; // Replace with dynamic value if needed

  // Get industry from enrollmentData
  const enrollmentData = JSON.parse(localStorage.getItem('enrollmentData') || '{}');
  const industry = enrollmentData.industry || 'Biotechnology';

  try {
    const response = await fetch('http://localhost:3000/api/getAMLQuestions');
    const questions = await response.json();

    // Filter questions by industry
    const filteredQuestions = questions.filter(q => q.industry === industry);

    if (filteredQuestions.length === 0) {
      // No questions for this industry, show default
      addQuestion(container, "Does your company fall under DNFBP?", 9999, responseId);
    } else {
      filteredQuestions.forEach(q => addQuestion(container, q.text, q.id, responseId));
    }
  } catch (err) {
    console.error('Error fetching AML questions:', err);
    addQuestion(container, "Does your company fall under DNFBP?", 9999, responseId);
  }
}



async function submitResponses() {
  try {
    
    const getCheckedValues = (name) =>
      Array.from(document.querySelectorAll(`input[name="${name}"]:checked`))
        .map(cb => cb.nextElementSibling.innerText.trim())
        .join(', ');

    const getCanvasData = (id) => {
      const canvas = document.getElementById(id);
      return canvas ? canvas.toDataURL('image/png') : null;
    };

    // 1. Save Customer Details
// Get enrollment data from localStorage
const enrollmentData = JSON.parse(localStorage.getItem("enrollmentData")) || {};

const customerDetails = {
  legal_status: document.getElementById('legal-status').value,
  company_name: document.getElementById('company-name').value,
  trade_name: document.getElementById('trade-name').value,
  business_activity: document.getElementById('business-activity').value,
  emirate: enrollmentData.emirate || null,  // Add emirate
  branch: enrollmentData.branch || null     // Add branch
};

const customerRes = await fetch('http://localhost:3000/api/saveCustomerDetails', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(customerDetails)
});

const customerData = await customerRes.json();
const responseId = customerData.response_id;
console.log("Saved customer with response_id:", responseId);


    // 2. Collect Yes/No question responses
    const responses = [];
    const questionCheckboxes = document.querySelectorAll('input[type="checkbox"][data-question-id]:checked');
    questionCheckboxes.forEach(cb => {
      responses.push({
        response_id: responseId,
        question_id: parseInt(cb.dataset.questionId),
        response_text: cb.value
      });
    });

    // 3. Fund transfer responses
    const fundTransferCheckboxes = document.querySelectorAll('input[name="fundTransfer"]:checked');
    const selectedMethods = Array.from(fundTransferCheckboxes).map(cb => cb.value);
    if (selectedMethods.length > 0) {
      responses.push({
        response_id: responseId,
        question_id: null,
        response_text: selectedMethods.join(', ')
      });
    }

    // 4. Registered Physical Address
    const addressDetails = {
      response_id: responseId,
      office_no: document.getElementById('office-no').value,
      building_name: document.getElementById('building-name').value,
      area_name: document.getElementById('area-name').value,
      street_name: document.getElementById('street-name').value,
      landmark: document.getElementById('landmark').value,
      city: document.getElementById('city').value,
      po_box: document.getElementById('po-box').value,
      email: document.getElementById('email').value,
      emirates: document.getElementById('emirates').value,
      tel_no: document.getElementById('tel-no').value,
      website: document.getElementById('website').value
    };

    // 5. Incorporation/Establishment details
    const incorporationDetails = {
      response_id: responseId,
      license_no: document.getElementById('license-no').value,
      place_of_issue: document.getElementById('place-of-issue').value,
      expiry_date: document.getElementById('expiry-date').value,
      date_of_incorporation: document.getElementById('date-of-incorporation').value,
      issuing_authority: document.getElementById('issuing-authority').value,
      vat_registration_no: document.getElementById('vat-registration').value,
      mol_freezone_no: document.getElementById('fban-freezone').value,
      years_in_business: parseInt(document.getElementById('years-in-business').value) || 0
    };

    // 6. Ownership details
    const ownershipRows = document.querySelectorAll('#ownership-table tbody tr');
    const ownershipDetails = [];
    ownershipRows.forEach(row => {
      const cells = row.querySelectorAll('td');
      const owner = {
        response_id: responseId,
        name_of_owner: cells[0]?.innerText.trim(),
        ownership_status: cells[1]?.innerText.trim(),
        nationality: cells[2]?.innerText.trim(),
        id_type_number: cells[3]?.innerText.trim(),
        share_percentage: parseFloat(cells[4]?.innerText.trim()) || 0
      };
      if (owner.name_of_owner || owner.ownership_status || owner.nationality || owner.id_type_number || owner.share_percentage) {
        ownershipDetails.push(owner);
      }
    });

    // 7. Authorized representative details
    const specimenRows = document.querySelectorAll('#specimen-table tbody tr');
    const representativeDetails = [];
    specimenRows.forEach(row => {
      const cells = row.querySelectorAll('td');
      const canvas = row.querySelector('canvas');
      const name = cells[0]?.innerText.trim();
      const designation = cells[1]?.innerText.trim();
      const idTypeNumber = cells[2]?.innerText.trim();
      if (canvas && canvas.toDataURL) {
        representativeDetails.push({
          response_id: responseId,
          name_of_employee: name,
          designation: designation,
          id_type_number: idTypeNumber,
          specimen_signature: canvas.toDataURL('image/png')
        });
      }
    });

    // 8. Authorized signatory details
   // 8. Authorized signatory details
const signatoryRows = document.querySelectorAll('#authorized-signatory-table tbody tr');
const signatoryDetails = [];
signatoryRows.forEach(row => {
  const cells = row.querySelectorAll('td');
  const canvas = row.querySelector('canvas');
  const name = cells[0]?.innerText.trim();
  const designation = cells[1]?.innerText.trim();
  if (canvas && canvas.toDataURL) {
    signatoryDetails.push({
      response_id: responseId,
      name,
      designation,
      signature: canvas.toDataURL('image/png')
    });
  }
});

// 11. Authorized Signatory + Company Stamp
// Get name and designation
const name = document.getElementById('signatory-name').value.trim();
const designation = document.getElementById('signatory-designation').value.trim();

// Get signature from canvas
const canvas = document.getElementById('signatory-canvas');
let signatureBase64 = '';
if (canvas) {
  signatureBase64 = canvas.toDataURL('image/png'); // base64 signature
}

// Get company stamp (already handled in your code)
const stampInput = document.getElementById('company-stamp');
let companyStampBase64 = '';
if (stampInput.files.length > 0) {
  companyStampBase64 = await new Promise(resolve => {
    const reader = new FileReader();
    reader.onload = e => resolve(e.target.result);
    reader.readAsDataURL(stampInput.files[0]);
  });
}

// Now send everything to backend
await fetch('http://localhost:3000/api/saveAuthorizedSignCompanyStamp', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    response_id: responseId,
    name,
    designation,
    signature: signatureBase64,
    company_stamp: companyStampBase64
  })
});

    // 9. Contact person details
    const contactPersonDetails = {
      response_id: responseId,
      name: document.getElementById('contact-name').value,
      designation: document.getElementById('contact-designation').value,
      telephone: document.getElementById('contact-telephone').value,
      email: document.getElementById('contact-email').value,
      mobile_number: document.getElementById('contact-mobile').value
    };

    // 10. Local bank details
    const localBankDetails = {
      response_id: responseId,
      iban_number: document.getElementById('iban1').value,
      bank_name: document.getElementById('bank1').value,
      branch_name: document.getElementById('branch1').value
    };

    // 11. Authorized Signatory + Company Stamp
// 1. Get HTML elements
const qSignCanvas = document.getElementById('signature-pad');
const qSignName = document.getElementById('sig-name').value.trim();
const qSignDesignation = document.getElementById('sig-role').value.trim();
const qStampInput = document.getElementById('company-stamp-file');

// 2. Convert company stamp to Base64
let qStampBase64 = null;
if (qStampInput.files.length > 0) {
  qStampBase64 = await new Promise(resolve => {
    const reader = new FileReader();
    reader.onload = e => resolve(e.target.result);
    reader.readAsDataURL(qStampInput.files[0]);
  });
}

// 3. Convert signature canvas to Base64
const signatureBase6 = qSignCanvas.toDataURL('image/png');

// 4. Build payload (keys match backend)
const questionnaireSignaturePayload = {
  name: qSignName,
  designation: qSignDesignation,
  signatureBase6,            // signature
  companyStampBase64: qStampBase64   // company stamp
};

// 5. Send to backend
await fetch('http://localhost:3000/api/saveQuestionnaireSignature', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(questionnaireSignaturePayload)
});


    // 12. WPS Customer details
    const wpsCustomerDetails = {
      response_id: responseId,
      no_of_employees: parseInt(document.getElementById('num-employees').value) || null,
      aggregate_salary: parseFloat(document.getElementById('aggregate-salary').value) || null
    };

    // 13. Annual WPS Activity
    const annualWpsActivity = {
      response_id: responseId,
      no_of_transactions: parseInt(document.getElementById('wps-no-transactions').value) || null,
      trans_upto_100k: parseInt(document.getElementById('wps-transactions-up-to-100k').value) || null,
      trans_101k_to_500k: parseInt(document.getElementById('wps-transactions-101k-500k').value) || null,
      trans_501k_to_1m: parseInt(document.getElementById('wps-transactions-501k-1m').value) || null,
      trans_1m_to_1_5m: parseInt(document.getElementById('wps-transactions-1m-1-5m').value) || null,
      trans_above_1_5m: parseInt(document.getElementById('wps-transactions-above-1-5m').value) || null
    };

    // 14. Annual VAT Activity
    const annualVatActivity = {
      response_id: responseId,
      no_of_transactions: parseInt(document.getElementById('vat-no-transactions').value) || null,
      trans_upto_100k: parseInt(document.getElementById('vat-transactions-up-to-100k').value) || null,
      trans_101k_to_500k: parseInt(document.getElementById('vat-transactions-101k-500k').value) || null,
      trans_501k_to_1m: parseInt(document.getElementById('vat-transactions-501k-1m').value) || null,
      trans_1m_to_1_5m: parseInt(document.getElementById('vat-transactions-1m-1-5m').value) || null,
      trans_above_1_5m: parseInt(document.getElementById('vat-transactions-above-1-5m').value) || null
    };

    // 15. Site Visit Review
    const siteVisitReview = {
      response_id: responseId,
      company_name: document.getElementById('site-company-name').value,
      site_visited_by: document.getElementById('site-visited-by').value,
      date_of_visit: document.getElementById('site-date').value,
      time_of_visit: document.getElementById('site-time').value,
      interviewed_official: document.getElementById('interviewed-officials').value,
      next_site_visit_date: document.getElementById('next-visit-date').value,
      no_of_employees: document.getElementById('site-num-employees').value,
      no_of_photographs: document.getElementById('site-num-photos').value
    };

    // 16. Warehouse and Findings
    const warehouseAndFindings = {
      warehouse_details: document.querySelector('textarea[name="warehouseDetails"]').value,
      findings_details: document.querySelector('textarea[name="findingsDetails"]').value
    };

    // 17. Site Visit Signatures
    const siteVisitSignatures = {
      response_id: responseId,
      visited_by_name: document.getElementById('siteReport-visited-name').value,
      name_signature: getCanvasData('siteReport-visited-canvas'),
      area_manager_name: document.getElementById('siteReport-manager-name').value,
      area_manager_signature: getCanvasData('siteReport-manager-canvas')
    };

    // 18. Documents Checklist
    const documentsChecklist = {
      response_id: responseId,
      registration_documents: getCheckedValues('registrationDocs'),
      owners_partners_directors: getCheckedValues('ownersDocs'),
      authorized_signatories: getCheckedValues('signatoryDocs'),
      authorized_representatives: getCheckedValues('repDocs'),
      other_documents: getCheckedValues('otherDocs')
    };

    // 19. Prepared, Reviewed, Verified & Approved By
    const preparedBy = {
      response_id: responseId,
      name: document.getElementById('prepared-name').value,
      employee_no: document.getElementById('prepared-empno').value,
      designation: document.getElementById('prepared-designation').value,
      department: document.getElementById('prepared-department').value,
      date: document.getElementById('prepared-date').value,
      signature: getCanvasData('prepared-signature')
    };

    const reviewedBy = {
      response_id: responseId,
      name: document.getElementById('reviewed-name').value,
      employee_no: document.getElementById('reviewed-empno').value,
      designation: document.getElementById('reviewed-designation').value,
      department: document.getElementById('reviewed-department').value,
      date: document.getElementById('reviewed-date').value,
      signature: getCanvasData('reviewed-signature')
    };

    const verifiedBy = {
      response_id: responseId,
      name: document.getElementById('verified-name').value,
      employee_no: document.getElementById('verified-empno').value,
      designation: document.getElementById('verified-designation').value,
      department: document.getElementById('verified-department').value,
      date: document.getElementById('verified-date').value,
      signature: getCanvasData('verified-signature')
    };

    // 20. Final Approval CCO
    const finalApprovalData = {
      name: document.querySelector('.finalApproval_cco_name').value.trim(),
      date: document.querySelector('.finalApproval_cco_date').value,
      signature: getCanvasData('finalApproval_cco_canvas'),
      status: document.querySelector('.finalApproval_cco_checkbox:checked')?.value || ''
    };

    // 21. Final Approval Manager
    const finalApprovalManagerData = {
      name: document.querySelector('.finalApproval_mic_name').value.trim(),
      date: document.querySelector('.finalApproval_mic_date').value,
      signature: getCanvasData('finalApproval_mic_canvas'),
      status: document.querySelector('.finalApproval_mic_checkbox:checked')?.value || ''
    };

    // 22. Risk Scores
    const riskScores = Array.from(document.querySelectorAll('input[name="risk_score"]:checked')).map(cb => cb.value).join(', ');

    // 23. Follow-up call report
    const followupRows = document.querySelectorAll('#followup-table tbody tr');
    const followupCallReport = Array.from(followupRows).map(row => {
      const date = row.querySelector('input[name="followupDate"]')?.value || '';
      const details = row.querySelector('textarea[name="followupDetails"]')?.value.trim() || '';
      const signature = row.querySelector('canvas')?.toDataURL('image/png') || null;
      if (date || details || signature) return { response_id: responseId, date, details, visiting_officer_signature: signature };
    }).filter(Boolean);



    // Helper to check if an object has at least one non-empty value
const hasValue = (obj) => Object.values(obj).some(v => {
  if (typeof v === 'string') return v.trim() !== '';
  if (typeof v === 'number') return !isNaN(v) && v !== 0;
  return v != null;
});

// Save all in parallel, only if data exists
await Promise.all([
  responses.length ? fetch('http://localhost:3000/api/saveResponses', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(responses) }) : Promise.resolve(),
  hasValue(addressDetails) ? fetch('http://localhost:3000/api/savePhysicalAddress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(addressDetails) }) : Promise.resolve(),
  hasValue(incorporationDetails) ? fetch('http://localhost:3000/api/saveIncorporationDetails', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(incorporationDetails) }) : Promise.resolve(),
  ownershipDetails.length ? fetch('http://localhost:3000/api/saveOwnershipDetails', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(ownershipDetails) }) : Promise.resolve(),
  representativeDetails.length ? fetch('http://localhost:3000/api/saveRepresentativeDetails', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(representativeDetails) }) : Promise.resolve(),
  signatoryDetails.length ? fetch('http://localhost:3000/api/saveAuthorizedSignatoryDetails', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(signatoryDetails) }) : Promise.resolve(),
  hasValue(contactPersonDetails) ? fetch('http://localhost:3000/api/saveContactPersonDetails', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(contactPersonDetails) }) : Promise.resolve(),
  hasValue(localBankDetails) ? fetch('http://localhost:3000/api/saveLocalBankDetails', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(localBankDetails) }) : Promise.resolve(),
  hasValue(questionnaireSignaturePayload) ? fetch('http://localhost:3000/api/saveQuestionnaireSignature', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(questionnaireSignaturePayload) }) : Promise.resolve(),
  hasValue(wpsCustomerDetails) ? fetch('http://localhost:3000/api/saveWpsCustomerDetails', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(wpsCustomerDetails) }) : Promise.resolve(),
  hasValue(annualWpsActivity) ? fetch('http://localhost:3000/api/saveAnnualWpsActivity', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(annualWpsActivity) }) : Promise.resolve(),
  hasValue(annualVatActivity) ? fetch('http://localhost:3000/api/saveAnnualVatActivity', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(annualVatActivity) }) : Promise.resolve(),
  followupCallReport.length ? fetch('http://localhost:3000/api/saveFollowupCallReport', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rows: followupCallReport }) }) : Promise.resolve(),
  hasValue(siteVisitReview) ? fetch('http://localhost:3000/api/saveSiteVisitReview', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(siteVisitReview) }) : Promise.resolve(),
  hasValue(warehouseAndFindings) ? fetch('http://localhost:3000/api/saveWarehouseAndFindings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(warehouseAndFindings) }) : Promise.resolve(),
  hasValue(siteVisitSignatures) ? fetch('http://localhost:3000/api/saveSiteVisitSignatures', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(siteVisitSignatures) }) : Promise.resolve(),
  hasValue(documentsChecklist) ? fetch('http://localhost:3000/api/saveDocumentsChecklist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(documentsChecklist) }) : Promise.resolve(),
  hasValue(preparedBy) ? fetch('http://localhost:3000/api/savePreparedByApproval', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(preparedBy) }) : Promise.resolve(),
  hasValue(reviewedBy) ? fetch('http://localhost:3000/api/saveReviewedByApproval', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(reviewedBy) }) : Promise.resolve(),
  hasValue(verifiedBy) ? fetch('http://localhost:3000/api/saveVerifiedApprovedBy', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(verifiedBy) }) : Promise.resolve(),
  hasValue(finalApprovalData) ? fetch('http://localhost:3000/api/saveFinalApprovalCCO', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(finalApprovalData) }) : Promise.resolve(),
  hasValue(finalApprovalManagerData) ? fetch('http://localhost:3000/api/saveFinalApprovalManager', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(finalApprovalManagerData) }) : Promise.resolve(),
  riskScores ? fetch('http://localhost:3000/api/saveRiskScore', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ response_id: responseId, risk: riskScores }) }) : Promise.resolve()
]);


function showToast(message, duration = 4000) {
  const toast = document.createElement("div");
  toast.textContent = message;
  toast.style.position = "fixed";
  toast.style.bottom = "60px";
  toast.style.left = "50%";
  toast.style.transform = "translateX(-50%)";
  toast.style.background = "red";
  toast.style.color = "white";
  toast.style.padding = "12px 25px";
  toast.style.borderRadius = "12px";
  toast.style.boxShadow = "0 4px 15px rgba(0,0,0,0.3)";
  toast.style.fontFamily = "'Saira', sans-serif";
  toast.style.fontSize = "1rem";
  toast.style.fontWeight = "600";
  toast.style.zIndex = "9999";
  toast.style.textAlign = "center";
  toast.style.opacity = "0";
  toast.style.transition = "opacity 0.4s ease, transform 0.4s ease";
  document.body.appendChild(toast);

  // Animate in
  setTimeout(() => {
    toast.style.opacity = "1";
    toast.style.transform = "translateX(-50%) translateY(-10px)";
  }, 50);

  // Animate out and remove
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(-50%) translateY(0)";
    setTimeout(() => toast.remove(), 400);
  }, duration);
}

    
    showToast('All data saved successfully!');
  } catch (err) {
    console.error('Error saving data:', err);
    showToast('Failed to save data');
  }
}



document.addEventListener('DOMContentLoaded', loadAMLQuestions);












document.addEventListener('DOMContentLoaded', () => {
  const designation = localStorage.getItem('designation'); // e.g., "Manager", "Admin", "Employee"

  // All elements with data-role attribute
  const roleSections = document.querySelectorAll('[data-role]');

  roleSections.forEach(el => {
    const roles = el.getAttribute('data-role').split(',').map(r => r.trim());
    if (roles.includes(designation)) {
      el.style.display = ''; // show
    } else {
      el.style.display = 'none'; // hide
    }
  });
});