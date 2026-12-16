import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { ADMIN_EMAIL, OperationType, auth, db, googleProvider, handleFirestoreError } from '../firebase';
import { DEFAULT_PRODUCTS } from '../data/merchandise';
import {
  CartItem,
  CurrencyCode,
  MemberReview,
  PageId,
  ProductCategory,
  ProductItem,
  ToastMessage,
} from '../types';

const LOCAL_CART_KEY = 'mv3000_guest_cart_v1';

interface ProductInput {
  id?: string;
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
}

interface ReviewInput {
  subject: string;
  rating: number;
  body: string;
}

interface InquiryInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface AppContextValue {
  page: PageId;
  navigate: (nextPage: PageId) => void;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  reducedMotion: boolean;
  toggleReducedMotion: () => void;
  products: ProductItem[];
  productsLoading: boolean;
  reviews: MemberReview[];
  reviewsLoading: boolean;
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  cartCount: number;
  cartTotal: number;
  addToCart: (product: ProductItem, size: string) => Promise<void>;
  updateCartQty: (itemId: string, delta: number) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  saveProduct: (input: ProductInput) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  submitReview: (input: ReviewInput) => Promise<void>;
  deleteReview: (reviewId: string) => Promise<void>;
  submitInquiry: (input: InquiryInput) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  toasts: ToastMessage[];
  pushToast: (title: string, tone?: ToastMessage['tone']) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function sanitizeId(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || `item-${Date.now()}`;
}

function getPageFromHash(): PageId {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (hash === 'about' || hash === 'merchandise' || hash === 'contact' || hash === 'login') {
    return hash;
  }
  return 'home';
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [page, setPage] = useState<PageId>(() => getPageFromHash());
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [firestoreProducts, setFirestoreProducts] = useState<ProductItem[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [reviews, setReviews] = useState<MemberReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_CART_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((title: string, tone: ToastMessage['tone'] = 'lime') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const navigate = useCallback((nextPage: PageId) => {
    setPage(nextPage);
    window.location.hash = nextPage === 'home' ? '' : `#/${nextPage}`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onHashChange = () => setPage(getPageFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const titles: Record<PageId, string> = {
      home: 'MV3000 — Interactive Sports & Concept Merchandise',
      about: 'About — MV3000 Vision & Featured Athletes',
      merchandise: 'Merchandise — MV3000 Concept Drops',
      contact: 'Contact Us — MV3000 Direct Channels',
      login: 'Account — MV3000 Member Portal',
    };
    document.title = titles[page];
  }, [page]);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (nextUser) {
        try {
          const profileRef = doc(db, 'users', nextUser.uid);
          const snap = await getDoc(profileRef);
          const baseFields = {
            displayName: (
              nextUser.displayName ||
              nextUser.email?.split('@')[0] ||
              'MV3000 Member'
            ).slice(0, 100),
            email: (nextUser.email || 'member@mv3000.app').slice(0, 160),
            ...(nextUser.photoURL ? { photoURL: nextUser.photoURL.slice(0, 500) } : {}),
            updatedAt: serverTimestamp(),
          };
          if (snap.exists()) {
            await updateDoc(profileRef, baseFields);
          } else {
            await setDoc(profileRef, {
              uid: nextUser.uid,
              ...baseFields,
              createdAt: serverTimestamp(),
            });
          }
        } catch (err) {
          console.error('User profile sync skipped:', err);
        }
      }
    });
    return unsubscribe;
  }, []);

