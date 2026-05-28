import { useQuery, useSuspenseQuery, useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { keepPreviousData } from "@tanstack/react-query";
import { 
  fetchProducts, 
  fetchProductById, 
  fetchCategories, 
  fetchReviewsByProductId, 
  createProduct, 
  updateProductDetails, 
  deleteProduct, 
  submitReview, 
  Product, 
  ProductsResponse, 
  Review 
} from "../utils/api";
import { useAppSelector } from "../store/hooks";

// 1. Fetching Products List with Caching, StaleTime, Polling, and Query Cancellation
export function useProductsQuery() {
  const search = useAppSelector((s) => s.ui.search);
  const category = useAppSelector((s) => s.ui.category);
  const page = useAppSelector((s) => s.ui.page);
  const limit = useAppSelector((s) => s.ui.limit);
  const sortBy = useAppSelector((s) => s.ui.sortBy);
  const sortOrder = useAppSelector((s) => s.ui.sortOrder);
  const autoRefetchInterval = useAppSelector((s) => s.ui.autoRefetchInterval);
  const viewMode = useAppSelector((s) => s.ui.viewMode);

  const skip = page * limit;

  // Dynamic Query Keys combining search, category, pagination, and sorting
  const queryKey = [
    "products",
    { search, category, skip, limit, sortBy, sortOrder },
  ];

  return useQuery({
    queryKey,
    // The queryFn context supplies the abort 'signal' for query cancellation
    queryFn: ({ signal }) =>
      fetchProducts(
        { search, category, limit, skip, sortBy, sortOrder },
        signal,
      ),
    placeholderData: keepPreviousData, // Keep previous page's data while fetching the next one
    staleTime: 1000 * 10, // Data stays fresh for 10 seconds
    refetchInterval: autoRefetchInterval || undefined, // Dynamic Refetching / Polling
    refetchIntervalInBackground: true, // Background refetching during polling
    enabled: viewMode === "paginated", // ONLY fetch when paginated grid view is active
  });
}

// 2. Fetching Category List with data transformation using the "select" option
export function useCategoriesQuery() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: ({ signal }) => fetchCategories(signal),
    staleTime: 1000 * 60 * 60, // Categories are highly static, store for 1 hour
    // Select Transformation: sort alphabetically and capitalize categories
    select: (data) => {
      return [...data]
        .sort((a, b) => a.localeCompare(b))
        .map((cat) => cat.charAt(0).toUpperCase() + cat.slice(1));
    },
  });
}

// 3. Dependent / Lazy Query: Fetch details only when a Product ID is selected
export function useProductDetailsQuery(id: number | null) {
  return useQuery({
    queryKey: ["product", id],
    queryFn: ({ signal }) => fetchProductById(id!, signal),
    enabled: id !== null && !isNaN(id), // Dependent query: only runs if id exists
    staleTime: 1000 * 30, // Product details stale after 30 seconds
  });
}

// 4. Suspense Support Query: Demonstrating useSuspenseQuery
// export function useProductDetailsSuspense(id: number) {
//   return useSuspenseQuery({
//     queryKey: ["product-suspense", id],
//     queryFn: ({ signal }) => fetchProductById(id, signal),
//   });
// }

// 5. useInfiniteQuery for Infinite Scroll Pagination of reviews
export function useProductReviewsInfiniteQuery(productId: number | null) {
  return useInfiniteQuery({
    queryKey: ["product-reviews", productId],
    queryFn: ({ pageParam = 0, signal }) =>
      fetchReviewsByProductId(productId!, 2, pageParam as number, signal),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextSkip,
    enabled: productId !== null && !isNaN(productId),
    staleTime: 1000 * 30,
  });
}

// 5.5 useInfiniteQuery for Infinite Scroll Pagination of all products
export function useProductsInfiniteQuery() {
  const search = useAppSelector((s) => s.ui.search);
  const category = useAppSelector((s) => s.ui.category);
  const sortBy = useAppSelector((s) => s.ui.sortBy);
  const sortOrder = useAppSelector((s) => s.ui.sortOrder);
  const viewMode = useAppSelector((s) => s.ui.viewMode);

  return useInfiniteQuery({
    queryKey: ["products-infinite", { search, category, sortBy, sortOrder }],
    queryFn: ({ pageParam = 0, signal }) =>
      fetchProducts(
        {
          search,
          category,
          limit: 6,
          skip: pageParam as number,
          sortBy,
          sortOrder,
        },
        signal,
      ),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      const nextSkip = lastPage.skip + lastPage.limit;
      return nextSkip < lastPage.total ? nextSkip : null;
    },
    staleTime: 1000 * 10,
    enabled: viewMode === "infinite", // ONLY fetch when infinite column view is active
  });
}

