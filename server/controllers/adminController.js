const pool = require('../db');

// --- АВТОРИЗАЦИЯ ---
exports.login = (req, res) => {
    const { username, password } = req.body;
    if (username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
        res.json({ success: true });
    } else {
        res.status(401).json({ success: false });
    }
};

// --- ОБОРУДОВАНИЕ (EQUIPMENT) ---
exports.createEquipment = async (req, res) => {
  const { category_id, manufacturer_id, model_name, description, price_byn, cert_mchs, max_doors, max_readers, current_draw_ma, main_image_url } = req.body;
  try {
    const [result] = await pool.query(
      `INSERT INTO equipment (category_id, manufacturer_id, model_name, description, price_byn, cert_mchs, max_doors, max_readers, current_draw_ma, main_image_url) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [category_id, manufacturer_id, model_name, description, price_byn, cert_mchs, max_doors, max_readers, current_draw_ma, main_image_url]
    );
    res.json({ id: result.insertId });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.updateEquipment = async (req, res) => {
  const { category_id, manufacturer_id, model_name, description, price_byn, cert_mchs, max_doors, max_readers, current_draw_ma, main_image_url } = req.body;
  try {
    await pool.query(
      `UPDATE equipment SET category_id=?, manufacturer_id=?, model_name=?, description=?, price_byn=?, cert_mchs=?, max_doors=?, max_readers=?, current_draw_ma=?, main_image_url=? WHERE id=?`,
      [category_id, manufacturer_id, model_name, description, price_byn, cert_mchs, max_doors, max_readers, current_draw_ma, main_image_url, req.params.id]
    );
    res.json({ message: "Updated" });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.deleteEquipment = async (req, res) => {
    try {
        await pool.query('DELETE FROM equipment WHERE id = ?', [req.params.id]);
        res.json({ message: "Deleted" });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

// --- ПРОИЗВОДИТЕЛИ (MANUFACTURERS) ---
exports.createManufacturer = async (req, res) => {
    const { name, country, logo_url, brand_weight } = req.body;
    try {
        const [result] = await pool.query(
            'INSERT INTO manufacturers (name, country, logo_url, brand_weight) VALUES (?,?,?,?)',
            [name, country, logo_url, brand_weight]
        );
        res.status(201).json({ id: result.insertId });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.updateManufacturer = async (req, res) => {
    const { name, country, logo_url, brand_weight } = req.body;
    try {
        await pool.query(
            'UPDATE manufacturers SET name=?, country=?, logo_url=?, brand_weight=? WHERE id=?',
            [name, country, logo_url, brand_weight, req.params.id]
        );
        res.json({ message: "Updated" });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.deleteManufacturer = async (req, res) => {
    try {
        await pool.query('DELETE FROM manufacturers WHERE id = ?', [req.params.id]);
        res.json({ message: "Deleted" });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

// --- КАТЕГОРИИ (CATEGORIES) ---
exports.createCategory = async (req, res) => {
    const { title, logo_url } = req.body;
    try {
        const [result] = await pool.query('INSERT INTO categories (title, logo_url) VALUES (?,?)', [title, logo_url]);
        res.status(201).json({ id: result.insertId });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.updateCategory = async (req, res) => {
    const { title, logo_url } = req.body;
    try {
        await pool.query('UPDATE categories SET title=?, logo_url=? WHERE id=?', [title, logo_url, req.params.id]);
        res.json({ message: "Updated" });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.deleteCategory = async (req, res) => {
    try {
        await pool.query('DELETE FROM categories WHERE id = ?', [req.params.id]);
        res.json({ message: "Deleted" });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

// --- ПРОФИЛИ (PROFILES) ---
exports.createProfile = async (req, res) => {
    // Добавили weight_tech в деструктуризацию
    const { profile_name, weight_price, weight_reliability, weight_cert_mchs, weight_brand, weight_tech } = req.body;
    try {
        const [result] = await pool.query(
            'INSERT INTO criteria_profiles (profile_name, weight_price, weight_reliability, weight_cert_mchs, weight_brand, weight_tech) VALUES (?,?,?,?,?,?)',
            [profile_name, weight_price, weight_reliability, weight_cert_mchs, weight_brand, weight_tech || 0.1]
        );
        res.status(201).json({ id: result.insertId });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.updateProfile = async (req, res) => {
    const { profile_name, weight_price, weight_reliability, weight_cert_mchs, weight_brand, weight_tech } = req.body;
    try {
        await pool.query(
            'UPDATE criteria_profiles SET profile_name=?, weight_price=?, weight_reliability=?, weight_cert_mchs=?, weight_brand=?, weight_tech=? WHERE id=?',
            [profile_name, weight_price, weight_reliability, weight_cert_mchs, weight_brand, weight_tech, req.params.id]
        );
        res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.deleteProfile = async (req, res) => {
    try {
        await pool.query('DELETE FROM criteria_profiles WHERE id = ?', [req.params.id]);
        res.json({ message: "Deleted" });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.getScores = async (req, res) => {
    const [rows] = await pool.query('SELECT * FROM specification_scores ORDER BY spec_name');
    res.json(rows);
};

exports.updateScore = async (req, res) => {
    const { score_impact } = req.body;
    await pool.query('UPDATE specification_scores SET score_impact=? WHERE id=?', [score_impact, req.params.id]);
    res.json({ success: true });
};
