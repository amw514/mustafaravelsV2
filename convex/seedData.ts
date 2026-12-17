// Initial catalogue, taken from the original site. Prices in EUR.
// Text is English; other languages are filled by the admin "Translate" action.

export type SeedPackage = {
  slug: string;
  category: "umrah" | "hajj" | "ziarat" | "tour";
  priceEur: number;
  nights: number;
  featured: boolean;
  image: string;
  title: string;
  summary: string;
  features: string[];
};

export const seedPackages: SeedPackage[] = [
  {
    slug: "umrah-economy",
    category: "umrah",
    priceEur: 1080,
    nights: 8,
    featured: true,
    image: "/images/kaaba.jpg",
    title: "Umrah Economy",
    summary: "Everything you need for a calm, well-organised Umrah at a fair price.",
    features: [
      "Visa processing",
      "Return flights",
      "5 nights in Makkah, 3 nights in Madinah",
      "Shuttle bus to the Haram",
      "Basic guidance",
      "Meals optional",
    ],
  },
  {
    slug: "umrah-economy-plus",
    category: "umrah",
    priceEur: 1280,
    nights: 8,
    featured: true,
    image: "/images/madinah.jpg",
    title: "Umrah Economy Plus",
    summary: "Hotels within walking distance of both Harams, with enhanced guidance.",
    features: [
      "Visa processing",
      "Return flights",
      "5 nights in Makkah near the Haram",
      "3 nights in Madinah near the Haram",
      "Walking distance to both Harams",
      "Enhanced guidance",
    ],
  },
  {
    slug: "umrah-business",
    category: "umrah",
    priceEur: 2100,
    nights: 6,
    featured: true,
    image: "/images/makkah-tower.jpg",
    title: "Umrah Business",
    summary: "Business-class flights, 4–5 star hotels and private transport throughout.",
    features: [
      "Business-class flights",
      "Visa processing",
      "4–5 star hotels in Makkah & Madinah",
      "Breakfast included",
      "Private transport and airport transfers",
    ],
  },
  {
    slug: "ziarat-economy",
    category: "ziarat",
    priceEur: 1300,
    nights: 7,
    featured: false,
    image: "/images/karbala-gate.jpg",
    title: "Ziarat Karbala & Najaf",
    summary: "Seven days for Ashura and Arbaeen with guided ziarat and daily meals.",
    features: [
      "Return flights",
      "Visa assistance",
      "3-star hotels in Karbala & Najaf",
      "Daily meals",
      "Guided ziarat tours",
      "Transport between holy sites",
    ],
  },
  {
    slug: "ziarat-five-star",
    category: "ziarat",
    priceEur: 2200,
    nights: 7,
    featured: false,
    image: "/images/karbala-interior.jpg",
    title: "Ziarat 5-Star",
    summary: "Business-class travel, hotels beside the shrines and private guides.",
    features: [
      "Business-class flights",
      "VIP visa processing",
      "5-star hotels near the shrines",
      "Premium meals",
      "Private guided ziarat",
      "Private air-conditioned transport",
    ],
  },
  {
    slug: "istanbul-city-break",
    category: "tour",
    priceEur: 690,
    nights: 5,
    featured: false,
    image: "/images/istanbul.jpg",
    title: "Istanbul City Break",
    summary: "Hagia Sophia, the Blue Mosque and the Grand Bazaar, with flights and hotel.",
    features: ["Return flights from Barcelona", "Central hotel", "Airport transfers", "Guided old-city tour"],
  },
];

