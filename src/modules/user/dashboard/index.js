import React, { useState, useEffect } from "react";
import { Wrapper } from "./style";
import { Row, Col, Spin } from "antd";
import { useTranslation } from "react-i18next";
import { MakeApiCall } from "../../../apis";
import dayjs from "dayjs";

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

function NewDashboard({ userData }) {
  const { t } = useTranslation();
  
  // State for filters
  const [filters, setFilters] = useState({
    platforms: "salla,zid",
    marketplaces: "1,2",
    start_date: dayjs().subtract(30, 'days').format('YYYY-MM-DD'),
    end_date: dayjs().format('YYYY-MM-DD')
  });
  
  // State for data
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch dashboard data
  useEffect(() => {
    fetchDashboardData();
  }, [filters]);

  const fetchDashboardData = async () => {
    console.log('fetchDashboardData called');
    console.log('userData from Redux:', userData);
    
    if (!userData?.token) {
      console.error('No token found in Redux userData');
      setLoading(false);
      return;
    }
    
    setLoading(true);
    try {
      const token = userData.token;
      console.log('token:', token);
      
      // Build query string from filters
      const queryParams = new URLSearchParams(filters).toString();
      const url = `seller-hub/dashboard?${queryParams}`;
      console.log('Calling API:', url);
      
      const response = await MakeApiCall(
        url,
        'GET',
        null,
        true, // withBearer
        {},
        token
      );
      
      console.log('API Response:', response);
      
      if (response?.status && response?.data?.dashboard) {
        setDashboardData(response.data.dashboard);
      } else {
        console.error('Invalid response:', response);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <Spin size="large" />
      </div>
    );
  }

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
          <SalesByCategoryChart data={dashboardData?.charts?.sales_by_category} />
        </Col>
      </Row>
    </Wrapper>
  );
}

export default NewDashboard;