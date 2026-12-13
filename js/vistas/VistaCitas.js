const CLAVE_STORAGE_CITAS = 'myparade_citas_v1';

function escaparAtributo(valor = '') {
    return String(valor)
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function escaparHTML(valor = '') {
    return String(valor)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

export class VistaCitas {
    constructor(datos = {}) {
        this.estado = datos.estado ?? null;
        this.casaDeModas = datos.casaDeModas ?? this.estado?.getCasaDeModas?.() ?? null;

        this.onIrAColecciones = typeof datos.onIrAColecciones === 'function'
            ? datos.onIrAColecciones
            : null;

        this.borrador = {
            tipoCita: 'Prueba de ajuste',
            division: 'gala',
            referencia: '',
            fecha: '',
            horario: '11:00 hrs',
            nombreCliente: '',
            contacto: '',
            notas: ''
        };

        this.mensajeEstado = '';
        this.citas = this.cargarCitas();
    }

    cargarCitas() {
        if (typeof this.estado?.getCitas === 'function') {
            const desdeEstado = this.estado.getCitas();
            if (Array.isArray(desdeEstado)) return [...desdeEstado];
        }

        try {
            const crudo = localStorage.getItem(CLAVE_STORAGE_CITAS);
            if (!crudo) return [];
            const parseado = JSON.parse(crudo);
            return Array.isArray(parseado) ? parseado : [];
        } catch {
            return [];
        }
    }

    persistirCitas() {
        if (typeof this.estado?.setCitas === 'function') {
            this.estado.setCitas(this.citas);
        } else if (typeof this.estado?.guardarCitas === 'function') {
            this.estado.guardarCitas(this.citas);
        }

        try {
            localStorage.setItem(CLAVE_STORAGE_CITAS, JSON.stringify(this.citas));
        } catch {
            // Si localStorage no está disponible, se conserva en memoria durante la sesión.
        }
    }

    preconfigurarCita(contexto = {}) {
        if (!contexto) return;

        if (contexto.division) {
            this.borrador.division = contexto.division;
        }

        if (contexto.titulo) {
            this.borrador.tipoCita = 'Asistencia a evento o pasarela';
            this.borrador.referencia = contexto.titulo;
            if (contexto.fecha) {
                this.borrador.notas = `Evento: ${contexto.titulo} (${contexto.fecha}${contexto.horario ? ` · ${contexto.horario}` : ''}).`;
            }
        } else if (contexto.nombre) {
            this.borrador.referencia = `${contexto.nombre} (${contexto.categoria || contexto.division || 'Atelier'})`;
            this.borrador.notas = `Consulta sobre diseño: ${contexto.nombre}.`;
        }
    }

    obtenerEtiquetaDivision(clave) {
        const mapa = {
            gala: 'Gala',
            xvanos: 'XV Años',
            novia: 'Novia',
            general: 'Maison / General'
        };
        return mapa[clave] || 'Gala';
    }

    renderListaCitas() {
        if (!this.citas.length) {
            return `
                <p class="mensaje-vacio">
                    Aún no tienes citas agendadas. Completa el formulario para reservar una prueba o asesoría.
                </p>
            `;
        }

        return this.citas
            .map(
                (cita) => `
                <article class="tarjeta-destacado tarjeta-cotizacion">
                    <div class="evento-encabezado">
                        <span class="etiqueta-categoria">${escaparHTML(cita.tipoCita)}</span>
                        <span class="evento-division">${escaparHTML(this.obtenerEtiquetaDivision(cita.division))}</span>
                    </div>
                    <h3>${escaparHTML(cita.nombreCliente)}</h3>
                    <ul class="evento-meta">
                        <li><strong>Fecha y hora:</strong> ${escaparHTML(cita.fecha)} · ${escaparHTML(cita.horario)}</li>
                        <li><strong>Contacto:</strong> ${escaparHTML(cita.contacto)}</li>
                        ${cita.referencia ? `<li><strong>Referencia:</strong> ${escaparHTML(cita.referencia)}</li>` : ''}
                        ${cita.notas ? `<li><strong>Notas:</strong> ${escaparHTML(cita.notas)}</li>` : ''}
                    </ul>
                    <div class="acciones-atelier">
                        <button
                            type="button"
                            class="btn-secundario btn-cancelar-cita"
                            data-cita-id="${escaparAtributo(cita.id)}"
                        >
                            Cancelar cita
                        </button>
                    </div>
                </article>
            `
            )
            .join('');
    }

    render() {
        const b = this.borrador;

        return `
            <section class="vista-maison vista-citas" aria-label="Citas y pruebas de atelier">
                <div class="hero-editorial">
                    <span class="sobretitulo">Atelier Privé · Agenda de Pruebas</span>
                    <h2>Citas y Asesorías</h2>
                    <p>Agenda tu prueba de ajuste, consulta de diseño a medida o asistencia a pasarelas y guarda tu agenda en el navegador.</p>
                </div>

                ${this.mensajeEstado ? `<div class="aviso-atelier" role="status">${escaparHTML(this.mensajeEstado)}</div>` : ''}

                <div class="layout-cotizador">
                    <form id="form-agendar-cita" class="panel-configuracion formulario-cita">
                        <h3>Agendar nueva cita</h3>

                        <div class="campo-formulario">
                            <label for="cita-tipo">Tipo de cita</label>
                            <select id="cita-tipo" name="tipoCita">
                                <option value="Prueba de ajuste" ${b.tipoCita === 'Prueba de ajuste' ? 'selected' : ''}>Prueba de ajuste</option>
                                <option value="Asesoría de Novia" ${b.tipoCita === 'Asesoría de Novia' ? 'selected' : ''}>Asesoría de Novia</option>
                                <option value="Consulta XV Años y Gala" ${b.tipoCita === 'Consulta XV Años y Gala' ? 'selected' : ''}>Consulta XV Años y Gala</option>
                                <option value="Asistencia a evento o pasarela" ${b.tipoCita === 'Asistencia a evento o pasarela' ? 'selected' : ''}>Asistencia a evento o pasarela</option>
                            </select>
                        </div>

                        <div class="campo-formulario">
                            <label for="cita-division">Colección / División</label>
                            <select id="cita-division" name="division">
                                <option value="gala" ${b.division === 'gala' ? 'selected' : ''}>Gala</option>
                                <option value="xvanos" ${b.division === 'xvanos' ? 'selected' : ''}>XV Años</option>
                                <option value="novia" ${b.division === 'novia' ? 'selected' : ''}>Novia</option>
                                <option value="general" ${b.division === 'general' ? 'selected' : ''}>General / Maison</option>
                            </select>
                        </div>

                        <div class="campo-formulario">
                            <label for="cita-fecha">Fecha preferida</label>
                            <input
                                id="cita-fecha"
                                name="fecha"
                                type="date"
                                value="${escaparAtributo(b.fecha)}"
                                required
                            />
                        </div>

                        <div class="campo-formulario">
                            <label for="cita-horario">Horario</label>
                            <select id="cita-horario" name="horario">
                                <option value="11:00 hrs" ${b.horario === '11:00 hrs' ? 'selected' : ''}>11:00 hrs</option>
                                <option value="13:00 hrs" ${b.horario === '13:00 hrs' ? 'selected' : ''}>13:00 hrs</option>
                                <option value="16:00 hrs" ${b.horario === '16:00 hrs' ? 'selected' : ''}>16:00 hrs</option>
                                <option value="18:00 hrs" ${b.horario === '18:00 hrs' ? 'selected' : ''}>18:00 hrs</option>
                            </select>
                        </div>

                        <div class="campo-formulario">
                            <label for="cita-nombre">Nombre completo</label>
                            <input
                                id="cita-nombre"
                                name="nombreCliente"
                                type="text"
                                placeholder="Ej. Valeria Mendoza"
                                value="${escaparAtributo(b.nombreCliente)}"
                                required
                            />
                        </div>

                        <div class="campo-formulario">
                            <label for="cita-contacto">Teléfono o correo de contacto</label>
                            <input
                                id="cita-contacto"
                                name="contacto"
                                type="text"
                                placeholder="Ej. 55 1234 5678 o correo@ejemplo.com"
                                value="${escaparAtributo(b.contacto)}"
                                required
                            />
                        </div>

                        <div class="campo-formulario">
                            <label for="cita-referencia">Diseño o evento de referencia (opcional)</label>
                            <input
                                id="cita-referencia"
                                name="referencia"
                                type="text"
                                placeholder="Ej. Vestido Telón Carmín o Noche de Estreno"
                                value="${escaparAtributo(b.referencia)}"
                            />
                        </div>

                        <div class="campo-formulario">
                            <label for="cita-notas">Notas para el atelier (opcional)</label>
                            <textarea
                                id="cita-notas"
                                name="notas"
                                rows="3"
                                placeholder="Medidas aproximadas, acompañantes o detalles a revisar..."
                            >${escaparHTML(b.notas)}</textarea>
                        </div>

                        <div class="acciones-atelier">
                            <button type="submit" class="btn-primario">
                                Guardar cita
                            </button>
                            <button type="button" id="btn-limpiar-cita" class="btn-secundario">
                                Limpiar campos
                            </button>
                        </div>
                    </form>

                    <aside class="panel-resumen listado-citas" aria-label="Citas guardadas">
                        <div class="evento-encabezado">
                            <div>
                                <span class="sobretitulo">Registro Guardado</span>
                                <h3>Mis citas agendadas (${this.citas.length})</h3>
                            </div>
                            ${this.citas.length ? `
                                <button type="button" id="btn-borrar-todas-citas" class="btn-secundario">
                                    Borrar todas
                                </button>
                            ` : ''}
                        </div>

                        <div class="grid-citas-guardadas">
                            ${this.renderListaCitas()}
                        </div>
                    </aside>
                </div>
            </section>
        `;
    }

    despuesDeRenderizar(contenedorPrincipal) {
        if (!contenedorPrincipal) return;

        const rerender = () => {
            contenedorPrincipal.innerHTML = this.render();
            this.despuesDeRenderizar(contenedorPrincipal);
        };

        const formulario = contenedorPrincipal.querySelector('#form-agendar-cita');

        const sincronizarCampos = () => {
            if (!formulario) return;
            this.borrador.tipoCita = formulario.querySelector('[name="tipoCita"]')?.value || 'Prueba de ajuste';
            this.borrador.division = formulario.querySelector('[name="division"]')?.value || 'gala';
            this.borrador.fecha = formulario.querySelector('[name="fecha"]')?.value || '';
            this.borrador.horario = formulario.querySelector('[name="horario"]')?.value || '11:00 hrs';
            this.borrador.nombreCliente = formulario.querySelector('[name="nombreCliente"]')?.value.trim() || '';
            this.borrador.contacto = formulario.querySelector('[name="contacto"]')?.value.trim() || '';
            this.borrador.referencia = formulario.querySelector('[name="referencia"]')?.value.trim() || '';
            this.borrador.notas = formulario.querySelector('[name="notas"]')?.value.trim() || '';
        };

        formulario?.addEventListener('change', sincronizarCampos);

        formulario?.addEventListener('submit', (evento) => {
            evento.preventDefault();
            sincronizarCampos();

            if (!this.borrador.fecha || !this.borrador.nombreCliente || !this.borrador.contacto) {
                this.mensajeEstado = 'Completa fecha, nombre y contacto para guardar la cita.';
                rerender();
                return;
            }

            const nuevaCita = {
                id: `cita-${Date.now()}`,
                tipoCita: this.borrador.tipoCita,
                division: this.borrador.division,
                fecha: this.borrador.fecha,
                horario: this.borrador.horario,
                nombreCliente: this.borrador.nombreCliente,
                contacto: this.borrador.contacto,
                referencia: this.borrador.referencia,
                notas: this.borrador.notas
            };

            this.citas = [nuevaCita, ...this.citas];
            this.persistirCitas();
            this.mensajeEstado = `Cita guardada para ${nuevaCita.nombreCliente} el ${nuevaCita.fecha} (${nuevaCita.horario}).`;

            this.borrador.fecha = '';
            this.borrador.nombreCliente = '';
            this.borrador.contacto = '';
            this.borrador.referencia = '';
            this.borrador.notas = '';

            rerender();
        });

        contenedorPrincipal.querySelector('#btn-limpiar-cita')?.addEventListener('click', () => {
            this.borrador.fecha = '';
            this.borrador.horario = '11:00 hrs';
            this.borrador.nombreCliente = '';
            this.borrador.contacto = '';
            this.borrador.referencia = '';
            this.borrador.notas = '';
            this.mensajeEstado = '';
            rerender();
        });

        contenedorPrincipal.querySelectorAll('.btn-cancelar-cita').forEach((boton) => {
            boton.addEventListener('click', () => {
                const id = boton.dataset.citaId;
                this.citas = this.citas.filter((c) => c.id !== id);
                this.persistirCitas();
                this.mensajeEstado = 'La cita se eliminó de tu agenda guardada.';
                rerender();
            });
        });

        contenedorPrincipal.querySelector('#btn-borrar-todas-citas')?.addEventListener('click', () => {
            this.citas = [];
            this.persistirCitas();
            this.mensajeEstado = 'Se limpiaron todas las citas guardadas.';
            rerender();
        });
    }
}