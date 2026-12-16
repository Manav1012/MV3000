export type PageId = 'home' | 'about' | 'merchandise' | 'contact' | 'login';

export type ProductCategory = 'Apparel' | 'Headwear' | 'Accessories' | 'Limited Drops';

export type CurrencyCode = 'USD' | 'INR' | 'EUR';

export interface AthleteMetric {
  label: string;
  value: string;
}

export interface AthleteProfile {
  id: string;
  index: string;
  name: string;
  firstName: string;
  lastName: string;
  sport: string;
  disciplineTag: string;
  tagline: string;
  summary: string;
  accentHex: string;
  imageUrl?: string;
  revealImageUrl?: string;
  proceduralSubject?: 'football';
  animationGroup: 'helmet-liquid' | 'horizontal-particle';
  metrics: AthleteMetric[];
  quote: {
    text: string;
    attribution: string;
    context: string;
  };
}

export interface ProductItem {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  currency: CurrencyCode;
  description: string;
  sizes: string[];
  inStock: boolean;
  athleteRef: string;
  visualKey: string;
  badge: string;
  specs?: string[];
  imageUrl?: string;
  isFirestore?: boolean;
  createdBy?: string;
}

export interface MemberReview {
  id: string;
  authorId: string;
  authorName: string;
  subject: string;
  rating: number;
  body: string;
  createdAtMs: number;
  isVerifiedPress?: false;
}

export interface PressQuoteCard {
  id: string;
  authorName: string;
  role: string;
  subject: string;
  body: string;
  source: string;
  isVerifiedPress: true;
}

export type ShowcaseReviewItem = MemberReview | PressQuoteCard;

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  currency: CurrencyCode;
  size: string;
  quantity: number;
  visualKey: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  tone: 'lime' | 'neutral' | 'error';
}
