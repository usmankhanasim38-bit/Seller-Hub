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
      // Debug: Log the first product to see available fields
      if (response.data.records[0]?.products?.length > 0) {
        console.log('First product data:', response.data.records[0].products[0]);
        console.log('Coupon discount fields available:', {
          coupon_discount: response.data.records[0].products[0].coupon_discount,
          couponDiscount: response.data.records[0].products[0].couponDiscount,
          coupon_discount_amount: response.data.records[0].products[0].coupon_discount_amount
        });
      }
    } else {
      setLoading(false);
      message.error(response?.message || "Failed to fetch order details.");
    }
  };

  if (loading) {
    return (
              <Drawer open={open} onClose={onClose} width={800}>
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
  const productsTableData = orderData.products?.map((product, index) => {
    const originalPrice = product.unit_sales_price || product.price_with_out_tax;
    const productCouponDiscount = product.coupon_discount || 0;
    const productDiscountAmount = product.discount_amount || 0;
    
    // If net price would be negative, use original price instead of capping at 0
    const netUnitPrice = (originalPrice - productCouponDiscount - productDiscountAmount) < 0 ? originalPrice : (originalPrice - productCouponDiscount - productDiscountAmount);
    
    return {
      key: product.id,
      no: index + 1,
      productName: product.product_name,
      sku: product.product_sku,
      quantity: product.quantity,
      unitSalesPrice: netUnitPrice,
      unitSalesPriceTotal: netUnitPrice * product.quantity,
      unit_sales_price: originalPrice,
      price_with_out_tax: product.price_with_out_tax,
      tax: product.tax_amount,
      taxPercentage: product.tax_percentage,
      // Calculate tax based on net unit sales price × tax percentage × quantity
      calculatedTax: product.tax_percentage ? netUnitPrice * product.tax_percentage * product.quantity : 0,
      discount: productCouponDiscount + productDiscountAmount, // Combined discount + coupon discount
      discount_amount: productDiscountAmount,
      coupon_discount: productCouponDiscount,
      total: product.final_price || (netUnitPrice * product.quantity + (product.tax_percentage ? netUnitPrice * product.tax_percentage * product.quantity : 0)),
      product_thumbnail: product.product_thumbnail,
    };
  }) || [];

  // Calculate totals
  const totalQuantity = productsTableData.reduce((sum, product) => sum + product.quantity, 0);
  const totalUnitSalesPrice = productsTableData.reduce((sum, product) => sum + product.unitSalesPrice, 0);
  const totalUnitSalesPriceTotal = productsTableData.reduce((sum, product) => sum + product.unitSalesPriceTotal, 0);
  const totalTax = productsTableData.reduce((sum, product) => sum + product.calculatedTax, 0);
  const totalDiscount = productsTableData.reduce((sum, product) => sum + product.discount, 0);
  const totalCouponDiscount = productsTableData.reduce((sum, product) => sum + (product.coupon_discount || 0), 0);
  
  // Debug logging for coupon discount calculation
  console.log('Coupon discount calculation:', {
    productsTableData: productsTableData.map(p => ({
      id: p.key,
      coupon_discount: p.coupon_discount
    })),
    totalCouponDiscount: totalCouponDiscount
  });
  const totalAmount = productsTableData.reduce((sum, product) => sum + product.total, 0);
  const totalItemCostWithoutTax = productsTableData.reduce((sum, product) => sum + (product.quantity * (product.unitSalesPrice || product.unitCost)), 0);
  
  // Calculate final total
  const shippingTax = ((orderData?.shipping_price || 0) - (orderData?.ship_promotion_discount || 0)) * 0.15;
  const cashOnDeliveryTax = shippingTax > 0 ? ((orderData?.cash_on_delivery_fees || 0) * 0.15) : 0;
  
  const finalTotal = (totalUnitSalesPriceTotal + 
    (() => {
      // Calculate Item Tax using the same formula as in Item Tax section
      const orderCouponAmount = orderData?.order_coupon_amount || 0;
      
      // Products with tax_percentage = 0 are excluded from tax calculation
      // Tax is calculated on NET amount (after deducting product-level discounts and coupons)
      let totalWeightedTax = 0;
      let totalTaxableNetValue = 0;
      
      productsTableData.forEach(product => {
        // Use the already calculated netUnitPrice from productsTableData
        const netProductValue = product.unitSalesPriceTotal;
        const productTaxPercentage = product.taxPercentage || 0;
        
        if (productTaxPercentage > 0) {
          // Include only taxable products in tax calculation
          totalWeightedTax += netProductValue * productTaxPercentage;
          totalTaxableNetValue += netProductValue;
        }
      });
      
      const weightedTaxPercentage = totalTaxableNetValue > 0 ? totalWeightedTax / totalTaxableNetValue : 0;
      const taxableTaxBase = Math.max(0, totalTaxableNetValue - orderCouponAmount);
      return taxableTaxBase * weightedTaxPercentage;
    })() + 
    (orderData?.cash_on_delivery_fees || 0) + 
    cashOnDeliveryTax + 
    (orderData?.shipping_price || 0) + 
    shippingTax + 
    (orderData?.gift_wrap_price || 0) + 
    (orderData?.gift_wrap_tax || 0)) - 
    ((orderData?.item_promotion_discount || 0) + 
    (orderData?.ship_promotion_discount || 0) + 
    (orderData?.order_coupon_amount || 0));

  // Add summary row
  const tableDataWithSummary = [
    ...productsTableData,
    {
      key: 'summary',
      no: '',
      productName: <Text strong>Total</Text>,
      sku: '',
      quantity: <Text strong>{totalQuantity}</Text>,
      unitSalesPrice: <Text strong>{formatCurrency(totalUnitSalesPriceTotal)}</Text>,
      calculatedTax: <Text strong>{formatCurrency((() => {
        // Calculate Item Tax using the same formula as in Item Tax section
        const orderCouponAmount = orderData?.order_coupon_amount || 0;
        
        // Products with tax_percentage = 0 are excluded from tax calculation
        // Tax is calculated on NET amount (after deducting product-level discounts and coupons)
        let totalWeightedTax = 0;
        let totalTaxableNetValue = 0;
        
        productsTableData.forEach(product => {
          // Use the already calculated netUnitPrice from productsTableData
          const netProductValue = product.unitSalesPriceTotal;
          const productTaxPercentage = product.taxPercentage || 0;
          
          if (productTaxPercentage > 0) {
            // Include only taxable products in tax calculation
            totalWeightedTax += netProductValue * productTaxPercentage;
            totalTaxableNetValue += netProductValue;
          }
        });
        
        const weightedTaxPercentage = totalTaxableNetValue > 0 ? totalWeightedTax / totalTaxableNetValue : 0;
        const taxableTaxBase = Math.max(0, totalTaxableNetValue - orderCouponAmount);
        return taxableTaxBase * weightedTaxPercentage;
      })())}</Text>,
      discount: <Text strong>{formatCurrency(totalDiscount)}</Text>,
      total: <Text strong>{formatCurrency(totalAmount)}</Text>,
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
      width: 200,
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
      title: 'Quantity',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 80,
      align: 'center',
      render: (text, record) => record.key === 'summary' ? text : text,
    },
    {
      title: 'Unit Sales Price × Quantity',
      key: 'unitSalesPriceTotal',
      width: 140,
      align: 'right',
      render: (_, record) => {
        if (record.key === 'summary') return record.unitSalesPrice;
        
        const originalPrice = record.unit_sales_price || record.price_with_out_tax;
        const couponDiscount = record.coupon_discount || 0;
        const ruleDiscount = record.discount_amount || 0;
        const netPrice = Math.max(0, originalPrice - couponDiscount - ruleDiscount);
        
        return (
          <div>
            <div style={{ fontWeight: 500 }}>{record.quantity} × {formatCurrency(record.unitSalesPrice)}</div>
            <div style={{ fontSize: '11px', color: '#666' }}>= {formatCurrency(record.unitSalesPriceTotal)}</div>
            {(couponDiscount > 0 || ruleDiscount > 0) && (
              <div style={{ fontSize: '10px', color: '#666', marginTop: '2px' }}>
                <Tag size="small" color="orange">Net: {formatCurrency(netPrice)}</Tag>
                {couponDiscount > 0 && <Tag size="small" color="green" style={{ marginLeft: '4px' }}>-{formatCurrency(couponDiscount)}</Tag>}
                {ruleDiscount > 0 && <Tag size="small" color="blue" style={{ marginLeft: '4px' }}>-{formatCurrency(ruleDiscount)}</Tag>}
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: 'Tax',
      dataIndex: 'calculatedTax',
      key: 'calculatedTax',
      width: 100,
      align: 'right',
      render: (text, record) => {
        if (record.key === 'summary') return text;
        return (
          <div>
            <div style={{ fontWeight: 500 }}>{formatCurrency(record.calculatedTax)}</div>
            {record.taxPercentage && (
              <div style={{ fontSize: '11px', color: '#666' }}>({(record.taxPercentage * 100).toFixed(0)}%)</div>
            )}
          </div>
        );
      },
    },
    {
      title: 'Discount',
      dataIndex: 'discount',
      key: 'discount',
      width: 120,
      align: 'right',
      render: (text, record) => {
        if (record.key === 'summary') return text;
        
        const discountAmount = record.discount_amount || 0;
        const couponDiscount = record.coupon_discount || 0;
        
        if (discountAmount > 0 && couponDiscount > 0) {
          return (
            <div>
              <div style={{ fontWeight: 500 }}>{formatCurrency(discountAmount + couponDiscount)}</div>
              <div style={{ fontSize: '10px', color: '#666', marginTop: '2px' }}>
                <Tag size="small" color="blue" style={{ marginRight: '4px' }}>Rule: {formatCurrency(discountAmount)}</Tag>
                <Tag size="small" color="green">Coupon: {formatCurrency(couponDiscount)}</Tag>
              </div>
            </div>
          );
        } else if (discountAmount > 0) {
          return (
            <div>
              <div style={{ fontWeight: 500 }}>{formatCurrency(discountAmount)}</div>
              <Tag size="small" color="blue" style={{ fontSize: '10px', marginTop: '2px' }}>Rule Discount</Tag>
            </div>
          );
        } else if (couponDiscount > 0) {
          return (
            <div>
              <div style={{ fontWeight: 500 }}>{formatCurrency(couponDiscount)}</div>
              <Tag size="small" color="green" style={{ fontSize: '10px', marginTop: '2px' }}>Coupon</Tag>
            </div>
          );
        } else {
          return formatCurrency(0);
        }
      },
    },
    {
      title: 'Total',
      dataIndex: 'total',
      key: 'total',
      width: 100,
      align: 'right',
      render: (text, record) => record.key === 'summary' ? text : formatCurrency(text),
    },
  ];

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width={900}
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
                value={finalTotal}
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
                scroll={{ x: 775 }}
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <DollarOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
              <span>Item Cost (without tax)</span>
            </div>
            <div style={{ fontWeight: '500', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(totalUnitSalesPriceTotal)}
            </div>
          </div>
          <div style={{ fontSize: '11px', color: '#666', marginLeft: '24px', marginBottom: '16px' }}>
            Sum of Unit Sales Price × Quantity
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <DollarOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
              <span>Item Tax</span>
            </div>
            <div style={{ fontWeight: '500', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency((() => {
                // Calculate tax based on (TAXABLE products NET total - order_coupon_amount) × weighted average tax percentage
                const orderCouponAmount = orderData.order_coupon_amount || 0;
                
                // Calculate weighted average tax percentage and total taxable NET value
                // Products with tax_percentage = 0 are excluded from tax calculation
                // Tax is calculated on NET amount (after deducting product-level discounts and coupons)
                let totalWeightedTax = 0;
                let totalTaxableNetValue = 0; // Only taxable products, NET amount
                let taxableProducts = [];
                let taxExemptProducts = [];
                
                productsTableData.forEach(product => {
                  // Use the already calculated netUnitPrice from productsTableData
                  const netProductValue = product.unitSalesPriceTotal;
                  const productTaxPercentage = product.taxPercentage || 0;
                  
                  if (productTaxPercentage > 0) {
                    // Include only taxable products in tax calculation
                    totalWeightedTax += netProductValue * productTaxPercentage;
                    totalTaxableNetValue += netProductValue;
                    taxableProducts.push({
                      name: product.productName,
                      netValue: netProductValue,
                      taxPercentage: productTaxPercentage,
                      weightedTax: netProductValue * productTaxPercentage
                    });
                  } else {
                    // Track tax-exempt products for debugging
                    taxExemptProducts.push({
                      name: product.productName,
                      netValue: netProductValue,
                      taxPercentage: productTaxPercentage
                    });
                  }
                });
                
                // Calculate weighted average tax percentage
                const weightedTaxPercentage = totalTaxableNetValue > 0 ? totalWeightedTax / totalTaxableNetValue : 0;
                
                // Calculate final tax: (TAXABLE NET total - order_coupon_amount) × weighted_average_tax_percentage
                const taxableTaxBase = Math.max(0, totalTaxableNetValue - orderCouponAmount);
                const calculatedTax = taxableTaxBase * weightedTaxPercentage;
                
                console.log('Item Tax calculation:', {
                  totalUnitSalesPriceTotal,
                  totalTaxableNetValue,
                  order_coupon_amount: orderCouponAmount,
                  taxableTaxBase,
                  weightedTaxPercentage,
                  calculatedTax,
                  totalWeightedTax,
                  taxableProducts,
                  taxExemptProducts
                });
                
                return calculatedTax;
              })())}
            </div>
          </div>

          {/* Additional Charges */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <DollarOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
              <span>Cash on Delivery Fees</span>
            </div>
            <div style={{ fontWeight: '500', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(orderData.cash_on_delivery_fees || 0)}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <DollarOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
              <span>Cash on Delivery Tax</span>
            </div>
            <div style={{ fontWeight: '500', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(cashOnDeliveryTax)}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <DollarOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
              <span>Shipping Price</span>
            </div>
            <div style={{ fontWeight: '500', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(orderData.shipping_price || 0)}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <DollarOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
              <span>Shipping Tax</span>
            </div>
            <div style={{ fontWeight: '500', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(shippingTax)}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <DollarOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
              <span>Gift Wrap Price</span>
            </div>
            <div style={{ fontWeight: '500', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(orderData.gift_wrap_price || 0)}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <DollarOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
              <span>Gift Wrap Tax</span>
            </div>
            <div style={{ fontWeight: '500', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(orderData.gift_wrap_tax || 0)}
            </div>
          </div>

          {/* Subtotal */}
          <Divider style={{ margin: "12px 0" }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <DollarOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
              <span style={{ fontWeight: '600' }}>Subtotal</span>
            </div>
            <div style={{ fontWeight: '600', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(
                totalUnitSalesPriceTotal + 
                (() => {
                  // Calculate Item Tax using the same formula as in Item Tax section
                  const orderCouponAmount = orderData.order_coupon_amount || 0;
                  
                  // Products with tax_percentage = 0 are excluded from tax calculation
                  // Tax is calculated on NET amount (after deducting product-level discounts and coupons)
                  let totalWeightedTax = 0;
                  let totalTaxableNetValue = 0;
                  
                  productsTableData.forEach(product => {
                    // Use the already calculated netUnitPrice from productsTableData
                    const netProductValue = product.unitSalesPriceTotal;
                    const productTaxPercentage = product.taxPercentage || 0;
                    
                    if (productTaxPercentage > 0) {
                      // Include only taxable products in tax calculation
                      totalWeightedTax += netProductValue * productTaxPercentage;
                      totalTaxableNetValue += netProductValue;
                    }
                  });
                  
                  const weightedTaxPercentage = totalTaxableNetValue > 0 ? totalWeightedTax / totalTaxableNetValue : 0;
                  const taxableTaxBase = Math.max(0, totalTaxableNetValue - orderCouponAmount);
                  return taxableTaxBase * weightedTaxPercentage;
                })() + 
                (orderData.cash_on_delivery_fees || 0) + 
                cashOnDeliveryTax + 
                (orderData.shipping_price || 0) + 
                shippingTax + 
                (orderData.gift_wrap_price || 0) + 
                (orderData.gift_wrap_tax || 0)
              )}
            </div>
          </div>

          {/* Discounts and Coupons */}
          <Divider style={{ margin: "12px 0" }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <TagOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
              <span>Item Promotion Discount</span>
            </div>
            <div style={{ fontWeight: '500', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(orderData.item_promotion_discount || 0)}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <TagOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
              <span>Shipping Promotion Discount</span>
            </div>
            <div style={{ fontWeight: '500', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(orderData.ship_promotion_discount || 0)}
            </div>
          </div>

          {/* <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <TagOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
              <span>Product Discounts</span>
            </div>
            <div style={{ fontWeight: '500', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(productsTableData.reduce((sum, product) => {
                // Include discount_amount for bundle_offer and other discount types
                return sum + (product.discount_amount || 0);
              }, 0))}
            </div>
          </div>
          {productsTableData.some(product => product.discount_type === "bundle_offer") && (
            <div style={{ fontSize: '11px', color: '#666', marginLeft: '24px', marginBottom: '8px' }}>
              (includes bundle offer)
            </div>
          )} */}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <TagOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
              <span>Order Coupons</span>
            </div>
            <div style={{ fontWeight: '500', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(orderData.order_coupon_amount || 0)}
            </div>
          </div>

          {/* Total Discounts */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <TagOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
              <span style={{ fontWeight: '600' }}>Total Discounts & Coupons</span>
            </div>
            <div style={{ fontWeight: '600', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(
                (orderData.item_promotion_discount || 0) + 
                (orderData.ship_promotion_discount || 0) + 
                (orderData.order_coupon_amount || 0)
              )}
            </div>
          </div>

          {/* Final Total */}
          <Divider style={{ margin: "12px 0" }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <DollarOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
              <span style={{ fontWeight: '700', fontSize: '16px' }}>Final Total</span>
            </div>
            <div style={{ fontWeight: '700', fontSize: '16px', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(finalTotal)}
            </div>
          </div>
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

        {/* <Card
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
        </Card> */}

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
