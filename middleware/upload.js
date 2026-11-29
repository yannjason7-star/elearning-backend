// Uploads are sent directly from the browser to Cloudinary.
// This middleware is intentionally retained as a no-op compatibility module.
module.exports = (_req, _res, next) => next()
