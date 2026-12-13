import { TarjetaPrenda } from '../componentes/TarjetaPrenda.js';

const FILTROS_COLECCION = [
    { clave: 'todas', etiqueta: 'Todas las obras' },
    { clave: 'gala', etiqueta: 'Gala' },
    { clave: 'xvanos', etiqueta: 'XV Años' },
    { clave: 'novia', etiqueta: 'Novia' }
];

export class VistaColecciones {
    constructor(datos = {}) {
        this.casaDeModas = datos.casaDeModas ?? null;
        this.prendasIniciales = Array.isArray(datos.prendas) ? datos.prendas : null;
        this.filtroActual = datos.filtroInicial ?? 'todas';
        this.onVerDetalle = typeof datos.onVerDetalle === 'function'
            ? datos.onVerDetalle
            : null;
    }

    obtenerCatalogoActual() {
        if (typeof this.casaDeModas?.obtenerTodas === 'function') {
            return this.casaDeModas.obtenerTodas();
        }
        if (Array.isArray(this.casaDeModas?.prendas)) {
            return this.casaDeModas.prendas.filter((p) => p.activo !== false);
        }
        return Array.isArray(this.prendasIniciales) ? this.prendasIniciales : [];
    }

    obtenerPrendasFiltradas() {
        if (this.filtroActual === 'todas') {
            return this.obtenerCatalogoActual();
        }
        if (typeof this.casaDeModas?.obtenerPorVista === 'function') {
            return this.casaDeModas.obtenerPorVista(this.filtroActual);
        }
        return this.obtenerCatalogoActual().filter((pieza) => pieza.claveVista === this.filtroActual);
    }

    renderFiltros() {
        return FILTROS_COLECCION.map((filtro) => {
            const activa = this.filtroActual === filtro.clave ? 'is-active' : '';
            return `
                <button
                    type="button"
                    class="boton-filtro ${activa}"
                    data-filtro="${filtro.clave}"
                >
                    ${filtro.etiqueta}
                </button>
            `;
        }).join('');
    }

    renderTarjetas() {
        const piezas = this.obtenerPrendasFiltradas();
        if (!piezas.length) {
            return `<p class="mensaje-vacio">No hay diseños disponibles para esta categoría por el momento.</p>`;
        }
        return piezas.map((pieza) => TarjetaPrenda.render(pieza)).join('');
    }

    render() {
        return `
            <section class="vista-maison" aria-label="Colecciones de la casa">
                <div class="hero-editorial">
                    <span class="sobretitulo">Catálogo General</span>
                    <h2>Colecciones de temporada</h2>
                    <p>Explora el repertorio completo de gala, XV años y novia con siluetas concebidas para brillar bajo los reflectores.</p>
                </div>

                <div class="barra-filtros" role="group" aria-label="Filtrar colecciones">
                    ${this.renderFiltros()}
                </div>

                <div class="grid-destacados">
                    ${this.renderTarjetas()}
                </div>
            </section>
        `;
    }

    despuesDeRenderizar(contenedorPrincipal) {
        if (!contenedorPrincipal) return;

        const botonesFiltro = contenedorPrincipal.querySelectorAll('.boton-filtro');
        botonesFiltro.forEach((boton) => {
            boton.addEventListener('click', () => {
                const nuevaClave = boton.dataset.filtro;
                if (!nuevaClave || nuevaClave === this.filtroActual) return;

                this.filtroActual = nuevaClave;
                contenedorPrincipal.innerHTML = this.render();
                this.despuesDeRenderizar(contenedorPrincipal);
            });
        });

        const botonesDetalle = contenedorPrincipal.querySelectorAll('[data-ver-detalle]');
        botonesDetalle.forEach((boton) => {
            boton.addEventListener('click', () => {
                const idPrenda = boton.dataset.verDetalle;
                const catalogo = this.obtenerCatalogoActual();
                const prendaSeleccionada = catalogo.find((p) => String(p.id) === String(idPrenda));
                if (prendaSeleccionada && this.onVerDetalle) {
                    this.onVerDetalle(prendaSeleccionada, 'colecciones');
                }
            });
        });
    }
}