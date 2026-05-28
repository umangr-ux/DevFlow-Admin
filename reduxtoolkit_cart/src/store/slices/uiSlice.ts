import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface UIState {
  search: string;
  category: string;
  sortBy: string;
  sortOrder: "asc" | "desc";
  page: number;
  limit: number;
  selectedProductId: number | null;
  isOfflineSimulated: boolean;
  autoRefetchInterval: number | null;
  isDarkMode: boolean;
  viewMode: "paginated" | "infinite";
  isCartOpen: boolean;
}

const initialState: UIState = {
  search: "",
  category: "",
  sortBy: "",
  sortOrder: "asc",
  page: 0,
  limit: 8,
  selectedProductId: null,
  isOfflineSimulated: false,
  autoRefetchInterval: null,
  isDarkMode: true,
  viewMode: "paginated",
  isCartOpen: false,
};

export const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload;
      state.page = 0; // Reset page on search
    },
    setCategory: (state, action: PayloadAction<string>) => {
      state.category = action.payload;
      state.page = 0; // Reset page on category change
    },
    setSort: (
      state,
      action: PayloadAction<{ sortBy: string; sortOrder: "asc" | "desc" }>
    ) => {
      state.sortBy = action.payload.sortBy;
      state.sortOrder = action.payload.sortOrder;
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.page = action.payload;
    },
    setSelectedProductId: (state, action: PayloadAction<number | null>) => {
      state.selectedProductId = action.payload;
    },
    toggleOfflineSimulated: (state) => {
      state.isOfflineSimulated = !state.isOfflineSimulated;
    },
    setAutoRefetchInterval: (state, action: PayloadAction<number | null>) => {
      state.autoRefetchInterval = action.payload;
    },
    toggleDarkMode: (state) => {
      state.isDarkMode = !state.isDarkMode;
    },
    setViewMode: (state, action: PayloadAction<"paginated" | "infinite">) => {
      state.viewMode = action.payload;
    },
    toggleCart: (state) => {
      state.isCartOpen = !state.isCartOpen;
    },
    setCartOpen: (state, action: PayloadAction<boolean>) => {
      state.isCartOpen = action.payload;
    },
    resetFilters: (state) => {
      state.search = "";
      state.category = "";
      state.sortBy = "";
      state.sortOrder = "asc";
      state.page = 0;
      state.selectedProductId = null;
      state.viewMode = "paginated";
      state.isCartOpen = false;
    },
  },
});

export const {
  setSearch,
  setCategory,
  setSort,
  setPage,
  setSelectedProductId,
  toggleOfflineSimulated,
  setAutoRefetchInterval,
  toggleDarkMode,
  setViewMode,
  toggleCart,
  setCartOpen,
  resetFilters,
} = uiSlice.actions;

export default uiSlice.reducer;
