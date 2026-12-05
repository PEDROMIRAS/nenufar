// Tipos de los JSON de datos y assets.

export type Capa = 'suelo' | 'muro' | 'objeto' | 'dosel';

/** Un tile tal como viene en `public/assets/tilesets/*.json`. */
export interface TileJson {
  name: string;
  index: number;
  layer: Capa;
  solid: boolean;
  /** En los objetos sólidos, la base que choca [x0, y0, x1, y1) en píxeles del tile; sin ella, el tile entero. */
  caja?: [number, number, number, number];
  weight?: number;
  frames?: number;
  fps?: number;
}

export interface TilesetJson {
  tileSize: number;
  tiles: TileJson[];
}

/** `src/data/salas/plantillas_<zona>.json` */
export interface PlantillasJson {
  leyenda: Record<string, string>;
  autotiles: Record<string, string>;
  plantillas: { id: string; tipo: string; mapa: string[] }[];
}

export type Direccion = 'down' | 'left' | 'right' | 'up';

export interface AnimacionJson {
  startColumn: number;
  frames: number;
  fps: number;
  loop: boolean;
}

/** `public/assets/sprites/*.json`: una fila por dirección, animaciones por columnas. */
export interface SpriteJson {
  frameWidth: number;
  frameHeight: number;
  /** Punto del frame que se coloca en la posición del personaje (los pies). */
  anchor: { x: number; y: number };
  directions: Record<Direccion, number>;
  animations: Record<string, AnimacionJson>;
  castReleaseFrame?: number;
  /**
   * Píxeles de la hoja por píxel del juego (por defecto 1). Las hojas a doble resolución llevan 2: sus
   * `frameWidth`, `frameHeight` y `anchor` van en píxeles de la hoja y en pantalla ocupan la mitad.
   */
  scale?: number;
}

/** Estadísticas de combate (las seis del documento). */
export interface Estadisticas {
  pv: number;
  pm: number;
  ataque: number;
  magia: number;
  defensa: number;
  velocidad: number;
}

/** Una heroína de `src/data/heroes.json`. */
export interface HeroeJson {
  nombre: string;
  sprite: string;
  /** Cómo se ve y suena su ataque: animación de su hoja, efecto sobre el objetivo, sonido (de sonido.json) y proyectil, si lanza algo. */
  combate: { ataque: string; efecto: string; sonido: string; proyectil?: string };
  /** Colores de su hoja (hex) que cambian con el equipo: los de la ropa (armadura) y los del arma, en orden. */
  tintes: { ropa: string[]; arma: string[] };
  /** Sus páginas de la historia: tras las comunes al empezar, y al vencer al jefe final. */
  historia: { inicio: string[]; final: string[] };
  /** Píxeles por segundo. */
  velocidad: number;
  /** Por cuánto se multiplica la velocidad al correr. */
  carrera: number;
  /** Caja de colisión en los pies, más pequeña que el sprite. */
  caja: { ancho: number; alto: number };
  /** Píxeles que se la empuja de lado para que no se enganche en la esquina de un hueco. */
  margenEsquina: number;
  /** PM que recupera con cada ataque normal (la ronin), para llegar a los jefes con sus técnicas. */
  pmAlAtacar?: number;
  estadisticas: Estadisticas;
  /** Lo que suma cada estadística al subir de nivel. */
  porNivel: Estadisticas;
  /** El arma con la que empieza (sin bonos): clave de equipo en objetos.json. */
  armaInicial: string;
  /** Sus armas por nivel (1, 2, 3): claves de equipo en objetos.json. */
  armas: string[];
  /** Cuántas habilidades lleva equipadas a la vez (las demás las conoce pero no salen en combate). */
  equipables: number;
  habilidades: HabilidadJson[];
  /** Recompensas de los jefes violetas: claves de equipo en objetos.json y el nombre de su quinta habilidad. */
  especiales: { arma: string; armadura: string; habilidad: string };
  /** Orden en que se reparten solos sus puntos de mejora (reto del día y simulador). */
  planPuntos: Mejora[];
  /**
   * Qué habilidades se equipa la jugadora simulada, por orden de preferencia: al empezar cada zona (`zona`) y antes de
   * un jefe (`jefe`, en la fuente y antes del final). Reto del día y simulador.
   */
  planHabilidades: { zona: string[]; jefe: string[] };
}

