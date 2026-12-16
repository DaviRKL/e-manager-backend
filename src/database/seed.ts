import 'dotenv/config';
import mongoose from 'mongoose';

interface SeedProduct {
  sku: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  minStock: number;
  createdAt: Date;
  updatedAt: Date;
}

interface CategoryTemplate {
  code: string;
  category: string;
  items: readonly string[];
  brands: readonly string[];
  minPrice: number;
  maxPrice: number;
}

const TEMPLATES: readonly CategoryTemplate[] = [
  {
    code: 'PER',
    category: 'Periféricos',
    items: [
      'Teclado Mecânico RGB',
      'Mouse Gamer Sem Fio',
      'Headset Surround 7.1',
      'Mousepad Speed Extra Grande',
      'Webcam Full HD 1080p',
      'Microfone Condensador USB',
      'Controle Sem Fio PC',
      'Teclado Compacto 65%'
    ],
    brands: ['Logitech', 'HyperX', 'Razer', 'Redragon', 'Corsair'],
    minPrice: 89.9,
    maxPrice: 899.9
  },
  {
    code: 'HRD',
    category: 'Hardware',
    items: [
      'Placa de Vídeo RTX 4060',
      'Processador Ryzen 7',
      'Memória RAM 16GB DDR5',
      'Placa-Mãe B650M',
      'Fonte Modular 750W 80 Plus Gold',
      'Water Cooler 240mm ARGB',
      'Gabinete Mid Tower Vidro Temperado',
      'Cooler Fan 120mm PWM'
    ],
    brands: ['ASUS', 'MSI', 'Gigabyte', 'Corsair', 'Kingston'],
    minPrice: 79.9,
    maxPrice: 3899.9
  },
  {
    code: 'MON',
    category: 'Monitores',
    items: [
      'Monitor Gamer 24" 165Hz IPS',
      'Monitor Curvo 27" QHD 180Hz',
      'Monitor Ultrawide 29" Full HD',
      'Monitor Profissional 27" 4K UHD',
      'Monitor Portátil 15.6" USB-C'
    ],
    brands: ['LG', 'Samsung', 'AOC', 'Dell', 'ASUS'],
    minPrice: 699.9,
    maxPrice: 2999.9
  },
  {
    code: 'ARM',
    category: 'Armazenamento',
    items: [
      'SSD NVMe M.2 1TB Gen4',
      'SSD NVMe M.2 2TB',
      'SSD SATA III 480GB',
      'HD Externo Portátil 2TB USB 3.2',
      'Pen Drive 128GB USB 3.1'
    ],
    brands: ['Kingston', 'Samsung', 'WD', 'Crucial', 'Seagate'],
    minPrice: 69.9,
    maxPrice: 1299.9
  },
  {
    code: 'RED',
    category: 'Redes',
    items: [
      'Roteador Wi-Fi 6 Dual Band AX3000',
      'Adaptador USB Wi-Fi 6',
      'Switch Gigabit 8 Portas',
      'Placa de Rede PCIe 2.5Gbps',
      'Cabo de Rede Cat6 15m'
    ],
    brands: ['TP-Link', 'ASUS', 'Ubiquiti', 'D-Link', 'Intelbras'],
    minPrice: 45.9,
    maxPrice: 799.9
  },
  {
    code: 'ACS',
    category: 'Acessórios',
    items: [
      'Suporte Articulado para Monitor',
      'Hub USB-C 7 em 1 HDMI',
      'Filtro de Linha 6 Tomadas',
      'Pasta Térmica Alta Condutividade',
      'Base Refrigerada para Notebook'
    ],
    brands: ['ELG', 'Baseus', 'Ugreen', 'Cooler Master', 'Clamper'],
    minPrice: 39.9,
    maxPrice: 349.9
  }
];

function generateProducts(total: number): SeedProduct[] {
  const products: SeedProduct[] = [];
  const now = new Date();

  for (let i = 1; i <= total; i++) {
    const template = TEMPLATES[(i - 1) % TEMPLATES.length]!;
    const item = template.items[Math.floor((i - 1) / TEMPLATES.length) % template.items.length]!;
    const brand = template.brands[i % template.brands.length]!;
    const paddedIndex = String(i).padStart(3, '0');

    const sku = `${template.code}-${brand.slice(0, 3).toUpperCase()}-${paddedIndex}`;
    const name = `${item} ${brand} #${paddedIndex}`;

    const ratio = ((i * 37) % 100) / 100;
    const rawPrice = template.minPrice + (template.maxPrice - template.minPrice) * ratio;
    const price = Number(rawPrice.toFixed(2));

    const minStock = (i % 6) + 5; // varia entre 5 e 10
    // Garante ~20% dos itens em estoque baixo (quantity <= minStock), inclusive zerados
    const quantity = i % 5 === 0 ? i % (minStock + 1) : minStock + ((i * 7) % 45) + 1;

    const timestamp = new Date(now.getTime() - (total - i) * 60_000);

    products.push({
      sku,
      name,
      category: template.category,
      price,
      quantity,
      minStock,
      createdAt: timestamp,
      updatedAt: timestamp
    });
  }

  return products;
}

async function runSeed(): Promise<void> {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('MONGODB_URI não definida no arquivo .env');
  }

  await mongoose.connect(mongoUri);
  console.log('Conectado ao MongoDB Atlas com sucesso.');

  const collection = mongoose.connection.collection('products');

  await collection.deleteMany({});
  const products = generateProducts(200);
  const result = await collection.insertMany(products);

  console.log(`Seed concluído: ${result.insertedCount} produtos inseridos.`);
  await mongoose.disconnect();
}

runSeed().catch(async (error: unknown) => {
  console.error('Erro ao executar seed:', error);
  await mongoose.disconnect();
  process.exit(1);
});