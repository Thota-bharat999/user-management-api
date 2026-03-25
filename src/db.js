const { generateId, getNow } = require("./utils/helpers");

// ---------------------------------------------------------------------------
// In-memory store
// ---------------------------------------------------------------------------
const users = new Map();

// ---------------------------------------------------------------------------
// Seed data
// ---------------------------------------------------------------------------
const seed = [
  { name: "Alice Johnson",  email: "alice@example.com",  role: "admin",     age: 32 },
  { name: "Bob Martinez",   email: "bob@example.com",    role: "user",      age: 25 },
  { name: "Carol White",    email: "carol@example.com",  role: "moderator", age: 29 },
  { name: "David Kim",      email: "david@example.com",  role: "user",      age: 41 },
  { name: "Eva Lopez",      email: "eva@example.com",    role: "user",      age: 23 },
];

seed.forEach((u) => {
  const id = generateId();
  const now = getNow();
  users.set(id, { id, ...u, createdAt: now, updatedAt: now });
});

// ---------------------------------------------------------------------------
// DB helper functions
// ---------------------------------------------------------------------------

/** Return all users as an array. */
function findAll() {
  return Array.from(users.values());
}

/** Return a single user by id, or null. */
function findById(id) {
  return users.get(id) || null;
}

/** Return user matching email, or null. */
function findByEmail(email) {
  for (const u of users.values()) {
    if (u.email.toLowerCase() === email.toLowerCase()) return u;
  }
  return null;
}

/** Insert a new user record. */
function insert(data) {
  const id  = generateId();
  const now = getNow();
  const user = { id, ...data, createdAt: now, updatedAt: now };
  users.set(id, user);
  return user;
}

/** Update an existing user record. */
function update(id, data) {
  const existing = findById(id);
  if (!existing) return null;
  const updated = { ...existing, ...data, id, updatedAt: getNow() };
  users.set(id, updated);
  return updated;
}

/** Remove a user record. */
function remove(id) {
  return users.delete(id);
}

/** Count of records. */
function count() {
  return users.size;
}

module.exports = { findAll, findById, findByEmail, insert, update, remove, count };
