import { TarjetaPrenda } from '../componentes/TarjetaPrenda.js';

const DESTACADOS_RESPALDO = [
    {
        id: 'gala-01',
        categoria: 'Gala',
        nombre: 'Vestido Telón Carmín',
        detalle: 'Terciopelo profundo y caída dramática con corsetería estructurada.',
        precio: '$18,500 MXN',
        imagen: ''
    },
    {
        id: 'xv-01',
        categoria: 'XV Años',
        nombre: 'Edición Marquesina Dorada',
        detalle: 'Tul bordado con destellos metálicos y falda desmontable de escenario.',
        precio: '$24,000 MXN',
        imagen: ''
    },
    {
        id: 'novia-01',
        categoria: 'Novia',
        nombre: 'Silueta Obertura Marfil',
        detalle: 'Satén duquesa en tono marfil con cauda catedral y escote palabra de honor.',
        precio: '$29,800 MXN',
        imagen: ''
    }
];

export class VistaMaison {
    constructor(datos = {}) {
        const destacadosRecibidos =
            Array.isArray(datos.destacados)
                ? datos.destacados
                : datos.casaDeModas?.obtenerDestacados?.() ?? DESTACADOS_RESPALDO;

        this.onVerDetalle = typeof datos.onVerDetalle === 'function'
            ? datos.onVerDetalle
            : null;

        this.datos = {
            sobretitulo: datos.sobretitulo ?? 'Temporada Alta Costura',
            titulo: datos.titulo ?? 'Donde cada entrada es el acto principal',
            subtitulo:
                datos.subtitulo ??
                'Diseños exclusivos de gala, novia y XV años confeccionados a medida con inspiración teatral.',
            destacados: destacadosRecibidos
        };
    }

    renderizarDestacados() {
        return this.datos.destacados
            .map((pieza) => TarjetaPrenda.render(pieza))
            .join('');
    }

    render() {
        return `
            <section class="vista-maison" aria-label="Vista principal de la casa">
                <div class="hero-editorial">
                    <span class="sobretitulo">${this.datos.sobretitulo}</span>
                    <h2>${this.datos.titulo}</h2>
                    <p>${this.datos.subtitulo}</p>
                </div>
                <div class="grid-destacados">
                    ${this.renderizarDestacados()}
                </div>
            </section>
        `;
    }

    despuesDeRenderizar(contenedorPrincipal) {
        if (!contenedorPrincipal) return;

        const botonesDetalle = contenedorPrincipal.querySelectorAll('[data-ver-detalle]');
        botonesDetalle.forEach((boton) => {
            boton.addEventListener('click', () => {
                const idPrenda = boton.dataset.verDetalle;
                const prendaSeleccionada = this.datos.destacados.find((p) => p.id === idPrenda);
                if (prendaSeleccionada && this.onVerDetalle) {
                    this.onVerDetalle(prendaSeleccionada, 'inicio');
                }
            });
        });
    }
}