// Catálogo Semente — Mr. Glass (Piteiras de Vidro Artesanais)
// Preços transcritos do Catálogo Oficial MrGlass 2026.
//
// ATENÇÃO: este arquivo é apenas o ponto de partida. O que a loja exibe de fato
// vem do Painel Admin (js/store.js → LocalStorage). Editar aqui só muda a loja
// de quem nunca salvou nada no painel, ou depois de "Restaurar padrão de fábrica".
//
// Leitura das faixas: o valor unitário vale a partir da quantidade indicada até
// a faixa seguinte. Ex.: T(50, 6.00, 100, 4.50) → R$ 6,00/un. de 50 a 99 un. e
// R$ 4,50/un. de 100 un. em diante. A primeira faixa define o pedido mínimo.

// Atalho de escrita das tabelas: T(qtd, valor, qtd, valor, ...)
function T(...pairs) {
    const rows = [];
    for (let i = 0; i < pairs.length; i += 2) {
        rows.push({ minQty: pairs[i], unitPrice: pairs[i + 1] });
    }
    return rows;
}

const MM_TODOS = ["4mm", "5mm", "6mm", "7mm", "8mm"];
const MM_GROSSOS = ["6mm", "7mm", "8mm"];
const BOCAL_2 = ["Slim", "Flat"];
const BOCAL_3 = ["Slim", "Flat", "Bolha"];

const IMG = {
    clear: "assets/products/piteira-transparente.jpg",
    black: "assets/products/piteira-black.jpg",
    color: "assets/products/transp-bocal-color.jpg",
    kit: "assets/products/kit-limpeza-isopropilico.jpg"
};

