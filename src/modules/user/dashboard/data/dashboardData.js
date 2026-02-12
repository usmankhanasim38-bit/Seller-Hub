export const dummyStats = [
  { title: "Total Revenue", value: "132,000", icon: "solar:wallet-linear", color: "#F59F5F", bg: "#FFF4EE", isCurrency: true },
  { title: "Gross Sales", value: "3,100,000", icon: "solar:bill-list-linear", color: "#2793AF", bg: "#E8F1F7", isCurrency: true },
  { title: "Total Orders", value: "15,400", icon: "solar:cart-large-minimalistic-linear", color: "#E9AB1D", bg: "#FBF5E5", isCurrency: false },
  { title: "Cancelled Orders", value: "320", icon: "solar:close-circle-linear", color: "#FF4D4F", bg: "#FFF1F0", isCurrency: false },
  { title: "Unit Sold", value: "18,500", icon: "solar:check-circle-linear", color: "#078C01", bg: "#E3F4E3", isCurrency: false },
  { title: "Profit", value: "3,100,000", icon: "solar:dollar-minimalistic-linear", color: "#2E485D", bg: "#E6E9EB", isCurrency: true },
];

export const topSellingProducts = Array.from({ length: 5 }).map((_, i) => ({
  key: i,
  image: "https://via.placeholder.com/40",
  name: "Couple Force",
  sku: "test_grouped_product_code",
  revenue: 976 - (i * 100),
  orders: 12 + i,
}));

export const topCategories = [
  { key: 1, name: "Couple Force", revenue: 976, orders: 12 },
  { key: 2, name: "Couple Force", revenue: 467, orders: 35 },
  { key: 3, name: "Couple Force", revenue: 727, orders: 48 },
  { key: 4, name: "Couple Force", revenue: 579, orders: 93 },
  { key: 5, name: "Couple Force", revenue: 264, orders: 24 },
];
