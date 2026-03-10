import jwt from 'jsonwebtoken';

export const checkAuth = (req, res, next) => {
  const token = (req.headers.authorization || '').replace(/Bearer\s?/, ''); //витягнемо токен з хедерс без Беарер

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.userId = decoded.id; //вшиваємо в запит номер юзераІД

      next();
    } catch (error) {
      return res.json({
        message: 'Доступ заборонений',
      });
    }
  } else {
    return res.json({
      message: 'Доступ відсутній',
    });
  }
};
