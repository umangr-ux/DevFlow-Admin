import { store } from "../store/store";

export interface Review {
  rating: number;
  comment: string;
  date: string;
  reviewerName: string;
  reviewerEmail: string;
}

export interface Dimensions {
  width: number;
  height: number;
  depth: number;
}

export interface Meta {
  createdAt: string;
  updatedAt: string;
  barcode: string;
  qrCode: string;
}

export interface Product {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  tags: string[];
  brand?: string;
  sku: string;
  weight: number;
  dimensions: Dimensions;
  warrantyInformation: string;
  shippingInformation: string;
  availabilityStatus: string;
  reviews: Review[];
  returnPolicy: string;
  minimumOrderQuantity: number;
  meta: Meta;
  images: string[];
  thumbnail: string;
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

// Helper to simulate network latency and offline errors
const checkNetworkAndDelay = async (delayMs: number = 0) => {
  const isOffline = store.getState().ui.isOfflineSimulated;
  if (isOffline) {
    // Simulate natural network failure
    throw new Error("Network connection lost. Failed to fetch.");
  }
};

export const fetchProducts = async (
  options: {
    search?: string;
    category?: string;
    limit: number;
    skip: number;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
  },
  signal?: AbortSignal
): Promise<ProductsResponse> => {
  await checkNetworkAndDelay(1000);

  let url = "https://dummyjson.com/products";
  let clientSideCategoryFilter = false;

  if (options.category && options.search) {
    url += `/search?q=${options.search}`;
    clientSideCategoryFilter = true;
  } else if (options.category) {
    url += `/category/${options.category}`;
  } else if (options.search) {
    url += `/search?q=${options.search}`;
  }

  // Construct query parameters
  const params = new URLSearchParams();
  
  // Fetch more results if filtering search matches by category on the client side
  const fetchLimit = clientSideCategoryFilter ? 100 : options.limit;
  const fetchSkip = clientSideCategoryFilter ? 0 : options.skip;

  params.append("limit", fetchLimit.toString());
  params.append("skip", fetchSkip.toString());
  
  if (options.sortBy) {
    params.append("sortBy", options.sortBy);
    params.append("order", options.sortOrder || "asc");
  }

  const queryDelimiter = url.includes("?") ? "&" : "?";
  const finalUrl = `${url}${queryDelimiter}${params.toString()}`;

  const res = await fetch(finalUrl, { signal });
  if (!res.ok) {
    throw new Error(`Failed to fetch products: ${res.statusText}`);
  }

  const data: ProductsResponse = await res.json();

  if (clientSideCategoryFilter && options.category) {
    const filteredProducts = data.products.filter(
      (p) => p.category.toLowerCase() === options.category?.toLowerCase()
    );
    const paginatedProducts = filteredProducts.slice(options.skip, options.skip + options.limit);
    return {
      products: paginatedProducts,
      total: filteredProducts.length,
      skip: options.skip,
      limit: options.limit,
    };
  }

  return data;
};

export const fetchProductById = async (id: number, signal?: AbortSignal): Promise<Product> => {
  await checkNetworkAndDelay(800);
  const res = await fetch(`https://dummyjson.com/products/${id}`, { signal });
  if (!res.ok) {
    throw new Error(`Product not found (ID: ${id})`);
  }
  return res.json();
};

export const fetchCategories = async (signal?: AbortSignal): Promise<string[]> => {
  await checkNetworkAndDelay(600);
  const res = await fetch("https://dummyjson.com/products/category-list", { signal });
  if (!res.ok) {
    throw new Error("Failed to fetch categories");
  }
  return res.json();
};

// Simulated paginated reviews endpoint for useInfiniteQuery demonstration
export interface ReviewsPage {
  reviews: Review[];
  nextSkip: number | null;
  total: number;
}

export const fetchReviewsByProductId = async (
  productId: number,
  limit: number = 2,
  skip: number = 0,
  signal?: AbortSignal
): Promise<ReviewsPage> => {
  await checkNetworkAndDelay(900);
  
  // Since DummyJSON reviews are embedded in products, fetch product details
  const res = await fetch(`https://dummyjson.com/products/${productId}`, { signal });
  if (!res.ok) {
    throw new Error(`Failed to fetch reviews for product ${productId}`);
  }
  const product: Product = await res.json();
  const reviews = product.reviews || [];
  
  const paginatedReviews = reviews.slice(skip, skip + limit);
  const hasMore = skip + limit < reviews.length;
  
  return {
    reviews: paginatedReviews,
    nextSkip: hasMore ? skip + limit : null,
    total: reviews.length,
  };
};

// --- Simulated Mutations ---

export const createProduct = async (productData: Partial<Product>): Promise<Product> => {
  await checkNetworkAndDelay(1200); // Higher delay to show pending/optimistic state clearly
  
  // Custom mutation failure simulation for testing error handling and retry mechanisms
  if (productData.title?.toLowerCase().includes("error")) {
    throw new Error("Server rejected creating product. Integrity check failed.");
  }

  const mockProduct: Product = {
    id: Math.floor(Math.random() * 1000000) + 1000,
    title: productData.title || "New Product",
    description: productData.description || "No description provided.",
    price: productData.price || 19.99,
    discountPercentage: 0,
    rating: 5,
    stock: productData.stock || 50,
    tags: productData.tags || ["mock"],
    brand: productData.brand || "Mock Brand",
    sku: `BEA-MCK-${Math.floor(Math.random() * 900) + 100}`,
    category: productData.category || "beauty",
    weight: 1,
    dimensions: { width: 1, height: 1, depth: 1 },
    warrantyInformation: "No warranty",
    shippingInformation: "Ships tomorrow",
    availabilityStatus: "In Stock",
    reviews: [],
    returnPolicy: "No returns",
    minimumOrderQuantity: 1,
    meta: {
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      barcode: "1234567890",
      qrCode: "",
    },
    images: ["https://cdn.dummyjson.com/public/qr-code.png"],
    thumbnail: "https://cdn.dummyjson.com/public/qr-code.png",
  };

  return mockProduct;
};

export const updateProductDetails = async (id: number, fields: Partial<Product>): Promise<Product> => {
  await checkNetworkAndDelay(1000);
  
  if (fields.title?.toLowerCase().includes("error")) {
    throw new Error("Failed to edit product: Database lock error.");
  }

  // Fetch the product first to merge
  const res = await fetch(`https://dummyjson.com/products/${id}`);
  if (!res.ok) {
    throw new Error(`Product not found for update (ID: ${id})`);
  }
  const originalProduct: Product = await res.json();
  
  return {
    ...originalProduct,
    ...fields,
    meta: {
      ...originalProduct.meta,
      updatedAt: new Date().toISOString(),
    },
  };
};

export const deleteProduct = async (id: number): Promise<number> => {
  await checkNetworkAndDelay(1000);
  
  // Fail on ID 13 to demo mutation error state
  if (id === 13) {
    throw new Error("Cannot delete system protected items.");
  }
  
  return id;
};

export const submitReview = async (productId: number, review: Omit<Review, "date">): Promise<Review> => {
  await checkNetworkAndDelay(1000);
  
  if (review.comment.toLowerCase().includes("error")) {
    throw new Error("Profanity filter triggered. Review blocked.");
  }

  return {
    ...review,
    date: new Date().toISOString(),
  };
};