const DEFAULT_PRODUCTS = [

    // ---------------------------------------------------------------- LINHA TRANSPARENTE
    {
        id: "piteira-transparente",
        name: "Piteira Transparente",
        category: "transparente",
        image: IMG.clear,
        badge: "Linha Atacado",
        rating: 4.9, reviewsCount: 42,
        lengths: ["5cm", "7cm"], diameters: MM_TODOS, mouthpieces: BOCAL_2,
        qtyStep: 50,
        description: "Tubo de vidro transparente de alta pureza, o carro-chefe da linha de atacado. Disponível nos comprimentos 5 cm e 7 cm, nas bitolas de 4 a 8 mm, com bocal slim ou flat.",
        features: [
            "Vidro transparente de alta pureza, produzido à mão",
            "Bitolas de 4, 5, 6, 7 e 8 milímetros",
            "Bocal slim ou flat, à escolha do comprador",
            "Pedido mínimo de 50 unidades (linha de atacado)"
        ],
        priceTiers: {
            "5cm": T(50, 6.00, 100, 4.50, 200, 3.50),
            "7cm": T(50, 6.50, 100, 5.00, 200, 4.00)
        }
    },
    {
        id: "piteira-black",
        name: "Piteira Black",
        category: "black",
        image: IMG.black,
        badge: "Tubo Black 6mm",
        rating: 5.0, reviewsCount: 38,
        lengths: ["5cm", "7cm"], diameters: ["6mm"], mouthpieces: BOCAL_2,
        qtyStep: 1,
        description: "Versão em tubo BLACK 6 mm, opaca e de acabamento fosco. Disponível nos comprimentos 5 cm e 7 cm, com bocal slim ou flat.",
        features: [
            "Tubo BLACK exclusivo, bitola de 6 milímetros",
            "Comprimentos de 5 cm e 7 cm",
            "Qualquer peça de tubo transparente pode ser feita em BLACK 6 mm (acréscimo de R$ 13,00 a R$ 5,00 por unidade, conforme o volume)"
        ],
        priceTiers: {
            "5cm": T(1, 13.00, 10, 11.00, 30, 9.00),
            "7cm": T(1, 15.00, 10, 12.00, 30, 10.00)
        }
    },

    // ---------------------------------------------------------------- BOCAIS TRABALHADOS — 5 CM
    {
        id: "transp-bocal-color",
        name: "Transp. Bocal Color",
        category: "bocal",
        image: IMG.color,
        badge: "Bocal Colorido",
        rating: 4.9, reviewsCount: 27,
        lengths: ["5cm"], diameters: MM_TODOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Tubo transparente de 5 cm com bocal trabalhado em vidro colorido. Disponível nas bitolas de 4 a 8 mm, com bocal slim, flat ou bolha.",
        features: [
            "Bocal em vidro colorido aplicado à mão no maçarico",
            "Bocal slim, flat ou bolha",
            "Cores sujeitas a disponibilidade — consultar no ato do pedido"
        ],
        priceTiers: { "5cm": T(1, 30.00, 15, 25.00, 30, 20.00, 50, 12.00) }
    },
    {
        id: "transp-bocal-twist",
        name: "Transp. Bocal Twist",
        category: "bocal",
        image: IMG.black,
        badge: "Bocal Torcido",
        rating: 5.0, reviewsCount: 19,
        lengths: ["5cm", "6cm"], diameters: MM_TODOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Tubo transparente com bocal torcido (twist) em vidro colorido. Disponível em 5 cm e 6 cm, nas bitolas de 4 a 8 mm, com bocal slim, flat ou bolha.",
        features: [
            "Bocal torcido feito à mão, peça a peça",
            "Duas medidas de corpo: 5 cm e 6 cm",
            "Cores sujeitas a disponibilidade — consultar no ato do pedido"
        ],
        priceTiers: {
            "5cm": T(1, 40.00, 15, 35.00, 30, 25.00, 50, 18.00),
            "6cm": T(1, 45.00, 10, 38.00, 15, 30.00, 30, 23.00)
        }
    },
    {
        id: "transp-bocal-slime",
        name: "Transp. Bocal Slime",
        category: "bocal",
        image: IMG.clear,
        badge: "Bocal Slime",
        rating: 4.8, reviewsCount: 14,
        lengths: ["5cm"], diameters: MM_TODOS, mouthpieces: BOCAL_2,
        qtyStep: 1,
        description: "Tubo transparente de 5 cm com bocal em efeito slime, de textura escorrida no vidro. Bitolas de 4 a 8 mm, com bocal slim ou flat.",
        priceTiers: { "5cm": T(1, 25.00, 15, 20.00, 30, 15.00, 50, 12.00) }
    },
    {
        id: "transp-color-bocal-slime",
        name: "Transp. Color + Bocal Slime",
        category: "bocal",
        image: IMG.color,
        badge: "Color + Slime",
        rating: 4.9, reviewsCount: 11,
        lengths: ["5cm"], diameters: MM_TODOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Corpo transparente com detalhe colorido e bocal em efeito slime. Combinação de duas técnicas na mesma peça.",
        priceTiers: { "5cm": T(1, 55.00, 15, 45.00, 30, 35.00, 50, 25.00) }
    },
    {
        id: "transp-bocal-slime-color",
        name: "Transp. Bocal Slime Color",
        category: "bocal",
        image: IMG.color,
        badge: "Slime Colorido",
        rating: 4.9, reviewsCount: 9,
        lengths: ["5cm"], diameters: MM_TODOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Bocal em efeito slime executado em vidro colorido, sobre corpo transparente de 5 cm.",
        priceTiers: { "5cm": T(1, 40.00, 15, 30.00, 30, 20.00, 50, 15.00) }
    },
    {
        id: "transp-wigwag-bocal-slime",
        name: "Transp. WigWag + Bocal Slime",
        category: "bocal",
        image: IMG.color,
        badge: "WigWag + Slime",
        rating: 5.0, reviewsCount: 8,
        lengths: ["5cm"], diameters: MM_TODOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Padrão WigWag no corpo somado ao bocal em efeito slime. Peça de duas técnicas, feita inteiramente à mão.",
        priceTiers: { "5cm": T(1, 65.00, 15, 55.00, 30, 45.00, 50, 30.00) }
    },
    {
        id: "transp-wigwag-reverse-bocal-slime",
        name: "Transp. WigWag Reverse + Bocal Slime",
        category: "bocal",
        image: IMG.color,
        badge: "Reverse + Slime",
        rating: 5.0, reviewsCount: 7,
        lengths: ["5cm"], diameters: MM_TODOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Versão invertida do padrão WigWag com bocal em efeito slime. Desenho espelhado ao longo do corpo.",
        priceTiers: { "5cm": T(1, 70.00, 15, 60.00, 30, 50.00, 50, 35.00) }
    },
    {
        id: "transp-rewag-bocal-slime",
        name: "Transp. Rewag + Bocal Slime",
        category: "bocal",
        image: IMG.color,
        badge: "Rewag + Slime",
        rating: 5.0, reviewsCount: 6,
        lengths: ["5cm"], diameters: MM_TODOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Técnica Rewag no corpo com bocal em efeito slime. Uma das peças de acabamento mais elaborado da linha de 5 cm.",
        priceTiers: { "5cm": T(1, 75.00, 15, 65.00, 30, 55.00, 50, 40.00) }
    },
    {
        id: "transp-bocal-gelo-simples",
        name: "Transp. Bocal Gelo Simples",
        category: "bocal",
        image: IMG.clear,
        badge: "Bocal Gelo",
        rating: 4.8, reviewsCount: 12,
        lengths: ["5cm"], diameters: MM_TODOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Bocal moldado em efeito gelo, transparente e texturizado, sobre corpo de 5 cm.",
        priceTiers: { "5cm": T(1, 40.00, 15, 30.00, 30, 25.00, 50, 18.00) }
    },
    {
        id: "transp-slime-bocal-gelo-derretido",
        name: "Transp. Slime + Bocal Gelo Derretido",
        category: "bocal",
        image: IMG.clear,
        badge: "Slime + Gelo",
        rating: 4.9, reviewsCount: 5,
        lengths: ["5cm"], diameters: MM_TODOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Corpo em efeito slime com bocal no formato gelo derretido.",
        // ATENÇÃO: tabela transcrita exatamente como está no catálogo. A faixa de
        // 15 un. (R$ 40) sai mais cara que a de 1 un. (R$ 30) — provável erro de
        // digitação no catálogo, precisa de confirmação da MrGlass.
        priceTiers: { "5cm": T(1, 30.00, 15, 40.00, 30, 30.00, 50, 20.00) }
    },
    {
        id: "transp-bocal-gelo-derretido-color",
        name: "Transp. Bocal Gelo Derretido Color",
        category: "bocal",
        image: IMG.color,
        badge: "Gelo Colorido",
        rating: 4.9, reviewsCount: 10,
        lengths: ["5cm"], diameters: MM_TODOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Bocal em gelo derretido executado em vidro colorido, sobre corpo transparente de 5 cm.",
        priceTiers: { "5cm": T(1, 40.00, 15, 30.00, 30, 25.00, 50, 18.00) }
    },
    {
        id: "transp-slime-color-bocal-gelo-derretido-color",
        name: "Transp. Slime Color + Bocal Gelo Derretido Color",
        category: "bocal",
        image: IMG.color,
        badge: "Color Duplo",
        rating: 5.0, reviewsCount: 6,
        lengths: ["5cm"], diameters: MM_TODOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Corpo em slime colorido e bocal em gelo derretido também colorido. Cor aplicada nas duas pontas da peça.",
        priceTiers: { "5cm": T(1, 60.00, 15, 50.00, 30, 40.00, 50, 30.00) }
    },
    {
        id: "transp-bocal-implosion",
        name: "Transp. Bocal Implosion",
        category: "bocal",
        image: IMG.color,
        badge: "Implosion",
        rating: 4.9, reviewsCount: 13,
        lengths: ["5cm"], diameters: MM_TODOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Bocal com implosão de cor encapsulada no vidro, criando profundidade dentro da peça.",
        priceTiers: { "5cm": T(1, 40.00, 15, 35.00, 30, 28.00, 50, 20.00) }
    },
    {
        id: "transp-slime-bocal-implosion",
        name: "Transp. Slime + Bocal Implosion",
        category: "bocal",
        image: IMG.color,
        badge: "Slime + Implosion",
        rating: 5.0, reviewsCount: 7,
        lengths: ["5cm"], diameters: MM_TODOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Corpo em efeito slime com bocal em implosão de cor encapsulada.",
        priceTiers: { "5cm": T(1, 65.00, 15, 55.00, 30, 40.00, 50, 32.00) }
    },
    {
        id: "transp-slime-color-bocal-implosion",
        name: "Transp. Slime Color + Bocal Implosion",
        category: "bocal",
        image: IMG.color,
        badge: "Topo da Linha 5cm",
        rating: 5.0, reviewsCount: 5,
        lengths: ["5cm"], diameters: MM_TODOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Slime colorido no corpo e implosão de cor no bocal. A peça mais elaborada da linha de 5 cm.",
        priceTiers: { "5cm": T(1, 75.00, 15, 65.00, 30, 55.00, 50, 45.00) }
    },
    {
        id: "black-bocal-color",
        name: "Black Bocal Color",
        category: "black",
        image: IMG.black,
        badge: "Black + Color",
        rating: 5.0, reviewsCount: 9,
        lengths: ["5cm"], diameters: ["6mm"], mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Corpo em tubo BLACK 6 mm com bocal trabalhado em vidro colorido. Contraste entre o opaco e a cor.",
        priceTiers: { "5cm": T(1, 50.00, 15, 45.00, 30, 35.00, 50, 25.00) }
    },

    // ---------------------------------------------------------------- BOCAIS TRABALHADOS — 6 CM
    {
        id: "transp-bocal-wigwag",
        name: "Transp. Bocal WigWag",
        category: "bocal",
        image: IMG.color,
        badge: "WigWag",
        rating: 5.0, reviewsCount: 16,
        lengths: ["6cm"], diameters: MM_TODOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Corpo de 6 cm com bocal no padrão WigWag — faixas de cor alternadas puxadas à mão no maçarico.",
        priceTiers: { "6cm": T(1, 55.00, 10, 45.00, 15, 35.00, 30, 25.00) }
    },
    {
        id: "transp-bocal-wigwag-reverse",
        name: "Transp. Bocal WigWag Reverse",
        category: "bocal",
        image: IMG.color,
        badge: "WigWag Reverse",
        rating: 5.0, reviewsCount: 12,
        lengths: ["6cm"], diameters: MM_TODOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Variação invertida do padrão WigWag no bocal, sobre corpo transparente de 6 cm.",
        priceTiers: { "6cm": T(1, 60.00, 10, 50.00, 15, 40.00, 30, 35.00) }
    },
    {
        id: "transp-bocal-rewag",
        name: "Transp. Bocal Rewag",
        category: "bocal",
        image: IMG.color,
        badge: "Rewag",
        rating: 5.0, reviewsCount: 10,
        lengths: ["6cm"], diameters: MM_TODOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Técnica Rewag aplicada ao bocal, com corpo transparente de 6 cm.",
        priceTiers: { "6cm": T(1, 65.00, 10, 55.00, 15, 45.00, 30, 38.00) }
    },

    // ---------------------------------------------------------------- FULL COLOR — 8 CM
    {
        id: "full-color-wigwag",
        name: "Full Color WigWag",
        category: "fullcolor",
        image: IMG.black,
        badge: "Full Color",
        rating: 5.0, reviewsCount: 22,
        lengths: ["8cm"], diameters: MM_GROSSOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Peça inteira em vidro colorido, 8 cm, com padrão WigWag correndo por todo o corpo. Bitolas de 6, 7 e 8 mm.",
        priceTiers: { "8cm": T(1, 90.00, 10, 80.00, 15, 75.00, 30, 60.00) }
    },
    {
        id: "full-color-wigwag-reverse",
        name: "Full Color WigWag Reverse",
        category: "fullcolor",
        image: IMG.black,
        badge: "Full Color",
        rating: 5.0, reviewsCount: 15,
        lengths: ["8cm"], diameters: MM_GROSSOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "WigWag invertido em peça full color de 8 cm, com o desenho espelhado ao longo do corpo.",
        priceTiers: { "8cm": T(1, 100.00, 10, 90.00, 15, 80.00, 30, 65.00) }
    },
    {
        id: "full-color-rewag",
        name: "Full Color Rewag",
        category: "fullcolor",
        image: IMG.black,
        badge: "Full Color",
        rating: 5.0, reviewsCount: 11,
        lengths: ["8cm"], diameters: MM_GROSSOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Técnica Rewag em peça inteira colorida de 8 cm.",
        priceTiers: { "8cm": T(1, 110.00, 10, 95.00, 15, 85.00, 30, 70.00) }
    },
    {
        id: "full-color-mid-wigwag-reverse",
        name: "Full Color Mid WigWag Reverse",
        category: "fullcolor",
        image: IMG.black,
        badge: "Full Color",
        rating: 5.0, reviewsCount: 9,
        lengths: ["8cm"], diameters: MM_GROSSOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "WigWag Reverse concentrado no miolo da peça, deixando as pontas limpas. Full color, 8 cm.",
        priceTiers: { "8cm": T(1, 110.00, 10, 100.00, 15, 90.00, 30, 80.00) }
    },
    {
        id: "full-color-wigwag-slime",
        name: "Full Color WigWag + Slime",
        category: "fullcolor",
        image: IMG.black,
        badge: "Duas Técnicas",
        rating: 5.0, reviewsCount: 8,
        lengths: ["8cm"], diameters: MM_GROSSOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "WigWag somado ao efeito slime na mesma peça full color de 8 cm.",
        priceTiers: { "8cm": T(1, 130.00, 10, 115.00, 15, 100.00, 30, 85.00) }
    },
    {
        id: "full-color-wigwag-implosion",
        name: "Full Color WigWag + Implosion",
        category: "fullcolor",
        image: IMG.color,
        badge: "Duas Técnicas",
        rating: 5.0, reviewsCount: 7,
        lengths: ["8cm"], diameters: MM_GROSSOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "WigWag no corpo com implosão de cor encapsulada. Full color, 8 cm.",
        priceTiers: { "8cm": T(1, 150.00, 10, 110.00, 15, 90.00, 30, 75.00) }
    },
    {
        id: "full-color-wigwag-slime-implosion",
        name: "Full Color WigWag + Slime + Implosion",
        category: "fullcolor",
        image: IMG.color,
        badge: "Três Técnicas",
        rating: 5.0, reviewsCount: 6,
        lengths: ["8cm"], diameters: MM_GROSSOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Três técnicas na mesma peça: WigWag, slime e implosão de cor. Full color, 8 cm.",
        priceTiers: { "8cm": T(1, 165.00, 10, 120.00, 15, 100.00, 30, 80.00) }
    },
    {
        id: "full-color-wigwag-slime-cube",
        name: "Full Color WigWag + Slime Cube",
        category: "fullcolor",
        image: IMG.color,
        badge: "Slime Cube",
        rating: 5.0, reviewsCount: 5,
        lengths: ["8cm"], diameters: MM_GROSSOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "WigWag com cubo de slime encapsulado no bocal. Full color, 8 cm.",
        priceTiers: { "8cm": T(1, 150.00, 10, 110.00, 15, 90.00, 30, 75.00) }
    },
    {
        id: "full-color-wigwag-reverse-mariastack",
        name: "Full Color WigWag Reverse + MariaStack",
        category: "fullcolor",
        image: IMG.black,
        badge: "MariaStack",
        rating: 5.0, reviewsCount: 6,
        lengths: ["8cm"], diameters: MM_GROSSOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "WigWag Reverse combinado com a técnica MariaStack empilhada no corpo. Full color, 8 cm.",
        priceTiers: { "8cm": T(1, 150.00, 10, 115.00, 15, 100.00, 30, 90.00) }
    },
    {
        id: "full-color-waves-twist",
        name: "Full Color Waves + Twist",
        category: "fullcolor",
        image: IMG.color,
        badge: "Waves",
        rating: 5.0, reviewsCount: 8,
        lengths: ["8cm"], diameters: MM_GROSSOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Padrão Waves torcido em espiral por toda a peça. Full color, 8 cm.",
        priceTiers: { "8cm": T(1, 150.00, 10, 110.00, 15, 90.00, 30, 75.00) }
    },
    {
        id: "full-color-waves-maria",
        name: "Full Color Waves + Maria",
        category: "fullcolor",
        image: IMG.color,
        badge: "Waves",
        rating: 5.0, reviewsCount: 7,
        lengths: ["8cm"], diameters: MM_GROSSOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Padrão Waves com acabamento Maria no bocal. Full color, 8 cm.",
        priceTiers: { "8cm": T(1, 150.00, 10, 110.00, 15, 90.00, 30, 75.00) }
    },
    {
        id: "full-color-waves-maria-lanca",
        name: "Full Color Waves + Maria + Lança",
        category: "fullcolor",
        image: IMG.color,
        badge: "Três Técnicas",
        rating: 5.0, reviewsCount: 5,
        lengths: ["8cm"], diameters: MM_GROSSOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Waves, Maria e o acabamento em lança na ponta. Full color, 8 cm.",
        priceTiers: { "8cm": T(1, 160.00, 10, 115.00, 15, 95.00, 30, 80.00) }
    },
    {
        id: "full-color-waves-slime",
        name: "Full Color Waves + Slime",
        category: "fullcolor",
        image: IMG.color,
        badge: "Waves + Slime",
        rating: 5.0, reviewsCount: 6,
        lengths: ["8cm"], diameters: MM_GROSSOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Padrão Waves somado ao efeito slime. Full color, 8 cm.",
        priceTiers: { "8cm": T(1, 160.00, 10, 115.00, 15, 95.00, 30, 80.00) }
    },
    {
        id: "full-color-multitecnicas",
        name: "Full Color MultiTécnicas",
        category: "fullcolor",
        image: IMG.color,
        badge: "Peça Exclusiva",
        rating: 5.0, reviewsCount: 4,
        lengths: ["8cm"], diameters: MM_GROSSOS, mouthpieces: BOCAL_3,
        qtyStep: 1,
        description: "Peça de autor: várias técnicas combinadas numa só piteira, cada unidade sai diferente da anterior. Full color, 8 cm.",
        features: [
            "Combina WigWag, Waves, slime, implosão e stack na mesma peça",
            "Cada unidade é única — não há duas iguais",
            "Bitolas de 6, 7 e 8 milímetros"
        ],
        priceTiers: { "8cm": T(1, 200.00, 10, 160.00, 15, 140.00, 30, 100.00) }
    }
];

