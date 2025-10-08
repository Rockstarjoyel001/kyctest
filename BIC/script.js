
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
  const table = document.getElementById('ownership-table').getElementsByTagName('tbody')[0];
  const data = [];
  for(const row of table.rows){
    const rowData = [];
    for(const cell of row.cells){
      rowData.push(cell.textContent.trim());
      if(cell.textContent.trim() === ''){
        alert('Please fill all ownership fields.');
        return;
      }
    }
    data.push(rowData);
  }
  console.log('Ownership Data:', data);
  alert('Form submitted! Check console for Ownership Data.');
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



function addQuestion(container, questionText, questionId, responseId, answer = null) {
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
  yesCheckbox.onclick = () => { noCheckbox.checked = false; };
  if (answer === 'Yes') yesCheckbox.checked = true; // auto-check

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
  noCheckbox.onclick = () => { yesCheckbox.checked = false; };
  if (answer === 'No') noCheckbox.checked = true; // auto-check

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
  const responseId = localStorage.getItem('selected_response_id');

  try {
    const res = await fetch(`http://localhost:3000/api/getAMLQuestionsWithAnswers/${responseId}`);
    let questions = await res.json();

    // Keep only questions that have both text and answer
    questions = questions.filter(q => q.text && q.answer);

    if (questions.length === 0) {
      addQuestion(container, "Does your company fall under DNFBP?", 9999, responseId);
    } else {
      questions.forEach(q => addQuestion(container, q.text, q.id, responseId, q.answer));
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
    const customerDetails = {
      legal_status: document.getElementById('legal-status').value,
      company_name: document.getElementById('company-name').value,
      trade_name: document.getElementById('trade-name').value,
      business_activity: document.getElementById('business-activity').value
    };
    const customerRes = await fetch('http://localhost:3000/api/saveCustomerDetails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(customerDetails)
    });
    const customerData = await customerRes.json();
    const responseId = customerData.response_id;

    // 2. Yes/No question responses
   const responses = []; // make sure this is inside a function or click handler

// Collect checkbox responses
const questionCheckboxes = document.querySelectorAll('input[type="checkbox"][data-question-id]:checked');
questionCheckboxes.forEach(cb => {
  responses.push({
    response_id: responseId, // only needed if you need it in client, but server already assigns latestId
    question_id: parseInt(cb.dataset.questionId),
    response_text: cb.value
  });
});

// Fund transfer responses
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

console.log('Ownership Details:', ownershipDetails);
   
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

console.log('Representative Details:', representativeDetails);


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

console.log('Signatory Details:', signatoryDetails);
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

    // 11. Questionnaire Signature
    const qSignCanvas = document.getElementById('signature-pad');
    const qSignName = document.getElementById('sig-name').value.trim();
    const qSignDesignation = document.getElementById('sig-role').value.trim();
    const qStampInput = document.getElementById('company-stamp-file');

    let qStampBase64 = null;
    if (qStampInput.files.length > 0) {
      qStampBase64 = await new Promise(resolve => {
        const reader = new FileReader();
        reader.onload = e => resolve(e.target.result);
        reader.readAsDataURL(qStampInput.files[0]);
      });
    }
    const questionnaireSignaturePayload = {
      response_id: responseId,
      name: qSignName,
      designation: qSignDesignation,
      signatureBase6: qSignCanvas.toDataURL('image/png'),
      companyStampBase64: qStampBase64
    };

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
      response_id: responseId,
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

    // 19. Prepared, Reviewed, Verified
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
      response_id: responseId,
      name: document.querySelector('.finalApproval_cco_name').value.trim(),
      date: document.querySelector('.finalApproval_cco_date').value,
      signature: getCanvasData('finalApproval_cco_canvas'),
      status: document.querySelector('.finalApproval_cco_checkbox:checked')?.value || ''
    };

    // 21. Final Approval Manager
    const finalApprovalManagerData = {
      response_id: responseId,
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
      return null;
    }).filter(Boolean);

    // ✅ Send all data together
