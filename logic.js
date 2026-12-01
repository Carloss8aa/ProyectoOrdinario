const horario = {
  0: { apertura: 7, cierre: 22 },
  1: { apertura: 7, cierre: 22 },
  2: { apertura: 7, cierre: 22 },
  3: { apertura: 7, cierre: 21 },
  4: { apertura: 7, cierre: 22 },
  5: { apertura: 7, cierre: 22 },
  6: { apertura: 7, cierre: 22 }
};

function validarContacto(nombre, email, mensaje) {
  return nombre !== '' && email !== '' && mensaje !== '';
}

class HorarioService {
  constructor(horario, obtenerFecha) {
    this.horario = horario;
    this.obtenerFecha = obtenerFecha;
  }

  estado() {
    const ahora = this.obtenerFecha();
    const dia = ahora.getDay();
    const hora = ahora.getHours() + ahora.getMinutes() / 60;
    const { apertura, cierre } = this.horario[dia];

    if (hora < apertura || hora >= cierre) {
      return `Cerrado · Abre a las ${apertura}:00`;
    }

    const minutos = Math.round((cierre - hora) * 60);

    if (minutos >= 60) {
      return `Abierto · Cierra en ${Math.floor(minutos / 60)}h ${minutos % 60}min`;
    }

    return `Abierto · Cierra en ${minutos} min`;
  }
}

module.exports = { horario, validarContacto, HorarioService };
