import React, { useState } from "react";
import { 
  useProductDetailsQuery, 
  useProductReviewsInfiniteQuery, 
  useSubmitReviewMutation 
} from "../hooks/useProducts";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { setSelectedProductId } from "../store/slices/uiSlice";
import CircularProgress from "./CircularProgress";

export default function ProductDetail() {
  const dispatch = useAppDispatch();
  const selectedProductId = useAppSelector((state) => state.ui.selectedProductId);

  const handleClose = () => {
    dispatch(setSelectedProductId(null));
  };
  
  // Dependent query
  const { 
    data: p, 
    isLoading: isDetailsLoading, 
    isError: isDetailsError, 
    error: detailsError 
  } = useProductDetailsQuery(selectedProductId);

  // useInfiniteQuery reviews pagination
  const {
    data: reviewsData,
    isLoading: isReviewsLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useProductReviewsInfiniteQuery(selectedProductId);

  // Mutation for review
  const submitReviewMutation = useSubmitReviewMutation();

  const [reviewerName, setReviewerName] = useState("");
  const [reviewerEmail, setReviewerEmail] = useState("");
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(5);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId || !reviewerName.trim() || !comment.trim()) return;

    submitReviewMutation.mutate({
      productId: selectedProductId,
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

  if (!selectedProductId) {
    return (
      <div className="border border-zinc-200 bg-white p-6 rounded-xl text-center text-zinc-500 text-xs">
        <p className="font-semibold text-zinc-700">No Product Selected</p>
        <p className="mt-1 leading-normal">Click a product card to display technical specifications and reviews.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 border border-zinc-200 bg-white p-4 rounded-xl shadow-sm text-xs text-zinc-800 max-h-[85vh] overflow-y-auto">
      
      {/* Title Header */}
      <div className="flex items-center justify-between border-b border-zinc-200 pb-2">
        <h3 className="font-bold text-zinc-900 uppercase">Product Specs</h3>
        <button
          onClick={handleClose}
          className="text-zinc-400 hover:text-zinc-650"
        >
          Close [x]
        </button>
      </div>

      {/* Specification details */}
      {isDetailsLoading ? (
        <div className="p-6 flex flex-col items-center justify-center gap-2">
          <CircularProgress className="h-6 w-6 text-zinc-600" />
          <p className="text-zinc-500 font-semibold">Loading product specs...</p>
        </div>
      ) : isDetailsError ? (
        <div className="bg-zinc-50 border border-zinc-200 p-2.5 rounded text-zinc-700 font-mono">
          <span>Failed details fetch: {detailsError?.message}</span>
        </div>
      ) : p ? (
        <div className="flex flex-col gap-3">
          <div className="flex gap-3">
            <div className="h-14 w-14 bg-zinc-50 border border-zinc-150 p-1 rounded flex items-center justify-center shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.thumbnail || "https://cdn.dummyjson.com/public/qr-code.png"}
                alt={p.title}
                className="max-h-full max-w-full object-contain"
              />
            </div>
            <div>
              <h4 className="font-bold text-zinc-900 leading-tight">{p.title}</h4>
              <p className="text-[10px] text-zinc-500 uppercase mt-0.5">{p.brand} • {p.category}</p>
              <span className="text-zinc-800 font-bold mt-1 block">${p.price.toFixed(2)} (★ {p.rating})</span>
            </div>
          </div>

          <p className="bg-zinc-50 border border-zinc-155 p-2.5 rounded leading-relaxed text-zinc-650">
            {p.description}
          </p>

          <div className="flex flex-col gap-1.5 text-zinc-500 leading-normal">
            <div>• Shipping: <span className="text-zinc-800 font-semibold">{p.shippingInformation}</span></div>
            <div>• Warranty: <span className="text-zinc-800 font-semibold">{p.warrantyInformation}</span></div>
            <div>• Returns: <span className="text-zinc-850 font-semibold">{p.returnPolicy}</span></div>
            <div>• SKU: <span className="text-zinc-800 font-mono text-[10px]">{p.sku}</span></div>
          </div>
        </div>
      ) : null}

      {/* Infinite Scroll Reviews */}
      <div className="border-t border-zinc-200 pt-3">
        <h4 className="font-bold text-zinc-900 mb-2">Customer Reviews</h4>

        {/* Submit Review */}
        <form onSubmit={handleReviewSubmit} className="flex flex-col gap-2 mb-3 bg-zinc-50 p-2.5 rounded border border-zinc-200">
          <span className="font-bold text-[10px] text-zinc-500 uppercase">Submit Review</span>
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

        {/* Reviews Lists */}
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

            {/* Load More trigger */}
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
  );
}
