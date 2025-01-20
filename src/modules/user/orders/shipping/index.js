import React, { useCallback, useEffect, useState } from "react";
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
} from "antd";
import {
  ClockCircleOutlined,
  UserOutlined,
  InboxOutlined,
  SyncOutlined,
  CheckCircleOutlined,
  ShoppingOutlined,
  NumberOutlined,
  MailOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  CloseOutlined,
  BoxPlotOutlined,
  TruckOutlined,
  BarcodeOutlined,
  TagOutlined,
  ClockCircleFilled,
  ExclamationCircleOutlined,
  InfoCircleOutlined,
  FileOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";
import TabPane from "antd/es/tabs/TabPane";
import dayjs from "dayjs";
import { MakeApiCall } from "../../../../apis";
import { ConvertParams } from "../../../../config";
import LoadingSkeleton from "./lib/loading-cards";
import ShipmentDetailDrawer from "./lib/shipment-detail-drawer";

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
  margin-bottom: 12px;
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
    margin-bottom: 0;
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
  margin-bottom: 16px;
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
  margin-right: 16px;
`;

const ProductInfo = styled.div`
  flex: 1;
`;

const ProductName = styled.div`
  font-weight: 600;
  margin-bottom: 8px;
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
  margin-top: 12px;
  background: #f9fafb;
  padding: 12px;
  border-radius: 6px;
`;

const DetailItem = styled.div`
  div:first-child {
    color: #666;
    font-size: 12px;
    margin-bottom: 4px;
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
  margin-bottom: 16px;
  padding: 12px;
  background: white;
  border-radius: 6px;
  border: 1px solid #f0f2f5;

  &:last-child {
    margin-bottom: 0;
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
  margin-bottom: 16px;
`;

const StepIcon = styled.div`
  width: 28px;
  height: 28px;
  background: #f0f2f5;
  border-radius: 50%;
  margin-right: 12px;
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
  margin-top: 16px;
  background: #f9fafb;
`;

const BoxIcon = styled.div`
  margin-right: 16px;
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

const Shipping = ({ userData }) => {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedShipmentId, setSelectedShipmentId] = useState(null);

  const [totalPage, setTotalPage] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [filterData, setFilterData] = useState({
    start_date: dayjs().subtract(30, "day").format("YYYY-MM-DD"),
    end_date: dayjs().format("YYYY-MM-DD"),
    marketplace_id: userData?.marketplace_id,
    seller_type: userData?.seller_type,
  });

  const [activeStatusPage, setActiveStatusPage] = useState(0);
  const [receivedStatusPage, setReceivedStatusPage] = useState(0);
  const [deliverdStatusPage, setDeliverdStatusPage] = useState(0);

  useEffect(() => {
    shipmentSummeryList({
      received_page: receivedStatusPage,
      active_page: activeStatusPage,
      delivered_page: deliverdStatusPage,
      perPage: perPage,
      start_date: filterData?.start_date,
      end_date: filterData?.end_date,
      marketplace_id: filterData?.marketplace_id,
      seller_type: filterData?.seller_type,
    });
  }, [filterData]);

  const shipmentSummeryList = async (data) => {
    setLoading(true);
    const response = await MakeApiCall(
      `get-shipments-summary${ConvertParams(data)}`,
      "get",
      null,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      console.log(response, "response");

      const formattedData = formatAPIData(response?.data);
      setData(formattedData);
      // setTotalPage(response?.data?.pagination?.totalCount);

      // const transformedData = transformOrdersData(response?.data?.records);

      console.log(formattedData, "formattedData");

      // setData(response?.data?.records || []);
    } else {
      setData([]);
      message.warning(response?.message);
    }
    setLoading(false);
  };

  const handleScroll = useCallback((e, status) => {
    const { scrollTop, clientHeight, scrollHeight } = e.target;
    // Check if we've scrolled to the bottom (with a small threshold)
    if (scrollHeight - scrollTop <= clientHeight + 50) {
      console.log("reached bottom");
    }
  }, []);

  const handleShipmentIdClick = (shipmentId) => {
    console.log(shipmentId, "shipmentId");
    setSelectedShipmentId(shipmentId);
    setDrawerOpen(true);
  };

  return (
    <>
      <Row gutter={[24, 24]}>
        {loading ? (
          <LoadingSkeleton />
        ) : (
          <>
            {data &&
              data.map((section) => (
                <Col xs={24} md={24} lg={8} key={section.title}>
                  <StyledCard
                    title={
                      <CardTitle $color={section.color}>
                        <span className="title-icon">{section.icon}</span>
                        <Title level={5} className="title-text">
                          {section.title}
                        </Title>
                        <StatusBadge
                          count={section.orders.length}
                          $color={section.color}
                        />
                      </CardTitle>
                    }
                  >
                    <ScrollableContent onScroll={(e) => handleScroll(e)}>
                      <List
                        dataSource={section.orders}
                        renderItem={(item) => (
                          <OrderItem
                            onClick={() => handleShipmentIdClick(item.id)}
                          >
                            <OrderContent>
                              <Flex
                                className="mb-2"
                                justify="space-between"
                                align="start"
                              >
                                <Flex vertical="true">
                                  <Text
                                    strong
                                    style={{ fontSize: "16px" }}
                                    underline
                                  >
                                    {item.id}
                                  </Text>
                                  <InfoRow>
                                    {/* <ClockCircleOutlined /> */}
                                    <Text
                                      type="secondary"
                                      style={{ fontSize: "12px" }}
                                    >
                                      {item.date}
                                    </Text>
                                  </InfoRow>
                                </Flex>

                                <StyledTag
                                  icon={section.icon}
                                  $color={section.color}
                                >
                                  {section.title}
                                </StyledTag>
                              </Flex>

                              <Flex vertical="true">
                                <InfoRow>
                                  <ShoppingOutlined />
                                  <Text>{item.quantity} units</Text>
                                </InfoRow>
                                <InfoRow>
                                  <UserOutlined />
                                  <Text>{item.client}</Text>
                                </InfoRow>
                              </Flex>
                            </OrderContent>
                          </OrderItem>
                        )}
                      />
                    </ScrollableContent>
                  </StyledCard>
                </Col>
              ))}

            <ShipmentDetailDrawer
              open={drawerOpen}
              onClose={() => setDrawerOpen(false)}
              shipmentId={selectedShipmentId}
              userData={userData}
            />
          </>
        )}
      </Row>
    </>
  );
};

export default Shipping;
