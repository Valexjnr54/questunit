const { errorMessage } = require("@/helpers/utilityFunctions");

const isAuthenticated = (req, res, next) => {
  console.log("isAuthenticated");
  console.log(req.user);
  if (!req.user) {
    return res.status(401).json(errorMessage(null, "Authentication required"));
  }
  next();
};

const isAdminAuthenticated = (req, res, next) => {
  if (!req.user || !req.user.isAdmin) {
    return res
      .status(401)
      .json(errorMessage(null, "Admin authentication required"));
  }
  next();
};

const hasAdminRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.isAdmin) {
      return res
        .status(401)
        .json(errorMessage(null, "Admin authentication required"));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res
        .status(403)
        .json(errorMessage(null, "Access forbidden: Insufficient privileges"));
    }
    next();
  };
};

module.exports = {
  isAuthenticated,
  isAdminAuthenticated,
  hasAdminRole,
};