  // Subscribe to public products collection
  useEffect(() => {
    const path = 'products';
    const q = query(collection(db, path), orderBy('updatedAt', 'desc'), limit(40));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: ProductItem[] = snapshot.docs.map((snap) => {
          const d = snap.data();
          return {
            id: snap.id,
            name: String(d.name || 'Untitled Drop'),
            category: (d.category as ProductCategory) || 'Apparel',
            price: Number(d.price ?? 0),
            currency: (d.currency as CurrencyCode) || 'USD',
            description: String(d.description || ''),
            sizes: Array.isArray(d.sizes) ? d.sizes.map(String) : ['OS'],
            inStock: Boolean(d.inStock),
            athleteRef: String(d.athleteRef || 'MV3000 Collective'),
            visualKey: String(d.visualKey || 'apex-shell'),
            badge: String(d.badge || 'Live Drop'),
            isFirestore: true,
            createdBy: String(d.createdBy || ''),
          };
        });
        setFirestoreProducts(items);
        setProductsLoading(false);
      },
      (error) => {
        setProductsLoading(false);
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );
    return unsubscribe;
  }, []);

  // Subscribe to genuine member reviews
  useEffect(() => {
    const path = 'reviews';
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(30));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: MemberReview[] = snapshot.docs.map((snap) => {
          const d = snap.data();
          const ts = d.createdAt?.toMillis ? d.createdAt.toMillis() : Date.now();
          return {
            id: snap.id,
            authorId: String(d.authorId || ''),
            authorName: String(d.authorName || 'MV3000 Member'),
            subject: String(d.subject || 'MV3000 Platform'),
            rating: Number(d.rating || 5),
            body: String(d.body || ''),
            createdAtMs: ts,
            isVerifiedPress: false,
          };
        });
        setReviews(items);
        setReviewsLoading(false);
      },
      (error) => {
        setReviewsLoading(false);
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );
    return unsubscribe;
  }, []);

  // Sync user cart when authenticated
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady) return;
    if (!uid) {
      try {
        const raw = localStorage.getItem(LOCAL_CART_KEY);
        setCart(raw ? (JSON.parse(raw) as CartItem[]) : []);
      } catch {
        setCart([]);
      }
      return;
    }

    const cartPath = `users/${uid}/cart`;
    const q = query(collection(db, cartPath), where('userId', '==', uid), limit(40));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: CartItem[] = snapshot.docs.map((snap) => {
          const d = snap.data();
          return {
            id: snap.id,
            productId: String(d.productId || snap.id),
            name: String(d.name || ''),
            price: Number(d.price ?? 0),
            currency: (d.currency as CurrencyCode) || 'USD',
            size: String(d.size || 'OS'),
            quantity: Number(d.quantity ?? 1),
            visualKey: String(d.visualKey || 'apex-shell'),
          };
        });
        setCart(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, cartPath);
      }
    );
    return unsubscribe;
  }, [authReady, uid]);

  // Persist guest cart in localStorage
  useEffect(() => {
    if (!uid) {
      try {
        localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(cart));
      } catch {
        // Ignore storage quota errors
      }
    }
  }, [cart, uid]);

  // Merge Firestore products over default concept catalog
  const products = useMemo(() => {
    const map = new Map<string, ProductItem>();
    for (const item of DEFAULT_PRODUCTS) {
      map.set(item.id, item);
    }
    for (const fsItem of firestoreProducts) {
      const existing = map.get(fsItem.id);
      map.set(fsItem.id, {
        ...existing,
        ...fsItem,
        imageUrl: existing?.imageUrl,
        specs: existing?.specs,
      });
    }
    return Array.from(map.values());
  }, [firestoreProducts]);

  const isAdmin = Boolean(user?.email === ADMIN_EMAIL && user?.emailVerified);

  const addToCart = useCallback(
    async (product: ProductItem, size: string) => {
      const itemId = sanitizeId(`${product.id}-${size}`);
      const existing = cart.find((item) => item.id === itemId);
      const nextQty = Math.min(20, (existing?.quantity || 0) + 1);

      if (user) {
        const path = `users/${user.uid}/cart/${itemId}`;
        try {
          await setDoc(doc(db, 'users', user.uid, 'cart', itemId), {
            userId: user.uid,
            productId: sanitizeId(product.id),
            name: product.name.slice(0, 120),
            price: Number(product.price),
            currency: product.currency,
            size: size.slice(0, 16),
            quantity: nextQty,
            visualKey: product.visualKey.slice(0, 64),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, path);
        }
      } else {
        setCart((prev) => {
          const found = prev.find((i) => i.id === itemId);
          if (found) {
            return prev.map((i) => (i.id === itemId ? { ...i, quantity: nextQty } : i));
          }
          return [
            ...prev,
            {
              id: itemId,
              productId: product.id,
              name: product.name,
              price: product.price,
              currency: product.currency,
              size,
              quantity: 1,
              visualKey: product.visualKey,
            },
          ];
        });
      }
      pushToast(`Added ${product.name} (${size}) to bag`, 'lime');
    },
    [cart, pushToast, user]
  );

  const updateCartQty = useCallback(
    async (itemId: string, delta: number) => {
      const current = cart.find((i) => i.id === itemId);
      if (!current) return;
      const nextQty = current.quantity + delta;

      if (nextQty <= 0) {
        if (user) {
          const path = `users/${user.uid}/cart/${itemId}`;
          try {
            await deleteDoc(doc(db, 'users', user.uid, 'cart', itemId));
          } catch (error) {
            handleFirestoreError(error, OperationType.DELETE, path);
          }
        } else {
          setCart((prev) => prev.filter((i) => i.id !== itemId));
        }
        return;
      }

      const clamped = Math.min(20, nextQty);
      if (user) {
        const path = `users/${user.uid}/cart/${itemId}`;
        try {
          await setDoc(doc(db, 'users', user.uid, 'cart', itemId), {
            userId: user.uid,
            productId: sanitizeId(current.productId),
            name: current.name.slice(0, 120),
            price: Number(current.price),
            currency: current.currency,
            size: current.size.slice(0, 16),
            quantity: clamped,
            visualKey: current.visualKey.slice(0, 64),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      } else {
        setCart((prev) => prev.map((i) => (i.id === itemId ? { ...i, quantity: clamped } : i)));
      }
    },
    [cart, user]
  );

  const removeFromCart = useCallback(
    async (itemId: string) => {
      if (user) {
        const path = `users/${user.uid}/cart/${itemId}`;
        try {
          await deleteDoc(doc(db, 'users', user.uid, 'cart', itemId));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, path);
        }
      } else {
        setCart((prev) => prev.filter((i) => i.id !== itemId));
      }
      pushToast('Removed item from bag', 'neutral');
    },
    [pushToast, user]
  );

  const clearCart = useCallback(async () => {
    if (user) {
      for (const item of cart) {
        const path = `users/${user.uid}/cart/${item.id}`;
        try {
          await deleteDoc(doc(db, 'users', user.uid, 'cart', item.id));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, path);
        }
      }
    } else {
      setCart([]);
    }
  }, [cart, user]);

  const saveProduct = useCallback(
    async (input: ProductInput) => {
      if (!user || !user.emailVerified) {
        throw new Error('Please sign in with a verified account (Google Sign-In) to manage catalog drops.');
      }
      const productId = sanitizeId(input.id || `${input.name}-${Date.now().toString(36)}`);
      const existingFs = firestoreProducts.find((p) => p.id === productId);
      const path = `products/${productId}`;

      try {
        if (existingFs) {
          await setDoc(
            doc(db, 'products', productId),
            {
              name: input.name.trim().slice(0, 120),
              category: input.category,
              price: Math.max(0, Math.min(100000, Number(input.price))),
              currency: input.currency,
              description: input.description.trim().slice(0, 600),
              sizes: input.sizes.slice(0, 8).map((s) => s.trim().slice(0, 16)),
              inStock: Boolean(input.inStock),
              athleteRef: input.athleteRef.trim().slice(0, 80),
              visualKey: input.visualKey.trim().slice(0, 64),
              badge: input.badge.trim().slice(0, 40),
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
          pushToast(`Updated ${input.name} in catalog`, 'lime');
        } else {
          await setDoc(doc(db, 'products', productId), {
            name: input.name.trim().slice(0, 120),
            category: input.category,
            price: Math.max(0, Math.min(100000, Number(input.price))),
            currency: input.currency,
            description: input.description.trim().slice(0, 600),
            sizes: input.sizes.slice(0, 8).map((s) => s.trim().slice(0, 16)),
            inStock: Boolean(input.inStock),
            athleteRef: input.athleteRef.trim().slice(0, 80),
            visualKey: input.visualKey.trim().slice(0, 64),
            badge: input.badge.trim().slice(0, 40),
            createdBy: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          pushToast(`Published ${input.name} to live catalog`, 'lime');
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [firestoreProducts, pushToast, user]
  );

  const deleteProduct = useCallback(
    async (productId: string) => {
      if (!user || !user.emailVerified) {
        throw new Error('Verified sign-in required to remove catalog items.');
      }
      const path = `products/${productId}`;
      try {
        await deleteDoc(doc(db, 'products', productId));
        pushToast('Removed drop from live catalog', 'neutral');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [pushToast, user]
  );

  const submitReview = useCallback(
    async (input: ReviewInput) => {
      if (!user || !user.emailVerified) {
        throw new Error('Please sign in with a verified account (Google Sign-In) to publish a genuine review.');
      }
      const reviewId = sanitizeId(`rev-${user.uid.slice(0, 8)}-${Date.now().toString(36)}`);
      const path = `reviews/${reviewId}`;
      try {
        await setDoc(doc(db, 'reviews', reviewId), {
          authorId: user.uid,
          authorName: (user.displayName || user.email?.split('@')[0] || 'MV3000 Member').slice(0, 80),
          subject: input.subject.trim().slice(0, 80),
          rating: Math.max(1, Math.min(5, Math.round(input.rating))),
          body: input.body.trim().slice(0, 500),
          createdAt: serverTimestamp(),
        });
        pushToast('Your verified review is now live in the 3D showcase', 'lime');
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [pushToast, user]
  );

  const deleteReview = useCallback(
    async (reviewId: string) => {
      const path = `reviews/${reviewId}`;
      try {
        await deleteDoc(doc(db, 'reviews', reviewId));
        pushToast('Review removed', 'neutral');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [pushToast]
  );

  const submitInquiry = useCallback(
    async (input: InquiryInput) => {
      const inquiryId = sanitizeId(`inq-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`);
      const path = `inquiries/${inquiryId}`;
      const payload: Record<string, unknown> = {
        name: input.name.trim().slice(0, 100),
        email: input.email.trim().slice(0, 160),
        subject: input.subject.trim().slice(0, 140),
        message: input.message.trim().slice(0, 2000),
        status: 'new',
        createdAt: serverTimestamp(),
      };
      if (user) {
        payload.userId = user.uid;
      }
      try {
        await setDoc(doc(db, 'inquiries', inquiryId), payload);
        pushToast('Message received — we will respond shortly', 'lime');
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [pushToast, user]
  );

  const signInWithGoogle = useCallback(async () => {
    const result = await signInWithPopup(auth, googleProvider);
    pushToast(`Welcome back, ${result.user.displayName || 'Athlete'}`, 'lime');
  }, [pushToast]);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      const result = await signInWithEmailAndPassword(auth, email.trim(), password);
      pushToast(`Signed in as ${result.user.displayName || result.user.email}`, 'lime');
    },
    [pushToast]
  );

  const registerWithEmail = useCallback(
    async (name: string, email: string, password: string) => {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: name.trim().slice(0, 80) });
      try {
        await sendEmailVerification(cred.user);
      } catch {
        // Non-blocking
      }
      pushToast('Account created — check your inbox to verify your email', 'lime');
    },
    [pushToast]
  );

  const resetPassword = useCallback(
    async (email: string) => {
      await sendPasswordResetEmail(auth, email.trim());
      pushToast('Password reset link sent to your email', 'lime');
    },
    [pushToast]
  );

  const logout = useCallback(async () => {
    await signOut(auth);
    pushToast('Signed out cleanly', 'neutral');
  }, [pushToast]);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const toggleReducedMotion = useCallback(() => {
    setReducedMotion((prev) => {
      const next = !prev;
      pushToast(next ? 'Reduced motion enabled' : 'Full interactive motion enabled', 'neutral');
      return next;
    });
  }, [pushToast]);

  const value: AppContextValue = {
    page,
    navigate,
    user,
    authReady,
    isAdmin,
    reducedMotion,
    toggleReducedMotion,
    products,
    productsLoading,
    reviews,
    reviewsLoading,
    cart,
    cartOpen,
    setCartOpen,
    cartCount,
    cartTotal,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    saveProduct,
    deleteProduct,
    submitReview,
    deleteReview,
    submitInquiry,
    signInWithGoogle,
    signInWithEmail,
    registerWithEmail,
    resetPassword,
    logout,
    toasts,
    pushToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
