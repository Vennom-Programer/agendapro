const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
    try {
        const { name, email, phone, profession, password } = req.body;

        // Validation
        if (!name || name.trim().length < 3) {
            return res.status(400).json({ error: 'Nome deve ter pelo menos 3 caracteres' });
        }
        if (!profession) {
            return res.status(400).json({ error: 'Profissão é obrigatória' });
        }
        if (!phone || phone.replace(/\D/g, '').length < 10) {
            return res.status(400).json({ error: 'WhatsApp com DDD é obrigatório' });
        }
        if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
            return res.status(400).json({ error: 'E-mail inválido' });
        }
        if (!password || password.length < 8) {
            return res.status(400).json({ error: 'Senha deve ter pelo menos 8 caracteres' });
        }

        const user = await User.create({ name, email, phone, profession, password });

        const token = jwt.sign(
            { userId: user.id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        res.status(201).json({
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                profession: user.profession,
                is_demo: user.is_demo
            },
            token
        });
    } catch (error) {
        if (error.code === '23505') { // Unique violation
            return res.status(400).json({ error: 'Este e-mail já tem cadastro. Entre com sua senha.' });
        }
        console.error('Register error:', error);
        res.status(500).json({ error: 'Erro ao criar conta' });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'E-mail e senha são obrigatórios' });
        }

        const user = await User.findByEmail(email);
        if (!user) {
            return res.status(401).json({ error: 'E-mail ou senha incorretos.' });
        }

        const validPassword = await User.verifyPassword(password, user.password_hash);
        if (!validPassword) {
            return res.status(401).json({ error: 'E-mail ou senha incorretos.' });
        }

        const token = jwt.sign(
            { userId: user.id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        res.json({
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                profession: user.profession,
                is_demo: user.is_demo
            },
            token
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Erro ao fazer login' });
    }
});

// Demo login
router.post('/demo', async (req, res) => {
    try {
        const user = await User.createDemoUser();

        const token = jwt.sign(
            { userId: user.id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        res.json({
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                profession: user.profession,
                is_demo: user.is_demo
            },
            token
        });
    } catch (error) {
        console.error('Demo login error:', error);
        res.status(500).json({ error: 'Erro ao acessar demo' });
    }
});

// Get current user
router.get('/me', async (req, res) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({ error: 'Token de acesso necessário' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({ error: 'Usuário não encontrado' });
        }

        res.json({
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                profession: user.profession,
                is_demo: user.is_demo
            }
        });
    } catch (error) {
        console.error('Get me error:', error);
        res.status(403).json({ error: 'Token inválido ou expirado' });
    }
});

module.exports = router;