// Linhas do catálogo, usadas nos filtros da vitrine e no seletor do painel
const PRODUCT_CATEGORIES = [
    { id: "transparente", label: "Transparente" },
    { id: "black", label: "Black" },
    { id: "bocal", label: "Bocais Trabalhados" },
    { id: "fullcolor", label: "Full Color" }
];

// Desconto Gradativo aplicado sobre o total da compra (Catálogo Oficial 2026).
// Ordem crescente — a maior faixa atingida é a que vale.
const VOLUME_DISCOUNTS = [
    { min: 5000.00,  rate: 0.05 },
    { min: 10000.00, rate: 0.10 },
    { min: 15000.00, rate: 0.15 },
    { min: 20000.00, rate: 0.20 }
];

// Modalidades de pagamento oferecidas no checkout.
const PAYMENT_MODES = {
    integral: {
        id: "integral",
        label: "100% PIX Integral",
        hint: "Envio imediato se houver estoque",
        installments: [{ label: "Pagamento único via PIX", share: 1 }]
    },
    split: {
        id: "split",
        label: "50% Entrada + 50% na finalização",
        hint: "A entrada inicia a fabricação; o saldo é pago antes do envio",
        installments: [
            { label: "Entrada (início da fabricação)", share: 0.5 },
            { label: "Saldo (antes do envio)", share: 0.5 }
        ]
    }
};

