const { horario } = require('../logic');

function makeContacto(overrides = {}) {
  return {
    nombre: 'Carlos',
    email: 'carlos@correo.com',
    mensaje: 'Quiero reservar una mesa',
    ...overrides
  };
}

function makeFecha({ dia = 3, hora = 12, minutos = 0 } = {}) {
  return new Date(2026, 8, 27 + dia, hora, minutos);
}

function makeHorario(overrides = {}) {
  const copia = JSON.parse(JSON.stringify(horario));
  Object.keys(overrides).forEach((dia) => {
    copia[dia] = { ...copia[dia], ...overrides[dia] };
  });
  return copia;
}

module.exports = { makeContacto, makeFecha, makeHorario };
