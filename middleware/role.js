module.exports = function role(...allowedRoles) {
  return (req, res, next) => {
    const user = req.user;
    const userRole = user && user.role;

    if (!userRole) {
      return res.status(403).json({ msg: 'Forbidden: missing role' });
    }

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({ msg: 'Forbidden' });
    }

    return next();
  };
};