await Promise.all([
  // fetch('http://localhost:3000/api/saveResponses', { 
  //   method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(responses) 
  // }),
  // fetch('http://localhost:3000/api/savePhysicalAddress', { 
  //   method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(addressDetails) 
  // }),
  // fetch('http://localhost:3000/api/saveIncorporationDetails', { 
  //   method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(incorporationDetails) 
  // }),

  // Log ownership details instead of sending
  ownershipDetails.length ? Promise.resolve(console.log('Ownership Details:', ownershipDetails)) : Promise.resolve(),

  // Log representative details instead of sending
  representativeDetails.length ? Promise.resolve(console.log('Representative Details:', representativeDetails)) : Promise.resolve(),

  // Log signatory details instead of sending
  signatoryDetails.length ? Promise.resolve(console.log('Signatory Details:', signatoryDetails)) : Promise.resolve(),

  // fetch('http://localhost:3000/api/saveContactPersonDetails', { 
  //   method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(contactPersonDetails) 
  // }),
  // fetch('http://localhost:3000/api/saveLocalBankDetails', { 
  //   method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(localBankDetails) 
  // }),
  // // fetch('http://localhost:3000/api/saveQuestionnaireSignature', { 
  // //   method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(questionnaireSignaturePayload) 
  // // }),
  // fetch('http://localhost:3000/api/saveWpsCustomerDetails', { 
  //   method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(wpsCustomerDetails) 
  // }),
  // fetch('http://localhost:3000/api/saveAnnualWpsActivity', { 
  //   method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(annualWpsActivity) 
  // }),
  // fetch('http://localhost:3000/api/saveAnnualVatActivity', { 
  //   method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(annualVatActivity) 
  // }),
  followupCallReport.length ? fetch('http://localhost:3000/api/saveFollowupCallReport', { 
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rows: followupCallReport }) 
  }) : Promise.resolve(),
  fetch('http://localhost:3000/api/saveSiteVisitReview', { 
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(siteVisitReview) 
  }),
  fetch('http://localhost:3000/api/saveWarehouseAndFindings', { 
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(warehouseAndFindings) 
  }),
  fetch('http://localhost:3000/api/saveSiteVisitSignatures', { 
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(siteVisitSignatures) 
  }),
  fetch('http://localhost:3000/api/saveDocumentsChecklist', { 
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(documentsChecklist) 
  }),
  fetch('http://localhost:3000/api/savePreparedByApproval', { 
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(preparedBy) 
  }),
  fetch('http://localhost:3000/api/saveReviewedBy', { 
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(reviewedBy) 
  }),
  fetch('http://localhost:3000/api/saveVerifiedBy', { 
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(verifiedBy) 
  }),
  fetch('http://localhost:3000/api/saveFinalApprovalCCO', { 
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(finalApprovalData) 
  }),
  fetch('http://localhost:3000/api/saveFinalApprovalManager', { 
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(finalApprovalManagerData) 
  }),
  fetch('http://localhost:3000/api/saveRiskScores', { 
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ response_id: responseId, risk_scores: riskScores }) 
  })
]);


    alert('All data saved successfully!');
  } catch (err) {
    console.error('Error submitting data:', err);
    alert('Failed to save data. Check console.');
  }
}


document.addEventListener('DOMContentLoaded', loadAMLQuestions);


window.addEventListener('DOMContentLoaded', async () => {
  const responseId = localStorage.getItem('selected_response_id');
  if (!responseId) return;

  try {
    const res = await fetch(`http://localhost:3000/api/corporate-customer/${responseId}`);
    if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
    const data = await res.json();

    // Populate select
    const legalStatusSelect = document.getElementById('legal-status');
    if (legalStatusSelect) {
      legalStatusSelect.value = data.legal_status || '';
    }

    // Populate text inputs
    const companyNameInput = document.getElementById('company-name');
    if (companyNameInput) companyNameInput.value = data.company_name || '';

    const tradeNameInput = document.getElementById('trade-name');
    if (tradeNameInput) tradeNameInput.value = data.trade_name || '';

    const businessActivityInput = document.getElementById('business-activity');
    if (businessActivityInput) businessActivityInput.value = data.business_activity || '';

  } catch (err) {
    console.error('Error fetching corporate customer details:', err);
  }
});





window.addEventListener('DOMContentLoaded', async () => {
  const responseId = localStorage.getItem('selected_response_id');
  if (!responseId) return;

  try {
   const res = await fetch(`http://localhost:3000/api/physical-address/${responseId}`);
    if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
    const data = await res.json();

    // Populate all address fields
    document.getElementById('office-no').value = data.office_no || '';
    document.getElementById('building-name').value = data.building_name || '';
    document.getElementById('area-name').value = data.area_name || '';
    document.getElementById('street-name').value = data.street_name || '';
    document.getElementById('landmark').value = data.landmark || '';
    document.getElementById('city').value = data.city || '';
    document.getElementById('po-box').value = data.po_box || '';
    document.getElementById('email').value = data.email || '';
    document.getElementById('emirates').value = data.emirates || '';
    document.getElementById('tel-no').value = data.tel_no || '';
    document.getElementById('website').value = data.website || '';
    
  } catch (err) {
    console.error('Error fetching registered physical address:', err);
  }
});


window.addEventListener('DOMContentLoaded', async () => {
  const responseId = localStorage.getItem('selected_response_id');
  if (!responseId) return;

  try {
    const res = await fetch(`http://localhost:3000/api/incorporation-details/${responseId}`);
    if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
    const data = await res.json();

    // Populate Incorporation Details fields
    document.getElementById('license-no').value = data.license_no || '';
    document.getElementById('place-of-issue').value = data.place_of_issue || '';
    document.getElementById('expiry-date').value = data.expiry_date ? data.expiry_date.split('T')[0] : '';
    document.getElementById('date-of-incorporation').value = data.date_of_incorporation ? data.date_of_incorporation.split('T')[0] : '';
    document.getElementById('issuing-authority').value = data.issuing_authority || '';
    document.getElementById('vat-registration').value = data.vat_registration_no || '';
    document.getElementById('fban-freezone').value = data.mol_freezone_no || '';
    document.getElementById('years-in-business').value = data.years_in_business || '';
  } catch (err) {
    console.error('Error fetching incorporation details:', err);
  }
});





