/**
 * Role-Based Access Control (RBAC) Middleware
 * Ensures the authenticated user has the required role.
 * Must be used AFTER the authMiddleware.
 */
function ensureRole(requiredRole) {
  return (req, res, next) => {
    // req.user is populated by authMiddleware
    if (!req.user || !req.user.role) {
      req.log.warn('RBAC failed — no role found on user payload');
      return res.status(403).json({ error: 'Access denied: role not found' });
    }

    if (req.user.role !== requiredRole) {
      req.log.warn(
        { userId: req.user.userId, userRole: req.user.role, requiredRole },
        'RBAC failed — insufficient permissions'
      );
      return res.status(403).json({ 
        error: 'Access denied: insufficient permissions',
        details: `Requires ${requiredRole} role.`
      });
    }

    next();
  };
}

module.exports = ensureRole;
