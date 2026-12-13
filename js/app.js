import { EstadoAplicacion } from './core/EstadoAplicacion.js';
import { GestorVistas } from './core/GestorVistas.js';
import { VistaMaison } from './vistas/VistaMaison.js';
import { VistaColecciones } from './vistas/VistaColecciones.js';
import { VistaGala } from './vistas/VistaGala.js';
import { VistaNovia } from './vistas/VistaNovia.js';
import { VistaQuincianera } from './vistas/VistaQuincianera.js';
import { VistaPersonalizacion } from './vistas/VistaPersonalizacion.js';
import { VistaTecnicasArtesanales } from './vistas/VistaTecnicasArtesanales.js';
import { VistaPasarelas } from './vistas/VistaPasarelas.js';
import { VistaRevistaEditorial } from './vistas/VistaRevistaEditorial.js';
import { VistaDetallePrenda } from './vistas/VistaDetallePrenda.js';
import { VistaCitas } from './vistas/VistaCitas.js';
import { VistaMiEspacio } from './vistas/VistaMiEspacio.js';
import { VistaBackstage } from './vistas/VistaBackstage.js';

class App {
    constructor() {
        this.contenedorMain = document.querySelector('main');
        this.botonesVista = document.querySelectorAll('[data-vista]');
        this.botonesGrupo = document.querySelectorAll('.btn-grupo-nav');
        this.gruposNav = document.querySelectorAll('.grupo-nav');
        this.estado = new EstadoAplicacion();
        this.gestorVistas = new GestorVistas(
            this.contenedorMain,
            this.botonesVista,
            this.estado
        );
    }

    obtenerVistaRegistrada(clave) {
        const registro = this.gestorVistas?.vistas;
        if (!registro) return null;
        if (registro instanceof Map) {
            return registro.get(clave) ?? null;
        }
        return registro[clave] ?? null;
    }

    registrarVistas() {
        const casaDeModas = this.estado.getCasaDeModas();

        const vistaDetallePrenda = new VistaDetallePrenda({
            casaDeModas,
            onVolver: (vistaDestino) => {
                const destino = vistaDestino || 'colecciones';
                this.gestorVistas.mostrar(destino);
                this.abrirGrupoDeVista(destino);
                this.cerrarMenuMovil();
            },
            onCotizarPrenda: (prenda) => {
                const vistaCot = this.obtenerVistaRegistrada('personalizacion');
                if (vistaCot && typeof vistaCot.aplicarPrendaInicial === 'function') {
                    vistaCot.aplicarPrendaInicial(prenda);
                } else if (vistaCot?.config && prenda?.claveVista) {
                    vistaCot.config.division = prenda.claveVista;
                }
                this.gestorVistas.mostrar('personalizacion');
                this.abrirGrupoDeVista('personalizacion');
                this.cerrarMenuMovil();
            },
            onAgendarCita: (prenda) => {
                const vistaCitas = this.obtenerVistaRegistrada('citas');
                vistaCitas?.preconfigurarCita?.(prenda);
                this.gestorVistas.mostrar('citas');
                this.abrirGrupoDeVista('citas');
                this.cerrarMenuMovil();
            }
        });

        this.gestorVistas.registrarVista('detalle-prenda', vistaDetallePrenda);

        this.gestorVistas.registrarVista(
            'inicio',
            new VistaMaison({
                destacados: casaDeModas.obtenerDestacados(),
                onVerDetalle: (prenda, vistaOrigen) => {
                    vistaDetallePrenda.establecerPrenda(prenda, vistaOrigen);
                    this.gestorVistas.mostrar('detalle-prenda');
                }
            })
        );

        this.gestorVistas.registrarVista(
            'colecciones',
            new VistaColecciones({
                casaDeModas,
                onVerDetalle: (prenda, vistaOrigen) => {
                    vistaDetallePrenda.establecerPrenda(prenda, vistaOrigen);
                    this.gestorVistas.mostrar('detalle-prenda');
                }
            })
        );

        this.gestorVistas.registrarVista(
            'gala',
            new VistaGala({
                casaDeModas
            })
        );

        this.gestorVistas.registrarVista(
            'novia',
            new VistaNovia({
                casaDeModas
            })
        );

        this.gestorVistas.registrarVista(
            'xvanos',
            new VistaQuincianera({
                casaDeModas
            })
        );

        this.gestorVistas.registrarVista(
            'personalizacion',
            new VistaPersonalizacion({
                casaDeModas
            })
        );

        this.gestorVistas.registrarVista(
            'tecnicas',
            new VistaTecnicasArtesanales({
                onIrAPersonalizacion: (tecnica) => {
                    const vistaCot = this.obtenerVistaRegistrada('personalizacion');
                    if (vistaCot?.config && tecnica?.id === 'bordado-pedreria') {
                        if (!Array.isArray(vistaCot.config.detalles)) {
                            vistaCot.config.detalles = [];
                        }
                        if (!vistaCot.config.detalles.includes('bordado')) {
                            vistaCot.config.detalles.push('bordado');
                        }
                    }
                    this.gestorVistas.mostrar('personalizacion');
                    this.abrirGrupoDeVista('personalizacion');
                }
            })
        );

        this.gestorVistas.registrarVista(
            'pasarelas',
            new VistaPasarelas({
                onSolicitarCita: (evento) => {
                    const vistaCitas = this.obtenerVistaRegistrada('citas');
                    vistaCitas?.preconfigurarCita?.(evento);
                    this.gestorVistas.mostrar('citas');
                    this.abrirGrupoDeVista('citas');
                }
            })
        );

        this.gestorVistas.registrarVista(
            'revista',
            new VistaRevistaEditorial({
                onIrAColeccion: (vistaClave) => {
                    this.gestorVistas.mostrar(vistaClave || 'colecciones');
                    this.abrirGrupoDeVista(vistaClave || 'colecciones');
                },
                onIrAPersonalizacion: () => {
                    this.gestorVistas.mostrar('personalizacion');
                    this.abrirGrupoDeVista('personalizacion');
                }
            })
        );

        this.gestorVistas.registrarVista(
            'citas',
            new VistaCitas({
                estado: this.estado,
                casaDeModas
            })
        );

        this.gestorVistas.registrarVista(
            'mi-espacio',
            new VistaMiEspacio({
                estado: this.estado,
                casaDeModas,
                onIrAColecciones: () => {
                    this.gestorVistas.mostrar('colecciones');
                    this.abrirGrupoDeVista('colecciones');
                },
                onIrAPersonalizacion: () => {
                    this.gestorVistas.mostrar('personalizacion');
                    this.abrirGrupoDeVista('personalizacion');
                },
                onIrACitas: () => {
                    this.gestorVistas.mostrar('citas');
                    this.abrirGrupoDeVista('citas');
                }
            })
        );

        this.gestorVistas.registrarVista(
            'backstage',
            new VistaBackstage({
                estado: this.estado,
                casaDeModas,
                onVolverMaison: () => {
                    this.gestorVistas.mostrar('inicio');
                    this.abrirGrupoDeVista('inicio');
                }
            })
        );
    }