// Categorias dos Reels da MrGlass TV
const REEL_CATEGORIES = [
    { id: "bastidores", label: "Bastidores", color: "#22d3ee" },
    { id: "uv", label: "Luz UV", color: "#a78bfa" },
    { id: "limpeza", label: "Tutorial de Limpeza", color: "#34d399" }
];

// Reels semente. Substituíveis no Painel Admin → aba "Reels".
const DEFAULT_REELS = [
    {
        id: "reel-macarico",
        title: "Sopro no maçarico",
        description: "Cada piteira nasce de um tubo reto de borossilicato. Veja o momento em que o vidro amolece e ganha forma.",
        url: "",
        category: "bastidores",
        thumbnail: "assets/images/hero_banner.jpg",
        productId: "piteira-transparente",
        status: "ativo"
    },
    {
        id: "reel-uv",
        title: "Reagente sob luz negra",
        description: "O pigmento reage à luz UV e acende. Grave no escuro para ver o efeito completo.",
        url: "",
        category: "uv",
        thumbnail: "assets/images/piteira_uv.jpg",
        productId: "transp-bocal-color",
        status: "ativo"
    },
    {
        id: "reel-limpeza",
        title: "Limpeza em 1 minuto",
        description: "Álcool isopropílico, uma pitada de sal grosso e 30 segundos de chacoalhada.",
        url: "",
        category: "limpeza",
        thumbnail: "assets/images/kit_limpeza.jpg",
        productId: "",
        status: "ativo"
    }
];

