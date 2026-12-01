const contactoValido = {
  nombre: 'Carlos',
  email: 'carlos@correo.com',
  mensaje: 'Quiero reservar una mesa'
};

const contactoSinNombre = {
  nombre: '',
  email: 'carlos@correo.com',
  mensaje: 'Quiero reservar una mesa'
};

const contactoSinEmail = {
  nombre: 'Carlos',
  email: '',
  mensaje: 'Quiero reservar una mesa'
};

const contactoSinMensaje = {
  nombre: 'Carlos',
  email: 'carlos@correo.com',
  mensaje: ''
};

module.exports = {
  contactoValido,
  contactoSinNombre,
  contactoSinEmail,
  contactoSinMensaje
};
