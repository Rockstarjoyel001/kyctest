const express = require('express');
const sql = require('mssql');
const cors = require('cors');
const dbConfig = require('./dbConfig'); // Your DB config
const bodyParser = require('body-parser');
const app = express();
const port = 3000;

app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));
app.use(cors());
app.use(express.json());

// Persistent connection pool
let poolPromise = null;
async function getPool() {
  if (!poolPromise) {
    poolPromise = new sql.ConnectionPool(dbConfig)
      .connect()
      .then(pool => {
        console.log('Connected to SQL Server');
        return pool;
      })
      .catch(err => {
        console.error('Database Connection Failed!', err);
        poolPromise = null;
        throw err;
      });
  }
  return poolPromise;
}

// Function to automatically clean question_response table
async function cleanQuestionResponses() {
  try {
    const pool = await getPool();

    const deleteQuery = `
      WITH RankedResponses AS (
        SELECT *,
               ROW_NUMBER() OVER (PARTITION BY response_id ORDER BY (SELECT NULL)) AS rn
        FROM question_response
      )
      DELETE FROM RankedResponses
      WHERE rn > 4;
    `;

    const result = await pool.request().query(deleteQuery);
    console.log(`Table cleaned automatically. Rows deleted: ${result.rowsAffected[0]}`);
  } catch (err) {
    console.error('Error cleaning table:', err);
  }
}

// Automatically clean table when server starts
cleanQuestionResponses();




// Fetch questions with IDs
// Fetch questions with industry
app.get('/api/getAMLQuestions', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT question_id, question_text, affected_industry
      FROM Questions
      WHERE question_text IS NOT NULL
    `);

    const questions = result.recordset.map(row => ({
      id: row.question_id,
      text: row.question_text,
      industry: row.affected_industry
    }));

    res.json(questions);
  } catch (err) {
    console.error('Database error:', err);
    res.status(500).json({ error: 'Failed to fetch questions' });
  }
});

// Fetch unique industries
app.get('/api/getAMLIndustries', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT DISTINCT affected_industry FROM Questions
    `);
    const industries = result.recordset.map(r => r.affected_industry);
    res.json(industries);
  } catch (err) {
    console.error('Database error:', err);
    res.status(500).json({ error: 'Failed to fetch industries' });
  }
});



// Add new question
app.post('/api/addAMLQuestion', async (req, res) => {
  try {
    const { question_text, affected_industry } = req.body;

    if (!question_text || !affected_industry) {
      return res.status(400).json({ error: 'Question text and industry are required' });
    }

    const pool = await getPool();
    const result = await pool.request()
      .input('question_text', sql.NVarChar, question_text)
      .input('affected_industry', sql.NVarChar, affected_industry)
      .query(`
        INSERT INTO Questions (question_text, affected_industry)
        VALUES (@question_text, @affected_industry);
        SELECT SCOPE_IDENTITY() AS question_id;
      `);

    res.json({
      success: true,
      id: result.recordset[0].question_id,
      text: question_text,
      industry: affected_industry
    });
  } catch (err) {
    console.error('Error adding question:', err);
    res.status(500).json({ error: 'Failed to add question' });
  }
});

app.put('/api/updateAMLQuestion/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { question_text } = req.body;

    if (!question_text) {
      return res.status(400).json({ error: 'Question text required' });
    }

    const pool = await getPool();
    await pool.request()
      .input('id', sql.Int, id)
      .input('question_text', sql.NVarChar, question_text)
      .query(`UPDATE Questions SET question_text = @question_text WHERE question_id = @id`);

    res.json({ success: true });
  } catch (err) {
    console.error('Error updating question:', err);
    res.status(500).json({ error: 'Failed to update question' });
  }
});

app.delete('/api/deleteAMLQuestion/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await getPool();
    await pool.request()
      .input('id', sql.Int, id)
      .query(`DELETE FROM Questions WHERE question_id = @id`);

    res.json({ success: true });
  } catch (err) {
    console.error('Error deleting question:', err);
    res.status(500).json({ error: 'Failed to delete question' });
  }
});


// Save responses
app.post('/api/saveResponses', async (req, res) => {
  const responses = req.body;

  try {
    await sql.connect(dbConfig);

    // Get the latest response_id from corporate_customer_details
    const idResult = await sql.query`SELECT MAX(response_id) AS latestId FROM corporate_customer_details`;
    const latestResponseId = idResult.recordset[0].latestId;

    // Insert each response using the latest response_id
    for (const r of responses) {
      await sql.query`
        INSERT INTO question_response (response_id, question_id, response_text)
        VALUES (${latestResponseId}, ${r.question_id}, ${r.response_text})
      `;
    }

    res.status(200).json({ message: 'Responses saved successfully', response_id: latestResponseId });
  } catch (err) {
    console.error('Error saving responses:', err);
    res.status(500).json({ error: 'Failed to save responses' });
  }
});



app.post('/api/saveCustomerDetails', async (req, res) => {
  const { legal_status, company_name, trade_name, business_activity, emirate, branch } = req.body;

  try {
    await sql.connect(dbConfig);

    // Check if company already exists
    const existing = await sql.query`
      SELECT response_id FROM corporate_customer_details WHERE company_name = ${company_name}
    `;

    if (existing.recordset.length > 0) {
      // Update existing record
      await sql.query`
        UPDATE corporate_customer_details
        SET legal_status = ${legal_status || null},
            trade_name = ${trade_name || null},
            business_activity = ${business_activity || null},
            emirate = ${emirate || null},
            branch = ${branch || null}
        WHERE response_id = ${existing.recordset[0].response_id}
      `;
      return res.status(200).json({ message: 'Customer updated', response_id: existing.recordset[0].response_id });
    }

    // Insert new customer
    const result = await sql.query`
      INSERT INTO corporate_customer_details (legal_status, company_name, trade_name, business_activity, emirate, branch)
      OUTPUT INSERTED.response_id
      VALUES (${legal_status}, ${company_name}, ${trade_name}, ${business_activity}, ${emirate}, ${branch})
    `;

    res.status(200).json({ message: 'Customer created', response_id: result.recordset[0].response_id });
  } catch (err) {
    console.error('Error saving customer details:', err);
    res.status(500).json({ error: 'Failed to save customer details' });
  }
});




app.post('/api/savePhysicalAddress', async (req, res) => {
  const data = req.body;

  try {
    await sql.connect(dbConfig);

    const existing = await sql.query`
      SELECT response_id FROM registered_physical_address WHERE response_id = ${data.response_id}
    `;

    if (existing.recordset.length > 0) {
      await sql.query`
        UPDATE registered_physical_address
        SET office_no = ${data.office_no || null},
            building_name = ${data.building_name || null},
            area_name = ${data.area_name || null},
            street_name = ${data.street_name || null},
            landmark = ${data.landmark || null},
            city = ${data.city || null},
            po_box = ${data.po_box || null},
            email = ${data.email || null},
            emirates = ${data.emirates || null},
            tel_no = ${data.tel_no || null},
            website = ${data.website || null}
        WHERE response_id = ${data.response_id}
      `;
    } else {
      await sql.query`
        INSERT INTO registered_physical_address (
          response_id, office_no, building_name, area_name, street_name,
          landmark, city, po_box, email, emirates, tel_no, website
        )
        VALUES (
          ${data.response_id}, ${data.office_no || null}, ${data.building_name || null}, ${data.area_name || null},
          ${data.street_name || null}, ${data.landmark || null}, ${data.city || null}, ${data.po_box || null},
          ${data.email || null}, ${data.emirates || null}, ${data.tel_no || null}, ${data.website || null}
        )
      `;
    }

    res.status(200).json({ message: 'Physical address saved/updated', response_id: data.response_id });
  } catch (err) {
    console.error('Error saving physical address:', err);
    res.status(500).json({ error: 'Failed to save physical address' });
  }
});



app.post('/api/saveIncorporationDetails', async (req, res) => {
  const data = req.body;
  const { response_id } = data;

  try {
    await sql.connect(dbConfig);

    const existing = await sql.query`
      SELECT response_id FROM incorporation_establishment_details WHERE response_id = ${response_id}
    `;

    const allFieldsPresent =
      data.license_no && data.place_of_issue && data.expiry_date &&
      data.date_of_incorporation && data.issuing_authority &&
      data.vat_registration_no && data.mol_freezone_no && data.years_in_business;

    if (existing.recordset.length > 0) {
      await sql.query`
        UPDATE incorporation_establishment_details
        SET license_no = ${data.license_no || null},
            place_of_issue = ${data.place_of_issue || null},
            expiry_date = ${data.expiry_date || null},
            date_of_incorporation = ${data.date_of_incorporation || null},
            issuing_authority = ${data.issuing_authority || null},
            vat_registration_no = ${data.vat_registration_no || null},
            mol_freezone_no = ${data.mol_freezone_no || null},
            years_in_business = ${data.years_in_business || null}
        WHERE response_id = ${response_id}
      `;
    } else {
      await sql.query`
        INSERT INTO incorporation_establishment_details (
          response_id, license_no, place_of_issue, expiry_date, date_of_incorporation,
          issuing_authority, vat_registration_no, mol_freezone_no, years_in_business
        )
        VALUES (
          ${response_id}, ${data.license_no || null}, ${data.place_of_issue || null}, ${data.expiry_date || null},
          ${data.date_of_incorporation || null}, ${data.issuing_authority || null}, ${data.vat_registration_no || null},
          ${data.mol_freezone_no || null}, ${data.years_in_business || null}
        )
      `;
    }

    res.status(200).json({ message: 'Incorporation details saved/updated', response_id });
  } catch (err) {
    console.error('Error saving incorporation details:', err);
    res.status(500).json({ error: 'Failed to save incorporation details' });
  }
});

app.post('/api/saveOwnershipDetails', async (req, res) => {
  const owners = req.body;

  try {
    await sql.connect(dbConfig);

    // Get the latest response_id from corporate_customer_details
    const idResult = await sql.query`SELECT MAX(response_id) AS latestId FROM corporate_customer_details`;
    const latestResponseId = idResult.recordset[0].latestId;

    for (const o of owners) {
      await sql.query`
        INSERT INTO ownership_details (
          response_id, name_of_owner, ownership_status, nationality,
          id_type_number, share_percentage
        ) VALUES (
          ${latestResponseId}, ${o.name_of_owner}, ${o.ownership_status},
          ${o.nationality}, ${o.id_type_number}, ${o.share_percentage}
        )
      `;
    }

    res.status(200).json({ message: 'Ownership details saved', response_id: latestResponseId });
  } catch (err) {
    console.error('Error saving ownership details:', err);
    res.status(500).json({ error: 'Failed to save ownership details' });
  }
});