export const seedDestinations = [
  { name: "Makkah & Madinah", country: "Saudi Arabia", image: "/images/madinah-courtyard.jpg" },
  { name: "Najaf & Karbala", country: "Iraq", image: "/images/najaf.jpg" },
  { name: "Istanbul", country: "Türkiye", image: "/images/istanbul.jpg" },
  { name: "Lahore", country: "Pakistan", image: "/images/lahore.jpg" },
  { name: "Islamabad", country: "Pakistan", image: "/images/islamabad.jpg" },
  { name: "Dubai", country: "UAE", image: "/images/dubai.jpg" },
  { name: "Baku", country: "Azerbaijan", image: "/images/baku.jpg" },
  { name: "Boracay", country: "Philippines", image: "/images/philippines.jpg" },
  { name: "Paris", country: "France", image: "/images/paris.jpg" },
  { name: "Interlaken", country: "Switzerland", image: "/images/interlaken.jpg" },
];

// From the original site's "Special offers". The Philippines one had expired,
// so it starts unpublished for the team to update.
export const seedOffers = [
  {
    image: "/images/islamabad.jpg",
    service: "flights",
    published: true,
    title: "Pakistan combo fares",
    summary: "Fly to Lahore, Karachi or Islamabad with a free domestic connection.",
  },
  {
    image: "/images/philippines.jpg",
    service: "holiday",
    published: false,
    title: "Philippines holidays",
    summary: "Packages to Manila, Cebu and Boracay with flights and hotels.",
  },
];

export const seedSettings = {
  whatsapp: "34611473217",
  email: "Mustafatravelstours@gmail.com",
  phones: ["+34 611 473 217", "+34 632 234 216", "+34 661 676 611"],
  hours: "Mon–Thu 10:30–14:00, 16:00–20:30\nFri 10:30–13:00, 15:00–20:30\nSat 10:30–14:00, 16:00–18:30 · Sun closed",
  offices: [
    { name: "Sants", address: "Rambla de Badal, 141, Sants-Montjuïc, 08028 Barcelona" },
    { name: "Ciutat Vella", address: "Passatge Bernardí Martorell 5, 3-3, 08001 Barcelona" },
  ],
  instagram: "https://www.instagram.com/mustafatraveltours/",
  facebook: "https://www.facebook.com/mustafatravelstours",
};

// ---- Defaults used until the team edits them in Admin → Settings ----

export const defaultForm = {
  services: ["umrah", "hajj", "ziarat", "flights", "hotel", "visa", "holiday", "other"] as (
    | "umrah" | "hajj" | "ziarat" | "flights" | "hotel" | "visa" | "holiday" | "other"
  )[],
  departureCities: ["Barcelona", "Madrid", "Valencia", "Bilbao", "Málaga"],
  rooms: ["quad", "triple", "double", "single"] as ("quad" | "triple" | "double" | "single")[],
  requireEmail: false,
  maxTravellers: 20,
};