/** Una habilidad: cuesta PM, se desbloquea en un nivel y hace daño, cura o aplica un estado. */
export interface HabilidadJson {
  nombre: string;
  nivel: number;
  pm: number;
  /**
   * A quién afecta: un rival elegido, todos los rivales, quien la usa o un aliado (el más herido si
   * cura; si aplica un estado, uno que aún no lo tenga).
   */
  objetivo: 'uno' | 'todos' | 'propio' | 'aliado';
  danio?: { tipo: 'fisico' | 'magico'; poder: number; criticoSeguro?: boolean };
  /** Fracción de los PV máximos del objetivo que cura. */
  cura?: number;
  /** Clave de un estado de combate.json que aplica al objetivo. */
  estado?: string;
  /**
   * Animación de efectos.json que se ve al usarla: sobre cada objetivo si hace daño, sobre quien la usa
   * si no. Sin ella, la del ataque normal.
   */
  efecto?: string;
  /** Sonido de sonido.json al usarla, en lugar del de su ataque normal. */
  sonido?: string;
  /** No se desbloquea por nivel sino como recompensa de un jefe violeta (su `nivel` no se alcanza). */
  recompensa?: true;
  /** Quita el golpe cargado que estén preparando los objetivos que sobreviven. */
  rompeCarga?: true;
  /** Estados de combate.json que quita a cada objetivo (Respiro y Purificar: veneno y quemadura). */
  quitaEstados?: string[];
}

/** Un estado alterado de combate.json: dura unos turnos del afectado y cambia sus estadísticas o su turno. */
export interface EstadoJson {
  nombre: string;
  turnos: number;
  /** Fracción de PV máximos que pierde al final de cada turno suyo. */
  danioPorTurno?: number;
  /** Pierde su siguiente turno. */
  pierdeTurno?: boolean;
  /** Multiplicadores de estadísticas mientras dura. */
  ataque?: number;
  magia?: number;
  defensa?: number;
}

/** Una entrada de la tabla de acciones de un monstruo: 'atacar', 'cargar', 'defender' o el nombre de una habilidad suya. */
export interface AccionMonstruoJson {
  accion: string;
  peso: number;
  /** Solo puede elegirla si se cumple: sus PV, o los de algún aliado, por debajo de esa fracción. */
  condicion?: { pvPropioMenorQue?: number; pvAliadoMenorQue?: number };
}

/** Un consumible de objetos.json. */
export interface ConsumibleJson {
  nombre: string;
  /** PV y PM que restaura. */
  pv?: number;
  pm?: number;
  /** Clave del estado que quita. */
  quitaEstado?: string;
}

/** Una pieza de equipo de objetos.json: suma estadísticas planas y, a veces, tiene un efecto. */
export interface EquipoJson {
  nombre: string;
  hueco: 'arma' | 'armadura';
  bonos: Partial<Estadisticas>;
  /** Lo que crecen los bonos por cada nivel de la heroína por encima del 1 (solo las piezas especiales). */
  bonosPorNivel?: Partial<Estadisticas>;
  /** Al golpear, probabilidad de aplicar un estado de combate.json. */
  efecto?: { estado: string; probabilidad: number };
  /** Colores nuevos (hex) para la ropa o el arma de la heroína que la lleva, en el orden de sus `tintes`. */
  tinte?: string[];
  /**
   * Hoja (en public/assets/sprites/, sin extensión) que se pinta encima de la de la heroína cuando la
   * lleva puesta: cambia su silueta, no solo los colores (las piezas especiales).
   */
  capa?: string;
}

/** `src/data/objetos.json` */
export interface ObjetosJson {
  maximoPorTipo: number;
  consumibles: Record<string, ConsumibleJson>;
  equipo: Record<string, EquipoJson>;
  /** La armadura con la que empiezan las dos heroínas (sin bonos). */
  armaduraInicial: string;
  /** Armaduras por nivel (1, 2, 3); las armas de cada heroína están en heroes.json. */
  armaduras: string[];
}

/** Una entrada de la tabla de botín de un monstruo; `objeto: "nada"` es no soltar nada. */
export interface BotinJson {
  /** Clave de un consumible, "arma" o "armadura" (con `nivel`), o "nada". */
  objeto: string;
  nivel?: number;
  peso: number;
}

