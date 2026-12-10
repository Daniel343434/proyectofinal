const CLAVE_COTIZACIONES_STORAGE = 'my-parade-cotizaciones-v1';

export class VistaPersonalizacion {
    constructor(datos = {}) {
        this.casaDeModas = datos.casaDeModas ?? null;
        this.onSolicitarCita = typeof datos.onSolicitarCita === 'function'
            ? datos.onSolicitarCita
            : null;
        this.onGuardarCotizacion = typeof datos.onGuardarCotizacion === 'function'
            ? datos.onGuardarCotizacion
            : null;

        this.tarifarioBase = {
            gala: 18000,
            novia: 35000,
            xvanos: 18000,
            coctel: 12000,
            traje: 16000
        };

        this.preciosTejido = {
            saten: { nombre: 'Satén', precio: 2500 },
            organza: { nombre: 'Organza', precio: 3500 },
            seda: { nombre: 'Seda', precio: 4500 },
            tul_bordado: { nombre: 'Tul bordado', precio: 4500 },
            encaje: { nombre: 'Encaje', precio: 6500 }
        };

        this.preciosDetalle = {
            bordado: { nombre: 'Bordado artesanal', precio: 8500 },
            cristales: { nombre: 'Cristales', precio: 4500 },
            capa: { nombre: 'Capa escénica', precio: 2800 },
            sobrefalda: { nombre: 'Sobrefalda', precio: 5000 },
            tiara: { nombre: 'Tiara', precio: 1800 },
            velo: { nombre: 'Velo', precio: 2000 }
        };

        this.preciosConfeccion = {
            estandar: { nombre: 'Estándar', precio: 0 },
            medida: { nombre: 'A medida', precio: 5000 }
        };

        this.config = this.crearConfiguracionInicial();
        this.cotizacionesGuardadas = this.cargarCotizaciones();
        this.mensajeEstado = '';
    }

    crearConfiguracionInicial() {
        return {
            prendaBaseId: '',
            tipo: 'gala',
            silueta: 'princesa',
            tejido: 'saten',
            color: 'marfil',
            detalles: [],
            confeccion: 'estandar',
            medidas: {
                busto: '',
                cintura: '',
                cadera: '',
                estatura: ''
            }
        };
    }

    cargarCotizaciones() {
        try {
            const raw = window.localStorage.getItem(CLAVE_COTIZACIONES_STORAGE);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    guardarCotizacionesEnStorage() {
        try {
            window.localStorage.setItem(
                CLAVE_COTIZACIONES_STORAGE,
                JSON.stringify(this.cotizacionesGuardadas)
            );
            return true;
        } catch {
            this.mensajeEstado =
                'No se pudo guardar en el almacenamiento local; la cotización quedó solo en memoria.';
            return false;
        }
    }

    obtenerPrendasDisponibles() {
        return this.casaDeModas?.obtenerTodas?.() ?? [];
    }

    obtenerSiluetasPorTipo(tipo) {
        if (tipo === 'traje') {
            return [
                { valor: 'recta', etiqueta: 'Corte recto' },
                { valor: 'entallada', etiqueta: 'Silueta entallada' }
            ];
        }
        return [
            { valor: 'princesa', etiqueta: 'Princesa' },
            { valor: 'linea-a', etiqueta: 'Línea A' },
            { valor: 'sirena', etiqueta: 'Sirena' }
        ];
    }

    esDetalleCompatible(detalleKey, tipo) {
        if (detalleKey === 'bordado') return true;
        if (detalleKey === 'tiara' || detalleKey === 'sobrefalda') return tipo === 'xvanos';
        if (detalleKey === 'velo') return tipo === 'novia';
        if (detalleKey === 'capa' || detalleKey === 'cristales') {
            return ['gala', 'novia', 'xvanos', 'coctel'].includes(tipo);
        }
        return false;
    }

    sincronizarCompatibilidad() {
        const siluetasValidas = this.obtenerSiluetasPorTipo(this.config.tipo).map((s) => s.valor);
        if (!siluetasValidas.includes(this.config.silueta)) {
            this.config.silueta = siluetasValidas[0];
        }

        const detallesRetirados = this.config.detalles.filter(
            (d) => !this.esDetalleCompatible(d, this.config.tipo)
        );
        if (detallesRetirados.length) {
            this.config.detalles = this.config.detalles.filter(
                (d) => this.esDetalleCompatible(d, this.config.tipo)
            );
            this.mensajeEstado = 'Se retiraron complementos incompatibles con el tipo seleccionado.';
        }
    }

    extraerPrecioNumerico(prenda) {
        if (typeof prenda?.precioBase === 'number' && prenda.precioBase > 0) {
            return prenda.precioBase;
        }
        if (typeof prenda?.precio === 'string') {
            const limpio = Number(prenda.precio.replace(/[^0-9.]/g, ''));
            if (Number.isFinite(limpio) && limpio > 0) return limpio;
        }
        return this.tarifarioBase[this.config.tipo] ?? 18000;
    }

    calcularDesglose() {
        const prendas = this.obtenerPrendasDisponibles();
        const prendaSeleccionada = prendas.find(
            (p) => String(p.id) === String(this.config.prendaBaseId)
        );

        const base = prendaSeleccionada
            ? this.extraerPrecioNumerico(prendaSeleccionada)
            : (this.tarifarioBase[this.config.tipo] ?? 18000);

        const tejidoObj = this.preciosTejido[this.config.tejido] ?? this.preciosTejido.saten;
        const suplementoTejido = tejidoObj.precio;

        const extrasValidados = this.config.detalles.filter((d) =>
            this.esDetalleCompatible(d, this.config.tipo)
        );
        const totalDetalles = extrasValidados.reduce(
            (acc, key) => acc + (this.preciosDetalle[key]?.precio ?? 0),
            0
        );

        const confObj =
            this.preciosConfeccion[this.config.confeccion] ?? this.preciosConfeccion.estandar;
        const suplementoConfeccion = confObj.precio;

        const totalMXN = base + suplementoTejido + totalDetalles + suplementoConfeccion;

        return {
            etiquetaBase: prendaSeleccionada
                ? `Base (${prendaSeleccionada.nombre})`
                : 'Precio base de línea',
            base,
            tejidoNombre: tejidoObj.nombre,
            suplementoTejido,
            extrasValidados,
            totalDetalles,
            confeccionNombre: confObj.nombre,
            suplementoConfeccion,
            totalMXN
        };
    }

    formatearMoneda(cantidad) {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN',
            minimumFractionDigits: 2
        }).format(cantidad);
    }