window.addEventListener('DOMContentLoaded', async () => {
  const responseId = localStorage.getItem('selected_response_id');
  if (!responseId) return;

  try {
    const res = await fetch(`http://localhost:3000/api/ownership-details/${responseId}`);
    if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
    const data = await res.json(); // Expecting an array of rows

    const tbody = document.querySelector("#ownership-table tbody");
    tbody.innerHTML = ""; // Clear existing rows

    data.forEach(owner => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td contenteditable="true">${owner.name_of_owner || ''}</td>
        <td contenteditable="true">${owner.ownership_status || ''}</td>
        <td contenteditable="true">${owner.nationality || ''}</td>
        <td contenteditable="true">${owner.id_type_number || ''}</td>
        <td contenteditable="true">${owner.share_percentage || ''}</td>
      `;
      tbody.appendChild(row);
    });
  } catch (err) {
    console.error('Error fetching ownership details:', err);
  }
});




window.addEventListener('DOMContentLoaded', async () => {
  const responseId = localStorage.getItem('selected_response_id');
  if (!responseId) return;

  try {
    const res = await fetch(`http://localhost:3000/api/authorized-representatives/${responseId}`);
    if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
    const data = await res.json(); // Expecting an array of rows

    const tbody = document.querySelector("#specimen-table tbody");
    tbody.innerHTML = ""; // Clear any placeholder rows

    data.forEach((rep, index) => {
      const row = document.createElement("tr");
      const canvasId = `specimen-canvas-${index + 1}`;

      row.innerHTML = `
        <td contenteditable="true" style="border:1px solid #ccc; padding:8px;">${rep.name_of_employee || ''}</td>
        <td contenteditable="true" style="border:1px solid #ccc; padding:8px;">${rep.designation || ''}</td>
        <td contenteditable="true" style="border:1px solid #ccc; padding:8px;">${rep.id_type_number || ''}</td>
        <td style="border:1px solid #ccc; padding:8px; text-align:center;">
          <canvas id="${canvasId}" class="specimen-canvas" width="170" height="100"
                  style="border:1px solid #ccc; border-radius:4px; cursor:crosshair;"></canvas>
          <br>
          <button type="button" class="specimen-clear" data-canvas-id="${canvasId}" 
                  style="background-color:#0077cc; color:#fff; border:none; padding:5px 10px; border-radius:4px; cursor:pointer; margin-top:5px;"
                  onclick="clearSpecimenCanvas(this)">Clear</button>
        </td>
      `;

      tbody.appendChild(row);

      // 🖊️ If signature exists, draw it on canvas
      if (rep.specimen_signature) {
        try {
          // Convert hex / buffer → Base64 image
          const base64Img = `data:image/png;base64,${arrayBufferToBase64(rep.specimen_signature.data)}`;
          const canvas = document.getElementById(canvasId);
          const ctx = canvas.getContext("2d");
          const img = new Image();
          img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          img.src = base64Img;
        } catch (e) {
          console.error("Error rendering specimen signature:", e);
        }
      }
    });

  } catch (err) {
    console.error('Error fetching authorized representatives:', err);
  }
});


// 🛠️ Utility: Convert SQL Buffer/Hex to Base64
function arrayBufferToBase64(buffer) {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

// 🧹 Clear button handler
function clearSpecimenCanvas(button) {
  const canvasId = button.getAttribute("data-canvas-id");
  const canvas = document.getElementById(canvasId);
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// ➕ Add new blank row
function addSpecimenRow() {
  const tbody = document.querySelector("#specimen-table tbody");
  const index = tbody.querySelectorAll("tr").length + 1;
  const canvasId = `specimen-canvas-${index}`;

  const row = document.createElement("tr");
  row.innerHTML = `
    <td contenteditable="true" style="border:1px solid #ccc; padding:8px;"></td>
    <td contenteditable="true" style="border:1px solid #ccc; padding:8px;"></td>
    <td contenteditable="true" style="border:1px solid #ccc; padding:8px;"></td>
    <td style="border:1px solid #ccc; padding:8px; text-align:center;">
      <canvas id="${canvasId}" class="specimen-canvas" width="170" height="100"
              style="border:1px solid #ccc; border-radius:4px; cursor:crosshair;"></canvas>
      <br>
      <button type="button" class="specimen-clear" data-canvas-id="${canvasId}" 
              style="background-color:#0077cc; color:#fff; border:none; padding:5px 10px; border-radius:4px; cursor:pointer; margin-top:5px;"
              onclick="clearSpecimenCanvas(this)">Clear</button>
    </td>
  `;
  tbody.appendChild(row);
}





window.addEventListener('DOMContentLoaded', async () => {
    const responseId = localStorage.getItem('selected_response_id');
    if (!responseId) return;

    try {
        // Fetch authorized signatories
        const res = await fetch(`http://localhost:3000/api/authorized-signatory/${responseId}`);
        if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
        const signatories = await res.json();

        const tbody = document.querySelector('#authorized-signatory-table tbody');
        tbody.innerHTML = ''; // Clear existing row(s)

        signatories.forEach((item, index) => {
            const tr = document.createElement('tr');

            // Name
            const tdName = document.createElement('td');
            tdName.contentEditable = true;
            tdName.style.border = '1px solid #ccc';
            tdName.style.padding = '8px';
            tdName.innerText = item.name || '';
            tr.appendChild(tdName);

            // Designation
            const tdDesignation = document.createElement('td');
            tdDesignation.contentEditable = true;
            tdDesignation.style.border = '1px solid #ccc';
            tdDesignation.style.padding = '8px';
            tdDesignation.innerText = item.designation || '';
            tr.appendChild(tdDesignation);

            // ID & Signature
            const tdSignature = document.createElement('td');
            tdSignature.style.border = '1px solid #ccc';
            tdSignature.style.padding = '8px';
            tdSignature.style.textAlign = 'center';

            // Canvas
            const canvas = document.createElement('canvas');
            const canvasId = `authorized-signatory-canvas-${index+1}`;
            canvas.id = canvasId;
            canvas.className = 'authorized-signatory-canvas';
            canvas.width = 240;
            canvas.height = 100;
            canvas.style.border = '1px solid #ccc';
            canvas.style.borderRadius = '4px';
            canvas.style.cursor = 'crosshair';
            tdSignature.appendChild(canvas);

            // Render signature if exists
            if (item.signature) {
                const ctx = canvas.getContext('2d');
                const img = new Image();
                const uint8Array = new Uint8Array(item.signature.data); // MSSQL varbinary
                const blob = new Blob([uint8Array], { type: 'image/png' });
                const url = URL.createObjectURL(blob);
                img.onload = function() {
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    URL.revokeObjectURL(url);
                }
                img.src = url;
            }

            // Clear button
            const btnClear = document.createElement('button');
            btnClear.type = 'button';
            btnClear.innerText = 'Clear';
            btnClear.style.backgroundColor = '#0077cc';
            btnClear.style.color = '#fff';
            btnClear.style.border = 'none';
            btnClear.style.padding = '5px 10px';
            btnClear.style.borderRadius = '4px';
            btnClear.style.cursor = 'pointer';
            btnClear.style.marginTop = '5px';
            btnClear.dataset.canvasId = canvasId;
            btnClear.addEventListener('click', function() {
                const c = document.getElementById(this.dataset.canvasId);
                c.getContext('2d').clearRect(0, 0, c.width, c.height);
            });

            tdSignature.appendChild(document.createElement('br'));
            tdSignature.appendChild(btnClear);
            tr.appendChild(tdSignature);

            tbody.appendChild(tr);
        });

    } catch (err) {
        console.error('Error fetching authorized signatory details:', err);
    }
});





window.addEventListener('DOMContentLoaded', async () => {
    const responseId = localStorage.getItem('selected_response_id');
    if (!responseId) return;

    try {
        const res = await fetch(`http://localhost:3000/api/contact-person/${responseId}`);
        if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
        const data = await res.json();

        // Populate Contact Person Details form
        document.getElementById('contact-name').value = data.name || '';
        document.getElementById('contact-designation').value = data.designation || '';
        document.getElementById('contact-telephone').value = data.telephone || '';
        document.getElementById('contact-email').value = data.email || '';
        document.getElementById('contact-mobile').value = data.mobile_number || '';

    } catch (err) {
        console.error('Error fetching contact person details:', err);
    }
});





window.addEventListener('DOMContentLoaded', async () => {
  const responseId = localStorage.getItem('selected_response_id');
  if (!responseId) return;

  try {
    const res = await fetch(`http://localhost:3000/api/local-bank/${responseId}`);
    if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
    const data = await res.json();

    // Populate Local Bank Details form
    document.getElementById('iban1').value = data.iban_number || '';
    document.getElementById('bank1').value = data.bank_name || '';
    document.getElementById('branch1').value = data.branch_name || '';

  } catch (err) {
    console.error('Error fetching local bank details:', err);
  }
});




  function goBack() {
    window.history.back();
  }





  async function loadSignatoryData() {
  const selectedResponseId = localStorage.getItem('selected_response_id');
  
  if (!selectedResponseId) {
    console.error('No response ID found in localStorage');
    return;
  }

  try {
    // Fetch data from backend API
    const response = await fetch(`/api/get-signatory/${selectedResponseId}`);

    if (!response.ok) {
      throw new Error('Network response was not ok: ' + response.statusText);
    }

    // Try parsing the response as JSON
    const data = await response.json();

    if (data.success) {
      // Update form fields with the fetched data
      document.getElementById('signatory-name').value = data.name || '';
      document.getElementById('signatory-designation').value = data.designation || '';

      // Display company stamp
      const stampPreview = document.getElementById('stamp-preview');
      stampPreview.src = data.company_stamp_url;
      stampPreview.style.display = 'block';

      // Load signature into canvas
      const canvas = document.getElementById('signatory-canvas');
      const context = canvas.getContext('2d');
      const signatureImg = new Image();
      signatureImg.src = data.signature_url;
      signatureImg.onload = function() {
        context.drawImage(signatureImg, 0, 0, canvas.width, canvas.height);
      };
    } else {
      console.error('Failed to load signatory data:', data.message);
    }
  } catch (error) {
    console.error('Error fetching signatory data:', error.message);
    // If the error is a 404 or 500, handle it here
    if (error.message.includes("Network response was not ok")) {
      alert("Error fetching data. Please check the server logs.");
    }
  }
}




window.onload = function() {
  const responseId = localStorage.getItem("selected_response_id");
  console.log("Selected response ID:", responseId);

  if (responseId) {
    fetchAuthorizedSignatory(responseId);
  }
};

async function fetchAuthorizedSignatory(responseId) {
  try {
    const res = await fetch(`http://localhost:3000/api/authorized-sign/${responseId}`);
    console.log("Fetch status:", res.status);

    if (!res.ok) throw new Error("Failed to fetch");
    const data = await res.json();
    console.log("API data:", data);

    // Fill Name & Designation
    document.getElementById("signatory-name").value = data.name || "";
    document.getElementById("signatory-designation").value = data.designation || "";

    // Render Signature into Canvas
    if (data.signature) {
      const canvas = document.getElementById("signatory-canvas");
      const ctx = canvas.getContext("2d");
      const img = new Image();
      img.onload = function() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        console.log("Signature drawn on canvas");
      };
      img.src = data.signature;
    } else {
      console.warn("No signature found");
    }

    // Show Company Stamp Preview
    if (data.company_stamp) {
      const stampPreview = document.getElementById("stamp-preview");
      stampPreview.src = data.company_stamp;
      stampPreview.style.display = "block";
      console.log("Stamp displayed");
    } else {
      console.warn("No company stamp found");
    }

  } catch (err) {
    console.error("Error:", err);
  }
}








async function populateWPSFields() {
  // Get selected_response_id from localStorage
  const selectedResponseId = localStorage.getItem('selected_response_id');
  if (!selectedResponseId) return;

  try {
    const response = await fetch('http://localhost:3000/api/total-wps-customers');
    const customers = await response.json();

    // Find the record that matches the selected_response_id
    const customer = customers.find(c => c.response_id == selectedResponseId);
    if (!customer) return;

    // Populate input fields
    document.getElementById('num-employees').value = customer.no_of_employees || '';
    document.getElementById('aggregate-salary').value = customer.aggregate_salary || '';
  } catch (err) {
    console.error('Error fetching WPS customer data:', err);
  }
}

// Call function on page load
window.addEventListener('DOMContentLoaded', populateWPSFields);


async function populateAnnualActivity() {
  const selectedResponseId = localStorage.getItem('selected_response_id');
  if (!selectedResponseId) return;

  try {
    const response = await fetch('http://localhost:3000/api/annual-activity');
    const data = await response.json();

    // Find WPS and VAT records for selected_response_id
    const wps = data.wps.find(row => row.response_id == selectedResponseId);
    const vat = data.vat.find(row => row.response_id == selectedResponseId);

    // Populate WPS fields
    if (wps) {
      document.getElementById('wps-no-transactions').value = wps.no_of_transactions || '';
      document.getElementById('wps-transactions-up-to-100k').value = wps.trans_upto_100k || '';
      document.getElementById('wps-transactions-101k-500k').value = wps.trans_101k_to_500k || '';
      document.getElementById('wps-transactions-501k-1m').value = wps.trans_501k_to_1m || '';
      document.getElementById('wps-transactions-1m-1-5m').value = wps.trans_1m_to_1_5m || '';
      document.getElementById('wps-transactions-above-1-5m').value = wps.trans_above_1_5m || '';
    }

    // Populate VAT fields
    if (vat) {
      document.getElementById('vat-no-transactions').value = vat.no_of_transactions || '';
      document.getElementById('vat-transactions-up-to-100k').value = vat.trans_upto_100k || '';
      document.getElementById('vat-transactions-101k-500k').value = vat.trans_101k_to_500k || '';
      document.getElementById('vat-transactions-501k-1m').value = vat.trans_501k_to_1m || '';
      document.getElementById('vat-transactions-1m-1-5m').value = vat.trans_1m_to_1_5m || '';
      document.getElementById('vat-transactions-above-1-5m').value = vat.trans_above_1_5m || '';
    }

  } catch (err) {
    console.error('Error fetching annual activity data:', err);
  }
}

// Call the function when the page loads
window.addEventListener('DOMContentLoaded', populateAnnualActivity);



 document.addEventListener("DOMContentLoaded", async () => {
    // 1. Get the selected_response_id from localStorage
    const selectedId = localStorage.getItem("selected_response_id");

    if (!selectedId) {
      console.warn("No response_id in localStorage");
      return;
    }

    try {
      // 2. Fetch data from backend API
      const res = await fetch(`http://localhost:3000/api/site-visit/${selectedId}`);
      const data = await res.json();

      // 3. Populate form fields
      document.getElementById("site-company-name").value = data.company_name || "";
      document.getElementById("site-visited-by").value = data.site_visited_by || "";
      document.getElementById("site-date").value = data.date_of_visit?.split("T")[0] || "";
     document.getElementById("site-time").value =
  data.time_of_visit ? new Date(data.time_of_visit).toISOString().substring(11, 16) : "";
      document.getElementById("interviewed-officials").value = data.interviewed_official || "";
      document.getElementById("next-visit-date").value = data.next_site_visit_date?.split("T")[0] || "";
      document.getElementById("site-num-employees").value = data.no_of_employees || "";
      document.getElementById("site-num-photos").value = data.no_of_photographs || "";

    } catch (err) {
      console.error("Error fetching site visit data:", err);
    }
  });




  document.addEventListener("DOMContentLoaded", async () => {
    const selectedId = localStorage.getItem("selected_response_id");
    if (!selectedId) return;

    try {
      const res = await fetch(`http://localhost:3000/api/warehouse/${selectedId}`);
      const data = await res.json();

      if (data && data.details) {
        document.querySelector("textarea[name='warehouseDetails']").value = data.details;
      }

    } catch (err) {
      console.error("Error fetching warehouse data:", err);
    }
  });



 document.addEventListener("DOMContentLoaded", async () => {
    const selectedId = localStorage.getItem("selected_response_id");
    if (!selectedId) return;

    try {
      const res = await fetch(`http://localhost:3000/api/findings/${selectedId}`);
      const data = await res.json();

      if (data && data.details) {
        document.querySelector("textarea[name='findingsDetails']").value = data.details;
      }

    } catch (err) {
      console.error("Error fetching findings data:", err);
    }
  });



  async function loadDocumentsChecklist() {
  try {
    const responseId = localStorage.getItem('selected_response_id');
    if (!responseId) return;

    const res = await fetch(`http://localhost:3000/api/documents_checklist/${responseId}`);
    if (!res.ok) throw new Error('Failed to fetch documents');

    const data = await res.json(); // data is now an object, not array
    if (!data) return;

    // Helper function to check a checkbox if label text exists in DB string
    function checkIfIncluded(dbString, checkboxId) {
      const checkbox = document.getElementById(checkboxId);
      if (!checkbox || !dbString) return;
      const labelText = checkbox.nextElementSibling.textContent;
      if (dbString.includes(labelText)) {
        checkbox.checked = true;
      }
    }

    // Registration Documents
    checkIfIncluded(data.registration_documents, 'trade-license');
    checkIfIncluded(data.registration_documents, 'parent-subsidiary');

    // Owners / Partners / Directors
    checkIfIncluded(data.owners_partners_directors, 'passport-owners');
    checkIfIncluded(data.owners_partners_directors, 'emiratesid-owners');

    // Authorized Signatories
    checkIfIncluded(data.authorized_signatories, 'passport-signatories');
    checkIfIncluded(data.authorized_signatories, 'emiratesid-signatories');

    // Authorized Representatives
    checkIfIncluded(data.authorized_representatives, 'passport-reps');
    checkIfIncluded(data.authorized_representatives, 'emiratesid-reps');

    // Other Documents
    checkIfIncluded(data.other_documents, 'tenancy-contract');
    checkIfIncluded(data.other_documents, 'moa');
    checkIfIncluded(data.other_documents, 'vat-cert');
    checkIfIncluded(data.other_documents, 'poa-doc');
    checkIfIncluded(data.other_documents, 'cert-incorp');
    checkIfIncluded(data.other_documents, 'board-resolution');

  } catch (err) {
    console.error(err);
  }
}

loadDocumentsChecklist();


async function loadRiskScore() {
  try {
    const responseId = localStorage.getItem('selected_response_id');
    if (!responseId) return;

    const res = await fetch(`http://localhost:3000/api/risk_score/${responseId}`);
    if (!res.ok) throw new Error('Failed to fetch risk score');

    const data = await res.json(); // { response_id: 11, risk: "Medium-High" }
    if (!data || !data.risk) return;

    // Uncheck all first
    const checkboxes = document.querySelectorAll('input[name="risk_score"]');
    checkboxes.forEach(cb => cb.checked = false);

    // Check the one that matches DB value
    const matchingCheckbox = document.querySelector(`input[name="risk_score"][value="${data.risk}"]`);
    if (matchingCheckbox) matchingCheckbox.checked = true;

  } catch (err) {
    console.error(err);
  }
}

loadRiskScore();



async function loadFinalApprovalCanvas() {
  try {
    const responseId = localStorage.getItem('selected_response_id');
    if (!responseId) return;

    const res = await fetch(`http://localhost:3000/api/finalApproval/${responseId}`);
    if (!res.ok) throw new Error('Failed to fetch final approval');

    const data = await res.json(); // { name, date, signature, status }
    if (!data) return;

    // 1️⃣ Mark checkboxes
    const checkboxes = document.querySelectorAll('.finalApproval_cco_checkbox');
    checkboxes.forEach(cb => {
      cb.checked = cb.value.toLowerCase() === data.status.toLowerCase();
    });

    // 2️⃣ Fill Name & Date
    const nameInput = document.querySelector('.finalApproval_cco_name');
    const dateInput = document.querySelector('.finalApproval_cco_date');
    if (nameInput) nameInput.value = data.name || '';
    if (dateInput) dateInput.value = data.date ? data.date.split('T')[0] : '';

    // 3️⃣ Draw signature on canvas
    if (data.signature) {
      const canvas = document.getElementById('finalApproval_cco_canvas');
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height); // clear previous content

      const img = new Image();
      img.src = `data:image/png;base64,${data.signature}`; // use Base64 directly
      img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    }

  } catch (err) {
    console.error(err);
  }
}

// Call on page load
loadFinalApprovalCanvas();


async function loadFinalApprovalMIC() {
  try {
    const responseId = localStorage.getItem('selected_response_id');
    if (!responseId) return;

    const res = await fetch(`http://localhost:3000/api/finalApprovalMIC/${responseId}`);
    if (!res.ok) throw new Error('Failed to fetch MIC final approval');

    const data = await res.json(); // { name, date, signature, status }
    if (!data) return;

    // 1️⃣ Mark checkboxes
    document.querySelectorAll('.finalApproval_mic_checkbox').forEach(cb => {
      cb.checked = cb.value.toLowerCase() === data.status.toLowerCase();
    });

    // 2️⃣ Fill Name & Date
    const nameInput = document.querySelector('.finalApproval_mic_name');
    const dateInput = document.querySelector('.finalApproval_mic_date');
    if (nameInput) nameInput.value = data.name || '';
    if (dateInput) dateInput.value = data.date ? data.date.split('T')[0] : '';

    // 3️⃣ Draw signature on canvas
    if (data.signature) {
      const canvas = document.getElementById('finalApproval_mic_canvas');
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const img = new Image();
      img.src = `data:image/png;base64,${data.signature}`;
      img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    }

  } catch (err) {
    console.error(err);
  }
}

// Call it on page load
loadFinalApprovalMIC();


async function loadQuestionnaireSignature() {
  try {
    const responseId = localStorage.getItem('selected_response_id');
    if (!responseId) return;

    const res = await fetch(`http://localhost:3000/api/questionnaire_signature/${responseId}`);
    if (!res.ok) throw new Error('Failed to fetch questionnaire signature');

    const data = await res.json();
    if (!data) return;

    // Fill Name & Designation
    document.getElementById('sig-name').value = data.name || '';
    document.getElementById('sig-role').value = data.designation || '';

    // Draw signature on canvas
    if (data.signature) {
      const canvas = document.getElementById('signature-pad');
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const img = new Image();
      img.src = `data:image/png;base64,${data.signature}`;
      img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    }

    // Display company stamp if exists
    if (data.companyStamp) {
      const stampImg = document.getElementById('company-stamp-preview');
      stampImg.src = `data:image/png;base64,${data.companyStamp}`;
      stampImg.style.display = 'block';
    }

  } catch (err) {
    console.error(err);
  }
}

// Call on page load
loadQuestionnaireSignature();



async function loadSiteVisitSignatures() {
    const responseId = localStorage.getItem('selected_response_id');
    if (!responseId) return;

    try {
        const res = await fetch(`http://localhost:3000/api/site_signature/${responseId}`);
        if (!res.ok) throw new Error('Failed to fetch');

        const data = await res.json();
        console.log('Fetched site visit data:', data);

        // Fill names
        document.getElementById('siteReport-visited-name').value = data.visitedBy || '';
        document.getElementById('siteReport-manager-name').value = data.areaManager || '';

        // Draw visited by signature
        if (data.nameSignature) {
            const canvas = document.getElementById('siteReport-visited-canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();
            img.onload = () => {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            };
            img.src = `data:image/png;base64,${data.nameSignature}`;
        }

        // Draw area manager signature
        if (data.areaManagerSignature) {
            const canvas = document.getElementById('siteReport-manager-canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();
            img.onload = () => {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            };
            img.src = `data:image/png;base64,${data.areaManagerSignature}`;
        }

    } catch (err) {
        console.error('Error loading signatures:', err);
    }
}

window.addEventListener('DOMContentLoaded', loadSiteVisitSignatures);



window.addEventListener('DOMContentLoaded', async () => {
  const responseId = localStorage.getItem('selected_response_id');
  if (!responseId) return;

  try {
    const res = await fetch(`http://localhost:3000/api/responses/${responseId}`);
    if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
    const data = await res.json();

    // Filter entries where question_id is null
    const nullQuestionEntries = data.filter(entry => entry.question_id === null);

    // Display in console
    nullQuestionEntries.forEach(entry => {
      console.log(`Response ID: ${entry.response_id}, Question ID: ${entry.question_id}, Text: ${entry.response_text}`);
    });
  } catch (err) {
    console.error('Error fetching response data:', err);
  }
});
window.addEventListener('DOMContentLoaded', async () => {
  const responseId = localStorage.getItem('selected_response_id');
  if (!responseId) return;

  try {
    const res = await fetch(`http://localhost:3000/api/responses/${responseId}`);
    if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
    const data = await res.json();

    // Filter entries with question_id === null
    const nullQuestionEntries = data.filter(entry => entry.question_id === null);

    nullQuestionEntries.forEach(entry => {
      const responses = entry.response_text.split(',').map(r => r.trim().toLowerCase());

      responses.forEach(value => {
        if (value === 'cash') {
          document.getElementById('transfer-cash').checked = true;
        } else if (value === 'online transfer') {
          document.getElementById('transfer-online').checked = true;
        } else if (value === 'cheque') {
          document.getElementById('transfer-cheque').checked = true;
        }
      });
    });
  } catch (err) {
    console.error('Error fetching response data:', err);
  }
});


async function loadFollowUp(responseId) {
  try {
    const res = await fetch(`http://localhost:3000/api/followup/${responseId}`);
    if (!res.ok) throw new Error('Failed to fetch follow-ups');
    const data = await res.json();

    const tbody = document.querySelector('#followup-table tbody');
    tbody.innerHTML = ''; // clear existing rows

    let hasValidRows = false;

    data.forEach((row, index) => {
      const date = row.date?.split('T')[0] || '';
      const details = row.details?.trim() || '';
      const signature = row.visiting_officer_signature?.trim() || '';

      const isDefaultDate = date === '' || date === 'mm/dd/yyyy';
      const isDefaultDetails = details === '' || details === 'EGEEG';
      const isEmptySignature = signature === '';

      const isEmptyRow = isDefaultDate && isDefaultDetails && isEmptySignature;

      if (isEmptyRow) return;

      hasValidRows = true;

      const tr = document.createElement('tr');
      tr.dataset.responseId = row.response_id;

      const canvasId = `followup-canvas-${index + 1}`;

      tr.innerHTML = `
        <td style="padding:5px;"><input type="date" name="followupDate" value="${date}" style="width:100%;"></td>
        <td style="padding:5px;"><textarea name="followupDetails" style="width:100%; height:60px;">${details}</textarea></td>
        <td style="padding:5px;">
          <canvas id="${canvasId}" width="250" height="80" style="border:1px solid #ccc; background:#fff;"></canvas>
        </td>
      `;

      tbody.appendChild(tr);

      const canvas = document.getElementById(canvasId);
      const ctx = canvas.getContext('2d');

      // Draw existing signature if available
      if (!isEmptySignature) {
        const img = new Image();
        img.onload = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        };
        img.src = signature.startsWith('data:image')
          ? signature
          : 'data:image/png;base64,' + signature;
      }

      // Enable freehand drawing
      let drawing = false;

      canvas.addEventListener('mousedown', (e) => {
        drawing = true;
        ctx.beginPath();
        ctx.moveTo(e.offsetX, e.offsetY);
      });

      canvas.addEventListener('mousemove', (e) => {
        if (!drawing) return;
        ctx.lineTo(e.offsetX, e.offsetY);
        ctx.stroke();
      });

      canvas.addEventListener('mouseup', () => { drawing = false; });
      canvas.addEventListener('mouseleave', () => { drawing = false; });

      // Touch support for mobile
      canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const rect = canvas.getBoundingClientRect();
        const touch = e.touches[0];
        drawing = true;
        ctx.beginPath();
        ctx.moveTo(touch.clientX - rect.left, touch.clientY - rect.top);
      });

      canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        if (!drawing) return;
        const rect = canvas.getBoundingClientRect();
        const touch = e.touches[0];
        ctx.lineTo(touch.clientX - rect.left, touch.clientY - rect.top);
        ctx.stroke();
      });

      canvas.addEventListener('touchend', () => { drawing = false; });
    });

    if (!hasValidRows) {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td colspan="3" style="text-align:center; color:#888;">No follow-up records found.</td>`;
      tbody.appendChild(tr);
    }
  } catch (err) {
    console.error('Error loading follow-up data:', err);
  }
}


// Use this in combination with signatory loading
window.addEventListener('DOMContentLoaded', () => {
  const responseId = localStorage.getItem('selected_response_id');
  if (responseId) {
    loadFollowUp(responseId);
    fetchAuthorizedSignatory(responseId); // your existing function
  }
});



async function loadPreparedBy() {
  const responseId = localStorage.getItem("selected_response_id");
  if (!responseId) {
    console.warn("No response_id found in localStorage");
    return;
  }

  try {
    const res = await fetch(`http://localhost:3000/api/preparedby/${responseId}`);
    if (!res.ok) throw new Error("Failed to fetch Prepared By data");

    const data = await res.json();
    if (!data) return;

    // Populate input fields
    document.getElementById("prepared-name").value = data.name || "";
    document.getElementById("prepared-empno").value = data.employee_no || "";
    document.getElementById("prepared-designation").value = data.designation || "";
    document.getElementById("prepared-department").value = data.department || "";
    document.getElementById("prepared-date").value = data.date ? data.date.split("T")[0] : "";

    // Populate signature into canvas
    if (data.signature) {
      const canvas = document.getElementById("prepared-signature");
      const ctx = canvas.getContext("2d");
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = data.signature; // base64 from backend
    }

  } catch (err) {
    console.error("Error loading Prepared By:", err);
  }
}

