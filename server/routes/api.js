const express = require('express');
const router = express.Router();
const apiController = require('../controllers/apiController');

// Справочники
router.get('/manufacturers', apiController.getManufacturers);
router.get('/categories', apiController.getCategories);
router.get('/profiles', apiController.getProfiles);

// Поиск и карточка товара
router.get('/equipment', apiController.getEquipment);
router.get('/equipment/:id', apiController.getEquipmentById);

// Интеллектуальный модуль
router.post('/calculate-project', apiController.calculateProject); // Макро-проектирование (инженерия)

module.exports = router;