// Cidades usadas nos avisos de prova social da vitrine
const DEFAULT_SOCIAL_CITIES = [
    "Belo Horizonte/MG", "São Paulo/SP", "Curitiba/PR", "Brasília/DF",
    "Porto Alegre/RS", "Salvador/BA", "Florianópolis/SC", "Recife/PE",
    "Goiânia/GO", "Fortaleza/CE", "Campinas/SP", "Manaus/AM"
];

// Configurações padrão da loja. Todas editáveis no Painel Admin (admin.html).
const DEFAULT_SETTINGS = {
    whatsapp: "5561999533193",
    pixKey: "",
    announcements: [
        "Desconto Gradativo: até 20% OFF por volume",
        "Pagamento via PIX",
        "Envio 100% discreto para todo o Brasil"
    ],
    socialProof: {
        enabled: true,
        firstDelay: 12,      // segundos até o primeiro aviso
        minInterval: 25,     // intervalo mínimo entre avisos
        maxInterval: 55,     // intervalo máximo entre avisos
        cities: DEFAULT_SOCIAL_CITIES
    },
    shipping: "Frete por conta do cliente",
    dispatch: "O envio é feito apenas após o pagamento total do pedido",
    mix: "É possível fazer mix de modelos pagando proporcional à quantidade total",
    colors: "Consultar cores disponíveis e prazo de produção no ato do pedido"
};

const REVIEWS = [
    {
        name: "Lucas M.",
        city: "São Paulo, SP",
        rating: 5,
        text: "Fechei 200 unidades da transparente de 7cm para a minha loja e o acabamento veio impecável, peça por peça. O preço por volume fecha a conta redondo.",
        product: "Piteira Transparente"
    },
    {
        name: "Beatriz R.",
        city: "Florianópolis, SC",
        rating: 5,
        text: "Os bocais color são o que mais sai aqui. Cada um sai levemente diferente porque é feito à mão, e o pessoal adora justamente por isso.",
        product: "Transp. Bocal Color"
    },
    {
        name: "Gabriel S.",
        city: "Belo Horizonte, MG",
        rating: 5,
        text: "A black 6mm tem uma pegada muito mais discreta que a transparente. Já estou no terceiro pedido e nunca tive problema de quebra no transporte.",
        product: "Piteira Black"
    }
];
