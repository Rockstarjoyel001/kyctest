// dbConfig.js
const dbConfig = {
user: 'OECTEST',
password: 'TesT99$',
server: 'OECSERVER4',
database: 'DEV_TEST',
  options: {
    encrypt: false, // for Azure
    trustServerCertificate: true // for local dev
  }
};

module.exports = dbConfig

