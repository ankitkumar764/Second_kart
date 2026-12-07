import { Product } from "@/types/product";

export const SAMPLE_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    name: "Higher Engineering Mathematics - B.S. Grewal (44th Ed)",
    description: "Standard semester reference textbook with complete worked solutions. Clean unmarked pages.",
    price: 450,
    originalPrice: 895,
    condition: "Like New",
    category: "Engineering Books",
    location: "North Campus",
    imageUrl: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80",
    isWishlisted: false,
    isVerifiedSeller: true,
    postedAt: "2 hours ago",
    sellerName: "Aarav Sharma",
    sellerCampus: "IIT Delhi — B.Tech CSE, 3rd Year",
  },
  {
    id: "prod-2",
    name: "Casio FX-991CW ClassWiz Scientific Calculator",
    description: "Essential for engineering semester exams. 540+ functions, dual solar and battery power.",
    price: 950,
    originalPrice: 1595,
    condition: "Like New",
    category: "Scientific Calculators",
    location: "Hostel Block B",
    imageUrl: "https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=800&q=80",
    isWishlisted: true,
    isVerifiedSeller: true,
    postedAt: "4 hours ago",
    sellerName: "Priya Nair",
    sellerCampus: "NIT Trichy — B.Tech EEE, 2nd Year",
  },
  {
    id: "prod-3",
    name: "Apple MacBook Air 13-inch (M1, 8GB RAM, 256GB SSD)",
    description: "Space Grey finish, 92% battery health. Includes MagSafe charger and protective laptop sleeve.",
    price: 44500,
    originalPrice: 79900,
    condition: "Good",
    category: "Laptops & Tech",
    location: "Engineering Block",
    imageUrl: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80",
    isWishlisted: false,
    isVerifiedSeller: true,
    postedAt: "6 hours ago",
    sellerName: "Rohan Verma",
    sellerCampus: "BITS Pilani — M.Tech, 1st Year",
  },
  {
    id: "prod-4",
    name: "Sony WH-1000XM4 Wireless Noise-Cancelling Headphones",
    description: "Industry-leading noise cancelling for quiet library studying. Comes with original travel case.",
    price: 11500,
    originalPrice: 22990,
    condition: "Good",
    category: "Headphones",
    location: "South Campus",
    imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
    isWishlisted: false,
    isVerifiedSeller: false,
    postedAt: "1 day ago",
    sellerName: "Sneha Patel",
    sellerCampus: "DTU — B.Tech ECE, 4th Year",
  },
  {
    id: "prod-5",
    name: "Ergonomic Breathable Mesh High-Back Study Chair",
    description: "Adjustable armrests, pneumatic height adjustment, and supportive contouring for long study sessions.",
    price: 2200,
    originalPrice: 5600,
    condition: "Like New",
    category: "Study Chairs",
    location: "Central Library",
    imageUrl: "https://images.unsplash.com/photo-1580481077194-c2c62c953535?auto=format&fit=crop&w=800&q=80",
    isWishlisted: false,
    isVerifiedSeller: true,
    postedAt: "1 day ago",
    sellerName: "Karan Mehta",
    sellerCampus: "VIT Vellore — MBA, 1st Year",
  },
  {
    id: "prod-6",
    name: "Solid Oak Minimalist Study Desk with Storage Drawer",
    description: "Compact 100cm x 60cm dimensions. Sturdy wooden construction, ideal for student dorms.",
    price: 1800,
    originalPrice: 4200,
    condition: "Good",
    category: "Desks & Furniture",
    location: "Hostel Quad",
    imageUrl: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=800&q=80",
    isWishlisted: false,
    isVerifiedSeller: false,
    postedAt: "2 days ago",
    sellerName: "Divya Ramesh",
    sellerCampus: "SRM Chennai — B.Tech IT, 3rd Year",
  },
  {
    id: "prod-7",
    name: "Herschel Classic 24L Everyday College Backpack",
    description: "Water-resistant canvas, padded 15-inch laptop compartment, and front zipper pocket.",
    price: 1200,
    originalPrice: 3800,
    condition: "Like New",
    category: "Backpacks",
    location: "North Campus",
    imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
    isWishlisted: false,
    isVerifiedSeller: true,
    postedAt: "2 days ago",
    sellerName: "Arjun Nambiar",
    sellerCampus: "NSIT Delhi — B.Tech CSE, 2nd Year",
  },
  {
    id: "prod-8",
    name: "Rotring Professional Technical Drafting & Stationery Kit",
    description: "Includes rapidograph technical pens, mechanical pencils (0.5mm & 0.7mm), set squares, and compass.",
    price: 550,
    originalPrice: 1350,
    condition: "Brand New",
    category: "Stationery",
    location: "Engineering Block",
    imageUrl: "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=800&q=80",
    isWishlisted: false,
    isVerifiedSeller: true,
    postedAt: "3 days ago",
    sellerName: "Meera Iyer",
    sellerCampus: "PESIT Bangalore — B.Tech Mech, 4th Year",
  },
  {
    id: "prod-9",
    name: "Yonex Muscle Power Badminton Racket Set with Shuttlecocks",
    description: "Lightweight isometric frame with titanium stringing. Includes two rackets and half tube of feather shuttles.",
    price: 850,
    originalPrice: 2200,
    condition: "Gently Used",
    category: "Sports Equipment",
    location: "South Campus",
    imageUrl: "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80",
    isWishlisted: false,
    isVerifiedSeller: false,
    postedAt: "3 days ago",
    sellerName: "Rahul Gupta",
    sellerCampus: "Jadavpur University — B.Tech Civil, 3rd Year",
  },
  {
    id: "prod-10",
    name: "Concepts of Physics (Vol 1 & 2) - Dr. H.C. Verma",
    description: "The gold standard physics foundation books. Comes with supplementary question papers and solutions.",
    price: 380,
    originalPrice: 790,
    condition: "Good",
    category: "Engineering Books",
    location: "Hostel Quad",
    imageUrl: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80",
    isWishlisted: false,
    isVerifiedSeller: true,
    postedAt: "4 days ago",
    sellerName: "Anjali Singh",
    sellerCampus: "IIT Bombay — B.Tech Physics, 2nd Year",
  },
  {
    id: "prod-11",
    name: "Amazon Kindle Paperwhite 10th Gen (8GB, Backlit)",
    description: "300 ppi glare-free display with adjustable warm light. Battery lasts for weeks on a single charge.",
    price: 4900,
    originalPrice: 9999,
    condition: "Like New",
    category: "Laptops & Tech",
    location: "Central Library",
    imageUrl: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80",
    isWishlisted: false,
    isVerifiedSeller: true,
    postedAt: "5 days ago",
    sellerName: "Vikram Reddy",
    sellerCampus: "JNTU Hyderabad — M.Tech CSE, 1st Year",
  },
  {
    id: "prod-12",
    name: "Architect LED Adjustable Study Lamp (Warm & Cool Tone)",
    description: "Clamp-on metal swing arm desk lamp with 3 color temperatures and step-less dimming controls.",
    price: 650,
    originalPrice: 1699,
    condition: "Like New",
    category: "Desks & Furniture",
    location: "Hostel Block B",
    imageUrl: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
    isWishlisted: false,
    isVerifiedSeller: true,
    postedAt: "5 days ago",
    sellerName: "Nisha Kapoor",
    sellerCampus: "Manipal University — B.Tech ECE, 4th Year",
  },
];

