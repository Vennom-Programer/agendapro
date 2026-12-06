const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const Service = require('../models/Service');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Get all services
router.get('/', async (req, res) => {
    try {
        const services = await Service.findByUserId(req.user.id);
        res.json(services);
    } catch (error) {
        console.error('Get services error:', error);
        res.status(500).json({ error: 'Erro ao buscar serviços' });
    }
});

// Get service by ID
router.get('/:id', async (req, res) => {
    try {
        const service = await Service.findById(req.params.id, req.user.id);
        if (!service) {
            return res.status(404).json({ error: 'Serviço não encontrado' });
        }
        res.json(service);
    } catch (error) {
        console.error('Get service error:', error);
        res.status(500).json({ error: 'Erro ao buscar serviço' });
    }
});

// Create service
router.post('/', async (req, res) => {
    try {
        const { name, price, duration_minutes } = req.body;

        if (!name || name.trim().length < 2) {
            return res.status(400).json({ error: 'Nome do serviço é obrigatório' });
        }
        if (price === undefined || price === null || isNaN(parseFloat(price))) {
            return res.status(400).json({ error: 'Preço é obrigatório' });
        }

        const service = await Service.create({
            user_id: req.user.id,
            name,
            price,
            duration_minutes: duration_minutes || 30
        });

        res.status(201).json(service);
    } catch (error) {
        console.error('Create service error:', error);
        res.status(500).json({ error: 'Erro ao criar serviço' });
    }
});

// Update service
router.put('/:id', async (req, res) => {
    try {
        const { name, price, duration_minutes } = req.body;

        if (!name || name.trim().length < 2) {
            return res.status(400).json({ error: 'Nome do serviço é obrigatório' });
        }
        if (price === undefined || price === null || isNaN(parseFloat(price))) {
            return res.status(400).json({ error: 'Preço é obrigatório' });
        }

        const service = await Service.update(req.params.id, req.user.id, { name, price, duration_minutes });

        if (!service) {
            return res.status(404).json({ error: 'Serviço não encontrado' });
        }

        res.json(service);
    } catch (error) {
        console.error('Update service error:', error);
        res.status(500).json({ error: 'Erro ao atualizar serviço' });
    }
});

// Delete service
router.delete('/:id', async (req, res) => {
    try {
        await Service.delete(req.params.id, req.user.id);
        res.json({ success: true });
    } catch (error) {
        console.error('Delete service error:', error);
        res.status(500).json({ error: 'Erro ao excluir serviço' });
    }
});

module.exports = router;