/** Cómo se mueve un monstruo por el mapa, en píxeles y píxeles por segundo. */
export interface MovimientoMapaJson {
  velocidad: number;
  persecucion: number;
  /** Distancia a la que ve a la heroína y empieza a perseguirla. */
  vision: number;
  /** Radio alrededor de su casa por el que patrulla. */
  patrulla: number;
  /**
   * Su hoja solo lo dibuja de lado (arriba y abajo son la vista de la derecha): mira a la izquierda o a la derecha,
   * según lo último que anduvo de lado, y así ve y se dibuja. Sin el campo, mira hacia donde se mueve.
   */
  deLado?: boolean;
}

/** Una fase de jefe: empieza cuando sus PV bajan de `pvMenorQue` × PV máximos. */
export interface FaseJson {
  pvMenorQue: number;
  aviso: string;
  /** Tabla de acciones desde esta fase (si falta, sigue con la anterior). */
  acciones?: AccionMonstruoJson[];
  /** Se retira del combate y en su lugar aparecen estos monstruos (claves de monstruos.json). */
  transformarEn?: string[];
}

/** Un monstruo de `src/data/monstruos.json`. */
export interface MonstruoJson {
  nombre: string;
  /** Su clave en monstruos.json (la pone datos.ts al cargar; las copias la conservan). */
  clave?: string;
  estadisticas: Estadisticas;
  /** Qué hace en su turno, elegido al azar según los pesos. */
  acciones: AccionMonstruoJson[];
  /** Habilidades propias, usadas por nombre desde `acciones`. */
  habilidades?: HabilidadJson[];
  /** Golpe fuerte que anuncia un turno antes con la acción "cargar"; `aviso` va tras su nombre («Limo A se hincha...»). */
  cargado?: { poder: number; aviso: string };
  /** Acción "invocar": trae a estos monstruos (claves de monstruos.json) mientras haya menos enemigos vivos que `maximo`. */
  invocacion?: { monstruos: string[]; maximo: number; aviso: string };
  /** Fases de jefe, de mayor a menor umbral: al bajar de cada una cambia de acciones o se transforma. */
  fases?: FaseJson[];
  jefe: boolean;
  /** Jefes violetas y cofres trampa: no cuentan en el bestiario ni salen en él hasta vencerlos. */
  oculto?: true;
  /** Experiencia que da al vencerlo. */
  experiencia: number;
  /** Lo que puede soltar al vencerlo, una tirada por monstruo. */
  botin?: BotinJson[];
  /** Caja de colisión en el mapa, anclada en los pies. */
  caja: { ancho: number; alto: number };
  /** Patrulla y persecución en el mapa; sin este campo se queda quieto (los jefes). */
  mapa?: MovimientoMapaJson;
  /** Hoja de sprites en `public/assets/sprites/`, sin extensión. */
  sprite: string;
  /** Color que lo identifica en la barra de turnos. */
  color: string;
}

/** `violetas` de zonas.json: probabilidades de sala violeta, de que su jefe sea el dragón y de tesoro trampa. */
export interface AjustesVioletas {
  probabilidad: number;
  probabilidadDragon: number;
  probabilidadTrampa: number;
  /** Clave del dragón negro de cada zona en monstruos.json. */
  dragon: Record<string, string>;
}

/** Una dificultad de `src/data/dificultades.json`: multiplicadores sobre los monstruos y la recuperación. */
export interface DificultadJson {
  nombre: string;
  descripcion: string;
  /** Multiplica el ataque y la magia de todos los monstruos. */
  ataque: number;
  /** Multiplica sus PV. */
  vida: number;
  /** Multiplica lo que la heroína recupera tras cada victoria. */
  recuperacion: number;
  /** Multiplica, además, el ataque, la magia y los PV de los jefes violetas. */
  violetas: number;
  /** Multiplica la experiencia que dan los monstruos (un presagio); ausente = 1. */
  experiencia?: number;
  /** Veces por partida que se puede volver a la hoguera al caer; ausente = 0. */
  brasas?: number;
}

/** Un presagio de `src/data/presagios.json`: un precio y un premio para una zona (1 y 0 = sin cambio). */
export interface PresagioJson {
  nombre: string;
  descripcion: string;
  /** Multiplican el ataque y la vida de los monstruos de la zona (el redondeo a enteros los hace dar saltos: mejor `recuperacion` para afinar). */
  ataque: number;
  vida: number;
  /** Multiplica lo que la heroína recupera tras cada victoria (continuo, sin redondeos que den saltos). */
  recuperacion: number;
  /** Multiplica la experiencia de los monstruos. */
  experiencia: number;
  /** Grupos de monstruos de más en cada sala de combate. */
  gruposExtra: number;
  /** Niveles de más del equipo que dan los cofres. */
  nivelCofre: number;
  /** Qué devuelve la fuente de descanso. */
  fuente: 'todo' | 'pm';
}

