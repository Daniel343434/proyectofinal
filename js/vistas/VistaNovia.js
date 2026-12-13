import { TarjetaPrenda } from '../componentes/TarjetaPrenda.js';

export class VistaNovia {
    constructor(datos = {}) {
        this.casaDeModas = datos.casaDeModas ?? null;
        this.prendasIniciales = Array.isArray(datos.prendas) ? datos.prendas : [];
    }

    obtenerPrendas() {
        if (typeof this.casaDeModas?.obtenerPorVista === 'function') {
            return this.casaDeModas.obtenerPorVista('novia');
        }
        return this.prendasIniciales;
    }

    renderTarjetas() {
        const prendas = this.obtenerPrendas();
        if (!prendas.length) {
            return `<p class="mensaje-vacio">Por el momento no hay diseños disponibles en la colección de Novia.</p>`;
        }
        return prendas
            .map((pieza) => TarjetaPrenda.render(pieza))
            .join('');
    }

    render() {
        return `
            <section class="vista-maison" aria-label="Línea de Alta Novia">
                <div class="hero-editorial">
                    <span class="sobretitulo">Acto II · Gran Final</span>
                    <h2>Alta Costura Nupcial</h2>
                    <p>Satén duquesa, encajes artesanales y caudas catedral concebidos para convertir tu entrada al altar en una ovación de pie.</p>
                </div>

                <div class="franja-editorial">
                    <p>Cada vestido nupcial incluye pruebas de entalle personalizado y selección de velos o sobrefaldas desmontables para transformar tu silueta de la ceremonia a la recepción.</p>
                </div>

                <div class="grid-destacados">
                    ${this.renderTarjetas()}
                </div>
            </section>
        `;
    }
}