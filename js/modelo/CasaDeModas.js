const MAPA_CATEGORIA = {
    gala: 'Gala',
    novia: 'Novia',
    xvanos: 'XV Años'
};

function formatearPrecioMXN(valor) {
    if (typeof valor === 'string' && valor.trim()) return valor.trim();
    const num = Number(valor);
    if (!Number.isFinite(num) || num <= 0) return '$18,000 MXN';
    return (
        new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN',
            maximumFractionDigits: 0
        }).format(num) + ' MXN'
    );
}

export class CasaDeModas {
    #imagenesPorId;

    constructor() {
        this.prendas = [
            // --- GALA (Inspiración Broadway nocturna, ópera y marquesina) ---
            {
                id: 'gala-01',
                categoria: 'Gala',
                claveVista: 'gala',
                destacado: true,
                activo: true,
                nombre: 'Vestido Telón Carmín',
                detalle: 'Terciopelo carmín profundo, escote corazón estructurado y caída dramática al estilo estreno en Broadway.',
                precio: '$18,500 MXN',
                precioBase: 18500,
                imagen: 'recursos/imagenes/vestido1.jpeg'
            },
            {
                id: 'gala-02',
                categoria: 'Gala',
                claveVista: 'gala',
                destacado: false,
                activo: true,
                nombre: 'Gown Bambalina Medianoche',
                detalle: 'Crepé pesado tono carbón con abertura lateral de movimiento escénico y tirantes bordados en cristal.',
                precio: '$16,900 MXN',
                precioBase: 16900,
                imagen: 'recursos/imagenes/vestido2.jpeg'
            },
            {
                id: 'gala-03',
                categoria: 'Gala',
                claveVista: 'gala',
                destacado: false,
                activo: true,
                nombre: 'Vestido Foso de Orquesta',
                detalle: 'Seda fluida en tono pizarra con drapeado asimétrico y espalda descubierta de corte teatral.',
                precio: '$19,400 MXN',
                precioBase: 19400,
                imagen: 'recursos/imagenes/vestido5.jpeg'
            },
            {
                id: 'gala-04',
                categoria: 'Gala',
                claveVista: 'gala',
                destacado: false,
                activo: true,
                nombre: 'Traje de Noche Palco Real',
                detalle: 'Tafetán tornasolado con corsé de varillas y sobrefalda con volumen de telón de fondo.',
                precio: '$21,200 MXN',
                precioBase: 21200,
                imagen: 'recursos/imagenes/vestido6.jpeg'
            },

            // --- XV AÑOS (Grandes musicales, candilejas y entrada principal) ---
            {
                id: 'xv-01',
                categoria: 'XV Años',
                claveVista: 'xvanos',
                destacado: true,
                activo: true,
                nombre: 'Edición Marquesina Dorada',
                detalle: 'Tul champagne con destellos metálicos dorados y falda desmontable pensada para el gran vals.',
                precio: '$24,000 MXN',
                precioBase: 24000,
                imagen: 'recursos/imagenes/vestido3.jpeg'
            },
            {
                id: 'xv-02',
                categoria: 'XV Años',
                claveVista: 'xvanos',
                destacado: false,
                activo: true,
                nombre: 'Fantasía Candileja Champagne',
                detalle: 'Organza luminosa y corset bordado a mano con pedrería fina que captura las luces del escenario.',
                precio: '$22,500 MXN',
                precioBase: 22500,
                imagen: 'recursos/imagenes/vestido4.jpeg'
            },
            {
                id: 'xv-03',
                categoria: 'XV Años',
                claveVista: 'xvanos',
                destacado: false,
                activo: true,
                nombre: 'Vestido Acto Segundo Rubí',
                detalle: 'Corsetería entallada en carmín con capas de tul escalonado y lazo escultural en la cintura.',
                precio: '$25,300 MXN',
                precioBase: 25300,
                imagen: 'recursos/imagenes/vestido7.jpeg'
            },
            {
                id: 'xv-04',
                categoria: 'XV Años',
                claveVista: 'xvanos',
                destacado: false,
                activo: true,
                nombre: 'Diseño Luz de Proyector',
                detalle: 'Gasa marfil con apliques dorados y mangas caídas de inspiración clásica de revista musical.',
                precio: '$21,800 MXN',
                precioBase: 21800,
                imagen: 'recursos/imagenes/vestido12.jpeg'
            },

            // --- NOVIA (Clásicos atemporales de teatro, oberturas y finales de gala) ---
            {
                id: 'novia-01',
                categoria: 'Novia',
                claveVista: 'novia',
                destacado: true,
                activo: true,
                nombre: 'Silueta Obertura Marfil',
                detalle: 'Satén duquesa en marfil con escote palabra de honor y cauda catedral de presencia escénica.',
                precio: '$29,800 MXN',
                precioBase: 29800,
                imagen: 'recursos/imagenes/vestido8.jpeg'
            },
            {
                id: 'novia-02',
                categoria: 'Novia',
                claveVista: 'novia',
                destacado: false,
                activo: true,
                nombre: 'Vestido Telar de Ensueño',
                detalle: 'Encaje artesanal sobre forro champagne con mangas largas desmontables y espalda abotonada.',
                precio: '$32,400 MXN',
                precioBase: 32400,
                imagen: 'recursos/imagenes/vestido9.jpeg'
            },
            {
                id: 'novia-03',
                categoria: 'Novia',
                claveVista: 'novia',
                destacado: false,
                activo: true,
                nombre: 'Creación Gran Finale Perla',
                detalle: 'Mikado sedoso de corte limpio con pliegues arquitectónicos y capa ligera tipo estola teatral.',
                precio: '$34,000 MXN',
                precioBase: 34000,
                imagen: 'recursos/imagenes/vestido10.jpeg'
            },
            {
                id: 'novia-04',
                categoria: 'Novia',
                claveVista: 'novia',
                destacado: false,
                activo: true,
                nombre: 'Vestido Sonata en Marfil',
                detalle: 'Chifón vaporoso con corsé fruncido y caída suave ideal para recepciones de gala nocturna.',
                precio: '$27,900 MXN',
                precioBase: 27900,
                imagen: 'recursos/imagenes/vestido11.jpeg'
            }
        ];

        this.#imagenesPorId = new Map(
            this.prendas.map((prenda) => [String(prenda.id), prenda.imagen])
        );
    }

    establecerPrendas(lista = []) {
        if (!Array.isArray(lista)) return;

        this.prendas = lista.map((p) => {
            const claveVista = p.claveVista || p.division || 'gala';
            const precioBase =
                typeof p.precioBase === 'number' && p.precioBase > 0
                    ? p.precioBase
                    : Number(String(p.precio || '18000').replace(/[^0-9.]/g, '')) || 18000;

            const imagenResuelta =
                typeof p.imagen === 'string' && p.imagen.trim()
                    ? p.imagen.trim()
                    : this.#imagenesPorId.get(String(p.id)) || '';

            return {
                ...p,
                claveVista,
                categoria: p.categoria || MAPA_CATEGORIA[claveVista] || 'Gala',
                precioBase,
                precio: formatearPrecioMXN(p.precio ?? precioBase),
                detalle:
                    p.detalle ||
                    `Diseño ${p.disponibilidad || 'Sobre pedido'} · Ref. ${p.id || ''}`,
                imagen: imagenResuelta,
                activo: p.activo !== false
            };
        });
    }

    obtenerDestacados() {
        return this.prendas.filter((prenda) => prenda.activo !== false && prenda.destacado);
    }

    obtenerPorVista(claveVista) {
        return this.prendas.filter(
            (prenda) => prenda.activo !== false && prenda.claveVista === claveVista
        );
    }

    obtenerTodas() {
        return this.prendas.filter((prenda) => prenda.activo !== false);
    }
}