/** `src/data/presagios.json`: probabilidad de que una zona tenga presagio y la lista por clave. */
export interface DatosPresagios {
  probabilidad: number;
  lista: Record<string, PresagioJson>;
}

/** `src/data/eventos.json`: probabilidad de sala de evento en un callejón libre y el altar. */
export interface DatosEventos {
  probabilidad: number;
  altar: {
    nombre: string;
    descripcion: string;
    /** Con `{coste}` y `{cura}` en el sitio de las cifras; `sinEfecto` se lee si la opción no haría nada. */
    vida: {
      texto: string;
      porcentaje: number;
      /** Fracción de la experiencia que cuesta subir de nivel que da el altar. */
      experiencia: number;
      /** Con `{px}` además de `{coste}`; en el nivel máximo se lee la otra. */
      descripcion: string;
      descripcionNivelMaximo: string;
      sinEfecto: string;
    };
    magia: {
      texto: string;
      porcentaje: number;
      consumibles: string[];
      descripcion: string;
      sinEfecto: string;
    };
    marcharse: { texto: string; descripcion: string };
  };
  desafio: {
    /** Fracción de las salas de evento que son un desafío. */
    fraccion: number;
    /** Combates seguidos, sin recuperación entre ellos. */
    combates: number;
    nombre: string;
    descripcion: string;
    /** Con `{combates}` en el sitio de la cifra. */
    aceptar: { texto: string; descripcion: string };
    marcharse: { texto: string; descripcion: string };
    avisos: { superado: string; huida: string; vacio: string; hay: string };
  };
  ermitano: {
    /** Fracción de los eventos que no son un desafío que son un ermitaño (el resto, altares). */
    fraccion: number;
    nombre: string;
    descripcion: string;
    /** Cuántas ofertas distintas hace de la lista (la heroína elige una). */
    cuantas: number;
    ofertas: { clave: string; texto: string; descripcion: string; consumibles: string[] }[];
    marcharse: { texto: string; descripcion: string };
    /** Cómo se mueve por la sala (píxeles por segundo y radio de paseo) y a cuántos píxeles se le puede hablar. */
    mapa: { velocidad: number; patrulla: number; alcance: number; ancho: number; alto: number };
    sprite: string;
    /** La luz de su farol, de las de `hd2d.json`, que lo sigue (en el Cauce Seco no se le veía). */
    luz: string;
    /** Principio del aviso al recibir lo elegido («El ermitaño te da: …»). */
    aviso: string;
    /** Lo que dice al acercarse, por clave de zona (tras `descripcion`). */
    saludos: Record<string, string>;
    /** Lo que dice al llevarse una oferta (una al azar) y al volver a hablarle con la sala ya hecha. */
    despedidas: string[];
    yaDado: string;
  };
  /** El puesto del mercader: se deja una pieza de la mochila a cambio de consumibles. */
  mercader: {
    /** Fracción de los altares (lo que no es desafío ni ermitaño) que son un mercader. */
    fraccion: number;
    nombre: string;
    descripcion: string;
    /** Cuántas piezas de la mochila ofrece cambiar, de más a menos valiosa. */
    cuantas: number;
    /** Consumibles por pieza: `base` más uno por cada `porBono` de la suma de sus bonos. */
    base: number;
    porBono: number;
    /** Lo que paga, en este orden a igualdad: cada unidad, del que menos se lleva. */
    paga: string[];
    /** Descripción de cada oferta y aviso al cambiar, con `{pieza}` y `{lote}`. */
    oferta: string;
    sinNada: { texto: string; descripcion: string };
    marcharse: { texto: string; descripcion: string };
    /** Descripción de una oferta apagada porque no cabe nada de lo que paga. */
    lleno: string;
    aviso: string;
  };
}

