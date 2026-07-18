const jwt = require('jsonwebtoken');

module.exports = function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ msg: 'Missing or invalid Authorization header' });
  }

  const token = header.split(' ')[1];
  try {
    const payload = jwt.verify(token, 'secretKey');
    req.user = payload; 
    return next();
  } catch (err) {
    return res.status(401).json({ msg: 'Invalid or expired token' });
  }
};

