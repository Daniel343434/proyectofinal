const CLAVE_STORAGE_CITAS = 'myparade_citas_v1';
const CLAVE_COTIZACIONES_STORAGE = 'my-parade-cotizaciones-v1';
const CLAVE_BACKSTAGE_STORAGE = 'myparade_backstage_v1';

const ETAPAS_ENCARGO = [
    'Consulta',
    'Aprobación',
    'Medidas',
    'Confección',
    'Primera prueba',
    'Acabados',
    'Prueba final',
    'Entrega'
];

function escaparHTML(valor = '') {
    return String(valor)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function escaparAtributo(valor = '') {
    return String(valor)
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function formatearMonedaMXN(cantidad) {
    const numero = Number(cantidad);
    if (!Number.isFinite(numero)) return '';
    return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN',
        minimumFractionDigits: 2
    }).format(numero);
}

export class VistaMiEspacio {
    constructor(datos = {}) {
        this.estado = datos.estado ?? null;
        this.casaDeModas = datos.casaDeModas ?? this.estado?.getCasaDeModas?.() ?? null;

        this.onIrAColecciones = typeof datos.onIrAColecciones === 'function'
            ? datos.onIrAColecciones
            : null;
        this.onIrAPersonalizacion = typeof datos.onIrAPersonalizacion === 'function'
            ? datos.onIrAPersonalizacion
            : null;
        this.onIrACitas = typeof datos.onIrACitas === 'function'
            ? datos.onIrACitas
            : null;

        this.mensajeEstado = '';
    }

