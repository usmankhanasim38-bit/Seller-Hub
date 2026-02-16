import React, { useState } from "react";
import { Wrapper } from "./style";
import { Row, Col, Card } from "antd";
import { useTranslation } from "react-i18next";

// Import modular components
import FilterSection from "./components/FilterSection";
import StatsSection from "./components/StatsSection";
import OrdersTable from "./components/OrdersTable";

// Dummy data
const dummyStats = [
  { id: 'total_orders', title: 'Total Orders', value: '2,354', currency: null },
  { id: 'completed_orders', title: 'Completed Orders', value: '2,130', currency: null, change: '+90.5%', changeType: 'positive' },
  { id: 'cancelled_orders', title: 'Cancelled Orders', value: '124', currency: null, change: '+5.2%', changeType: 'negative' },
  { id: 'rejected_orders', title: 'Rejected Orders', value: '12', currency: null, change: '-1.1%', changeType: 'positive' },
  { id: 'timeout_orders', title: 'Timeout Orders', value: '6', currency: null, change: '+0.2%', changeType: 'negative' },
];

const dummyOrders = [
  { order_id: '197606413', marketplace: 'Amazon', brand: 'Riva', date: '8/18/2025 12:29:24 PM', status: 'Delivering', amount: 864, tax: 43, currency: 'SAR' },
  { order_id: '197606413', marketplace: 'Salla', brand: 'Riva', date: '8/18/2025 12:29:24 PM', status: 'Canceled', amount: 426, tax: 75, currency: 'SAR' },
  { order_id: '197606413', marketplace: 'Zid', brand: 'Riva', date: '8/18/2025 12:29:24 PM', status: 'Under Review', amount: 40, tax: 45, currency: 'SAR' },
  { order_id: '197606413', marketplace: 'Trendyol', brand: 'Riva', date: '8/18/2025 12:29:24 PM', status: 'Payment Pending', amount: 200, tax: 45, currency: 'SAR' },
  { order_id: '197606413', marketplace: 'Amazon', brand: 'Riva', date: '8/18/2025 12:29:24 PM', status: 'In Progress', amount: 184, tax: 577, currency: 'SAR' },
];

function OrderReports({ userData }) {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  
  // State for filters
  const [filters, setFilters] = useState({
    search: "",
    store: "",
    status: "",
    category: "",
    marketplace: "",
    sellerAccount: ""
  });
  
  const [loading, setLoading] = useState(false);

  return (
    <Wrapper isRTL={isRTL}>
      {/* Filters Section */}
      <Row className="">
        <Col span={24}>
          <FilterSection 
            filters={filters}
            setFilters={setFilters}
          />
        </Col>
      </Row>

      {/* Stats Section */}
      <Row style={{ marginTop: '18px' }}>
        <Col span={24}>
          <StatsSection stats={dummyStats} />
        </Col>
      </Row>

      {/* Table Section */}
      <Row style={{ marginTop: '18px' }}>
        <Col span={24}>
          <OrdersTable 
            dataSource={dummyOrders}
            loading={loading}
          />
        </Col>
      </Row>
    </Wrapper>
  );
}

export default OrderReports;
