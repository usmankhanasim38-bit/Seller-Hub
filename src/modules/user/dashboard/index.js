import React from "react";
import { Wrapper } from "./style";
import { Row, Col } from "antd";
import { useTranslation } from "react-i18next";

// Import modular components
import FilterSection from "./components/FilterSection";
import StatsSection from "./components/StatsSection";
import TrendingSalesChart from "./components/TrendingSalesChart";
import PlatformsStatusChart from "./components/PlatformsStatusChart";
import TopSellingCategoryTable from "./components/TopSellingCategoryTable";
import TopSellingProductTable from "./components/TopSellingProductTable";
import SalesByCategoryChart from "./components/SalesByCategoryChart";

// Import data
import { dummyStats, topSellingProducts, topCategories } from "./data/dashboardData";

function NewDashboard() {
  const { t } = useTranslation();

  return (
    <Wrapper>
      {/* 1. Filters Section */}
      <FilterSection />

      {/* 2. Stats Section */}
      <StatsSection stats={dummyStats} />

      {/* 3. Middle Row: Charts & Small Table */}
      <Row gutter={[10, 10]} className="" style={{marginBottom: '12px'}}>
        <Col xs={24} lg={8}>
          <TrendingSalesChart />
        </Col>
        
        <Col xs={24} lg={8}>
          <PlatformsStatusChart />
        </Col>

        <Col xs={24} lg={8}>
          <TopSellingCategoryTable dataSource={topCategories} />
        </Col>
      </Row>

      {/* 4. Bottom Row: Products & Category Breakdown */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <TopSellingProductTable dataSource={topSellingProducts} />
        </Col>

        <Col xs={24} lg={12}>
          <SalesByCategoryChart />
        </Col>
      </Row>
    </Wrapper>
  );
}

export default NewDashboard;