const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const Client = require('../models/Client');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Get all clients
router.get('/', async (req, res) => {
    try {
        const clients = await Client.findByUserId(req.user.id);
        res.json(clients);
    } catch (error) {
        console.error('Get clients error:', error);
        res.status(500).json({ error: 'Erro ao buscar clientes' });
    }
});

// Get client by ID
router.get('/:id', async (req, res) => {
    try {
        const client = await Client.findById(req.params.id, req.user.id);
        if (!client) {
            return res.status(404).json({ error: 'Cliente não encontrado' });
        }
        res.json(client);
    } catch (error) {
        console.error('Get client error:', error);
        res.status(500).json({ error: 'Erro ao buscar cliente' });
    }
});

// Create client
router.post('/', async (req, res) => {
    try {
        const { name, phone } = req.body;

        if (!name || name.trim().length < 3) {
            return res.status(400).json({ error: 'Nome deve ter pelo menos 3 caracteres' });
        }

        const client = await Client.create({
            user_id: req.user.id,
            name,
            phone: phone || ''
        });

        res.status(201).json(client);
    } catch (error) {
        console.error('Create client error:', error);
        res.status(500).json({ error: 'Erro ao criar cliente' });
    }
});

// Update client
router.put('/:id', async (req, res) => {
    try {
        const { name, phone } = req.body;

        if (!name || name.trim().length < 3) {
            return res.status(400).json({ error: 'Nome deve ter pelo menos 3 caracteres' });
        }

        const client = await Client.update(req.params.id, req.user.id, { name, phone });

        if (!client) {
            return res.status(404).json({ error: 'Cliente não encontrado' });
        }

        res.json(client);
    } catch (error) {
        console.error('Update client error:', error);
        res.status(500).json({ error: 'Erro ao atualizar cliente' });
    }
});

// Delete client
router.delete('/:id', async (req, res) => {
    try {
        await Client.delete(req.params.id, req.user.id);
        res.json({ success: true });
    } catch (error) {
        console.error('Delete client error:', error);
        res.status(500).json({ error: 'Erro ao excluir cliente' });
    }
});

module.exports = router;