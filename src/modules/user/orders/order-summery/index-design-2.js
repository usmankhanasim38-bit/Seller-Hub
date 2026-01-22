import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Row,
  Col,
  Card,
  Table,
  Drawer,
  List,
  Typography,
  Space,
  Button,
  Tabs,
  Tag,
  Badge,
} from "antd";
import {
  ShoppingOutlined,
  ClockCircleOutlined,
  CloseOutlined,
  BoxPlotOutlined,
  TruckOutlined,
  EnvironmentOutlined,
  BarcodeOutlined,
  TagOutlined,
  CheckCircleOutlined,
  SyncOutlined,
  ClockCircleFilled,
  ExclamationCircleOutlined,
  InfoCircleOutlined,
  InboxOutlined,
  FileOutlined,
} from "@ant-design/icons";
import styled from "styled-components";

const { Title, Text } = Typography;
const { TabPane } = Tabs;

// Styled Components
const DashboardWrapper = styled.div`
  padding: 24px;
  background: #f6f8fa;
  min-height: 100vh;
`;

const StyledCard = styled(Card)`
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  border: none;

  .ant-card-head {
    background: #fff;
    border-bottom: 1px solid #f0f2f5;
    border-top-left-radius: 12px;
    border-top-right-radius: 12px;
    padding: 16px 24px;
  }
`;

const OrderItem = styled(List.Item)`
  padding: 16px;
  transition: all 0.3s;
  border-radius: 8px;
  margin-block-end: 12px;
  border: 1px solid #f0f2f5;

  &:hover {
    background: #f9fafb;
    transform: translateY(-2px);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  }
`;

const StyledTag = styled(Tag)`
  border-radius: 4px;
  padding: 4px 8px;
  display: flex;
  align-items: center;
  gap: 4px;
  font-weight: 500;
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

const MetricCard = styled.div`
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);

  .icon {
    width: 40px;
    height: 40px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
  }

  .content {
    flex: 1;
  }