// 6. useMutation with Optimistic Updates, Callbacks, and Cache Invalidation for Adding Products
export function useCreateProductMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProduct,
    
    // Mutation Callbacks & Optimistic Updates
    onMutate: async (newProductData) => {
      // Cancel outgoing refetches so they don't overwrite our optimistic update
      await queryClient.cancelQueries({ queryKey: ["products"] });
      await queryClient.cancelQueries({ queryKey: ["products-infinite"] });

      // Save snapshots of both caches
      const previousQueries = queryClient.getQueriesData<ProductsResponse>({ queryKey: ["products"] });
      const previousInfiniteQueries = queryClient.getQueriesData<{ pages: ProductsResponse[]; pageParams: any[] }>({ queryKey: ["products-infinite"] });

      const optimisticProduct: Product = {
        id: Date.now(), // temporary id
        title: newProductData.title || "Optimistic Product",
        description: newProductData.description || "Temporary item...",
        price: newProductData.price || 9.99,
        stock: newProductData.stock || 10,
        category: newProductData.category || "beauty",
        discountPercentage: 0,
        rating: 5,
        sku: "TEMP-SKU",
        tags: ["mock"],
        weight: 1,
        dimensions: { width: 1, height: 1, depth: 1 },
        warrantyInformation: "No warranty",
        shippingInformation: "Calculating...",
        availabilityStatus: "In Stock",
        reviews: [],
        returnPolicy: "None",
        minimumOrderQuantity: 1,
        meta: { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), barcode: "", qrCode: "" },
        images: [],
        thumbnail: "https://cdn.dummyjson.com/public/qr-code.png",
      };

      // Update all paginated queries
      queryClient.setQueriesData<ProductsResponse>({ queryKey: ["products"] }, (old) => {
        if (!old) return old;
        return {
          ...old,
          products: [optimisticProduct, ...old.products],
          total: old.total + 1,
        };
      });

      // Update all infinite queries
      queryClient.setQueriesData<{ pages: ProductsResponse[]; pageParams: any[] }>({ queryKey: ["products-infinite"] }, (old) => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map((page, index) => {
            if (index === 0) {
              return {
                ...page,
                products: [optimisticProduct, ...page.products],
                total: page.total + 1,
              };
            }
            return page;
          }),
        };
      });

      return { previousQueries, previousInfiniteQueries };
    },

    // If mutation fails, rollback the cache
    onError: (err, newProductData, context) => {
      if (context?.previousQueries) {
        context.previousQueries.forEach(([queryKey, queryData]) => {
          queryClient.setQueryData(queryKey, queryData);
        });
      }
      if (context?.previousInfiniteQueries) {
        context.previousInfiniteQueries.forEach(([queryKey, queryData]) => {
          queryClient.setQueryData(queryKey, queryData);
        });
      }
    },

    // Swap the temporary product with the simulated server response
    onSuccess: (data) => {
      queryClient.setQueriesData<ProductsResponse>({ queryKey: ["products"] }, (old) => {
        if (!old) return old;
        return {
          ...old,
          products: old.products.map(p => p.sku === "TEMP-SKU" ? data : p)
        };
      });

      queryClient.setQueriesData<{ pages: ProductsResponse[]; pageParams: any[] }>({ queryKey: ["products-infinite"] }, (old) => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map(page => ({
            ...page,
            products: page.products.map(p => p.sku === "TEMP-SKU" ? data : p)
          }))
        };
      });
    }
  });
}

