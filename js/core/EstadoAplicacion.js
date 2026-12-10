import { CasaDeModas } from "../modelo/CasaDeModas.js";

export class EstadoAplicacion {
    constructor() {
        this.vistaActual = 'inicio';
        this.casaDeModas = new CasaDeModas();
    }

    setVistaActual(nombreVista) {
        this.vistaActual = nombreVista;
    }

    getVistaActual() {
        return this.vistaActual;
    }

    getCasaDeModas() {
        return this.casaDeModas;
    }
}