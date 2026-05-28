import React from "react";
import { useIsFetching } from "@tanstack/react-query";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { resetFilters, toggleCart } from "../store/slices/uiSlice";
import { selectCartItemsCount } from "../store/slices/cartSlice";

export default function DashboardHeader() {
  const isFetching = useIsFetching();
  const dispatch = useAppDispatch();
  const cartItemsCount = useAppSelector(selectCartItemsCount);

  return (
    <header className="w-full bg-zinc-50 border-b border-zinc-200 px-4 py-3 text-xs text-zinc-800">
      <div className="mx-auto max-w-7xl flex items-center justify-between gap-3">
        
        {/* Title */}
        <div className="flex items-center gap-2">
          <span className="font-bold text-sm text-zinc-900">
            Product Catalog Console
          </span>
          {isFetching > 0 && (
            <span className="bg-zinc-200 text-zinc-700 px-2 py-0.5 rounded text-[10px] animate-pulse">
              Syncing ({isFetching})
            </span>
          )}
        </div>

        {/* Global actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => dispatch(resetFilters())}
            className="bg-white hover:bg-zinc-50 text-zinc-800 px-3 py-1.5 rounded font-bold border border-zinc-300 transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
          
          <button
            onClick={() => dispatch(toggleCart())}
            className="bg-zinc-800 hover:bg-zinc-900 text-white px-3.5 py-1.5 rounded font-bold flex items-center gap-2 transition-colors cursor-pointer shadow-sm"
          >
            <span>🛒 Cart</span>
            {cartItemsCount > 0 && (
              <span className="bg-red-500 text-white rounded-full px-1.5 py-0.2 text-[9px] font-mono font-bold animate-bounce-subtle">
                {cartItemsCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