/** `src/data/combate.json`: reglas comunes de todos los combates. */
export interface ReglasCombate {
  varianza: { min: number; max: number };
  critico: { probabilidad: number; multiplicador: number };
  /** Parte de la Defensa del objetivo que cuenta en el denominador del daño físico y del mágico. */
  defensaFisica: number;
  defensaMagica: number;
  defender: { factorDanio: number; pm: number };
  /** Lo más que quita un golpe cargado, en fracción de los PV máximos de quien lo recibe (antes de Defender). */
  topeGolpeCargado: number;
  /** Corazón del dragón negro: fracción de los PV máximos con que se levanta la heroína al caer. */
  corazon: { levantarse: number };
  huida: { base: number; porIntento: number };
  /** Segundos sin poder empezar otro combate en el mapa tras huir o vencer. */
  invulnerabilidadTrasCombate: number;
  /** Fracción de PV y PM máximos que recupera la heroína al ganar un combate. */
  recuperacionTrasVictoria: number;
  /** Multiplica la experiencia de cada victoria (un presagio); ausente = 1. */
  multiplicadorExperiencia?: number;
  experiencia: ReglasProgresion;
  estados: Record<string, EstadoJson>;
}

/** Subida de nivel: hacen falta `porNivel` × n PX para pasar del nivel n al n + 1. */
export interface ReglasProgresion {
  porNivel: number;
  nivelMaximo: number;
  /** Fracción de PV y PM máximos que se recupera al subir. */
  restaurarAlSubir: number;
  /** Puntos de mejora que da cada nivel, para repartir a mano. */
  puntosPorNivel: number;
  /** Lo que suma un punto a cada cosa (`critico`: al multiplicador del golpe crítico). */
  mejoras: Record<Mejora, number>;
}

/** Lo que se puede mejorar con puntos al subir de nivel. */
export type Mejora = 'pv' | 'pm' | 'ataque' | 'magia' | 'defensa' | 'velocidad' | 'critico';

/** Una luz puntual de `src/data/hd2d.json` (hoguera, candelabro, portal): parpadea sumando dos senos. */
export interface LuzHd2d {
  color: string;
  intensidad: number;
  /** PRUEBA (`?pixel`): la intensidad en pixel art, si ahí deslumbra (la hoguera). */
  intensidadPixel?: number;
  /** Casillas hasta donde llega, y altura sobre el suelo. */
  alcance: number;
  alto: number;
  /** Cuánto sube y baja la intensidad (fracción). */
  parpadeo: number;
  /** Solo las que proyectan sombras (caras en el móvil: seis pasadas cada una). */
  sombra: boolean;
  /**
   * Las de más prioridad entran antes en los pocos huecos de luz puntual, por débiles que sean: la luz del altar,
   * el círculo del desafío o el puesto del mercader se quedaba fuera en las salas con muchos candelabros o braseros.
   */
  prioridad?: number;
}

/** Borde de la sala en 3D: árboles (Bosque) o sillares de piedra (Ruinas, Cripta). */
export type BordeHd2d =
  | {
      tipo: 'arboles';
      /** Alto de los troncos, en casillas. */
      alto: number;
      /** Copas por casilla, radio mínimo y máximo, cuánto se separan del centro, altura sobre el tronco y cuánto se aplastan. */
      porCasilla: number;
      radioMin: number;
      radioMax: number;
      desvio: number;
      altoCopa: number;
      aplastar: number;
      troncoMin: number;
      troncoMax: number;
      /** Sombra en el suelo bajo cada copa: radio (por el de la copa) y opacidad en el centro. */
      sombra: { radio: number; fuerza: number };
      /** Colores de la corteza (clara, media, oscura). */
      corteza: string[];
    }
  | {
      tipo: 'sillares';
      /** Alto del muro en casillas y cuánto varía el brillo de cada casilla (para que no se vean todas iguales). */
      alto: number;
      tono: number;
    };

/** Agua o fosa hundida en el suelo: el autotile que se hunde, cuánto baja y cómo se ve. */
export interface HundidoHd2d {
  autotile: string;
  /** Casillas que bajan la lámina y el fondo oscuro que se ve en la orilla. */
  nivel: number;
  fondo: number;
  /** Píxeles de orilla oscura entre el borde del suelo y la lámina. */
  orilla: number;
  colorFondo: string;
  /** Brillo especular de la lámina (0 = mate). */
  brillo: number;
  /** PRUEBA (`?pixel`): cuánto brilla la lámina por sí misma en pixel art (la lava, que sin bloom se apaga). */
  emisivoPixel?: number;
}