    obtenerBotonMenuMovil() {
        return document.querySelector(
            '[data-menu-toggle], #btn-menu, .btn-menu, .btn-menu-movil, .menu-toggle, .hamburguesa'
        );
    }

    establecerMenuMovilAbierto(abierto) {
        const nav = document.querySelector('.contenedor > nav, nav');
        const botonMenu = this.obtenerBotonMenuMovil();

        document.body.classList.toggle('menu-abierto', abierto);
        nav?.classList.toggle('is-open', abierto);
        nav?.classList.toggle('abierto', abierto);

        if (botonMenu) {
            botonMenu.setAttribute('aria-expanded', abierto ? 'true' : 'false');
        }
    }

    cerrarMenuMovil() {
        this.establecerMenuMovilAbierto(false);
    }

    cerrarTodosLosGrupos(excepcion = null) {
        this.gruposNav.forEach((grupo) => {
            if (grupo === excepcion) return;
            grupo.classList.remove('is-open');
            const trigger = grupo.querySelector('.btn-grupo-nav');
            if (trigger) {
                trigger.setAttribute('aria-expanded', 'false');
            }
        });
    }

    abrirGrupoDeVista(destino) {
        const botonActivo = document.querySelector(`[data-vista="${destino}"]`);
        const grupoPadre = botonActivo?.closest('.grupo-nav') ?? null;

        this.cerrarTodosLosGrupos(grupoPadre);

        if (grupoPadre) {
            grupoPadre.classList.add('is-open');
            const trigger = grupoPadre.querySelector('.btn-grupo-nav');
            if (trigger) {
                trigger.setAttribute('aria-expanded', 'true');
            }
        }
    }

    configurarEventos() {
        const botonMenuMovil = this.obtenerBotonMenuMovil();
        botonMenuMovil?.addEventListener('click', (e) => {
            e.stopPropagation();
            const estaAbierto = document.body.classList.contains('menu-abierto');
            this.establecerMenuMovilAbierto(!estaAbierto);
        });

        this.botonesGrupo.forEach((botonGrupo) => {
            botonGrupo.addEventListener('click', () => {
                const grupo = botonGrupo.closest('.grupo-nav');
                if (!grupo) return;

                const estabaAbierto = grupo.classList.contains('is-open');
                this.cerrarTodosLosGrupos();

                if (!estabaAbierto) {
                    grupo.classList.add('is-open');
                    botonGrupo.setAttribute('aria-expanded', 'true');
                }
            });
        });

        this.botonesVista.forEach((boton) => {
            boton.addEventListener('click', () => {
                const destino = boton.dataset.vista;
                if (destino) {
                    this.gestorVistas.mostrar(destino);
                    this.abrirGrupoDeVista(destino);
                    this.cerrarMenuMovil();
                }
            });
        });
    }

    iniciar() {
        this.registrarVistas();
        this.configurarEventos();
        this.cerrarMenuMovil();
        const vistaInicial = this.estado.getVistaActual() || 'inicio';
        this.gestorVistas.mostrar(vistaInicial);
        this.abrirGrupoDeVista(vistaInicial);
    }
}

const aplicacion = new App();
aplicacion.iniciar();