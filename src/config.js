module.exports = {
  PORT: process.env.PORT || 3000,
  MAX_NAME_LENGTH: 100,
  MAX_EMAIL_LENGTH: 255,
  VALID_ROLES: ["admin", "user", "moderator"],
  VALID_SORT_FIELDS: ["name", "email", "createdAt", "role"],
  VALID_ORDERS: ["asc", "desc"],
};
