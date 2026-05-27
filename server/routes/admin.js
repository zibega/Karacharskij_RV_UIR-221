const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const auth = require('../middleware/auth');

// 1. Логин (открытый)
router.post('/login', adminController.login);

// 2. Защита всех остальных маршрутов
router.use(auth);

// 3. Маршруты Оборудования
router.post('/equipment', adminController.createEquipment);
router.put('/equipment/:id', adminController.updateEquipment);
router.delete('/equipment/:id', adminController.deleteEquipment);

// 4. Маршруты Производителей
router.post('/manufacturers', adminController.createManufacturer);
router.put('/manufacturers/:id', adminController.updateManufacturer);
router.delete('/manufacturers/:id', adminController.deleteManufacturer);

// 5. Маршруты Категорий
router.post('/categories', adminController.createCategory);
router.put('/categories/:id', adminController.updateCategory);
router.delete('/categories/:id', adminController.deleteCategory);

// 6. Маршруты Профилей
router.post('/profiles', adminController.createProfile);
router.put('/profiles/:id', adminController.updateProfile);
router.delete('/profiles/:id', adminController.deleteProfile);

// 7. Маршруты Баллов характеристи.
router.get('/scores', adminController.getScores);
router.put('/scores/:id', adminController.updateScore);

module.exports = router;