app.post('/api/saveRepresentativeDetails', async (req, res) => {
  const reps = req.body;

  try {
    await sql.connect(dbConfig);

    for (const r of reps) {
      const { response_id, name_of_employee, designation, id_type_number, specimen_signature } = r;

      const sigBuffer = specimen_signature?.includes(',') ? Buffer.from(specimen_signature.split(',')[1], 'base64') : null;

      await sql.query`
        IF EXISTS (SELECT 1 FROM authorized_representative_details WHERE response_id = ${response_id} AND name_of_employee = ${name_of_employee})
        BEGIN
          UPDATE authorized_representative_details
          SET designation = ${designation || null},
              id_type_number = ${id_type_number || null},
              specimen_signature = ${sigBuffer}
          WHERE response_id = ${response_id} AND name_of_employee = ${name_of_employee}
        END
        ELSE
        BEGIN
          INSERT INTO authorized_representative_details
          (response_id, name_of_employee, designation, id_type_number, specimen_signature)
          VALUES
          (${response_id}, ${name_of_employee || null}, ${designation || null}, ${id_type_number || null}, ${sigBuffer})
        END
      `;
    }

    res.status(200).json({ message: 'Representative details saved/updated' });
  } catch (err) {
    console.error('Error saving representative details:', err);
    res.status(500).json({ error: 'Failed to save representative details' });
  }
});



app.post('/api/saveAuthorizedSignatoryDetails', async (req, res) => {
  const signatories = req.body;

  try {
    await sql.connect(dbConfig);

    for (const s of signatories) {
      const { response_id, name, designation, signature } = s;
      const sigBuffer = signature?.includes(',') ? Buffer.from(signature.split(',')[1], 'base64') : null;

      await sql.query`
        IF EXISTS (SELECT 1 FROM authorized_signatory_details WHERE response_id = ${response_id} AND name = ${name})
        BEGIN
          UPDATE authorized_signatory_details
          SET designation = ${designation || null},
              signature = ${sigBuffer}
          WHERE response_id = ${response_id} AND name = ${name}
        END
        ELSE
        BEGIN
          INSERT INTO authorized_signatory_details
          (response_id, name, designation, signature)
          VALUES
          (${response_id}, ${name || null}, ${designation || null}, ${sigBuffer})
        END
      `;
    }

    res.status(200).json({ message: 'Authorized signatory details saved/updated' });
  } catch (err) {
    console.error('Error saving authorized signatory details:', err);
    res.status(500).json({ error: 'Failed to save authorized signatory details' });
  }
});




app.post('/api/saveContactPersonDetails', async (req, res) => {
  const data = req.body;
  if (!data.response_id) return res.status(400).json({ error: 'response_id is required' });

  try {
    await sql.connect(dbConfig);

    await sql.query`
      IF EXISTS (SELECT 1 FROM contact_person_details WHERE response_id = ${data.response_id})
      BEGIN
        UPDATE contact_person_details
        SET name = ${data.name || null},
            designation = ${data.designation || null},
            telephone = ${data.telephone || null},
            email = ${data.email || null},
            mobile_number = ${data.mobile_number || null}
        WHERE response_id = ${data.response_id}
      END
      ELSE
      BEGIN
        INSERT INTO contact_person_details
        (response_id, name, designation, telephone, email, mobile_number)
        VALUES
        (${data.response_id}, ${data.name || null}, ${data.designation || null}, ${data.telephone || null}, ${data.email || null}, ${data.mobile_number || null})
      END
    `;

    res.status(200).json({ message: 'Contact person details saved/updated' });
  } catch (err) {
    console.error('Error saving contact person details:', err);
    res.status(500).json({ error: 'Failed to save contact person details' });
  }
});

app.post('/api/saveLocalBankDetails', async (req, res) => {
  const data = req.body;

  try {
    await sql.connect(dbConfig);

    await sql.query`
      INSERT INTO local_bank_details (
        response_id, iban_number, bank_name, branch_name
      ) VALUES (
        ${data.response_id}, ${data.iban_number}, ${data.bank_name}, ${data.branch_name}
      )
    `;

    res.status(200).json({ message: 'Local bank details saved' });
  } catch (err) {
    console.error('Error saving local bank details:', err);
    res.status(500).json({ error: 'Failed to save local bank details' });
  }
});


