const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const Appointment = require('../models/Appointment');
const Client = require('../models/Client');
const Service = require('../models/Service');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Get all appointments for user
router.get('/', async (req, res) => {
    try {
        const appointments = await Appointment.findByUserId(req.user.id);
        res.json(appointments);
    } catch (error) {
        console.error('Get appointments error:', error);
        res.status(500).json({ error: 'Erro ao buscar agendamentos' });
    }
});

// Get appointments by date
router.get('/date/:date', async (req, res) => {
    try {
        const { date } = req.params;
        // Validate date format YYYY-MM-DD
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({ error: 'Formato de data inválido. Use YYYY-MM-DD' });
        }
        const appointments = await Appointment.findByDate(req.user.id, date);
        res.json(appointments);
    } catch (error) {
        console.error('Get appointments by date error:', error);
        res.status(500).json({ error: 'Erro ao buscar agendamentos da data' });
    }
});

// Get upcoming appointments (for reminders)
router.get('/upcoming', async (req, res) => {
    try {
        const { days = 2 } = req.query;
        const appointments = await Appointment.findUpcoming(req.user.id, parseInt(days));
        res.json(appointments);
    } catch (error) {
        console.error('Get upcoming appointments error:', error);
        res.status(500).json({ error: 'Erro ao buscar próximos agendamentos' });
    }
});

// Get appointment stats
router.get('/stats', async (req, res) => {
    try {
        const stats = await Appointment.getStats(req.user.id);
        res.json(stats);
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({ error: 'Erro ao buscar estatísticas' });
    }
});

// Get appointment by ID
router.get('/:id', async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id, req.user.id);
        if (!appointment) {
            return res.status(404).json({ error: 'Agendamento não encontrado' });
        }
        res.json(appointment);
    } catch (error) {
        console.error('Get appointment error:', error);
        res.status(500).json({ error: 'Erro ao buscar agendamento' });
    }
});

// Create appointment
router.post('/', async (req, res) => {
    try {
        const { client_id, service_id, date, time } = req.body;

        if (!client_id || !service_id || !date || !time) {
            return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
        }

        // Verify client belongs to user
        const client = await Client.findById(client_id, req.user.id);
        if (!client) {
            return res.status(404).json({ error: 'Cliente não encontrado' });
        }

        // Verify service belongs to user
        const service = await Service.findById(service_id, req.user.id);
        if (!service) {
            return res.status(404).json({ error: 'Serviço não encontrado' });
        }

        // Validate date format
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({ error: 'Formato de data inválido. Use YYYY-MM-DD' });
        }

        // Validate time format
        if (!/^\d{2}:\d{2}$/.test(time)) {
            return res.status(400).json({ error: 'Formato de hora inválido. Use HH:MM' });
        }

        const appointment = await Appointment.create({
            user_id: req.user.id,
            client_id,
            service_id,
            date,
            time
        });

        res.status(201).json(appointment);
    } catch (error) {
        console.error('Create appointment error:', error);
        res.status(500).json({ error: 'Erro ao criar agendamento' });
    }
});

// Update appointment
router.patch('/:id', async (req, res) => {
    try {
        const { client_id, service_id, date, time, done, paid, sent } = req.body;

        // If client_id is being updated, verify it belongs to user
        if (client_id) {
            const client = await Client.findById(client_id, req.user.id);
            if (!client) {
                return res.status(404).json({ error: 'Cliente não encontrado' });
            }
        }

        // If service_id is being updated, verify it belongs to user
        if (service_id) {
            const service = await Service.findById(service_id, req.user.id);
            if (!service) {
                return res.status(404).json({ error: 'Serviço não encontrado' });
            }
        }

        // Validate date format if provided
        if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({ error: 'Formato de data inválido. Use YYYY-MM-DD' });
        }

        // Validate time format if provided
        if (time && !/^\d{2}:\d{2}$/.test(time)) {
            return res.status(400).json({ error: 'Formato de hora inválido. Use HH:MM' });
        }

        const appointment = await Appointment.update(req.params.id, req.user.id, {
            client_id,
            service_id,
            date,
            time,
            done,
            paid,
            sent
        });

        if (!appointment) {
            return res.status(404).json({ error: 'Agendamento não encontrado' });
        }

        res.json(appointment);
    } catch (error) {
        console.error('Update appointment error:', error);
        res.status(500).json({ error: 'Erro ao atualizar agendamento' });
    }
});

// Delete appointment
router.delete('/:id', async (req, res) => {
    try {
        await Appointment.delete(req.params.id, req.user.id);
        res.json({ success: true });
    } catch (error) {
        console.error('Delete appointment error:', error);
        res.status(500).json({ error: 'Erro ao excluir agendamento' });
    }
});

module.exports = router;