export const defaultAbout = {
  name: "Ghulam Mustafa Haidry",
  role: "Founder",
  photo: "/images/team/ghulam-mustafa-haidry.jpg",
  since: "January 2024",
  yearsExperience: 8,
  text: {
    en: "My name is Ghulam Mustafa Haidry. I have worked in travel for more than 8 years, and in January 2024 I founded Mustafa Travels & Tours to offer professional, transparent and dependable travel services from Barcelona.\n\nWe help with flights, hotels, Umrah and Hajj arrangements, visa guidance and urgent travel. Every booking is handled personally, and you can always reach us on WhatsApp.",
    es: "Me llamo Ghulam Mustafa Haidry. Llevo más de 8 años trabajando en el sector de los viajes y en enero de 2024 fundé Mustafa Travels & Tours para ofrecer desde Barcelona un servicio profesional, transparente y de confianza.\n\nTe ayudamos con vuelos, hoteles, Umrah y Hajj, orientación sobre visados y viajes urgentes. Cada reserva la gestionamos personalmente y siempre puedes escribirnos por WhatsApp.",
    ca: "Em dic Ghulam Mustafa Haidry. Fa més de 8 anys que treballo en el sector dels viatges i el gener de 2024 vaig fundar Mustafa Travels & Tours per oferir des de Barcelona un servei professional, transparent i de confiança.\n\nT'ajudem amb vols, hotels, Umrah i Hajj, orientació sobre visats i viatges urgents. Cada reserva la gestionem personalment i sempre ens pots escriure per WhatsApp.",
    ur: "میرا نام غلام مصطفیٰ حیدری ہے۔ میں آٹھ سال سے زیادہ عرصے سے ٹریول کے شعبے میں کام کر رہا ہوں، اور جنوری 2024 میں میں نے بارسلونا سے پیشہ ورانہ، شفاف اور قابلِ اعتماد خدمات فراہم کرنے کے لیے مصطفیٰ ٹریولز اینڈ ٹورز قائم کیا۔\n\nہم ہوائی ٹکٹ، ہوٹل، عمرہ اور حج کے انتظامات، ویزا رہنمائی اور ہنگامی سفر میں مدد کرتے ہیں۔ ہر بکنگ ہم خود دیکھتے ہیں، اور آپ ہمیشہ واٹس ایپ پر ہم سے رابطہ کر سکتے ہیں۔",
    ar: "اسمي غلام مصطفى حيدري. أعمل في مجال السفر منذ أكثر من 8 سنوات، وفي يناير 2024 أسست مصطفى للسفر والسياحة لتقديم خدمات سفر احترافية وشفافة وموثوقة من برشلونة.\n\nنساعدك في تذاكر الطيران والفنادق وترتيبات العمرة والحج والإرشاد في التأشيرات والسفر العاجل. نتولى كل حجز بأنفسنا، ويمكنك التواصل معنا دائمًا عبر واتساب.",
  } as Record<string, string>,
};

export const defaultQuotes = {
  validityDays: 3,
  depositPercent: 30,
  terms:
    "Prices are per booking in euros and depend on availability until confirmed. Airfares can change until tickets are issued. A deposit confirms the booking; the balance is due before travel.",
};

