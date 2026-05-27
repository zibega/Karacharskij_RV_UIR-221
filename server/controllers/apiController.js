const pool = require('../db');

/**
 * УНИВЕРСАЛЬНАЯ ФУНКЦИЯ РАСЧЕТА РЕЙТИНГА (Scoring Engine)
 */
const calculateScore = (item, profile, itemSpecs, scoreRules, minP, maxP, mchsRequiredByUser) => {
    const p = parseFloat(item.price_byn) || 0;
    
    // 1. Нормализация цены (0.0 - 1.0) внутри своей категории
    let priceScore = 1;
    if (maxP > minP) {
        priceScore = (maxP - p) / (maxP - minP);
    }

    // 2. Балл МЧС (только если требуется в ТЗ)
    // Если пользователь НЕ требует МЧС, вес этого критерия обнуляется для всех (Болид не получает бонуса)
    const certScore = (mchsRequiredByUser && item.cert_mchs) ? 1 : 0;
    const weightCert = mchsRequiredByUser ? (parseFloat(profile.weight_cert_mchs) || 0) : 0;

    // 3. РАСЧЕТ ТЕХНОЛОГИЧЕСКОГО БАЛЛА (на основе справочника баллов)
    let totalTechPoints = 0;
    let foundRules = 0;

    itemSpecs.forEach(spec => {
        const rule = scoreRules.find(r => 
            r.spec_name === spec.spec_name && r.spec_value === spec.spec_value
        );
        if (rule) {
            totalTechPoints += rule.score_impact;
            foundRules++;
        }
    });
    const avgTechScore = foundRules > 0 ? (totalTechPoints / foundRules) : 0.5;

    // 4. ИТОГОВАЯ ФОРМУЛА СВЕРТКИ КРИТЕРИЕВ (5 КРИТЕРИЕВ)
    return (
        (priceScore * parseFloat(profile.weight_price)) +
        (parseFloat(item.reliability_rate || 0.5) * parseFloat(profile.weight_reliability)) +
        (parseFloat(item.brand_weight || 0.5) * parseFloat(profile.weight_brand)) +
        (certScore * weightCert) +
        (avgTechScore * (parseFloat(profile.weight_tech) || 0.1))
    );
};

// --- ПУБЛИЧНЫЕ МЕТОДЫ СПРАВОЧНИКОВ ---

exports.getManufacturers = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM manufacturers ORDER BY name');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.getCategories = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM categories ORDER BY id');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.getProfiles = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM criteria_profiles ORDER BY id');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

