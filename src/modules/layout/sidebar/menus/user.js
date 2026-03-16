// import { Dashboard } from "./icons";
import i18n from '../../../../i18n';

const isProduction = process.env.REACT_APP_ENV === 'production';

const allMenus = [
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
    label: () => i18n.t('sidebar.reports', 'Reports'),
    key: "reports",
    icon: "solar:document-linear",
    children: [
      {
        key: "order-reports",
        label: () => i18n.t('sidebar.orderReports', 'Order Reports'),
      },
      {
        key: "sales-reports",
        label: () => i18n.t('sidebar.salesReports', 'Sales Reports'),
      },
      {
        key: "order-analysis",
        label: () => i18n.t('sidebar.orderAnalysis', 'Order Analysis'),
      },
      {
        key: "sku-perfomance",
        label: () => i18n.t('sidebar.skuPerformance', 'SKU Performance'),
      },
      {
        key: "kpi-overview",
        label: () => i18n.t('sidebar.kpiOverview', 'KPI Overview'),
      },
    ],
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
    label: () => i18n.t('sidebar.catalogs', 'Catalogs'),
    key: "catalogs",
    icon: "solar:database-linear",
  },
  {
    label: () => i18n.t('sidebar.importedData', 'Imported Data'),
    key: "imported-data",
    icon: "solar:download-linear",
    children: [
      {
        key: "manual-upload",
        label: () => i18n.t('sidebar.uploadFile', 'Upload File'),
      },
      {
        key: "imported-reports",
        label: () => i18n.t('sidebar.importedReports', 'Imported Reports'),
      },
    ],
  },
  {
    label: () => i18n.t('sidebar.exports', 'Exports'),
    key: "exports",
    icon: "solar:upload-linear",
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

// Items to hide in production
const productionHiddenItems = [
  'order-summary',
  'order-analysis',
  'sku-perfomance', 
  'kpi-overview',
  'applicatiion-logs'
];

// Filter menus based on environment
export const UserMenus = allMenus
  .filter(menu => {
    // Hide entire menu item in production if it's in the hidden list
    if (isProduction && productionHiddenItems.includes(menu.key)) {
      return false;
    }
    return true;
  })
  .map(menu => {
    // If menu has children, filter them too
    if (menu.children && isProduction) {
      const filteredChildren = menu.children.filter(
        child => !productionHiddenItems.includes(child.key)
      );
      return { ...menu, children: filteredChildren };
    }
    return menu;
  });