// Starter blog posts (general advice, no regulatory claims). Review before launch.
export const seedPosts = [
  {
    slug: "umrah-packing-checklist",
    cover: "/images/madinah-courtyard.jpg",
    author: "Ghulam Mustafa Haidry",
    date: "2026-11-20",
    published: true,
    text: {
      en: {
        title: "Umrah packing checklist: what to bring from Spain",
        excerpt: "A short, practical list we give every traveller before departure — documents, clothing and the small things people forget.",
        body: `Packing well makes the first days in Makkah much calmer. This is the list we share with our travellers before every departure.

## Documents
- Passport, valid for at least six months after your return date
- Printed copy of your visa and hotel confirmation
- Flight tickets on your phone and on paper
- Your NIE or residence card if you live in Spain
- A photocopy of everything, kept in a different bag

## Clothing
- Ihram for men (two sets if you can), comfortable abaya or loose clothing for women
- Light, breathable clothes for the day and a light jacket for air-conditioned spaces
- Comfortable sandals that are easy to take off, plus a small bag to carry them

## Small things people forget
- Unscented soap and toiletries for when you are in ihram
- A refillable water bottle and a small prayer mat
- Phone charger, power bank and a plug adapter (Saudi Arabia uses type G)
- Any regular medicine, with the prescription

## Before you leave
**Send us a message on WhatsApp** a few days before departure. We confirm your flight times, hotel check-in and transfer, and answer any last questions.`,
      },
      es: {
        title: "Lista para la Umrah: qué llevar desde España",
        excerpt: "Una lista breve y práctica que damos a cada viajero antes de salir: documentos, ropa y las cosas pequeñas que se olvidan.",
        body: `Hacer bien la maleta hace que los primeros días en La Meca sean mucho más tranquilos. Esta es la lista que compartimos con nuestros viajeros antes de cada salida.

## Documentos
- Pasaporte con validez de al menos seis meses después de la vuelta
- Copia impresa del visado y de la reserva del hotel
- Billetes de avión en el móvil y en papel
- Tu NIE o tarjeta de residencia si vives en España
- Una fotocopia de todo, guardada en otra bolsa

## Ropa
- Ihram para hombres (dos juegos si puedes), abaya cómoda o ropa holgada para mujeres
- Ropa ligera para el día y una chaqueta fina para los espacios con aire acondicionado
- Sandalias cómodas y fáciles de quitar, y una bolsa pequeña para llevarlas

## Lo que se suele olvidar
- Jabón y artículos de aseo sin perfume para el estado de ihram
- Botella de agua reutilizable y una alfombra de oración pequeña
- Cargador, batería externa y adaptador de enchufe (en Arabia Saudí se usa el tipo G)
- Tu medicación habitual, con la receta

## Antes de salir
**Escríbenos por WhatsApp** unos días antes. Confirmamos horarios de vuelo, entrada al hotel y traslado, y resolvemos cualquier duda.`,
      },
    } as Record<string, { title: string; excerpt: string; body: string }>,
  },
  {
    slug: "cheaper-flights-to-pakistan",
    cover: "/images/islamabad.jpg",
    author: "Ghulam Mustafa Haidry",
    date: "2026-12-05",
    published: true,
    text: {
      en: {
        title: "How to pay less for flights from Barcelona to Pakistan",
        excerpt: "Fares to Lahore, Islamabad and Karachi move a lot. A few habits that usually save money, from what we see every week.",
        body: `Fares between Spain and Pakistan change from week to week. These habits usually help.

## Be flexible by a few days
Moving your departure by two or three days can change the price noticeably, especially around Eid and the summer holidays. Use the flight search on our home page and try nearby dates.

## Book early for Eid and summer
The busiest periods sell out first. If you already know you are travelling for Eid or in July and August, it is usually worth booking well in advance.

## Compare one stop routes
Routes through the Gulf or Istanbul are often cheaper than the most direct option, and the connection time can be comfortable. Check the total travel time, not only the price.

## Check the baggage
A cheap fare with a small bag allowance can end up costing more. Families travelling with gifts should compare fares **with** the checked bags they need.

## Ask us
If you want us to look for you, send the dates and number of travellers on WhatsApp. We compare options and send a clear price in euros.`,
      },
      es: {
        title: "Cómo pagar menos por los vuelos de Barcelona a Pakistán",
        excerpt: "Las tarifas a Lahore, Islamabad y Karachi cambian mucho. Algunos hábitos que suelen ahorrar dinero, según lo que vemos cada semana.",
        body: `Las tarifas entre España y Pakistán cambian de una semana a otra. Estos hábitos suelen ayudar.

## Sé flexible unos días
Mover la salida dos o tres días puede cambiar bastante el precio, sobre todo alrededor del Eid y en verano. Usa el buscador de vuelos de nuestra página y prueba fechas cercanas.

## Reserva pronto para el Eid y el verano
Las fechas con más demanda se agotan antes. Si ya sabes que viajas por el Eid o en julio y agosto, suele compensar reservar con antelación.

## Compara rutas con una escala
Las rutas por el Golfo o Estambul suelen ser más baratas que la opción más directa, y la conexión puede ser cómoda. Mira el tiempo total de viaje, no solo el precio.

## Revisa el equipaje
Una tarifa barata con poco equipaje puede acabar saliendo más cara. Las familias que viajan con regalos deben comparar precios **con** las maletas que necesitan.

## Pregúntanos
Si quieres que lo busquemos nosotros, envía las fechas y el número de viajeros por WhatsApp. Comparamos opciones y te enviamos un precio claro en euros.`,
      },
    } as Record<string, { title: string; excerpt: string; body: string }>,
  },
];

// Google Business Profile for "Mustafa Travels & Tours S.L." (Rambla de Badal 141).
// Rating and count are a fallback; with GOOGLE_MAPS_API_KEY they load live.
export const defaultGoogle = {
  placeId: "ChIJWZ8iFQCZpBIRX-r6DzgtZtQ",
  mapsUrl: "https://maps.app.goo.gl/cBCG7sRTdqPcUcHS6",
  rating: 4.9,
  reviewCount: 9,
};

