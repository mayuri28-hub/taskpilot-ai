export function notFound(req,res) {
  res.status(404).json({ success:false, message:`Route ${req.originalUrl} not found`, data:null });
}
export function errorHandler(err, req,res,next) {
  let status = err.statusCode || 500;
  if (err.code === 11000) status = 409;
  if (err.name === 'CastError') status = 400;
  res.status(status).json({ success:false, message: status === 500 ? 'Internal server error' : err.message, data:null });
}
