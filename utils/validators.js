// utils/validators.js

// Allow codes 3–12 characters long, letters + numbers only
exports.isValidCode = (code) => {
  if (!code) return true; // empty means auto-generate
  const re = /^[A-Za-z0-9]{3,12}$/;
  return re.test(code);
};

// URL validation
exports.isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};