// Testimonials from the previous website. Imported as drafts: publish only
// the ones from real customers (Admin → Reviews).
export const seedReviews = [
  { name: "Ahmed Hassan", trip: "Umrah, March 2024", text: "Mustafa Travels made our Umrah journey absolutely perfect. From visa processing to accommodation, everything was handled professionally. The hotels were excellent and the transportation was comfortable. Highly recommended!" },
  { name: "Ali Raza", trip: "Ziarat, January 2024", text: "Excellent service for our Ziarat trip to Karbala and Najaf. The arrangements were smooth, hotels were comfortable, and the guided tours were very informative. Thank you for making our spiritual journey memorable." },
  { name: "Sarah Khan", trip: "Flights, December 2023", text: "Professional and reliable service! Got the best flight deals to Pakistan and the booking process was hassle-free. Customer support was very helpful. Will definitely book again!" },
  { name: "Maria Rodriguez", trip: "Turkey tour, February 2024", text: "Our family trip to Turkey was amazing! Mustafa Travels arranged everything perfectly - flights, hotels, and guided tours. Istanbul was breathtaking and the service was exceptional throughout our journey." },
  { name: "Mohammad Iqbal", trip: "Europe tour, November 2023", text: "Our European tour covering Paris, Barcelona, and Madrid was fantastic! Every detail was perfectly planned. The hotels were great, transportation was comfortable, and we had an unforgettable experience." },
  { name: "Fatima & Omar", trip: "Switzerland, October 2023", text: "Booked our honeymoon trip to Switzerland through Mustafa Travels. The scenic beauty of Interlaken was breathtaking and the luxury hotel they arranged exceeded our expectations. Perfect romantic getaway!" },
];

export const defaultLegal = {
  companyName: "Mustafa Travels & Tours S.L.",
  taxId: "", // fill in Admin → Contact & settings
  registry: "",
  address: "Rambla de Badal, 141, Sants-Montjuïc, 08028 Barcelona, Spain",
};

// Google reviews provided by the owner from the business profile (December 2026).
// Texts are as posted; the Spanish ones are Google's English translation.
export const googleReviews = [
  {
    name: "Malika El bachiri",
    rating: 5,
    date: "2026-11",
    language: "en",
    text: "I’m extremely happy with the service we received!\n\nCommunication was quick and efficient from the very beginning, and the customer service was excellent. Their professionalism and dedication truly stand out. I would definitely use their services again and highly recommend them!\n\nA special thank you to Mustafa for his patience, kindness, and outstanding support throughout the entire process. It was a pleasure! 😊",
    reply: "Thank u soooo much",
  },
  {
    name: "Anas Maqsood",
    rating: 5,
    date: "2026-11",
    language: "en",
    text: "i have a best experience with mustafa travel.execellent service and best rate as compare to others.with one call and one message always avaible with in seconds.must recomended.",
    reply: "Thank u so much dearest brother ❤️",
  },
  {
    name: "saghir mukhtar",
    rating: 5,
    date: "2026-11",
    language: "en",
    translatedFrom: "es",
    text: "Excellent service and top-notch attention. They helped me with the entire process quickly, transparently, and very professionally. Without a doubt, 100% recommended for any travel arrangements.",
    reply: "thank you so much",
  },
  {
    name: "Arrslan Saghir",
    rating: 5,
    date: "2026-09",
    language: "en",
    translatedFrom: "es",
    text: "Everything was perfect. I got some tickets, the staff was very friendly and everything was very quick.",
    reply: "Thank u so much brother",
  },
  {
    name: "Asif Ali",
    rating: 5,
    date: "2026-09",
    language: "en",
    translatedFrom: "es",
    text: "A very good travel agency in Barcelona and Tarragona",
    reply: "thank you so much",
  },
];
