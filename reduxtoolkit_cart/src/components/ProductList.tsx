import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { 
  useProductsQuery, 
  useProductsInfiniteQuery, 
  useCategoriesQuery, 
  useDeleteProductMutation 
} from "../hooks/useProducts";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { 
  setSearch, 
  setCategory, 
  setSort, 
  setPage, 
  setViewMode 
} from "../store/slices/uiSlice";
import { addToCart } from "../store/slices/cartSlice";
import CircularProgress from "./CircularProgress";

export default function ProductList() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { data: categories = [] } = useCategoriesQuery();
  const deleteMutation = useDeleteProductMutation();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Redux Selectors
  const search = useAppSelector((state) => state.ui.search);
  const category = useAppSelector((state) => state.ui.category);
  const sortBy = useAppSelector((state) => state.ui.sortBy);
  const sortOrder = useAppSelector((state) => state.ui.sortOrder);
  const page = useAppSelector((state) => state.ui.page);
  const limit = useAppSelector((state) => state.ui.limit);
  const viewMode = useAppSelector((state) => state.ui.viewMode);

  // 1. Paginated Query
  const { 
    data: paginatedData, 
    isLoading: isPaginatedLoading, 
    isError: isPaginatedError, 
    error: paginatedError, 
    refetch: refetchPaginated, 
    isFetching: isPaginatedFetching 
  } = useProductsQuery();

  // 2. Infinite scroll query
  const {
    data: infiniteData,
    isLoading: isInfiniteLoading,
    isError: isInfiniteError,
    error: infiniteError,
    refetch: refetchInfinite,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetching: isInfiniteFetching,
  } = useProductsInfiniteQuery();

  // Determine global search fetching state to show loading banner
  const isCurrentlySearching = search !== "" && (
    (viewMode === "paginated" && isPaginatedFetching) || 
    (viewMode === "infinite" && isInfiniteFetching && !isFetchingNextPage)
  );

  // Background refetching state when search/filters trigger new calls
  const isFetchingProducts = (viewMode === "paginated" && isPaginatedFetching) || (viewMode === "infinite" && isInfiniteFetching);
  const isInitialLoading = (viewMode === "paginated" && isPaginatedLoading) || (viewMode === "infinite" && isInfiniteLoading);

  // Automatic Infinite Scroll Listener on window
  useEffect(() => {
    if (viewMode !== "infinite" || !hasNextPage || isFetchingNextPage) return;

    const handleScroll = () => {
      // Trigger fetch when user scrolls within 150px of the bottom
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 150
      ) {
        fetchNextPage();
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [viewMode, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleSortToggle = (field: string) => {
    if (sortBy === field) {
      dispatch(setSort({ sortBy: field, sortOrder: sortOrder === "asc" ? "desc" : "asc" }));
    } else {
      dispatch(setSort({ sortBy: field, sortOrder: "asc" }));
    }
  };

  return (
    <div className="flex flex-col gap-4 text-xs text-zinc-800">
      
      {/* Controls Container */}
      <div className="flex flex-col gap-3 bg-white border border-zinc-250 p-4 rounded-xl shadow-sm">
        
        {/* Toggle Mode */}
        <div className="flex gap-2 border-b border-zinc-200 pb-2">
          <button
            onClick={() => dispatch(setViewMode("paginated"))}
            className={`px-3 py-1 rounded border text-[11px] font-bold transition-all cursor-pointer ${
              viewMode === "paginated"
                ? "bg-zinc-800 text-white border-zinc-900"
                : "bg-white text-zinc-600 border-zinc-300 hover:bg-zinc-100"
            }`}
          >
            Paginated Grid View
          </button>
          <button
            onClick={() => dispatch(setViewMode("infinite"))}
            className={`px-3 py-1 rounded border text-[11px] font-bold transition-all cursor-pointer ${
              viewMode === "infinite"
                ? "bg-zinc-800 text-white border-zinc-900"
                : "bg-white text-zinc-600 border-zinc-300 hover:bg-zinc-100"
            }`}
          >
            All Products View (Infinite Scroll)
          </button>
        </div>

        {/* Search & Category */}
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => dispatch(setSearch(e.target.value))}
            placeholder="Search products..."
            className="flex-1 h-9 border border-zinc-300 bg-white rounded-md px-3 py-1.5 focus:border-zinc-500 focus:outline-none shadow-sm"
          />

          {/* Custom Dropdown Trigger */}
          <div className="relative w-full sm:w-48">
            <button
              type="button"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="w-full h-9 border border-zinc-300 bg-white rounded-md px-3 py-1.5 text-left text-xs text-zinc-800 shadow-sm flex items-center justify-between cursor-pointer focus:border-zinc-550 focus:outline-none"
            >
              <span className="capitalize truncate mr-2">
                {category ? category : "All Categories"}
              </span>
              <span className="text-zinc-400 text-[8px]">▼</span>
            </button>

            {isDropdownOpen && (
              <>
                {/* Transparent click-away layer */}
                <div 
                  className="fixed inset-0 z-40 bg-transparent" 
                  onClick={() => setIsDropdownOpen(false)} 
                />
                
                {/* Absolute list wrapper positioned directly under dropdown button */}
                <div className="absolute left-0 right-0 mt-1 bg-white border border-zinc-300 rounded-md shadow-lg max-h-60 overflow-y-auto z-50 py-1">
                  <button
                    type="button"
                    onClick={() => {
                      dispatch(setCategory(""));
                      setIsDropdownOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left text-xs text-zinc-800 hover:bg-zinc-50 transition-colors cursor-pointer"
                  >
                    All Categories
                  </button>
                  {categories.map((catName) => (
                    <button
                      key={catName}
                      type="button"
                      onClick={() => {
                        dispatch(setCategory(catName.toLowerCase()));
                        setIsDropdownOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-xs hover:bg-zinc-50 transition-colors capitalize cursor-pointer ${
                        category === catName.toLowerCase() ? "bg-zinc-100 font-bold text-zinc-900" : "text-zinc-800"
                      }`}
                    >
                      {catName}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Sort fields */}
        <div className="flex flex-wrap items-center gap-2 border-t border-zinc-205 pt-2 text-[11px] text-zinc-555">
          <span className="font-semibold">Sort:</span>
          {["title", "price", "rating"].map((field) => (
            <button
              key={field}
              onClick={() => handleSortToggle(field)}
              className={`px-2 py-0.5 rounded border capitalize ${
                sortBy === field
                  ? "bg-zinc-200 border-zinc-400 text-zinc-900"
                  : "border-zinc-200 hover:bg-zinc-50"
              }`}
            >
              {field} {sortBy === field ? (sortOrder === "asc" ? "▲" : "▼") : ""}
            </button>
          ))}
          {isFetchingProducts && (
            <div className="ml-auto flex items-center gap-1.5 text-zinc-500">
              <CircularProgress className="h-3 w-3 text-zinc-600" />
              <span>Syncing...</span>
            </div>
          )}
        </div>
      </div>

      {/* SEARCH LOADING STATE BANNER */}
      {isCurrentlySearching && (
        <div className="border border-zinc-200 bg-zinc-50 rounded-xl p-3 flex items-center justify-center gap-2 font-semibold text-xs tracking-wider">
          <CircularProgress className="h-3.5 w-3.5 text-zinc-700" />
          <span>Searching products matching ...</span>
        </div>
      )}

      {/* VIEW CONDITIONAL RENDER */}
      {viewMode === "paginated" ? (
        /* --- PAGINATED GRID VIEW --- */
        <>
          {isPaginatedLoading ? (
            <div className="border border-zinc-200 bg-white p-12 rounded-xl flex flex-col items-center justify-center gap-3">
              <CircularProgress className="h-8 w-8 text-zinc-600" />
              <p className="text-zinc-500 font-semibold">Loading products...</p>
            </div>
          ) : isPaginatedError ? (
            <div className="border border-zinc-300 bg-zinc-50 rounded-xl p-6 text-center">
              <p className="text-zinc-855 font-semibold">Failed to fetch products</p>
              <p className="text-zinc-500 text-[11px] mt-1 font-mono">{paginatedError?.message}</p>
              <button
                onClick={() => refetchPaginated()}
                className="mt-3 bg-zinc-800 text-white rounded px-3 py-1.5 font-bold"
              >
                Retry Fetch
              </button>
            </div>
          ) : !paginatedData || paginatedData.products.length === 0 ? (
            isFetchingProducts ? (
              <div className="border border-zinc-200 bg-white p-12 rounded-xl flex flex-col items-center justify-center gap-3">
                <CircularProgress className="h-8 w-8 text-zinc-600" />
                <p className="text-zinc-500 font-semibold">Loading products...</p>
              </div>
            ) : (
              <div className="border border-zinc-200 p-6 text-center text-zinc-555 rounded-xl">
                No items found.
              </div>
            )
          ) : (
            /* Relative wrapper for loader overlay */
            <div className="relative">
              
              {/* Spinner overlay visible while refetching/typing in search */}
              {isFetchingProducts && !isInitialLoading && (
                <div className="absolute inset-0 bg-white/50 z-10 flex items-center justify-center rounded-xl transition-all">
                  <CircularProgress className="h-8 w-8 text-zinc-800" />
                </div>
              )}

              <div className={`grid grid-cols-1 sm:grid-cols-2 gap-3 transition-opacity ${
                isFetchingProducts && !isInitialLoading ? "opacity-40" : ""
              }`}>
                {paginatedData.products.map((p) => {
                  return (
                    <div
                      key={p.id}
                      onClick={() => router.push(`/product/${p.id}`)}
                      className="bg-white border border-zinc-200 p-3 rounded-xl flex flex-col justify-between cursor-pointer transition-all hover:border-zinc-350 hover:shadow-xs group"
                    >
                      <div>
                        <div className="h-28 w-full bg-zinc-50 rounded flex items-center justify-center overflow-hidden border border-zinc-100 p-1 mb-2">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.thumbnail || "https://cdn.dummyjson.com/public/qr-code.png"}
                            alt={p.title}
                            className="max-h-full max-w-full object-contain transition-transform group-hover:scale-105"
                          />
                        </div>
                        <h4 className="font-bold text-zinc-900 truncate">{p.title}</h4>
                        <p className="text-[11px] text-zinc-500 line-clamp-2 mt-0.5">{p.description}</p>
                      </div>

                      <div className="flex items-center justify-between border-t border-zinc-150 pt-2 mt-2">
                        <span className="font-bold text-zinc-900">${p.price.toFixed(2)}</span>
                        <div className="flex items-center gap-1.5">
                          <span className="bg-zinc-100 text-[10px] text-zinc-650 px-1.5 py-0.5 rounded">
                            ★ {p.rating.toFixed(1)}
                          </span>
                          
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              dispatch(addToCart(p));
                            }}
                            className="bg-zinc-800 hover:bg-zinc-900 text-white font-bold px-2 py-0.5 rounded border border-zinc-900 cursor-pointer shadow-xs"
                          >
                            Add to Cart
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteMutation.mutate(p.id);
                            }}
                            className="text-zinc-650 hover:bg-zinc-50 px-2 py-0.5 rounded border border-zinc-200 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Pagination */}
          {paginatedData && paginatedData.total > limit && (
            <div className="flex items-center justify-between border-t border-zinc-200 pt-3">
              <span className="text-zinc-555 text-[11px]">
                Page {page + 1} of {Math.ceil(paginatedData.total / limit)}
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => dispatch(setPage(Math.max(0, page - 1)))}
                  disabled={page === 0}
                  className="bg-white border border-zinc-355 px-2.5 py-1 rounded disabled:opacity-40"
                >
                  Prev
                </button>
                <button
                  onClick={() => dispatch(setPage((page + 1) * limit < paginatedData.total ? page + 1 : page))}
                  disabled={(page + 1) * limit >= paginatedData.total}
                  className="bg-white border border-zinc-355 px-2.5 py-1 rounded disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        /* --- ALL PRODUCTS INFINITE SCROLL SINGLE COLUMN VIEW --- */
        <>
          {isInfiniteLoading ? (
            <div className="border border-zinc-200 bg-white p-12 rounded-xl flex flex-col items-center justify-center gap-3">
              <CircularProgress className="h-8 w-8 text-zinc-600" />
              <p className="text-zinc-500 font-semibold">Loading products list...</p>
            </div>
          ) : isInfiniteError ? (
            <div className="border border-zinc-300 bg-zinc-50 rounded-xl p-6 text-center">
              <p className="text-zinc-855 font-semibold">Failed to fetch infinite products</p>
              <p className="text-zinc-500 text-[11px] mt-1 font-mono">{infiniteError?.message}</p>
              <button
                onClick={() => refetchInfinite()}
                className="mt-3 bg-zinc-800 text-white rounded px-3 py-1.5 font-bold"
              >
                Retry Fetch
              </button>
            </div>
          ) : !infiniteData || infiniteData.pages[0]?.products.length === 0 ? (
            isFetchingProducts ? (
              <div className="border border-zinc-200 bg-white p-12 rounded-xl flex flex-col items-center justify-center gap-3">
                <CircularProgress className="h-8 w-8 text-zinc-600" />
                <p className="text-zinc-500 font-semibold">Loading products list...</p>
              </div>
            ) : (
              <div className="border border-zinc-200 p-6 text-center text-zinc-555 rounded-xl">
                No items found.
              </div>
            )
          ) : (
            /* Relative wrapper for infinite list overlay */
            <div className="relative">
              
              {/* Spinner overlay visible while search updates (ignored during infinite fetchNextPage clicks) */}
              {isFetchingProducts && !isInitialLoading && !isFetchingNextPage && (
                <div className="absolute inset-0 bg-white/50 z-10 flex items-center justify-center rounded-xl transition-all">
                  <CircularProgress className="h-8 w-8 text-zinc-800" />
                </div>
              )}

              <div className={`flex flex-col gap-3 transition-opacity ${
                isFetchingProducts && !isInitialLoading && !isFetchingNextPage ? "opacity-40" : ""
              }`}>
                {infiniteData.pages.flatMap((infinitePage) => infinitePage.products).map((p) => {
                  return (
                    <div
                      key={p.id}
                      onClick={() => router.push(`/product/${p.id}`)}
                      className="bg-white border border-zinc-200 p-3 rounded-xl flex gap-4 items-center cursor-pointer transition-all hover:border-zinc-350 hover:shadow-xs group"
                    >
                      {/* Tiny thumbnail */}
                      <div className="h-16 w-16 bg-zinc-50 rounded flex items-center justify-center overflow-hidden border border-zinc-100 p-1 shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.thumbnail || "https://cdn.dummyjson.com/public/qr-code.png"}
                          alt={p.title}
                          className="max-h-full max-w-full object-contain transition-transform group-hover:scale-105"
                        />
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start gap-2">
                          <h4 className="font-bold text-zinc-900 truncate">{p.title}</h4>
                          <span className="font-bold text-zinc-900 shrink-0">${p.price.toFixed(2)}</span>
                        </div>
                        <p className="text-[11px] text-zinc-500 truncate mt-0.5">{p.description}</p>
                        
                        <div className="flex items-center justify-between mt-2">
                          <span className="bg-zinc-100 text-[9px] text-zinc-650 px-1 py-0.2 rounded font-mono">
                            ★ {p.rating.toFixed(1)} | {p.category}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                dispatch(addToCart(p));
                              }}
                              className="bg-zinc-800 hover:bg-zinc-900 text-white font-bold px-2 py-0.5 rounded border border-zinc-900 cursor-pointer text-[10px] shadow-xs"
                            >
                              Add to Cart
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteMutation.mutate(p.id);
                              }}
                              className="text-zinc-555 hover:bg-zinc-50 px-1.5 py-0.2 rounded border border-zinc-200 text-[10px] cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Infinite loader indicators / bottom tags */}
                <div className="border-t border-zinc-200 pt-3 flex flex-col items-center justify-center gap-2">
                  {isFetchingNextPage ? (
                    <div className="flex items-center gap-1.5 py-2">
                      <CircularProgress className="h-4 w-4 text-zinc-600" />
                      <span className="text-zinc-500 font-semibold">Loading more products...</span>
                    </div>
                  ) : hasNextPage ? (
                    <button
                      onClick={() => fetchNextPage()}
                      className="bg-white border border-zinc-355 px-4 py-1.5 rounded text-zinc-700 hover:bg-zinc-50 flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Load More (Scroll to load)</span>
                    </button>
                  ) : (
                    <p className="text-zinc-400 italic py-2">No more products to show.</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