app.post('/api/saveAuthorizedSignCompanyStamp', async (req, res) => {
  const { response_id, name, designation, signature, company_stamp } = req.body;

  if (!response_id) return res.status(400).json({ error: 'response_id is required' });

  try {
    const pool = await sql.connect(dbConfig);

    // Decode signature
    const sigBuffer = signature?.includes(',') ? Buffer.from(signature.split(',')[1], 'base64') : null;
    const stampBuffer = company_stamp?.includes(',') ? Buffer.from(company_stamp.split(',')[1], 'base64') : null;

    await pool.request()
      .input('response_id', sql.Int, response_id)
      .input('name', sql.NVarChar(255), name || null)
      .input('designation', sql.NVarChar(255), designation || null)
      .input('signature', sql.VarBinary(sql.MAX), sigBuffer)
      .input('company_stamp', sql.VarBinary(sql.MAX), stampBuffer)
      .query(`
        IF EXISTS (SELECT 1 FROM authorized_sign_company_stamp WHERE response_id = @response_id)
        BEGIN
          UPDATE authorized_sign_company_stamp
          SET name = @name,
              designation = @designation,
              signature = @signature,
              company_stamp = @company_stamp
          WHERE response_id = @response_id
        END
        ELSE
        BEGIN
          INSERT INTO authorized_sign_company_stamp
          (response_id, name, designation, signature, company_stamp)
          VALUES (@response_id, @name, @designation, @signature, @company_stamp)
        END
      `);

    res.status(200).json({ success: true, response_id });
  } catch (err) {
    console.error('Error saving authorized sign/company stamp:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});


// Save WPS Customer Details
app.post('/api/saveWpsCustomerDetails', async (req, res) => {
  const { response_id, no_of_employees, aggregate_salary } = req.body;
  if (!response_id) return res.status(400).json({ error: 'response_id is required' });

  try {
    await sql.connect(dbConfig);

    await sql.query`
      IF EXISTS (SELECT 1 FROM total_wps_customers WHERE response_id = ${response_id})
      BEGIN
        UPDATE total_wps_customers
        SET no_of_employees = ${no_of_employees || null},
            aggregate_salary = ${aggregate_salary || null}
        WHERE response_id = ${response_id}
      END
      ELSE
      BEGIN
        INSERT INTO total_wps_customers (response_id, no_of_employees, aggregate_salary)
        VALUES (${response_id}, ${no_of_employees || null}, ${aggregate_salary || null})
      END
    `;

    res.status(200).json({ message: 'WPS customer details saved/updated', response_id });
  } catch (err) {
    console.error('Error saving WPS customer details:', err);
    res.status(500).json({ error: 'Failed to save WPS customer details' });
  }
});



// Save Annual WPS Activity
app.post('/api/saveAnnualWpsActivity', async (req, res) => {
  const d = req.body;
  if (!d.response_id) return res.status(400).json({ error: 'response_id is required' });

  try {
    await sql.connect(dbConfig);

    await sql.query`
      IF EXISTS (SELECT 1 FROM annual_activity_wps_amount WHERE response_id = ${d.response_id})
      BEGIN
        UPDATE annual_activity_wps_amount
        SET
          no_of_transactions = ${d.no_of_transactions || null},
          trans_upto_100k = ${d.trans_upto_100k || null},
          trans_101k_to_500k = ${d.trans_101k_to_500k || null},
          trans_501k_to_1m = ${d.trans_501k_to_1m || null},
          trans_1m_to_1_5m = ${d.trans_1m_to_1_5m || null},
          trans_above_1_5m = ${d.trans_above_1_5m || null}
        WHERE response_id = ${d.response_id}
      END
      ELSE
      BEGIN
        INSERT INTO annual_activity_wps_amount
        (response_id, no_of_transactions, trans_upto_100k, trans_101k_to_500k, trans_501k_to_1m, trans_1m_to_1_5m, trans_above_1_5m)
        VALUES
        (${d.response_id}, ${d.no_of_transactions || null}, ${d.trans_upto_100k || null}, ${d.trans_101k_to_500k || null},
         ${d.trans_501k_to_1m || null}, ${d.trans_1m_to_1_5m || null}, ${d.trans_above_1_5m || null})
      END
    `;

    res.status(200).json({ message: 'Annual WPS activity saved/updated', response_id: d.response_id });
  } catch (err) {
    console.error('Error saving WPS activity:', err);
    res.status(500).json({ error: 'Failed to save WPS activity' });
  }
});



// Save Annual VAT Activity
app.post('/api/saveAnnualVatActivity', async (req, res) => {
  const d = req.body;
  if (!d.response_id) return res.status(400).json({ error: 'response_id is required' });

  try {
    await sql.connect(dbConfig);

    await sql.query`
      IF EXISTS (SELECT 1 FROM annual_activity_vat_amount WHERE response_id = ${d.response_id})
      BEGIN
        UPDATE annual_activity_vat_amount
        SET
          no_of_transactions = ${d.no_of_transactions || null},
          trans_upto_100k = ${d.trans_upto_100k || null},
          trans_101k_to_500k = ${d.trans_101k_to_500k || null},
          trans_501k_to_1m = ${d.trans_501k_to_1m || null},
          trans_1m_to_1_5m = ${d.trans_1m_to_1_5m || null},
          trans_above_1_5m = ${d.trans_above_1_5m || null}
        WHERE response_id = ${d.response_id}
      END
      ELSE
      BEGIN
        INSERT INTO annual_activity_vat_amount
        (response_id, no_of_transactions, trans_upto_100k, trans_101k_to_500k, trans_501k_to_1m, trans_1m_to_1_5m, trans_above_1_5m)
        VALUES
        (${d.response_id}, ${d.no_of_transactions || null}, ${d.trans_upto_100k || null}, ${d.trans_101k_to_500k || null},
         ${d.trans_501k_to_1m || null}, ${d.trans_1m_to_1_5m || null}, ${d.trans_above_1_5m || null})
      END
    `;

    res.status(200).json({ message: 'Annual VAT activity saved/updated', response_id: d.response_id });
  } catch (err) {
    console.error('Error saving VAT activity:', err);
    res.status(500).json({ error: 'Failed to save VAT activity' });
  }
});


app.post('/api/saveQuestionnaireSignature', async (req, res) => {
  const { name, designation, signatureBase6, companyStampBase64 } = req.body;

  try {
    const pool = await getPool();

    const idResult = await pool.request()
      .query(`SELECT MAX(response_id) AS latestId FROM corporate_customer_details`);
    const latestResponseId = idResult.recordset[0].latestId;

    if (!latestResponseId) {
      return res.status(400).json({ error: 'No responses found. Save responses first.' });
    }

    // Convert Base64 to Buffer safely
    let sigBuffer = null;
    if (signatureBase6) {
      try {
        sigBuffer = Buffer.from(signatureBase6.replace(/^data:image\/\w+;base64,/, ""), 'base64');
      } catch {
        console.warn('Invalid signature format, storing as NULL');
      }
    }

    let stampBuffer = null;
    if (companyStampBase64) {
      try {
        stampBuffer = Buffer.from(companyStampBase64.replace(/^data:image\/\w+;base64,/, ""), 'base64');
      } catch {
        console.warn('Invalid company stamp format, storing as NULL');
      }
    } else {
      console.warn(`Company stamp missing for response_id ${latestResponseId}`);
    }

    await pool.request()
      .input('response_id', sql.Int, latestResponseId)
      .input('name', sql.VarChar(100), name || null)
      .input('designation', sql.VarChar(50), designation || null)
      .input('signature', sql.VarBinary(sql.MAX), sigBuffer)
      .input('company_stamp_signature', sql.VarBinary(sql.MAX), stampBuffer)
      .query(`
        IF EXISTS (SELECT 1 FROM questionnaire_signature WHERE response_id = @response_id)
        BEGIN
          UPDATE questionnaire_signature
          SET
            name = @name,
            designation = @designation,
            signature = @signature,
            company_stamp_signature = @company_stamp_signature
          WHERE response_id = @response_id
        END
        ELSE
        BEGIN
          INSERT INTO questionnaire_signature
          (response_id, name, designation, signature, company_stamp_signature)
          VALUES
          (@response_id, @name, @designation, @signature, @company_stamp_signature)
        END
      `);

    return res.json({ success: true, response_id: latestResponseId });
  } catch (err) {
    console.error('Error saving questionnaire signature:', err);
    return res.status(500).json({ error: err.message });
  }
});


app.post('/api/saveSiteVisitReview', async (req, res) => {
  const d = req.body;

  try {
    await sql.connect(dbConfig);

    const {
      response_id,
      company_name,
      site_visited_by,
      date_of_visit,
      time_of_visit,
      interviewed_official,
      next_site_visit_date,
      no_of_employees,
      no_of_photographs
    } = d;

    if (!response_id) return res.status(400).json({ error: 'response_id is required' });

    const numEmployees = no_of_employees !== undefined ? parseInt(no_of_employees, 10) : null;
    const numPhotos = no_of_photographs !== undefined ? parseInt(no_of_photographs, 10) : null;

    await sql.query`
      IF EXISTS (SELECT 1 FROM site_visit_review WHERE response_id = ${response_id})
      BEGIN
        UPDATE site_visit_review
        SET
          company_name = ${company_name || null},
          site_visited_by = ${site_visited_by || null},
          date_of_visit = ${date_of_visit || null},
          time_of_visit = ${time_of_visit || null},
          interviewed_official = ${interviewed_official || null},
          next_site_visit_date = ${next_site_visit_date || null},
          no_of_employees = ${numEmployees},
          no_of_photographs = ${numPhotos}
        WHERE response_id = ${response_id}
      END
      ELSE
      BEGIN
        INSERT INTO site_visit_review (
          response_id, company_name, site_visited_by, date_of_visit, time_of_visit,
          interviewed_official, next_site_visit_date, no_of_employees, no_of_photographs
        )
        VALUES (
          ${response_id}, ${company_name || null}, ${site_visited_by || null}, ${date_of_visit || null}, ${time_of_visit || null},
          ${interviewed_official || null}, ${next_site_visit_date || null}, ${numEmployees}, ${numPhotos}
        )
      END
    `;

    res.status(200).json({ message: 'Site visit review saved/updated', response_id });
  } catch (err) {
    console.error('Error saving site visit review:', err);
    res.status(500).json({ error: 'Failed to save site visit review' });
  }
});


app.post('/api/saveWarehouseAndFindings', async (req, res) => {
  const { response_id, warehouse_details, findings_details } = req.body;

  if (!response_id) return res.status(400).json({ error: 'response_id is required' });

  try {
    const pool = await getPool();

    // Warehouse Details Upsert
    await pool.request()
      .input('response_id', sql.Int, response_id)
      .input('details', sql.NVarChar, warehouse_details || null)
      .query(`
        IF EXISTS (SELECT 1 FROM warehouse_details WHERE response_id = @response_id)
        BEGIN
          UPDATE warehouse_details
          SET details = @details
          WHERE response_id = @response_id
        END
        ELSE
        BEGIN
          INSERT INTO warehouse_details (response_id, details)
          VALUES (@response_id, @details)
        END
      `);

    // Findings Details Upsert
    await pool.request()
      .input('response_id', sql.Int, response_id)
      .input('details', sql.NVarChar, findings_details || null)
      .query(`
        IF EXISTS (SELECT 1 FROM detailed_findings WHERE response_id = @response_id)
        BEGIN
          UPDATE detailed_findings
          SET details = @details
          WHERE response_id = @response_id
        END
        ELSE
        BEGIN
          INSERT INTO detailed_findings (response_id, details)
          VALUES (@response_id, @details)
        END
      `);

    res.status(200).json({ message: 'Warehouse and findings saved/updated', response_id });
  } catch (err) {
    console.error('Error saving warehouse/findings:', err);
    res.status(500).json({ error: 'Failed to save warehouse and findings' });
  }
});

app.post('/api/saveSiteVisitSignatures', async (req, res) => {
  const { response_id, visited_by_name, name_signature, area_manager_name, area_manager_signature } = req.body;

  if (!response_id) return res.status(400).json({ error: 'response_id is required' });

  try {
    await sql.connect(dbConfig);

    const request = new sql.Request();
    request.input('response_id', sql.Int, response_id);
    request.input('visited_by_name', sql.VarChar(100), visited_by_name || null);
    request.input('name_signature', sql.VarBinary(sql.MAX), name_signature ? Buffer.from(name_signature.split(',')[1], 'base64') : null);
    request.input('area_manager_name', sql.VarChar(100), area_manager_name || null);
    request.input('area_manager_signature', sql.VarBinary(sql.MAX), area_manager_signature ? Buffer.from(area_manager_signature.split(',')[1], 'base64') : null);

    await request.query(`
      IF EXISTS (SELECT 1 FROM site_visit_report_signatures WHERE response_id = @response_id)
      BEGIN
        UPDATE site_visit_report_signatures
        SET
          visited_by_name = @visited_by_name,
          name_signature = @name_signature,
          area_manager_name = @area_manager_name,
          area_manager_signature = @area_manager_signature
        WHERE response_id = @response_id
      END
      ELSE
      BEGIN
        INSERT INTO site_visit_report_signatures
        (response_id, visited_by_name, name_signature, area_manager_name, area_manager_signature)
        VALUES
        (@response_id, @visited_by_name, @name_signature, @area_manager_name, @area_manager_signature)
      END
    `);

    res.status(200).json({ success: true, response_id });
  } catch (err) {
    console.error('Error saving site visit signatures:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});


app.post('/api/saveDocumentsChecklist', async (req, res) => {
  const {
    response_id,
    registration_documents,
    owners_partners_directors,
    authorized_signatories,
    authorized_representatives,
    other_documents
  } = req.body;

  if (!response_id) return res.status(400).json({ error: 'response_id is required' });

  try {
    const pool = await sql.connect(dbConfig);

    await pool.request()
      .input('response_id', sql.Int, response_id)
      .input('registration_documents', sql.Text, registration_documents || null)
      .input('owners_partners_directors', sql.Text, owners_partners_directors || null)
      .input('authorized_signatories', sql.Text, authorized_signatories || null)
      .input('authorized_representatives', sql.Text, authorized_representatives || null)
      .input('other_documents', sql.Text, other_documents || null)
      .query(`
        IF EXISTS (SELECT 1 FROM documents_checklist WHERE response_id = @response_id)
        BEGIN
          UPDATE documents_checklist
          SET
            registration_documents = @registration_documents,
            owners_partners_directors = @owners_partners_directors,
            authorized_signatories = @authorized_signatories,
            authorized_representatives = @authorized_representatives,
            other_documents = @other_documents
          WHERE response_id = @response_id
        END
        ELSE
        BEGIN
          INSERT INTO documents_checklist
          (response_id, registration_documents, owners_partners_directors, authorized_signatories, authorized_representatives, other_documents)
          VALUES
          (@response_id, @registration_documents, @owners_partners_directors, @authorized_signatories, @authorized_representatives, @other_documents)
        END
      `);

    res.status(200).json({ message: 'Documents checklist saved/updated', response_id });
  } catch (err) {
    console.error('Error saving documents checklist:', err);
    res.status(500).json({ error: 'Failed to save documents checklist' });
  }
});


function base64ToBuffer(base64String) {
  if (!base64String) return null;
  // Remove the "data:image/png;base64," prefix if it exists
  const data = base64String.includes(',') ? base64String.split(',')[1] : base64String;
  return Buffer.from(data, 'base64');
}

// 1️⃣ Save Prepared By Approval
app.post('/api/savePreparedByApproval', async (req, res) => {
  try {
    const { response_id, name, employee_no, designation, department, date, signature } = req.body;

    if (!response_id) {
      return res.status(400).json({ error: 'response_id is required' });
    }

    const pool = await getPool(); // Use your pooled connection

    const signatureBuffer = signature ? base64ToBuffer(signature) : null;

    // Upsert query
    await pool.request()
      .input('response_id', sql.Int, response_id)
      .input('name', sql.VarChar(100), name || null)
      .input('employee_no', sql.VarChar(50), employee_no || null)
      .input('designation', sql.VarChar(50), designation || null)
      .input('department', sql.VarChar(50), department || null)
      .input('date', sql.Date, date || null)
      .input('signature', sql.VarBinary(sql.MAX), signatureBuffer)
      .query(`
        IF EXISTS (SELECT 1 FROM document_checklist_approval_prepared_by WHERE response_id = @response_id)
        BEGIN
          UPDATE document_checklist_approval_prepared_by
          SET name = @name,
              employee_no = @employee_no,
              designation = @designation,
              department = @department,
              date = @date,
              signature = @signature
          WHERE response_id = @response_id
        END
        ELSE
        BEGIN
          INSERT INTO document_checklist_approval_prepared_by
            (response_id, name, employee_no, designation, department, date, signature)
          VALUES
            (@response_id, @name, @employee_no, @designation, @department, @date, @signature)
        END
      `);

    res.json({ success: true });
  } catch (err) {
    console.error('Error saving Prepared By:', err);
    res.status(500).json({ error: err.message });
  }
});



// 2️⃣ Save Reviewed By Approval
// 2️⃣ Save Reviewed By Approval
app.post('/api/saveReviewedByApproval', async (req, res) => {
  try {
    const { response_id, name, employee_no, designation, department, date, signature } = req.body;

    if (!response_id) return res.status(400).json({ error: 'response_id is required' });

    const pool = await sql.connect(dbConfig);
    const signatureBuffer = signature ? base64ToBuffer(signature) : null;

    await pool.request()
      .input('response_id', sql.Int, response_id)
      .input('name', sql.VarChar(100), name || null)
      .input('employee_no', sql.VarChar(50), employee_no || null)
      .input('designation', sql.VarChar(50), designation || null)
      .input('department', sql.VarChar(50), department || null)
      .input('date', sql.Date, date || null)
      .input('signature', sql.VarBinary(sql.MAX), signatureBuffer)
      .query(`
        IF EXISTS (SELECT 1 FROM document_checklist_approval_reviewed_by WHERE response_id = @response_id)
        BEGIN
          UPDATE document_checklist_approval_reviewed_by
          SET name = @name,
              employee_no = @employee_no,
              designation = @designation,
              department = @department,
              date = @date,
              signature = @signature
          WHERE response_id = @response_id
        END
        ELSE
        BEGIN
          INSERT INTO document_checklist_approval_reviewed_by
            (response_id, name, employee_no, designation, department, date, signature)
          VALUES
            (@response_id, @name, @employee_no, @designation, @department, @date, @signature)
        END
      `);

    res.json({ success: true });
  } catch (err) {
    console.error('Error saving Reviewed By:', err);
    res.status(500).json({ error: 'Failed to save Reviewed By approval' });
  }
});



// 3️⃣ Save Verified & Approved By
// 3️⃣ Save Verified & Approved By
app.post('/api/saveVerifiedApprovedBy', async (req, res) => {
  try {
    const { response_id, name, employee_no, designation, department, date, signature } = req.body;

    if (!response_id) return res.status(400).json({ error: 'response_id is required' });

    const pool = await sql.connect(dbConfig);
    const signatureBuffer = signature ? base64ToBuffer(signature) : null;

    await pool.request()
      .input('response_id', sql.Int, response_id)
      .input('name', sql.VarChar(100), name || null)
      .input('employee_no', sql.VarChar(50), employee_no || null)
      .input('designation', sql.VarChar(50), designation || null)
      .input('department', sql.VarChar(50), department || null)
      .input('date', sql.Date, date || null)
      .input('signature', sql.VarBinary(sql.MAX), signatureBuffer)
      .query(`
        IF EXISTS (SELECT 1 FROM document_checklist_approval_verified_approved_by WHERE response_id = @response_id)
        BEGIN
          UPDATE document_checklist_approval_verified_approved_by
          SET name = @name,
              employee_no = @employee_no,
              designation = @designation,
              department = @department,
              date = @date,
              signature = @signature
          WHERE response_id = @response_id
        END
        ELSE
        BEGIN
          INSERT INTO document_checklist_approval_verified_approved_by
            (response_id, name, employee_no, designation, department, date, signature)
          VALUES
            (@response_id, @name, @employee_no, @designation, @department, @date, @signature)
        END
      `);

    res.json({ success: true });
  } catch (err) {
    console.error('Error saving Verified & Approved By:', err);
    res.status(500).json({ error: 'Failed to save Verified & Approved By' });
  }
});

app.post('/api/saveFollowupCallReport', async (req, res) => {
  const { rows } = req.body;

  if (!rows || !rows.length) {
    return res.status(400).json({ error: 'No follow-up data' });
  }

  try {
    const pool = await sql.connect(dbConfig);

    for (const row of rows) {
      const { response_id, date, details, visiting_officer_signature } = row;

      // Skip if response_id is missing
      if (!response_id) continue;

      // Skip if all other fields are empty/null
      const allOtherFieldsEmpty =
        !date && !details && (!visiting_officer_signature || visiting_officer_signature === '');

      if (allOtherFieldsEmpty) {
        console.log(`Skipping empty row for response_id ${response_id}`);
        continue;
      }

      const signatureBuffer = visiting_officer_signature
        ? Buffer.from(visiting_officer_signature.split(',')[1], 'base64')
        : null;

      // Upsert query
      await pool.request()
        .input('response_id', sql.Int, response_id)
        .input('date', sql.Date, date || null)
        .input('details', sql.Text, details || null)
        .input('visiting_officer_signature', sql.VarBinary(sql.MAX), signatureBuffer)
        .query(`
          IF EXISTS (SELECT 1 FROM follow_up_call_report WHERE response_id = @response_id)
          BEGIN
            UPDATE follow_up_call_report
            SET date = @date,
                details = @details,
                visiting_officer_signature = @visiting_officer_signature
            WHERE response_id = @response_id
          END
          ELSE
          BEGIN
            INSERT INTO follow_up_call_report
              (response_id, date, details, visiting_officer_signature)
            VALUES
              (@response_id, @date, @details, @visiting_officer_signature)
          END
        `);
    }

    res.status(200).json({ success: true });
  } catch (err) {
    console.error('Error saving follow-up report:', err);
    res.status(500).json({ error: 'Failed to save follow-up report' });
  }
});

// Helper function
function base64ToBuffer(dataURL) {
  if (!dataURL) return null;
  // Strip "data:image/png;base64," if it exists
  const base64 = dataURL.includes(',') ? dataURL.split(',')[1] : dataURL;
  return Buffer.from(base64, 'base64');
}

// Save Risk Score
app.post('/api/saveRiskScore', async (req, res) => {
  const { response_id, risk } = req.body;

  if (!response_id || !risk) {
    return res.status(400).json({ success: false, error: 'Missing response_id or risk' });
  }

  try {
    await sql.connect(dbConfig);

    await sql.query`
      IF EXISTS (SELECT 1 FROM risk_score WHERE response_id = ${response_id})
      BEGIN
        UPDATE risk_score
        SET risk = ${risk}
        WHERE response_id = ${response_id}
      END
      ELSE
      BEGIN
        INSERT INTO risk_score (response_id, risk)
        VALUES (${response_id}, ${risk})
      END
    `;

    res.json({ success: true, response_id });
  } catch (err) {
    console.error('Error saving risk score:', err);
    res.status(500).json({ success: false, error: 'Database error' });
  }
});


app.post('/api/saveFinalApprovalCCO', async (req, res) => {
  const { response_id, name, date, signature, status } = req.body;

  try {
    await sql.connect(dbConfig);

    if (!response_id) {
      return res.status(400).json({ error: 'Missing response_id from request' });
    }

    const sigBuffer = signature ? Buffer.from(signature.split(',')[1], 'base64') : null;

    await sql.query`
      IF EXISTS (SELECT 1 FROM final_approval_cco WHERE response_id = ${response_id})
      BEGIN
        UPDATE final_approval_cco
        SET name = ${name || null},
            date = ${date || null},
            signature = ${sigBuffer},
            status = ${status || null}
        WHERE response_id = ${response_id}
      END
      ELSE
      BEGIN
        INSERT INTO final_approval_cco (response_id, name, date, signature, status)
        VALUES (${response_id}, ${name || null}, ${date || null}, ${sigBuffer}, ${status || null})
      END
    `;

    res.status(200).json({ message: 'Final Approval CCO saved/updated', response_id });
  } catch (err) {
    console.error('Error saving Final Approval CCO:', err);
    res.status(500).json({ error: 'Failed to save Final Approval CCO' });
  }
});


app.post('/api/saveFinalApprovalManager', async (req, res) => {
  const { response_id, name, date, signature, status } = req.body;

  try {
    await sql.connect(dbConfig);

    if (!response_id) {
      return res.status(400).json({ error: 'Missing response_id from request' });
    }

    const sigBuffer = signature ? Buffer.from(signature.split(',')[1], 'base64') : null;

    await sql.query`
      IF EXISTS (SELECT 1 FROM final_approval_manager WHERE response_id = ${response_id})
      BEGIN
        UPDATE final_approval_manager
        SET name = ${name || null},
            date = ${date || null},
            signature = ${sigBuffer},
            status = ${status || null}
        WHERE response_id = ${response_id}
      END
      ELSE
      BEGIN
        INSERT INTO final_approval_manager (response_id, name, date, signature, status)
        VALUES (${response_id}, ${name || null}, ${date || null}, ${sigBuffer}, ${status || null})
      END
    `;

    res.status(200).json({ message: 'Final Approval Manager saved/updated', response_id });
  } catch (err) {
    console.error('Error saving Final Approval Manager:', err);
    res.status(500).json({ error: 'Failed to save Final Approval Manager' });
  }
});











// Endpoint to get corporate customer details
app.get('/api/corporate-customers', async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request().query('SELECT response_id, company_name FROM corporate_customer_details ORDER BY response_id');
    res.json(result.recordset); // send the rows as JSON
  } catch (err) {
    console.error(err);
    res.status(500).send('Database error');
  }
});


app.get('/api/corporate-customer/:response_id', async (req, res) => {
  const responseId = req.params.response_id;
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('response_id', sql.Int, responseId)
      .query('SELECT * FROM corporate_customer_details WHERE response_id = @response_id');

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    res.json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});


// GET registered physical address by response_id
app.get('/api/physical-address/:response_id', async (req, res) => {
  const responseId = req.params.response_id;

  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('response_id', sql.Int, responseId)
      .query('SELECT * FROM registered_physical_address WHERE response_id = @response_id');

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Address not found' });
    }

    res.json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});


// GET Incorporation / Establishment Details by response_id
app.get('/api/incorporation-details/:response_id', async (req, res) => {
  const responseId = req.params.response_id;

  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('response_id', sql.Int, responseId)
      .query(`
        SELECT response_id, license_no, place_of_issue, expiry_date,
               date_of_incorporation, issuing_authority,
               vat_registration_no, mol_freezone_no, years_in_business
        FROM incorporation_establishment_details
        WHERE response_id = @response_id
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Incorporation details not found' });
    }

    res.json(result.recordset[0]);
  } catch (err) {
    console.error("DB Error (incorporation-details):", err.message);
    res.status(500).json({ error: 'Server error while fetching incorporation details' });
  }
});


// GET Ownership Details by response_id
app.get('/api/ownership-details/:response_id', async (req, res) => {
  const responseId = req.params.response_id;

  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('response_id', sql.Int, responseId)
      .query(`
        SELECT response_id, name_of_owner, ownership_status,
               nationality, id_type_number, share_percentage
        FROM Ownership_Details
        WHERE response_id = @response_id
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Ownership details not found' });
    }

    res.json(result.recordset);
  } catch (err) {
    console.error("DB Error (ownership-details):", err.message);
    res.status(500).json({ error: 'Server error while fetching ownership details' });
  }
});






// --- 6. Get authorized representative details (multiple rows with VARBINARY signature) ---
app.get('/api/authorized-representatives/:response_id', async (req, res) => {
  const { response_id } = req.params;
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('response_id', sql.Int, response_id)
      .query(`
        SELECT name_of_employee, designation, id_type_number, specimen_signature
        FROM authorized_representative_details
        WHERE response_id = @response_id
      `);
    res.json(result.recordset || []);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch authorized representatives' });
  }
});



// GET authorized signatory details by response_id
app.get('/api/authorized-signatory/:responseId', async (req, res) => {
    const { responseId } = req.params;

    try {
        const pool = await sql.connect(dbConfig);
        const result = await pool.request()
            .input('response_id', sql.Int, responseId)
            .query('SELECT * FROM authorized_signatory_details WHERE response_id = @response_id');

        res.json(result.recordset);
    } catch (err) {
        console.error('Error fetching authorized signatory details:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});




// GET contact person details by response_id
app.get('/api/contact-person/:responseId', async (req, res) => {
    const { responseId } = req.params;

    try {
        const pool = await sql.connect(dbConfig);
        const result = await pool.request()
            .input('response_id', sql.Int, responseId)
            .query('SELECT * FROM contact_person_details WHERE response_id = @response_id');

        // Assuming one contact person per response_id
        res.json(result.recordset[0] || {});
    } catch (err) {
        console.error('Error fetching contact person details:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});


app.get('/api/local-bank/:responseId', async (req, res) => {
  const { responseId } = req.params;
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('response_id', sql.Int, responseId)
      .query('SELECT * FROM local_bank_details WHERE response_id = @response_id');
    res.json(result.recordset[0] || {});
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});


app.get('/api/authorized-sign/:responseId', async (req, res) => {
  const { responseId } = req.params;

  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('response_id', sql.Int, responseId)
      .query(`
        SELECT response_id, name, designation, signature, company_stamp
        FROM authorized_sign_company_stamp
        WHERE response_id = @response_id
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: "No record found" });
    }

    const row = result.recordset[0];

    // Convert buffers to base64 if they exist
    const signatureBase64 = row.signature
      ? `data:image/png;base64,${row.signature.toString('base64')}`
      : null;

    const stampBase64 = row.company_stamp
      ? `data:image/png;base64,${row.company_stamp.toString('base64')}`
      : null;

    res.json({
      response_id: row.response_id,
      name: row.name,
      designation: row.designation,
      signature: signatureBase64,
      company_stamp: stampBase64
    });

  } catch (err) {
    console.error("Error fetching signatory:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// GET /api/getAMLAnswers/:responseId
app.get('/api/getAMLQuestionsWithAnswers/:responseId', async (req, res) => {
  const { responseId } = req.params;

  try {
    await sql.connect(dbConfig);

    const query = `
      SELECT q.question_id, q.question_text, qr.response_text
      FROM Questions q
      LEFT JOIN question_response qr
        ON q.question_id = qr.question_id AND qr.response_id = @responseId
    `;

    const request = new sql.Request();
    request.input('responseId', sql.Int, responseId);
    const result = await request.query(query);

    const questionsWithAnswers = result.recordset.map(row => ({
      id: row.question_id,
      text: row.question_text,
      answer: row.response_text || null
    }));

    res.json(questionsWithAnswers);

  } catch (err) {
    console.error('Database error:', err);
    res.status(500).json({ error: 'Failed to fetch questions with answers' });
  }
});


// API route to get all total_wps_customers
app.get('/api/total-wps-customers', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query('SELECT * FROM total_wps_customers');
    res.json(result.recordset); // send JSON to frontend
  } catch (err) {
    console.error('SQL error', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});


// API route to get annual WPS and VAT data
app.get('/api/annual-activity', async (req, res) => {
  try {
    const pool = await getPool();

    // Fetch data from both tables
    const wpsResult = await pool.request().query('SELECT * FROM annual_activity_wps_amount');
    const vatResult = await pool.request().query('SELECT * FROM annual_activity_vat_amount');

    // Return combined JSON
    res.json({
      wps: wpsResult.recordset,
      vat: vatResult.recordset
    });
  } catch (err) {
    console.error('SQL error', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});


// API to fetch record by response_id
// API to fetch record by response_id
app.get('/api/qresponse/:id', async (req, res) => {
    const responseId = req.params.id;

    try {
        let pool = await sql.connect(dbConfig);
        let result = await pool.request()
            .input('responseId', sql.Int, responseId)
            .query('SELECT * FROM questionnaire_signature WHERE response_id = @responseId');

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: 'Record not found' });
        }

        const record = result.recordset[0];

        // Convert binary signature to base64 for frontend
        if (record.signature) {
            record.signatureBase64 = Buffer.from(record.signature).toString('base64');
        }

        if (record.company_stamp_signature) {
            record.companyStampBase64 = Buffer.from(record.company_stamp_signature).toString('base64');
        }

        res.json(record);

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});





// API to get site visit details by response_id
app.get("/api/site-visit/:id", async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool
      .request()
      .input("response_id", sql.Int, req.params.id)
      .query("SELECT * FROM site_visit_review WHERE response_id = @response_id");

    if (result.recordset.length > 0) {
      res.json(result.recordset[0]);
    } else {
      res.status(404).json({ message: "No record found" });
    }
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "Database error" });
  }
});


app.get("/api/warehouse/:id", async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool
      .request()
      .input("response_id", sql.Int, req.params.id)
      .query("SELECT * FROM warehouse_details WHERE response_id = @response_id");

    if (result.recordset.length > 0) {
      res.json(result.recordset[0]);
    } else {
      res.status(404).json({ message: "No record found" });
    }
  } catch (err) {
    console.error("DB error:", err.message);
    res.status(500).json({ error: err.message });
  }
});



app.get("/api/findings/:id", async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool
      .request()
      .input("response_id", sql.Int, req.params.id)
      .query("SELECT * FROM detailed_findings WHERE response_id = @response_id");

    if (result.recordset.length > 0) {
      res.json(result.recordset[0]);
    } else {
      res.status(404).json({ message: "No record found" });
    }
  } catch (err) {
    console.error("DB error:", err.message);
    res.status(500).json({ error: err.message });
  }
});


app.get('/api/documents_checklist/:responseId', async (req, res) => {
  try {
    const responseId = parseInt(req.params.responseId);

    const pool = await getPool(); // Use your MSSQL pool
    const result = await pool
      .request()
      .input('response_id', sql.Int, responseId)
      .query('SELECT * FROM documents_checklist WHERE response_id = @response_id');

    if (result.recordset.length > 0) {
      res.json(result.recordset[0]); // Send the first record
    } else {
      res.status(404).json({ message: 'No record found' });
    }
  } catch (err) {
    console.error('Database fetch error:', err.message);
    res.status(500).json({ error: err.message });
  }
});


app.get('/api/risk_score/:responseId', async (req, res) => {
  try {
    const responseId = parseInt(req.params.responseId);
    const pool = await getPool();

    const result = await pool
      .request()
      .input('response_id', sql.Int, responseId)
      .query('SELECT * FROM risk_score WHERE response_id = @response_id');

    if (result.recordset.length > 0) {
      res.json(result.recordset[0]); // return single object
    } else {
      res.status(404).json({ message: 'No record found' });
    }
  } catch (err) {
    console.error('Database fetch error:', err.message);
    res.status(500).json({ error: err.message });
  }
});



app.get('/api/finalApproval/:responseId', async (req, res) => {
  try {
    const responseId = parseInt(req.params.responseId);
    const pool = await getPool();

    const result = await pool
      .request()
      .input('response_id', sql.Int, responseId)
      .query('SELECT name, date, signature, status FROM final_approval_cco WHERE response_id = @response_id');

    if (result.recordset.length > 0) {
      const record = result.recordset[0];

      // Convert signature to Base64 on server side
      let signatureBase64 = null;
      if (record.signature) {
        signatureBase64 = record.signature.toString('base64');
      }

      res.json({
        name: record.name,
        date: record.date,
        status: record.status,
        signature: signatureBase64
      });
    } else {
      res.status(404).json({ message: 'No record found' });
    }
  } catch (err) {
    console.error('Database fetch error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/finalApprovalMIC/:responseId', async (req, res) => {
  try {
    const responseId = parseInt(req.params.responseId);
    const pool = await getPool();

    const result = await pool
      .request()
      .input('response_id', sql.Int, responseId)
      .query('SELECT name, date, signature, status FROM final_approval_manager WHERE response_id = @response_id');

    if (result.recordset.length > 0) {
      const record = result.recordset[0];

      let signatureBase64 = null;
      if (record.signature) {
        signatureBase64 = record.signature.toString('base64'); // Convert binary signature to Base64
      }

      res.json({
        name: record.name,
        date: record.date,
        status: record.status,
        signature: signatureBase64
      });
    } else {
      res.status(404).json({ message: 'No record found' });
    }
  } catch (err) {
    console.error('Database fetch error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/questionnaire_signature/:responseId', async (req, res) => {
  try {
    const responseId = parseInt(req.params.responseId);
    const pool = await getPool();

    const result = await pool
      .request()
      .input('response_id', sql.Int, responseId)
      .query('SELECT name, designation, company_stamp_signature, signature FROM questionnaire_signature WHERE response_id = @response_id');

    if (result.recordset.length > 0) {
      const record = result.recordset[0];

      let signatureBase64 = null;
      let stampBase64 = null;

      if (record.signature) {
        signatureBase64 = record.signature.toString('base64');
      }

      if (record.company_stamp_signature) { // <-- corrected field name
        stampBase64 = record.company_stamp_signature.toString('base64');
      }

      res.json({
        name: record.name,
        designation: record.designation,
        signature: signatureBase64,
        companyStamp: stampBase64
      });
    } else {
      res.status(404).json({ message: 'No record found' });
    }

  } catch (err) {
    console.error('Database fetch error:', err.message);
    res.status(500).json({ error: err.message });
  }
});



app.get('/api/site_signature/:responseId', async (req, res) => {
  try {
    const responseId = parseInt(req.params.responseId);
    const pool = await getPool();

    const result = await pool
      .request()
      .input('response_id', sql.Int, responseId)
      .query(`
        SELECT visited_by_name, name_signature, area_manager_name, area_manager_signature
        FROM site_visit_report_signatures
        WHERE response_id = @response_id
      `);

    if (result.recordset.length > 0) {
      const record = result.recordset[0];

      res.json({
        visitedBy: record.visited_by_name,
        nameSignature: record.name_signature ? record.name_signature.toString('base64') : null,
        areaManager: record.area_manager_name,
        areaManagerSignature: record.area_manager_signature ? record.area_manager_signature.toString('base64') : null
      });
    } else {
      res.status(404).json({ message: 'No record found' });
    }

  } catch (err) {
    console.error('Database fetch error:', err.message);
    res.status(500).json({ error: err.message });
  }
});






app.get('/api/responses/:responseId', async (req, res) => {
  const responseId = parseInt(req.params.responseId, 10);

  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('responseId', sql.Int, responseId)
      .query(`SELECT response_id, question_id, response_text FROM  question_response WHERE response_id = @responseId`);

    res.json(result.recordset);
  } catch (err) {
    console.error('Database error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// API to fetch follow-up by response_id
app.get("/api/followup/:id", async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input("id", sql.Int, req.params.id)
      .query("SELECT response_id, date, details, visiting_officer_signature FROM follow_up_call_report WHERE response_id = @id");

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: "No record found" });
    }

    const rows = result.recordset.map(row => ({
      response_id: row.response_id,
      date: row.date,
      details: row.details,
      visiting_officer_signature: row.visiting_officer_signature
        ? 'data:image/png;base64,' + Buffer.from(row.visiting_officer_signature).toString('base64')
        : null
    }));

    res.json(rows);
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).send("Server Error");
  }
});



app.get("/api/preparedby/:responseId", async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input("response_id", sql.Int, req.params.responseId)
      .query(`
        SELECT response_id, name, employee_no, designation, department, date, signature
        FROM document_checklist_approval_prepared_by
        WHERE response_id = @response_id
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: "No record found" });
    }

    const row = result.recordset[0];
    let signatureBase64 = null;
    if (row.signature) {
      signatureBase64 = `data:image/png;base64,${Buffer.from(row.signature).toString("base64")}`;
    }

    res.json({
      response_id: row.response_id,
      name: row.name,
      employee_no: row.employee_no,
      designation: row.designation,
      department: row.department,
      date: row.date,
      signature: signatureBase64,
    });
  } catch (err) {
    console.error("Error fetching response:", err);
    res.status(500).json({ error: "Server error" });
  }
});



app.get("/api/reviewedby/:responseId", async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input("response_id", sql.Int, req.params.responseId)
      .query(`
        SELECT response_id, name, employee_no, designation, department, date, signature
        FROM document_checklist_approval_reviewed_by
        WHERE response_id = @response_id
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: "No Reviewed By record found" });
    }

    const row = result.recordset[0];

    let signatureBase64 = null;
    if (row.signature) {
      signatureBase64 = `data:image/png;base64,${Buffer.from(row.signature).toString("base64")}`;
    }

    res.json({
      response_id: row.response_id,
      name: row.name,
      employee_no: row.employee_no,
      designation: row.designation,
      department: row.department,
      date: row.date,
      signature: signatureBase64,
    });
  } catch (err) {
    console.error("Error fetching Reviewed By:", err);
    res.status(500).json({ error: "Server error" });
  }
});


app.get('/api/verifiedApprovedBy/:responseId', async (req, res) => {
  try {
    const responseId = parseInt(req.params.responseId);
    const pool = await sql.connect(dbConfig);

    const result = await pool.request()
      .input("response_id", sql.Int, responseId)
      .query(`
        SELECT response_id, name, employee_no, designation, department, date, signature
        FROM document_checklist_approval_verified_approved_by
        WHERE response_id = @response_id
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: "No record found" });
    }

    const record = result.recordset[0];
    let signatureBase64 = null;

    if (record.signature) {
      signatureBase64 = Buffer.from(record.signature).toString("base64");
      signatureBase64 = `data:image/png;base64,${signatureBase64}`;
    }

    res.json({ ...record, signature: signatureBase64 });
  } catch (err) {
    console.error("Error fetching VerifiedApprovedBy:", err);
    res.status(500).json({ error: "Server error" });
  }
});






// 1️⃣ Corporate customers (generic for all folders)
app.get('/api/customers', async (req, res) => {
  try {
    let pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .query('SELECT * FROM corporate_customers');
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 2️⃣ Prepared_by (BIC, Area Manager Pending)
app.get('/api/document-checklist/:responseId', async (req, res) => {
  try {
    const { responseId } = req.params;
    let pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('responseId', sql.Int, responseId)
      .query('SELECT * FROM document_checklist_approval_prepared_by WHERE response_id = @responseId');
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 3️⃣ Reviewed_by (Area Manager Approved)
app.get('/api/document-checklist-reviewed/:responseId', async (req, res) => {
  try {
    const { responseId } = req.params;
    let pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('responseId', sql.Int, responseId)
      .query('SELECT * FROM document_checklist_approval_reviewed_by WHERE response_id = @responseId');
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 4️⃣ Verified Approved_by (CCO Approved & MIC Pending check)
app.get('/api/document-checklist-verified/:responseId', async (req, res) => {
  try {
    const { responseId } = req.params;
    let pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('responseId', sql.Int, responseId)
      .query('SELECT * FROM document_checklist_approval_verified_approved_by WHERE response_id = @responseId AND name IS NOT NULL AND name <> \'\'');
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 5️⃣ Final approval manager (MIC Approved)
app.get('/api/final-approval-manager/:responseId', async (req, res) => {
  try {
    const { responseId } = req.params;
    let pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('responseId', sql.Int, responseId)
      .query('SELECT * FROM final_approval_manager WHERE response_id = @responseId AND name IS NOT NULL AND name <> \'\'');
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 6️⃣ Final approval CCO (MIC Pending)
app.get('/api/final-approval-cco/:responseId', async (req, res) => {
  try {
    const { responseId } = req.params;
    let pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('responseId', sql.Int, responseId)
      .query('SELECT * FROM final_approval_cco WHERE response_id = @responseId');
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});


app.get('/api/reports', async (req, res) => {
  try {
    await sql.connect(dbConfig);

    const result = await sql.query`
      SELECT c.response_id, c.company_name
      FROM corporate_customer_details c
      INNER JOIN final_approval_manager f 
        ON c.response_id = f.response_id
      WHERE f.name IS NOT NULL AND LTRIM(RTRIM(f.name)) <> ''
      ORDER BY c.company_name ASC
    `;

    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching reports:', err);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
});

// DELETE company and all related data by response_id
app.delete("/api/reports/:response_id", async (req, res) => {
  const { response_id } = req.params;

  try {
    await sql.connect(dbConfig);

    // Start a transaction
    const transaction = new sql.Transaction();
    await transaction.begin();

    const request = new sql.Request(transaction);

    const tablesToDelete = [
      "question_response",
      "final_approval_manager",
      "final_approval_cco",
      "risk_score",
      "follow_up_call_report",
      "document_checklist_approval_verified_approved_by",
      "document_checklist_approval_reviewed_by",
      "document_checklist_approval_prepared_by",
      "documents_checklist",
      "site_visit_report_signatures",
      "detailed_findings",
      "warehouse_details",
      "site_visit_review",
      "questionnaire_signature",
      "total_wps_customers",
      "annual_activity_vat_amount",
      "annual_activity_wps_amount",
      "authorized_sign_company_stamp",
      "contact_person_details",
      "local_bank_details",
      "authorized_signatory_details",
      "authorized_representative_details",
      "Ownership_Details",
      "registered_physical_address",
      "incorporation_establishment_details",
      "corporate_customer_details"
    ];

    for (let table of tablesToDelete) {
      await request.query(`DELETE FROM ${table} WHERE response_id = ${response_id}`);
    }

    await transaction.commit();

    res.status(200).json({ message: `All data for response_id ${response_id} deleted successfully` });
  } catch (err) {
    console.error("Error deleting company and related data:", err);
    res.status(500).json({ error: "Failed to delete company and related data" });
  }
});


// Use the persistent pool
async function getPool() {
  if (!poolPromise) {
    poolPromise = new sql.ConnectionPool(dbConfig)
      .connect()
      .then(pool => {
        console.log("Connected to SQL Server");
        return pool;
      })
      .catch(err => {
        console.error("Database Connection Failed!", err);
        poolPromise = null;
        throw err;
      });
  }
  return poolPromise;
}

// Endpoint to get corporate customer by response_id
app.get("/api/pdfcorporate-customer", async (req, res) => {
  const responseId = req.query.id;
  if (!responseId) return res.status(400).send("Missing response_id");

  try {
    const pool = await getPool();
    const result = await pool.request()
      .input("responseId", sql.Int, responseId)
      .query("SELECT * FROM corporate_customer_details WHERE response_id = @responseId");

    if (!result.recordset || result.recordset.length === 0) return res.status(404).send("No data found");

    res.json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Database error");
  }
});

// Endpoint to get registered/physical address by response_id
app.get("/api/pdfregistered-address", async (req, res) => {
  const responseId = req.query.id;
  if (!responseId) return res.status(400).send("Missing response_id");

  try {
    const pool = await getPool();
    const result = await pool.request()
      .input("responseId", sql.Int, responseId)
      .query("SELECT * FROM registered_physical_address WHERE response_id = @responseId");

    if (!result.recordset || result.recordset.length === 0) return res.status(404).send("No data found");

    res.json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Database error");
  }
});

// Endpoint to get incorporation / establishment details by response_id
app.get("/api/pdfincorporation-details", async (req, res) => {
  const responseId = req.query.id;
  if (!responseId) return res.status(400).send("Missing response_id");

  try {
    const pool = await getPool();
    const result = await pool.request()
      .input("responseId", sql.Int, responseId)
      .query("SELECT * FROM incorporation_establishment_details WHERE response_id = @responseId");

    if (!result.recordset || result.recordset.length === 0) return res.status(404).send("No data found");

    res.json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Database error");
  }
});

// Endpoint to get ownership details by response_id
app.get("/api/pdfownership-details", async (req, res) => {
  const responseId = req.query.id;
  if (!responseId) return res.status(400).send("Missing response_id");

  try {
    const pool = await getPool();
    const result = await pool.request()
      .input("response_id", sql.Int, responseId)
      .query("SELECT * FROM Ownership_Details WHERE response_id = @response_id");

    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).send("Database error");
  }
});

// Endpoint to get authorized representative details by response_id
app.get("/api/pdfauthorized-representatives", async (req, res) => {
  const responseId = req.query.id;
  if (!responseId) return res.status(400).send("Missing response_id");

  try {
    const pool = await getPool();
    const result = await pool.request()
      .input("response_id", sql.Int, responseId)
      .query("SELECT * FROM authorized_representative_details WHERE response_id = @response_id");

    // Convert VARBINARY specimen_signature to base64
    const dataWithBase64 = result.recordset.map(r => {
      if (r.specimen_signature) {
        r.specimen_signature_base64 = Buffer.from(r.specimen_signature).toString("base64");
      } else {
        r.specimen_signature_base64 = null;
      }
      return r;
    });

    res.json(dataWithBase64);
  } catch (err) {
    console.error(err);
    res.status(500).send("Database error");
  }
});

// GET authorized signatory details
app.get("/api/pdfauthorized-signatory", async (req, res) => {
  const responseId = req.query.id;
  if (!responseId) return res.status(400).send("Missing response_id");

  try {
    const pool = await getPool(); // use persistent pool
    const result = await pool.request()
      .input("response_id", sql.Int, responseId)
      .query("SELECT * FROM authorized_signatory_details WHERE response_id = @response_id");

    // Convert VARBINARY signature to base64
    const dataWithBase64 = result.recordset.map(r => {
      if (r.signature) {
        r.signature_base64 = Buffer.from(r.signature).toString("base64");
      } else {
        r.signature_base64 = null;
      }
      return r;
    });

    res.json(dataWithBase64);
  } catch (err) {
    console.error(err);
    res.status(500).send("Database error");
  }
});


app.get("/api/pdfcontact-person-details", async (req, res) => {
  const responseId = req.query.id;
  if (!responseId) return res.status(400).send("Missing response_id");

  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input("response_id", sql.Int, responseId)
      .query("SELECT * FROM contact_person_details WHERE response_id = @response_id");

    res.json(result.recordset); // can return multiple contact persons if needed
  } catch (err) {
    console.error(err);
    res.status(500).send("Database error");
  }
});

app.get("/api/pdflocal-bank-details", async (req, res) => {
  const responseId = req.query.id;
  if (!responseId) return res.status(400).send("Missing response_id");

  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input("response_id", sql.Int, responseId)
      .query("SELECT * FROM local_bank_details WHERE response_id = @response_id");

    res.json(result.recordset); // can return multiple banks if needed
  } catch (err) {
    console.error(err);
    res.status(500).send("Database error");
  }
});


app.get('/api/pdffauthorized-signatory', async (req, res) => {
    try {
        await sql.connect(dbConfig);

        // Get selected response_id from query parameter
        const responseId = req.query.response_id;
        if (!responseId) return res.status(400).send('Missing response_id');

        // Parameterized query to prevent SQL injection
        const result = await sql.query`
            SELECT name, designation, signature, company_stamp
            FROM authorized_sign_company_stamp
            WHERE response_id = ${responseId}
        `;

        if (result.recordset.length > 0) {
            const record = result.recordset[0];

            res.json({
                name: record.name,
                designation: record.designation,
                signature: record.signature 
                    ? `data:image/png;base64,${record.signature.toString('base64')}` 
                    : null,
                company_stamp: record.company_stamp 
                    ? `data:image/png;base64,${record.company_stamp.toString('base64')}` 
                    : null
            });
        } else {
            res.status(404).send('Record not found');
        }

    } catch (err) {
        console.error(err);
        res.status(500).send('Database error');
    }
});



// GET endpoint to fetch data based on response_id
app.get("/pdfget-wps-data/:id", async (req, res) => {
  try {
    const responseId = req.params.id;
    await sql.connect(dbConfig);
    const result = await sql.query`SELECT no_of_employees, aggregate_salary FROM total_wps_customers WHERE response_id = ${responseId}`;
    res.json(result.recordset[0] || {});
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database query failed" });
  }
});



// 🧩 API endpoint to fetch annual_activity_wps_amount
app.get("/pdfget-annual-wps/:id", async (req, res) => {
  try {
    const responseId = req.params.id;
    await sql.connect(dbConfig);

    const result = await sql.query`
      SELECT no_of_transactions, trans_upto_100k, trans_101k_to_500k,
             trans_501k_to_1m, trans_1m_to_1_5m, trans_above_1_5m
      FROM annual_activity_wps_amount
      WHERE response_id = ${responseId}
    `;

    res.json(result.recordset[0] || {});
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database query failed" });
  }
});


// 🧩 API endpoint to fetch annual_activity_vat_amount
app.get("/pdfget-annual-vat/:id", async (req, res) => {
  try {
    const responseId = req.params.id;
    await sql.connect(dbConfig);

    const result = await sql.query`
      SELECT no_of_transactions, trans_upto_100k, trans_101k_to_500k,
             trans_501k_to_1m, trans_1m_to_1_5m, trans_above_1_5m
      FROM annual_activity_vat_amount
      WHERE response_id = ${responseId}
    `;

    res.json(result.recordset[0] || {});
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database query failed" });
  }
});



// ✅ Fetch Signature + Company Stamp
app.get("/pdfget-signature/:responseId", async (req, res) => {
  try {
    const { responseId } = req.params;
    const pool = await getPool();

    const result = await pool
      .request()
      .input("response_id", sql.Int, responseId)
      .query(`
        SELECT name, designation, signature, company_stamp_signature
        FROM questionnaire_signature
        WHERE response_id = @response_id
      `);

    if (!result.recordset.length)
      return res.status(404).json({ message: "Not found" });

    const row = result.recordset[0];

    res.json({
      name: row.name,
      designation: row.designation,
      signatureBase64: row.signature
        ? Buffer.from(row.signature).toString("base64")
        : null,
      companyStampBase64: row.company_stamp_signature
        ? Buffer.from(row.company_stamp_signature).toString("base64")
        : null,
    });
  } catch (err) {
    console.error("Error fetching signature data:", err);
    res.status(500).json({ message: "Error fetching signature" });
  }
});




// Endpoint to fetch site_visit_review by response_id
app.get('/pdfget-site-visit/:response_id', async (req, res) => {
  const responseId = parseInt(req.params.response_id);

  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('response_id', sql.Int, responseId)
      .query('SELECT * FROM site_visit_review WHERE response_id = @response_id');

    if (result.recordset.length > 0) {
      res.json(result.recordset[0]);
    } else {
      res.status(404).json({ message: 'Site visit record not found' });
    }

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err });
  }
});

// Fetch warehouse details
app.get('/pdfget-warehouse-details/:response_id', async (req, res) => {
  const responseId = parseInt(req.params.response_id);
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('response_id', sql.Int, responseId)
      .query('SELECT * FROM warehouse_details WHERE response_id = @response_id');

    if (result.recordset.length > 0) {
      res.json(result.recordset[0]);
    } else {
      res.json({ details: "" });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err });
  }
});

// Fetch detailed findings
app.get('/pdfget-detailed-findings/:response_id', async (req, res) => {
  const responseId = parseInt(req.params.response_id);
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('response_id', sql.Int, responseId)
      .query('SELECT * FROM detailed_findings WHERE response_id = @response_id');

    if (result.recordset.length > 0) {
      res.json(result.recordset[0]);
    } else {
      res.json({ details: "" });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err });
  }
});



// Endpoint to fetch site visit report signatures
app.get('/pdfget-site-visit-signatures/:response_id', async (req, res) => {
  const responseId = parseInt(req.params.response_id);
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('response_id', sql.Int, responseId)
      .query('SELECT * FROM site_visit_report_signatures WHERE response_id = @response_id');

    if (result.recordset.length > 0) {
      res.json(result.recordset[0]);
    } else {
      res.json({
        visited_by_name: "",
        name_signature: null,
        area_manager_name: "",
        area_manager_signature: null
      });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err });
  }
});


// Endpoint to get documents checklist by response_id
app.get('/pdfget-documents-checklist/:response_id', async (req, res) => {
  const responseId = parseInt(req.params.response_id);

  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('response_id', sql.Int, responseId)
      .query('SELECT * FROM documents_checklist WHERE response_id = @response_id');

    if (result.recordset.length > 0) {
      res.json(result.recordset[0]);
    } else {
      res.json({
        registration_documents: null,
        owners_partners_directors: null,
        authorized_signatories: null,
        authorized_representatives: null,
        other_documents: null
      });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err });
  }
});


// Endpoint to fetch "Prepared By" details
app.get('/pdfget-prepared-by/:response_id', async (req, res) => {
  const responseId = parseInt(req.params.response_id);

  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('response_id', sql.Int, responseId)
      .query('SELECT * FROM document_checklist_approval_prepared_by WHERE response_id = @response_id');

    if (result.recordset.length > 0) {
      res.json(result.recordset[0]);
    } else {
      res.json({
        name: "",
        employee_no: "",
        designation: "",
        department: "",
        date: null,
        signature: null
      });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err });
  }
});


// Endpoint to fetch "Reviewed By" details
app.get('/pdfget-reviewed-by/:response_id', async (req, res) => {
  const responseId = parseInt(req.params.response_id);

  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('response_id', sql.Int, responseId)
      .query('SELECT * FROM document_checklist_approval_reviewed_by WHERE response_id = @response_id');

    if (result.recordset.length > 0) {
      res.json(result.recordset[0]);
    } else {
      res.json({
        name: "",
        employee_no: "",
        designation: "",
        department: "",
        date: null,
        signature: null
      });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err });
  }
});


// Verified & Approved By
app.get('/pdfget-verified-approved-by/:response_id', async (req, res) => {
  const responseId = parseInt(req.params.response_id);

  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('response_id', sql.Int, responseId)
      .query('SELECT * FROM document_checklist_approval_verified_approved_by WHERE response_id = @response_id');

    if (result.recordset.length > 0) {
      res.json(result.recordset[0]);
    } else {
      res.json({
        name: "",
        employee_no: "",
        designation: "",
        department: "",
        date: null,
        signature: null
      });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err });
  }
});

// Get Follow-up Call Report
app.get('/pdfget-follow-up-call/:response_id', async (req, res) => {
  const responseId = parseInt(req.params.response_id);

  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('response_id', sql.Int, responseId)
      .query('SELECT * FROM follow_up_call_report WHERE response_id = @response_id');

    res.json(result.recordset); // return array of records
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err });
  }
});

