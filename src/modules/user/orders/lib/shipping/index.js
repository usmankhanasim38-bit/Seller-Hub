import React, { useState } from "react";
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
} from "@ant-design/icons";
import TabPane from "antd/es/tabs/TabPane";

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

const Shipping = () => {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState(null);

  const handleOrderClick = (order, status, color) => {
    setSelectedOrder({ ...order, status, color });
    setSelectedShipment(order.id);
    setDrawerOpen(true);
  };

  const renderDrawerContent = () => {
    if (!selectedShipment || !shipmentDetails[selectedShipment]) {
      return <Text type="secondary">No data available</Text>;
    }

    const details = shipmentDetails[selectedShipment];

    return (
      <>
        <Tabs defaultActiveKey="1">
          <TabPane
            tab={
              <Space>
                <InboxOutlined />
                Item List
              </Space>
            }
            key="1"
          >
            <ShippingInfo>
              <AddressBlock>
                <Space>
                  <EnvironmentOutlined />
                  <Text type="secondary">Ship From:</Text>
                </Space>
                <div>{details.shipFrom}</div>
              </AddressBlock>
              <AddressBlock>
                <Space>
                  <EnvironmentOutlined />
                  <Text type="secondary">Ship To:</Text>
                </Space>
                <div>{details.shipTo}</div>
              </AddressBlock>
            </ShippingInfo>

            <ItemList>
              {details.source.map((item) => (
                <ItemRow key={item.sku}>
                  <ProductImage
                    src={`https://picsum.photos/seed/${item.sku}/200/200`}
                    alt={item.name}
                  />
                  <ProductInfo>
                    <ProductName>{item.name}</ProductName>
                    <ProductSKU>
                      <BarcodeOutlined />
                      {item.sku}
                    </ProductSKU>
                    <DetailsGrid>
                      <DetailItem>
                        <div>Multiple LP</div>
                        <strong>{item.multipleLp || "N/A"}</strong>
                      </DetailItem>
                      <DetailItem>
                        <div>UPC</div>
                        <strong>{item.upc}</strong>
                      </DetailItem>
                      <DetailItem>
                        <div>UOM</div>
                        <strong>{item.uom}</strong>
                      </DetailItem>
                    </DetailsGrid>
                  </ProductInfo>
                  <Button
                    type="text"
                    icon={<CloseOutlined />}
                    style={{ color: "#999" }}
                  />
                </ItemRow>
              ))}
            </ItemList>

            <StepBlock>
              <StepHeader>
                <StepIcon>1</StepIcon>
                <Text strong>Step 1: Pack Group</Text>
              </StepHeader>
              <Space split={<Text type="secondary">•</Text>}>
                <Text>{details.skus} SKUs</Text>
                <Text>{details.units} Units</Text>
              </Space>
              <BoxInfo>
                <BoxIcon>
                  <BoxPlotOutlined />
                </BoxIcon>
                <div>
                  <Text strong>Box_1</Text>
                  <div>
                    <Text type="secondary">Missing Dimensions</Text>
                  </div>
                </div>
              </BoxInfo>
            </StepBlock>

            <StepBlock>
              <StepHeader>
                <StepIcon>2</StepIcon>
                <Text strong>Step 2: Confirm Shipping</Text>
              </StepHeader>
              <Space
                direction="vertical"
                size="middle"
                style={{ width: "100%" }}
              >
                <Text type="secondary">
                  Please review shipping details and confirm
                </Text>
                <Button type="primary" icon={<TruckOutlined />}>
                  Confirm Shipping
                </Button>
              </Space>
            </StepBlock>
          </TabPane>
          <TabPane
            tab={
              <Space>
                <FileOutlined />
                Attachments
              </Space>
            }
            key="2"
          >
            <div style={{ padding: 20 }}>
              <Text type="secondary">No attachments available</Text>
            </div>
          </TabPane>
        </Tabs>
      </>
    );
  };

  return (
    <>
      <Row gutter={[24, 24]}>
        {statusSections.map((section) => (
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
              <List
                dataSource={section.orders}
                renderItem={(item) => (
                  <OrderItem
                    onClick={() =>
                      handleOrderClick(item, section.title, section.color)
                    }
                  >
                    <OrderContent>
                      <Flex
                        className="mb-2"
                        justify="space-between"
                        align="start"
                      >
                        <Flex vertical="true">
                          <Text strong style={{ fontSize: "16px" }} underline>
                            {item.id}
                          </Text>
                          <InfoRow>
                            {/* <ClockCircleOutlined /> */}
                            <Text type="secondary" style={{ fontSize: "12px" }}>
                              {item.date}
                            </Text>
                          </InfoRow>
                        </Flex>

                        <StyledTag icon={section.icon} $color={section.color}>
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
            </StyledCard>
          </Col>
        ))}
      </Row>

      <Drawer
        visible={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={700}
        title={
          <div>
            <BarcodeOutlined />
            ID: {selectedOrder?.id}
          </div>
        }
        closable
      >
        {renderDrawerContent()}
      </Drawer>
    </>
  );
};

export default Shipping;
