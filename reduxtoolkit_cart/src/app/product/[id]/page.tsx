"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { 
  useProductDetailsQuery, 
  useProductReviewsInfiniteQuery, 
  useSubmitReviewMutation 
} from "../../../hooks/useProducts";
import CircularProgress from "../../../components/CircularProgress";
import { useAppDispatch } from "../../../store/hooks";
import { addToCart } from "../../../store/slices/cartSlice";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const productId = params?.id ? parseInt(params.id as string) : null;

  const { 
    data: p, 
    isLoading: isDetailsLoading, 
    isError: isDetailsError, 
    error: detailsError 
  } = useProductDetailsQuery(productId);

  const {
    data: reviewsData,
    isLoading: isReviewsLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useProductReviewsInfiniteQuery(productId);

  const submitReviewMutation = useSubmitReviewMutation();

  const [reviewerName, setReviewerName] = useState("");
  const [reviewerEmail, setReviewerEmail] = useState("");
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(5);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId || !reviewerName.trim() || !comment.trim()) return;

    submitReviewMutation.mutate({
      productId,
      review: {
        reviewerName,
        reviewerEmail: reviewerEmail || "guest@devstream.com",
        comment,
        rating,
      }
    }, {
      onSuccess: () => {
        setReviewerName("");
        setReviewerEmail("");
        setComment("");
        setRating(5);
      }
    });
  };

  if (!productId || isNaN(productId)) {
    return (
      <div className="min-h-screen bg-white text-zinc-800 p-6 flex flex-col items-center justify-center text-xs">
        <p className="font-bold">Invalid Product ID.</p>
        <Link href="/" className="mt-3 text-blue-500 underline">
          Back to Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-zinc-800 text-xs p-6">
      <div className="mx-auto max-w-2xl bg-white border border-zinc-200 rounded-xl p-4 shadow-sm flex flex-col gap-4">
        
        {/* Navigation back */}
        <div className="flex items-center justify-between border-b border-zinc-200 pb-2.5">
          <button
            onClick={() => router.push("/")}
            className="px-3 py-1.5 border border-zinc-300 rounded hover:bg-zinc-50 font-bold cursor-pointer"
          >
            ← Back to Catalog
          </button>
          <span className="font-semibold text-zinc-400 font-mono">Product ID: {productId}</span>
        </div>

        {/* Specs Details */}
        {isDetailsLoading ? (
          <div className="p-8 flex flex-col items-center justify-center gap-2">
            <CircularProgress className="h-6 w-6 text-zinc-650" />
            <span className="text-zinc-500 font-semibold">Loading specs...</span>
          </div>
        ) : isDetailsError ? (
          <div className="border border-red-200 bg-red-50 p-4 rounded text-red-700 font-mono">
            <span>Failed loading product details: {detailsError?.message}</span>
          </div>
        ) : p ? (
          <div className="flex flex-col gap-3">
            <div className="flex gap-4">
              <div className="h-20 w-20 bg-zinc-50 border border-zinc-150 p-1.5 rounded flex items-center justify-center shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.thumbnail || "https://cdn.dummyjson.com/public/qr-code.png"}
                  alt={p.title}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <div className="flex flex-col justify-center flex-1">
                <span className="text-[10px] text-zinc-400 uppercase tracking-widest">{p.brand} • {p.category}</span>
                <h2 className="text-base font-bold text-zinc-900 mt-0.5">{p.title}</h2>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-zinc-800 font-bold">${p.price.toFixed(2)} (★ {p.rating})</span>
                  <button
                    onClick={() => dispatch(addToCart(p))}
                    className="bg-zinc-800 hover:bg-zinc-900 text-white rounded font-bold px-3 py-1 cursor-pointer transition-colors shadow-xs"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>

            <p className="bg-zinc-50 border border-zinc-155 p-3 rounded leading-relaxed text-zinc-650">
              {p.description}
            </p>

            <div className="grid grid-cols-2 gap-2 text-zinc-500 leading-normal border-t border-zinc-150 pt-2.5">
              <div>• Shipping: <span className="text-zinc-850 font-semibold">{p.shippingInformation}</span></div>
              <div>• Warranty: <span className="text-zinc-850 font-semibold">{p.warrantyInformation}</span></div>
              <div>• Returns: <span className="text-zinc-850 font-semibold">{p.returnPolicy}</span></div>
              <div>• SKU: <span className="text-zinc-850 font-mono">{p.sku}</span></div>
              <div>• Stock Status: <span className="text-zinc-850 font-semibold">{p.availabilityStatus} ({p.stock} left)</span></div>
              <div>• Weight: <span className="text-zinc-850 font-semibold">{p.weight} kg</span></div>
            </div>
          </div>
        ) : null}

        {/* Reviews Feed Section */}
        <div className="border-t border-zinc-200 pt-4">
          <h3 className="font-bold text-zinc-900 mb-2">Customer Reviews</h3>

          {/* Form */}
          <form onSubmit={handleReviewSubmit} className="flex flex-col gap-2 mb-3 bg-zinc-50 p-2.5 rounded border border-zinc-200">
            <span className="font-bold text-[10px] text-zinc-500 uppercase">Write a Review</span>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                placeholder="Name"
                className="border border-zinc-300 bg-white rounded p-1"
              />
              <input
                type="email"
                value={reviewerEmail}
                onChange={(e) => setReviewerEmail(e.target.value)}
                placeholder="Email"
                className="border border-zinc-300 bg-white rounded p-1"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-zinc-500 font-semibold">Score:</span>
              <select
                value={rating}
                onChange={(e) => setRating(parseInt(e.target.value))}
                className="border border-zinc-350 bg-white rounded p-0.5 text-[10px]"
              >
                {[5, 4, 3, 2, 1].map((val) => (
                  <option key={val} value={val}>{val} Stars</option>
                ))}
              </select>
            </div>
            <input
              type="text"
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Comment (type 'error' to fail)"
              className="border border-zinc-300 bg-white rounded p-1"
            />
            <button
              type="submit"
              disabled={submitReviewMutation.isPending}
              className="bg-zinc-800 hover:bg-zinc-900 text-white rounded py-1 font-bold disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {submitReviewMutation.isPending && <CircularProgress className="h-3 w-3 text-white" />}
              <span>{submitReviewMutation.isPending ? "Submitting..." : "Add Review"}</span>
            </button>
          </form>

          {submitReviewMutation.isError && (
            <div className="mb-2 bg-zinc-50 border border-zinc-200 p-1.5 rounded text-[11px] text-red-700 font-mono">
              {submitReviewMutation.error?.message}
            </div>
          )}

          {/* List reviews */}
          {isReviewsLoading ? (
            <div className="p-4 flex flex-col items-center justify-center gap-1.5">
              <CircularProgress className="h-4 w-4 text-zinc-650" />
              <span className="text-zinc-500 font-medium">Loading reviews...</span>
            </div>
          ) : !reviewsData || reviewsData.pages[0]?.reviews.length === 0 ? (
            <p className="text-zinc-550 italic">No reviews yet.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {reviewsData.pages.map((pageData, pageIdx) => (
                <React.Fragment key={pageIdx}>
                  {pageData.reviews.map((rev, revIdx) => (
                    <div
                      key={`${pageIdx}-${revIdx}`}
                      className="bg-white border border-zinc-200 p-2 rounded"
                    >
                      <div className="flex justify-between text-[10px] text-zinc-500">
                        <span className="font-bold text-zinc-750">{rev.reviewerName}</span>
                        <span>★{rev.rating}</span>
                      </div>
                      <p className="mt-1 text-zinc-650">{rev.comment}</p>
                    </div>
                  ))}
                </React.Fragment>
              ))}

              {/* Load More button */}
              {hasNextPage && (
                <button
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                  className="w-full bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 py-1.5 rounded font-semibold text-zinc-750 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isFetchingNextPage && <CircularProgress className="h-3.5 w-3.5 text-zinc-600" />}
                  <span>{isFetchingNextPage ? "Loading..." : "Load More"}</span>
                </button>
              )}
            </div>
          )}
        </div>
        
      </div>
    </div>
  );
}
