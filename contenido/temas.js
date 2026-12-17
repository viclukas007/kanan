// Problemas (menú principal) y sectores. Las cifras de contexto llevan su fuente.
const t = (es, en) => ({ es, en });

export const problemas = [
  {
    slug: "bioseguridad",
    slugEn: "biosecurity",
    icono: "shield-check",
    menu: t("Bioseguridad", "Biosecurity"),
    foto: "nebulizacion",
    titulo: t("Que nada entre a tu operación sin desinfectarse", "Nothing gets in without being disinfected"),
    lead: t(
      "Personas, vehículos y equipo son la puerta de entrada de virus, bacterias y hongos. Instalamos barreras de niebla desinfectante en cada acceso y te damos el protocolo para mantenerlas.",
      "People, vehicles, and equipment are how viruses, bacteria, and fungi get in. We install disinfecting fog barriers at every entrance and hand you the protocol to keep them running.",
    ),
    tarjeta: t("Accesos, vehículos, naves y equipo.", "Entrances, vehicles, barns, and equipment."),
    sintomas: t(
      ["Brotes que regresan aunque se limpie", "Camiones que vienen de otras granjas", "Accesos y vestidores sin control", "Limpiezas profundas que no duran"],
      ["Outbreaks that come back after cleaning", "Trucks arriving from other farms", "Uncontrolled entrances and locker rooms", "Deep cleans that don't last"],
    ),
    solucion: t(
      ["Arco para vehículos en la entrada", "Cortina de niebla en cada acceso de personas", "Nebulización de naves, cámaras y equipo", "Protocolo por escrito para mantener cada barrera"],
      ["Vehicle arch at the gate", "Fog curtain at every people entrance", "Fogging for barns, cold rooms, and equipment", "A written protocol to keep every barrier working"],
    ),
    productos: ["arco-vehicular", "sanipass", "sanicart"],
    sectores: ["avicola", "porcicola", "rastros-y-bodegas", "postcosecha"],
  },
  {
    slug: "humedad-y-merma",
    slugEn: "humidity-and-shrink",
    icono: "drop",
    menu: t("Humedad y merma", "Humidity and shrink"),
    foto: "limones-huerto",
    titulo: t("Lo que se seca en la cámara se pierde en la báscula", "What dries out in storage is lost on the scale"),
    lead: t(
      "Fruta, hortaliza y carne pierden peso cuando el aire de la cámara está seco. La niebla seca mantiene la humedad alta sin mojar el producto ni las cajas.",
      "Produce and meat lose weight when cold room air is too dry. Dry fog keeps humidity high without wetting the product or the crates.",
    ),
    tarjeta: t("Cámaras frías, bodegas y empaque.", "Cold rooms, storage, and packing."),
    sintomas: t(
      ["Producto que llega arrugado o ligero", "Diferencia de peso entre entrada y salida", "Hongos en cajas y paredes", "Vida de anaquel más corta de lo esperado"],
      ["Produce that arrives shriveled or light", "Weight gap between intake and shipping", "Mold on crates and walls", "Shorter shelf life than expected"],
    ),
    solucion: t(
      ["Medición de humedad y temperatura de la cámara", "Niebla seca de 4 a 10 micras para subir la humedad", "Desinfección sin sacar el producto", "Seguimiento del peso antes y después"],
      ["Humidity and temperature readings in the room", "4 to 10 micron dry fog to raise humidity", "Disinfection without moving the product out", "Weight tracking before and after"],
    ),
    productos: ["aguatronics", "sanicart"],
    sectores: ["postcosecha", "rastros-y-bodegas"],
    calculadora: true,
  },
  {
    slug: "agua-y-sarro",
    slugEn: "water-and-scale",
    icono: "pipe",
    menu: t("Agua y sarro", "Water and scale"),
    foto: "avicola",
    titulo: t("Agua sin sarro, líneas sin tapar", "Scale free water, unclogged lines"),
    lead: t(
      "El agua dura de la península deja sarro en tubos, niples, paneles evaporativos y calderas. Vulcan evita que la cal se pegue sin sal, sin químicos y sin cortar la tubería.",
      "Hard water in the Yucatán Peninsula leaves scale in pipes, drinker nipples, cooling pads, and boilers. Vulcan keeps limescale from sticking, with no salt, no chemicals, and no pipe cutting.",
    ),
    tarjeta: t("Tubos, bebederos, paneles y calderas.", "Pipes, drinkers, cooling pads, and boilers."),
    sintomas: t(
      ["Niples y boquillas tapados", "Paneles evaporativos con costra blanca", "Horas de limpieza con ácido", "Calentadores y calderas que rinden menos"],
      ["Clogged nipples and nozzles", "Cooling pads with white crust", "Hours spent descaling with acid", "Heaters and boilers losing output"],
    ),
    solucion: t(
      ["Medimos el diámetro y el caudal de tu línea", "Elegimos el Vulcan correcto y lo instalamos sin cortar", "Limpieza inicial de la línea", "Protocolo para la biopelícula, que el antisarro no quita"],
      ["We measure your line's diameter and flow", "We size the right Vulcan and install it without cutting", "Initial line cleanout", "A biofilm protocol, since scale control doesn't remove it"],
    ),
    productos: ["vulcan-3000-5000", "vulcan-serie-s", "vulcan-industrial"],
    sectores: ["avicola", "porcicola", "rastros-y-bodegas", "postcosecha"],
  },
  {
    slug: "aire-y-etileno",
    slugEn: "air-and-ethylene",
    icono: "wind",
    menu: t("Aire y etileno", "Air and ethylene"),
    foto: "camara-clensair",
    titulo: t("Aire limpio en cámaras y espacios cerrados", "Clean air in cold rooms and enclosed spaces"),
    lead: t(
      "El etileno acelera la maduración y los olores se pegan al producto. ClensAir los elimina sin ozono. Para consultorios, oficinas y hoteles, los purificadores SIWA.",
      "Ethylene speeds up ripening and odors cling to produce. ClensAir removes both with no ozone. For clinics, offices, and hotels, there are SIWA purifiers.",
    ),
    tarjeta: t("Etileno, olores y aire interior.", "Ethylene, odors, and indoor air."),
    sintomas: t(
      ["Fruta que madura antes de tiempo", "Olores que pasan de un producto a otro", "Mezclar cargas en la misma cámara", "Aire viciado en espacios cerrados"],
      ["Fruit ripening too early", "Odors moving from one product to another", "Mixed loads in the same room", "Stale air in enclosed spaces"],
    ),
    solucion: t(
      ["Revisión del volumen y uso de la cámara", "ClensAir montado en pared, sin ozono", "Mantenimiento anual con kit de lámparas y filtro", "SIWA para espacios con personas"],
      ["Review of room volume and use", "Wall mounted ClensAir, ozone free", "Yearly service with lamp and filter kit", "SIWA for occupied spaces"],
    ),
    productos: ["clensair-e10", "siwa-max"],
    sectores: ["postcosecha"],
  },
];

