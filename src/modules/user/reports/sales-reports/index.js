import React, { useState, useEffect } from "react";
import { Wrapper } from "./style";
import { Row, Col, Tabs } from "antd";
import { useTranslation } from "react-i18next";
import { MakeApiCall } from "../../../../apis";
import amazonIcon from "../../../../components/icons/amazon.svg";
import noonIcon from "../../../../components/icons/noon.svg";
import sallaIcon from "../../../../components/icons/salla.svg";
import zidIcon from "../../../../components/icons/zid.svg";
import trendyolIcon from "../../../../components/icons/trendyol.svg";

// Import modular components
import FilterSection from "./components/FilterSection";
import StatsSection from "./components/StatsSection";
import SalesTable from "./components/SalesTable";

function SalesReports({ userData }) {
  const { t, i18n } = useTranslation();
  
  // State for active tab
  const [activeTab, setActiveTab] = useState("product");
  
  // State for filters
  const [filters, setFilters] = useState({
    search: "",
    store: [],
    status: "",
    category: [],
    marketplace: [],
    sellerAccount: []
  });
  
  const [loading, setLoading] = useState(false);
  const [platformLogos, setPlatformLogos] = useState({});
  const [dropdownData, setDropdownData] = useState({
    platforms: [],
    categories: [],
    sellers: [],
    brands: [],
  });
  const [stats, setStats] = useState([]);
  const [sales, setSales] = useState([]);
  const [metaTotals, setMetaTotals] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [sortField, setSortField] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);

  // Fallback local icon mapping
  const localIconMap = {
    'amazon': amazonIcon,
    'noon': noonIcon,
    'salla': sallaIcon,
    'zid': zidIcon,
    'trendyol': trendyolIcon,
  };

  // Marketplace icon mapping function with API + fallback
  const getMarketplaceIcon = (platformName) => {
    if (!platformName || typeof platformName !== 'string') {
      return null;
    }
    
    const normalizedName = platformName.toLowerCase();
    
    // First try API logo
    if (platformLogos[normalizedName]) {
      return platformLogos[normalizedName];
    }
    
    // Fallback to local SVG
    return localIconMap[normalizedName] || null;
  };

  // Helper function to get localized name
  const getLocalizedName = (item) => {
    if (i18n.language === 'ar') {
      return item.name_ar || item.display_name || item.name;
    }
    return item.display_name || item.name;
  };

  // Helper function to get localized category name
  const getCategoryName = (category) => {
    if (i18n.language === 'ar') {
      return category.name_ar || category.name || category.name_en;
    }
    return category.name_en || category.name || category.name_ar;
  };

  // Helper function to get localized brand name
  const getBrandName = (brand) => {
    if (i18n.language === 'ar') {
      return brand.name_ar || brand.name || brand.name_en;
    }
    return brand.name_en || brand.name || brand.name_ar;
  };

  // Transform API summary to stats format
  const transformSummaryToStats = (summary) => {
    if (!summary) return [];
    
    return [
      {
        id: 'top_performer',
        value: summary.top_performer || '-',
        change: null,
        changeType: null,
      },
      {
        id: 'total_revenue',
        value: summary.total_revenue?.toString() || '0',
        currency: 'SAR',
        change: summary.trend?.percentage ? `${summary.trend.percentage}%` : null,
        changeType: summary.trend?.direction === 'up' ? 'positive' : summary.trend?.direction === 'down' ? 'negative' : null,
      },
      {
        id: 'total_net_sale',
        value: summary.total_net_sale?.toString() || '0',
        currency: 'SAR',
        change: summary.trend?.percentage ? `${summary.trend.percentage}%` : null,
        changeType: summary.trend?.direction === 'up' ? 'positive' : summary.trend?.direction === 'down' ? 'negative' : null,
      },
      {
        id: 'total_units_sold',
        value: summary.total_units_sold?.toString() || '0',
        change: summary.trend?.percentage ? `${summary.trend.percentage}%` : null,
        changeType: summary.trend?.direction === 'up' ? 'positive' : summary.trend?.direction === 'down' ? 'negative' : null,
      },
    ];
  };

  // Fetch sales reports data
  const fetchSalesReports = async () => {
    if (!userData?.token) return;
    
    setLoading(true);
    
    try {
      const params = new URLSearchParams({
        page: currentPage,
        limit: pageSize,
      });

      if (filters.search) params.append('search', filters.search);
      if (filters.marketplace && filters.marketplace.length > 0) {
        params.append('marketplaces', filters.marketplace.join(','));
      }
      if (filters.category && filters.category.length > 0) {
        params.append('categories', filters.category.join(','));
      }
      if (filters.brand && filters.brand.length > 0) {
        params.append('brands', filters.brand.join(','));
      }
      
      // Combine store and sellerAccount filters into seller_accounts (comma-separated)
      const sellerAccounts = [...(filters.store || []), ...(filters.sellerAccount || [])].filter(Boolean);
      if (sellerAccounts.length > 0) {
        params.append('seller_accounts', sellerAccounts.join(','));
      }

      // Add sorting parameter
      if (sortField && sortOrder) {
        const sortParam = sortOrder === 'ascend' ? sortField : `-${sortField}`;
        params.append('sort', sortParam);
      }

      // Determine API endpoint based on active tab
      let endpoint = 'sales-reports/products';
      if (activeTab === 'category') {
        endpoint = 'sales-reports/categories';
      } else if (activeTab === 'brand') {
        endpoint = 'sales-reports/brands';
      }

      const response = await MakeApiCall(
        `${endpoint}?${params.toString()}`,
        "get",
        null,
        true,
        {},
        userData?.token
      );

      if (response?.status === true && response?.data) {
        // Transform and set stats
        const transformedStats = transformSummaryToStats(response.data.summary);
        setStats(transformedStats);

        // Set sales data
        setSales(response.data.data || []);

        // Set meta totals
        if (response.data.meta?.totals) {
          setMetaTotals(response.data.meta.totals);
        }

        // Set pagination
        if (response.data.pagination) {
          setTotalCount(response.data.pagination.total || 0);
        }
      } else {
        setStats([]);
        setSales([]);
        setMetaTotals(null);
        setTotalCount(0);
      }
    } catch (error) {
      console.error('Error fetching sales reports:', error);
      setStats([]);
      setSales([]);
      setMetaTotals(null);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  };

  // Fetch platform logos and dropdown data
  useEffect(() => {
    const fetchDropdowns = async () => {
      if (!userData?.token) return;
      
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
          categories: response.categories || [],
          sellers: response.sellers || [],
          brands: response.brands || [],
        };
        setDropdownData(data);
      }
    };

    const fetchPlatformLogos = async () => {
      if (!userData?.token) return;
      
      try {
        const response = await MakeApiCall(
          "marketplaces/get-source-list",
          "get",
          null,
          true,
          {},
          userData?.token
        );

        if (response?.status === true && response?.data?.source_list) {
          const logos = {};
          response.data.source_list.forEach((item) => {
            if (item.logo) {
              const normalizedName = item.source?.toLowerCase();
              logos[normalizedName] = "https://api.sellerhub.loops.sa/" + item.logo;
            }
          });
          setPlatformLogos(logos);
        }
      } catch (error) {
        console.log("Failed to fetch platform logos, using fallbacks");
      }
    };

    if (userData?.token) {
      fetchDropdowns();
      fetchPlatformLogos();
    }
  }, [userData?.token]);

  // Fetch sales reports when filters or pagination changes
  useEffect(() => {
    if (userData?.token) {
      fetchSalesReports();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userData?.token, currentPage, pageSize, filters, sortField, sortOrder, activeTab]);

  // Handle tab change
  const handleTabChange = (key) => {
    setActiveTab(key);
    setCurrentPage(1); // Reset to first page when tab changes
  };

  // Define tab items
  const tabItems = [
    {
      key: "product",
      label: t('salesReports.tabs.product', 'Product'),
    },
    {
      key: "category",
      label: t('salesReports.tabs.category', 'Category'),
    },
    {
      key: "brand",
      label: t('salesReports.tabs.brand', 'Brand'),
    },
  ];

  return (
    <Wrapper>
      {/* Tabs Section */}
      <div style={{ marginBottom: '0px' }}>
        <Col span={24}>
          <Tabs
            activeKey={activeTab}
            onChange={handleTabChange}
            items={tabItems}
            type="card"
          />
        </Col>
      </div>

      {/* Filters Section */}
      <Row className="">
        <Col span={24}>
          <FilterSection 
            filters={filters}
            setFilters={setFilters}
            dropdownData={dropdownData}
            platformLogos={platformLogos}
            getMarketplaceIcon={getMarketplaceIcon}
            getLocalizedName={getLocalizedName}
            getCategoryName={getCategoryName}
            getBrandName={getBrandName}
            activeTab={activeTab}
          />
        </Col>
      </Row>

      {/* Stats Section */}
      {stats && stats.length > 0 && (
        <Row style={{ marginTop: '16px' }}>
          <Col span={24}>
            <StatsSection stats={stats} activeTab={activeTab} />
          </Col>
        </Row>
      )}

      {/* Table Section */}
      <Row style={{ marginTop: '16px' }}>
        <Col span={24}>
          <SalesTable 
            dataSource={sales}
            loading={loading}
            currentPage={currentPage}
            pageSize={pageSize}
            totalCount={totalCount}
            setCurrentPage={setCurrentPage}
            setPageSize={setPageSize}
            sortField={sortField}
            sortOrder={sortOrder}
            setSortField={setSortField}
            setSortOrder={setSortOrder}
            activeTab={activeTab}
            metaTotals={metaTotals}
          />
        </Col>
      </Row>
    </Wrapper>
  );
}

export default SalesReports;
