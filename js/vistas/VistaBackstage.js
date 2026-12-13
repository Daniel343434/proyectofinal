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

function esc(valor = '') {
    return String(valor)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

export class VistaBackstage {
    constructor(datos = {}) {
        this.estado = datos.estado ?? null;
        this.casaDeModas = datos.casaDeModas ?? this.estado?.getCasaDeModas?.() ?? null;
        this.onVolverMaison = typeof datos.onVolverMaison === 'function'
            ? datos.onVolverMaison
            : null;
        this.onDatosActualizados = typeof datos.onDatosActualizados === 'function'
            ? datos.onDatosActualizados
            : null;

        this.pestanaActiva = 'prendas';
        this.busqueda = '';
        this.filtroEstado = 'todos';
        this.mensaje = '';
        this.errorCampo = '';
        this.editandoId = null;

        this.datosAdmin = this.cargarDatosAdmin();
        this.sincronizarConCasaDeModas();
    }

    cargarDatosAdmin() {
        try {
            const raw = localStorage.getItem(CLAVE_BACKSTAGE_STORAGE);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') {
                    return {
                        prendas: Array.isArray(parsed.prendas) ? parsed.prendas : this.semillaPrendas(),
                        colecciones: Array.isArray(parsed.colecciones) ? parsed.colecciones : this.semillaColecciones(),
                        clientes: Array.isArray(parsed.clientes) ? parsed.clientes : this.semillaClientes(),
                        encargos: Array.isArray(parsed.encargos) ? parsed.encargos : [],
                        contenido: Array.isArray(parsed.contenido) ? parsed.contenido : this.semillaContenido()
                    };
                }
            }
        } catch {
            this.mensaje = 'Se detectaron datos corruptos en el almacenamiento; se cargaron valores base.';
        }

        return {
            prendas: this.semillaPrendas(),
            colecciones: this.semillaColecciones(),
            clientes: this.semillaClientes(),
            encargos: [],
            contenido: this.semillaContenido()
        };
    }

    semillaColecciones() {
        const desdeCasa = this.casaDeModas?.obtenerColecciones?.();
        if (Array.isArray(desdeCasa) && desdeCasa.length) {
            return desdeCasa.map((c, i) => ({
                id: c.id || `COL-${i + 1}`,
                nombre: c.nombre || `Colección ${i + 1}`,
                division: c.division || 'gala',
                temporada: c.temporada || 'Otoño / Invierno',
                anio: Number(c.anio) || 2026,
                descripcion: c.descripcion || '',
                imagen: c.imagen || '',
                activo: c.activo !== false
            }));
        }
        return [
            { id: 'COL-GALA-1', nombre: 'Nocturno Escénico', division: 'gala', temporada: 'Otoño', anio: 2026, descripcion: 'Alta costura de noche.', imagen: '', activo: true },
            { id: 'COL-GALA-2', nombre: 'Terciopelo Real', division: 'gala', temporada: 'Invierno', anio: 2026, descripcion: 'Siluetas estructuradas.', imagen: '', activo: true },
            { id: 'COL-NOV-1', nombre: 'Alba Nupcial', division: 'novia', temporada: 'Primavera', anio: 2026, descripcion: 'Diseños de ceremonia.', imagen: '', activo: true },
            { id: 'COL-NOV-2', nombre: 'Bruma de Marfil', division: 'novia', temporada: 'Verano', anio: 2026, descripcion: 'Caídas fluidas y encajes.', imagen: '', activo: true },
            { id: 'COL-XV-1', nombre: 'Corte Imperial', division: 'xvanos', temporada: 'Primavera', anio: 2026, descripcion: 'Volumen y bordados.', imagen: '', activo: true },
            { id: 'COL-XV-2', nombre: 'Jardín de Estrellas', division: 'xvanos', temporada: 'Otoño', anio: 2026, descripcion: 'Tules y pedrería.', imagen: '', activo: true }
        ];
    }

    semillaPrendas() {
        const desdeCasa = this.casaDeModas?.obtenerTodas?.();
        if (Array.isArray(desdeCasa) && desdeCasa.length) {
            return desdeCasa.map((p, i) => ({
                id: p.id || `PRN-${String(i + 1).padStart(3, '0')}`,
                nombre: p.nombre || `Diseño ${i + 1}`,
                division: p.claveVista || p.division || 'gala',
                coleccionId: p.coleccionId || 'COL-GALA-1',
                precioBase: Number(p.precioBase) || Number(String(p.precio || '18000').replace(/[^0-9.]/g, '')) || 18000,
                disponibilidad: p.disponibilidad || 'Sobre pedido',
                imagen: p.imagen || '',
                activo: p.activo !== false
            }));
        }
        return [
            { id: 'HC-001', nombre: 'Vestido Telón Carmín', division: 'gala', coleccionId: 'COL-GALA-1', precioBase: 18500, disponibilidad: 'Sobre pedido', imagen: 'recursos/imagenes/vestido1.jpeg', activo: true },
            { id: 'BR-001', nombre: 'Silueta Obertura Marfil', division: 'novia', coleccionId: 'COL-NOV-1', precioBase: 29800, disponibilidad: 'Sobre pedido', imagen: 'recursos/imagenes/vestido8.jpeg', activo: true },
            { id: 'XV-001', nombre: 'Edición Marquesina Dorada', division: 'xvanos', coleccionId: 'COL-XV-1', precioBase: 24000, disponibilidad: 'Disponible', imagen: 'recursos/imagenes/vestido3.jpeg', activo: true }
        ];
    }

    semillaClientes() {
        return [
            { id: 'CLI-001', nombre: 'Valeria Mendoza', correo: 'valeria.mendoza@ejemplo.mx', telefono: '5511223344' },
            { id: 'CLI-002', nombre: 'Camila Herrera', correo: 'camila.herrera@ejemplo.mx', telefono: '5522334455' },
            { id: 'CLI-003', nombre: 'Sofía Navarro', correo: 'sofia.navarro@ejemplo.mx', telefono: '' }
        ];
    }

    semillaContenido() {
        return [
            { id: 'CNT-001', tipo: 'tecnica', titulo: 'Bordado de alta costura', referencia: 'HC-001', resumen: 'Aplicación manual de canutillo y cristales.' },
            { id: 'CNT-002', tipo: 'evento', titulo: 'Gala de Invierno Maison', referencia: 'COL-GALA-2', resumen: 'Presentación de temporada en salón principal.' },
            { id: 'CNT-003', tipo: 'articulo', titulo: 'Arquitectura de la silueta nupcial', referencia: 'BR-001', resumen: 'Proporciones, caudas y estructuras internas.' }
        ];
    }

    guardarDatosAdmin() {
        this.sincronizarConCasaDeModas();
        try {
            localStorage.setItem(CLAVE_BACKSTAGE_STORAGE, JSON.stringify(this.datosAdmin));
            if (typeof this.onDatosActualizados === 'function') {
                this.onDatosActualizados(this.datosAdmin);
            }
            return true;
        } catch {
            this.mensaje = 'Aviso: no se pudo guardar en localStorage; los cambios quedan en memoria.';
            return false;
        }
    }

    sincronizarConCasaDeModas() {
        if (!this.casaDeModas) return;

        const mapaCategoria = {
            gala: 'Gala',
            novia: 'Novia',
            xvanos: 'XV Años'
        };

        const prendasNormalizadas = this.datosAdmin.prendas.map((p) => {
            const precioNum = Number(p.precioBase) || 18000;
            const precioFormateado = new Intl.NumberFormat('es-MX', {
                style: 'currency',
                currency: 'MXN',
                maximumFractionDigits: 0
            }).format(precioNum) + ' MXN';

            return {
                ...p,
                claveVista: p.division || 'gala',
                categoria: mapaCategoria[p.division] || 'Gala',
                precio: p.precio || precioFormateado,
                detalle: p.detalle || `Diseño ${p.disponibilidad || 'Sobre pedido'} · Ref. ${p.id}`,
                imagen: typeof p.imagen === 'string' ? p.imagen.trim() : ''
            };
        });

        if (typeof this.casaDeModas.establecerPrendas === 'function') {
            this.casaDeModas.establecerPrendas(prendasNormalizadas);
            return;
        }
        if (typeof this.casaDeModas.setPrendas === 'function') {
            this.casaDeModas.setPrendas(prendasNormalizadas);
            return;
        }

        const activas = prendasNormalizadas.filter((p) => p.activo !== false);
        if (Array.isArray(this.casaDeModas.prendas)) {
            this.casaDeModas.prendas.splice(0, this.casaDeModas.prendas.length, ...activas);
        } else if (Array.isArray(this.casaDeModas._prendas)) {
            this.casaDeModas._prendas.splice(0, this.casaDeModas._prendas.length, ...activas);
        }
    }

    obtenerCitas() {
        try {
            const raw = localStorage.getItem(CLAVE_STORAGE_CITAS);
            const arr = raw ? JSON.parse(raw) : [];
            return Array.isArray(arr) ? arr.map((c) => ({ ...c, estado: c.estado || 'Pendiente' })) : [];
        } catch {
            return [];
        }
    }

    guardarCitas(lista) {
        try {
            localStorage.setItem(CLAVE_STORAGE_CITAS, JSON.stringify(lista));
        } catch {
            this.mensaje = 'Aviso: no se pudieron persistir las citas.';
        }
    }

    obtenerCotizaciones() {
        try {
            const raw = localStorage.getItem(CLAVE_COTIZACIONES_STORAGE);
            const arr = raw ? JSON.parse(raw) : [];
            return Array.isArray(arr) ? arr : [];
        } catch {
            return [];
        }
    }

    calcularIndicadores() {
        const prendasActivas = this.datosAdmin.prendas.filter((p) => p.activo !== false).length;
        const coleccionesActivas = this.datosAdmin.colecciones.filter((c) => c.activo !== false).length;
        const citasPendientes = this.obtenerCitas().filter((c) => c.estado === 'Pendiente').length;
        const encargosEnProceso = this.datosAdmin.encargos.filter(
            (e) => e.etapasCompletadas < ETAPAS_ENCARGO.length
        ).length;

        return { prendasActivas, coleccionesActivas, citasPendientes, encargosEnProceso };
    }

    renderIndicadores() {
        const ind = this.calcularIndicadores();
        return `
            <div class="grid-destacados">
                <article class="tarjeta-destacado">
                    <span class="sobretitulo">Catálogo</span>
                    <h3>${ind.prendasActivas}</h3>
                    <p>Prendas activas</p>
                </article>
                <article class="tarjeta-destacado">
                    <span class="sobretitulo">Temporadas</span>
                    <h3>${ind.coleccionesActivas}</h3>
                    <p>Colecciones activas</p>
                </article>
                <article class="tarjeta-destacado">
                    <span class="sobretitulo">Agenda</span>
                    <h3>${ind.citasPendientes}</h3>
                    <p>Citas pendientes</p>
                </article>
                <article class="tarjeta-destacado">
                    <span class="sobretitulo">Taller</span>
                    <h3>${ind.encargosEnProceso}</h3>
                    <p>Encargos en proceso</p>
                </article>
            </div>
        `;
    }

    renderPestanaPrendas() {
        const enEdicion = this.editandoId
            ? this.datosAdmin.prendas.find((p) => String(p.id) === String(this.editandoId))
            : null;

        const opcionesCol = this.datosAdmin.colecciones
            .filter((c) => !enEdicion || c.division === enEdicion.division || c.id === enEdicion.coleccionId)
            .map((c) => `<option value="${esc(c.id)}" ${enEdicion?.coleccionId === c.id ? 'selected' : ''}>${esc(c.nombre)} (${esc(c.division)})</option>`)
            .join('');

        const filtradas = this.datosAdmin.prendas.filter((p) => {
            const q = this.busqueda.toLowerCase();
            const coincideTexto = !q || String(p.id).toLowerCase().includes(q) || String(p.nombre).toLowerCase().includes(q);
            const coincideEstado = this.filtroEstado === 'todos'
                || (this.filtroEstado === 'activos' && p.activo !== false)
                || (this.filtroEstado === 'inactivos' && p.activo === false);
            return coincideTexto && coincideEstado;
        });

        return `
            <div class="layout-cotizador">
                <form id="form-bs-prenda" class="panel-configuracion formulario-cita">
                    <h3>${enEdicion ? `Editando diseño: ${esc(enEdicion.id)}` : 'Registrar nuevo diseño'}</h3>
                    <label>
                        Código / ID único
                        <input type="text" name="id" value="${esc(enEdicion?.id || '')}" ${enEdicion ? 'readonly' : ''} required />
                    </label>
                    <label>
                        Nombre del diseño
                        <input type="text" name="nombre" maxlength="100" value="${esc(enEdicion?.nombre || '')}" required />
                    </label>
                    <label>
                        División
                        <select name="division">
                            <option value="gala" ${enEdicion?.division === 'gala' ? 'selected' : ''}>Gala</option>
                            <option value="novia" ${enEdicion?.division === 'novia' ? 'selected' : ''}>Novia</option>
                            <option value="xvanos" ${enEdicion?.division === 'xvanos' ? 'selected' : ''}>XV Años</option>
                        </select>
                    </label>
                    <label>
                        Colección compatible
                        <select name="coleccionId">${opcionesCol}</select>
                    </label>
                    <label>
                        Precio base (MXN)
                        <input type="number" name="precioBase" min="1" step="0.01" value="${esc(enEdicion?.precioBase ?? 18000)}" required />
                    </label>
                    <label>
                        Disponibilidad
                        <select name="disponibilidad">
                            <option value="Sobre pedido" ${enEdicion?.disponibilidad === 'Sobre pedido' ? 'selected' : ''}>Sobre pedido</option>
                            <option value="Disponible" ${enEdicion?.disponibilidad === 'Disponible' ? 'selected' : ''}>Disponible</option>
                        </select>
                    </label>
                    <label>
                        Ruta de imagen (opcional)
                        <input
                            type="text"
                            name="imagen"
                            placeholder="Ej. recursos/imagenes/vestido1.jpeg"
                            value="${esc(enEdicion?.imagen || '')}"
                        />
                    </label>
                    <label class="opcion-detalle">
                        <input type="checkbox" name="activo" ${enEdicion ? (enEdicion.activo !== false ? 'checked' : '') : 'checked'} />
                        <span>Diseño activo en catálogo</span>
                    </label>
                    ${this.errorCampo ? `<p class="aviso-atelier" role="alert">${esc(this.errorCampo)}</p>` : ''}
                    <div class="acciones-atelier">
                        <button type="submit" class="btn-primario">Guardar</button>
                        <button type="button" id="btn-bs-cancelar" class="btn-secundario">Cancelar</button>
                        <button type="button" id="btn-bs-limpiar" class="btn-secundario">Limpiar</button>
                    </div>
                </form>

                <div class="panel-resumen listado-citas">
                    <h3>Diseños (${filtradas.length})</h3>
                    ${filtradas.length ? filtradas.map((p) => `
                        <article class="tarjeta-destacado tarjeta-cotizacion">
                            <div class="evento-encabezado">
                                <strong>${esc(p.id)}</strong>
                                <span class="etiqueta-categoria">${p.activo !== false ? 'Activo' : 'Inactivo'}</span>
                            </div>
                            <h4>${esc(p.nombre)}</h4>
                            <p>División: ${esc(p.division)} · Colección: ${esc(p.coleccionId)} · $${Number(p.precioBase).toLocaleString('es-MX')} MXN</p>
                            ${p.imagen ? `<p><small>Imagen: ${esc(p.imagen)}</small></p>` : ''}
                            <div class="acciones-atelier">
                                <button type="button" class="btn-secundario btn-editar-prenda" data-id="${esc(p.id)}">Editar</button>
                                <button type="button" class="btn-secundario btn-toggle-prenda" data-id="${esc(p.id)}">${p.activo !== false ? 'Desactivar' : 'Activar'}</button>
                                <button type="button" class="btn-secundario btn-eliminar-prenda" data-id="${esc(p.id)}">Eliminar</button>
                            </div>
                        </article>
                    `).join('') : '<p class="mensaje-vacio">No hay prendas que coincidan con el filtro.</p>'}
                </div>
            </div>
        `;
    }

    renderPestanaColecciones() {
        const enEdicion = this.editandoId
            ? this.datosAdmin.colecciones.find((c) => String(c.id) === String(this.editandoId))
            : null;

        return `
            <div class="layout-cotizador">
                <form id="form-bs-coleccion" class="panel-configuracion formulario-cita">
                    <h3>${enEdicion ? `Editando colección: ${esc(enEdicion.id)}` : 'Nueva colección'}</h3>
                    <label>
                        Nombre
                        <input type="text" name="nombre" maxlength="100" value="${esc(enEdicion?.nombre || '')}" required />
                    </label>
                    <label>
                        División
                        <select name="division">
                            <option value="gala" ${enEdicion?.division === 'gala' ? 'selected' : ''}>Gala</option>
                            <option value="novia" ${enEdicion?.division === 'novia' ? 'selected' : ''}>Novia</option>
                            <option value="xvanos" ${enEdicion?.division === 'xvanos' ? 'selected' : ''}>XV Años</option>
                        </select>
                    </label>
                    <label>
                        Temporada
                        <input type="text" name="temporada" value="${esc(enEdicion?.temporada || 'Otoño / Invierno')}" required />
                    </label>
                    <label>
                        Año
                        <input type="number" name="anio" min="1900" max="2100" value="${esc(enEdicion?.anio || 2026)}" required />
                    </label>
                    <label>
                        Descripción
                        <textarea name="descripcion" rows="2">${esc(enEdicion?.descripcion || '')}</textarea>
                    </label>
                    <label class="opcion-detalle">
                        <input type="checkbox" name="activo" ${enEdicion ? (enEdicion.activo !== false ? 'checked' : '') : 'checked'} />
                        <span>Colección activa</span>
                    </label>
                    ${this.errorCampo ? `<p class="aviso-atelier" role="alert">${esc(this.errorCampo)}</p>` : ''}
                    <div class="acciones-atelier">
                        <button type="submit" class="btn-primario">Guardar</button>
                        <button type="button" id="btn-bs-cancelar" class="btn-secundario">Cancelar</button>
                        <button type="button" id="btn-bs-limpiar" class="btn-secundario">Limpiar</button>
                    </div>
                </form>

                <div class="panel-resumen listado-citas">
                    <h3>Colecciones (${this.datosAdmin.colecciones.length})</h3>
                    ${this.datosAdmin.colecciones.map((c) => {
            const prendasAsociadas = this.datosAdmin.prendas.filter((p) => p.coleccionId === c.id).length;
            return `
                            <article class="tarjeta-destacado tarjeta-cotizacion">
                                <div class="evento-encabezado">
                                    <strong>${esc(c.nombre)}</strong>
                                    <span class="etiqueta-categoria">${c.activo !== false ? 'Activa' : 'Inactiva'}</span>
                                </div>
                                <p>División: ${esc(c.division)} · ${esc(c.temporada)} ${esc(c.anio)} · Prendas: ${prendasAsociadas}</p>
                                <div class="acciones-atelier">
                                    <button type="button" class="btn-secundario btn-editar-col" data-id="${esc(c.id)}">Editar</button>
                                    <button type="button" class="btn-secundario btn-eliminar-col" data-id="${esc(c.id)}">Eliminar</button>
                                </div>
                            </article>
                        `;
        }).join('')}
                </div>
            </div>
        `;
    }

    renderPestanaClientes() {
        const enEdicion = this.editandoId
            ? this.datosAdmin.clientes.find((cl) => String(cl.id) === String(this.editandoId))
            : null;

        return `
            <div class="layout-cotizador">
                <form id="form-bs-cliente" class="panel-configuracion formulario-cita">
                    <h3>${enEdicion ? `Editando cliente: ${esc(enEdicion.id)}` : 'Registrar cliente adulto ficticio'}</h3>
                    <label>
                        Nombre completo
                        <input type="text" name="nombre" maxlength="100" value="${esc(enEdicion?.nombre || '')}" required />
                    </label>
                    <label>
                        Correo electrónico (único)
                        <input type="email" name="correo" value="${esc(enEdicion?.correo || '')}" required />
                    </label>
                    <label>
                        Teléfono (opcional)
                        <input type="text" name="telefono" value="${esc(enEdicion?.telefono || '')}" />
                    </label>
                    ${this.errorCampo ? `<p class="aviso-atelier" role="alert">${esc(this.errorCampo)}</p>` : ''}
                    <div class="acciones-atelier">
                        <button type="submit" class="btn-primario">Guardar</button>
                        <button type="button" id="btn-bs-cancelar" class="btn-secundario">Cancelar</button>
                        <button type="button" id="btn-bs-limpiar" class="btn-secundario">Limpiar</button>
                    </div>
                </form>

                <div class="panel-resumen listado-citas">
                    <h3>Clientes (${this.datosAdmin.clientes.length})</h3>
                    ${this.datosAdmin.clientes.map((cl) => `
                        <article class="tarjeta-destacado tarjeta-cotizacion">
                            <strong>${esc(cl.nombre)}</strong> (${esc(cl.id)})
                            <p>${esc(cl.correo)} ${cl.telefono ? `· ${esc(cl.telefono)}` : ''}</p>
                            <div class="acciones-atelier">
                                <button type="button" class="btn-secundario btn-editar-cli" data-id="${esc(cl.id)}">Editar</button>
                                <button type="button" class="btn-secundario btn-eliminar-cli" data-id="${esc(cl.id)}">Eliminar</button>
                            </div>
                        </article>
                    `).join('')}
                </div>
            </div>
        `;
    }

    renderPestanaCitas() {
        const citas = this.obtenerCitas().filter((c) => {
            const q = this.busqueda.toLowerCase();
            const okTexto = !q || String(c.nombreCliente || '').toLowerCase().includes(q) || String(c.fecha || '').includes(q);
            const okEstado = this.filtroEstado === 'todos' || String(c.estado || 'Pendiente').toLowerCase() === this.filtroEstado.toLowerCase();
            return okTexto && okEstado;
        });

        return `
            <div class="panel-resumen listado-citas">
                <h3>Administración de citas (${citas.length})</h3>
                ${citas.length ? citas.map((c) => `
                    <article class="tarjeta-destacado tarjeta-cotizacion">
                        <div class="evento-encabezado">
                            <strong>${esc(c.nombreCliente || 'Cliente')}</strong>
                            <span class="etiqueta-categoria">${esc(c.estado || 'Pendiente')}</span>
                        </div>
                        <p>Fecha: ${esc(c.fecha)} · Hora: ${esc(c.horario || '')} · Tipo: ${esc(c.tipoCita || 'Cita')}</p>
                        <div class="acciones-atelier">
                            <button type="button" class="btn-secundario btn-cita-estado" data-id="${esc(c.id)}" data-estado="Confirmada">Confirmar</button>
                            <button type="button" class="btn-secundario btn-cita-estado" data-id="${esc(c.id)}" data-estado="Cancelada">Cancelar</button>
                            <button type="button" class="btn-secundario btn-cita-estado" data-id="${esc(c.id)}" data-estado="Realizada">Marcar realizada</button>
                        </div>
                    </article>
                `).join('') : '<p class="mensaje-vacio">No hay citas registradas con ese filtro.</p>'}
            </div>
        `;
    }

    renderPestanaEncargos() {
        const cotizaciones = this.obtenerCotizaciones();
        const clientes = this.datosAdmin.clientes;

        return `
            <div class="layout-cotizador">
                <form id="form-bs-encargo" class="panel-configuracion formulario-cita">
                    <h3>Crear encargo desde cotización</h3>
                    <label>
                        Cotización guardada
                        <select name="cotizacionId" required>
                            <option value="">-- Selecciona cotización --</option>
                            ${cotizaciones.map((cot, idx) => {
            const id = cot.id || `COT-${idx + 1}`;
            return `<option value="${esc(id)}">${esc(id)} · $${Number(cot.totalMXN || 0).toLocaleString('es-MX')} MXN</option>`;
        }).join('')}
                        </select>
                    </label>
                    <label>
                        Cliente existente
                        <select name="clienteId" required>
                            <option value="">-- Selecciona cliente --</option>
                            ${clientes.map((cl) => `<option value="${esc(cl.id)}">${esc(cl.nombre)} (${esc(cl.correo)})</option>`).join('')}
                        </select>
                    </label>
                    <label>
                        Fecha estimada de entrega
                        <input type="date" name="fechaEstimada" required />
                    </label>
                    ${this.errorCampo ? `<p class="aviso-atelier" role="alert">${esc(this.errorCampo)}</p>` : ''}
                    <div class="acciones-atelier">
                        <button type="submit" class="btn-primario">Crear encargo</button>
                        <button type="button" id="btn-bs-limpiar" class="btn-secundario">Limpiar</button>
                    </div>
                </form>

                <div class="panel-resumen listado-citas">
                    <h3>Encargos (${this.datosAdmin.encargos.length})</h3>
                    ${this.datosAdmin.encargos.length ? this.datosAdmin.encargos.map((enc) => {
            const pct = Math.round((enc.etapasCompletadas / ETAPAS_ENCARGO.length) * 100);
            const etapaActual = ETAPAS_ENCARGO[Math.min(enc.etapasCompletadas, ETAPAS_ENCARGO.length - 1)];
            const entregado = enc.etapasCompletadas >= ETAPAS_ENCARGO.length;
            return `
                            <article class="tarjeta-destacado tarjeta-cotizacion">
                                <div class="evento-encabezado">
                                    <strong>${esc(enc.id)}</strong>
                                    <span class="etiqueta-categoria">${pct}% (${entregado ? 'Entregado' : esc(etapaActual)})</span>
                                </div>
                                <p>Cotización: ${esc(enc.cotizacionId)} · Cliente: ${esc(enc.clienteId)} · Entrega est.: ${esc(enc.fechaEstimada)}</p>
                                <p><small>Historial: ${(enc.historial || []).map((h) => `${h.etapa} (${h.fecha})`).join(' → ')}</small></p>
                                ${!entregado ? `
                                    <div class="acciones-atelier">
                                        <button type="button" class="btn-primario btn-avanzar-encargo" data-id="${esc(enc.id)}">Avanzar siguiente etapa</button>
                                    </div>
                                ` : ''}
                            </article>
                        `;
        }).join('') : '<p class="mensaje-vacio">Aún no hay encargos registrados.</p>'}
                </div>
            </div>
        `;
    }

    renderPestanaContenido() {
        return `
            <div class="layout-cotizador">
                <form id="form-bs-contenido" class="panel-configuracion formulario-cita">
                    <h3>Nuevo elemento editorial</h3>
                    <label>
                        Tipo
                        <select name="tipo">
                            <option value="tecnica">Técnica (Savoir-Faire)</option>
                            <option value="evento">Evento (Runway)</option>
                            <option value="articulo">Artículo (Journal)</option>
                        </select>
                    </label>
                    <label>
                        Título
                        <input type="text" name="titulo" required />
                    </label>
                    <label>
                        ID de prenda o colección relacionada (opcional)
                        <input type="text" name="referencia" placeholder="Ej. HC-001" />
                    </label>
                    <label>
                        Resumen
                        <textarea name="resumen" rows="2" required></textarea>
                    </label>
                    <div class="acciones-atelier">
                        <button type="submit" class="btn-primario">Guardar</button>
                        <button type="button" id="btn-bs-limpiar" class="btn-secundario">Limpiar</button>
                    </div>
                </form>

                <div class="panel-resumen listado-citas">
                    <h3>Contenido editorial (${this.datosAdmin.contenido.length})</h3>
                    ${this.datosAdmin.contenido.map((item) => {
            const prendaRef = this.datosAdmin.prendas.find((p) => p.id === item.referencia);
            const enlaceValido = prendaRef && prendaRef.activo !== false;
            return `
                            <article class="tarjeta-destacado tarjeta-cotizacion">
                                <div class="evento-encabezado">
                                    <strong>${esc(item.titulo)}</strong>
                                    <span class="etiqueta-categoria">${esc(item.tipo)}</span>
                                </div>
                                <p>${esc(item.resumen)}</p>
                                ${enlaceValido ? `<p><small>Diseño activo vinculado: ${esc(prendaRef.nombre)} (${esc(prendaRef.id)})</small></p>` : ''}
                                <div class="acciones-atelier">
                                    <button type="button" class="btn-secundario btn-eliminar-cnt" data-id="${esc(item.id)}">Eliminar</button>
                                </div>
                            </article>
                        `;
        }).join('')}
                </div>
            </div>
        `;
    }

    renderCuerpoPestana() {
        switch (this.pestanaActiva) {
            case 'colecciones': return this.renderPestanaColecciones();
            case 'clientes': return this.renderPestanaClientes();
            case 'citas': return this.renderPestanaCitas();
            case 'encargos': return this.renderPestanaEncargos();
            case 'contenido': return this.renderPestanaContenido();
            case 'prendas':
            default:
                return this.renderPestanaPrendas();
        }
    }

    render() {
        const tabs = [
            ['prendas', 'Diseños'],
            ['colecciones', 'Colecciones'],
            ['clientes', 'Clientes'],
            ['citas', 'Citas'],
            ['encargos', 'Encargos'],
            ['contenido', 'Contenido']
        ];

        return `
            <section class="vista-maison vista-backstage" aria-label="Backstage administrativo">
                <div class="hero-editorial">
                    <div class="evento-encabezado">
                        <div>
                            <span class="sobretitulo">Entorno Académico Simulado · Sin Autenticación</span>
                            <h2>Backstage Administrativo</h2>
                        </div>
                        <button type="button" id="btn-volver-maison" class="btn-primario">
                            ← Volver a la Maison
                        </button>
                    </div>
                    <p>Administración local de catálogos, colecciones, clientes, citas, encargos y contenido editorial.</p>
                </div>

                ${this.mensaje ? `<div class="aviso-atelier" role="status">${esc(this.mensaje)}</div>` : ''}

                ${this.renderIndicadores()}

                <nav class="acciones-atelier" aria-label="Secciones de administración">
                    ${tabs.map(([clave, etiqueta]) => `
                        <button
                            type="button"
                            class="${this.pestanaActiva === clave ? 'btn-primario' : 'btn-secundario'} btn-bs-tab"
                            data-tab="${clave}"
                        >
                            ${etiqueta}
                        </button>
                    `).join('')}
                </nav>

                <div class="acciones-atelier">
                    <input
                        type="search"
                        id="bs-busqueda"
                        placeholder="Buscar por código, nombre o fecha..."
                        value="${esc(this.busqueda)}"
                    />
                    <select id="bs-filtro-estado">
                        <option value="todos" ${this.filtroEstado === 'todos' ? 'selected' : ''}>Todos los estados</option>
                        <option value="activos" ${this.filtroEstado === 'activos' ? 'selected' : ''}>Activos</option>
                        <option value="inactivos" ${this.filtroEstado === 'inactivos' ? 'selected' : ''}>Inactivos</option>
                        <option value="Pendiente" ${this.filtroEstado === 'Pendiente' ? 'selected' : ''}>Pendiente</option>
                        <option value="Confirmada" ${this.filtroEstado === 'Confirmada' ? 'selected' : ''}>Confirmada</option>
                        <option value="Cancelada" ${this.filtroEstado === 'Cancelada' ? 'selected' : ''}>Cancelada</option>
                        <option value="Realizada" ${this.filtroEstado === 'Realizada' ? 'selected' : ''}>Realizada</option>
                    </select>
                    <button type="button" id="btn-bs-exportar" class="btn-secundario">Exportar JSON</button>
                    <label class="btn-secundario">
                        Importar JSON
                        <input type="file" id="input-bs-importar" accept="application/json" hidden />
                    </label>
                    <button type="button" id="btn-bs-reset-semillas" class="btn-secundario">Restablecer semillas</button>
                </div>

                <div id="bs-cuerpo">
                    ${this.renderCuerpoPestana()}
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

        contenedor.querySelector('#btn-volver-maison')?.addEventListener('click', () => {
            if (this.onVolverMaison) this.onVolverMaison();
        });

        contenedor.querySelectorAll('.btn-bs-tab').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.pestanaActiva = btn.dataset.tab;
                this.editandoId = null;
                this.errorCampo = '';
                this.mensaje = '';
                rerender();
            });
        });

        contenedor.querySelector('#bs-busqueda')?.addEventListener('input', (e) => {
            this.busqueda = e.target.value;
            rerender();
        });

        contenedor.querySelector('#bs-filtro-estado')?.addEventListener('change', (e) => {
            this.filtroEstado = e.target.value;
            rerender();
        });

        contenedor.querySelector('#btn-bs-cancelar')?.addEventListener('click', () => {
            this.editandoId = null;
            this.errorCampo = '';
            rerender();
        });

        contenedor.querySelector('#btn-bs-limpiar')?.addEventListener('click', () => {
            this.editandoId = null;
            this.errorCampo = '';
            const form = contenedor.querySelector('form');
            form?.reset();
        });

        contenedor.querySelector('#btn-bs-exportar')?.addEventListener('click', () => {
            const payload = {
                version: '1.0',
                exportadoEn: new Date().toISOString(),
                ...this.datosAdmin,
                citas: this.obtenerCitas(),
                cotizaciones: this.obtenerCotizaciones()
            };
            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'maison-elegance-respaldo.json';
            a.click();
            URL.revokeObjectURL(url);
            this.mensaje = 'Respaldo JSON exportado.';
            rerender();
        });

        contenedor.querySelector('#input-bs-importar')?.addEventListener('change', async (e) => {
            const archivo = e.target.files?.[0];
            if (!archivo) return;
            if (!window.confirm('¿Importar este respaldo y reemplazar los datos actuales?')) return;

            try {
                const texto = await archivo.text();
                const data = JSON.parse(texto);
                if (!data || !Array.isArray(data.prendas) || !Array.isArray(data.colecciones)) {
                    throw new Error('Estructura inválida');
                }
                this.datosAdmin = {
                    prendas: data.prendas,
                    colecciones: data.colecciones,
                    clientes: Array.isArray(data.clientes) ? data.clientes : this.datosAdmin.clientes,
                    encargos: Array.isArray(data.encargos) ? data.encargos : [],
                    contenido: Array.isArray(data.contenido) ? data.contenido : this.datosAdmin.contenido
                };
                if (Array.isArray(data.citas)) this.guardarCitas(data.citas);
                this.guardarDatosAdmin();
                this.mensaje = 'Respaldo importado correctamente.';
            } catch {
                this.mensaje = 'Error al importar JSON: archivo inválido. Se conservó el estado anterior.';
            }
            rerender();
        });

        contenedor.querySelector('#btn-bs-reset-semillas')?.addEventListener('click', () => {
            if (!window.confirm('¿Restablecer los datos semilla iniciales?')) return;
            this.datosAdmin = {
                prendas: this.semillaPrendas(),
                colecciones: this.semillaColecciones(),
                clientes: this.semillaClientes(),
                encargos: [],
                contenido: this.semillaContenido()
            };
            this.editandoId = null;
            this.errorCampo = '';
            this.guardarDatosAdmin();
            this.mensaje = 'Datos semilla restablecidos.';
            rerender();
        });

        contenedor.querySelector('#form-bs-prenda')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const id = String(fd.get('id') || '').trim();
            const nombre = String(fd.get('nombre') || '').trim();
            const division = String(fd.get('division') || 'gala');
            const coleccionId = String(fd.get('coleccionId') || '');
            const precioBase = Number(fd.get('precioBase'));
            const disponibilidad = String(fd.get('disponibilidad') || 'Sobre pedido');
            const imagen = String(fd.get('imagen') || '').trim();
            const activo = fd.get('activo') === 'on';

            const col = this.datosAdmin.colecciones.find((c) => c.id === coleccionId);
            if (!id || !nombre) {
                this.errorCampo = 'Código y nombre son obligatorios.';
                rerender();
                return;
            }
            if (!Number.isFinite(precioBase) || precioBase <= 0) {
                this.errorCampo = 'El precio base debe ser un número mayor que cero.';
                rerender();
                return;
            }
            if (!col || col.division !== division) {
                this.errorCampo = 'La colección seleccionada debe pertenecer a la misma división.';
                rerender();
                return;
            }

            if (this.editandoId) {
                this.datosAdmin.prendas = this.datosAdmin.prendas.map((p) =>
                    String(p.id) === String(this.editandoId)
                        ? { ...p, nombre, division, coleccionId, precioBase, disponibilidad, imagen, activo }
                        : p
                );
                this.mensaje = `Diseño ${id} actualizado.`;
                this.editandoId = null;
            } else {
                if (this.datosAdmin.prendas.some((p) => String(p.id).toLowerCase() === id.toLowerCase())) {
                    this.errorCampo = 'Ya existe un diseño con ese código.';
                    rerender();
                    return;
                }
                this.datosAdmin.prendas.unshift({
                    id,
                    nombre,
                    division,
                    coleccionId,
                    precioBase,
                    disponibilidad,
                    imagen,
                    activo
                });
                this.mensaje = `Diseño ${id} registrado.`;
            }

            this.errorCampo = '';
            this.guardarDatosAdmin();
            rerender();
        });

        contenedor.querySelectorAll('.btn-editar-prenda').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.editandoId = btn.dataset.id;
                this.errorCampo = '';
                rerender();
            });
        });

        contenedor.querySelectorAll('.btn-toggle-prenda').forEach((btn) => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.id;
                const target = this.datosAdmin.prendas.find((p) => String(p.id) === String(id));
                if (!target) return;
                if (target.activo !== false && !window.confirm(`¿Desactivar el diseño ${target.nombre}?`)) return;
                target.activo = target.activo === false;
                this.guardarDatosAdmin();
                this.mensaje = `Estado de ${target.nombre} actualizado.`;
                rerender();
            });
        });

        contenedor.querySelectorAll('.btn-eliminar-prenda').forEach((btn) => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.id;
                const tieneRefContenido = this.datosAdmin.contenido.some((c) => c.referencia === id);
                if (tieneRefContenido) {
                    this.mensaje = 'No se puede eliminar físicamente: el diseño tiene referencias en contenido.';
                    rerender();
                    return;
                }
                if (!window.confirm('¿Eliminar físicamente este diseño?')) return;
                this.datosAdmin.prendas = this.datosAdmin.prendas.filter((p) => String(p.id) !== String(id));
                this.guardarDatosAdmin();
                this.mensaje = 'Diseño eliminado.';
                rerender();
            });
        });

        contenedor.querySelector('#form-bs-coleccion')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const nombre = String(fd.get('nombre') || '').trim();
            const division = String(fd.get('division') || 'gala');
            const temporada = String(fd.get('temporada') || '').trim();
            const anio = Number(fd.get('anio'));
            const descripcion = String(fd.get('descripcion') || '').trim();
            const activo = fd.get('activo') === 'on';

            if (!nombre || !temporada || !Number.isInteger(anio) || anio < 1900 || anio > 2100) {
                this.errorCampo = 'Completa nombre, temporada y un año válido entre 1900 y 2100.';
                rerender();
                return;
            }

            if (this.editandoId) {
                const actual = this.datosAdmin.colecciones.find((c) => String(c.id) === String(this.editandoId));
                const prendasLigadas = this.datosAdmin.prendas.filter((p) => p.coleccionId === actual?.id);
                if (actual && actual.division !== division && prendasLigadas.length > 0) {
                    this.errorCampo = 'No se puede cambiar la división de una colección que tiene prendas asociadas.';
                    rerender();
                    return;
                }
                if (!activo && prendasLigadas.some((p) => p.activo !== false)) {
                    this.errorCampo = 'No se puede desactivar una colección con prendas activas.';
                    rerender();
                    return;
                }
                this.datosAdmin.colecciones = this.datosAdmin.colecciones.map((c) =>
                    String(c.id) === String(this.editandoId)
                        ? { ...c, nombre, division, temporada, anio, descripcion, activo }
                        : c
                );
                this.mensaje = 'Colección actualizada.';
                this.editandoId = null;
            } else {
                this.datosAdmin.colecciones.unshift({
                    id: `COL-${Date.now()}`,
                    nombre,
                    division,
                    temporada,
                    anio,
                    descripcion,
                    imagen: '',
                    activo
                });
                this.mensaje = 'Colección registrada.';
            }

            this.errorCampo = '';
            this.guardarDatosAdmin();
            rerender();
        });

        contenedor.querySelectorAll('.btn-editar-col').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.editandoId = btn.dataset.id;
                this.errorCampo = '';
                rerender();
            });
        });

        contenedor.querySelectorAll('.btn-eliminar-col').forEach((btn) => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.id;
                const tienePrendas = this.datosAdmin.prendas.some((p) => p.coleccionId === id);
                if (tienePrendas) {
                    this.mensaje = 'Operación rechazada: la colección tiene prendas asociadas.';
                    rerender();
                    return;
                }
                if (!window.confirm('¿Eliminar esta colección?')) return;
                this.datosAdmin.colecciones = this.datosAdmin.colecciones.filter((c) => String(c.id) !== String(id));
                this.guardarDatosAdmin();
                this.mensaje = 'Colección eliminada.';
                rerender();
            });
        });

        contenedor.querySelector('#form-bs-cliente')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const nombre = String(fd.get('nombre') || '').trim();
            const correo = String(fd.get('correo') || '').trim();
            const telefono = String(fd.get('telefono') || '').trim();

            if (!nombre || !correo) {
                this.errorCampo = 'Nombre y correo son obligatorios.';
                rerender();
                return;
            }

            const duplicado = this.datosAdmin.clientes.find(
                (cl) => cl.correo.toLowerCase() === correo.toLowerCase() && String(cl.id) !== String(this.editandoId)
            );
            if (duplicado) {
                this.errorCampo = 'Ya existe un cliente registrado con ese correo.';
                rerender();
                return;
            }

            if (this.editandoId) {
                this.datosAdmin.clientes = this.datosAdmin.clientes.map((cl) =>
                    String(cl.id) === String(this.editandoId) ? { ...cl, nombre, correo, telefono } : cl
                );
                this.mensaje = 'Cliente actualizado.';
                this.editandoId = null;
            } else {
                this.datosAdmin.clientes.unshift({
                    id: `CLI-${Date.now()}`,
                    nombre,
                    correo,
                    telefono
                });
                this.mensaje = 'Cliente registrado.';
            }

            this.errorCampo = '';
            this.guardarDatosAdmin();
            rerender();
        });

        contenedor.querySelectorAll('.btn-editar-cli').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.editandoId = btn.dataset.id;
                this.errorCampo = '';
                rerender();
            });
        });

        contenedor.querySelectorAll('.btn-eliminar-cli').forEach((btn) => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.id;
                const tieneEncargos = this.datosAdmin.encargos.some((enc) => enc.clienteId === id);
                const cliente = this.datosAdmin.clientes.find((c) => c.id === id);
                const tieneCitas = this.obtenerCitas().some((ci) => ci.nombreCliente === cliente?.nombre);
                if (tieneEncargos || tieneCitas) {
                    this.mensaje = 'No se puede eliminar un cliente con citas o encargos asociados.';
                    rerender();
                    return;
                }
                if (!window.confirm('¿Eliminar este cliente?')) return;
                this.datosAdmin.clientes = this.datosAdmin.clientes.filter((cl) => String(cl.id) !== String(id));
                this.guardarDatosAdmin();
                this.mensaje = 'Cliente eliminado.';
                rerender();
            });
        });

        contenedor.querySelectorAll('.btn-cita-estado').forEach((btn) => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.id;
                const nuevoEstado = btn.dataset.estado;
                const todas = this.obtenerCitas();
                const objetivo = todas.find((c) => String(c.id) === String(id));
                if (!objetivo) return;

                if (nuevoEstado === 'Confirmada') {
                    const choque = todas.some(
                        (c) => String(c.id) !== String(id)
                            && c.fecha === objetivo.fecha
                            && c.horario === objetivo.horario
                            && c.estado === 'Confirmada'
                    );
                    if (choque) {
                        this.mensaje = 'Ya existe otra cita confirmada en esa fecha y horario.';
                        rerender();
                        return;
                    }
                }

                if (nuevoEstado === 'Realizada' && objetivo.estado !== 'Confirmada') {
                    this.mensaje = 'Solo una cita confirmada puede marcarse como realizada.';
                    rerender();
                    return;
                }

                objetivo.estado = nuevoEstado;
                this.guardarCitas(todas);
                this.mensaje = `Cita marcada como ${nuevoEstado}.`;
                rerender();
            });
        });

        contenedor.querySelector('#form-bs-encargo')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const cotizacionId = String(fd.get('cotizacionId') || '');
            const clienteId = String(fd.get('clienteId') || '');
            const fechaEstimada = String(fd.get('fechaEstimada') || '');
            const hoy = new Date().toISOString().slice(0, 10);

            if (!cotizacionId || !clienteId || !fechaEstimada) {
                this.errorCampo = 'Selecciona cotización, cliente y fecha estimada.';
                rerender();
                return;
            }
            if (fechaEstimada < hoy) {
                this.errorCampo = 'La fecha estimada no puede ser anterior a hoy.';
                rerender();
                return;
            }
            if (this.datosAdmin.encargos.some((enc) => enc.cotizacionId === cotizacionId)) {
                this.errorCampo = 'Esa cotización ya tiene un encargo vinculado.';
                rerender();
                return;
            }

            this.datosAdmin.encargos.unshift({
                id: `ENC-${String(this.datosAdmin.encargos.length + 1).padStart(3, '0')}`,
                cotizacionId,
                clienteId,
                fechaEstimada,
                etapasCompletadas: 1,
                historial: [{ etapa: ETAPAS_ENCARGO[0], fecha: hoy }]
            });
            this.errorCampo = '';
            this.guardarDatosAdmin();
            this.mensaje = 'Encargo creado en etapa inicial de consulta.';
            rerender();
        });

        contenedor.querySelectorAll('.btn-avanzar-encargo').forEach((btn) => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.id;
                const enc = this.datosAdmin.encargos.find((item) => String(item.id) === String(id));
                if (!enc || enc.etapasCompletadas >= ETAPAS_ENCARGO.length) return;
                const etapaCompletada = ETAPAS_ENCARGO[enc.etapasCompletadas];
                enc.etapasCompletadas += 1;
                enc.historial = enc.historial || [];
                enc.historial.push({ etapa: etapaCompletada, fecha: new Date().toISOString().slice(0, 10) });
                this.guardarDatosAdmin();
                this.mensaje = `Encargo ${enc.id} avanzó a ${Math.round((enc.etapasCompletadas / ETAPAS_ENCARGO.length) * 100)}%.`;
                rerender();
            });
        });

        contenedor.querySelector('#form-bs-contenido')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const tipo = String(fd.get('tipo') || 'articulo');
            const titulo = String(fd.get('titulo') || '').trim();
            const referencia = String(fd.get('referencia') || '').trim();
            const resumen = String(fd.get('resumen') || '').trim();
            if (!titulo || !resumen) return;

            this.datosAdmin.contenido.unshift({
                id: `CNT-${Date.now()}`,
                tipo,
                titulo,
                referencia,
                resumen
            });
            this.guardarDatosAdmin();
            this.mensaje = 'Elemento editorial guardado.';
            rerender();
        });

        contenedor.querySelectorAll('.btn-eliminar-cnt').forEach((btn) => {
            btn.addEventListener('click', () => {
                if (!window.confirm('¿Eliminar este elemento editorial?')) return;
                const id = btn.dataset.id;
                this.datosAdmin.contenido = this.datosAdmin.contenido.filter((c) => String(c.id) !== String(id));
                this.guardarDatosAdmin();
                this.mensaje = 'Elemento eliminado.';
                rerender();
            });
        });
    }
}