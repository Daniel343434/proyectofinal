import { TarjetaPrenda } from '../componentes/TarjetaPrenda.js';

export class VistaGala {
    constructor(datos = {}) {
        this.casaDeModas = datos.casaDeModas ?? null;
        this.prendasIniciales = Array.isArray(datos.prendas) ? datos.prendas : [];
    }

    obtenerPrendas() {
        if (typeof this.casaDeModas?.obtenerPorVista === 'function') {
            return this.casaDeModas.obtenerPorVista('gala');
        }
        return this.prendasIniciales;
    }

    renderTarjetas() {
        const prendas = this.obtenerPrendas();
        if (!prendas.length) {
            return `<p class="mensaje-vacio">Por el momento no hay diseños disponibles en la colección de Gala.</p>`;
        }
        return prendas
            .map((pieza) => TarjetaPrenda.render(pieza))
            .join('');
    }

    render() {
        return `
            <section class="vista-maison" aria-label="Línea de Alta Gala">
                <div class="hero-editorial">
                    <span class="sobretitulo">Acto I · Noche de Estreno</span>
                    <h2>Alta Gala & Alfombra Roja</h2>
                    <p>Siluetas de caída dramática, terciopelos profundos y corsetería estructurada para veladas inolvidables.</p>
                </div>

                <div class="franja-editorial">
                    <p>Cada pieza de gala se ajusta sobre maniquí a tus medidas exactas, cuidando el movimiento de la falda y la caída bajo luces de escenario.</p>
                </div>

                <div class="grid-destacados">
                    ${this.renderTarjetas()}
                </div>
            </section>
        `;
    }
}