// Auto-load when page opens
window.addEventListener("DOMContentLoaded", loadPreparedBy);




async function loadReviewedBy() {
  const responseId = localStorage.getItem("selected_response_id");
  if (!responseId) return console.warn("No response_id found in localStorage");

  try {
    const res = await fetch(`http://localhost:3000/api/reviewedby/${responseId}`);
    const data = await res.json();

    if (!data) return console.warn("No Reviewed By record found");

    // Fill fields
    document.getElementById("reviewed-name").value = data.name || "";
    document.getElementById("reviewed-empno").value = data.employee_no || "";
    document.getElementById("reviewed-designation").value = data.designation || "";
    document.getElementById("reviewed-department").value = data.department || "";
    document.getElementById("reviewed-date").value = data.date ? data.date.split("T")[0] : "";

    // Draw signature on canvas
    if (data.signature) {
      const canvas = document.getElementById("reviewed-signature");
      const ctx = canvas.getContext("2d");
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = data.signature;
    }
  } catch (err) {
    console.error("Error loading Reviewed By:", err);
  }
}

// Call on page load
document.addEventListener("DOMContentLoaded", loadReviewedBy);






async function loadVerifiedApprovedBy() {
  const responseId = localStorage.getItem("selected_response_id");
  if (!responseId) {
    console.warn("No response_id found in localStorage");
    return;
  }

  try {
    const res = await fetch(`http://localhost:3000/api/verifiedApprovedBy/${responseId}`);
    if (!res.ok) throw new Error("Failed to fetch Verified & Approved By data");

    const data = await res.json();

    // Fill text inputs
    document.getElementById("verified-name").value = data.name || "";
    document.getElementById("verified-empno").value = data.employee_no || "";
    document.getElementById("verified-designation").value = data.designation || "";
    document.getElementById("verified-department").value = data.department || "";
    document.getElementById("verified-date").value = data.date ? data.date.split("T")[0] : "";

    // Draw signature on canvas
    if (data.signature) {
      const canvas = document.getElementById("verified-signature");
      const ctx = canvas.getContext("2d");
      const img = new Image();
      img.onload = function () {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = data.signature;
    }

  } catch (err) {
    console.error("Error loading Verified & Approved By:", err);
  }
}

// Auto-load when page opens
window.addEventListener("DOMContentLoaded", loadVerifiedApprovedBy);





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