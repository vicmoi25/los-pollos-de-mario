/* =============================================================
   Los Pollos de Mario — datos del negocio
   -------------------------------------------------------------
   Aquí viven el WhatsApp, el horario y TODA la carta.
   Si cambias un precio o un plato:
     1. Edítalo aquí abajo.
     2. Ejecuta:  node tools/build-carta.js
        (reescribe la carta y los combos dentro de index.html)
   Precios en soles. price: null  →  se muestra "Consultar".
   ============================================================= */
(function () {
  "use strict";

  window.__BRAND__ = {
    name: "Los Pollos de Mario",
    tagline: "Brasas y leñas",
    whatsapp: "51921809050",
    phoneDisplay: "+51 921 809 050",
    address: "Calle Alfonso Ugarte 220, Miraflores",
    directionsUrl:
      "https://www.google.com/maps/dir/?api=1&destination=Los+Pollos+de+Mario%2C+Calle+Alfonso+Ugarte+220%2C+Miraflores+15074%2C+Lima",

    // Hora de Lima (UTC-5, sin horario de verano).
    // Clave = día (0 domingo … 6 sábado). [abre, cierra] en horas 24h. null = cerrado.
    hours: {
      0: [12, 22],
      1: null,
      2: [12, 22],
      3: [12, 22],
      4: [12, 22],
      5: [12, 22],
      6: [12, 22]
    },

    // Combos destacados (tarjetas grandes con foto). El id debe existir en la carta.
    featured: [
      {
        id: "combo-nativas-mario",
        badge: "La firma de la casa",
        img: "assets/img/papas-nativas.webp",
        alt: "Canasta de papas nativas fritas, moradas y amarillas, sobre papel con el logo de la casa",
        chips: ["1 pollo entero", "Papas nativas"],
        includes: ["1 pollo a la brasa de Mario", "Papas nativas orgánicas", "Ensalada grande", "Salsas de Mario", "Gaseosa de 1.5 L"]
      },
      {
        id: "combo-clasico-familiar-1",
        badge: "Para la mesa grande",
        img: "assets/img/combo-familiar.webp",
        alt: "Pollo a la brasa entero en fuente de barro, con papas fritas, ensalada y una Inca Kola",
        chips: ["1 pollo entero", "Papas clásicas"],
        includes: ["1 pollo a la brasa", "Papas clásicas", "Ensalada grande", "Salsas de Mario", "Gaseosa"]
      },
      {
        id: "combo-duo-1",
        badge: "Para dos",
        img: "assets/img/mesa-brasa-duo.webp",
        alt: "Medio pollo a la brasa en fuente de barro junto a una canasta de papas fritas",
        chips: ["1/2 pollo", "2 gaseosas"],
        includes: ["1/2 pollo a la brasa", "Papas clásicas medianas", "Ensalada", "Salsas de Mario", "2 gaseosas de 500 ml"]
      }
    ],

    menu: [
      {
        id: "brasas-nativas",
        chip: "Brasas nativas",
        title: "Brasas con papas nativas",
        note: "Papas nativas orgánicas, fritas al momento.",
        items: [
          { id: "brasa-nativas-familiar", name: "Brasa Nativas Familiar", price: 119.9,
            desc: "1 pollo a la brasa de Mario, papas nativas orgánicas, ensalada grande y salsas de Mario." },
          { id: "duo-brasa-nativa", name: "Duo Brasa Nativa", price: null,
            desc: "1/2 pollo a la brasa, papas fritas nativas orgánicas, ensalada regular y salsas de Mario." }
        ]
      },
      {
        id: "brasas-clasicas",
        chip: "Brasas clásicas",
        title: "Brasas clásicas",
        note: "Con papas fritas clásicas.",
        items: [
          { id: "brasa-clasica-personal-1", name: "Brasa Clásica Personal 1", price: 36.75,
            desc: "1/4 de pollo a la brasa, papas fritas clásicas, ensalada personal y salsas de Mario." },
          { id: "brasa-clasica-personal-2", name: "Brasa Clásica Personal 2", price: null,
            desc: "1/4 de pollo a la brasa con papas fritas clásicas o ensalada personal, y salsas de Mario." },
          { id: "duo-2-brasa-clasica", name: "Duo 2 Brasa Clásica", price: 62.1,
            desc: "1/2 pollo a la brasa, papas clásicas, ensalada regular y salsas de Mario." },
          { id: "duo-3-brasa-clasica", name: "Duo 3 Brasa Clásica", price: 58.6,
            desc: "1/2 pollo a la brasa con papas clásicas o ensalada regular, y salsas de Mario." },
          { id: "brasa-clasica-familiar-2", name: "Brasa Clásica Familiar 2", price: null,
            desc: "1 pollo a la brasa, papas clásicas, ensalada grande y salsas de Mario." }
        ]
      },
      {
        id: "combos",
        chip: "Combos",
        title: "Combos familiares y dúos",
        note: "Todos incluyen gaseosa.",
        items: [
          { id: "combo-duo-1", name: "Combo Duo 1 Brasa Clásico", price: 79.9,
            desc: "1/2 pollo a la brasa, papas clásicas medianas, ensalada, salsas de Mario y 2 gaseosas de 500 ml." },
          { id: "combo-clasico-familiar-1", name: "Combo Brasa Clásico Familiar 1", price: 114.5,
            desc: "1 pollo a la brasa, papas clásicas, ensalada grande, salsas de Mario y gaseosa." },
          { id: "combo-nativas-mario", name: "Combo Brasa Nativas Mario", price: 128.2,
            desc: "1 pollo a la brasa, papas nativas orgánicas, ensalada grande, salsas de Mario y gaseosa de 1.5 L." },
          { id: "combo-clasico-mostrito", name: "Combo Brasa Clásico Mostrito", price: null,
            desc: "1 pollo a la brasa, papas clásicas, ensalada, gaseosa de 1.5 L, salsas de Mario y 1 porción de chaufa clásico." },
          { id: "extra-combo-clasico-familiar", name: "Extra Combo Clásico Familiar", price: 149.46,
            desc: "1 pollo a la brasa más 1/4 de pollo adicional, papas clásicas, ensalada grande, salsas de Mario y gaseosa." },
          { id: "super-combo-clasico-familiar", name: "Súper Combo Clásico Familiar", price: 172.67,
            desc: "1 pollo a la brasa más 1/2 pollo adicional, papas clásicas grande y regular, ensalada grande, salsas de Mario y gaseosa." }
        ]
      },
      {
        id: "chicharron-chapla-chaufa",
        chip: "Chicharrón y chaufa",
        title: "Chicharrón, chapla y chaufa",
        note: "Para variar, sin dejar la brasa.",
        items: [
          { id: "chicharron-clasico-regular", name: "Chicharrón Clásico Regular", price: 45.2,
            desc: "6 piezas de chicharrón de pollo, papas fritas, ensalada clásica regular y salsas de Mario." },
          { id: "chicharron-clasico-familiar", name: "Chicharrón Clásico Familiar", price: 70.88,
            desc: "12 piezas de chicharrón de pollo, papas fritas, ensalada clásica grande y salsas de Mario." },
          { id: "chapla-sandwich", name: "Chapla Sandwich", price: 25, tag: "Ayacucho",
            desc: "Pan chapla de Ayacucho relleno de pollo a la brasa, lechuga, tomate y hojuelas crujientes de papa nativa." },
          { id: "chaufa-especial-mario", name: "Chaufa Especial Mario", price: 23,
            desc: "Arroz chaufa clásico con trozos de pollo a la brasa de Mario." },
          { id: "chaufa-clasico", name: "Chaufa Clásico", price: null,
            desc: "Porción individual de arroz chaufa tradicional." }
        ]
      },
      {
        id: "salsas-extras",
        chip: "Salsas y extras",
        title: "Salsas, guarniciones y bebidas",
        note: "Salsas de la casa en envase de 4 oz.",
        sauces: [
          { id: "salsa-verde-mario", name: "Salsa Verde de Mario", word: "Salsa<br>verde", tone: "verde", price: null,
            desc: "Hierbas finas del alto andino · 4 oz" },
          { id: "aji-mario", name: "Ají de Mario", word: "Ají", tone: "aji", price: null,
            desc: "El picante de la casa · 4 oz" },
          { id: "alino-mario", name: "Aliño de Mario", word: "Aliño", tone: "alino", price: null,
            desc: "Para la ensalada · 4 oz" }
        ],
        items: [
          { id: "porcion-papas-nativas", name: "Papas nativas orgánicas", price: null,
            desc: "Porción personal, regular o grande." },
          { id: "porcion-papas-clasicas", name: "Papas fritas clásicas", price: null,
            desc: "Porción personal, regular o grande." },
          { id: "ensalada-tradicional", name: "Ensalada tradicional", price: null,
            desc: "Lechuga americana, pepino, tomate y zanahoria. Personal, regular o grande." },
          { id: "ensalada-especial-mario", name: "Ensalada especial de Mario", price: null,
            desc: "La tradicional, con brócoli, vainita y rabanito. Personal, regular o grande." },
          { id: "inca-kola", name: "Inca Kola", price: null, desc: "500 ml o 1.5 L." },
          { id: "coca-cola", name: "Coca-Cola", price: null, desc: "Clásica o sin azúcar. 500 ml o 1.5 L." },
          { id: "agua-san-mateo", name: "Agua San Mateo", price: null, desc: "600 ml." }
        ]
      }
    ]
  };
})();