export const CATEGORY_GROUPS: {
  name: string;
  categories: readonly string[];
  image: string;
  description: string;
}[] = [
  {
    name: "Study Essentials",
    categories: ["Engineering Books", "Scientific Calculators", "Stationery"],
    image:
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=900&q=85",
    description: "Books, stationery & study tools",
  },
  {
    name: "Electronics & Devices",
    categories: ["Laptops & Tech", "Headphones"],
    image:
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=85",
    description: "Tech for classes, projects & downtime",
  },
  {
    name: "Room & Furniture",
    categories: ["Study Chairs", "Desks & Furniture"],
    image:
      "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=900&q=85",
    description: "Make your study space feel like home",
  },
  {
    name: "Bags & Backpacks",
    categories: ["Backpacks"],
    image:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85",
    description: "Bags for campus and beyond",
  },
  {
    name: "Sports & Fitness",
    categories: ["Sports Equipment"],
    image:
      "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=900&q=85",
    description: "Gear up and get moving",
  },
];

export const CATEGORIES_LIST = [
  "All",
  ...CATEGORY_GROUPS.map((category) => category.name),
];

export function getCategoryGroup(category: string): string | undefined {
  return CATEGORY_GROUPS.find(
    (group) =>
      group.name === category || group.categories.includes(category)
  )?.name;
}

export function getCategoryValues(category: string): string[] {
  const group = CATEGORY_GROUPS.find(
    (item) => item.name === category || item.categories.includes(category)
  );
  return group ? [group.name, ...group.categories] : [category];
}

export function productMatchesCategory(
  productCategory: string,
  selectedCategory: string
): boolean {
  if (selectedCategory === "All") return true;
  return getCategoryGroup(productCategory) === selectedCategory;
}

export const PRICE_RANGES = [
  { label: "All Prices", value: "all" },
  { label: "Under ₹500", value: "under-500" },
  { label: "₹500 - ₹1,500", value: "500-1500" },
  { label: "₹1,500 - ₹5,000", value: "1500-5000" },
  { label: "Above ₹5,000", value: "above-5000" },
];

export const CONDITIONS_LIST = [
  "All",
  "Brand New",
  "New",
  "Like New",
  "Gently Used",
  "Good",
  "Fair",
];

export const LOCATIONS_LIST = [
  "All",
  "North Campus",
  "South Campus",
  "Engineering Block",
  "Hostel Block B",
  "Hostel Quad",
  "Central Library",
];
