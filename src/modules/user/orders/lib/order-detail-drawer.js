import React, { useEffect, useState } from "react";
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
  message,
  Skeleton,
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
import { MakeApiCall } from "../../../../apis";
import { ConvertParams, formatNumber } from "../../../../config";
import { DrawerWrapper } from "../style";

const { Text, Title } = Typography;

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

const OrderDetailDrawer = ({ open, onClose, userData, orderId }) => {
  const [loading, setLoading] = useState(false);
  const [orderData, setOrderData] = useState(null);

  useEffect(() => {
    if (open && orderId) {
      fetchOrderDetails(orderId);
    }
  }, [open, orderId]);

  const fetchOrderDetails = async (id) => {
    setLoading(true);

    const data = {
      amazon_order_id: id,
      // marketplace_id: userData?.marketplace_id,
      seller_type: userData?.seller_type,
      source: userData?.source,
    };

    const response = await MakeApiCall(
      `get-order-details${ConvertParams(data)}`,
      "get",
      null,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      setLoading(false);
      setOrderData(response.data.records[0]);
    } else {
      setLoading(false);
      message.error(response?.message || "Failed to fetch order details.");
    }
  };

  if (loading) {
    return (
      <Drawer open={open} onClose={onClose} width={600}>
        <Skeleton active />
      </Drawer>
    );
  }

  if (!orderData) return null;

  const formattedAddress = [
    orderData.ship_address_1,
    orderData.ship_address_2,
    orderData.ship_city,
    orderData.ship_state,
    orderData.ship_postal_code,
    orderData.ship_country,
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
            <Text strong>{orderData.amazon_order_id || "-"}</Text>
          </Space>
          <div className="status-tag">
            <StatusTag
              color={
                orderData.order_status === "Shipped"
                  ? "green"
                  : orderData.order_status === "Cancelled"
                  ? "red"
                  : "yellow"
              }
            >
              {orderData.order_status || "Waiting For Review"}
            </StatusTag>
          </div>
        </Space>
      }
    >
      <DrawerWrapper>
        <div className="status-section">
          <Row gutter={16}>
            <Col span={8}>
              <Statistic title="Quantity" value={orderData.quantity || 1} />
            </Col>
            <Col span={16}>
              <Statistic
                title="Total Price"
                value={orderData.item_price}
                formatter={(value) => formatNumber(value, true)}
              />
            </Col>
          </Row>
        </div>

        <Card
          className="info-card"
          title={
            <Space>
              <ShoppingOutlined className="fs-6" />
              <span className="fs-6">Product Information</span>
            </Space>
          }
        >
          <DetailItem
            icon={<TagOutlined />}
            label="Product"
            value={orderData.product_name}
          />
          <DetailItem
            icon={<BarcodeOutlined />}
            label="SKU"
            value={orderData.sku}
          />
          <DetailItem
            icon={<BarcodeOutlined />}
            label="ASIN"
            value={orderData.asin}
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
            value={
              orderData.purchase_date
                ? new Date(orderData.purchase_date).toLocaleDateString()
                : "16/06/2025"
            }
          />
          <DetailItem
            icon={<SyncOutlined />}
            label="Last Updated"
            value={
              orderData.last_updated_date
                ? new Date(orderData.last_updated_date).toLocaleDateString()
                : "-"
            }
          />
        </Card>

        <Card
          className="info-card"
          title={
            <Space>
              <GlobalOutlined className="fs-6 mt-1" />
              <span className="fs-6">Channel Information</span>
            </Space>
          }
        >
          <Row gutter={16}>
            <Col span={12}>
              <DetailItem
                icon={<ShopOutlined />}
                label="Sales Channel"
                value={orderData.sales_channel}
              />
              <DetailItem
                icon={<BoxPlotOutlined />}
                label="Fulfillment"
                value={orderData.fulfillment_channel}
              />
            </Col>
            <Col span={12}>
              <DetailItem
                icon={<GlobalOutlined />}
                label="Marketplace"
                value={orderData.marketplace || "Saudi Arabia"}
              />
              <DetailItem
                icon={<UserOutlined />}
                label="Business Order"
                value={orderData.is_business_order ? "Yes" : "No"}
              />
            </Col>
          </Row>
        </Card>

        <Card
          className="info-card"
          title={
            <Space>
              <DollarOutlined className="fs-6" />
              <span className="fs-6">Pricing & Charges</span>
            </Space>
          }
        >
          <Row gutter={16}>
            <Col span={12}>
              <DetailItem
                icon={<DollarOutlined />}
                label="Item Price"
                value={formatNumber(orderData.item_price, true)}
              />
              <DetailItem
                icon={<DollarOutlined />}
                label="Item Tax"
                value={formatNumber(orderData.item_tax || 0, true)}
              />
            </Col>
            <Col span={12}>
              <DetailItem
                icon={<DollarOutlined />}
                label="Shipping Price"
                value={formatNumber(orderData.shipping_price || 0, true)}
              />
              <DetailItem
                icon={<DollarOutlined />}
                label="Shipping Tax"
                value={formatNumber(orderData.shipping_tax || 0, true)}
              />
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <DetailItem
                icon={<TagOutlined />}
                label="Item Promo Discount"
                value={formatNumber(orderData.item_promo_discount || 0, true)}
              />
              <DetailItem
                icon={<TagOutlined />}
                label="Shipping Promo Discount"
                value={formatNumber(orderData.shipping_promo_discount || 0, true)}
              />
            </Col>
            <Col span={12}>
              <DetailItem
                icon={<DollarOutlined />}
                label="Gift Wrap Price"
                value={formatNumber(orderData.gift_wrap_price || 0, true)}
              />
              <DetailItem
                icon={<DollarOutlined />}
                label="Gift Wrap Tax"
                value={formatNumber(orderData.gift_wrap_tax || 0, true)}
              />
            </Col>
          </Row>
        </Card>

        <Card
          className="info-card"
          title={
            <Space>
              <EnvironmentOutlined className="fs-6 mt-1" />
              <span className="fs-6">Shipping Details</span>
            </Space>
          }
        >
          <Row gutter={16}>
            <Col span={12}>
              <DetailItem
                icon={<UserOutlined />}
                label="Shipper Name"
                value={orderData.shipper_name || "الفرع الرئيسي"}
              />
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <DetailItem
                icon={<BoxPlotOutlined />}
                label="Service Level"
                value={orderData.ship_service_level}
              />
              <DetailItem
                icon={<UserOutlined />}
                label="Receiver Name"
                value={orderData.receiver_name || "Mohammed a"}
              />
            </Col>
            <Col span={12}>
              <DetailItem
                icon={<ShopOutlined />}
                label="Shipping Company"
                value={orderData.shipping_company || "سلة - جي اند تي اكسبريس"}
              />
              <DetailItem
                icon={<BarcodeOutlined />}
                label="Shipping ID"
                value={orderData.shipping_id}
              />
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <DetailItem
                icon={<SyncOutlined />}
                label="Shipment Status"
                value={orderData.shipment_status || "pending"}
              />
            </Col>
            <Col span={12}>
              <DetailItem
                icon={<TagOutlined />}
                label="Shipment Type"
                value={orderData.shipment_type || "shipment"}
              />
            </Col>
          </Row>
          <Divider style={{ margin: "12px 0" }} />
          <Text type="secondary">Shipping Address</Text>
          <div className="shipping-address">{formattedAddress || "-"}</div>
        </Card>
      </DrawerWrapper>
    </Drawer>
  );
};

export default OrderDetailDrawer;
