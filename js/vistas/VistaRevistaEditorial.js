export class VistaRevistaEditorial {
    constructor(datos = {}) {
        this.onIrAColeccion = typeof datos.onIrAColeccion === 'function'
            ? datos.onIrAColeccion
            : null;
        this.onIrAPersonalizacion = typeof datos.onIrAPersonalizacion === 'function'
            ? datos.onIrAPersonalizacion
            : null;

        this.categoriaActiva = 'todas';
        this.articuloActivoId = 'art-01';

        this.articulos = [
            {
                id: 'art-01',
                edicion: 'Edición de Temporada · N.º 04',
                categoria: 'Crónica de Escena',
                titulo: 'El Arte de Vestir el Escenario: Siluetas que Respiran Bajo los Reflectores',
                subtitulo: 'Cómo el volumen teatral, el terciopelo carmín y la caída de la seda dialogan con la luz de marquesina.',
                autor: 'Dirección Creativa · My Parade Atelier',
                tiempoLectura: '4 min de lectura',
                destacado: true,
                extracto:
                    'Una pieza de gala no solo se observa de cerca: se proyecta desde la distancia, acompaña cada paso y conserva su estructura en movimiento.',
                cuerpo: [
                    'En el teatro clásico y la alta costura, la luz nunca es neutra. Un reflector cálido puede exaltar la profundidad de un terciopelo carmín o suavizar los contornos de un tul champagne hasta volverlo etéreo.',
                    'Al diseñar para gala, XV años o novia, cuidamos que la corsetería sostenga con firmeza sin restar naturalidad al torso, permitiendo que las capas, caudas y sobrefaldas respondan con fluidez cuando la prenda entra en escena.'
                ],
                vistaDestino: 'gala',
                etiquetaBoton: 'Explorar colección Gala'
            },
            {
                id: 'art-02',
                edicion: 'Cuaderno de Patronaje',
                categoria: 'Alta Costura',
                titulo: 'Arquitectura Interior: Corsetería, Ballenas y Equilibrio en el Gran Vals',
                subtitulo: 'Por qué la estructura invisible define la comodidad y el porte de una prenda de celebración.',
                autor: 'Taller de Patronaje · My Parade',
                tiempoLectura: '5 min de lectura',
                destacado: false,
                extracto:
                    'Detrás de una cintura definida y una falda con presencia escénica hay horas de entrelado, pruebas sobre maniquí y ajuste milimétrico.',
                cuerpo: [
                    'Las piezas de gran volumen exigen un reparto inteligente del peso. Cuando el corsé está bien equilibrado en busto y cintura, la falda descansa de forma limpia sin tirar hacia atrás ni desplazar el escote.',
                    'Además, las sobrefaldas desmontables permiten transformar la silueta entre el momento más ceremonial y la recepción, manteniendo la misma armonía visual.'
                ],
                vistaDestino: 'xvanos',
                etiquetaBoton: 'Ver vestidos de XV Años'
            },
            {
                id: 'art-03',
                edicion: 'Guía de Tejidos',
                categoria: 'Tendencias',
                titulo: 'Satén Duquesa, Mikado y Encaje: Elegir la Tela Según el Momento',
                subtitulo: 'Claves para distinguir brillo, estructura y caída antes de encargar una pieza a medida.',
                autor: 'Curaduría Textil · Maison',
                tiempoLectura: '4 min de lectura',
                destacado: false,
                extracto:
                    'Cada tejido interpreta la luz de manera distinta: algunos aportan porte escultórico y otros privilegian el movimiento suave.',
                cuerpo: [
                    'El mikado y el satén duquesa ofrecen líneas limpias y presencia arquitectónica, ideales para siluetas depuradas o capas tipo estola. En cambio, el chifón y la organza acompañan con ligereza las caídas más vaporosas.',
                    'Combinar un forro cálido con encajes trabajados a mano añade profundidad visual sin perder delicadeza en los bordes y mangas.'
                ],
                vistaDestino: 'novia',
                etiquetaBoton: 'Descubrir línea Novia'
            },
            {
                id: 'art-04',
                edicion: 'Atelier Privé',
                categoria: 'Atelier',
                titulo: 'Del Boceto a la Prueba Final: Cómo Nace un Diseño Personalizado',
                subtitulo: 'Paso a paso de nuestro proceso a medida, desde la elección de tejido hasta los últimos ajustes.',
                autor: 'Consultoría de Novias y Gala',
                tiempoLectura: '3 min de lectura',
                destacado: false,
                extracto:
                    'Personalizar un diseño consiste en tomar decisiones claras sobre proporción, color, complementos y medidas reales.',
                cuerpo: [
                    'El proceso comienza definiendo la silueta y la paleta cromática según el horario y el tono del evento. A partir de ahí se seleccionan bordados, cristales o velos compatibles con la prenda.',
                    'Cuando se opta por confección a medida, el registro preciso de busto, cintura, cadera y estatura nos permite afinar el entalle desde la primera etapa.'
                ],
                vistaDestino: 'personalizacion',
                etiquetaBoton: 'Ir a Personalización y cotizaciones'
            }
        ];
    }

    obtenerArticulosFiltrados() {
        if (this.categoriaActiva === 'todas') {
            return this.articulos;
        }
        return this.articulos.filter((art) => art.categoria === this.categoriaActiva);
    }

    obtenerArticuloSeleccionado() {
        const filtrados = this.obtenerArticulosFiltrados();
        return (
            filtrados.find((art) => art.id === this.articuloActivoId) ||
            filtrados[0] ||
            this.articulos[0]
        );
    }

    renderFiltros() {
        const categorias = [
            { clave: 'todas', etiqueta: 'Todos los artículos' },
            { clave: 'Crónica de Escena', etiqueta: 'Crónica de Escena' },
            { clave: 'Alta Costura', etiqueta: 'Alta Costura' },
            { clave: 'Tendencias', etiqueta: 'Tendencias' },
            { clave: 'Atelier', etiqueta: 'Atelier' }
        ];

        return categorias
            .map(
                (cat) => `
                <button
                    type="button"
                    class="filtro-tecnica ${this.categoriaActiva === cat.clave ? 'is-active' : ''}"
                    data-filtro-revista="${cat.clave}"
                >
                    ${cat.etiqueta}
                </button>
            `
            )
            .join('');
    }

    renderTarjetasArticulos() {
        const lista = this.obtenerArticulosFiltrados();
        const activo = this.obtenerArticuloSeleccionado();

        return lista
            .map(
                (art) => `
                <article class="tarjeta-destacado tarjeta-revista ${activo?.id === art.id ? 'is-selected' : ''}">
                    <div class="evento-encabezado">
                        <span class="etiqueta-categoria">${art.categoria}</span>
                        <span class="evento-division">${art.tiempoLectura}</span>
                    </div>
                    <h3>${art.titulo}</h3>
                    <p>${art.extracto}</p>
                    <p class="dato-taller"><strong>Por:</strong> ${art.autor}</p>
                    <div class="acciones-atelier">
                        <button
                            type="button"
                            class="btn-secundario btn-leer-articulo"
                            data-articulo-id="${art.id}"
                        >
                            Leer crónica
                        </button>
                    </div>
                </article>
            `
            )
            .join('');
    }

    renderLectorArticulo() {
        const art = this.obtenerArticuloSeleccionado();
        if (!art) return '';

        const parrafosHTML = art.cuerpo
            .map((parrafo) => `<p class="parrafo-cronica">${parrafo}</p>`)
            .join('');

        return `
            <aside class="panel-resumen lector-revista" aria-label="Lectura de artículo editorial">
                <span class="sobretitulo">${art.edicion} · ${art.categoria}</span>
                <h3>${art.titulo}</h3>
                <p class="subtitulo-cronica"><em>${art.subtitulo}</em></p>
                <div class="cuerpo-cronica">
                    ${parrafosHTML}
                </div>
                <p class="dato-taller"><strong>Firma:</strong> ${art.autor} · ${art.tiempoLectura}</p>
                <div class="acciones-atelier">
                    <button
                        type="button"
                        id="btn-accion-revista"
                        class="btn-primario"
                        data-destino-vista="${art.vistaDestino}"
                    >
                        ${art.etiquetaBoton}
                    </button>
                </div>
            </aside>
        `;
    }

    render() {
        return `
            <section class="vista-maison vista-revista" aria-label="Revista editorial">
                <div class="hero-editorial">
                    <span class="sobretitulo">Arte y Creación · Publicación de la Casa</span>
                    <h2>Revista Editorial</h2>
                    <p>Ensayos de patronaje, crónicas de escena y guías de tejidos para vivir la alta costura más allá de la pasarela.</p>
                </div>

                <div class="barra-filtros-tecnicas" role="group" aria-label="Filtrar artículos de la revista">
                    ${this.renderFiltros()}
                </div>

                <div class="layout-tecnicas">
                    <div class="grid-destacados grid-tecnicas">
                        ${this.renderTarjetasArticulos()}
                    </div>
                    ${this.renderLectorArticulo()}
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

        contenedor.querySelectorAll('[data-filtro-revista]').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.categoriaActiva = btn.dataset.filtroRevista;
                const filtrados = this.obtenerArticulosFiltrados();
                if (!filtrados.some((a) => a.id === this.articuloActivoId) && filtrados[0]) {
                    this.articuloActivoId = filtrados[0].id;
                }
                rerender();
            });
        });

        contenedor.querySelectorAll('[data-articulo-id]').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.articuloActivoId = btn.dataset.articuloId;
                rerender();
            });
        });

        const btnAccion = contenedor.querySelector('#btn-accion-revista');
        btnAccion?.addEventListener('click', () => {
            const destino = btnAccion.dataset.destinoVista;
            if (destino === 'personalizacion' && this.onIrAPersonalizacion) {
                this.onIrAPersonalizacion();
            } else if (this.onIrAColeccion) {
                this.onIrAColeccion(destino);
            }
        });
    }
}