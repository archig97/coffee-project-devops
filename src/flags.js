// src/flags.js
// Simple, environment-driven feature flags with safe defaults.
//
// Usage:
// const { flags } = require('./src/flags');
// if (flags.ENABLE_ORDERS) { ... }

function envBool(name, defaultValue = false) {
  const v = process.env[name];
  if (typeof v === 'undefined') return defaultValue;
  return ['1','true','yes','on','enabled'].includes(String(v).toLowerCase());
}

const flags = {
  ENABLE_ORDERS: envBool('ENABLE_ORDERS', true),           // gate /order endpoints
  ENABLE_PUBLIC_UI: envBool('ENABLE_PUBLIC_UI', true),     // gate static / public
  READONLY_MODE: envBool('READONLY_MODE', false),          // disable writes if true
};

module.exports = { flags };
