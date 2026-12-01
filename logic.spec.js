const { horario, validarContacto, HorarioService } = require('./logic');
const {
  contactoValido,
  contactoSinNombre,
  contactoSinEmail,
  contactoSinMensaje
} = require('./fixtures/contactos');
const { miercoles0600, miercoles1500, miercoles2030 } = require('./fixtures/fechas');
const { makeContacto, makeFecha, makeHorario } = require('./fixtures/factories');

describe('Pruebas unitarias de logic.js', () => {
  let horarioOriginal;
  let horarioPrueba;
  let relojMock;
  let servicio;

  beforeAll(() => {
    horarioOriginal = JSON.stringify(horario);
  });

  beforeEach(() => {
    horarioPrueba = makeHorario();
    relojMock = jest.fn();
    servicio = new HorarioService(horarioPrueba, relojMock);
  });

  afterEach(() => {
    jest.clearAllMocks();
    horarioPrueba = null;
  });

  afterAll(() => {
    horarioOriginal = null;
    relojMock = null;
    servicio = null;
  });

  describe('validarContacto con fixtures estáticos', () => {
    test('regresa true cuando todos los campos están llenos', () => {
      const { nombre, email, mensaje } = contactoValido;

      const resultado = validarContacto(nombre, email, mensaje);

      expect(resultado).toBe(true);
    });

    test('regresa false cuando falta el nombre', () => {
      const { nombre, email, mensaje } = contactoSinNombre;

      const resultado = validarContacto(nombre, email, mensaje);

      expect(resultado).toBe(false);
    });

    test('regresa false cuando falta el email', () => {
      const { nombre, email, mensaje } = contactoSinEmail;

      const resultado = validarContacto(nombre, email, mensaje);

      expect(resultado).toBe(false);
    });

    test('regresa false cuando falta el mensaje', () => {
      const { nombre, email, mensaje } = contactoSinMensaje;

      const resultado = validarContacto(nombre, email, mensaje);

      expect(resultado).toBe(false);
    });
  });

  describe('validarContacto con factory', () => {
    test('regresa true cuando el factory solo cambia el nombre', () => {
      const { nombre, email, mensaje } = makeContacto({ nombre: 'Aurora' });

      const resultado = validarContacto(nombre, email, mensaje);

      expect(resultado).toBe(true);
    });

    test.each(['nombre', 'email', 'mensaje'])(
      'regresa false cuando el factory deja vacío el campo %s',
      (campo) => {
        const contacto = makeContacto({ [campo]: '' });

        const resultado = validarContacto(contacto.nombre, contacto.email, contacto.mensaje);

        expect(resultado).toBe(false);
      }
    );
  });

  describe('HorarioService.estado con fechas estáticas', () => {
    test('indica abierto y faltan 30 min para cerrar', () => {
      relojMock.mockReturnValue(miercoles2030);

      const resultado = servicio.estado();

      expect(resultado).toBe('Abierto · Cierra en 30 min');
    });

    test('consulta el reloj una sola vez y calcula horas completas', () => {
      relojMock.mockReturnValue(miercoles1500);

      const resultado = servicio.estado();

      expect(relojMock).toHaveBeenCalledTimes(1);
      expect(resultado).toBe('Abierto · Cierra en 6h 0min');
    });

    test('indica cerrado antes de la apertura', () => {
      relojMock.mockReturnValue(miercoles0600);

      const resultado = servicio.estado();

      expect(resultado).toBe('Cerrado · Abre a las 7:00');
    });
  });

  describe('HorarioService.estado con factories', () => {
    test('el miércoles ya está cerrado a las 21:00', () => {
      relojMock.mockReturnValue(makeFecha({ dia: 3, hora: 21 }));

      const resultado = servicio.estado();

      expect(resultado).toBe('Cerrado · Abre a las 7:00');
    });

    test('el jueves sigue abierto a las 21:00', () => {
      relojMock.mockReturnValue(makeFecha({ dia: 4, hora: 21 }));

      const resultado = servicio.estado();

      expect(resultado).toBe('Abierto · Cierra en 1h 0min');
    });

    test('combina horas y minutos cuando falta más de una hora', () => {
      relojMock.mockReturnValue(makeFecha({ dia: 4, hora: 20, minutos: 30 }));

      const resultado = servicio.estado();

      expect(resultado).toBe('Abierto · Cierra en 1h 30min');
    });

    test('usa solo minutos cuando falta menos de una hora', () => {
      relojMock.mockReturnValue(makeFecha({ dia: 4, hora: 21, minutos: 1 }));

      const resultado = servicio.estado();

      expect(resultado).toBe('Abierto · Cierra en 59 min');
    });

    test('a la hora exacta de apertura ya está abierto', () => {
      relojMock.mockReturnValue(makeFecha({ dia: 3, hora: 7 }));

      const resultado = servicio.estado();

      expect(resultado).toBe('Abierto · Cierra en 14h 0min');
    });

    test('el domingo por la noche está cerrado', () => {
      relojMock.mockReturnValue(makeFecha({ dia: 0, hora: 23 }));

      const resultado = servicio.estado();

      expect(resultado).toBe('Cerrado · Abre a las 7:00');
    });
  });

  describe('HorarioService.estado con horario personalizado', () => {
    test('respeta una apertura distinta definida con el factory', () => {
      const horarioTarde = makeHorario({ 3: { apertura: 9 } });
      const servicioTarde = new HorarioService(horarioTarde, relojMock);
      relojMock.mockReturnValue(makeFecha({ dia: 3, hora: 8 }));

      const resultado = servicioTarde.estado();

      expect(resultado).toBe('Cerrado · Abre a las 9:00');
    });
  });

  describe('aislamiento entre pruebas', () => {
    test('modificar el horario de prueba cambia el resultado solo aquí', () => {
      horarioPrueba[3].cierre = 23;
      relojMock.mockReturnValue(makeFecha({ dia: 3, hora: 21 }));

      const resultado = servicio.estado();

      expect(resultado).toBe('Abierto · Cierra en 2h 0min');
    });

    test('la siguiente prueba vuelve a recibir el horario original', () => {
      relojMock.mockReturnValue(makeFecha({ dia: 3, hora: 21 }));

      const resultado = servicio.estado();

      expect(resultado).toBe('Cerrado · Abre a las 7:00');
    });

    test('el horario exportado por logic.js nunca fue modificado', () => {
      const actual = JSON.stringify(horario);

      expect(actual).toBe(horarioOriginal);
    });

    test('el mock del reloj no conserva llamadas de pruebas anteriores', () => {
      expect(relojMock).not.toHaveBeenCalled();
    });
  });
});
