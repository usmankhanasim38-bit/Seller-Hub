import React from "react";
import styled from "styled-components";
import {
  Drawer,
  Typography,
  Space,
  Card,
  Tag,
  Row,
  Col,
  Divider,
  Statistic,
} from "antd";
import {
  ShopOutlined,
  DollarOutlined,
  GlobalOutlined,
  BarcodeOutlined,
  ShoppingOutlined,
  ClockCircleOutlined,
  EnvironmentOutlined,
  TagOutlined,
  BoxPlotOutlined,
  UserOutlined,
  SyncOutlined,
} from "@ant-design/icons";

const { Text, Title } = Typography;

const DrawerWrapper = styled.div`
  .status-section {
    background: #f8fafc;
    padding: 16px;
    border-radius: 8px;
    margin-bottom: 16px;
    border: 1px solid #e2e8f0;
  }

  .info-card {
    border-radius: 8px;
    margin-bottom: 12px;
    border: 1px solid #e2e8f0;

    .ant-card-body {
      padding: 16px;
    }

    .ant-card-head {
      border-bottom: 1px solid #e2e8f0;
      padding: 0 16px;

      .ant-card-head-title {
        font-size: 16px; /* Increased font size for card titles */
        font-weight: 600;
      }
    }
  }

  .detail-row {
    display: flex;
    align-items: center;
    margin-bottom: 8px;

    .label {
      color: #64748b;
      font-size: 13px;
      font-weight: 500;
      margin-right: 8px;
    }

    .value {
      color: #1e293b;
      font-weight: 600;
      font-size: 14px;
    }

    .icon {
      margin-right: 8px;
      color: #64748b;
      font-size: 16px;
    }
  }

  .shipping-address {
    font-size: 14px;
    color: #1e293b;
    font-weight: 500;
    margin-top: 8px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .statistic-card {
    background: #ffffff;
    padding: 16px;
    border-radius: 8px;
    border: 1px solid #e2e8f0;

    .ant-statistic-title {
      color: #64748b;
      font-size: 13px;
      margin-bottom: 4px;
    }

    .ant-statistic-content {
      color: #1e293b;
      font-size: 20px;
      font-weight: 600;
    }
  }

  .status-tag {
    margin-left: auto; /* Push status tag to the end of the title line */
    .ant-tag {
      font-size: 12px;
      padding: 4px 8px;
      border-radius: 4px;
      font-weight: 500;
    }
  }
`;

const StatusTag = styled(Tag)`
  border-radius: 4px;
  padding: 4px 8px;
  font-weight: 500;
  margin: 0;
`;

const DetailItem = ({ icon, label, value }) => (
  <div className="detail-row">
    <span className="icon">{icon}</span>
    <span className="label">{label}:</span>
    <span className="value">{value || "-"}</span>
  </div>
);

const OrderDetailDrawer = ({ open, onClose, orderData }) => {
  const order = orderData?.data?.records?.[0];

  if (!order) return null;

  const formattedAddress = [
    order.ship_city,
    order.ship_state,
    order.ship_postal_code,
    order.ship_country,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width={600}
      title={
        <Space
          style={{
            display: "flex",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <Space>
            <ShopOutlined />
            <Text strong>{order.amazon_order_id || "-"}</Text>
          </Space>
          <div className="status-tag">
            <StatusTag
              color={
                order.order_status === "Shipped"
                  ? "green"
                  : order.order_status === "Cancelled"
                  ? "red"
                  : "yellow"
              }
            >
              {order.order_status}
            </StatusTag>
          </div>
        </Space>
      }
    >
      <DrawerWrapper>
        <div className="status-section">
          <Row gutter={16}>
            <Col span={8}>
              <Statistic title="Quantity" value={order.quantity} />
            </Col>
            <Col span={16}>
              <Statistic
                title="Total Price"
                value={`${order.currency} ${order.item_price}`}
              />
            </Col>
          </Row>
        </div>

        <Card
          className="info-card"
          title={
            <Space>
              <ShoppingOutlined className="fs-6" />{" "}
              <span className="fs-6">Product Information</span>
            </Space>
          }
        >
          <DetailItem
            icon={<TagOutlined />}
            label="Product"
            value={order.product_name}
          />
          <DetailItem
            icon={<BarcodeOutlined />}
            label="SKU"
            value={order.sku}
          />
          <DetailItem
            icon={<BarcodeOutlined />}
            label="ASIN"
            value={order.asin}
          />
        </Card>

        <Card
          className="info-card"
          title={
            <Space>
              <ClockCircleOutlined className="fs-6 me-2 mt-1" />
              <span className="fs-6">Order TimeLine</span>
            </Space>
          }
        >
          <DetailItem
            icon={<ClockCircleOutlined />}
            label="Purchase Date"
            value={new Date(order.purchase_date).toLocaleDateString()}
          />
          <DetailItem
            icon={<SyncOutlined />}
            label="Last Updated"
            value={new Date(order.last_updated_date).toLocaleDateString()}
          />
        </Card>

        <Card
          className="info-card"
          title={
            <Space>
              <GlobalOutlined className="fs-6 mt-1" />{" "}
              <span className="fs-6"> Channel Information</span>
            </Space>
          }
        >
          <Row gutter={16}>
            <Col span={12}>
              <DetailItem
                icon={<ShopOutlined />}
                label="Sales Channel"
                value={order.sales_channel}
              />
              <DetailItem
                icon={<BoxPlotOutlined />}
                label="Fulfillment"
                value={order.fulfillment_channel}
              />
            </Col>
            <Col span={12}>
              <DetailItem
                icon={<GlobalOutlined />}
                label="Marketplace"
                value={order.marketplace}
              />
              <DetailItem
                icon={<UserOutlined />}
                label="Business Order"
                value={order.is_business_order ? "Yes" : "No"}
              />
            </Col>
          </Row>
        </Card>

        <Card
          className="info-card"
          title={
            <Space>
              <EnvironmentOutlined className="fs-6 mt-1" />{" "}
              <span className="fs-6">Shipping Details</span>
            </Space>
          }
        >
          <DetailItem
            icon={<BoxPlotOutlined />}
            label="Service Level"
            value={order.ship_service_level}
          />
          <Divider style={{ margin: "12px 0" }} />
          <Text type="secondary">Shipping Address</Text>
          <div className="shipping-address">{formattedAddress || "-"}</div>
        </Card>
      </DrawerWrapper>
    </Drawer>
  );
};

export default OrderDetailDrawer;
