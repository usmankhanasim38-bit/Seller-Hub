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
  Table,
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

const StyledTable = styled(Table)`
  .summary-row {
    background-color: #f5f5f5;
    font-weight: 600;
    
    td {
      border-top: 2px solid #d9d9d9;
    }
  }
  
  .ant-table-tbody > tr.summary-row:hover > td {
    background-color: #f0f0f0;
  }

  .ant-table-thead > tr > th {
    background-color: #fafafa;
    font-weight: 600;
    font-size: 12px;
    padding: 8px 4px;
  }

  .ant-table-tbody > tr > td {
    padding: 6px 4px;
    font-size: 12px;
  }

  .ant-table {
    font-size: 12px;
  }

  .product-info-cell {
    max-width: 200px;
    overflow: hidden;
  }

  .product-name {
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 150px;
  }

  .product-sku {
    font-size: 11px;
    color: #666;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 150px;
  }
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

  // Custom formatter for currency with 2 decimal places
  const formatCurrency = (value) => {
    if (value === null || value === undefined) return (
      <span>
        <img
          src="/assets/SAR.png"
          alt="SAR"
          style={{
            height: "1em",
            marginRight: "6px",
            verticalAlign: "middle",
          }}
        />
        0.00
      </span>
    );
    return (
      <span>
        <img
          src="/assets/SAR.png"
          alt="SAR"
          style={{
            height: "1em",
            marginRight: "6px",
            verticalAlign: "middle",
          }}
        />
        {parseFloat(value).toFixed(2)}
      </span>
    );
  };

  // Prepare products table data
  const productsTableData = orderData.products?.map((product, index) => ({
    key: product.id,
    no: index + 1,
    productName: product.product_name,
    sku: product.product_sku,
    units: product.quantity,
    unitCost: product.price_with_out_tax,
    unitPrice: product.price_with_out_tax,
    unitListingPrice: product.unit_listing_price,
    total: product.quantity * product.price_with_out_tax,
    totalUnitPrice: product.quantity * product.price_with_out_tax,
    totalUnitListingPrice: product.quantity * product.unit_listing_price,
    tax: product.tax_amount,
    couponsDiscounts: product.coupon_discount,
    discount_amount: product.discount_amount,
    discount_type: product.discount_type,
    finalTotal: (product.quantity * product.price_with_out_tax + product.tax_amount) - product.coupon_discount,
    product_thumbnail: product.product_thumbnail,
  })) || [];

  // Calculate totals
  const totalSum = productsTableData.reduce((sum, product) => sum + product.finalTotal, 0);
  const totalTax = productsTableData.reduce((sum, product) => sum + product.tax, 0);
  const totalDiscounts = productsTableData.reduce((sum, product) => sum + product.couponsDiscounts, 0);
  const totalBeforeTax = productsTableData.reduce((sum, product) => sum + product.total, 0);
  const totalUnitPrice = productsTableData.reduce((sum, product) => sum + product.totalUnitPrice, 0);
  const totalQuantity = productsTableData.reduce((sum, product) => sum + product.units, 0);
  const totalUnitCost = productsTableData.reduce((sum, product) => sum + product.unitCost, 0);
  const totalUnitPriceCost = productsTableData.reduce((sum, product) => sum + product.unitPrice, 0);

  // Add summary row
  const tableDataWithSummary = [
    ...productsTableData,
    {
      key: 'summary',
      no: '',
      productName: <Text strong>Total</Text>,
      sku: '',
      units: <Text strong>{totalQuantity}</Text>,
      unitCost: <Text strong>{formatCurrency(totalUnitCost)}</Text>,
      unitPrice: <Text strong>{formatCurrency(totalUnitPriceCost)}</Text>,
      totalUnitListingPrice: '',
      total: <Text strong>{formatCurrency(totalBeforeTax)}</Text>,
      totalUnitPrice: <Text strong>{formatCurrency(totalUnitPrice)}</Text>,
      tax: '',
      couponsDiscounts: '',
      finalTotal: '',
      product_thumbnail: '',
    }
  ];

  const productsColumns = [
    {
      title: 'No',
      dataIndex: 'no',
      key: 'no',
      width: 35,
      render: (text, record) => record.key === 'summary' ? '' : text,
    },
    {
      title: 'Product Name & SKU',
      key: 'productInfo',
      width: 180,
      render: (_, record) => {
        if (record.key === 'summary') return '';
        return (
          <div className="product-info-cell" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {record.product_thumbnail && (
              <img 
                src={record.product_thumbnail} 
                alt={record.productName}
                style={{ width: 24, height: 24, objectFit: 'cover', borderRadius: 3, flexShrink: 0 }}
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            )}
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="product-name">{record.productName}</div>
              <div className="product-sku">{record.sku}</div>
            </div>
          </div>
        );
      },
    },
    {
      title: 'Quantity x Unit Listing Price',
      key: 'quantityUnitListingPrice',
      width: 120,
      align: 'right',
      render: (_, record) => {
        if (record.key === 'summary') return '';
        return (
          <div>
            <div style={{ fontWeight: 500 }}>{record.units} × {formatCurrency(record.unitListingPrice)}</div>
            <div style={{ fontSize: '11px', color: '#666' }}>{formatCurrency(record.totalUnitListingPrice)}</div>
          </div>
        );
      },
    },
    {
      title: 'Quantity x Unit Price',
      key: 'quantityUnitPrice',
      width: 120,
      align: 'right',
      render: (_, record) => {
        if (record.key === 'summary') return '';
        return (
          <div>
            <div style={{ fontWeight: 500 }}>{record.units} × {formatCurrency(record.unitPrice)}</div>
            <div style={{ fontSize: '11px', color: '#666' }}>= {formatCurrency(record.totalUnitPrice)}</div>
          </div>
        );
      },
    },
    {
      title: 'Total',
      dataIndex: 'total',
      key: 'total',
      width: 70,
      align: 'right',
      render: (text, record) => record.key === 'summary' ? text : formatCurrency(text),
    },
  ];

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width={800}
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
            {orderData.merchant_order_id && (
              <>
                <Text type="secondary" style={{ marginLeft: 8 }}>
                  (Ref: {orderData.merchant_order_id})
                </Text>
              </>
            )}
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
                value={
                  (totalBeforeTax + 
                  (orderData.item_vat || orderData.item_tax || 0) + 
                  (orderData.cash_on_delivery_fees || 0) + 
                  (orderData.shipping_price || 0) + 
                  (orderData.shipping_tax || 0) + 
                  (orderData.gift_wrap_price || 0) + 
                  (orderData.gift_wrap_tax || 0)) - 
                  ((orderData.item_promotion_discount || 0) + 
                  (orderData.ship_promotion_discount || 0) + 
                  productsTableData.reduce((sum, product) => {
                    // Exclude discount_amount when discount_type is "bundle_offer"
                    if (product.discount_type === "bundle_offer") {
                      return sum;
                    }
                    return sum + (product.discount_amount || 0);
                  }, 0) + 
                  productsTableData.reduce((sum, product) => sum + (product.couponsDiscounts || 0), 0))
                }
                formatter={(value) => formatCurrency(value)}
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
          {orderData.products && orderData.products.length > 0 ? (
            <div style={{ overflowX: 'auto', marginTop: 16 }}>
              <StyledTable
                dataSource={tableDataWithSummary}
                columns={productsColumns}
                pagination={false}
                size="small"
                bordered
                scroll={{ x: 650 }}
                style={{ 
                  fontSize: '12px',
                  minWidth: '100%'
                }}
                rowClassName={(record) => record.key === 'summary' ? 'summary-row' : ''}
              />
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
              No products found for this order
            </div>
          )}
        </Card>

        {/* Order Details Section */}
        <Card
          className="info-card"
          title={
            <Space>
              <DollarOutlined className="fs-6" />
              <span className="fs-6">Order Details</span>
            </Space>
          }
        >
          {/* Item Costs and Taxes */}
          <Row gutter={16}>
            <Col span={12}>
              <DetailItem
                icon={<DollarOutlined />}
                label="Item Cost"
                value={formatCurrency(totalUnitPrice)}
              />
            </Col>
            <Col span={12}>
              <DetailItem
                icon={<DollarOutlined />}
                label="Item Tax"
                value={formatCurrency(orderData.item_vat || orderData.item_tax || 0)}
              />
            </Col>
          </Row>

          {/* Additional Charges */}
          <Row gutter={16}>
            <Col span={12}>
              <DetailItem
                icon={<DollarOutlined />}
                label="Cash on Delivery Fees"
                value={formatCurrency(orderData.cash_on_delivery_fees || 0)}
              />
            </Col>
            <Col span={12}>
              <DetailItem
                icon={<DollarOutlined />}
                label="Shipping Price"
                value={formatCurrency(orderData.shipping_price || 0)}
              />
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <DetailItem
                icon={<DollarOutlined />}
                label="Shipping Tax"
                value={formatCurrency(orderData.shipping_tax || 0)}
              />
            </Col>
            <Col span={12}>
              <DetailItem
                icon={<DollarOutlined />}
                label="Gift Wrap Price"
                value={formatCurrency(orderData.gift_wrap_price || 0)}
              />
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <DetailItem
                icon={<DollarOutlined />}
                label="Gift Wrap Tax"
                value={formatCurrency(orderData.gift_wrap_tax || 0)}
              />
            </Col>
            <Col span={12}>
              <DetailItem
                icon={<DollarOutlined />}
                label=""
                value=""
              />
            </Col>
          </Row>

          {/* Subtotal */}
          <Divider style={{ margin: "12px 0" }} />
          <Row gutter={16}>
            <Col span={24}>
              <DetailItem
                icon={<DollarOutlined />}
                label="Subtotal"
                value={formatCurrency(
                  totalBeforeTax + 
                  (orderData.item_vat || orderData.item_tax || 0) + 
                  (orderData.cash_on_delivery_fees || 0) + 
                  (orderData.shipping_price || 0) + 
                  (orderData.shipping_tax || 0) + 
                  (orderData.gift_wrap_price || 0) + 
                  (orderData.gift_wrap_tax || 0)
                )}
              />
            </Col>
          </Row>

          {/* Discounts and Coupons */}
          <Divider style={{ margin: "12px 0" }} />
          <Row gutter={16}>
            <Col span={12}>
              <DetailItem
                icon={<TagOutlined />}
                label="Item Promotion Discount"
                value={formatCurrency(orderData.item_promotion_discount || 0)}
              />
            </Col>
            <Col span={12}>
              <DetailItem
                icon={<TagOutlined />}
                label="Shipping Promotion Discount"
                value={formatCurrency(orderData.ship_promotion_discount || 0)}
              />
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <DetailItem
                icon={<TagOutlined />}
                label="Product Discounts"
                value={
                  <div>
                    {formatCurrency(productsTableData.reduce((sum, product) => {
                      // Include discount_amount for bundle_offer and other discount types
                      return sum + (product.discount_amount || 0);
                    }, 0))}
                    {productsTableData.some(product => product.discount_type === "bundle_offer") && (
                      <div style={{ fontSize: '11px', color: '#666', marginTop: '2px' }}>
                        (includes bundle offer)
                      </div>
                    )}
                  </div>
                }
              />
            </Col>
            <Col span={12}>
              <DetailItem
                icon={<TagOutlined />}
                label="Product Coupons"
                value={formatCurrency(productsTableData.reduce((sum, product) => sum + (product.couponsDiscounts || 0), 0))}
              />
            </Col>
          </Row>

          {/* Total Discounts */}
          <Row gutter={16}>
            <Col span={24}>
              <DetailItem
                icon={<TagOutlined />}
                label="Total Discounts & Coupons"
                value={formatCurrency(
                  (orderData.item_promotion_discount || 0) + 
                  (orderData.ship_promotion_discount || 0) + 
                  productsTableData.reduce((sum, product) => {
                    // Exclude discount_amount when discount_type is "bundle_offer"
                    if (product.discount_type === "bundle_offer") {
                      return sum;
                    }
                    return sum + (product.discount_amount || 0);
                  }, 0) + 
                  productsTableData.reduce((sum, product) => sum + (product.couponsDiscounts || 0), 0)
                )}
              />
            </Col>
          </Row>

          {/* Final Total */}
          <Divider style={{ margin: "12px 0" }} />
          <Row gutter={16}>
            <Col span={24}>
              <DetailItem
                icon={<DollarOutlined />}
                label="Final Total"
                value={formatCurrency(
                  (totalBeforeTax + 
                  (orderData.item_vat || orderData.item_tax || 0) + 
                  (orderData.cash_on_delivery_fees || 0) + 
                  (orderData.shipping_price || 0) + 
                  (orderData.shipping_tax || 0) + 
                  (orderData.gift_wrap_price || 0) + 
                  (orderData.gift_wrap_tax || 0)) - 
                  ((orderData.item_promotion_discount || 0) + 
                  (orderData.ship_promotion_discount || 0) + 
                  productsTableData.reduce((sum, product) => {
                    // Exclude discount_amount when discount_type is "bundle_offer"
                    if (product.discount_type === "bundle_offer") {
                      return sum;
                    }
                    return sum + (product.discount_amount || 0);
                  }, 0) + 
                  productsTableData.reduce((sum, product) => sum + (product.couponsDiscounts || 0), 0))
                )}
              />
            </Col>
          </Row>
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
                value={formatNumber(orderData.item_vat || orderData.item_tax || 0, true)}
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
