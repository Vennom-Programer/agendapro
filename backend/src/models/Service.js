const pool = require('../config/database');

class Service {
    static async create({ user_id, name, price, duration_minutes }) {
        const query = `
            INSERT INTO services (user_id, name, price, duration_minutes)
            VALUES ($1, $2, $3, $4)
            RETURNING id, user_id, name, price, duration_minutes, created_at, updated_at
        `;
        const values = [user_id, name.trim(), parseFloat(price), parseInt(duration_minutes) || 30];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    static async findByUserId(user_id) {
        const query = 'SELECT * FROM services WHERE user_id = $1 ORDER BY name ASC';
        const result = await pool.query(query, [user_id]);
        return result.rows;
    }

    static async findById(id, user_id) {
        const query = 'SELECT * FROM services WHERE id = $1 AND user_id = $2';
        const result = await pool.query(query, [id, user_id]);
        return result.rows[0];
    }

    static async update(id, user_id, { name, price, duration_minutes }) {
        const query = `
            UPDATE services SET name = $1, price = $2, duration_minutes = $3, updated_at = CURRENT_TIMESTAMP
            WHERE id = $4 AND user_id = $5
            RETURNING id, user_id, name, price, duration_minutes, created_at, updated_at
        `;
        const values = [name.trim(), parseFloat(price), parseInt(duration_minutes) || 30, id, user_id];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    static async delete(id, user_id) {
        const query = 'DELETE FROM services WHERE id = $1 AND user_id = $2';
        await pool.query(query, [id, user_id]);
        return true;
    }
}

module.exports = Service;