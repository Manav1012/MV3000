import { useState } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatPrice } from '../data/merchandise';

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    cartTotal,
    updateCartQty,
    removeFromCart,
    clearCart,
    navigate,
    user,
    pushToast,
  } = useApp();

  const [orderNumber, setOrderNumber] = useState<string | null>(null);

  if (!cartOpen) return null;

  const handleCheckout = async () => {
    const id = `MV-${Math.floor(100000 + Math.random() * 900000)}`;
    await clearCart();
    setOrderNumber(id);
    pushToast(`Concept drop reservation ${id} confirmed`, 'lime');
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex justify-end bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div
        className="flex-1"
        onClick={() => {
          setCartOpen(false);
          setOrderNumber(null);
        }}
      />
      <aside className="w-full max-w-md bg-[#121316] border-l border-white/10 h-full flex flex-col">
        <div className="px-6 py-5 border-b border-white/8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShoppingBag className="w-5 h-5 text-[#D2FF00]" />
            <h2 className="font-display text-2xl font-bold tracking-tight text-white">
              Your Drop Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setCartOpen(false);
              setOrderNumber(null);
            }}
            aria-label="Close shopping bag"
            className="w-10 h-10 rounded-lg border border-white/10 flex items-center justify-center text-[#9CA3AF] hover:text-white hover:border-white/30 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {orderNumber ? (
            <div className="py-12 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-[#D2FF00] mx-auto" />
              <h3 className="font-display text-3xl font-bold text-white">
                Reservation Confirmed
              </h3>
              <p className="text-sm font-mono text-[#D2FF00] tabular-nums">
                Reference {orderNumber}
              </p>
              <p className="text-sm text-[#9CA3AF] leading-relaxed">
                Your MV3000 concept drop order summary has been recorded. Continue exploring the collection or reach out directly via Contact Us for custom sizing.
              </p>
              <button
                type="button"
                onClick={() => {
                  setOrderNumber(null);
                  setCartOpen(false);
                  navigate('merchandise');
                }}
                className="mt-2 px-5 py-2.5 text-sm font-semibold bg-[#D2FF00] text-[#08080A] rounded-lg hover:bg-[#deff40] transition-colors cursor-pointer"
              >
                Back to Merchandise
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <p className="text-base font-medium text-white">Your bag is currently empty</p>
              <p className="text-sm text-[#9CA3AF] max-w-xs mx-auto">
                Explore MV3000 concept drops inspired by our five featured athletes.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('merchandise');
                }}
                className="px-5 py-2.5 text-sm font-semibold bg-[#D2FF00] text-[#08080A] rounded-lg hover:bg-[#deff40] transition-colors cursor-pointer"
              >
                Explore Merchandise
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-[#181A1F] border border-white/8 flex items-start justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{item.name}</p>
                  <p className="text-xs text-[#9CA3AF]">
                    Size {item.size} <span aria-hidden="true">·</span>{' '}
                    <span className="font-mono tabular-nums text-white">
                      {formatPrice(item.price, item.currency)}
                    </span>
                  </p>
                  <div className="pt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void updateCartQty(item.id, -1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="w-8 h-8 rounded-md bg-[#0E0F12] border border-white/10 flex items-center justify-center text-white hover:border-[#D2FF00] transition-colors cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-7 text-center font-mono text-sm tabular-nums text-white">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => void updateCartQty(item.id, 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="w-8 h-8 rounded-md bg-[#0E0F12] border border-white/10 flex items-center justify-center text-white hover:border-[#D2FF00] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-col items-end justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => void removeFromCart(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="text-[#9CA3AF] hover:text-red-400 transition-colors p-1 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <p className="font-mono text-sm font-semibold tabular-nums text-[#D2FF00]">
                    {formatPrice(item.price * item.quantity, item.currency)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && !orderNumber && (
          <div className="p-6 border-t border-white/8 space-y-4 bg-[#0E0F12]">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#9CA3AF]">Estimated Total</span>
              <span className="font-mono text-lg font-semibold tabular-nums text-white">
                {formatPrice(cartTotal, cart[0]?.currency || 'USD')}
              </span>
            </div>
            <p className="text-xs text-[#9CA3AF]">
              {user
                ? `Synced to ${user.email}`
                : 'Sign in on the Account page to sync your bag across devices.'}
            </p>
            <button
              type="button"
              onClick={() => void handleCheckout()}
              className="w-full py-3 px-4 text-sm font-semibold bg-[#D2FF00] text-[#08080A] rounded-lg hover:bg-[#deff40] transition-colors cursor-pointer"
            >
              Confirm Concept Drop Reservation
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