// --- КАТАЛОГ И ПОИСК ---
exports.getEquipment = async (req, res) => {
    try {
        let { category, manufacturer, mchs, search } = req.query;
        let query = `
            SELECT e.*, c.title as category_title, m.name as brand_name 
            FROM equipment e
            LEFT JOIN categories c ON e.category_id = c.id
            LEFT JOIN manufacturers m ON e.manufacturer_id = m.id
            WHERE 1=1
        `;
        let params = [];

        if (category) { query += " AND e.category_id = ?"; params.push(category); }
        if (manufacturer) { query += " AND e.manufacturer_id = ?"; params.push(manufacturer); }
        if (mchs && mchs.toLowerCase() === 'true') { query += " AND e.cert_mchs = 1"; }
        
        if (search) {
            const formattedSearch = search.trim().split(/\s+/).map(word => `+${word}*`).join(' ');
            query += " AND MATCH(e.model_name, e.description) AGAINST(? IN BOOLEAN MODE)";
            params.push(formattedSearch);
        }

        const [results] = await pool.query(query, params);
        res.json(results);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.getEquipmentById = async (req, res) => {
    try {
        const id = req.params.id;
        const [[item]] = await pool.query(`
            SELECT e.*, c.title as category_title, m.name as brand_name 
            FROM equipment e 
            LEFT JOIN categories c ON e.category_id = c.id
            LEFT JOIN manufacturers m ON e.manufacturer_id = m.id
            WHERE e.id = ?`, [id]);
            
        if (!item) return res.status(404).json({ message: "Не найдено" });

        const [specs] = await pool.query('SELECT spec_name, spec_value FROM specifications WHERE equipment_id = ?', [id]);
        const [files] = await pool.query('SELECT * FROM attachments WHERE equipment_id = ?', [id]);

        res.json({ ...item, specifications: specs, attachments: files });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

// --- ИНТЕЛЛЕКТУАЛЬНЫЙ МОДУЛЬ (МАКРО-ПРОЕКТИРОВАНИЕ) ---
exports.calculateProject = async (req, res) => {
    try {
        const { floorDetails, mchsRequired, perFloorController, totalUsers, floors, stairs } = req.body;
        
        const [profiles] = await pool.query('SELECT * FROM criteria_profiles');
        const [scoreRules] = await pool.query('SELECT * FROM specification_scores');
        const [allEq] = await pool.query(`
            SELECT e.*, c.title as category_title, m.name as brand_name, m.brand_weight 
            FROM equipment e
            LEFT JOIN categories c ON e.category_id = c.id
            LEFT JOIN manufacturers m ON e.manufacturer_id = m.id
        `);
        const [allSpecs] = await pool.query('SELECT * FROM specifications');

        const doorsTotal = floorDetails.reduce((s, f) => s + (Number(f.doors) || 0), 0);
        const roomsTotal = floorDetails.reduce((s, f) => s + (Number(f.rooms) || 0), 0);
        const windowsTotal = floorDetails.reduce((s, f) => s + (Number(f.windows) || 0), 0);
        const camerasTotal = floorDetails.reduce((s, f) => s + (Number(f.cameras) || 0), 0);
        const usersTotal = Number(totalUsers) || 100;
        
        const mchsStatus = mchsRequired ? "Требуется" : "Не требуется";
        const floorsCount = Number(floors) || 1;
        const stairsCount = Number(stairs) || 0;

        const response = profiles.map(profile => {
            /**
             * Внутренняя функция подбора ЛУЧШЕГО устройства
             * @param {Array} categoryIds - Список ID категорий, подходящих для этой роли (напр. [1, 2] для контроллеров)
             */
            const getBestForRole = (categoryIds) => {
                // 1. Собираем всех кандидатов из указанных категорий
                let candidates = allEq.filter(e => categoryIds.includes(Number(e.category_id)));
                
                // 2. Если МЧС обязательно — жестко фильтруем
                if (mchsRequired) {
                    candidates = candidates.filter(e => e.cert_mchs === 1);
                }

                if (!candidates.length) return { model_name: 'Не найдено', price_byn: 0, current_draw_ma: 0 };

                // 3. Рассчитываем границы цен в этой выборке для нормализации
                const prices = candidates.map(f => parseFloat(f.price_byn));
                const minP = Math.min(...prices);
                const maxP = Math.max(...prices);
                
                // 4. Считаем баллы для каждого и берем победителя
                return candidates.map(item => {
                    const itemSpecs = allSpecs.filter(s => s.equipment_id === item.id);
                    return {
                        ...item,
                        matchRating: calculateScore(item, profile, itemSpecs, scoreRules, minP, maxP, mchsRequired)
                    };
                }).sort((a, b) => b.matchRating - a.matchRating)[0];
            };

            // ПОДБОР КОМПОНЕНТОВ ПО РОЛЯМ (БЕЗ ХАРДКОДА ID ПРОФИЛЯ)
            const ctrl = getBestForRole([1, 2]); // Ищем и в Сетевых(1), и в Автономных(2)
            const reader = getBestForRole([3]);
            const lock = getBestForRole([7]);
            const cam = getBestForRole([10]);
            const smk = getBestForRole([11]);
            const pir = getBestForRole([12]);
            const psu = getBestForRole([8]);
            
            // Карты всегда берем самые выгодные для текущего профиля из кат. 9
            const cards = getBestForRole([9]);

            // Расчет количеств
            const ctrlQty = perFloorController 
                ? floorDetails.reduce((acc, f) => acc + Math.ceil((Number(f.doors)||1) / (ctrl.max_doors || 2)), 0)
                : Math.ceil(doorsTotal / (ctrl.max_doors || 2));

            // Расчет питания на основе выбранных моделей
            const totalLoad = (ctrlQty * (ctrl.current_draw_ma || 100)) + 
                              (doorsTotal * (lock.current_draw_ma || 400)) + 
                              (doorsTotal * 2 * (reader.current_draw_ma || 50)) + 
                              (roomsTotal * (pir.current_draw_ma || 15)) +
                              (camerasTotal * (cam.current_draw_ma || 500));

            const psuQty = Math.ceil((totalLoad * 1.3) / 3000) || 1;

            const items = [
                { ...ctrl, quantity: ctrlQty, label: 'Контроллеры' },
                { ...reader, quantity: doorsTotal * 2, label: 'Считыватели (вход/выход)' },
                { ...lock, quantity: doorsTotal, label: 'Запирающие устройства' },
                { ...pir, quantity: roomsTotal, label: 'Датчики помещений' },
                { ...smk, quantity: windowsTotal, label: 'Датчики окон' },
                { ...cam, quantity: camerasTotal, label: 'Видеокамеры' },
                { ...psu, quantity: psuQty, label: 'Блоки питания' },
                { ...cards, quantity: usersTotal, label: 'Карты доступа' }
            ].filter(i => i.quantity > 0 && i.id);

            const totalPrice = items.reduce((sum, i) => sum + (parseFloat(i.price_byn) * i.quantity), 0);

            return {
                id: `proj_${profile.id}_${Date.now()}`,
                isProject: true,
                title: profile.profile_name,
                description: `Объект: ${floorsCount} эт., ${stairsCount} лестн. ТЗ: ${doorsTotal} дв., ${roomsTotal} комн., ${camerasTotal} кам. МЧС: ${mchsStatus}.`,
                totalPrice: totalPrice.toFixed(2),
                items: items
            };
        });

        res.json(response);
    } catch (err) { 
        res.status(500).json({ error: err.message }); 
    }
};

// 3. МИКРО-ПОДБОР (getRecommendations)
exports.getRecommendations = async (req, res) => {
    try {
        const { profileId, categoryId } = req.query;
        const [[profile]] = await pool.query('SELECT * FROM criteria_profiles WHERE id = ?', [profileId]);
        const [scoreRules] = await pool.query('SELECT * FROM specification_scores');
        
        const [items] = await pool.query(`
            SELECT e.*, c.title as category_title, m.name as brand_name, m.brand_weight 
            FROM equipment e 
            JOIN manufacturers m ON e.manufacturer_id = m.id 
            JOIN categories c ON e.category_id = c.id
            WHERE e.category_id = ?`, [categoryId]);

        if (!items.length) return res.json([]);

        const [allSpecs] = await pool.query('SELECT * FROM specifications WHERE equipment_id IN (?)', [items.map(i => i.id)]);

        const prices = items.map(i => parseFloat(i.price_byn));
        const minP = Math.min(...prices);
        const maxP = Math.max(...prices);

        const scoredItems = items.map(item => {
            const itemSpecs = allSpecs.filter(s => s.equipment_id === item.id);
            return {
                ...item,
                matchScore: (calculateScore(item, profile, itemSpecs, scoreRules, minP, maxP, false) * 100).toFixed(1)
            };
        });

        scoredItems.sort((a, b) => b.matchScore - a.matchScore);
        res.json(scoredItems);
    } catch (err) { res.status(500).json({ error: err.message }); }
};