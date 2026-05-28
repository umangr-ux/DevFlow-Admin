import React, { useState } from "react";
import { useMutationState } from "@tanstack/react-query";
import { useCreateProductMutation } from "../hooks/useProducts";
import CircularProgress from "./CircularProgress";

export default function MutationTracker() {
  const createProductMutation = useCreateProductMutation();
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("29.99");
  const [stock, setStock] = useState("45");
  const [category, setCategory] = useState("beauty");

  // Global Mutation Observer
  const activeMutations = useMutationState({
    filters: { status: "pending" },
    select: (mutation) => ({
      submittedAt: mutation.state.submittedAt,
      status: mutation.state.status,
      variables: mutation.state.variables as { title?: string },
    }),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    createProductMutation.mutate({
      title,
      price: parseFloat(price) || 0,
      stock: parseInt(stock) || 0,
      category,
    }, {
      onSuccess: () => {
        setTitle("");
        setPrice("29.99");
        setStock("45");
      }
    });
  };

  return (
    <div className="flex flex-col gap-4 border border-zinc-250 bg-white p-4 rounded-xl shadow-sm text-xs text-zinc-800">
      
      {/* Create form */}
      <div>
        <h3 className="font-bold text-zinc-900 mb-2">
          Create Product
        </h3>
        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
          <div>
            <label className="block text-[10px] text-zinc-550 font-semibold mb-0.5">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Lip Gloss (type 'error' to fail)"
              className="w-full border border-zinc-300 bg-white rounded p-1.5 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] text-zinc-550 font-semibold mb-0.5">Price ($)</label>
              <input
                type="number"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full border border-zinc-300 bg-white rounded p-1.5 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] text-zinc-550 font-semibold mb-0.5">Stock</label>
              <input
                type="number"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full border border-zinc-300 bg-white rounded p-1.5 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-zinc-550 font-semibold mb-0.5">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-zinc-300 bg-white rounded p-1.5 focus:outline-none"
            >
              <option value="beauty">Beauty</option>
              <option value="fragrances">Fragrances</option>
              <option value="groceries">Groceries</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={createProductMutation.isPending}
            className="w-full bg-zinc-800 hover:bg-zinc-900 text-white rounded py-2 font-bold disabled:opacity-50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {createProductMutation.isPending && <CircularProgress className="h-3.5 w-3.5 text-white" />}
            <span>{createProductMutation.isPending ? "Creating (Optimistic UI)..." : "Add Product"}</span>
          </button>
        </form>
      </div>

      {/* Mutation State Trackers */}
      <div className="border-t border-zinc-200 pt-3">
        <h3 className="font-bold text-zinc-900 mb-1">
          Active Mutations
        </h3>
        {activeMutations.length === 0 ? (
          <p className="text-zinc-500 italic">No mutations running.</p>
        ) : (
          <div className="flex flex-col gap-1.5 mt-1.5">
            {activeMutations.map((m, index) => (
              <div
                key={m.submittedAt ?? index}
                className="bg-zinc-50 border border-zinc-200 p-2 rounded flex justify-between items-center"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <CircularProgress className="h-3 w-3 text-zinc-600 shrink-0" />
                  <span className="font-mono truncate max-w-[120px]">
                    {m.variables?.title || "Product"}
                  </span>
                </div>
                <span className="bg-zinc-200 text-zinc-800 px-1 py-0.5 rounded text-[9px] font-bold uppercase">
                  {m.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Mutation Errors */}
      {createProductMutation.isError && (
        <div className="bg-zinc-50 border border-zinc-200 p-2.5 rounded text-zinc-800">
          <span className="font-bold block text-red-750">Mutation Error:</span>
          <p className="font-mono mt-0.5 text-[11px]">{createProductMutation.error?.message}</p>
        </div>
      )}
    </div>
  );
}
