export class GestorVistas {
    constructor(contenedorMain, botonesNav, estado) {
        this.contenedorMain = contenedorMain;
        this.botonesNav = botonesNav;
        this.estado = estado;
        this.vistas = {};
    }

    registrarVista(nombre, vistaInstancia) {
        this.vistas[nombre] = vistaInstancia;
    }

    mostrar(nombre) {
        const vista = this.vistas[nombre];

        if (!vista) {
            this.contenedorMain.innerHTML = `
                <section class="vista-placeholder">
                    <h2>Ventana de prueba</h2>
                    <p>Sección sin acabar.</p>
                </section>
            `;
        } else {
            this.contenedorMain.innerHTML = vista.render();
            if (typeof vista.despuesDeRenderizar === 'function') {
                vista.despuesDeRenderizar(this.contenedorMain);
            }
        }

        this.contenedorMain.scrollTop = 0;
        this.estado.setVistaActual(nombre);
        this.actualizarMenuActivo(nombre);
    }
    

    actualizarMenuActivo(nombre) {
        this.botonesNav.forEach((boton) => {
            const esActiva = boton.dataset.vista === nombre;
            boton.classList.toggle('is-active', esActiva);
        });
    }
}