    validarConfiguracion() {
        if (!this.config.tipo || !this.config.tejido || !this.config.color) {
            return 'Completa tipo, tejido y color antes de guardar la cotización.';
        }

        if (this.config.confeccion === 'medida') {
            const { busto, cintura, cadera, estatura } = this.config.medidas;
            const b = Number(busto);
            const ci = Number(cintura);
            const ca = Number(cadera);
            const es = Number(estatura);

            const medidasValidas =
                Number.isFinite(b) && b >= 30 && b <= 250 &&
                Number.isFinite(ci) && ci >= 30 && ci <= 250 &&
                Number.isFinite(ca) && ca >= 30 && ca <= 250 &&
                Number.isFinite(es) && es >= 80 && es <= 230;

            if (!medidasValidas) {
                return 'Revisa las medidas: busto, cintura y cadera deben estar entre 30 y 250 cm, y estatura entre 80 y 230 cm.';
            }
        }

        return null;
    }

    renderResumenHTML() {
        const desglose = this.calcularDesglose();
        return `
            <h3>Desglose de estimación</h3>
            <ul class="lista-desglose">
                <li>
                    <span>${desglose.etiquetaBase}</span>
                    <strong>${this.formatearMoneda(desglose.base)}</strong>
                </li>
                <li>
                    <span>Tejido: ${desglose.tejidoNombre}</span>
                    <strong>${this.formatearMoneda(desglose.suplementoTejido)}</strong>
                </li>
                <li>
                    <span>Detalles (${desglose.extrasValidados.length})</span>
                    <strong>${this.formatearMoneda(desglose.totalDetalles)}</strong>
                </li>
                <li>
                    <span>Confección: ${desglose.confeccionNombre}</span>
                    <strong>${this.formatearMoneda(desglose.suplementoConfeccion)}</strong>
                </li>
            </ul>
            <div class="total-cotizacion">
                <span>Total estimado</span>
                <strong>${this.formatearMoneda(desglose.totalMXN)}</strong>
            </div>
            <p class="nota-cotizacion">Estimación de referencia en MXN; no representa pago ni pedido confirmado.</p>
        `;
    }

