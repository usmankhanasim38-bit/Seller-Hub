import Dashboard from "../modules/user/dashboard/index.js";
import KPIOverView from "../modules/user/kpi-overview/index.js";
import OrderAnalysis from "../modules/user/order-analysis/index.js";
import Orders from "../modules/user/orders/index.js";
import AllOrders from "../modules/user/orders/all-orders/index.js";
import Delivered from "../modules/user/orders/deliverd/index.js";
import NewOrders from "../modules/user/orders/new-orders/index.js";

import Ranking from "../modules/user/reports/ranking/index.js";
import SalesTrend from "../modules/user/reports/sales-trend/index.js";
import Top10 from "../modules/user/reports/top-10/index.js";
import TopLoosers from "../modules/user/reports/top-loosers/index.js";
import TopWinners from "../modules/user/reports/top-winners/index.js";
import SkuPerfomance from "../modules/user/sku-perfomance/index.js";
import AddCredentials from "../modules/user/credentials/index.js";
import CentralLogs from "../modules/user/application-logs/central-log/index.js";
import SystemErrorLogs from "../modules/user/application-logs/system-error-log/index.js";
import OrderSummery from "../modules/user/orders/order-summery/index.js";
import Shipping from "../modules/user/orders/shipping/index.js";
import MyProfile from "../modules/user/my-profile/index.js";

export const Users = [
  {
    path: "dashboard",
    element: <Dashboard />,
  },
  {
    path: "orders",
    element: <Orders />,
  },
  {
    path: "shipping",
    element: <Shipping />,
  },
  {
    path: "order-summary",
    element: <OrderSummery />,
  },
  {
    path: "all-orders",
    element: <AllOrders />,
  },
  {
    path: "delivered",
    element: <Delivered />,
  },
  {
    path: "new-orders",
    element: <NewOrders />,
  },
  {
    path: "inventory",
    element: <>Inventory</>,
  },
  {
    path: "reports",
    element: <>Reports</>,
  },
  {
    path: "ranking",
    element: <Ranking />,
  },
  {
    path: "sales-trend",
    element: <SalesTrend />,
  },
  {
    path: "top-10",
    element: <Top10 />,
  },
  {
    path: "top-winners",
    element: <TopWinners />,
  },
  {
    path: "top-loosers",
    element: <TopLoosers />,
  },
  {
    path: "order-analysis",
    element: <OrderAnalysis />,
  },
  {
    path: "sku-perfomance",
    element: <SkuPerfomance />,
  },
  {
    path: "kpi-overview",
    element: <KPIOverView />,
  },

  {
    path: "settings",
    element: <AddCredentials />,
  },
  {
    path: "callback-sp",
    element: <AddCredentials />,
  },
  {
    path: "callback-ads",
    element: <AddCredentials />,
  },
  {
    path: "applicatiion-logs/central-log",
    element: <CentralLogs />,
  },
  {
    path: "applicatiion-logs/system-error-log",
    element: <SystemErrorLogs />,
  },
  {
    path: "callback-salla",
    element: <AddCredentials />,
  },
  { path: "callback-zid", element: <AddCredentials /> },
  {
    path: "my-profile",
    element: <MyProfile />,
  },
];
