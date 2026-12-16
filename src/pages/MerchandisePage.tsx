import React, { useMemo, useState } from 'react';
import {
  Eye,
  Plus,
  RotateCw,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatPrice } from '../data/merchandise';
import { ProductVisual } from '../components/ProductVisual';
import { CurrencyCode, ProductCategory, ProductItem } from '../types';

const CATEGORIES: ('All' | ProductCategory)[] = [
  'All',
  'Apparel',
  'Headwear',
  'Accessories',
  'Limited Drops',
];

const VISUAL_PRESETS = [
  { key: 'apex-shell', label: 'Track Shell Silhouette' },
  { key: 'aero-cap', label: 'Carbon Aero Cap' },
  { key: 'pitch-jersey', label: 'Nocturne Match Jersey' },
  { key: 'crease-hoodie', label: 'Heavyweight Hoodie' },
  { key: 'shuttle-sling', label: 'Ballistic Court Sling' },
  { key: 'turf-tee', label: 'Sprint Compression Tee' },
];

interface ProductCardProps {
  product: ProductItem;
  isAnyHovered: boolean;
  isHovered: boolean;
  onHoverChange: (id: string | null) => void;
  onSelectDetails: (product: ProductItem) => void;
  onQuickAdd: (product: ProductItem) => void;
  reducedMotion: boolean;
}