/** Arco de piedra (o de troncos) de cada salida abierta: alto, grosor de los postes y del dintel, y el aro de fuego de encima si lo lleva. */
export interface ArcoHd2d {
  alto: number;
  grosor: number;
  dintel: number;
  aro?: string;
}

/** Aspecto 3D de una zona: color de fondo, luces y borde. */
export interface ZonaHd2d {
  fondo: string;
  /** Si los objetos que tienen modelo 3D (columnas, pilares, candelabros…) lo usan; si no, son sprites de pie con su dibujo. */
  modelos: boolean;
  /**
   * PRUEBA (`?pixel`): las 10 rampas de 8 colores (de oscuro a claro) del modo pixel art: cada píxel toma el material
   * de la rampa más cercana en tono y el escalón según su luz.
   */
  rampas?: string[][];
  /**
   * PRUEBA (`?pixel`): cuánto se protege el tono propio (sin luz) al elegir color: más, menos saltos de material en
   * las sombras; menos, más color de la luz (las Ruinas son grises y lo cálido lo pone la luz).
   */
  pesoPropio?: number;
  /** PRUEBA (`?pixel`): cuánto se aclara la sala antes de llevarla a la paleta. */
  brillo?: number;
  /** PRUEBA (`?pixel`): intensidades del cielo y la luz principal que pisan las de la zona en pixel art. */
  luzPixel?: { cielo: number; principal: number };
  /** PRUEBA (`?pixel`): oscuridad de la viñeta en pixel art (la de `main` es 1,15); sin ella, sin viñeta. */
  vinetaPixel?: number;
  cielo: { arriba: string; abajo: string; intensidad: number };
  /** Luz principal (direccional, con sombras), desde arriba a la izquierda y del lado de la cámara. */
  principal: { color: string; intensidad: number };
  /** Niebla del color del fondo que oscurece lo lejano (densidad de una niebla exponencial); sin el campo, nada. */
  niebla?: number;
  /**
   * Fuentes de luz de ambiente en las salas sin luces propias: tipo (también la clave de su luz en `luces`), entre
   * cuántas y cuántas por sala y a cuántas casillas como mínimo de las salidas y entre sí. Con `conLuces`, también
   * en las salas que ya tienen luces propias (en la Cripta todas tienen candelabros: sin él, el fuego fatuo no
   * salía nunca).
   */
  ambiente?: {
    tipo: 'luciernagas' | 'haz' | 'fuego_fatuo' | 'grieta';
    min: number;
    max: number;
    distancia: number;
    conLuces?: boolean;
  };
  borde: BordeHd2d;
  hundido: HundidoHd2d;
  arco: ArcoHd2d;
}