    renderOpcionesPrenda() {
        const prendas = this.obtenerPrendasDisponibles();
        const opciones = prendas
            .map(
                (p) =>
                    `<option value="${p.id}" ${String(this.config.prendaBaseId) === String(p.id) ? 'selected' : ''}>
                        ${p.nombre} (${p.categoria})
                    </option>`
            )
            .join('');
        return `<option value="">-- Desde cero (sin prenda base) --</option>${opciones}`;
    }

    renderSiluetas() {
        return this.obtenerSiluetasPorTipo(this.config.tipo)
            .map(
                (s) =>
                    `<option value="${s.valor}" ${this.config.silueta === s.valor ? 'selected' : ''}>
                        ${s.etiqueta}
                    </option>`
            )
            .join('');
    }

    renderDetalles() {
        return Object.entries(this.preciosDetalle)
            .map(([clave, info]) => {
                const compatible = this.esDetalleCompatible(clave, this.config.tipo);
                const marcado = this.config.detalles.includes(clave) && compatible;
                return `
                    <label class="opcion-detalle ${compatible ? '' : 'is-disabled'}">
                        <input
                            type="checkbox"
                            name="detalle"
                            value="${clave}"
                            ${marcado ? 'checked' : ''}
                            ${compatible ? '' : 'disabled'}
                        />
                        <span>${info.nombre} (+${this.formatearMoneda(info.precio)})</span>
                    </label>
                `;
            })
            .join('');
    }

    renderCamposMedidas() {
        if (this.config.confeccion !== 'medida') return '';
        const { busto, cintura, cadera, estatura } = this.config.medidas;
        return `
            <div class="grid-medidas">
                <label>
                    Busto / pecho (cm)
                    <input type="number" id="medida-busto" min="30" max="250" value="${busto}" placeholder="Ej. 88" />
                </label>
                <label>
                    Cintura (cm)
                    <input type="number" id="medida-cintura" min="30" max="250" value="${cintura}" placeholder="Ej. 68" />
                </label>
                <label>
                    Cadera (cm)
                    <input type="number" id="medida-cadera" min="30" max="250" value="${cadera}" placeholder="Ej. 96" />
                </label>
                <label>
                    Estatura (cm)
                    <input type="number" id="medida-estatura" min="80" max="230" value="${estatura}" placeholder="Ej. 165" />
                </label>
            </div>
        `;
    }

    renderCotizacionesGuardadas() {
        if (!this.cotizacionesGuardadas.length) {
            return `<p class="mensaje-vacio">Aún no has guardado cotizaciones en esta sesión.</p>`;
        }

        return `
            <div class="lista-cotizaciones">
                ${this.cotizacionesGuardadas
                .map(
                    (cot) => `
                        <article class="tarjeta-cotizacion">
                            <div>
                                <strong>${cot.id}</strong> · <span>${cot.fecha}</span>
                                <p>Tipo: ${cot.configuracion.tipo.toUpperCase()} · Tejido: ${cot.desglose.tejidoNombre} · Confección: ${cot.desglose.confeccionNombre}</p>
                            </div>
                            <strong class="precio-dato">${this.formatearMoneda(cot.totalMXN)}</strong>
                        </article>
                    `
                )
                .join('')}
            </div>
        `;
    }

