const RUTA_LOGO_RESPALDO =
    document.querySelector('header .logo')?.getAttribute('src') || 'recursos/imagenes/logo.jpeg';

export class TarjetaPrenda {
    static render(pieza) {
        const srcImagen = pieza.imagen ? pieza.imagen : RUTA_LOGO_RESPALDO;
        const esRespaldo = !pieza.imagen;

        return `
            <article class="tarjeta-destacado" data-id="${pieza.id}">
                <div class="marco-imagen ${esRespaldo ? 'marco-imagen--logo' : ''}">
                    <img src="${srcImagen}" alt="${pieza.nombre}">
                </div>
                <span class="etiqueta-categoria">${pieza.categoria}</span>
                <h3>${pieza.nombre}</h3>
                <p>${pieza.detalle}</p>
                <p class="precio-dato">${pieza.precio}</p>
                <button
    type="button"
    class="btn-secundario btn-detalle-prenda"
    data-ver-detalle="${pieza.id}"
>
    Más información
</button>
            </article>
        `;
    }
}