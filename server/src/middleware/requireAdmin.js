// Проверка прав администратора на стороне сервера
export function requireAdmin(req, res, next) {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@example.com').trim().toLowerCase();
  const requestEmail = String(req.header('x-user-email') || '')
    .trim()
    .toLowerCase();

  if (!requestEmail || requestEmail !== adminEmail) {
    return res.status(403).json({
      error: 'Доступ запрещён. Операция доступна только администратору.',
    });
  }

  return next();
}
