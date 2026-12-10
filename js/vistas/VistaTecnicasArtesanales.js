export class VistaTecnicasArtesanales {
    constructor(datos = {}) {
        this.onIrAPersonalizacion = typeof datos.onIrAPersonalizacion === 'function'
            ? datos.onIrAPersonalizacion
            : null;

        this.filtroActual = 'todas';
        this.tecnicaActivaId = 'bordado-pedreria';

        this.tecnicas = [
            {
                id: 'bordado-pedreria',
                nombre: 'Bordado en Pedrería y Canutillo',
                categoria: 'Bordado y pedrería',
                divisiones: ['Gala', 'XV Años', 'Novia'],
                horasEstimadas: '45–80 hrs de taller',
                proceso:
                    'Trabajo punto a punto sobre bastidor con canutillo metálico, cristales facetados y mostacilla para captar la luz de escena sin apelmazar la caída del tejido.',
                aplicacion:
                    'Corpiños escénicos, tirantes joya y cenefas en diseños de gala, marquesina y novia.'
            },
            {
                id: 'corseteria-alta-costura',
                nombre: 'Corsetería Estructurada a Medida',
                categoria: 'Corsetería y estructura',
                divisiones: ['XV Años', 'Novia', 'Gala'],
                horasEstimadas: '30–50 hrs de taller',
                proceso:
                    'Construcción interna con entretelas de algodón, ballenas flexibles y costuras canalizadas que sostienen el torso con comodidad durante largas jornadas.',
                aplicacion:
                    'Escotes corazón, palabra de honor y siluetas de gran volumen en XV años y gala.'
            },
            {
                id: 'drapeado-escenico',
                nombre: 'Drapeado y Plisado Escénico',
                categoria: 'Tejidos y caídas',
                divisiones: ['Gala', 'Novia'],
                horasEstimadas: '25–40 hrs de taller',
                proceso:
                    'Moldeado directo sobre maniquí con sedas, gasas o satenes para crear pliegues asimétricos, caídas limpias y movimiento fluido al caminar.',
                aplicacion:
                    'Vestidos de noche, caudas suaves y faldas de inspiración teatral.'
            },
            {
                id: 'aplicacion-encaje',
                nombre: 'Aplicación Manual de Encaje y Blonda',
                categoria: 'Bordado y pedrería',
                divisiones: ['Novia', 'XV Años'],
                horasEstimadas: '35–60 hrs de taller',
                proceso:
                    'Recorte motivo a motivo del encaje e integración invisible sobre tul o satén para lograr transiciones orgánicas en escotes, mangas y caudas.',
                aplicacion:
                    'Mangas desmontables, velos y veladuras en colecciones de novia y celebración.'
            },
            {
                id: 'construccion-sobrefaldas',
                nombre: 'Volúmenes y Sobrefaldas Desmontables',
                categoria: 'Corsetería y estructura',
                divisiones: ['XV Años', 'Novia', 'Gala'],
                horasEstimadas: '28–45 hrs de taller',
                proceso:
                    'Combinación de capas de tul, organza o tafetán con sistemas discretos de sujeción para transformar la silueta entre ceremonia y recepción.',
                aplicacion:
                    'Entradas principales, vals y cambios de acto en eventos de gran formato.'
            },
            {
                id: 'ruedo-y-caida',
                nombre: 'Acabados de Ruedo y Cauda de Gala',
                categoria: 'Tejidos y caídas',
                divisiones: ['Novia', 'Gala', 'XV Años'],
                horasEstimadas: '15–25 hrs de taller',
                proceso:
                    'Nivelado tras el armado final y remate manual de bordes y caudas para que la prenda asiente limpia y conserve su caída natural.',
                aplicacion:
                    'Caudas catedral, faldas largas y acabados finales de atelier.'
            }
        ];
    }

    obtenerTecnicasFiltradas() {
        if (this.filtroActual === 'todas') {
            return this.tecnicas;
        }
        return this.tecnicas.filter((t) => t.categoria === this.filtroActual);
    }

    obtenerTecnicaSeleccionada() {
        const filtradas = this.obtenerTecnicasFiltradas();
        return (
            filtradas.find((t) => t.id === this.tecnicaActivaId) ||
            filtradas[0] ||
            this.tecnicas[0]
        );
    }

    renderFiltros() {
        const categorias = [
            { clave: 'todas', etiqueta: 'Todas las técnicas' },
            { clave: 'Bordado y pedrería', etiqueta: 'Bordado y pedrería' },
            { clave: 'Corsetería y estructura', etiqueta: 'Corsetería y estructura' },
            { clave: 'Tejidos y caídas', etiqueta: 'Tejidos y caídas' }
        ];

        return categorias
            .map(
                (cat) => `
                <button
                    type="button"
                    class="filtro-tecnica ${this.filtroActual === cat.clave ? 'is-active' : ''}"
                    data-filtro-tecnica="${cat.clave}"
                >
                    ${cat.etiqueta}
                </button>
            `
            )
            .join('');
    }

    renderTarjetas() {
        const lista = this.obtenerTecnicasFiltradas();
        const activa = this.obtenerTecnicaSeleccionada();

        return lista
            .map(
                (tec) => `
                <article class="tarjeta-destacado tarjeta-tecnica ${activa?.id === tec.id ? 'is-selected' : ''}">
                    <span class="etiqueta-categoria">${tec.categoria}</span>
                    <h3>${tec.nombre}</h3>
                    <p>${tec.proceso}</p>
                    <p class="dato-taller"><strong>Tiempo:</strong> ${tec.horasEstimadas}</p>
                    <button
                        type="button"
                        class="btn-secundario btn-ver-tecnica"
                        data-tecnica-id="${tec.id}"
                    >
                        Ver ficha de taller
                    </button>
                </article>
            `
            )
            .join('');
    }

    renderFichaDetalle() {
        const tec = this.obtenerTecnicaSeleccionada();
        if (!tec) return '';

        return `
            <aside class="panel-resumen ficha-tecnica" aria-label="Detalle de técnica artesanal">
                <span class="sobretitulo">Ficha de Atelier</span>
                <h3>${tec.nombre}</h3>
                <p>${tec.proceso}</p>
                <p><strong>Aplicación:</strong> ${tec.aplicacion}</p>
                <p><strong>Tiempo de ejecución:</strong> ${tec.horasEstimadas}</p>
                <p><strong>Divisiones:</strong> ${tec.divisiones.join(' · ')}</p>
                <div class="acciones-atelier">
                    <button type="button" id="btn-cotizar-con-tecnica" class="btn-primario">
                        Cotizar diseño con esta técnica
                    </button>
                </div>
            </aside>
        `;
    }

    render() {
        return `
            <section class="vista-maison vista-tecnicas" aria-label="Técnicas artesanales">
                <div class="hero-editorial">
                    <span class="sobretitulo">Arte y Creación · Oficio de Taller</span>
                    <h2>Técnicas Artesanales</h2>
                    <p>El oficio detrás de cada pieza: estructura interna, bordado manual y caídas pensadas para brillar en escena.</p>
                </div>

                <div class="barra-filtros-tecnicas" role="group" aria-label="Filtrar técnicas artesanales">
                    ${this.renderFiltros()}
                </div>

                <div class="layout-tecnicas">
                    <div class="grid-destacados grid-tecnicas">
                        ${this.renderTarjetas()}
                    </div>
                    ${this.renderFichaDetalle()}
                </div>
            </section>
        `;
    }

    despuesDeRenderizar(contenedor) {
        if (!contenedor) return;

        const rerender = () => {
            contenedor.innerHTML = this.render();
            this.despuesDeRenderizar(contenedor);
        };

        contenedor.querySelectorAll('[data-filtro-tecnica]').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.filtroActual = btn.dataset.filtroTecnica;
                const filtradas = this.obtenerTecnicasFiltradas();
                if (!filtradas.some((t) => t.id === this.tecnicaActivaId) && filtradas[0]) {
                    this.tecnicaActivaId = filtradas[0].id;
                }
                rerender();
            });
        });

        contenedor.querySelectorAll('[data-tecnica-id]').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.tecnicaActivaId = btn.dataset.tecnicaId;
                rerender();
            });
        });

        const btnCotizar = contenedor.querySelector('#btn-cotizar-con-tecnica');
        btnCotizar?.addEventListener('click', () => {
            const tec = this.obtenerTecnicaSeleccionada();
            if (this.onIrAPersonalizacion) {
                this.onIrAPersonalizacion(tec);
            }
        });
    }
}