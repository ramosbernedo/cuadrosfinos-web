// Robots que abren la web desde centros de datos con navegador «normal» (no se delatan en el user-agent).
// El caso típico: al publicar un enlace en Facebook, Meta lo abre varias veces en el mismo minuto.

// Redes de centros de datos (nadie navega desde ahí en su casa o su celular)
const REDES = new Set([
  32934, 63293, 54115, 149642,        // Meta (Facebook, Instagram, WhatsApp)
  16509, 14618,                       // Amazon Web Services
  15169, 396982,                      // Google y Google Cloud
  8075,                               // Microsoft
  24940, 213230,                      // Hetzner
  16276, 14061, 63949, 20473,         // OVH, DigitalOcean, Linode, Vultr
]);
export const esRobot = request => {
  if (/bot|crawl|spider|headless|lighthouse|preview|facebookexternalhit|meta-external/i.test(request.headers.get("user-agent") || "")) return true;
  return REDES.has(Number(request.cf && request.cf.asn));
};

// Lo ya guardado no tiene la red, solo la ciudad: se descartan las sesiones cortas (hasta 4 eventos)
// desde ciudades de centros de datos. Una visita más larga desde ahí sí se cuenta.
const CIUDADES = ["Prineville, Oregon", "Forest City, North Carolina", "Luleå, Norrbotten", "Dublin, Leinster", "Fort Worth, Texas", "Altoona, Iowa",
  "Springfield, Nebraska", "Gallatin, Tennessee", "Boardman, Oregon", "Ashburn, Virginia", "Leesburg, Virginia", "Council Bluffs, Iowa"];
// Visitas del dueño y las pruebas de antes del lanzamiento de la pauta (hasta el 7/12/2026, hora UTC): el anuncio de prueba
// «lienzo-…», las zonas desde donde se armó la web y las visitas largas desde Lima; más sus pruebas
// desde Arequipa del 9 al 12/12 (pedido CF-9T85). Desde entonces lo resuelve medicion.js (cf_equipo).
const EQUIPO = `MIN(fecha) < '2026-12-08' AND ((MAX(campana) LIKE 'lienzo-%' AND MAX(region) LIKE '%Lima%')
  OR MAX(region) IN ('Santa Anita - Los Ficus, Lima region','Quilmaná, Lima region','Chosica, Lima region','Villa Poeta José Gálvez Barrenechea, Lima region')
  OR (MAX(region) LIKE '%Lima%' AND SUM(nombre='page_view') >= 4))
  OR (MIN(fecha) BETWEEN '2026-12-09' AND '2026-12-13' AND MAX(region) = 'Arequipa, Arequipa' AND COALESCE(MAX(medio),'') <> 'paid')
  OR (MIN(fecha) < '2026-12-13' AND MAX(campana) = 'lienzo-amor-cristo' AND MAX(region) = 'Arequipa, Arequipa')`;
// Reemplaza a la tabla «eventos» en las consultas del panel: FROM ${PERSONAS}
export const PERSONAS = `(SELECT * FROM eventos WHERE COALESCE(sesion,'') NOT IN (SELECT sesion FROM eventos WHERE sesion IS NOT NULL
  GROUP BY sesion HAVING (COUNT(*) <= 4 AND MAX(region) IN (${CIUDADES.map(c => `'${c}'`).join(",")})) OR (${EQUIPO})))`;
