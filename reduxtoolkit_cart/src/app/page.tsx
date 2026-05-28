"use client";

import React from "react";
import DashboardHeader from "../components/DashboardHeader";
import MutationTracker from "../components/MutationTracker";
import ProductList from "../components/ProductList";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-zinc-800 transition-colors">
      {/* Navigation and state controls */}
      <DashboardHeader />

      {/* Grid container */}
      <main className="mx-auto w-full max-w-7xl px-4 py-4">
        
        {/* Simple layout grid */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          
          {/* Column 1: Add Product Form and Active Mutations (global observers) */}
          <div className="lg:col-span-4">
            <MutationTracker />
          </div>

          {/* Column 2: Paginated Product Catalog or Infinite Scroll Column */}
          <div className="lg:col-span-8">
            <ProductList />
          </div>

        </div>
      </main>
    </div>
  );
}
