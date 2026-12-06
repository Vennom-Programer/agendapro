const pool = require('../config/database');

class Appointment {
    static async create({ user_id, client_id, service_id, date, time }) {
        const query = `
            INSERT INTO appointments (user_id, client_id, service_id, date, time, done, paid, sent)
            VALUES ($1, $2, $3, $4, $5, FALSE, FALSE, FALSE)
            RETURNING *
        `;
        const values = [user_id, client_id, service_id, date, time];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    static async findByUserId(user_id) {
        const query = `
            SELECT a.*, c.name as client_name, c.phone as client_phone,
                   s.name as service_name, s.price as service_price, s.duration_minutes as service_duration
            FROM appointments a
            JOIN clients c ON a.client_id = c.id
            JOIN services s ON a.service_id = s.id
            WHERE a.user_id = $1
            ORDER BY a.date ASC, a.time ASC
        `;
        const result = await pool.query(query, [user_id]);
        return result.rows;
    }

    static async findById(id, user_id) {
        const query = `
            SELECT a.*, c.name as client_name, c.phone as client_phone,
                   s.name as service_name, s.price as service_price, s.duration_minutes as service_duration
            FROM appointments a
            JOIN clients c ON a.client_id = c.id
            JOIN services s ON a.service_id = s.id
            WHERE a.id = $1 AND a.user_id = $2
        `;
        const result = await pool.query(query, [id, user_id]);
        return result.rows[0];
    }

    static async findByDate(user_id, date) {
        const query = `
            SELECT a.*, c.name as client_name, c.phone as client_phone,
                   s.name as service_name, s.price as service_price, s.duration_minutes as service_duration
            FROM appointments a
            JOIN clients c ON a.client_id = c.id
            JOIN services s ON a.service_id = s.id
            WHERE a.user_id = $1 AND a.date = $2
            ORDER BY a.time ASC
        `;
        const result = await pool.query(query, [user_id, date]);
        return result.rows;
    }

    static async findUpcoming(user_id, days = 2) {
        const query = `
            SELECT a.*, c.name as client_name, c.phone as client_phone,
                   s.name as service_name, s.price as service_price, s.duration_minutes as service_duration
            FROM appointments a
            JOIN clients c ON a.client_id = c.id
            JOIN services s ON a.service_id = s.id
            WHERE a.user_id = $1
              AND a.done = FALSE
              AND a.date <= CURRENT_DATE + INTERVAL '${days} days'
            ORDER BY a.date ASC, a.time ASC
        `;
        const result = await pool.query(query, [user_id]);
        return result.rows;
    }

    static async update(id, user_id, updates) {
        const allowedFields = ['done', 'paid', 'sent', 'client_id', 'service_id', 'date', 'time'];
        const setClause = [];
        const values = [id, user_id];
        let paramIndex = 3;

        for (const [key, value] of Object.entries(updates)) {
            if (allowedFields.includes(key) && value !== undefined) {
                setClause.push(`${key} = $${paramIndex}`);
                values.push(value);
                paramIndex++;
            }
        }

        if (setClause.length === 0) return null;

        setClause.push('updated_at = CURRENT_TIMESTAMP');

        const query = `
            UPDATE appointments SET ${setClause.join(', ')}
            WHERE id = $1 AND user_id = $2
            RETURNING *
        `;

        const result = await pool.query(query, values);
        return result.rows[0];
    }

    static async delete(id, user_id) {
        const query = 'DELETE FROM appointments WHERE id = $1 AND user_id = $2';
        await pool.query(query, [id, user_id]);
        return true;
    }

    static async getStats(user_id) {
        const query = `
            SELECT
                COUNT(*) FILTER (WHERE done = FALSE AND date = CURRENT_DATE) as today_appointments,
                COUNT(*) FILTER (WHERE done = TRUE AND paid = FALSE) as pending_payments,
                SUM(s.price) FILTER (WHERE done = TRUE AND paid = FALSE) as amount_pending,
                SUM(s.price) FILTER (WHERE done = TRUE AND paid = TRUE) as amount_received
            FROM appointments a
            JOIN services s ON a.service_id = s.id
            WHERE a.user_id = $1
        `;
        const result = await pool.query(query, [user_id]);
        return result.rows[0];
    }
}

module.exports = Appointment;