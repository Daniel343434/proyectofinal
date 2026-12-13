const RUTA_LOGO_RESPALDO =
    document.querySelector('header .logo')?.getAttribute('src') || 'recursos/imagenes/logo.jpeg';

export class VistaDetallePrenda {
    constructor(datos = {}) {
        this.casaDeModas = datos.casaDeModas ?? null;
        this.prenda = datos.prenda ?? null;
        this.vistaAnterior = datos.vistaAnterior ?? 'colecciones';

        this.onVolver = typeof datos.onVolver === 'function'
            ? datos.onVolver
            : null;
        this.onCotizarPrenda = typeof datos.onCotizarPrenda === 'function'
            ? datos.onCotizarPrenda
            : null;
        this.onAgendarCita = typeof datos.onAgendarCita === 'function'
            ? datos.onAgendarCita
            : null;
    }

    establecerPrenda(prenda, vistaAnterior = 'colecciones') {
        this.prenda = prenda;
        this.vistaAnterior = vistaAnterior;
    }

    renderImagen() {
        const tieneFoto = Boolean(this.prenda?.imagen);
        const src = tieneFoto ? this.prenda.imagen : RUTA_LOGO_RESPALDO;
        const claseExtra = tieneFoto ? '' : 'marco-imagen--logo';

        return `
            <div class="marco-imagen marco-imagen--detalle ${claseExtra}">
                <img
                    src="${src}"
                    alt="${this.prenda?.nombre || 'Diseño de la casa'}"
                />
            </div>
        `;
    }

    render() {
        if (!this.prenda) {
            return `
                <section class="vista-maison vista-detalle-prenda" aria-label="Detalle de prenda">
                    <div class="hero-editorial">
                        <span class="sobretitulo">Ficha de Diseño</span>
                        <h2>Diseño no encontrado</h2>
                        <p>Selecciona un vestido desde el catálogo para consultar su fotografía y especificaciones.</p>
                    </div>
                    <div class="acciones-atelier">
                        <button type="button" id="btn-volver-catalogo" class="btn-primario">
                            Volver a colecciones
                        </button>
                    </div>
                </section>
            `;
        }

        const {
            id,
            categoria,
            nombre,
            detalle,
            precio
        } = this.prenda;

        return `
            <section class="vista-maison vista-detalle-prenda" aria-label="Detalle de ${nombre}">
                <div class="barra-superior-detalle">
                    <button type="button" id="btn-volver-catalogo" class="btn-secundario">
                        ← Volver
                    </button>
                    <span class="sobretitulo">${categoria} · Ref. ${id}</span>
                </div>

                <div class="layout-detalle-prenda">
                    <div class="columna-imagen-detalle">
                        ${this.renderImagen()}
                    </div>

                    <div class="panel-resumen info-detalle-prenda">
                        <span class="etiqueta-categoria">${categoria}</span>
                        <h2>${nombre}</h2>
                        <p class="precio-dato precio-detalle">${precio}</p>
                        <p class="descripcion-detalle">${detalle}</p>

                        <div class="ficha-especificaciones">
                            <p><strong>Presentación:</strong> Pieza exhibida en escenario de atelier.</p>
                            <p><strong>Disponibilidad:</strong> Sobre pedido y ajustes a medida en taller.</p>
                        </div>

                        <div class="acciones-atelier acciones-detalle">
                            <button type="button" id="btn-cotizar-esta-prenda" class="btn-primario">
                                Personalizar y cotizar
                            </button>
                            <button type="button" id="btn-cita-esta-prenda" class="btn-secundario">
                                Agendar prueba o cita
                            </button>
                        </div>
                    </div>
                </div>
            </section>
        `;
    }

    despuesDeRenderizar(contenedorPrincipal) {
        if (!contenedorPrincipal) return;

        contenedorPrincipal.querySelector('#btn-volver-catalogo')?.addEventListener('click', () => {
            if (this.onVolver) {
                this.onVolver(this.vistaAnterior);
            }
        });

        contenedorPrincipal.querySelector('#btn-cotizar-esta-prenda')?.addEventListener('click', () => {
            if (this.onCotizarPrenda && this.prenda) {
                this.onCotizarPrenda(this.prenda);
            }
        });

        contenedorPrincipal.querySelector('#btn-cita-esta-prenda')?.addEventListener('click', () => {
            if (this.onAgendarCita && this.prenda) {
                this.onAgendarCita(this.prenda);
            }
        });
    }
}