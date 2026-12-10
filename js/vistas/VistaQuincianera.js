import { TarjetaPrenda } from '../componentes/TarjetaPrenda.js';

export class VistaQuincianera {
    constructor(datos = {}) {
        this.casaDeModas = datos.casaDeModas ?? null;
        this.prendas = Array.isArray(datos.prendas)
            ? datos.prendas
            : this.casaDeModas?.obtenerPorVista?.('xvanos') ?? [];
    }

    renderTarjetas() {
        if (!this.prendas.length) {
            return `<p class="mensaje-vacio">Por el momento no hay diseños disponibles en la colección de XV años.</p>`;
        }
        return this.prendas
            .map((pieza) => TarjetaPrenda.render(pieza))
            .join('');
    }

    render() {
        return `
            <section class="vista-maison" aria-label="Línea de XV años">
                <div class="hero-editorial">
                    <span class="sobretitulo">Acto Especial · Gran Vals</span>
                    <h2>Colección de XV Años</h2>
                    <p>Volúmenes escénicos, tules bordados y detalles luminosos pensados para tu gran entrada y el vals principal.</p>
                </div>

                <div class="franja-editorial">
                    <p>Diseños confeccionados a medida con opción de faldas desmontables o ajustes para pasar con comodidad de la entrada solemne a la pista de baile.</p>
                </div>

                <div class="grid-destacados">
                    ${this.renderTarjetas()}
                </div>
            </section>
        `;
    }
}