    render() {
        const colores = [
            { valor: 'marfil', nombre: 'Marfil' },
            { valor: 'champagne', nombre: 'Champagne' },
            { valor: 'borgoña', nombre: 'Borgoña' },
            { valor: 'esmeralda', nombre: 'Esmeralda' },
            { valor: 'azul-royal', nombre: 'Azul royal' },
            { valor: 'rosa', nombre: 'Rosa' },
            { valor: 'negro', nombre: 'Negro' }
        ];

        return `
            <section class="vista-maison vista-personalizacion" aria-label="Personalización y cotizaciones">
                <div class="hero-editorial">
                    <span class="sobretitulo">Atelier Privé · Diseño a Medida</span>
                    <h2>Personalización y Cotizaciones</h2>
                    <p>Configura tu diseño desde cero o partiendo de una pieza del repertorio y calcula tu estimación en MXN al instante.</p>
                </div>

                <div id="aviso-atelier-contenedor">
                    ${this.mensajeEstado ? `<p class="aviso-atelier" role="status">${this.mensajeEstado}</p>` : ''}
                </div>

                <div class="layout-atelier">
                    <form id="form-personalizacion" class="panel-configuracion">
                        <div class="campo-formulario">
                            <label for="sel-prenda-base">Partir de un diseño existente (opcional)</label>
                            <select id="sel-prenda-base">
                                ${this.renderOpcionesPrenda()}
                            </select>
                        </div>

                        <div class="fila-campos">
                            <div class="campo-formulario">
                                <label for="sel-tipo">Tipo de prenda</label>
                                <select id="sel-tipo">
                                    <option value="gala" ${this.config.tipo === 'gala' ? 'selected' : ''}>Gala</option>
                                    <option value="novia" ${this.config.tipo === 'novia' ? 'selected' : ''}>Novia</option>
                                    <option value="xvanos" ${this.config.tipo === 'xvanos' ? 'selected' : ''}>XV años</option>
                                    <option value="coctel" ${this.config.tipo === 'coctel' ? 'selected' : ''}>Cóctel</option>
                                    <option value="traje" ${this.config.tipo === 'traje' ? 'selected' : ''}>Traje</option>
                                </select>
                            </div>

                            <div class="campo-formulario">
                                <label for="sel-silueta">Silueta</label>
                                <select id="sel-silueta">
                                    ${this.renderSiluetas()}
                                </select>
                            </div>
                        </div>

                        <div class="fila-campos">
                            <div class="campo-formulario">
                                <label for="sel-tejido">Tejido</label>
                                <select id="sel-tejido">
                                    ${Object.entries(this.preciosTejido)
                .map(
                    ([k, v]) =>
                        `<option value="${k}" ${this.config.tejido === k ? 'selected' : ''}>
                                                    ${v.nombre} (+${this.formatearMoneda(v.precio)})
                                                </option>`
                )
                .join('')}
                                </select>
                            </div>

                            <div class="campo-formulario">
                                <label for="sel-color">Color</label>
                                <select id="sel-color">
                                    ${colores
                .map(
                    (c) =>
                        `<option value="${c.valor}" ${this.config.color === c.valor ? 'selected' : ''}>
                                                    ${c.nombre}
                                                </option>`
                )
                .join('')}
                                </select>
                            </div>
                        </div>

                        <div class="campo-formulario">
                            <span>Detalles y complementos compatibles</span>
                            <div id="contenedor-detalles" class="grupo-detalles">
                                ${this.renderDetalles()}
                            </div>
                        </div>

                        <div class="campo-formulario">
                            <label for="sel-confeccion">Tipo de confección</label>
                            <select id="sel-confeccion">
                                <option value="estandar" ${this.config.confeccion === 'estandar' ? 'selected' : ''}>
                                    Estándar (Sin cargo extra)
                                </option>
                                <option value="medida" ${this.config.confeccion === 'medida' ? 'selected' : ''}>
                                    A medida (+${this.formatearMoneda(this.preciosConfeccion.medida.precio)})
                                </option>
                            </select>
                        </div>

                        <div id="contenedor-medidas">
                            ${this.renderCamposMedidas()}
                        </div>

                        <div class="acciones-atelier">
                            <button type="submit" class="btn-primario">Guardar cotización</button>
                            <button type="button" id="btn-reiniciar-cot" class="btn-secundario">Reiniciar</button>
                            <button type="button" id="btn-solicitar-cita-cot" class="btn-secundario">Solicitar cita</button>
                        </div>
                    </form>

                    <aside id="panel-resumen-cot" class="panel-resumen" aria-label="Desglose de cotización">
                        ${this.renderResumenHTML()}
                    </aside>
                </div>

                <div id="seccion-cotizaciones-guardadas" class="seccion-cotizaciones-guardadas">
                    <h3>Cotizaciones guardadas</h3>
                    ${this.renderCotizacionesGuardadas()}
                </div>
            </section>
        `;
    }

