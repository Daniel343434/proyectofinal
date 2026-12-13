export class VistaPasarelas {
    constructor(datos = {}) {
        this.onSolicitarCita = typeof datos.onSolicitarCita === 'function'
            ? datos.onSolicitarCita
            : null;

        this.videoPasarela = {
            titulo: 'Temporada Broadway & Candilejas — Desfile Principal',
            subtitulo: 'Recorrido de escena, movimiento de caudas y luces de marquesina en My Parade quince & Gala.',
            srcLocal: 'recursos/videos/pasarela-broadway.mp4',
            poster: 'recursos/imagenes/vestido1.jpeg',
            videoFallback: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4'
        };

        this.filtroCategoria = 'todos';

        this.eventos = [
            {
                id: 'evt-01',
                categoria: 'Pasarela',
                titulo: 'Noche de Estreno: Colección Broadway Nocturna',
                fecha: '18 de enero de 2027',
                horario: '19:30 hrs',
                sede: 'Salón Candilejas · My Parade Atelier',
                division: 'Gala',
                descripcion: 'Presentación en vivo de piezas en terciopelo, seda y tafetán con iluminación escénica y música en directo.'
            },
            {
                id: 'evt-02',
                categoria: 'Pasarela',
                titulo: 'Gran Vals de Marquesina: Especial XV Años',
                fecha: '14 de febrero de 2027',
                horario: '17:00 hrs',
                sede: 'Teatro Principal · Galería de Gala',
                division: 'XV Años',
                descripcion: 'Desfile de siluetas con sobrefaldas desmontables, corsetería bordada y caídas pensadas para la entrada principal.'
            },
            {
                id: 'evt-03',
                categoria: 'Trunk Show',
                titulo: 'Trunk Show Nupcial: Obertura & Telar',
                fecha: '6 de marzo de 2027',
                horario: '12:00 hrs a 18:00 hrs',
                sede: 'Suite Privada de Novias',
                division: 'Novia',
                descripcion: 'Exhibición íntima de vestidos de novia con asesoría directa de patronaje, encajes y velos a medida.'
            },
            {
                id: 'evt-04',
                categoria: 'Gala',
                titulo: 'Encuentro de Atelier: Pruebas y Alta Costura',
                fecha: '27 de marzo de 2027',
                horario: '16:00 hrs',
                sede: 'Atelier Privé · My Parade',
                division: 'Gala · XV Años · Novia',
                descripcion: 'Sesión abierta para conocer muestras de tejidos, bordados en pedrería y resolver cotizaciones personalizadas.'
            }
        ];
    }

    obtenerEventosFiltrados() {
        if (this.filtroCategoria === 'todos') {
            return this.eventos;
        }
        return this.eventos.filter((evt) => evt.categoria === this.filtroCategoria);
    }

    renderFiltrosEventos() {
        const filtros = [
            { clave: 'todos', etiqueta: 'Todos los eventos' },
            { clave: 'Pasarela', etiqueta: 'Pasarelas' },
            { clave: 'Trunk Show', etiqueta: 'Trunk Show' },
            { clave: 'Gala', etiqueta: 'Encuentros de Gala' }
        ];

        return filtros
            .map(
                (f) => `
                <button
                    type="button"
                    class="filtro-tecnica ${this.filtroCategoria === f.clave ? 'is-active' : ''}"
                    data-filtro-evento="${f.clave}"
                >
                    ${f.etiqueta}
                </button>
            `
            )
            .join('');
    }

    renderListaEventos() {
        const lista = this.obtenerEventosFiltrados();

        return lista
            .map(
                (evt) => `
                <article class="tarjeta-destacado tarjeta-evento">
                    <div class="evento-encabezado">
                        <span class="etiqueta-categoria">${evt.categoria}</span>
                        <span class="evento-division">${evt.division}</span>
                    </div>
                    <h3>${evt.titulo}</h3>
                    <p>${evt.descripcion}</p>
                    <ul class="evento-meta">
                        <li><strong>Fecha:</strong> ${evt.fecha} · ${evt.horario}</li>
                        <li><strong>Lugar:</strong> ${evt.sede}</li>
                    </ul>
                    <div class="acciones-atelier">
                        <button
                            type="button"
                            class="btn-secundario btn-reservar-evento"
                            data-evento-id="${evt.id}"
                        >
                            Solicitar asistencia / cita
                        </button>
                    </div>
                </article>
            `
            )
            .join('');
    }

    render() {
        return `
            <section class="vista-maison vista-pasarelas" aria-label="Pasarelas y eventos">
                <div class="hero-editorial">
                    <span class="sobretitulo">Arte y Creación · Escena en Vivo</span>
                    <h2>Pasarelas y Eventos</h2>
                    <p>Vive el movimiento de la colección en escena arriba y consulta los próximos encuentros y desfiles abajo.</p>
                </div>

                <div class="bloque-video-pasarela" aria-label="Video de pasarela">
                    <div class="marco-video-pasarela">
                        <video
                            id="video-pasarela-principal"
                            class="video-pasarela"
                            controls
                            autoplay
                            muted
                            loop
                            playsinline
                            preload="metadata"
                            poster="${this.videoPasarela.poster}"
                        >
                            <source src="${this.videoPasarela.srcLocal}" type="video/mp4" />
                            <source src="${this.videoPasarela.videoFallback}" type="video/mp4" />
                            Tu navegador no soporta la reproducción de video HTML5.
                        </video>
                    </div>
                    <div class="pie-video-pasarela">
                        <div>
                            <h3>${this.videoPasarela.titulo}</h3>
                            <p>${this.videoPasarela.subtitulo}</p>
                        </div>
                        <button type="button" id="btn-alternar-audio-pasarela" class="btn-secundario">
                            Activar sonido
                        </button>
                    </div>
                </div>

                <div class="seccion-eventos-pasarela" aria-label="Próximos eventos">
                    <div class="cabecera-eventos">
                        <div>
                            <span class="sobretitulo">Agenda Oficial</span>
                            <h3>Próximas Pasarelas y Eventos</h3>
                        </div>
                        <div class="barra-filtros-tecnicas" role="group" aria-label="Filtrar eventos">
                            ${this.renderFiltrosEventos()}
                        </div>
                    </div>

                    <div id="grid-eventos-pasarela" class="grid-destacados grid-eventos">
                        ${this.renderListaEventos()}
                    </div>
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

        const video = contenedor.querySelector('#video-pasarela-principal');
        const btnAudio = contenedor.querySelector('#btn-alternar-audio-pasarela');

        if (video) {
            video.muted = true;
            video.play().catch(() => {
                // Algunos navegadores bloquean autoplay si no es silencioso; los controles siguen visibles.
            });
        }

        btnAudio?.addEventListener('click', () => {
            if (!video) return;
            video.muted = !video.muted;
            btnAudio.textContent = video.muted ? 'Activar sonido' : 'Silenciar';
        });

        contenedor.querySelectorAll('[data-filtro-evento]').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.filtroCategoria = btn.dataset.filtroEvento;
                rerender();
            });
        });

        contenedor.querySelectorAll('.btn-reservar-evento').forEach((btn) => {
            btn.addEventListener('click', () => {
                const evt = this.eventos.find((item) => item.id === btn.dataset.eventoId);
                if (this.onSolicitarCita) {
                    this.onSolicitarCita(evt);
                }
            });
        });
    }
}