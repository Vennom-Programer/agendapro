const pool = require('../config/database');

class Client {
    static async create({ user_id, name, phone }) {
        const query = `
            INSERT INTO clients (user_id, name, phone)
            VALUES ($1, $2, $3)
            RETURNING id, user_id, name, phone, created_at, updated_at
        `;
        const values = [user_id, name.trim(), phone.replace(/\D/g, '')];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    static async findByUserId(user_id) {
        const query = 'SELECT * FROM clients WHERE user_id = $1 ORDER BY name ASC';
        const result = await pool.query(query, [user_id]);
        return result.rows;
    }

    static async findById(id, user_id) {
        const query = 'SELECT * FROM clients WHERE id = $1 AND user_id = $2';
        const result = await pool.query(query, [id, user_id]);
        return result.rows[0];
    }

    static async update(id, user_id, { name, phone }) {
        const query = `
            UPDATE clients SET name = $1, phone = $2, updated_at = CURRENT_TIMESTAMP
            WHERE id = $3 AND user_id = $4
            RETURNING id, user_id, name, phone, created_at, updated_at
        `;
        const values = [name.trim(), phone.replace(/\D/g, ''), id, user_id];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    static async delete(id, user_id) {
        const query = 'DELETE FROM clients WHERE id = $1 AND user_id = $2';
        await pool.query(query, [id, user_id]);
        return true;
    }
}

module.exports = Client;