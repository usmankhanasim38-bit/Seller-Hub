// import { Dashboard } from "./icons";

export const UserMenus = [
  {
    label: "Dashboard",
    key: "dashboard",
    icon: "solar:widget-linear",
  },
  {
    label: "Orders",
    key: "orders",
    icon: "solar:file-text-linear",
    children: [
      { key: "order-summary", label: "Order Summary" },
      {
        key: "new-orders",
        label: "New Orders",
      },
      {
        key: "shipping",
        label: "Shipping",
      },
      {
        key: "delivered",
        label: "Delivered",
      },
      {
        key: "all-orders",
        label: "All Orders",
      },
    ],
  },

  // {
  //   label: "Shipping",
  //   key: "shipping",
  //   icon: "solar:clipboard-check-linear",
  // },
  // {
  //   label: "Inventory",
  //   key: "inventory",
  //   icon: "solar:clipboard-check-linear",
  // },
  // {
  //   label: "Reports",
  //   key: "reports",
  //   icon: "solar:file-corrupted-outline",
  //   children: [
  //     {
  //       key: "ranking",
  //       label: "Ranking",
  //     },
  //     {
  //       key: "sales-trend",
  //       label: "Sales Trend",
  //     },
  //     {
  //       key: "top-10",
  //       label: "Top10",
  //     },
  //     {
  //       key: "top-winners",
  //       label: "Top Winners",
  //     },
  //     {
  //       key: "top-loosers",
  //       label: "Top Loosers",
  //     },
  //   ],
  // },
  {
    label: "Order Analysis",
    key: "order-analysis",
    icon: "solar:document-linear",
  },
  {
    label: "SKU Performance",
    key: "sku-perfomance",
    icon: "solar:card-broken",
  },
  {
    label: "KPI Overview",
    key: "kpi-overview",
    icon: "solar:chart-linear",
  },
  {
    label: "My Profile",
    key: "my-profile",
    icon: "iconamoon:profile",
  },
  {
    label: "Add Credentials",
    key: "callback-sp",
    icon: "lsicon:marketplace-outline",
  },
  {
    label: "Application Logs",
    key: "applicatiion-logs",
    icon: "lsicon:list-outline",
    children: [
      {
        key: "applicatiion-logs/central-log",
        label: "Central Log",
      },
      {
        key: "applicatiion-logs/system-error-log",
        label: "System Error Log",
      },
    ],
  },
];
