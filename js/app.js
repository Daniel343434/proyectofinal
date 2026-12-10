import { EstadoAplicacion } from './core/EstadoAplicacion.js';
import { GestorVistas } from './core/GestorVistas.js';
import { VistaMaison } from './vistas/VistaMaison.js';
import { VistaColecciones } from './vistas/VistaColecciones.js';
import { VistaGala } from './vistas/VistaGala.js';
import { VistaNovia } from './vistas/VistaNovia.js';
import { VistaQuincianera } from './vistas/VistaQuincianera.js';
import { VistaPersonalizacion } from './vistas/VistaPersonalizacion.js';
import { VistaTecnicasArtesanales } from './vistas/VistaTecnicasArtesanales.js';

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

    registrarVistas() {
        const casaDeModas = this.estado.getCasaDeModas();

        this.gestorVistas.registrarVista(
            'inicio',
            new VistaMaison({
                destacados: casaDeModas.obtenerDestacados()
            })
        );

        this.gestorVistas.registrarVista(
            'colecciones',
            new VistaColecciones({
                casaDeModas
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
                    const vistaCot = this.gestorVistas.vistas.personalizacion;
                    if (vistaCot && tecnica?.id === 'bordado-pedreria') {
                        if (!vistaCot.config.detalles.includes('bordado')) {
                            vistaCot.config.detalles.push('bordado');
                        }
                    }
                    this.gestorVistas.mostrar('personalizacion');
                    this.abrirGrupoDeVista('personalizacion');
                }
            })
        );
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
                }
            });
        });
    }

    iniciar() {
        this.registrarVistas();
        this.configurarEventos();
        const vistaInicial = this.estado.getVistaActual() || 'inicio';
        this.gestorVistas.mostrar(vistaInicial);
        this.abrirGrupoDeVista(vistaInicial);
    }
}

const aplicacion = new App();
aplicacion.iniciar();