// Get Risk Score
app.get('/pdfget-risk-score/:response_id', async (req, res) => {
  const responseId = parseInt(req.params.response_id);

  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('response_id', sql.Int, responseId)
      .query('SELECT risk FROM risk_score WHERE response_id = @response_id');

    if (result.recordset.length === 0) return res.json({ risk: null });

    res.json(result.recordset[0]); // { risk: "Low" }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err });
  }
});


// Get CCO approval by response_id
app.get('/pdfget-cco-approval/:id', async (req, res) => {
  const pool = await getPool();
  const result = await pool.request()
    .input('id', sql.Int, req.params.id)
    .query('SELECT * FROM final_approval_cco WHERE response_id = @id');

  if (result.recordset.length > 0) {
    const record = result.recordset[0];
    // Convert VARBINARY to Base64 for browser
    record.signature = record.signature ? record.signature.toString('base64') : null;
    res.json(record);
  } else {
    res.status(404).json(null);
  }
});


app.get('/pdfget-manager-approval/:id', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.Int, req.params.id)
      .query('SELECT * FROM final_approval_manager WHERE response_id = @id');

    if (result.recordset.length > 0) {
      const record = result.recordset[0];
      // Convert VARBINARY signature to Base64
      record.signature = record.signature ? record.signature.toString('base64') : null;
      res.json(record);
    } else {
      res.status(404).json(null);
    }
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

