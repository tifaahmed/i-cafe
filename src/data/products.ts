// بيانات حقيقية مأخوذة من الصفحة الرئيسية المنشورة https://icafe.fun (الأسعار بالجنيه المصري)
export type Variant = { options: string[]; price: number; available: boolean };
export type Product = {
  handle: string;
  title: string;
  category: "turkish" | "espresso" | "instant" | "cocoa";
  group: "plain" | "spiced" | "other";
  summary: string;
  image: string;
  variants: Variant[];
};

export const products: Product[] = [
  {
    "handle": "light-turkish-coffee-plain",
    "title": "بن تركي فاتح سادة",
    "category": "turkish",
    "group": "plain",
    "summary": "فاتح · طابع أخف",
    "image": "/images/products/icafe-light-turkish-coffee-plain-original_a8eba20d-8779-4368-9d18-2d8331b1fcae.png",
    "variants": [
      {
        "options": [
          "125 جرام",
          "شرقي"
        ],
        "price": 70.0,
        "available": true
      },
      {
        "options": [
          "125 جرام",
          "اسبيشل"
        ],
        "price": 93.75,
        "available": true
      },
      {
        "options": [
          "125 جرام",
          "بريميم"
        ],
        "price": 112.5,
        "available": true
      },
      {
        "options": [
          "250 جرام",
          "شرقي"
        ],
        "price": 140.0,
        "available": true
      },
      {
        "options": [
          "250 جرام",
          "اسبيشل"
        ],
        "price": 187.5,
        "available": true
      },
      {
        "options": [
          "250 جرام",
          "بريميم"
        ],
        "price": 225.0,
        "available": true
      }
    ]
  },
  {
    "handle": "light-turkish-coffee-cardamom",
    "title": "بن تركي فاتح محوج",
    "category": "turkish",
    "group": "spiced",
    "summary": "فاتح · طابع أخف",
    "image": "/images/products/icafe-light-turkish-coffee-cardamom-original_95de89dd-fd17-489a-acf0-4bfbfb9af82d.png",
    "variants": [
      {
        "options": [
          "125 جرام",
          "شرقي"
        ],
        "price": 78.13,
        "available": true
      },
      {
        "options": [
          "125 جرام",
          "اسبيشل"
        ],
        "price": 106.25,
        "available": true
      },
      {
        "options": [
          "125 جرام",
          "بريميم"
        ],
        "price": 125.0,
        "available": true
      },
      {
        "options": [
          "250 جرام",
          "شرقي"
        ],
        "price": 156.25,
        "available": true
      },
      {
        "options": [
          "250 جرام",
          "اسبيشل"
        ],
        "price": 212.5,
        "available": true
      },
      {
        "options": [
          "250 جرام",
          "بريميم"
        ],
        "price": 250.0,
        "available": true
      }
    ]
  },
  {
    "handle": "medium-turkish-coffee-plain",
    "title": "بن تركي وسط سادة",
    "category": "turkish",
    "group": "plain",
    "summary": "وسط · رائحة وقوام متوازنين",
    "image": "/images/products/icafe-medium-turkish-coffee-plain-original_4b5926a8-c4a2-4b37-9d6c-c38e598abf5c.png",
    "variants": [
      {
        "options": [
          "125 جرام",
          "شرقي"
        ],
        "price": 70.0,
        "available": true
      },
      {
        "options": [
          "125 جرام",
          "اسبيشل"
        ],
        "price": 93.75,
        "available": true
      },
      {
        "options": [
          "125 جرام",
          "بريميم"
        ],
        "price": 112.5,
        "available": true
      },
      {
        "options": [
          "250 جرام",
          "شرقي"
        ],
        "price": 140.0,
        "available": true
      },
      {
        "options": [
          "250 جرام",
          "اسبيشل"
        ],
        "price": 187.5,
        "available": true
      },
      {
        "options": [
          "250 جرام",
          "بريميم"
        ],
        "price": 225.0,
        "available": true
      }
    ]
  },
  {
    "handle": "medium-turkish-coffee-spiced",
    "title": "بن تركي وسط محوج",
    "category": "turkish",
    "group": "spiced",
    "summary": "وسط · رائحة وقوام متوازنين",
    "image": "/images/products/icafe-medium-turkish-coffee-spiced-original_50526666-03e8-4a37-991d-509a649f645e.png",
    "variants": [
      {
        "options": [
          "125 جرام",
          "شرقي"
        ],
        "price": 78.13,
        "available": true
      },
      {
        "options": [
          "125 جرام",
          "اسبيشل"
        ],
        "price": 106.25,
        "available": true
      },
      {
        "options": [
          "125 جرام",
          "بريميم"
        ],
        "price": 125.0,
        "available": true
      },
      {
        "options": [
          "250 جرام",
          "شرقي"
        ],
        "price": 156.25,
        "available": true
      },
      {
        "options": [
          "250 جرام",
          "اسبيشل"
        ],
        "price": 212.5,
        "available": true
      },
      {
        "options": [
          "250 جرام",
          "بريميم"
        ],
        "price": 250.0,
        "available": true
      }
    ]
  },
  {
    "handle": "dark-turkish-coffee-plain",
    "title": "بن تركي غامق سادة",
    "category": "turkish",
    "group": "plain",
    "summary": "غامق · طابع محمص أعمق",
    "image": "/images/products/icafe-dark-turkish-coffee-plain-original_29063d8f-cff2-40c4-82e6-d4180a616a02.png",
    "variants": [
      {
        "options": [
          "125 جرام",
          "شرقي"
        ],
        "price": 71.88,
        "available": true
      },
      {
        "options": [
          "125 جرام",
          "اسبيشل"
        ],
        "price": 93.75,
        "available": true
      },
      {
        "options": [
          "125 جرام",
          "بريميم"
        ],
        "price": 112.5,
        "available": true
      },
      {
        "options": [
          "250 جرام",
          "شرقي"
        ],
        "price": 143.75,
        "available": true
      },
      {
        "options": [
          "250 جرام",
          "اسبيشل"
        ],
        "price": 187.5,
        "available": true
      },
      {
        "options": [
          "250 جرام",
          "بريميم"
        ],
        "price": 225.0,
        "available": true
      }
    ]
  },
  {
    "handle": "dark-turkish-coffee-spiced",
    "title": "بن تركي غامق محوج",
    "category": "turkish",
    "group": "spiced",
    "summary": "غامق · طابع محمص أعمق",
    "image": "/images/products/icafe-dark-turkish-coffee-spiced-original_fd4ce2aa-9ce1-4afb-be31-51cdd000ba28.png",
    "variants": [
      {
        "options": [
          "125 جرام",
          "شرقي"
        ],
        "price": 80.0,
        "available": true
      },
      {
        "options": [
          "125 جرام",
          "اسبيشل"
        ],
        "price": 106.25,
        "available": true
      },
      {
        "options": [
          "125 جرام",
          "بريميم"
        ],
        "price": 125.0,
        "available": true
      },
      {
        "options": [
          "250 جرام",
          "شرقي"
        ],
        "price": 160.0,
        "available": true
      },
      {
        "options": [
          "250 جرام",
          "اسبيشل"
        ],
        "price": 212.5,
        "available": true
      },
      {
        "options": [
          "250 جرام",
          "بريميم"
        ],
        "price": 250.0,
        "available": true
      }
    ]
  },
  {
    "handle": "espresso",
    "title": "إسبريسو 100% أرابيكا",
    "category": "espresso",
    "group": "other",
    "summary": "100% أرابيكا",
    "image": "/images/products/icafe-espresso-arabica-original_d581363f-127a-44f4-b319-199992bbbfb3.png",
    "variants": [
      {
        "options": [
          "125 جرام"
        ],
        "price": 150.0,
        "available": true
      },
      {
        "options": [
          "250 جرام"
        ],
        "price": 300.0,
        "available": true
      }
    ]
  },
  {
    "handle": "instant-coffee",
    "title": "قهوة سريعة الذوبان — 150 جرام",
    "category": "instant",
    "group": "other",
    "summary": "سريعة الذوبان",
    "image": "/images/products/icafe-instant-coffee-original_b3b1e81c-caff-4c6d-b24b-524f65e38068.png",
    "variants": [
      {
        "options": [
          "150 جرام"
        ],
        "price": 275.0,
        "available": true
      }
    ]
  },
  {
    "handle": "cocoa-powder",
    "title": "كاكاو خام — 200 جرام",
    "category": "cocoa",
    "group": "other",
    "summary": "مشروبات ووصفات البيت",
    "image": "/images/products/icafe-cocoa-powder-original_ddcf5a9c-1477-44fa-b06a-4ea87949c691.png",
    "variants": [
      {
        "options": [
          "200 جرام"
        ],
        "price": 175.0,
        "available": true
      }
    ]
  }
];

export const byHandle = (h: string) => products.find((x) => x.handle === h)!;
export const money = (n: number) => `LE ${n.toFixed(2)}`;
export const optionValues = (p: Product, i: number) => [...new Set(p.variants.map((v) => v.options[i]).filter(Boolean))];
