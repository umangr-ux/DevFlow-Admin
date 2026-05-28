"use client";

import React from "react";
import { useAppSelector, useAppDispatch } from "../store/hooks";
import { 
  selectCartItems, 
  selectCartTotal, 
  removeFromCart, 
  updateQuantity, 
  clearCart 
} from "../store/slices/cartSlice";
import { setCartOpen } from "../store/slices/uiSlice";

export default function CartDrawer() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((state) => state.ui.isCartOpen);
  const items = useAppSelector(selectCartItems);
  const total = useAppSelector(selectCartTotal);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end text-xs">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-300"
        onClick={() => dispatch(setCartOpen(false))}
      />

      {/* Drawer content */}
      <div className="relative w-full max-w-md bg-white text-zinc-800 shadow-2xl flex flex-col h-full z-10 border-l border-zinc-200 animate-slide-in">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-zinc-200">
          <div>
            <h2 className="text-sm font-bold text-zinc-900">Shopping Cart</h2>
            <p className="text-[10px] text-zinc-500 mt-0.5">
              {items.length === 0 ? "Your cart is empty" : `${items.length} unique items`}
            </p>
          </div>
          <button 
            onClick={() => dispatch(setCartOpen(false))}
            className="h-8 w-8 rounded-full border border-zinc-200 hover:bg-zinc-50 flex items-center justify-center font-bold text-zinc-500 cursor-pointer transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-zinc-400 gap-2">
              <span className="text-3xl">🛒</span>
              <p className="font-semibold">Your shopping cart is empty.</p>
              <button 
                onClick={() => dispatch(setCartOpen(false))}
                className="mt-2 text-zinc-800 font-bold border border-zinc-300 hover:bg-zinc-50 px-3 py-1.5 rounded cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div 
                key={item.product.id}
                className="flex items-center gap-3 p-2 bg-zinc-50 border border-zinc-200 rounded-lg hover:border-zinc-300 transition-colors"
              >
                {/* Image */}
                <div className="h-12 w-12 bg-white rounded border border-zinc-200 p-1 flex items-center justify-center shrink-0">
                  <img 
                    src={item.product.thumbnail || "https://cdn.dummyjson.com/public/qr-code.png"} 
                    alt={item.product.title} 
                    className="max-h-full max-w-full object-contain"
                  />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-zinc-900 truncate">{item.product.title}</h4>
                  <p className="text-[10px] text-zinc-500 mt-0.5">${item.product.price.toFixed(2)} each</p>
                  
                  {/* Quantity controls */}
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <button 
                      onClick={() => dispatch(updateQuantity({ productId: item.product.id, quantity: item.quantity - 1 }))}
                      className="h-5 w-5 rounded border border-zinc-300 bg-white hover:bg-zinc-50 flex items-center justify-center font-bold text-zinc-700 cursor-pointer"
                      disabled={item.quantity <= 1}
                    >
                      -
                    </button>
                    <span className="w-6 text-center font-mono font-bold text-zinc-800">{item.quantity}</span>
                    <button 
                      onClick={() => dispatch(updateQuantity({ productId: item.product.id, quantity: item.quantity + 1 }))}
                      className="h-5 w-5 rounded border border-zinc-300 bg-white hover:bg-zinc-50 flex items-center justify-center font-bold text-zinc-700 cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Price & Remove */}
                <div className="flex flex-col items-end justify-between self-stretch shrink-0">
                  <span className="font-bold text-zinc-900">${(item.product.price * item.quantity).toFixed(2)}</span>
                  <button 
                    onClick={() => dispatch(removeFromCart(item.product.id))}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50 px-1.5 py-0.5 rounded border border-transparent hover:border-red-200 transition-colors mt-2 cursor-pointer font-bold"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer / Summary */}
        {items.length > 0 && (
          <div className="border-t border-zinc-200 p-4 bg-zinc-50 flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-800">
              <span>Subtotal</span>
              <span className="text-sm text-zinc-900">${total.toFixed(2)}</span>
            </div>
            <p className="text-[10px] text-zinc-500">Shipping, taxes, and discounts calculated at checkout.</p>
            
            <div className="grid grid-cols-2 gap-2 mt-1">
              <button 
                onClick={() => dispatch(clearCart())}
                className="border border-zinc-300 hover:bg-zinc-150 rounded py-2 font-bold cursor-pointer transition-colors text-zinc-700"
              >
                Clear Cart
              </button>
              <button 
                onClick={() => {
                  alert("Thank you for your order! Checkout simulation successful.");
                  dispatch(clearCart());
                  dispatch(setCartOpen(false));
                }}
                className="bg-zinc-800 hover:bg-zinc-900 text-white rounded py-2 font-bold cursor-pointer transition-colors shadow-sm"
              >
                Checkout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
