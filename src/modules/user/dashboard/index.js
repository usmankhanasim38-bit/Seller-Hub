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


function NewDashboard({ userData }) {
  const { t } = useTranslation();
  
  // State for filters
  const [filters, setFilters] = useState({
    marketplaces: "",
    sellers: "",
    start_date: null,
    end_date: null
  });
  
  // State for dropdown options
  const [dropdownData, setDropdownData] = useState({
    platforms: [],
    marketplaces: [],
    sellers: [],
  });
  const [loadingDropdowns, setLoadingDropdowns] = useState(false);
  
  // State for data
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);

  // Fetch dropdown options on mount
  useEffect(() => {
    const fetchDropdowns = async () => {
      if (!userData?.token) {
        return;
      }
      
      setLoadingDropdowns(true);
      try {
        const response = await MakeApiCall(
          "dropdowns/all",
          "get",
          null,
          true,
          {},
          userData?.token
        );

        if (response) {
          const data = {
            platforms: response.platforms || [],
            marketplaces: response.platforms || [],
            sellers: response.sellers || [],
          };
          setDropdownData(data);
        }
      } catch (error) {
        // Error fetching dropdowns
      } finally {
        setLoadingDropdowns(false);
      }
    };

    fetchDropdowns();
  }, [userData?.token]);

  // Fetch dashboard data whenever filters change
  useEffect(() => {
    fetchDashboardData();
  }, [filters]);

  const fetchDashboardData = async () => {
    if (!userData?.token) {
      setLoading(false);
      return;
    }
    
    setLoading(true);
    try {
      const token = userData.token;
      
      // Build query string from filters - only include non-empty values
      const params = new URLSearchParams();
      if (filters.marketplaces) params.append('marketplaces', filters.marketplaces);
      if (filters.sellers) params.append('sellers', filters.sellers);
      if (filters.start_date) params.append('start_date', filters.start_date);
      if (filters.end_date) params.append('end_date', filters.end_date);
      
      const queryString = params.toString();
      const url = queryString ? `seller-hub/dashboard?${queryString}` : 'seller-hub/dashboard';
      
      const response = await MakeApiCall(
        url,
        'GET',
        null,
        true, // withBearer
        {},
        token
      );
      
      if (response?.status && response?.data?.dashboard) {
        setDashboardData(response.data.dashboard);
      }
    } catch (error) {
      // Error fetching dashboard data
    } finally {
      setLoading(false);
      setInitialLoad(false);
    }
  };

  if (initialLoad) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <Wrapper style={{ position: 'relative', opacity: loading ? 0.6 : 1, pointerEvents: loading ? 'none' : 'auto', transition: 'opacity 0.2s', fontFamily: 'Inter, sans-serif' }}>
      {loading && (
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 999 }}>
          <Spin size="large" />
        </div>
      )}
      
      {/* 1. Filters Section */}
      <FilterSection 
        filters={filters}
        setFilters={setFilters}
        dropdownData={dropdownData}
        loading={loadingDropdowns}
        userData={userData}
      />

      {/* 2. Stats Section */}
      <StatsSection stats={dashboardData?.summary_cards || []} />

      {/* 3. Middle Row: Charts & Small Table */}
      <Row gutter={[10, 10]} className="middle-row" style={{marginBottom: '12px'}}>
        <Col xs={24} lg={8}>
          <TrendingSalesChart data={dashboardData?.charts?.trending_sales} />
        </Col>
        
        <Col xs={24} lg={8}>
          <PlatformsStatusChart data={dashboardData?.charts?.platforms_status} />
        </Col>

        <Col xs={24} lg={8}>
          <TopSellingCategoryTable dataSource={dashboardData?.tables?.top_selling_categories?.data || []} />
        </Col>
      </Row>

      {/* 4. Bottom Row: Products & Category Breakdown */}
      <Row gutter={[16, 16]} className="bottom-row">
        <Col xs={24} lg={12}>
          <TopSellingProductTable dataSource={dashboardData?.tables?.top_selling_products?.data || []} />
        </Col>

        <Col xs={24} lg={12}>
          <SalesByCategoryChart data={dashboardData?.charts?.sales_by_category} />
        </Col>
      </Row>
    </Wrapper>
  );
}

export default NewDashboard;