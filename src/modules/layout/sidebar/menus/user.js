// import { Dashboard } from "./icons";
import i18n from '../../../../i18n';

export const UserMenus = [
  {
    label: () => i18n.t('sidebar.dashboard', 'Dashboard'),
    key: "dashboard",
    icon: "solar:widget-linear",
  },
  {
    label: () => i18n.t('sidebar.orders', 'Orders'),
    key: "orders",
    icon: "solar:file-text-linear",
    children: [
      { key: "order-summary", label: () => i18n.t('sidebar.orderSummary', 'Order Summary') },
      {
        key: "new-orders",
        label: () => i18n.t('sidebar.newOrders', 'New Orders'),
      },
      {
        key: "shipping",
        label: () => i18n.t('sidebar.shipping', 'Shipping'),
      },
      {
        key: "delivered",
        label: () => i18n.t('sidebar.delivered', 'Delivered'),
      },
      {
        key: "all-orders",
        label: () => i18n.t('sidebar.allOrders', 'All Orders'),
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
    label: () => i18n.t('sidebar.orderAnalysis', 'Order Analysis'),
    key: "order-analysis",
    icon: "solar:document-linear",
  },
  {
    label: () => i18n.t('sidebar.products', 'Products'),
    key: "products",
    icon: "solar:box-linear",
  },
  {
    label: () => i18n.t('sidebar.categories', 'Categories'),
    key: "categories",
    icon: "solar:folder-open-linear",
  },
  {
    label: () => i18n.t('sidebar.brands', 'Brands'),
    key: "brands",
    icon: "solar:tag-linear",
  },
  {
    label: () => i18n.t('sidebar.skuPerformance', 'SKU Performance'),
    key: "sku-perfomance",
    icon: "solar:card-broken",
  },
  {
    label: () => i18n.t('sidebar.kpiOverview', 'KPI Overview'),
    key: "kpi-overview",
    icon: "solar:chart-linear",
  },
  {
    label: () => i18n.t('sidebar.myProfile', 'My Profile'),
    key: "my-profile",
    icon: "iconamoon:profile",
  },
  {
    label: () => i18n.t('sidebar.addCredentials', 'Add Credentials'),
    key: "callback-sp",
    icon: "lsicon:marketplace-outline",
  },
  {
    label: () => i18n.t('sidebar.applicationLogs', 'Application Logs'),
    key: "applicatiion-logs",
    icon: "lsicon:list-outline",
    children: [
      {
        key: "applicatiion-logs/central-log",
        label: () => i18n.t('sidebar.centralLog', 'Central Log'),
      },
      {
        key: "applicatiion-logs/system-error-log",
        label: () => i18n.t('sidebar.systemErrorLog', 'System Error Log'),
      },
    ],
  },
];
