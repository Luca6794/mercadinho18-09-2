const express = require('express');
const path = require('path');
const cors = require('cors');
const connection = require('./models/db');

const app = express();
const PORT = 8080;

// Serve arquivos estáticos da pasta 'src'
app.use(express.static(path.join(__dirname, 'src')));

// Rota para servir o index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'src', 'index.html'));
});

// Rota para listar os produtos
app.get('/produtos', (req, res) => {
    const sql = 'SELECT * FROM produtos';
    connection.query(sql, (err, results) => {
        if (err) {
            console.error('Erro ao buscar produtos:', err);
            return res.status(500).json({ error: 'Erro ao buscar produtos' });
        }
        res.json(results);
    });
});

// Rota para adicionar um novo produto
app.post('/produtos', (req, res) => {
    const { nome, preco } = req.body;
    const sql = 'INSERT INTO produtos (nome, preco) VALUES (?, ?)';
    connection.query(sql, [nome, preco], (err, result) => {
        if (err) {
            console.error('Erro ao adicionar produto:', err);
            return res.status(500).json({ error: 'Erro ao adicionar produto' });
        }
        res.status(201).json({ id: result.insertId, nome, preco });
    });
});

// Rota para atualizar um produto existente
app.put('/produtos/:id', (req, res) => {
    const { id } = req.params;
    const { nome, preco } = req.body;
    const sql = 'UPDATE produtos SET nome = ?, preco = ? WHERE id = ?';
    connection.query(sql, [nome, preco, id], (err, result) => {
        if (err) {
            console.error('Erro ao atualizar produto:', err);
            return res.status(500).json({ error: 'Erro ao atualizar produto' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Produto não encontrado' });
        }
        res.json({ id, nome, preco });
    });
});

// Rota para deletar um produto
app.delete('/produtos/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM produtos WHERE id = ?';
    connection.query(sql, [id], (err, result) => {
        if (err) {
            console.error('Erro ao deletar produto:', err);
            return res.status(500).json({ error: 'Erro ao deletar produto' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Produto não encontrado' });
        }
        res.json({ message: 'Produto deletado com sucesso' });
    });
});

// Inicia o servidor
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
