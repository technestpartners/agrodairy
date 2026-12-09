const dns = require('dns');
const net = require('net');
const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

// Avoid Node 20 Windows Happy-Eyeballs internalConnectMultipleTimeout ETIMEDOUT
dns.setDefaultResultOrder('ipv4first');
if (typeof net.setDefaultAutoSelectFamily === 'function') {
  net.setDefaultAutoSelectFamily(false);
}

const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'agrodairy',
  waitForConnections: true,
  connectionLimit: 5,
  maxIdle: 5,
  idleTimeout: 120000,
  queueLimit: 0,
  connectTimeout: 10000,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
  decimalNumbers: true
};

// Enable SSL when connecting to remote cloud databases (e.g. TiDB Cloud, Aiven, AWS)
const isRemoteHost = process.env.DB_HOST && process.env.DB_HOST !== '127.0.0.1' && process.env.DB_HOST !== 'localhost';
if (process.env.DB_SSL === 'true' || isRemoteHost) {
  dbConfig.ssl = {
    minVersion: 'TLSv1.2',
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false'
  };
}

const pool = mysql.createPool(dbConfig);

const TRANSIENT_DB_ERRORS = new Set([
  'ETIMEDOUT',
  'ECONNRESET',
  'PROTOCOL_CONNECTION_LOST',
  'EPIPE',
  'ECONNREFUSED',
  'ENOTFOUND'
]);

function isTransientDbError(err) {
  if (!err) return false;
  if (TRANSIENT_DB_ERRORS.has(err.code) || err.syscall === 'connect') return true;
  if (Array.isArray(err.errors)) {
    return err.errors.some((sub) => TRANSIENT_DB_ERRORS.has(sub.code) || sub.syscall === 'connect');
  }
  return false;
}

function wrapWithRetry(fn) {
  return async function (...args) {
    let lastError;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return await fn.apply(pool, args);
      } catch (err) {
        lastError = err;
        if (!isTransientDbError(err) || attempt === 1) {
          throw err;
        }
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
    }
    throw lastError;
  };
}

pool.query = wrapWithRetry(pool.query);
pool.execute = wrapWithRetry(pool.execute);

module.exports = pool;
