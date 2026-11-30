require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(cors());
app.use(express.json());

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

app.get('/', (req, res) => {
  res.send('🚀 Servidor rodando! Conectado ao Supabase!');
});

app.get('/links', async (req, res) => {
  try {
    const { data, error } = await supabase.from('links').select('*');
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/links', async (req, res) => {
  try {
    const { titulo, url, descricao } = req.body;
    const { data, error } = await supabase
      .from('links')
      .insert([{ titulo, url, descricao }])
      .select();
    if (error) throw error;
    res.json(data[0]);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.put('/links/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { titulo, url, descricao } = req.body;
    const { data, error } = await supabase
      .from('links')
      .update({ titulo, url, descricao })
      .eq('id', id)
      .select();
    if (error) throw error;
    res.json(data[0]);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.delete('/links/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = await supabase
      .from('links')
      .delete()
      .eq('id', id);
    if (error) throw error;
    res.json({ mensagem: '✅ Link apagado com sucesso!' });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
});
// ✅ Salvar link
app.post('/salvar-link', async (req, res) => {
  try {
    const { titulo, url } = req.body;
    const { data, error } = await supabase
      .from('links')
      .insert([{ titulo, url }])
      .select();
    
    if (error) throw error;
    res.json({ sucesso: true, dados: data });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// ✅ Buscar todos os links salvos
app.get('/links-salvos', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('links')
      .select('*')
      .order('id', { ascending: false });
    
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});
