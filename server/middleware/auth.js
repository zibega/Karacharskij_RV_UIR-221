require('dotenv').config();

module.exports = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ message: "Требуется авторизация" });
    }

    // Ожидаем формат "Basic base64(user:pass)"
    const auth = Buffer.from(authHeader.split(' ')[1], 'base64').toString().split(':');
    const user = auth[0];
    const pass = auth[1];

    if (user === process.env.ADMIN_USERNAME && pass === process.env.ADMIN_PASSWORD) {
        next();
    } else {
        res.status(403).json({ message: "Неверный логин или пароль" });
    }
};
