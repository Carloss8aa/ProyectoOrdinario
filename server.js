const express = require('express');
const path = require('path');
const { horario, validarContacto, HorarioService } = require('./logic');

const app = express();
app.use(express.json());
app.use(express.static(__dirname));

let contactos = [
  { id: 1, nombre: 'Ana López', email: 'ana@correo.com', mensaje: 'Consulta de menú' }
];
let nextId = 2;

const menu = [
  { id: 1, categoria: 'bebidas', nombre: 'Long Black', precio: 60 },
  { id: 2, categoria: 'bebidas', nombre: 'Espresso', precio: 34 },
  { id: 3, categoria: 'alimentos', nombre: 'Chilaquiles', precio: 93 },
  { id: 4, categoria: 'panaderia', nombre: 'Rol de Canela', precio: 29 }
];

// Página principal
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'Cafelezakia.html'));
});

// 1. Auth (para probar Security y {{authToken}} en Postman)
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (email === 'admin@cafelezakia.com' && password === 'Cafele2026!') {
    return res.status(200).json({ token: 'Bearer token-cafele-2026', user: email });
  }
  return res.status(401).json({ error: 'Credenciales inválidas' });
});

// 2. Consultar menú
app.get('/api/menu', (req, res) => {
  const { categoria } = req.query;
  if (categoria) {
    return res.status(200).json(menu.filter(item => item.categoria === categoria));
  }
  return res.status(200).json(menu);
});

// 3. Consultar horario y estado actual
app.get('/api/horario', (req, res) => {
  const service = new HorarioService(horario, () => new Date());
  res.status(200).json({ horario, estadoActual: service.estado() });
});

// 4. CRUD de Contactos (para Postman y cy.intercept en Cypress)
app.get('/api/contactos', (req, res) => {
  res.status(200).json(contactos);
});

app.get('/api/contactos/:id', (req, res) => {
  const item = contactos.find(c => c.id === Number(req.params.id));
  if (!item) return res.status(404).json({ error: 'Contacto no encontrado' });
  res.status(200).json(item);
});

app.post('/api/contactos', (req, res) => {
  const { nombre, email, mensaje } = req.body;
  if (!validarContacto(nombre || '', email || '', mensaje || '')) {
    return res.status(400).json({ error: 'Todos los campos son obligatorios' });
  }
  if (!String(email).includes('@')) {
    return res.status(400).json({ error: 'Formato de email inválido' });
  }
  const nuevo = { id: nextId++, nombre, email, mensaje };
  contactos.push(nuevo);
  res.status(201).json(nuevo);
});

app.put('/api/contactos/:id', (req, res) => {
  const idx = contactos.findIndex(c => c.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Contacto no encontrado' });
  const { nombre, email, mensaje } = req.body;
  if (!validarContacto(nombre || '', email || '', mensaje || '')) {
    return res.status(400).json({ error: 'Todos los campos son obligatorios' });
  }
  contactos[idx] = { id: contactos[idx].id, nombre, email, mensaje };
  res.status(200).json(contactos[idx]);
});

app.delete('/api/contactos/:id', (req, res) => {
  const idx = contactos.findIndex(c => c.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Contacto no encontrado' });
  const eliminado = contactos.splice(idx, 1)[0];
  res.status(200).json({ message: 'Contacto eliminado', eliminado });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Cafele Zakia corriendo en el puerto ${PORT}`);
});