    obtenerCotizaciones() {
        try {
            const raw = window.localStorage.getItem(CLAVE_COTIZACIONES_STORAGE);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    guardarCotizaciones(lista) {
        try {
            window.localStorage.setItem(CLAVE_COTIZACIONES_STORAGE, JSON.stringify(lista));
        } catch {
            this.mensajeEstado = 'No se pudo actualizar el almacenamiento local.';
        }
    }

    obtenerNombreCotizacion(cot, indice) {
        const conf = cot?.configuracion ?? {};
        const prendas = this.casaDeModas?.obtenerTodas?.() ?? [];
        const prendaBase = conf.prendaBaseId
            ? prendas.find((p) => String(p.id) === String(conf.prendaBaseId))
            : null;

        const folio = cot?.id ? String(cot.id) : `COT-${String(indice + 1).padStart(3, '0')}`;
        const tipoEtiqueta = conf.tipo ? String(conf.tipo).toUpperCase() : 'ATELIER';

        if (prendaBase?.nombre) {
            return `${folio} · ${prendaBase.nombre} (${tipoEtiqueta})`;
        }
        return `${folio} · Diseño ${tipoEtiqueta}`;
    }

    obtenerTotalCotizacion(cot) {
        const rawTotal = cot?.totalMXN ?? cot?.desglose?.totalMXN;
        return formatearMonedaMXN(rawTotal);
    }

    obtenerCitas() {
        if (typeof this.estado?.getCitas === 'function') {
            const lista = this.estado.getCitas();
            if (Array.isArray(lista)) return lista;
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

    guardarCitas(lista) {
        if (typeof this.estado?.setCitas === 'function') {
            this.estado.setCitas(lista);
        } else if (typeof this.estado?.guardarCitas === 'function') {
            this.estado.guardarCitas(lista);
        }

        try {
            localStorage.setItem(CLAVE_STORAGE_CITAS, JSON.stringify(lista));
        } catch {
            // Ignorar error de almacenamiento
        }
    }

    obtenerEncargos() {
        try {
            const raw = localStorage.getItem(CLAVE_BACKSTAGE_STORAGE);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed?.encargos) ? parsed.encargos : [];
        } catch {
            return [];
        }
    }

    renderCotizaciones(cotizaciones, encargos) {
        if (!cotizaciones.length) {
            return `
                <p class="mensaje-vacio">
                    Aún no tienes cotizaciones guardadas. Configura un diseño en <strong>Personalización y cotizaciones</strong> para verlo aquí.
                </p>
            `;
        }

        return cotizaciones
            .map((cot, indice) => {
                const datosCot = cot && typeof cot === 'object' ? cot : {};
                const id = String(datosCot.id ?? indice);
                const nombreCotizacion = this.obtenerNombreCotizacion(datosCot, indice);
                const totalTexto = this.obtenerTotalCotizacion(datosCot);
                const conf = datosCot.configuracion ?? {};
                const desglose = datosCot.desglose ?? {};

                const tejido = desglose.tejidoNombre || conf.tejido || '';
                const confeccion = desglose.confeccionNombre || conf.confeccion || '';
                const fecha = datosCot.fecha || '';
                const vinculadoEncargo = encargos.some((enc) => String(enc.cotizacionId) === id);

                return `
                    <article class="tarjeta-destacado tarjeta-cotizacion">
                        <div class="evento-encabezado">
                            <span class="etiqueta-categoria">${escaparHTML(conf.tipo ? String(conf.tipo).toUpperCase() : 'COTIZACIÓN')}</span>
                            ${totalTexto ? `<span class="precio-dato">${escaparHTML(totalTexto)}</span>` : ''}
                        </div>
                        <h3>${escaparHTML(nombreCotizacion)}</h3>
                        <ul class="evento-meta">
                            ${totalTexto ? `<li><strong>Total estimado:</strong> ${escaparHTML(totalTexto)}</li>` : ''}
                            ${tejido ? `<li><strong>Tejido:</strong> ${escaparHTML(tejido)}</li>` : ''}
                            ${confeccion ? `<li><strong>Confección:</strong> ${escaparHTML(confeccion)}</li>` : ''}
                            ${fecha ? `<li><strong>Fecha:</strong> ${escaparHTML(fecha)}</li>` : ''}
                            ${vinculadoEncargo ? `<li><strong>Estado:</strong> Vinculada a encargo en taller</li>` : ''}
                        </ul>
                        <div class="acciones-atelier">
                            <button
                                type="button"
                                class="btn-secundario btn-eliminar-cotizacion"
                                data-cot-id="${escaparAtributo(id)}"
                                ${vinculadoEncargo ? 'disabled title="Vinculada a un encargo"' : ''}
                            >
                                ${vinculadoEncargo ? 'En encargo' : 'Eliminar'}
                            </button>
                        </div>
                    </article>
                `;
            })
            .join('');
    }

    renderCitas(citas) {
        if (!citas.length) {
            return `
                <p class="mensaje-vacio">
                    No tienes citas agendadas por el momento. Reserva una prueba o asesoría desde <strong>Citas</strong>.
                </p>
            `;
        }

        return citas
            .map((cita) => {
                const datosCita = cita && typeof cita === 'object' ? cita : {};
                return `
                <article class="tarjeta-destacado tarjeta-cotizacion">
                    <div class="evento-encabezado">
                        <span class="etiqueta-categoria">${escaparHTML(datosCita.tipoCita || 'Cita de atelier')}</span>
                        <span class="evento-division">${escaparHTML(datosCita.estado || 'Pendiente')}</span>
                    </div>
                    <h3>${escaparHTML(datosCita.nombreCliente || 'Cita agendada')}</h3>
                    <ul class="evento-meta">
                        <li><strong>Fecha y hora:</strong> ${escaparHTML(datosCita.fecha || 'Por confirmar')} · ${escaparHTML(datosCita.horario || '')}</li>
                        ${datosCita.contacto ? `<li><strong>Contacto:</strong> ${escaparHTML(datosCita.contacto)}</li>` : ''}
                        ${datosCita.referencia ? `<li><strong>Referencia:</strong> ${escaparHTML(datosCita.referencia)}</li>` : ''}
                        ${datosCita.notas ? `<li><strong>Notas:</strong> ${escaparHTML(datosCita.notas)}</li>` : ''}
                    </ul>
                    <div class="acciones-atelier">
                        <button
                            type="button"
                            class="btn-secundario btn-eliminar-cita-espacio"
                            data-cita-id="${escaparAtributo(String(datosCita.id ?? ''))}"
                        >
                            Cancelar cita
                        </button>
                    </div>
                </article>
            `;
            })
            .join('');
    }

    renderEncargos(encargos) {
        if (!encargos.length) {
            return `
                <p class="mensaje-vacio">
                    Aún no hay encargos activos. Se crean desde el <strong>Backstage</strong> a partir de una cotización guardada.
                </p>
            `;
        }

        return encargos
            .map((enc) => {
                const completadas = Number(enc.etapasCompletadas) || 0;
                const totalEtapas = ETAPAS_ENCARGO.length;
                const porcentaje = Math.round((completadas / totalEtapas) * 100);
                const entregado = completadas >= totalEtapas;
                const etapaActual = entregado
                    ? 'Entrega'
                    : ETAPAS_ENCARGO[Math.max(0, completadas - 1)];

                const historialTexto = Array.isArray(enc.historial) && enc.historial.length
                    ? enc.historial.map((h) => `${h.etapa} (${h.fecha})`).join(' → ')
                    : etapaActual;

                return `
                    <article class="tarjeta-destacado tarjeta-cotizacion">
                        <div class="evento-encabezado">
                            <strong>${escaparHTML(enc.id || 'ENC')}</strong>
                            <span class="etiqueta-categoria">${porcentaje}% · ${entregado ? 'Entregado' : escaparHTML(etapaActual)}</span>
                        </div>
                        <p><strong>Cotización:</strong> ${escaparHTML(enc.cotizacionId || '')} · <strong>Entrega estimada:</strong> ${escaparHTML(enc.fechaEstimada || '')}</p>
                        <progress max="${totalEtapas}" value="${Math.min(completadas, totalEtapas)}">${porcentaje}%</progress>
                        <p><small><strong>Historial:</strong> ${escaparHTML(historialTexto)}</small></p>
                    </article>
                `;
            })
            .join('');
    }

    render() {
        const cotizaciones = this.obtenerCotizaciones();
        const citas = this.obtenerCitas();
        const encargos = this.obtenerEncargos();

        return `
            <section class="vista-maison vista-mi-espacio" aria-label="Mi espacio en el atelier">
                <div class="hero-editorial">
                    <span class="sobretitulo">Registro Personal · Atelier Privé</span>
                    <h2>Mi espacio</h2>
                    <p>Consulta tus cotizaciones guardadas, citas de prueba o asesoría y seguimiento de encargos en un solo lugar.</p>
                </div>

                ${this.mensajeEstado ? `<div class="aviso-atelier" role="status">${escaparHTML(this.mensajeEstado)}</div>` : ''}

                <div class="panel-resumen resumen-mi-espacio">
                    <div class="evento-encabezado">
                        <div>
                            <span class="sobretitulo">Estado de tu cuenta local</span>
                            <h3>${cotizaciones.length} cotización(es) · ${citas.length} cita(s) · ${encargos.length} encargo(s)</h3>
                        </div>
                        <div class="acciones-atelier">
                            <button type="button" id="btn-espacio-cotizar" class="btn-primario">
                                Nueva cotización
                            </button>
                            <button type="button" id="btn-espacio-cita" class="btn-secundario">
                                Agendar cita
                            </button>
                            <button type="button" id="btn-espacio-colecciones" class="btn-secundario">
                                Ver colecciones
                            </button>
                        </div>
                    </div>
                </div>

                <div class="layout-cotizador">
                    <section class="panel-configuracion" aria-label="Cotizaciones guardadas">
                        <span class="sobretitulo">Presupuestos</span>
                        <h3>Mis cotizaciones (${cotizaciones.length})</h3>
                        <div class="grid-citas-guardadas">
                            ${this.renderCotizaciones(cotizaciones, encargos)}
                        </div>
                    </section>

                    <aside class="panel-resumen listado-citas" aria-label="Citas guardadas">
                        <span class="sobretitulo">Agenda</span>
                        <h3>Mis citas (${citas.length})</h3>
                        <div class="grid-citas-guardadas">
                            ${this.renderCitas(citas)}
                        </div>
                    </aside>
                </div>

                <section class="panel-resumen listado-citas" aria-label="Seguimiento de encargos">
                    <span class="sobretitulo">Confección y Etapas</span>
                    <h3>Mis encargos (${encargos.length})</h3>
                    <div class="grid-citas-guardadas">
                        ${this.renderEncargos(encargos)}
                    </div>
                </section>
            </section>
        `;
    }

    despuesDeRenderizar(contenedorPrincipal) {
        if (!contenedorPrincipal) return;

        const rerender = () => {
            contenedorPrincipal.innerHTML = this.render();
            this.despuesDeRenderizar(contenedorPrincipal);
        };

        contenedorPrincipal.querySelector('#btn-espacio-cotizar')?.addEventListener('click', () => {
            if (this.onIrAPersonalizacion) {
                this.onIrAPersonalizacion();
            }
        });

        contenedorPrincipal.querySelector('#btn-espacio-cita')?.addEventListener('click', () => {
            if (this.onIrACitas) {
                this.onIrACitas();
            }
        });

        contenedorPrincipal.querySelector('#btn-espacio-colecciones')?.addEventListener('click', () => {
            if (this.onIrAColecciones) {
                this.onIrAColecciones();
            }
        });

        contenedorPrincipal.querySelectorAll('.btn-eliminar-cotizacion').forEach((boton) => {
            boton.addEventListener('click', () => {
                if (boton.disabled) return;
                const idBuscado = boton.dataset.cotId;
                const actual = this.obtenerCotizaciones();
                const filtrada = actual.filter((cot, idx) => String(cot?.id ?? idx) !== idBuscado);
                this.guardarCotizaciones(filtrada);
                this.mensajeEstado = 'Cotización eliminada de Mi espacio.';
                rerender();
            });
        });

        contenedorPrincipal.querySelectorAll('.btn-eliminar-cita-espacio').forEach((boton) => {
            boton.addEventListener('click', () => {
                const idBuscado = boton.dataset.citaId;
                const actual = this.obtenerCitas();
                const filtrada = actual.filter((c) => String(c?.id ?? '') !== idBuscado);
                this.guardarCitas(filtrada);
                this.mensajeEstado = 'Cita cancelada y retirada de tu agenda.';
                rerender();
            });
        });
    }
}