import { TarjetaPrenda } from '../componentes/TarjetaPrenda.js';

export class VistaNovia {
    constructor(datos = {}) {
        this.casaDeModas = datos.casaDeModas ?? null;
        this.prendas = Array.isArray(datos.prendas)
            ? datos.prendas
            : this.casaDeModas?.obtenerPorVista?.('novia') ?? [];
    }

    renderTarjetas() {
        if (!this.prendas.length) {
            return `<p class="mensaje-vacio">Por el momento no hay diseños disponibles en la colección de Novia.</p>`;
        }
        return this.prendas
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