/** `src/data/hd2d.json`: el aspecto HD-2D del mapa. */
export interface Hd2dJson {
  /**
   * PRUEBA (`?pixel`): rampas que se añaden a las 10 de cada zona (el agua de la fuente, que sale en todas y en casi
   * ninguna paleta hay azul).
   */
  rampasComunes?: string[][];
  /**
   * PRUEBA (`?pixel`): viento en las hojas. Una onda de `onda` radianes por casilla que va y vuelve en `periodo`
   * segundos y corre cada grumo `pixeles` del dibujo; una ráfaga de otros `pixeles`, cada `periodo` segundos.
   */
  viento: {
    direccion: number[];
    onda: number;
    periodo: number;
    pixeles: number;
    rafaga: { pixeles: number; periodo: number; onda: number };
  };
  /**
   * Objetos de sprite que se dibujan sin iluminar, con su color tal cual: los que dan luz (la llama del brasero
   * salía saturada en amarillo y, oscurecida en el fondo del combate, verde).
   */
  sinLuz?: string[];
  /** Grados que mira hacia abajo la cámara, su campo de visión vertical y casillas de margen alrededor de la sala. */
  camara: { inclinacion: number; fov: number; margen: number };
  /** Casillas de decorado fuera de la sala, para llenar la pantalla más allá del canvas 2D. */
  exterior: { x: number; arriba: number; abajo: number };
  /** Fracción de la inclinación de la cámara que se echan atrás los sprites (1 = de cara; menos, para no meterse en los muros). */
  inclinacionSprites: number;
  /** Píxeles de dibujo por píxel CSS, como mucho (en móviles con mucha densidad, el posprocesado sale caro). */
  resolucionMaxima: number;
  /** Desenfoque base, en píxeles, del mapa (fuera de la zona jugable) y del fondo del combate (tilt-shift). */
  desenfoque: number;
  /** Fondo del combate: cuántas veces el desenfoque normal y dónde queda la franja enfocada (0 abajo, 1 arriba). */
  combate: { desenfoque: number; foco: number };
  /** Relieve de los sprites (mapa de normales sacado del pixel art) y del suelo (bump con su propio dibujo). */
  relieve?: { radio: number; detalle: number; fuerza: number; escala: number; suelo: number };
  /** Desenfoque del mapa: casillas de muro que rodean la zona nítida, altura hasta la que se ve nítida (monstruos) y cuánto crece fuera. */
  bordes: { muro: number; alto: number; fuerza: number };
  bloom: { fuerza: number; radio: number; umbral: number };
  vineta: { offset: number; oscuridad: number };
  /** Lado de los mapas de sombras de la luz principal y de las puntuales. */
  sombras: { principal: number; puntual: number };
  /** Lo que queda entre la cámara y la heroína se vuelve transparente: radio en casillas alrededor de ella, casillas por delante desde las que empieza y opacidad que se quita como mucho. */
  transparencia: { radio: number; margen: number; maximo: number };
  fuente: {
    /** Cuánto baja la fuente dentro de su casilla central y semiejes de su base (y de la elipse con la que choca), en casillas. */
    centroZ: number;
    radioX: number;
    radioZ: number;
    /** Chispas que suben de la taza y su ritmo (cuanto mayor, más despacio). */
    gotas: number;
    vidaGota: number;
  };
  /**
   * Portada: una sala de una zona en 3D con las ranas y dos monstruos. `encuadre`, punto al que mira la cámara
   * y casillas de ancho que caben; las posiciones, en píxeles de la sala (los pies).
   */
  portada: {
    zona: string;
    plantilla: string;
    semilla: number;
    encuadre: { x: number; z: number; ancho: number };
    /** Casillas de ancho que se ven como mínimo cuando la sala de fondo cubre una ventana vertical (y se recorta). */
    anchoVertical: number;
    ronin: number[];
    maga: number[];
    murcielago: number[];
    limo: number[];
  };
  /** Luces puntuales, por el nombre del tile que las lleva (o del proyectil, en el combate). */
  luces: Record<string, LuzHd2d>;
  zonas: Record<string, ZonaHd2d>;
}

/** Medidas del combate sin panel (src/data/menu_combate.json), en unidades lógicas de la interfaz. */
export interface DatosMenuCombate {
  /** Borde de abajo de la barra de turnos. */
  finTurnos: number;
  margen: number;
  /** Alto de una línea de los mensajes de arriba y cuántas líneas se reservan. */
  lineaMensaje: number;
  mensajes: number;
  /** Lo más que sube un enemigo sobre sus pies (un jefe alto) y lo que ocupa debajo (barra, PV y estados). */
  altoMaxEnemigo: number;
  bajoEnemigo: number;
  /** Alto del nombre de un enemigo, sobre su cabeza. */
  nombre: number;
  /** Pestaña con el nombre del menú sobre la lista, relleno de la caja y hueco entre la rana y la lista. */
  tituloLista: number;
  rellenoLista: number;
  separacionLista: number;
  /** Hueco entre la lista, la ficha y la explicación. */
  separacion: number;
  /** Media rana a escala 2 (de su centro a su borde derecho): la lista empieza ahí más `separacionLista`. */
  medioCuerpo: number;
  /** Desde este alto de fila, el coste va bajo el nombre (filas de dedo en vertical); por debajo, a la derecha. */
  filasConDetalleDebajo: number;
  /** Sitio de los números de PV y PM a la derecha de las barras de la ficha («121/121»). */
  textoFicha: number;
  /** Segundos que tarda la lista en entrar y cuánto se desliza al hacerlo. */
  entradaLista: number;
  deslizamiento: number;
  horizontal: {
    heroinaX: number;
    anchoLista: number;
    fila: number;
    filaMin: number;
    /** Ancho y alto de la caja de la ficha, abajo a la derecha. */
    ficha: [number, number];
  };
  vertical: {
    heroinaX: number;
    fila: number;
    filaMin: number;
    /** Alto de la ficha, a lo ancho. */
    ficha: number;
    explicacion: number;
  };
}