// 7. useMutation for Editing Products (Updates local caches immediately)
export function useUpdateProductMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, fields }: { id: number; fields: Partial<Product> }) => 
      updateProductDetails(id, fields),
      
    onMutate: async ({ id, fields }) => {
      // Cancel queries
      await queryClient.cancelQueries({ queryKey: ["product", id] });
      await queryClient.cancelQueries({ queryKey: ["products"] });
      await queryClient.cancelQueries({ queryKey: ["products-infinite"] });

      // Snapshot caches
      const previousDetails = queryClient.getQueryData<Product>(["product", id]);
      const previousQueries = queryClient.getQueriesData<ProductsResponse>({ queryKey: ["products"] });
      const previousInfiniteQueries = queryClient.getQueriesData<{ pages: ProductsResponse[]; pageParams: any[] }>({ queryKey: ["products-infinite"] });

      // Update product details cache optimistically
      if (previousDetails) {
        queryClient.setQueryData<Product>(["product", id], {
          ...previousDetails,
          ...fields,
        });
      }

      // Update paginated products lists
      queryClient.setQueriesData<ProductsResponse>({ queryKey: ["products"] }, (old) => {
        if (!old) return old;
        return {
          ...old,
          products: old.products.map((p) => p.id === id ? { ...p, ...fields } : p),
        };
      });

      // Update infinite products lists
      queryClient.setQueriesData<{ pages: ProductsResponse[]; pageParams: any[] }>({ queryKey: ["products-infinite"] }, (old) => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            products: page.products.map((p) => p.id === id ? { ...p, ...fields } : p),
          })),
        };
      });

      return { previousDetails, previousQueries, previousInfiniteQueries, id };
    },

    onError: (err, variables, context) => {
      if (context) {
        if (context.previousDetails) {
          queryClient.setQueryData(["product", context.id], context.previousDetails);
        }
        if (context.previousQueries) {
          context.previousQueries.forEach(([queryKey, queryData]) => {
            queryClient.setQueryData(queryKey, queryData);
          });
        }
        if (context.previousInfiniteQueries) {
          context.previousInfiniteQueries.forEach(([queryKey, queryData]) => {
            queryClient.setQueryData(queryKey, queryData);
          });
        }
      }
    },

    onSettled: (data, error, variables) => {
      queryClient.invalidateQueries({ queryKey: ["product", variables.id] });
    },
  });
}

// 8. useMutation for Deleting Products (Optimistic update)
export function useDeleteProductMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteProduct,
    
    onMutate: async (deletedId) => {
      await queryClient.cancelQueries({ queryKey: ["products"] });
      await queryClient.cancelQueries({ queryKey: ["products-infinite"] });

      const previousQueries = queryClient.getQueriesData<ProductsResponse>({ queryKey: ["products"] });
      const previousInfiniteQueries = queryClient.getQueriesData<{ pages: ProductsResponse[]; pageParams: any[] }>({ queryKey: ["products-infinite"] });

      // Update paginated queries
      queryClient.setQueriesData<ProductsResponse>({ queryKey: ["products"] }, (old) => {
        if (!old) return old;
        return {
          ...old,
          products: old.products.filter((p) => p.id !== deletedId),
          total: Math.max(0, old.total - 1),
        };
      });

      // Update infinite queries
      queryClient.setQueriesData<{ pages: ProductsResponse[]; pageParams: any[] }>({ queryKey: ["products-infinite"] }, (old) => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            products: page.products.filter((p) => p.id !== deletedId),
            total: Math.max(0, page.total - 1),
          })),
        };
      });

      return { previousQueries, previousInfiniteQueries };
    },

    onError: (err, deletedId, context) => {
      if (context?.previousQueries) {
        context.previousQueries.forEach(([queryKey, queryData]) => {
          queryClient.setQueryData(queryKey, queryData);
        });
      }
      if (context?.previousInfiniteQueries) {
        context.previousInfiniteQueries.forEach(([queryKey, queryData]) => {
          queryClient.setQueryData(queryKey, queryData);
        });
      }
    },
  });
}

// 9. useMutation for Adding Product Reviews (Optimistically prepends in Infinite Scroll query)
export function useSubmitReviewMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, review }: { productId: number; review: Omit<Review, "date"> }) => 
      submitReview(productId, review),
      
    onMutate: async ({ productId, review }) => {
      await queryClient.cancelQueries({ queryKey: ["product-reviews", productId] });

      const previousInfiniteReviews = queryClient.getQueryData<{
        pages: { reviews: Review[]; nextSkip: number | null; total: number }[];
        pageParams: number[];
      }>(["product-reviews", productId]);

      if (previousInfiniteReviews) {
        const newReviewWithDate: Review = {
          ...review,
          date: new Date().toISOString(),
        };

        // Optimistically insert into the first page
        const updatedPages = [...previousInfiniteReviews.pages];
        if (updatedPages[0]) {
          updatedPages[0] = {
            ...updatedPages[0],
            reviews: [newReviewWithDate, ...updatedPages[0].reviews],
            total: updatedPages[0].total + 1,
          };
        }

        queryClient.setQueryData(["product-reviews", productId], {
          ...previousInfiniteReviews,
          pages: updatedPages,
        });
      }

      return { previousInfiniteReviews, productId };
    },

    onError: (err, variables, context) => {
      if (context?.previousInfiniteReviews) {
        queryClient.setQueryData(
          ["product-reviews", context.productId], 
          context.previousInfiniteReviews
        );
      }
    },

    onSettled: (data, error, variables) => {
      queryClient.invalidateQueries({ queryKey: ["product-reviews", variables.productId] });
      queryClient.invalidateQueries({ queryKey: ["product", variables.productId] }); // Refresh average rating/details
    },
  });
}
