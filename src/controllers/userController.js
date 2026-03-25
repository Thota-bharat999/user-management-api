const db = require("../db");
const { parseQuery, sendJSON, success, error } = require("../utils/helpers");
const { validateCreate, validateUpdate } = require("../utils/validators");
const { VALID_SORT_FIELDS, VALID_ORDERS } = require("../config");

// ---------------------------------------------------------------------------
// GET /users
// ---------------------------------------------------------------------------
function getUsers(req, res) {
  const query = parseQuery(req.url);
  let users = db.findAll();

  // ── Search ─────────────────────────────────────────────────────────────────
  const search = (query.search || "").trim().toLowerCase();
  if (search) {
    users = users.filter(
      (u) =>
        u.name.toLowerCase().includes(search) ||
        u.email.toLowerCase().includes(search) ||
        (u.role && u.role.toLowerCase().includes(search))
    );
  }

  // ── Role filter ────────────────────────────────────────────────────────────
  const roleFilter = (query.role || "").trim().toLowerCase();
  if (roleFilter) {
    users = users.filter((u) => u.role && u.role.toLowerCase() === roleFilter);
  }

  // ── Sort ───────────────────────────────────────────────────────────────────
  const sortField = query.sort || "createdAt";
  const order     = (query.order || "asc").toLowerCase();

  if (!VALID_SORT_FIELDS.includes(sortField)) {
    return sendJSON(res, 400, error(`Invalid sort field. Must be one of: ${VALID_SORT_FIELDS.join(", ")}`));
  }
  if (!VALID_ORDERS.includes(order)) {
    return sendJSON(res, 400, error(`Invalid order. Must be "asc" or "desc"`));
  }

  users.sort((a, b) => {
    const va = (a[sortField] || "").toString().toLowerCase();
    const vb = (b[sortField] || "").toString().toLowerCase();
    if (va < vb) return order === "asc" ? -1 : 1;
    if (va > vb) return order === "asc" ? 1 : -1;
    return 0;
  });

  // ── Pagination ─────────────────────────────────────────────────────────────
  const page  = Math.max(1, parseInt(query.page  || "1",  10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit || "10", 10) || 10));
  const total = users.length;
  const pages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const paged = users.slice(start, start + limit);

  sendJSON(
    res,
    200,
    success(paged, {
      meta: {
        total,
        page,
        limit,
        pages,
        ...(search && { search }),
        sort: sortField,
        order,
      },
    })
  );
}

// ---------------------------------------------------------------------------
// GET /users/:id
// ---------------------------------------------------------------------------
function getUserById(req, res, params) {
  const user = db.findById(params.id);
  if (!user) {
    return sendJSON(res, 404, error(`User with id "${params.id}" not found`));
  }
  sendJSON(res, 200, success(user));
}

// ---------------------------------------------------------------------------
// POST /users
// ---------------------------------------------------------------------------
function createUser(req, res) {
  const body = req.body || {};
  const errs = validateCreate(body);

  if (errs.length > 0) {
    return sendJSON(res, 422, error("Validation failed", errs));
  }

  // Unique email check
  const existing = db.findByEmail(body.email.trim());
  if (existing) {
    return sendJSON(res, 409, error(`A user with email "${body.email.trim()}" already exists`));
  }

  const user = db.insert({
    name:  body.name.trim(),
    email: body.email.trim().toLowerCase(),
    role:  body.role  || "user",
    ...(body.age !== undefined && { age: Number(body.age) }),
  });

  sendJSON(res, 201, success(user, { message: "User created successfully" }));
}

// ---------------------------------------------------------------------------
// PUT /users/:id
// ---------------------------------------------------------------------------
function updateUser(req, res, params) {
  const existing = db.findById(params.id);
  if (!existing) {
    return sendJSON(res, 404, error(`User with id "${params.id}" not found`));
  }

  const body = req.body || {};
  const errs = validateUpdate(body);
  if (errs.length > 0) {
    return sendJSON(res, 422, error("Validation failed", errs));
  }

  // Unique email check (exclude current user)
  if (body.email !== undefined) {
    const emailOwner = db.findByEmail(body.email.trim());
    if (emailOwner && emailOwner.id !== params.id) {
      return sendJSON(res, 409, error(`Email "${body.email.trim()}" is already taken by another user`));
    }
  }

  const updates = {};
  if (body.name  !== undefined) updates.name  = body.name.trim();
  if (body.email !== undefined) updates.email = body.email.trim().toLowerCase();
  if (body.role  !== undefined) updates.role  = body.role;
  if (body.age   !== undefined) updates.age   = Number(body.age);

  const updated = db.update(params.id, updates);
  sendJSON(res, 200, success(updated, { message: "User updated successfully" }));
}

// ---------------------------------------------------------------------------
// DELETE /users/:id
// ---------------------------------------------------------------------------
function deleteUser(req, res, params) {
  const existing = db.findById(params.id);
  if (!existing) {
    return sendJSON(res, 404, error(`User with id "${params.id}" not found`));
  }

  db.remove(params.id);
  sendJSON(res, 200, success({ id: params.id }, { message: "User deleted successfully" }));
}

module.exports = { getUsers, getUserById, createUser, updateUser, deleteUser };
