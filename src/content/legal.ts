// Legal pages (LSSI-CE legal notice, GDPR privacy policy, cookie notice).
// Written for how this site actually works; have the agency's advisor review
// them before launch. English and Spanish; other languages show English.

export const legalDocs = ["notice", "privacy", "cookies"] as const;
export type LegalDoc = (typeof legalDocs)[number];

type Data = {
  companyName: string;
  taxId: string;
  registry?: string;
  address: string;
  email: string;
  phone: string;
  updated: string; // YYYY-MM-DD
};

const pending = (v: string | undefined, lang: "en" | "es") => v || (lang === "es" ? "[pendiente]" : "[pending]");

export function legalText(doc: LegalDoc, locale: string, d: Data): { title: string; body: string; lang: "en" | "es" } {
  const lang = locale === "es" || locale === "ca" ? "es" : "en";
  const tax = pending(d.taxId, lang);
  const reg = d.registry ? `\n- ${lang === "es" ? "Datos registrales" : "Registry"}: ${d.registry}` : "";

  if (lang === "es") {
    if (doc === "notice")
      return {
        lang,
        title: "Aviso legal",
        body: `En cumplimiento de la Ley 34/2002, de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI-CE), se informa de los datos del titular de este sitio web.

## Titular
- Razón social: ${d.companyName}
- CIF: ${tax}
- Domicilio: ${d.address}
- Email: ${d.email}
- Teléfono: ${d.phone}${reg}

## Objeto
Este sitio web ofrece información sobre los servicios de agencia de viajes de ${d.companyName} (paquetes de Umrah, Hajj y Ziarat, vuelos, hoteles, visados y vacaciones) y permite solicitar presupuestos sin compromiso.

## Precios y reservas
Los precios publicados son orientativos, por persona y en euros, y dependen de la disponibilidad en el momento de la reserva. Ninguna reserva es firme hasta que la confirmamos por escrito. La búsqueda de vuelos se realiza a través de nuestro socio Aviasales; las reservas hechas en su web se rigen por sus condiciones.

## Propiedad intelectual
Los textos, el diseño y el logotipo de este sitio pertenecen a ${d.companyName}. Las fotografías proceden de bancos de imágenes con licencia o son propias.

## Responsabilidad
Trabajamos para que la información sea correcta y esté actualizada, pero no podemos garantizar la ausencia de errores. Los enlaces a sitios de terceros se ofrecen por comodidad; no somos responsables de su contenido.

## Legislación aplicable
Estas condiciones se rigen por la legislación española.`,
      };
    if (doc === "privacy")
      return {
        lang,
        title: "Política de privacidad",
        body: `## Responsable del tratamiento
${d.companyName}, CIF ${tax}, ${d.address}. Contacto: ${d.email}.

## Qué datos tratamos
Solo los que nos das al pedir un presupuesto o escribirnos: nombre, teléfono, email (opcional) y los datos del viaje (fechas, destino, número de viajeros, preferencias y comentarios). Para emitir billetes, visados o reservas te pediremos después los datos necesarios, como el pasaporte.

## Para qué los usamos
- Preparar y enviarte presupuestos y responder a tus consultas.
- Gestionar tus reservas, billetes, visados y alojamiento si contratas un servicio.
- Cumplir obligaciones legales, fiscales y contables.

No usamos tus datos para publicidad ni los vendemos.

## Base legal
La aplicación de medidas precontractuales a petición tuya y la ejecución del contrato (art. 6.1.b RGPD), y el cumplimiento de obligaciones legales (art. 6.1.c RGPD).

## Destinatarios
- Proveedores necesarios para tu viaje: aerolíneas, hoteles, operadores de traslado y, en su caso, autoridades consulares.
- Proveedores técnicos que alojan esta web y su base de datos (Vercel Inc. y Convex, Inc., con servidores que pueden estar en EE. UU., amparados por el Marco de Privacidad de Datos UE-EE. UU. o cláusulas contractuales tipo).
- Si eliges enviarnos tu solicitud por WhatsApp, el mensaje se envía a través de WhatsApp (Meta) según sus propias condiciones.

## Cuánto tiempo los conservamos
Las solicitudes que no terminan en reserva se eliminan como máximo a los 24 meses. Los datos de clientes se conservan mientras dure la relación y durante los plazos legales (por ejemplo, 6 años para la documentación contable).

## Tus derechos
Puedes pedir acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a ${d.email}. Si no estás conforme, puedes reclamar ante la Agencia Española de Protección de Datos (www.aepd.es).

Última actualización: ${d.updated}.`,
      };
    return {
      lang,
      title: "Política de cookies",
      body: `Este sitio no usa cookies de publicidad ni de analítica, y no comparte datos de navegación con terceros. Por eso no te mostramos un banner de cookies.

## Cookies que usamos
- **NEXT_LOCALE** — recuerda el idioma que elegiste. Técnica, se elimina al cerrar el navegador.
- **mt_admin** — mantiene la sesión del personal en el panel de administración. Técnica, solo para el personal, 14 días.

Las fuentes y las imágenes se sirven desde nuestro propio dominio. La página de inicio muestra un mapa de Google insertado, que se carga desde los servidores de Google cuando llegas a esa parte de la página; Google puede usar sus propias cookies en él. Si haces clic en WhatsApp, Google o Aviasales, esos sitios aplican sus propias cookies.

Puedes borrar las cookies desde la configuración de tu navegador en cualquier momento.

Última actualización: ${d.updated}.`,
    };
  }

  if (doc === "notice")
    return {
      lang,
      title: "Legal notice",
      body: `In accordance with Spanish Law 34/2002 on Information Society Services and Electronic Commerce (LSSI-CE), these are the details of the owner of this website.

## Owner
- Company: ${d.companyName}
- Tax ID (CIF): ${tax}
- Registered address: ${d.address}
- Email: ${d.email}
- Phone: ${d.phone}${reg}

## Purpose
This website gives information about the travel agency services of ${d.companyName} (Umrah, Hajj and Ziarat packages, flights, hotels, visas and holidays) and lets you request quotes with no obligation.

## Prices and bookings
Published prices are indicative, per person and in euros, and depend on availability at the time of booking. No booking is final until we confirm it in writing. Flight search is provided by our partner Aviasales; bookings made on their site are governed by their terms.

## Intellectual property
The text, design and logo of this site belong to ${d.companyName}. Photographs come from licensed image libraries or are our own.

## Liability
We work to keep the information accurate and up to date but cannot guarantee it is free of errors. Links to third-party sites are provided for convenience; we are not responsible for their content.

## Applicable law
These terms are governed by Spanish law.`,
    };
  if (doc === "privacy")
    return {
      lang,
      title: "Privacy policy",
      body: `## Data controller
${d.companyName}, Tax ID ${tax}, ${d.address}. Contact: ${d.email}.

## What data we process
Only what you give us when you request a quote or write to us: name, phone, email (optional) and trip details (dates, destination, number of travellers, preferences and comments). To issue tickets, visas or bookings we will later ask for what is needed, such as passport details.

## Why we use it
- To prepare and send you quotes and answer your questions.
- To manage your bookings, tickets, visas and accommodation if you buy a service.
- To meet legal, tax and accounting obligations.

We do not use your data for advertising and we never sell it.

## Legal basis
Steps taken at your request before entering into a contract, and performing the contract (Art. 6(1)(b) GDPR); compliance with legal obligations (Art. 6(1)(c) GDPR).

## Who receives it
- Suppliers needed for your trip: airlines, hotels, transfer operators and, where relevant, consular authorities.
- Technical providers that host this website and its database (Vercel Inc. and Convex, Inc., whose servers may be in the USA, covered by the EU–US Data Privacy Framework or standard contractual clauses).
- If you choose to send your request by WhatsApp, the message is sent through WhatsApp (Meta) under its own terms.

## How long we keep it
Requests that do not lead to a booking are deleted within 24 months at most. Customer data is kept for the duration of the relationship and for the legal periods that apply (for example, 6 years for accounting records).

## Your rights
You can ask for access, correction, deletion, objection, restriction and portability by writing to ${d.email}. If you are not satisfied, you can complain to the Spanish Data Protection Agency (www.aepd.es).

Last updated: ${d.updated}.`,
    };
  return {
    lang,
    title: "Cookie notice",
    body: `This site uses no advertising or analytics cookies and shares no browsing data with third parties. That is why we don't show a cookie banner.

## Cookies we use
- **NEXT_LOCALE** — remembers the language you chose. Technical, deleted when you close the browser.
- **mt_admin** — keeps staff signed in to the admin panel. Technical, staff only, 14 days.

Fonts and images are served from our own domain. The home page shows an embedded Google map, which loads from Google’s servers when you scroll to it; Google may use its own cookies in it. If you click through to WhatsApp, Google or Aviasales, those sites apply their own cookies.

You can delete cookies in your browser settings at any time.

Last updated: ${d.updated}.`,
  };
}