export const sectores = [
  {
    slug: "avicola",
    slugEn: "poultry",
    icono: "egg",
    menu: t("Avícola", "Poultry"),
    foto: "avicola",
    titulo: t("Bioseguridad para granjas avícolas", "Biosecurity for poultry farms"),
    lead: t(
      "Accesos, camiones, naves y agua de bebida: un protocolo completo para granjas de postura, engorda e incubadoras.",
      "Entrances, trucks, barns, and drinking water: one complete protocol for layer, broiler, and hatchery operations.",
    ),
    contexto: {
      texto: t(
        "El brote de influenza aviar H5N1 en Umán (noviembre de 2026) obligó a sacrificar 225,860 aves, el 2 % de las gallinas de postura de Yucatán. La vacuna se autorizó solo a granjas que cumplen con bioseguridad.",
        "The H5N1 avian flu outbreak in Umán, Yucatán (November 2026) forced the culling of 225,860 birds, 2% of the state's laying hens. Vaccination was approved only for farms that meet biosecurity requirements.",
      ),
      fuentes: [
        { nombre: "Diario de Yucatán", url: "https://www.yucatan.com.mx/merida/2026/11/12/por-un-brote-de-gripe-h5n1-yucatan-perdio-el-2-de-sus-aves-de-postura-y-uman-el-18-5.html" },
        { nombre: "BM Editores", url: "https://bmeditores.mx/avicultura/agricultura-autoriza-vacunacion-estrategica-contra-influenza-aviar-ah5n1-en-yucatan/" },
      ],
    },
    dolores: t(
      ["Camiones de alimento y pollito que llegan de otras granjas", "Personal y visitas entrando a las naves", "Naves que hay que desinfectar entre parvadas", "Niples tapados por el agua dura"],
      ["Feed and chick trucks arriving from other farms", "Staff and visitors walking into barns", "Barns to disinfect between flocks", "Nipples clogged by hard water"],
    ),
    productos: ["arco-vehicular", "sanipass", "sanicart", "vulcan-serie-s", "aguatronics"],
  },
  {
    slug: "porcicola",
    slugEn: "swine",
    icono: "barn",
    menu: t("Porcícola", "Swine"),
    foto: "porcicola",
    titulo: t("Bioseguridad para granjas porcícolas", "Biosecurity for hog farms"),
    lead: t(
      "Barreras en la entrada de camiones y personas, nebulización de naves y agua limpia en bebederos.",
      "Barriers for trucks and people at the gate, barn fogging, and clean water at the drinkers.",
    ),
    contexto: {
      texto: t(
        "La peste porcina africana no tiene vacuna: la defensa es la bioseguridad. Yucatán está entre los tres o cuatro mayores productores de carne de cerdo del país.",
        "African swine fever has no vaccine, so biosecurity is the defense. Yucatán ranks among Mexico's top three or four pork producing states.",
      ),
      fuentes: [
        { nombre: "SENASICA", url: encodeURI("https://dj.senasica.gob.mx/Contenido/files/2025/octubre/AnálisisdeImpactoEconómicoanteunBrotedePPAenMéxico2025-2030_c066ef46-20f3-4ce1-b6e1-5048ce640348.pdf") },
        { nombre: "Por Esto", url: "https://www.poresto.com/yucatan/2026/10/24/yucatan-lidera-crecimiento-produccion-carne-cerdo-mexico-aumento-agricultura.html" },
      ],
    },
    dolores: t(
      ["Camiones de cerdos y alimento que rotan entre granjas", "Carga microbiana acumulada en las naves", "Chupones y líneas con sarro", "Visitas de proveedores y técnicos"],
      ["Hog and feed trucks rotating between farms", "Microbial load building up in barns", "Drinkers and lines with scale", "Supplier and technician visits"],
    ),
    productos: ["arco-vehicular", "sanipass", "sanicart", "vulcan-serie-s"],
  },
  {
    slug: "postcosecha",
    slugEn: "postharvest",
    icono: "plant",
    menu: t("Postcosecha", "Postharvest"),
    foto: "limones-huerto",
    titulo: t("Menos merma en empaque y cámaras frías", "Less shrink in packing and cold storage"),
    lead: t(
      "Humedad controlada, etileno fuera y desinfección sin detener la operación, para limón, aguacate, mango, papaya y hortalizas.",
      "Controlled humidity, ethylene removal, and disinfection without stopping the line, for limes, avocado, mango, papaya, and vegetables.",
    ),
    contexto: null,
    dolores: t(
      ["Pérdida de peso por deshidratación", "Hongos en cajas, tarimas y paredes", "Maduración adelantada por etileno", "Desinfectar sin sacar el producto"],
      ["Weight loss from dehydration", "Mold on crates, pallets, and walls", "Early ripening from ethylene", "Disinfecting without moving product out"],
    ),
    productos: ["aguatronics", "clensair-e10", "sanicart", "sanipass"],
    calculadora: true,
  },
  {
    slug: "rastros-y-bodegas",
    slugEn: "meat-and-storage",
    icono: "warehouse",
    menu: t("Rastros y bodegas", "Meat and storage"),
    foto: "silos",
    titulo: t("Rastros, establos y bodegas de alimento", "Slaughterhouses, dairies, and feed storage"),
    lead: t(
      "Humedad en cámaras de canales, desinfección de bodegas de alimento y agua sin sarro en líneas y calderas.",
      "Humidity in carcass coolers, disinfection for feed storage, and scale free water in lines and boilers.",
    ),
    contexto: null,
    dolores: t(
      ["Canales que pierden peso en la cámara", "Hongos en el alimento almacenado", "Sarro en líneas, calderas y lavado", "Vehículos entrando a la planta"],
      ["Carcasses losing weight in the cooler", "Mold in stored feed", "Scale in lines, boilers, and washdown", "Vehicles entering the plant"],
    ),
    productos: ["aguatronics", "sanicart", "arco-vehicular", "vulcan-serie-s", "vulcan-industrial"],
  },
];

export const problemaPorSlug = Object.fromEntries(problemas.map((p) => [p.slug, p]));
export const sectorPorSlug = Object.fromEntries(sectores.map((s) => [s.slug, s]));