app.get('/pdfget-questions-responses/:responseId', async (req, res) => {
  try {
    const pool = await getPool();
    const responseId = req.params.responseId;

    const result = await pool.request()
      .input('responseId', sql.Int, responseId)
      .query(`
        SELECT qr.response_id, qr.question_id, qr.response_text, q.question_text
        FROM question_response qr
        LEFT JOIN Questions q ON qr.question_id = q.question_id
        WHERE qr.response_id = @responseId
      `);

    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// -------------------- SAVE or UPDATE BIC --------------------
app.post("/save-bic", async (req, res) => {
  const { id, name, branch, status, password } = req.body;

  try {
    if (!name) return res.json({ success: false, error: "Name required" });

    const pool = await getPool();

    if (id) {
      // UPDATE
      await pool.request()
        .input('id', sql.Int, id)
        .input('name', sql.NVarChar, name)
        .input('branch', sql.NVarChar, branch)
        .input('status', sql.NVarChar, status)
        .input('password', sql.NVarChar, password)
        .query(`UPDATE digkyc_bic 
                SET name = @name, branch = @branch, status = @status, password = @password 
                WHERE id = @id`);
      res.json({ success: true, id });
    } else {
      // INSERT
      const result = await pool.request()
        .input('name', sql.NVarChar, name)
        .input('branch', sql.NVarChar, branch)
        .input('status', sql.NVarChar, status)
        .input('password', sql.NVarChar, password)
        .query(`INSERT INTO digkyc_bic (name, branch, status, password) 
                OUTPUT INSERTED.id 
                VALUES (@name, @branch, @status, @password)`);
      res.json({ success: true, id: result.recordset[0].id });
    }

  } catch (err) {
    console.error('❌ Save BIC error:', err);
    res.json({ success: false, error: err.message });
  }
});

// -------------------- DELETE BIC --------------------
app.post("/delete-bic", async (req, res) => {
  const { id } = req.body;
  try {
    const pool = await getPool();
    await pool.request().input('id', sql.Int, id)
      .query("DELETE FROM digkyc_bic WHERE id = @id");
    res.json({ success: true });
  } catch (err) {
    console.error('❌ Delete BIC error:', err);
    res.json({ success: false, error: err.message });
  }
});

// 🟢 Get All BICs
app.get("/get-bic", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query("SELECT * FROM digkyc_bic ORDER BY id DESC");
    res.json({ success: true, data: result.recordset });
  } catch (err) {
    console.error("❌ Fetch BIC error:", err);
    res.json({ success: false, error: err.message });
  }
});

const tables = {
  bic: { db: 'digkyc_bic', fields: ['name','branch','status','password'], defaultValues: { status: 'Active', branch: '' } },
  compliance: { db: 'digkyc_compliance', fields: ['name','status','password'], defaultValues: { status: 'Active' } },
  area: { db: 'dig_kyc_area_manager', fields: ['name','area','status','password'], defaultValues: { status: 'Active', area: '' } },
  manager: { db: 'dig_kyc_mic', fields: ['name','status','password'], defaultValues: { status: 'Active' } },
  branch: { db: 'dig_kyc_branch', fields: ['branch_name','area','status'], defaultValues: { status: 'Active', area: '' } }
};


app.post("/save/:tableKey", async (req, res) => {
  const { tableKey } = req.params;
  const table = tables[tableKey];
  if (!table) return res.status(400).json({ success:false, error:"Invalid table" });

  try {
    const pool = await getPool();
    const payload = {};
    table.fields.forEach(f => payload[f] = req.body[f] || table.defaultValues[f] || '');

    if (req.body.id) {
      // UPDATE
      let setQuery = table.fields.map(f => `${f}=@${f}`).join(',');
      let request = pool.request().input('id', sql.Int, req.body.id);
      table.fields.forEach(f => request.input(f, sql.NVarChar, payload[f]));
      await request.query(`UPDATE ${table.db} SET ${setQuery} WHERE id=@id`);
      res.json({ success:true, id:req.body.id });
    } else {
      // INSERT
      let columns = table.fields.join(',');
      let values = table.fields.map(f => `@${f}`).join(',');
      let request = pool.request();
      table.fields.forEach(f => request.input(f, sql.NVarChar, payload[f]));
      const result = await request.query(`INSERT INTO ${table.db} (${columns}) OUTPUT INSERTED.id VALUES (${values})`);
      res.json({ success:true, id: result.recordset[0].id });
    }
  } catch(err) {
    console.error(`❌ Save ${tableKey} error:`, err);
    res.status(500).json({ success:false, error: err.message });
  }
});


app.get("/fetch/:tableKey", async (req, res) => {
  const { tableKey } = req.params;
  const table = tables[tableKey];
  if (!table) return res.status(400).json({ success: false, error: "Invalid table" });

  try {
    const pool = await getPool();
    const result = await pool.request().query(`SELECT id, ${table.fields.join(',')} FROM ${table.db}`);
    res.json({ success: true, data: result.recordset });
  } catch (err) {
    console.error(`❌ Fetch ${tableKey} error:`, err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ---------------- Delete Route ----------------
app.post("/delete/:tableKey", async (req, res) => {
  const { tableKey } = req.params;
  const table = tables[tableKey];
  const { id } = req.body;

  if (!table) return res.status(400).json({ success: false, error: "Invalid table" });
  if (!id) return res.status(400).json({ success: false, error: "Missing id" });

  try {
    const pool = await getPool();
    await pool.request().input('id', sql.Int, id).query(`DELETE FROM ${table.db} WHERE id=@id`);
    res.json({ success: true });
  } catch (err) {
    console.error(`❌ Delete ${tableKey} error:`, err);
    res.status(500).json({ success: false, error: err.message });
  }
});










const fileUpload = require('express-fileupload');
app.use(fileUpload());
async function getPool() {
  return await sql.connect(dbConfig);
}
// GET Emirates
app.get('/emirates', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query('SELECT id, name, logo FROM Emirates');
    // convert VARBINARY to Base64 for frontend display
    const data = result.recordset.map(r => ({
      id: r.id,
      name: r.name,
      logo: `data:image/png;base64,${r.logo.toString('base64')}`
    }));
    res.json({ success: true, data });
  } catch (err) {
    console.error(err);
    res.json({ success: false, data: [] });
  }
});

// POST Emirate (upload as binary)
app.post('/emirates', async (req, res) => {
  try {
    if (!req.body.name || !req.files?.logo) 
      return res.status(400).json({ success: false, error: 'Name and logo required' });

    const name = req.body.name;
    const logoFile = req.files.logo;
    const logoBuffer = logoFile.data; // this is the binary data

    const pool = await getPool();
    await pool.request()
      .input('name', sql.NVarChar(100), name)
      .input('logo', sql.VarBinary(sql.MAX), logoBuffer)
      .query('INSERT INTO Emirates (name, logo) VALUES (@name, @logo)');

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});


// GET endpoint to fetch branches
// GET endpoint to fetch only active branches
app.get('/branches', async (req, res) => {
    try {
        // Connect to database
        let pool = await sql.connect(dbConfig);

        // Execute query with WHERE clause
        let result = await pool.request()
            .query("SELECT * FROM dig_kyc_branch WHERE status = 'Active'");

        // Send JSON response
        res.json(result.recordset);
    } catch (err) {
        console.error('SQL error', err);
        res.status(500).json({ error: err.message });
    }
});



// Endpoint to fetch Emirates
app.get('/emirate', async (req, res) => {
    try {
        // Connect to SQL
        let pool = await sql.connect(dbConfig);
        let result = await pool.request()
            .query('SELECT name FROM Emirates');

        // Send JSON response
        res.json(result.recordset);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    }
});


// API endpoint to fetch company names
app.get('/api/pending-companies', async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);

    const companyResult = await pool.request()
      .query('SELECT response_id, company_name FROM corporate_customer_details');

    const results = [];

    const hasValue = (val) => {
      if (val === null || val === undefined) return false;
      if (Buffer.isBuffer(val)) return val.length > 10; // for signature
      if (typeof val === 'string') return val.trim() !== '';
      return true;
    };

    for (const company of companyResult.recordset) {
      const id = company.response_id;
      let statusMessage = null;

      // 1️⃣ Prepared By (BIC)
      const prepared = await pool.request()
        .query(`SELECT TOP 1 * FROM document_checklist_approval_prepared_by WHERE response_id = ${id}`);
      const prep = prepared.recordset[0];
      if (
        !prep ||
        !hasValue(prep.name) ||
        !hasValue(prep.employee_no) ||
        !hasValue(prep.designation) ||
        !hasValue(prep.department) ||
        !hasValue(prep.date) ||
        !hasValue(prep.signature)
      ) {
        statusMessage = `Pending from Branch In-Charge (${prep?.name || 'Noria Merin Sakariah'})`;
      }

      // 2️⃣ Reviewed By (Area Manager)
      if (!statusMessage) {
        const reviewed = await pool.request()
          .query(`SELECT TOP 1 * FROM document_checklist_approval_reviewed_by WHERE response_id = ${id}`);
        const rev = reviewed.recordset[0];
        if (
          !rev ||
          !hasValue(rev.name) ||
          !hasValue(rev.employee_no) ||
          !hasValue(rev.designation) ||
          !hasValue(rev.department) ||
          !hasValue(rev.date) ||
          !hasValue(rev.signature)
        ) {
          statusMessage = `Pending from Area Manager (${rev?.name || 'PANKAJ GULATI'})`;
        }
      }

      // 3️⃣ Final CCO
      if (!statusMessage) {
        const cco = await pool.request()
          .query(`SELECT TOP 1 * FROM final_approval_cco WHERE response_id = ${id}`);
        const c = cco.recordset[0];

        if (!c || !hasValue(c.name) || !hasValue(c.date) || !hasValue(c.signature) || !hasValue(c.status)) {
          statusMessage = 'Pending from Compliance Department';
        } else if (c.status.toLowerCase() === 'rejected') {
          statusMessage = `Rejected by CCO (${c.name})`;
        }
      }

      // 4️⃣ Final Manager (MIC)
      if (!statusMessage) {
        const manager = await pool.request()
          .query(`SELECT TOP 1 * FROM final_approval_manager WHERE response_id = ${id}`);
        const m = manager.recordset[0];

        if (!m || !hasValue(m.name) || !hasValue(m.date) || !hasValue(m.signature) || !hasValue(m.status)) {
          statusMessage = 'Pending from Manager';
        } else if (m.status.toLowerCase() === 'rejected') {
          statusMessage = `Rejected by Manager (${m.name})`;
        }
      }

      // ✅ Final decision
      results.push({
        company_name: company.company_name,
        status: statusMessage || 'Approved '
      });
    }

    res.json(results);

  } catch (err) {
    console.error('Error fetching pending companies:', err);
    res.status(500).send('Database error');
  }
});




app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});