`;

const Shipping = () => {
  const { t } = useTranslation();
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState(null);

  // Order details data
  const orderDetails = [
    {
      id: 1,
      reference: "CLONE_FMA_AUG_21",
      created: "Aug 21, 2024",
      units: 10,
      status: "processing",
    },
    {
      id: 2,
      reference: "CLONE_FBA_AUG_21",
      created: "Aug 21, 2024",
      units: 2,
      status: "completed",
    },
    {
      id: 3,
      reference: "FBA_AUG_21",
      created: "Aug 20, 2024",
      units: 2,
      status: "processing",
    },
    // {
    //   id: 4,
    //   reference: "#TEST_SHIP_3",
    //   created: "Aug 14, 2024",
    //   units: 2,
    //   status: "pending",
    // },
    // {
    //   id: 5,
    //   reference: "Aug 14",
    //   created: "Aug 14, 2024",
    //   units: 3,
    //   status: "completed",
    // },
  ];

  // Table data
  const tableData = [
    {
      id: "FBA18BLJSR2C",
      reference: "8/21/24",
      status: "WORKING",
      shippingMethod: "SPD",
      client: "Endbrew",
      priority: "High",
    },
    {
      id: "FBA18BLMRSY9",
      reference: "8/21/24",
      status: "COMPLETED",
      shippingMethod: "SPD",
      client: "Endbrew",
      priority: "Medium",
    },
    {
      id: "FBA18L33HYQ",
      reference: "[CLONE]_1724230828_FBA_AUG_21",
      status: "ESTIMATED",
      shippingMethod: "SPD",
      client: "Endbrew",
      priority: "Low",
    },
  ];

  // Shipment details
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

  const getStatusTag = (status) => {
    const statusConfig = {
      WORKING: {
        icon: <SyncOutlined spin />,
        color: "#1890ff",
        background: "#e6f7ff",
        text: t('orderSummary.inProgress', 'In Progress'),
      },
      ESTIMATED: {
        icon: <ClockCircleFilled />,
        color: "#faad14",
        background: "#fff7e6",
        text: t('orderSummary.estimated', 'Estimated'),
      },
      COMPLETED: {
        icon: <CheckCircleOutlined />,
        color: "#52c41a",
        background: "#f6ffed",
        text: t('orderSummary.completed', 'Completed'),
      },
      CANCELLED: {
        icon: <ExclamationCircleOutlined />,
        color: "#ff4d4f",
        background: "#fff1f0",
        text: t('orderSummary.cancelled', 'Cancelled'),
      },
    };

    const config = statusConfig[status] || statusConfig.WORKING;

    return (
      <Space>
        <Badge
          status={
            status === "COMPLETED"
              ? "success"
              : status === "CANCELLED"
              ? "error"
              : status === "ESTIMATED"
              ? "warning"
              : "processing"
          }
        />
      </Space>
    );
  };

  const columns = [
    {
      title: t('orderSummary.id', 'ID'),
      dataIndex: "id",
      key: "id",
      render: (text) => (
        <Space>
          <BarcodeOutlined />
          <Button
            type="link"
            onClick={() => window.open("https://www.google.com", "_blank")}
          >
            {" "}
            <Text strong>{text}</Text>
          </Button>
        </Space>
      ),
    },
    {
      title: t('orderSummary.reference', 'Reference'),
      dataIndex: "reference",
      key: "reference",
      render: (text, record) => (
        <Space
          onClick={() => handleRowClick(record)}
          style={{ cursor: "pointer" }}
        >
          <TagOutlined />
          {text}
        </Space>
      ),
    },
    {
      title: t('orderSummary.status', 'Status'),
      dataIndex: "status",
      key: "status",
      render: (status) => (
        <div>
          {getStatusTag(status)}
          <span style={{ fontSize: "10px", paddingInlineStart: "5px" }}>{status}</span>
        </div>
      ),
    },
    {
      title: t('orderSummary.shippingMethod', 'Shipping Method'),
      dataIndex: "shippingMethod",
      key: "shippingMethod",
      render: (text) => (
        <Space>
          <TruckOutlined />
          {text}
        </Space>
      ),
    },
    {
      title: t('orderSummary.client', 'Client'),
      dataIndex: "client",
      key: "client",
      render: (text) => (
        <Space>
          <InfoCircleOutlined />
          {text}
        </Space>
      ),
    },
  ];

  const handleRowClick = (record) => {
    setSelectedShipment(record.id);
    setDrawerVisible(true);
  };

  const renderDrawerContent = () => {
    if (!selectedShipment || !shipmentDetails[selectedShipment]) {
      return <Text type="secondary">{t('orderSummary.noDataAvailable', 'No data available')}</Text>;
    }

    const details = shipmentDetails[selectedShipment];

    return (
      <>
        <Tabs defaultActiveKey="1">
          <TabPane
            tab={
              <Space>
                <InboxOutlined />
                {t('orderSummary.itemList', 'Item List')}
              </Space>
            }
            key="1"
          >
            <ShippingInfo>
              <AddressBlock>
                <Space>
                  <EnvironmentOutlined />
                  <Text type="secondary">{t('orderSummary.shipFrom', 'Ship From:')}</Text>
                </Space>
                <div>{details.shipFrom}</div>
              </AddressBlock>
              <AddressBlock>
                <Space>
                  <EnvironmentOutlined />
                  <Text type="secondary">{t('orderSummary.shipTo', 'Ship To:')}</Text>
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
                        <div>{t('orderSummary.multipleLP', 'Multiple LP')}</div>
                        <strong>{item.multipleLp || "N/A"}</strong>
                      </DetailItem>
                      <DetailItem>
                        <div>{t('orderSummary.upc', 'UPC')}</div>
                        <strong>{item.upc}</strong>
                      </DetailItem>
                      <DetailItem>
                        <div>{t('orderSummary.uom', 'UOM')}</div>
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
                <Text strong>{t('orderSummary.step1PackGroup', 'Step 1: Pack Group')}</Text>
              </StepHeader>
              <Space split={<Text type="secondary">•</Text>}>
                <Text>{details.skus} {t('orderSummary.skus', 'SKUs')}</Text>
                <Text>{details.units} {t('orderSummary.units', 'Units')}</Text>
              </Space>
              <BoxInfo>
                <BoxIcon>
                  <BoxPlotOutlined />
                </BoxIcon>
                <div>
                  <Text strong>{t('orderSummary.box1', 'Box_1')}</Text>
                  <div>
                    <Text type="secondary">{t('orderSummary.missingDimensions', 'Missing Dimensions')}</Text>
                  </div>
                </div>
              </BoxInfo>
            </StepBlock>

            <StepBlock>
              <StepHeader>
                <StepIcon>2</StepIcon>
                <Text strong>{t('orderSummary.step2ConfirmShipping', 'Step 2: Confirm Shipping')}</Text>
              </StepHeader>
              <Space
                direction="vertical"
                size="middle"
                style={{ width: "100%" }}
              >
                <Text type="secondary">
                  {t('orderSummary.reviewShippingDetails', 'Please review shipping details and confirm')}
                </Text>
                <Button type="primary" icon={<TruckOutlined />}>
                  {t('orderSummary.confirmShipping', 'Confirm Shipping')}
                </Button>
              </Space>
            </StepBlock>
          </TabPane>
          <TabPane
            tab={
              <Space>
                <FileOutlined />
                {t('orderSummary.attachments', 'Attachments')}
              </Space>
            }
            key="2"
          >
            <div style={{ padding: 20 }}>
              <Text type="secondary">{t('orderSummary.noAttachments', 'No attachments available')}</Text>
            </div>
          </TabPane>
        </Tabs>
      </>
    );
  };

  return (
    <>
      <Row gutter={[24, 24]}>
        <Col xs={24} lg={8}>
          <Row gutter={[16, 16]}>
            <Col span={24}>
              <MetricCard>
                <div
                  className="icon"
                  style={{ background: "#e6f7ff", color: "#1890ff" }}
                >
                  <TruckOutlined />
                </div>
                <div className="content">
                  <Text type="secondary">{t('orderSummary.activeShipments', 'Active Shipments')}</Text>
                  <Title level={3} style={{ margin: 0 }}>
                    23
                  </Title>
                </div>
              </MetricCard>
            </Col>
            {/* <Col span={24}>
              <MetricCard>
                <div
                  className="icon"
                  style={{ background: "#f6ffed", color: "#52c41a" }}
                >
                  <CheckCircleOutlined />
                </div>
                <div className="content">
                  <Text type="secondary">Completed Today</Text>
                  <Title level={3} style={{ margin: 0 }}>
                    12
                  </Title>
                </div>
              </MetricCard>
            </Col> */}
            <Col span={24}>
              <StyledCard
                title={
                  <Space size="middle">
                    <ClockCircleOutlined />
                    <span>{t('orderSummary.recentOrders', 'Recent Orders')}</span>
                  </Space>
                }
                // style={{ maxHeight: 400, overflow: "auto" }}
              >
                <List
                  dataSource={orderDetails}
                  renderItem={(item) => (
                    <OrderItem>
                      <Space
                        direction="vertical"
                        style={{ width: "100%", padding: 10 }}
                      >
                        <Space split={<Text type="secondary">•</Text>}>
                          <Text strong>{item.reference}</Text>
                          {getStatusTag(item.status.toUpperCase())}
                        </Space>
                        <Space>
                          <ClockCircleOutlined />
                          <Text type="secondary">{t('orderSummary.created', 'Created')}: {item.created}</Text>
                        </Space>
                        <Space>
                          <BoxPlotOutlined />
                          <Text>{t('orderSummary.units', 'Units')}: {item.units}</Text>
                        </Space>
                      </Space>
                    </OrderItem>
                  )}
                />
              </StyledCard>
            </Col>
          </Row>
        </Col>

        <Col xs={24} lg={16}>
          <StyledCard
            title={
              <Space size="middle">
                <ShoppingOutlined />
                <span>{t('orderSummary.shippingDetails', 'Shipping Details')}</span>
              </Space>
            }
            extra={
              <Space>
                <Button icon={<FileOutlined />}>{t('orderSummary.export', 'Export')}</Button>
                <Button type="primary" icon={<TruckOutlined />}>
                  {t('orderSummary.newShipment', 'New Shipment')}
                </Button>
              </Space>
            }
          >
            <Table
              dataSource={tableData}
              columns={columns}
              rowKey="id"
              // onRow={(record) => ({
              //   onClick: () => handleRowClick(record),
              //   style: { cursor: "pointer" },
              // })}
              pagination={{
                pageSize: 5,
                showTotal: (total) => `Total ${total} items`,
              }}
              scroll={{ x: "max-content" }}
            />
          </StyledCard>
        </Col>
      </Row>

      <Drawer
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        width={700}
        title={null}
        closable={false}
      >
        <DrawerHeader>
          <DrawerTitle>
            <BarcodeOutlined />
            ID: {selectedShipment}
          </DrawerTitle>
          <Button
            type="text"
            icon={<CloseOutlined />}
            onClick={() => setDrawerVisible(false)}
          />
        </DrawerHeader>
        {renderDrawerContent()}
      </Drawer>
    </>
  );
};

export default Shipping;
