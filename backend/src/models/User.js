const pool = require('../config/database');
const bcrypt = require('bcrypt');

class User {
    static async create({ name, email, phone, profession, password }) {
        const password_hash = await bcrypt.hash(password, 10);
        const query = `
            INSERT INTO users (name, email, phone, profession, password_hash)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING id, name, email, phone, profession, is_demo, created_at
        `;
        const values = [name, email.toLowerCase().trim(), phone.replace(/\D/g, ''), profession, password_hash];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    static async findByEmail(email) {
        const query = 'SELECT * FROM users WHERE email = $1';
        const result = await pool.query(query, [email.toLowerCase().trim()]);
        return result.rows[0];
    }

    static async findById(id) {
        const query = 'SELECT id, name, email, phone, profession, is_demo, created_at FROM users WHERE id = $1';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    static async verifyPassword(password, hash) {
        return bcrypt.compare(password, hash);
    }

    static async update(id, { name, phone, profession }) {
        const query = `
            UPDATE users SET name = $1, phone = $2, profession = $3, updated_at = CURRENT_TIMESTAMP
            WHERE id = $4
            RETURNING id, name, email, phone, profession, is_demo, created_at
        `;
        const values = [name, phone.replace(/\D/g, ''), profession, id];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    static async createDemoUser() {
        const query = `
            INSERT INTO users (id, name, email, phone, profession, password_hash, is_demo)
            VALUES (
                '00000000-0000-0000-0000-000000000000',
                'Marcos Lima',
                'demo@agendapro.app',
                '81999990000',
                'barbeiro',
                '$2b$10$demo.hash.placeholder',
                TRUE
            )
            ON CONFLICT (email) DO UPDATE SET
                name = EXCLUDED.name,
                phone = EXCLUDED.phone,
                profession = EXCLUDED.profession,
                password_hash = EXCLUDED.password_hash,
                is_demo = EXCLUDED.is_demo
            RETURNING id, name, email, phone, profession, is_demo, created_at
        `;
        const result = await pool.query(query);
        return result.rows[0];
    }
}

module.exports = User;