    despuesDeRenderizar(contenedor) {
        if (!contenedor) return;

        const actualizarResumen = () => {
            const panelResumen = contenedor.querySelector('#panel-resumen-cot');
            if (panelResumen) {
                panelResumen.innerHTML = this.renderResumenHTML();
            }
            const avisoCont = contenedor.querySelector('#aviso-atelier-contenedor');
            if (avisoCont) {
                avisoCont.innerHTML = this.mensajeEstado
                    ? `<p class="aviso-atelier" role="status">${this.mensajeEstado}</p>`
                    : '';
            }
        };

        const rerenderTodo = () => {
            contenedor.innerHTML = this.render();
            this.despuesDeRenderizar(contenedor);
        };

        const enlazarDetalles = () => {
            contenedor.querySelectorAll('input[name="detalle"]').forEach((chk) => {
                chk.addEventListener('change', (e) => {
                    const val = e.target.value;
                    if (e.target.checked) {
                        if (!this.config.detalles.includes(val)) {
                            this.config.detalles.push(val);
                        }
                    } else {
                        this.config.detalles = this.config.detalles.filter((item) => item !== val);
                    }
                    actualizarResumen();
                });
            });
        };

        const enlazarMedidas = () => {
            ['busto', 'cintura', 'cadera', 'estatura'].forEach((campo) => {
                const input = contenedor.querySelector(`#medida-${campo}`);
                input?.addEventListener('input', (e) => {
                    this.config.medidas[campo] = e.target.value;
                });
            });
        };

        const form = contenedor.querySelector('#form-personalizacion');
        const selPrenda = contenedor.querySelector('#sel-prenda-base');
        const selTipo = contenedor.querySelector('#sel-tipo');
        const selSilueta = contenedor.querySelector('#sel-silueta');
        const selTejido = contenedor.querySelector('#sel-tejido');
        const selColor = contenedor.querySelector('#sel-color');
        const selConfeccion = contenedor.querySelector('#sel-confeccion');
        const btnReiniciar = contenedor.querySelector('#btn-reiniciar-cot');
        const btnCita = contenedor.querySelector('#btn-solicitar-cita-cot');

        selPrenda?.addEventListener('change', (e) => {
            const id = e.target.value;
            this.config.prendaBaseId = id;
            const prenda = this.obtenerPrendasDisponibles().find(
                (p) => String(p.id) === String(id)
            );
            if (prenda?.claveVista) {
                this.config.tipo = prenda.claveVista;
                this.sincronizarCompatibilidad();
            }
            this.mensajeEstado = '';
            rerenderTodo();
        });

        selTipo?.addEventListener('change', (e) => {
            this.config.tipo = e.target.value;
            this.mensajeEstado = '';
            this.sincronizarCompatibilidad();
            rerenderTodo();
        });

        selSilueta?.addEventListener('change', (e) => {
            this.config.silueta = e.target.value;
            actualizarResumen();
        });

        selTejido?.addEventListener('change', (e) => {
            this.config.tejido = e.target.value;
            actualizarResumen();
        });

        selColor?.addEventListener('change', (e) => {
            this.config.color = e.target.value;
            actualizarResumen();
        });

        enlazarDetalles();

        selConfeccion?.addEventListener('change', (e) => {
            this.config.confeccion = e.target.value;
            const contMedidas = contenedor.querySelector('#contenedor-medidas');
            if (contMedidas) {
                contMedidas.innerHTML = this.renderCamposMedidas();
                enlazarMedidas();
            }
            actualizarResumen();
        });

        enlazarMedidas();

        btnReiniciar?.addEventListener('click', () => {
            if (window.confirm('¿Deseas reiniciar la configuración actual?')) {
                this.config = this.crearConfiguracionInicial();
                this.mensajeEstado = 'Configuración reiniciada.';
                rerenderTodo();
            }
        });

        btnCita?.addEventListener('click', () => {
            if (this.onSolicitarCita) {
                this.onSolicitarCita({ ...this.config, desglose: this.calcularDesglose() });
            } else {
                this.mensajeEstado = 'Puedes acudir a Experiencia privada → Citas para agendar tu prueba.';
                actualizarResumen();
            }
        });

        form?.addEventListener('submit', (e) => {
            e.preventDefault();
            const error = this.validarConfiguracion();
            if (error) {
                this.mensajeEstado = error;
                actualizarResumen();
                return;
            }

            const desglose = this.calcularDesglose();
            const nuevaCotizacion = {
                id: `COT-${String(this.cotizacionesGuardadas.length + 1).padStart(3, '0')}`,
                fecha: new Date().toISOString().slice(0, 10),
                configuracion: JSON.parse(JSON.stringify(this.config)),
                desglose,
                totalMXN: desglose.totalMXN
            };

            this.cotizacionesGuardadas.unshift(nuevaCotizacion);
            const guardadoOk = this.guardarCotizacionesEnStorage();

            if (this.onGuardarCotizacion) {
                this.onGuardarCotizacion(nuevaCotizacion);
            }
            if (guardadoOk) {
                this.mensajeEstado = `Cotización ${nuevaCotizacion.id} guardada correctamente.`;
            }
            rerenderTodo();
        });
    }
}