const jwt = require('jsonwebtoken')

function requireAuth(req, res, next) {
  // 1. Get the token from the request header
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1]

  // 2. If no token, reject
  if (!token) {
    return res.status(401).json({ error: 'Login required' })
  }

  // 3. Verify the token
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Token invalid or expired' })
    }

    // 4. Attach the user info to the request
    req.user = decoded
    next()
  })
}

module.exports = requireAuth