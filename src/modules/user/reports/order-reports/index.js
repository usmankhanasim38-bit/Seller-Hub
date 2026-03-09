import React, { useState, useEffect } from "react";
import { Wrapper } from "./style";
import { Row, Col } from "antd";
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
import OrdersTable from "./components/OrdersTable";

function OrderReports({ userData }) {
  const { t, i18n } = useTranslation();
  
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
  });
  const [stats, setStats] = useState([]);
  const [orders, setOrders] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [sortField, setSortField] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);
  const [orderStatus, setOrderStatus] = useState([]);
  const [rawOrderStatuses, setRawOrderStatuses] = useState([]);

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

  // Transform API summary to stats format
  const transformSummaryToStats = (summary) => {
    if (!summary) return [];
    
    return [
      {
        id: 'total_orders',
        value: summary.total_count?.count?.toString() || '0',
        change: summary.total_count?.percentage ? `${summary.total_count.percentage}%` : null,
        changeType: summary.total_count?.direction === 'up' ? 'positive' : summary.total_count?.direction === 'down' ? 'negative' : null,
      },
      {
        id: 'completed_orders',
        value: summary.completed?.count?.toString() || '0',
        change: summary.completed?.percentage ? `${summary.completed.percentage}%` : null,
        changeType: summary.completed?.direction === 'up' ? 'positive' : summary.completed?.direction === 'down' ? 'negative' : null,
      },
      {
        id: 'cancelled_orders',
        value: summary.cancelled?.count?.toString() || '0',
        change: summary.cancelled?.percentage ? `${summary.cancelled.percentage}%` : null,
        changeType: summary.cancelled?.direction === 'up' ? 'negative' : summary.cancelled?.direction === 'down' ? 'positive' : null,
      },
      {
        id: 'rejected_orders',
        value: summary.rejected?.count?.toString() || '0',
        change: summary.rejected?.percentage ? `${summary.rejected.percentage}%` : null,
        changeType: summary.rejected?.direction === 'up' ? 'negative' : summary.rejected?.direction === 'down' ? 'positive' : null,
      },
      {
        id: 'timeout_orders',
        value: summary.timeout?.count?.toString() || '0',
        change: summary.timeout?.percentage ? `${summary.timeout.percentage}%` : null,
        changeType: summary.timeout?.direction === 'up' ? 'negative' : summary.timeout?.direction === 'down' ? 'positive' : null,
      },
    ];
  };

  // Fetch order reports data
  const fetchOrderReports = async () => {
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
      if (filters.status) params.append('status', filters.status);
      if (filters.category && filters.category.length > 0) {
        params.append('category_ids', filters.category.join(','));
      }
      
      // Combine store and sellerAccount filters into store_ids (comma-separated)
      const storeIds = [...(filters.store || []), ...(filters.sellerAccount || [])].filter(Boolean);
      if (storeIds.length > 0) {
        params.append('store_ids', storeIds.join(','));
      }

      // Add sorting parameter
      if (sortField && sortOrder) {
        const sortParam = sortOrder === 'ascend' ? sortField : `-${sortField}`;
        params.append('sort', sortParam);
      }

      const response = await MakeApiCall(
        `reports/orders?${params.toString()}`,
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

        // Set orders data
        setOrders(response.data.data || []);

        // Set pagination
        if (response.data.pagination) {
          setTotalCount(response.data.pagination.total || 0);
        }
      } else {
        setStats([]);
        setOrders([]);
        setTotalCount(0);
      }
    } catch (error) {
      console.error('Error fetching order reports:', error);
      setStats([]);
      setOrders([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  };

  // Fetch order status list and dropdown data
  useEffect(() => {
    const getOrderStatus = async () => {
      if (!userData?.token) return;
      
      const response = await MakeApiCall(
        `list-order-status`,
        "get",
        null,
        true,
        {},
        userData?.token
      );

      if (response?.status === true) {
        setRawOrderStatuses(response?.data || []);
      } else {
        setRawOrderStatuses([]);
      }
    };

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
              logos[normalizedName] = item.logo;
            }
          });
          setPlatformLogos(logos);
        }
      } catch (error) {
        console.log("Failed to fetch platform logos, using fallbacks");
      }
    };

    if (userData?.token) {
      getOrderStatus();
      fetchDropdowns();
      fetchPlatformLogos();
    }
  }, [userData?.token]);

  // Transform raw statuses to translated options when language changes
  useEffect(() => {
    if (rawOrderStatuses.length > 0) {
      setOrderStatus(
        rawOrderStatuses.map((item) => ({
          label: t(`orderList.statuses.${item}`, item),
          value: item,
        }))
      );
    }
  }, [rawOrderStatuses, i18n.language, t]);

  // Fetch order reports when filters or pagination changes
  useEffect(() => {
    if (userData?.token) {
      fetchOrderReports();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userData?.token, currentPage, pageSize, filters, sortField, sortOrder]);

  return (
    <Wrapper>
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
            orderStatus={orderStatus}
          />
        </Col>
      </Row>

      {/* Stats Section */}
      <Row style={{ marginTop: '16px' }}>
        <Col span={24}>
          <StatsSection stats={stats} />
        </Col>
      </Row>

      {/* Table Section */}
      <Row style={{ marginTop: '16px' }}>
        <Col span={24}>
          <OrdersTable 
            dataSource={orders}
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
          />
        </Col>
      </Row>
    </Wrapper>
  );
}

export default OrderReports;
