import React, { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import {
  Card,
  Space,
  List,
  Typography,
  Tag,
  Row,
  Col,
  Drawer,
  Descriptions,
  Badge,
  Flex,
  Button,
  Tabs,
  message,
  Spin,
  DatePicker,
  Input,
  Select,
} from "antd";
import {
  ClockCircleOutlined,
  UserOutlined,
  InboxOutlined,
  SyncOutlined,
  CheckCircleOutlined,
  ShoppingOutlined,
  CloseCircleOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import TabPane from "antd/es/tabs/TabPane";
import dayjs from "dayjs";
import { MakeApiCall } from "../../../../apis";
import { ConvertParams, rangePresets } from "../../../../config";
import LoadingSkeleton from "./lib/loading-cards";
import ShipmentDetailDrawer from "./lib/shipment-detail-drawer";
import ShipmentCard from "./lib/shipment-card";

const { Text, Title } = Typography;

const StyledCard = styled(Card)`
  height: 100%;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);

  .ant-card-head {
    border-bottom: none;
    padding: 16px 24px;

    .ant-card-head-title {
      padding: 0;
    }
  }

  .ant-card-body {
    padding: 0 16px 16px;
  }
`;

const OrderItem = styled(List.Item)`
  border: 1px solid #f0f0f0;
  border-radius: 10px;
  margin-block-end: 12px;
  cursor: pointer;
  transition: all 0.2s;
  background: white;
  padding: 0;
  overflow: hidden;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  }

  &:last-child {
    margin-block-end: 0;
  }
`;

const OrderContent = styled.div`
  padding-inline: 16px;
  width: 100%;
`;

const InfoRow = styled(Space)`
  color: #666;
  font-size: 14px;
`;

const StatusBadge = styled(Badge)`
  .ant-badge-count {
    background: ${(props) => props.$color};
    font-weight: normal;
    font-size: 14px;
    padding: 0 8px;
    border-radius: 4px;
    box-shadow: none;
  }
`;

const CardTitle = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;

  .title-icon {
    font-size: 20px;
    color: ${(props) => props.$color};
  }

  .title-text {
    font-size: 16px;
    font-weight: 600;
    margin: 0;
  }
`;

const StyledTag = styled(Tag)`
  border-radius: 4px;
  padding: 4px 8px;
  margin: 0;
  border: none;
  background: ${(props) => `${props.$color}15`};
  color: ${(props) => props.$color};
`;

const DrawerHeader = styled.div`
  display: flex;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #f0f2f5;
  background: #fff;
  position: sticky;
  top: 0;
  z-index: 1;
`;

const DrawerTitle = styled.div`
  flex: 1;
  font-size: 16px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ItemList = styled.div`
  padding: 20px;
`;

const ItemRow = styled.div`
  display: flex;
  align-items: flex-start;
  padding: 16px;
  border: 1px solid #f0f2f5;
  border-radius: 8px;
  margin-block-end: 16px;
  transition: all 0.3s;

  &:hover {
    background: #f9fafb;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  }
`;

const ProductImage = styled.img`
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 8px;
  margin-inline-end: 16px;
`;

const ProductInfo = styled.div`
  flex: 1;
`;

const ProductName = styled.div`
  font-weight: 600;
  margin-block-end: 8px;
`;

const ProductSKU = styled.div`
  color: #666;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 4px;
`;

const DetailsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-block-start: 12px;
  background: #f9fafb;
  padding: 12px;
  border-radius: 6px;
`;

const DetailItem = styled.div`
  div:first-child {
    color: #666;
    font-size: 12px;
    margin-block-end: 4px;
  }
  strong {
    font-size: 13px;
  }
`;

const ShippingInfo = styled.div`
  padding: 20px;
  background: #f9fafb;
  margin: 20px;
  border-radius: 8px;
`;

const AddressBlock = styled.div`
  margin-block-end: 16px;
  padding: 12px;
  background: white;
  border-radius: 6px;
  border: 1px solid #f0f2f5;

  &:last-child {
    margin-block-end: 0;
  }
`;

const StepBlock = styled.div`
  padding: 20px;
  background: white;
  margin: 0 20px 16px;
  border-radius: 8px;
  border: 1px solid #f0f2f5;
`;

const StepHeader = styled.div`
  display: flex;
  align-items: center;
  margin-block-end: 16px;
`;

const StepIcon = styled.div`
  width: 28px;
  height: 28px;
  background: #f0f2f5;
  border-radius: 50%;
  margin-inline-end: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
`;

const BoxInfo = styled.div`
  border: 1px solid #f0f2f5;
  padding: 16px;
  border-radius: 8px;
  display: flex;
  align-items: flex-start;
  margin-block-start: 16px;
  background: #f9fafb;
`;

const BoxIcon = styled.div`
  margin-inline-end: 16px;
  color: #666;
  font-size: 24px;
`;

const ScrollableContent = styled.div`
  height: 600px;
  overflow-y: auto;
  padding: 16px;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: #f1f1f1;
  }

  &::-webkit-scrollbar-thumb {
    background: #888;
    border-radius: 3px;
  }
`;

const statusSections = [
  {
    title: "Received",
    icon: <InboxOutlined />,
    color: "#1890ff",
    orders: [
      {
        id: "FBA18BLJSR2C",
        date: "2025-01-02",
        quantity: 5,
        client: "John Doe",
        email: "john@example.com",
        phone: "+1 234-567-8901",
        address: "123 Main St, City",
        notes: "Urgent delivery requested",
      },
      {
        id: "FBA18BLMRSY9",
        date: "2025-01-03",
        quantity: 3,
        client: "Jane Smith",
        email: "jane@example.com",
        phone: "+1 234-567-8902",
        address: "456 Oak St, City",
        notes: "Call before delivery",
      },
    ],
  },
  {
    title: "Active",
    icon: <SyncOutlined />,
    color: "#52c41a",
    orders: [
      {
        id: "FBA18BLMRSY9",
        date: "2025-01-01",
        quantity: 2,
        client: "Alice Brown",
        email: "alice@example.com",
        phone: "+1 234-567-8903",
        address: "789 Pine St, City",
        notes: "No notes",
      },
      {
        id: "FBA18BLJSR2C",
        date: "2025-01-02",
        quantity: 4,
        client: "Bob Wilson",
        email: "bob@example.com",
        phone: "+1 234-567-8904",
        address: "321 Elm St, City",
        notes: "Fragile items",
      },
      {
        id: "FBA18BLMRSY9",
        date: "2025-01-03",
        quantity: 1,
        client: "Carol White",
        email: "carol@example.com",
        phone: "+1 234-567-8905",
        address: "654 Maple St, City",
        notes: "Leave at reception",
      },
    ],
  },
  {
    title: "Delivered",
    icon: <CheckCircleOutlined />,
    color: "#073b4c",
    orders: [
      {
        id: "FBA18BLJSR2C",
        date: "2025-01-01",
        quantity: 3,
        client: "David Clark",
        email: "david@example.com",
        phone: "+1 234-567-8906",
        address: "987 Cedar St, City",
        notes: "Delivered to side door",
      },
      {
        id: "FBA18L33HYQ",
        date: "2025-01-02",
        quantity: 2,
        client: "Eva Green",
        email: "eva@example.com",
        phone: "+1 234-567-8907",
        address: "147 Birch St, City",
        notes: "No notes",
      },
    ],
  },
];

const shipmentDetails = {
  FBA18BLJSR2C: {
    source: [
      {
        sku: "BSG-B072LJBY88-01120-FBA-NEW",
        name: "Super-Kleer KC Beer and Wine Clarifier",
        upc: "N/A",
        uom: "N/A",
      },
      {
        sku: "TNF-B08J6297DQ-03743-FBA-NEW",
        name: "Certified 100% Organic Black Beluga Lentils",
        upc: "683385100417",
        uom: "N/A",
      },
      {
        sku: "UNK-B0CHB8SR62-00000-FBA-NEW",
        name: "Curl Factory 8Pcs Hair Care Kit, Ultra A",
        upc: "N/A",
        uom: "N/A",
      },
    ],
    skus: 3,
    units: 3,
    shipFrom: "560 SE 4th Ave, Suite 525, Hillsboro, OR 97123 US",
    shipTo: "965 GLENN FOX RD, NEW STANTON, PA 15672-9703, US",
  },
};

const transformOrdersData = (apiOrders) => {
  // Define status configurations with the three required statuses
  const statusConfig = {
    Shipped: {
      title: "Shipped",
      icon: <SyncOutlined />,
      color: "#52c41a",
    },
    Cancelled: {
      title: "Cancelled",
      icon: <CloseCircleOutlined />,
      color: "#ff4d4f",
    },
    Pending: {
      title: "Pending",
      icon: <InboxOutlined />,
      color: "#1890ff",
    },
  };

  // Initialize status sections
  const statusSections = Object.values(statusConfig).map((config) => ({
    ...config,
    orders: [],
  }));

  // Process each order
  apiOrders.forEach((order) => {
    const transformedOrder = {
      id: order.amazon_order_id,
      date: order.purchase_date_n,
      quantity: order.quantity,
      client: order.ship_city + ", " + order.ship_state,
      email: "", // Placeholder if needed
      phone: "", // Placeholder if needed
      address: `${order.ship_city}, ${order.ship_state}, ${order.ship_postal_code}, ${order.ship_country}`,
      notes: `Product: ${order.product_name}\nSKU: ${order.sku}`,
      additionalInfo: {
        price: `${order.currency} ${order.item_price}`,
        marketplace: order.marketplace,
        salesChannel: order.sales_channel,
        fulfillmentChannel: order.fulfillment_channel,
        lastUpdated: new Date(order.last_updated_date).toLocaleDateString(),
      },
    };

    // Find the matching section based on order_status
    const targetSection = statusSections.find(
      (section) => section.title === order.order_status
    );

    // Add to appropriate section if found, otherwise skip
    if (targetSection) {
      targetSection.orders.push(transformedOrder);
    }
  });

  // Return only sections that have orders
  return statusSections;
};

const formatAPIData = (apiData) => {
  const statusConfigs = {
    received: {
      title: "Received",
      color: "#22c55e",
      icon: <ShoppingOutlined />,
    },
    active: {
      title: "Active",
      color: "#3b82f6",
      icon: <ShoppingOutlined />,
    },
    delivered: {
      title: "Delivered",
      color: "#a855f7",
      icon: <ShoppingOutlined />,
    },
  };

  return apiData.map((section) => ({
    title: statusConfigs[section.shipment_status].title,
    color: statusConfigs[section.shipment_status].color,
    icon: statusConfigs[section.shipment_status].icon,
    orders: section.shipments.map((shipment) => ({
      id: shipment.shipment_id,
      date: new Date(shipment.event_date).toLocaleDateString(),
      quantity: shipment.total_items,
      client: shipment.name,
    })),
  }));
};

const OrderSummery = ({ userData }) => {
  const { t, i18n } = useTranslation();
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedShipmentId, setSelectedShipmentId] = useState(null);

  const [marketplace, setMarketplace] = useState([]);
  const [platformList, setPlatformList] = useState([]);
  const [platformLogos, setPlatformLogos] = useState({});

  const [totalPage, setTotalPage] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [filterData, setFilterData] = useState({
    start_date: dayjs().subtract(30, "day").format("YYYY-MM-DD"),
    end_date: dayjs().format("YYYY-MM-DD"),
  });

  const [activeStatusPage, setActiveStatusPage] = useState(0);
  const [receivedStatusPage, setReceivedStatusPage] = useState(0);
  const [deliverdStatusPage, setDeliverdStatusPage] = useState(0);

  const [activeStatusPerPage, setActiveStatusPerPage] = useState(10);
  const [receivedStatusPerPage, setReceivedStatusPerPage] = useState(10);
  const [deliverdStatusPerPage, setDeliverdStatusPerPage] = useState(10);

  const [activeStatusTotalCount, setActiveStatusTotalCount] = useState(0);
  const [receivedStatusTotalCount, setReceivedStatusTotalCount] = useState(0);
  const [deliverdStatusTotalCount, setDeliverdStatusTotalCount] = useState(0);

  const [activeShipmentLoading, setActiveShipmentLoading] = useState(false);
  const [activeShipmentData, setActiveShipmentData] = useState([]);

  const [receivedShipmentLoading, setReceivedShipmentLoading] = useState(false);
  const [receivedShipmentData, setReceivedShipmentData] = useState([]);

  const [deliverdShipmentLoading, setDeliverdShipmentLoading] = useState(false);
  const [deliverdShipmentData, setDeliverdShipmentData] = useState([]);

  // Loading more states for pagination
  const [loadingMoreStates, setLoadingMoreStates] = useState({
    received: false,
    active: false,
    delivered: false,
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [debounceSearchTerm, setDebounceSearchTerm] = useState(searchTerm);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebounceSearchTerm(searchTerm);
    }, 700);

    return () => {
      clearTimeout(handler);
    };
  }, [searchTerm]);

  useEffect(() => {
    fetchPlatforms();
    fetchPlatformLogos();
  }, []);

  useEffect(() => {
    getActiveShipmentList({
      page: activeStatusPage,
      per_page: activeStatusPerPage,
      start_date: filterData?.start_date,
      end_date: filterData?.end_date,
      source: marketplace && marketplace.length > 0 ? marketplace.join(',') : userData?.source,
      seller_type: userData?.seller_type,
      shipment_type: "active",
      search_key: debounceSearchTerm,
    });
  }, [
    filterData,
    activeStatusPerPage,
    debounceSearchTerm,
    userData?.marketplace_id,
    userData?.seller_type,
    userData?.source,
    marketplace,
  ]);

  useEffect(() => {
    getReceivedShipmentList({
      page: receivedStatusPage,
      per_page: receivedStatusPerPage,
      start_date: filterData?.start_date,
      end_date: filterData?.end_date,
      source: marketplace && marketplace.length > 0 ? marketplace.join(',') : userData?.source,
      seller_type: userData?.seller_type,
      shipment_type: "received",
      search_key: debounceSearchTerm,
    });
  }, [
    filterData,
    receivedStatusPerPage,
    debounceSearchTerm,
    userData?.marketplace_id,
    userData?.seller_type,
    userData?.source,
    marketplace,
  ]);

  useEffect(() => {
    getDeliverdShipmentList({
      page: deliverdStatusPage,
      per_page: deliverdStatusPerPage,
      start_date: filterData?.start_date,
      end_date: filterData?.end_date,
      marketplace_id: userData?.marketplace_id,
      source: marketplace && marketplace.length > 0 ? marketplace.join(',') : userData?.source,
      seller_type: userData?.seller_type,
      shipment_type: "delivered",
      search_key: debounceSearchTerm,
    });
  }, [
    filterData,
    deliverdStatusPerPage,
    debounceSearchTerm,
    userData?.marketplace_id,
    userData?.seller_type,
    userData?.source,
    marketplace,
  ]);

  const fetchPlatforms = async () => {
    if (!userData?.token) return;
    
    const response = await MakeApiCall(
      "dropdowns/all",
      "get",
      null,
      true,
      {},
      userData?.token
    );

    if (response && response.platforms) {
      setPlatformList(response.platforms || []);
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

  const getMarketplaceIcon = (platformName) => {
    if (!platformName || typeof platformName !== 'string') {
      return null;
    }
    
    const normalizedName = platformName.toLowerCase();
    return platformLogos[normalizedName] || null;
  };

  const getLocalizedPlatformName = (platform) => {
    if (i18n.language === 'ar') {
      return platform.name_ar || platform.display_name || platform.name;
    }
    return platform.display_name || platform.name;
  };

  const getActiveShipmentList = async (data) => {
    if (!activeShipmentData?.length > 0) {
      setActiveShipmentLoading(true);
    }

    const response = await MakeApiCall(
      `get-shipments-summary${ConvertParams(data)}`,
      "get",
      null,
      true,
      {},
      userData?.token
    );
    if (response?.status === true) {
      setActiveShipmentData(response?.data?.[0] || []);
      setActiveStatusTotalCount(
        response?.data?.[0]?.pagination?.totalCount || 0
      );
    } else {
      setActiveShipmentData([]);
      message.warning(response?.message);
    }
    setActiveShipmentLoading(false);
    setLoadingMoreStates((prev) => ({ ...prev, active: false }));
  };

  const getDeliverdShipmentList = async (data) => {
    if (deliverdStatusPerPage <= 10) {
      setDeliverdShipmentLoading(true);
    }

    const response = await MakeApiCall(
      `get-shipments-summary${ConvertParams(data)}`,
      "get",
      null,
      true,
      {},
      userData?.token
    );
    if (response?.status === true) {
      setDeliverdShipmentData(response?.data?.[0] || []);
      setDeliverdStatusTotalCount(
        response?.data?.[0]?.pagination?.totalCount || 0
      );
    } else {
      setDeliverdShipmentData([]);
      message.warning(response?.message);
    }
    setDeliverdShipmentLoading(false);
    setLoadingMoreStates((prev) => ({ ...prev, delivered: false }));
  };

  const getReceivedShipmentList = async (data) => {
    if (!receivedShipmentData?.length > 0) {
      setReceivedShipmentLoading(true);
    }
    const response = await MakeApiCall(
      `get-shipments-summary${ConvertParams(data)}`,
      "get",
      null,
      true,
      {},
      userData?.token
    );
    if (response?.status === true) {
      setReceivedShipmentData(response?.data?.[0] || []);
      setReceivedStatusTotalCount(
        response?.data?.[0]?.pagination?.totalCount || 0
      );
    } else {
      setReceivedShipmentData([]);
      message.warning(response?.message);
    }
    setReceivedShipmentLoading(false);
    setLoadingMoreStates((prev) => ({ ...prev, received: false }));
  };

  const handleScroll = (status) => (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    const bottom = Math.abs(scrollHeight - (scrollTop + clientHeight)) < 1.5;

    const canLoadMore = (status) => {
      switch (status) {
        case "active":
          return activeShipmentData?.shipments?.length < activeStatusTotalCount;
        case "received":
          return (
            receivedShipmentData?.shipments?.length < receivedStatusTotalCount
          );
        case "delivered":
          return (
            deliverdShipmentData?.shipments?.length < deliverdStatusTotalCount
          );
        default:
          return false;
      }
    };

    // Check if we've scrolled to the bottom and can load more
    if (bottom && !loadingMoreStates[status] && canLoadMore(status)) {
      // Set loading more state for this status
      setLoadingMoreStates((prev) => ({ ...prev, [status]: true }));

      switch (status) {
        case "active":
          setActiveStatusPage((prev) => prev);
          setActiveStatusPerPage((prev) => prev + 10);
          break;
        case "received":
          setReceivedStatusPage((prev) => prev);
          setReceivedStatusPerPage((prev) => prev + 10);
          break;
        case "delivered":
          setDeliverdStatusPage((prev) => prev);
          setDeliverdStatusPerPage((prev) => prev + 10);
          break;
        default:
          break;
      }
    }
  };

  // const handleScroll = useCallback((e, status) => {
  //   const { scrollTop, clientHeight, scrollHeight } = e.target;
  //   // Check if we've scrolled to the bottom (with a small threshold)
  //   if (scrollHeight - scrollTop <= clientHeight + 50) {
  //     console.log("reached bottom");
  //   }
  // }, []);

  const handleShipmentIdClick = (shipmentId) => {
    console.log(shipmentId, "shipmentId");
    setSelectedShipmentId(shipmentId);
    setDrawerOpen(true);
  };

  return (
    <>
      <Card
        style={{ width: "100%" }}
        title={t('orderSummary.shipmentList', 'Shipment List')}
        extra={
          <>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "16px",
                flexWrap: "wrap",
              }}
            >
              <Select
                mode="multiple"
                placeholder={t('orderReports.filters.marketplace', 'Marketplace')}
                value={marketplace}
                onChange={(value) => {
                  setMarketplace(value);
                }}
                allowClear
                style={{ width: 250 }}
              >
                {platformList.map((platform) => {
                  const platformName = getLocalizedPlatformName(platform);
                  const iconSrc = getMarketplaceIcon(platform.name || platform.display_name);
                  return (
                    <Select.Option key={platform.id} value={platform.name || platform.display_name}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        {iconSrc && <img src={iconSrc} alt={platformName} style={{ width: 25, display: "contain" }} />}
                        <span>{platformName}</span>
                      </div>
                    </Select.Option>
                  );
                })}
              </Select>

              <Input
                placeholder={t('orderSummary.searchPlaceholder', 'Search...')}
                suffix={<SearchOutlined />}
                style={{ width: 250 }}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                }}
              />

              <DatePicker.RangePicker
                style={{ width: "230px" }}
                presets={rangePresets}
                value={[
                  dayjs(filterData?.start_date),
                  dayjs(filterData?.end_date),
                ]}
                onChange={(date, dateString) => {
                  setFilterData((prev) => ({
                    ...prev,
                    start_date: date
                      ? dateString[0]
                      : dayjs().subtract(30, "day").format("YYYY-MM-DD"),
                    end_date: date
                      ? dateString[1]
                      : dayjs().format("YYYY-MM-DD"),
                  }));
                  setActiveStatusPerPage(10);
                  setReceivedStatusPerPage(10);
                  setDeliverdStatusPerPage(10);
                }}
              />
            </div>
          </>
        }
      >
        <Row gutter={[24, 24]}>
          <ShipmentCard
            status="received"
            data={receivedShipmentData}
            loadingMore={loadingMoreStates.received}
            loading={receivedShipmentLoading}
            onShipmentClick={handleShipmentIdClick}
            onScroll={handleScroll("received")}
            totalCount={receivedStatusTotalCount}
          />

          <ShipmentCard
            status="active"
            data={activeShipmentData}
            loadingMore={loadingMoreStates.active}
            loading={activeShipmentLoading}
            onShipmentClick={handleShipmentIdClick}
            onScroll={handleScroll("active")}
            totalCount={activeStatusTotalCount}
          />

          <ShipmentCard
            status="delivered"
            data={deliverdShipmentData}
            loadingMore={loadingMoreStates.delivered}
            loading={deliverdShipmentLoading}
            onShipmentClick={handleShipmentIdClick}
            onScroll={handleScroll("delivered")}
            totalCount={deliverdStatusTotalCount}
          />
        </Row>
      </Card>

      <ShipmentDetailDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        shipmentId={selectedShipmentId}
        userData={userData}
      />
    </>
  );
};

export default OrderSummery;
