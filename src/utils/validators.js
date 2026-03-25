const { MAX_NAME_LENGTH, MAX_EMAIL_LENGTH, VALID_ROLES } = require("../config");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validate fields for creating a user.
 * Returns an array of error strings (empty = valid).
 */
function validateCreate(body) {
  const errs = [];

  // name
  if (!body.name || typeof body.name !== "string" || !body.name.trim()) {
    errs.push("name is required and must be a non-empty string");
  } else if (body.name.trim().length > MAX_NAME_LENGTH) {
    errs.push(`name must not exceed ${MAX_NAME_LENGTH} characters`);
  }

  // email
  if (!body.email || typeof body.email !== "string" || !body.email.trim()) {
    errs.push("email is required and must be a non-empty string");
  } else if (!EMAIL_REGEX.test(body.email.trim())) {
    errs.push("email must be a valid email address");
  } else if (body.email.trim().length > MAX_EMAIL_LENGTH) {
    errs.push(`email must not exceed ${MAX_EMAIL_LENGTH} characters`);
  }

  // role (optional, defaults to "user")
  if (body.role !== undefined) {
    if (!VALID_ROLES.includes(body.role)) {
      errs.push(`role must be one of: ${VALID_ROLES.join(", ")}`);
    }
  }

  // age (optional)
  if (body.age !== undefined) {
    const age = Number(body.age);
    if (!Number.isInteger(age) || age < 1 || age > 120) {
      errs.push("age must be an integer between 1 and 120");
    }
  }

  return errs;
}

/**
 * Validate fields for updating a user (all optional, but at least one required).
 * Returns an array of error strings.
 */
function validateUpdate(body) {
  const errs = [];

  const allowed = ["name", "email", "role", "age"];
  const provided = Object.keys(body).filter((k) => allowed.includes(k));

  if (provided.length === 0) {
    errs.push(`At least one of [${allowed.join(", ")}] must be provided`);
    return errs;
  }

  if (body.name !== undefined) {
    if (typeof body.name !== "string" || !body.name.trim()) {
      errs.push("name must be a non-empty string");
    } else if (body.name.trim().length > MAX_NAME_LENGTH) {
      errs.push(`name must not exceed ${MAX_NAME_LENGTH} characters`);
    }
  }

  if (body.email !== undefined) {
    if (typeof body.email !== "string" || !body.email.trim()) {
      errs.push("email must be a non-empty string");
    } else if (!EMAIL_REGEX.test(body.email.trim())) {
      errs.push("email must be a valid email address");
    } else if (body.email.trim().length > MAX_EMAIL_LENGTH) {
      errs.push(`email must not exceed ${MAX_EMAIL_LENGTH} characters`);
    }
  }

  if (body.role !== undefined) {
    if (!VALID_ROLES.includes(body.role)) {
      errs.push(`role must be one of: ${VALID_ROLES.join(", ")}`);
    }
  }

  if (body.age !== undefined) {
    const age = Number(body.age);
    if (!Number.isInteger(age) || age < 1 || age > 120) {
      errs.push("age must be an integer between 1 and 120");
    }
  }

  return errs;
}

module.exports = { validateCreate, validateUpdate };