function ProductCard({
  product,
  isAnyHovered,
  isHovered,
  onHoverChange,
  onSelectDetails,
  onQuickAdd,
  reducedMotion,
}: ProductCardProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [touchFlipped, setTouchFlipped] = useState(false);

  const showSecondAngle = isHovered || touchFlipped;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 12, ry: nx * 14 });
  };

  return (
    <article
      onMouseEnter={() => onHoverChange(product.id)}
      onMouseLeave={() => {
        onHoverChange(null);
        setTilt({ rx: 0, ry: 0 });
      }}
      onPointerMove={handlePointerMove}
      className={`group relative rounded-2xl bg-[#121316] border transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] flex flex-col overflow-hidden ${
        isHovered
          ? 'border-[#D2FF00] shadow-[0_26px_64px_rgba(210,255,0,0.12)] z-10'
          : isAnyHovered
            ? 'border-white/8 opacity-75'
            : 'border-white/10'
      }`}
      style={{
        transform: reducedMotion
          ? undefined
          : isHovered
            ? `perspective(1100px) translateY(-6px) scale(1.02) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`
            : 'perspective(1100px) translateY(0px) scale(1) rotateX(0deg) rotateY(0deg)',
      }}
    >
      {/* Dual-Angle Crossfade Visual Viewport */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0E1014]">
        <div
          className={`absolute inset-0 transition-all duration-500 ${
            showSecondAngle ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
          }`}
        >
          <ProductVisual
            visualKey={product.visualKey}
            view="front"
            imageUrl={product.imageUrl}
            name={product.name}
          />
        </div>
        <div
          className={`absolute inset-0 transition-all duration-500 ${
            showSecondAngle ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
          }`}
        >
          <ProductVisual
            visualKey={product.visualKey}
            view="back"
            imageUrl={product.imageUrl}
            name={product.name}
          />
        </div>

        {/* Touch-friendly angle switch button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setTouchFlipped((prev) => !prev);
          }}
          aria-label={`Switch angle for ${product.name}`}
          className="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#08080A]/85 border border-white/12 text-[11px] font-mono text-white/85 hover:border-[#D2FF00] hover:text-[#D2FF00] transition-colors cursor-pointer"
        >
          <RotateCw className="w-3 h-3" />
          <span>{showSecondAngle ? 'Rear' : 'Front'}</span>
        </button>
      </div>

      {/* Product Info */}
      <div className="p-5 md:p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs text-[#9CA3AF]">
            <span>{product.category}</span>
            <span className="font-mono text-[#D2FF00]">{product.badge}</span>
          </div>

          <h3 className="font-display text-2xl font-bold text-white leading-tight">
            {product.name}
          </h3>
          <p className="text-xs text-[#9CA3AF]">{product.athleteRef}</p>
          <p className="text-sm text-[#D1D5DB] line-clamp-2 leading-relaxed pt-1">
            {product.description}
          </p>
        </div>

        <div className="pt-4 border-t border-white/8 space-y-4">
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-mono text-xl font-semibold tabular-nums text-white">
              {formatPrice(product.price, product.currency)}
            </span>
            <span className="text-xs text-[#9CA3AF]">
              {product.inStock ? 'Available · Concept Drop' : 'Archive Only'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={!product.inStock}
              onClick={() => onQuickAdd(product)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold bg-[#D2FF00] text-[#08080A] rounded-lg hover:bg-[#e0ff4d] disabled:opacity-40 transition-colors cursor-pointer min-h-[40px] whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Add to Cart</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectDetails(product)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-white bg-[#181A1F] border border-white/12 hover:border-[#D2FF00] hover:text-[#D2FF00] rounded-lg transition-colors cursor-pointer min-h-[40px] whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>View Details</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function MerchandisePage() {
  const {
    products,
    productsLoading,
    addToCart,
    saveProduct,
    deleteProduct,
    user,
    isAdmin,
    navigate,
    reducedMotion,
  } = useApp();

  const [category, setCategory] = useState<'All' | ProductCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Product Detail Modal state
  const [detailProduct, setDetailProduct] = useState<ProductItem | null>(null);
  const [detailView, setDetailView] = useState<'front' | 'back'>('front');
  const [selectedSize, setSelectedSize] = useState<string>('M');

  // CMS Catalog Manager Modal state
  const [cmsOpen, setCmsOpen] = useState(false);
  const [cmsError, setCmsError] = useState<string | null>(null);
  const [cmsSaving, setCmsSaving] = useState(false);
  const [editId, setEditId] = useState<string | undefined>(undefined);
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<ProductCategory>('Apparel');
  const [formPrice, setFormPrice] = useState('145');
  const [formCurrency, setFormCurrency] = useState<CurrencyCode>('USD');
  const [formAthlete, setFormAthlete] = useState('Max Verstappen · F1');
  const [formBadge, setFormBadge] = useState('Concept Drop');
  const [formVisual, setFormVisual] = useState('apex-shell');
  const [formSizes, setFormSizes] = useState('S, M, L, XL');
  const [formDesc, setFormDesc] = useState('');
  const [formInStock, setFormInStock] = useState(true);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.athleteRef.toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [category, products, searchQuery, sortBy]);

  const openDetails = (product: ProductItem) => {
    setDetailProduct(product);
    setDetailView('front');
    setSelectedSize(product.sizes[0] || 'OS');
  };

  const openNewProductCms = () => {
    setEditId(undefined);
    setFormName('');
    setFormCategory('Apparel');
    setFormPrice('145');
    setFormCurrency('USD');
    setFormAthlete('Max Verstappen · F1');
    setFormBadge('Concept Drop');
    setFormVisual('apex-shell');
    setFormSizes('S, M, L, XL');
    setFormDesc('');
    setFormInStock(true);
    setCmsError(null);
    setCmsOpen(true);
  };

  const openEditProductCms = (product: ProductItem) => {
    setEditId(product.id);
    setFormName(product.name);
    setFormCategory(product.category);
    setFormPrice(String(product.price));
    setFormCurrency(product.currency);
    setFormAthlete(product.athleteRef);
    setFormBadge(product.badge);
    setFormVisual(product.visualKey);
    setFormSizes(product.sizes.join(', '));
    setFormDesc(product.description);
    setFormInStock(product.inStock);
    setCmsError(null);
    setCmsOpen(true);
  };

  const handleCmsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCmsError(null);
    const parsedSizes = formSizes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (formName.trim().length < 2) {
      setCmsError('Product name must be at least 2 characters.');
      return;
    }
    if (formDesc.trim().length < 10) {
      setCmsError('Description must be at least 10 characters.');
      return;
    }
    if (parsedSizes.length === 0) {
      setCmsError('Provide at least one size (e.g. S, M, L or OS).');
      return;
    }

    setCmsSaving(true);
    try {
      await saveProduct({
        id: editId,
        name: formName,
        category: formCategory,
        price: Number(formPrice) || 0,
        currency: formCurrency,
        description: formDesc,
        sizes: parsedSizes,
        inStock: formInStock,
        athleteRef: formAthlete,
        visualKey: formVisual,
        badge: formBadge,
      });
      setCmsOpen(false);
    } catch (err) {
      setCmsError(err instanceof Error ? err.message : 'Unable to save catalog item.');
    } finally {
      setCmsSaving(false);
    }
  };

  return (
    <div className="bg-[#08080A] text-[#F8F9FA] pt-24 pb-24 min-h-screen">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 space-y-12">
        {/* Storefront Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/8">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-mono text-[#D2FF00] tracking-wider">
              MV3000 Storefront · Dual-Angle Interactive Catalog
            </p>
            <h1
              className="font-display font-extrabold tracking-tight text-white leading-[0.95]"
              style={{ fontSize: 'clamp(2.75rem, 5.5vw, 4.75rem)' }}
            >
              Concept Drops & Technical Gear
            </h1>
            <p className="text-sm md:text-base text-[#9CA3AF] leading-relaxed">
              Hover any product card—or tap the Front/Rear button on touch devices—to reveal its secondary engineering angle with live 3D tilt depth.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!user) {
                navigate('login');
                return;
              }
              openNewProductCms();
            }}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#121316] text-white border border-white/15 hover:border-[#D2FF00] hover:text-[#D2FF00] rounded-lg transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto cursor-pointer min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>{user ? 'Add / Manage Drop' : 'Sign In to Manage Catalog'}</span>
          </button>
        </div>

        {/* Category Tabs + Search + Sort Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Product Categories"
            className="flex items-center gap-1.5 p-1 bg-[#121316] border border-white/8 rounded-xl overflow-x-auto"
          >
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat)}
                  className={`px-4 py-2 text-xs md:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#D2FF00] text-[#08080A] font-semibold'
                      : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search drops or athletes..."
                aria-label="Search merchandise"
                className="w-full sm:w-64 bg-[#121316] border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#6B7280] focus:outline-none focus:border-[#D2FF00]"
              />
            </div>

            <div className="relative flex items-center">
              <SlidersHorizontal className="w-4 h-4 text-[#6B7280] absolute left-3.5 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                aria-label="Sort merchandise"
                className="w-full sm:w-auto bg-[#121316] border border-white/10 rounded-lg pl-10 pr-8 py-2.5 text-sm text-white focus:outline-none focus:border-[#D2FF00]"
              >
                <option value="featured">Featured Order</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {productsLoading && products.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-[460px] rounded-2xl bg-[#121316] border border-white/8 animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center bg-[#121316] border border-white/8 rounded-2xl space-y-3">
            <p className="text-lg font-semibold text-white">No matching concept drops found</p>
            <p className="text-sm text-[#9CA3AF]">
              Try resetting your search filter or selecting All categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setSearchQuery('');
              }}
              className="mt-2 px-5 py-2.5 text-sm font-semibold bg-[#D2FF00] text-[#08080A] rounded-lg cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isAnyHovered={hoveredId !== null}
                isHovered={hoveredId === product.id}
                onHoverChange={setHoveredId}
                onSelectDetails={openDetails}
                onQuickAdd={(p) => void addToCart(p, p.sizes[0] || 'OS')}
                reducedMotion={reducedMotion}
              />
            ))}
          </div>
        )}
      </div>

      {/* Product Detail Modal */}
      {detailProduct && (
        <div
          className="fixed inset-0 z-[75] bg-black/80 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdp-title"
        >
          <div className="w-full max-w-4xl rounded-2xl bg-[#121316] border border-white/12 overflow-hidden grid grid-cols-1 md:grid-cols-12 my-auto">
            {/* Dual-angle gallery left */}
            <div className="md:col-span-6 bg-[#0B0C0F] flex flex-col">
              <div className="relative aspect-[4/3] w-full flex-1">
                <ProductVisual
                  visualKey={detailProduct.visualKey}
                  view={detailView}
                  imageUrl={detailProduct.imageUrl}
                  name={detailProduct.name}
                />
              </div>
              <div className="p-4 border-t border-white/8 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDetailView('front')}
                  className={`flex-1 py-2 text-xs font-mono rounded-lg border transition-colors cursor-pointer ${
                    detailView === 'front'
                      ? 'bg-[#D2FF00] text-[#08080A] border-[#D2FF00] font-semibold'
                      : 'border-white/12 text-[#D1D5DB] hover:border-white/30'
                  }`}
                >
                  Angle 01 · Front Studio
                </button>
                <button
                  type="button"
                  onClick={() => setDetailView('back')}
                  className={`flex-1 py-2 text-xs font-mono rounded-lg border transition-colors cursor-pointer ${
                    detailView === 'back'
                      ? 'bg-[#D2FF00] text-[#08080A] border-[#D2FF00] font-semibold'
                      : 'border-white/12 text-[#D1D5DB] hover:border-white/30'
                  }`}
                >
                  Angle 02 · Rear Spec
                </button>
              </div>
            </div>

            {/* Contiguous purchase module right */}
            <div className="md:col-span-6 p-6 md:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-mono text-[#D2FF00]">
                      {detailProduct.category} · {detailProduct.badge}
                    </p>
                    <h2 id="pdp-title" className="font-display text-3xl md:text-4xl font-bold text-white">
                      {detailProduct.name}
                    </h2>
                    <p className="text-xs text-[#9CA3AF]">{detailProduct.athleteRef}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDetailProduct(null)}
                    aria-label="Close product details"
                    className="w-10 h-10 rounded-lg border border-white/10 flex items-center justify-center text-[#9CA3AF] hover:text-white cursor-pointer shrink-0"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <p className="font-mono text-2xl font-semibold tabular-nums text-white">
                  {formatPrice(detailProduct.price, detailProduct.currency)}
                </p>

                <p className="text-sm text-[#D1D5DB] leading-relaxed">{detailProduct.description}</p>

                {detailProduct.specs && detailProduct.specs.length > 0 && (
                  <ul className="space-y-1.5 pt-2 border-t border-white/8 text-xs text-[#9CA3AF]">
                    {detailProduct.specs.map((spec) => (
                      <li key={spec}>· {spec}</li>
                    ))}
                  </ul>
                )}

                <div className="space-y-2 pt-2">
                  <span className="text-xs font-medium text-[#D1D5DB] block">Select Size</span>
                  <div className="flex flex-wrap gap-2">
                    {detailProduct.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`px-3.5 py-2 text-xs font-mono rounded-lg border transition-colors cursor-pointer min-w-[44px] ${
                          selectedSize === size
                            ? 'bg-[#D2FF00] text-[#08080A] border-[#D2FF00] font-bold'
                            : 'bg-[#0A0B0E] border-white/12 text-white hover:border-white/40'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-white/8">
                <button
                  type="button"
                  disabled={!detailProduct.inStock}
                  onClick={async () => {
                    await addToCart(detailProduct, selectedSize);
                    setDetailProduct(null);
                  }}
                  className="w-full py-3.5 px-5 text-sm font-bold bg-[#D2FF00] text-[#08080A] rounded-lg hover:bg-[#e0ff4d] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  {detailProduct.inStock
                    ? `Add to Bag — Size ${selectedSize}`
                    : 'Currently Unavailable'}
                </button>

                {user && (isAdmin || detailProduct.createdBy === user.uid || !detailProduct.isFirestore) && (
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        const target = detailProduct;
                        setDetailProduct(null);
                        openEditProductCms(target);
                      }}
                      className="text-xs font-medium text-[#9CA3AF] hover:text-[#D2FF00] cursor-pointer"
                    >
                      Edit in Live Catalog
                    </button>
                    {detailProduct.isFirestore && (isAdmin || detailProduct.createdBy === user.uid) && (
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteProduct(detailProduct.id);
                          setDetailProduct(null);
                        }}
                        className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete Drop</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Live Firestore CMS Catalog Manager Modal */}
      {cmsOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/80 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cms-title"
        >
          <div className="w-full max-w-xl rounded-2xl bg-[#121316] border border-white/12 p-6 md:p-8 space-y-6 my-auto">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-mono text-[#D2FF00]">Firestore Live Catalog</p>
                <h2 id="cms-title" className="font-display text-3xl font-bold text-white">
                  {editId ? 'Edit Merchandise Drop' : 'Publish New Concept Drop'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCmsOpen(false)}
                aria-label="Close catalog manager"
                className="w-10 h-10 rounded-lg border border-white/10 flex items-center justify-center text-[#9CA3AF] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCmsSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-[#D1D5DB]">Product Name</label>
                  <input
                    required
                    maxLength={120}
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Monaco Pit Technical Vest"
                    className="w-full bg-[#0A0B0E] border border-white/12 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D2FF00]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-[#D1D5DB]">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as ProductCategory)}
                    className="w-full bg-[#0A0B0E] border border-white/12 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D2FF00]"
                  >
                    <option value="Apparel">Apparel</option>
                    <option value="Headwear">Headwear</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Limited Drops">Limited Drops</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-[#D1D5DB]">Price</label>
                  <input
                    type="number"
                    min={0}
                    max={100000}
                    step="0.01"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="w-full bg-[#0A0B0E] border border-white/12 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-[#D2FF00]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-[#D1D5DB]">Currency</label>
                  <select
                    value={formCurrency}
                    onChange={(e) => setFormCurrency(e.target.value as CurrencyCode)}
                    className="w-full bg-[#0A0B0E] border border-white/12 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D2FF00]"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="INR">INR (₹)</option>
                    <option value="EUR">EUR (€)</option>
                  </select>
                </div>
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="text-xs text-[#D1D5DB]">Dual-Angle Style</label>
                  <select
                    value={formVisual}
                    onChange={(e) => setFormVisual(e.target.value)}
                    className="w-full bg-[#0A0B0E] border border-white/12 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D2FF00]"
                  >
                    {VISUAL_PRESETS.map((v) => (
                      <option key={v.key} value={v.key}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-[#D1D5DB]">Athlete / Series Reference</label>
                  <input
                    required
                    maxLength={80}
                    value={formAthlete}
                    onChange={(e) => setFormAthlete(e.target.value)}
                    className="w-full bg-[#0A0B0E] border border-white/12 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D2FF00]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-[#D1D5DB]">Sizes (comma-separated)</label>
                  <input
                    required
                    value={formSizes}
                    onChange={(e) => setFormSizes(e.target.value)}
                    placeholder="S, M, L, XL"
                    className="w-full bg-[#0A0B0E] border border-white/12 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D2FF00]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div className="space-y-1.5">
                  <label className="text-xs text-[#D1D5DB]">Edition Label</label>
                  <input
                    maxLength={40}
                    value={formBadge}
                    onChange={(e) => setFormBadge(e.target.value)}
                    className="w-full bg-[#0A0B0E] border border-white/12 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D2FF00]"
                  />
                </div>
                <label className="flex items-center gap-2.5 text-sm text-white pt-5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formInStock}
                    onChange={(e) => setFormInStock(e.target.checked)}
                    className="w-4 h-4 accent-[#D2FF00]"
                  />
                  <span>Available for reservation</span>
                </label>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-[#D1D5DB]">Description</label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  maxLength={600}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Describe garment fabrication, fit, and athletic inspiration..."
                  className="w-full bg-[#0A0B0E] border border-white/12 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D2FF00]"
                />
              </div>

              {cmsError && <p className="text-xs text-red-400">{cmsError}</p>}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCmsOpen(false)}
                  className="px-4 py-2.5 text-sm text-[#9CA3AF] hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={cmsSaving}
                  className="px-5 py-2.5 text-sm font-semibold bg-[#D2FF00] text-[#08080A] rounded-lg hover:bg-[#e0ff4d] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {cmsSaving ? 'Saving...' : editId ? 'Save Changes' : 'Publish Drop'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
