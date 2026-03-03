import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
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
  WalletOutlined,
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
  const { t, i18n } = useTranslation();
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

  // Use the shipping_address field from the API response, fallback to individual fields if needed
  const formattedAddress = orderData.shipping_address || [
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
            marginInlineEnd: "6px",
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
            marginInlineEnd: "6px",
            verticalAlign: "middle",
          }}
        />
        {parseFloat(value).toFixed(2)}
      </span>
    );
  };

  // Compute order-level coupons from product-level coupons (sum of coupon_discount across products)
  const orderCouponsTotal = (orderData.products || []).reduce((sum, p) => sum + (p?.coupon_discount || 0), 0);
  // Combine with any existing order-level coupon amount from backend
  const computedOrderCouponTotal = (orderData.order_coupon_amount || 0) + orderCouponsTotal;

  // Total NET products amount (after rule discounts) for proportional coupon allocation
  const totalNetProducts = (orderData.products || []).reduce((sum, p) => {
    const pUnit = p?.unit_sales_price ?? p?.price_with_out_tax ?? 0;
    const pQty = p?.quantity ?? 0;
    const pRule = p?.discount_amount ?? 0;
    const pNetUnit = Math.max(0, pUnit - pRule);
    return sum + (pNetUnit * pQty);
  }, 0);
  // Cap coupon pool so we don't over-allocate beyond net base
  const couponPool = Math.min(computedOrderCouponTotal, totalNetProducts);

  // Prepare products table data (exclude coupon discounts from product-level calculations)
  const productsTableData = orderData.products?.map((product, index) => {
    const originalPrice = product.unit_sales_price || product.price_with_out_tax;
    // Exclude coupon discount from product-level calculations; move to order-level
    const productCouponDiscount = 0;
    const productDiscountAmount = product.discount_amount || 0;
    
    // Calculate total product price (unit price × quantity)
    const totalProductPrice = originalPrice * product.quantity;
    
    // Coupon discount is handled at order level now
    const totalCouponDiscountForProduct = 0;
    const unitCouponDiscount = 0;
    
    // Calculate net unit price after discounts (rule discounts only; coupons moved to order-level)
    // If rule discount exceeds unit sales price, keep the unit_sales_price for tax calculation
    let netUnitPrice;
    let effectiveDiscountAmount;
    
    if (productDiscountAmount > originalPrice) {
      // Rule discount exceeds unit price, keep unit_sales_price for tax calculation
      netUnitPrice = originalPrice;
      effectiveDiscountAmount = originalPrice; // Cap the discount at unit price
    } else {
      // Normal case: discount is less than or equal to unit price
      netUnitPrice = Math.max(0, originalPrice - productDiscountAmount);
      effectiveDiscountAmount = productDiscountAmount;
    }

    // Allocate order-level coupons proportionally by product NET total (after rule discount)
    const productNetTotal = netUnitPrice * product.quantity;
    const allocatedCouponTotalForProduct = totalNetProducts > 0
      ? (couponPool * (productNetTotal / totalNetProducts))
      : 0;
    const allocatedCouponPerUnit = product.quantity > 0
      ? (allocatedCouponTotalForProduct / product.quantity)
      : 0;

    // Taxable unit price subtracts allocated coupon share in addition to rule discounts
    const taxableUnitPrice = Math.max(0, netUnitPrice - allocatedCouponPerUnit);
    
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
      tax_amount: product.tax_amount, // Add this field for tax calculation logic
      taxPercentage: product.tax_percentage,
      // Calculate tax based on (Unit Sales Price × Quantity - Coupons & Discounts)
      calculatedTax: product.tax_percentage ? taxableUnitPrice * product.tax_percentage * product.quantity : 0,
      // Expose breakdown fields for UI explanation
      allocatedCouponPerUnit,
      allocatedCouponTotalForProduct: allocatedCouponTotalForProduct,
      taxableUnitPrice,
      taxRate: product.tax_percentage || 0,
      // Only rule discounts at product level; coupon moved to order level
      discount: productDiscountAmount,
      discount_amount: productDiscountAmount, // Keep original discount_amount for display
      // Keep coupon field for display logic if needed, but it's excluded from product-level price math
      coupon_discount: 0,
      // Product total excludes coupons at price level but uses reduced tax based on allocated coupons
      total: product.final_price || (netUnitPrice * product.quantity + (product.tax_percentage ? taxableUnitPrice * product.tax_percentage * product.quantity : 0)),
      product_thumbnail: product.product_thumbnail,
    };
  }) || [];

  // Calculate totals
  const totalQuantity = productsTableData.reduce((sum, product) => sum + product.quantity, 0);
  const totalUnitSalesPrice = productsTableData.reduce((sum, product) => sum + product.unitSalesPrice, 0);
  const totalUnitSalesPriceTotal = productsTableData.reduce((sum, product) => sum + product.unitSalesPriceTotal, 0);
  const totalTaxableAmount = productsTableData.reduce((sum, product) => sum + (product.taxableAmount || 0), 0);
  const totalTax = productsTableData.reduce((sum, product) => sum + product.calculatedTax, 0);
  // For product-level discount totals, exclude coupons; show only rule discounts here
  const totalDiscount = productsTableData.reduce((sum, product) => sum + (product.discount_amount || 0), 0);
  const totalCouponDiscount = productsTableData.reduce((sum, product) => sum + (product.coupon_discount || 0), 0);
  const totalRuleDiscount = productsTableData.reduce((sum, product) => sum + (product.discount_amount || 0), 0);
  
  // Debug logging for discount calculations
  console.log('Discount calculations:', {
    productsTableData: productsTableData.map(p => ({
      id: p.key,
      sku: p.sku,
      originalPrice: p.unit_sales_price,
      coupon_discount: p.coupon_discount,
      rule_discount: p.discount_amount,
      netUnitPrice: p.unitSalesPrice,
      calculatedTax: p.calculatedTax,
      isBundleOffer: p.discount_amount > p.unit_sales_price
    })),
    totalCouponDiscount: totalCouponDiscount,
    totalRuleDiscount: totalRuleDiscount,
    totalDiscount: totalDiscount
  });
  const totalAmount = productsTableData.reduce((sum, product) => sum + product.total, 0);
  const totalItemCostWithoutTax = productsTableData.reduce((sum, product) => sum + (product.quantity * (product.unitSalesPrice || product.unitCost)), 0);
  
  // Calculate final total - use the pre-calculated totalTax instead of recalculating
  // Check if item_vat equals sum of products calculated tax to determine if shipping/cash on delivery should be taxed
  const totalProductTaxAmount = productsTableData.reduce((sum, product) => {
    if (product.taxPercentage > 0) {
      console.log('Including product:', product.sku, 'tax_percentage:', product.taxPercentage, 'calculatedTax:', product.calculatedTax);
      return sum + product.calculatedTax;
    }
    console.log('Excluding product:', product.sku, 'tax_percentage:', product.taxPercentage, 'calculatedTax:', product.calculatedTax);
    return sum;
  }, 0);
  const shouldApplyShippingTax = (orderData?.item_vat || 0) !== totalProductTaxAmount;
  // console.log('Order VAT', orderData?.item_vat);
  // console.log('Total product VAT', totalProductTaxAmount);
  // console.log('Should apply Shipping Taz', shouldApplyShippingTax);
  
  const shippingTax = shouldApplyShippingTax ? ((orderData?.shipping_price || 0) - (orderData?.ship_promotion_discount || 0)) * 0.15 : 0;
  const cashOnDeliveryTax = shouldApplyShippingTax ? ((orderData?.cash_on_delivery_fees || 0) * 0.15) : 0;
  
  const finalTotal = (totalUnitSalesPriceTotal + 
    totalTax + // Use pre-calculated totalTax instead of complex calculation
    (orderData?.cash_on_delivery_fees || 0) + 
    cashOnDeliveryTax + 
    (orderData?.shipping_price || 0) + 
    shippingTax + 
    (orderData?.gift_wrap_price || 0) + 
    (orderData?.gift_wrap_tax || 0)) - 
    ((orderData?.item_promotion_discount || 0) + 
    (orderData?.ship_promotion_discount || 0) + 
    (computedOrderCouponTotal || 0));

  // Add summary row
  const tableDataWithSummary = [
    ...productsTableData,
    {
      key: 'summary',
      no: '',
      productName: <Text strong>{t('orderDetailDrawer.total', 'Total')}</Text>,
      sku: '',
      quantity: <Text strong>{totalQuantity}</Text>,
      unitSalesPrice: <Text strong>{formatCurrency(totalUnitSalesPriceTotal)}</Text>,
      calculatedTax: <Text strong>{formatCurrency(totalTax)}</Text>,
      discount: <Text strong>{formatCurrency(totalDiscount)}</Text>,
      total: <Text strong>{formatCurrency(totalAmount)}</Text>,
      product_thumbnail: '',
    }
  ];

  const productsColumns = [
    {
      title: t('orderDetailDrawer.no', 'No'),
      dataIndex: 'no',
      key: 'no',
      width: 35,
      render: (text, record) => record.key === 'summary' ? '' : text,
    },
    {
      title: t('orderDetailDrawer.productNameAndSku', 'Product Name & SKU'),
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
      title: t('orderDetailDrawer.quantity', 'Quantity'),
      dataIndex: 'quantity',
      key: 'quantity',
      width: 80,
      align: 'center',
      render: (text, record) => record.key === 'summary' ? text : text,
    },
    {
      title: t('orderDetailDrawer.unitSalesPriceQuantity', 'Unit Sales Price × Quantity'),
      key: 'unitSalesPriceTotal',
      width: 140,
      align: 'right',
      render: (_, record) => {
        if (record.key === 'summary') return record.unitSalesPrice;
        
        const originalPrice = record.unit_sales_price || record.price_with_out_tax;
        // Exclude coupon from product-level unit price calculations
        const couponDiscount = 0;
        const ruleDiscount = record.discount_amount || 0;
        const netPrice = Math.max(0, originalPrice - couponDiscount - ruleDiscount);
        
        // Calculate total original price and total coupon discount for this product
        const totalOriginalPrice = originalPrice * record.quantity;
        const totalCouponDiscount = 0;
        
        return (
          <div>
            <div style={{ fontWeight: 500 }}>{record.quantity} × {formatCurrency(originalPrice)}</div>
            <div style={{ fontSize: '11px', color: '#666' }}>= {formatCurrency(totalOriginalPrice)}</div>
            <div style={{ fontSize: '11px', color: '#666' }}>{t('orderDetailDrawer.net', 'Net')}: {formatCurrency(record.unitSalesPriceTotal)}</div>
            {(ruleDiscount > 0) && (
              <div style={{ fontSize: '10px', color: '#666', marginBlockStart: '2px' }}>
                {ruleDiscount > 0 && (
                  <Tag size="small" color="blue">
                    Rule: -{formatCurrency(record.discount_amount)}
                    {ruleDiscount > originalPrice && (
                      <span style={{ fontSize: '9px', color: '#999' }}> (capped at {formatCurrency(originalPrice)})</span>
                    )}
                  </Tag>
                )}
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: t('orderDetailDrawer.tax', 'Tax'),
      dataIndex: 'calculatedTax',
      key: 'calculatedTax',
      width: 200,
      align: 'right',
      render: (text, record) => {
        if (record.key === 'summary') return text;
        const qty = record.quantity || 0;
        const taxPct = (record.taxRate || record.taxPercentage || 0) * 100;
        return (
          <div>
            <div style={{ fontWeight: 500 }}>{formatCurrency(record.calculatedTax)}</div>
            {(record.taxRate || record.taxPercentage) ? (
              <div style={{ fontSize: '11px', color: '#666' }}>
                = {qty} × {formatCurrency(record.taxableUnitPrice || 0)} × {(taxPct).toFixed(0)}%
                <div style={{ marginTop: 2 }}>
                  {record.discount_amount > 0 && (
                    <Tag size="small" color="blue">{t('orderDetailDrawer.discountAffectsTax', 'Discount affects tax')}</Tag>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        );
      },
    },
    {
      title: t('orderDetailDrawer.discount', 'Discount'),
      dataIndex: 'discount',
      key: 'discount',
      width: 120,
      align: 'right',
      render: (text, record) => {
        if (record.key === 'summary') return text;
        
        const discountAmount = record.discount_amount || 0;
        // Exclude coupon from product-level discount column display
        const couponDiscount = 0;
        
        // Calculate total discounts for the quantity
        const totalDiscountAmount = discountAmount * record.quantity;
        const totalCouponDiscount = couponDiscount * record.quantity;
        
        if (totalDiscountAmount > 0 && totalCouponDiscount > 0) {
          return (
            <div>
              <div style={{ fontWeight: 500 }}>{formatCurrency(totalDiscountAmount + totalCouponDiscount)}</div>
              <div style={{ fontSize: '10px', color: '#666', marginBlockStart: '2px' }}>
                <Tag size="small" color="blue" style={{ marginInlineEnd: '4px' }}>{t('orderDetailDrawer.ruleDiscount', 'Rule')}: {formatCurrency(totalDiscountAmount)}</Tag>
                <Tag size="small" color="green">{t('orderDetailDrawer.couponDiscount', 'Coupon')}: {formatCurrency(totalCouponDiscount)}</Tag>
              </div>
            </div>
          );
        } else if (totalDiscountAmount > 0) {
          return (
            <div>
              <div style={{ fontWeight: 500 }}>{formatCurrency(totalDiscountAmount)}</div>
              <Tag size="small" color="blue" style={{ fontSize: '10px', marginBlockStart: '2px' }}>{t('orderDetailDrawer.ruleDiscount', 'Rule Discount')}</Tag>
            </div>
          );
        } else {
          return formatCurrency(0);
        }
      },
    },
    {
      title: t('orderDetailDrawer.total', 'Total'),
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
                <Text type="secondary" style={{ marginInlineStart: 8 }}>
                  ({t('orderDetailDrawer.ref', 'Ref')}: {orderData.merchant_order_id})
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
              {i18n.language === 'ar' 
                ? (orderData.order_status_name || orderData.order_status || t('orderDetailDrawer.waitingForReview', 'Waiting For Review'))
                : (orderData.order_status || orderData.order_status_name || t('orderDetailDrawer.waitingForReview', 'Waiting For Review'))
              }
            </StatusTag>
          </div>
        </Space>
      }
    >
      <DrawerWrapper>
        <div className="status-section">
          <Row gutter={16}>
            <Col span={8}>
              <Statistic title={t('orderDetailDrawer.quantity', 'Quantity')} value={orderData.quantity || 1} />
            </Col>
            <Col span={16}>
              <Statistic
                title={t('orderDetailDrawer.totalPrice', 'Total Price')}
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
              <span className="fs-6">{t('orderDetailDrawer.productInformation', 'Product Information')}</span>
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
              {t('orderDetailDrawer.noProductsFound', 'No products found for this order')}
            </div>
          )}
        </Card>

        {/* Order Details Section */}
        <Card
          className="info-card"
          title={
            <Space>
              <ShoppingOutlined className="fs-6" />
              <span className="fs-6">{t('orderDetailDrawer.orderDetails', 'Order Details')}</span>
            </Space>
          }
        >
          {/* Item Costs and Taxes */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <WalletOutlined style={{ marginInlineEnd: '8px', color: '#1890ff' }} />
              <span>{t('orderDetailDrawer.itemCostWithoutTax', 'Item Cost (without tax)')}</span>
            </div>
            <div style={{ fontWeight: '500', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(totalUnitSalesPriceTotal)}
            </div>
          </div>
          <div style={{ fontSize: '11px', color: '#666', marginInlineStart: '24px', marginBlockEnd: '16px' }}>
            {t('orderDetailDrawer.sumOfUnitSalesPrice', 'Sum of Unit Sales Price × Quantity')}
          </div>

          

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <WalletOutlined style={{ marginInlineEnd: '8px', color: '#1890ff' }} />
              <span>{t('orderDetailDrawer.itemTax', 'Item Tax')}</span>
            </div>
            <div style={{ fontWeight: '500', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(totalTax)}
            </div>
          </div>

          {/* Additional Charges */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <WalletOutlined style={{ marginInlineEnd: '8px', color: '#1890ff' }} />
              <span>{t('orderDetailDrawer.cashOnDeliveryFees', 'Cash on Delivery Fees')}</span>
            </div>
            <div style={{ fontWeight: '500', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(orderData.cash_on_delivery_fees || 0)}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <WalletOutlined style={{ marginInlineEnd: '8px', color: '#1890ff' }} />
              <span>{t('orderDetailDrawer.cashOnDeliveryTax', 'Cash on Delivery Tax')}</span>
            </div>
            <div style={{ fontWeight: '500', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(cashOnDeliveryTax)}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <WalletOutlined style={{ marginInlineEnd: '8px', color: '#1890ff' }} />
              <span>{t('orderDetailDrawer.shippingPrice', 'Shipping Price')}</span>
            </div>
            <div style={{ fontWeight: '500', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(orderData.shipping_price || 0)}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <WalletOutlined style={{ marginInlineEnd: '8px', color: '#1890ff' }} />
              <span>{t('orderDetailDrawer.shippingTax', 'Shipping Tax')}</span>
            </div>
            <div style={{ fontWeight: '500', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(shippingTax)}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <WalletOutlined style={{ marginInlineEnd: '8px', color: '#1890ff' }} />
              <span>{t('orderDetailDrawer.giftWrapPrice', 'Gift Wrap Price')}</span>
            </div>
            <div style={{ fontWeight: '500', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(orderData.gift_wrap_price || 0)}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <WalletOutlined style={{ marginInlineEnd: '8px', color: '#1890ff' }} />
              <span>{t('orderDetailDrawer.giftWrapTax', 'Gift Wrap Tax')}</span>
            </div>
            <div style={{ fontWeight: '500', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(orderData.gift_wrap_tax || 0)}
            </div>
          </div>

          {/* Subtotal */}
          <Divider style={{ margin: "12px 0" }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <WalletOutlined style={{ marginInlineEnd: '8px', color: '#1890ff' }} />
              <span style={{ fontWeight: '600' }}>{t('orderDetailDrawer.subtotal', 'Subtotal')}</span>
            </div>
            <div style={{ fontWeight: '600', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(
                totalUnitSalesPriceTotal + 
                totalTax + // Use pre-calculated totalTax instead of complex calculation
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <TagOutlined style={{ marginInlineEnd: '8px', color: '#1890ff' }} />
              <span>{t('orderDetailDrawer.itemPromotionDiscount', 'Item Promotion Discount')}</span>
            </div>
            <div style={{ fontWeight: '500', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(orderData.item_promotion_discount || 0)}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <TagOutlined style={{ marginInlineEnd: '8px', color: '#1890ff' }} />
              <span>{t('orderDetailDrawer.shippingPromotionDiscount', 'Shipping Promotion Discount')}</span>
            </div>
            <div style={{ fontWeight: '500', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(orderData.ship_promotion_discount || 0)}
            </div>
          </div>

          {/* <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <TagOutlined style={{ marginInlineEnd: '8px', color: '#1890ff' }} />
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
            <div style={{ fontSize: '11px', color: '#666', marginInlineStart: '24px', marginBlockEnd: '8px' }}>
              (includes bundle offer)
            </div>
          )} */}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <TagOutlined style={{ marginInlineEnd: '8px', color: '#1890ff' }} />
              <span>{t('orderDetailDrawer.orderCoupons', 'Order Coupons')}</span>
            </div>
            <div style={{ fontWeight: '500', minWidth: '120px', textAlign: 'right' }}>
              {formatCurrency(computedOrderCouponTotal || 0)}
            </div>
          </div>

          {/* Total Discounts */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <TagOutlined style={{ marginInlineEnd: '8px', color: '#1890ff' }} />
              <span style={{ fontWeight: '600' }}>{t('orderDetailDrawer.totalDiscountsCoupons', 'Total Discounts & Coupons')}</span>
            </div>
            <div style={{ fontWeight: '600', minWidth: '120px', textAlign: 'right' }}>
              - {formatCurrency(
                (orderData.item_promotion_discount || 0) + 
                (orderData.ship_promotion_discount || 0) + 
                (computedOrderCouponTotal || 0)
              )}
            </div>
          </div>

          {/* Final Total */}
          <Divider style={{ margin: "12px 0" }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <WalletOutlined style={{ marginInlineEnd: '8px', color: '#1890ff' }} />
              <span style={{ fontWeight: '700', fontSize: '16px' }}>{t('orderDetailDrawer.finalTotal', 'Final Total')}</span>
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
              <span className="fs-6">{t('orderDetailDrawer.orderTimeLine', 'Order TimeLine')}</span>
            </Space>
          }
        >
          <DetailItem
            icon={<ClockCircleOutlined />}
            label={t('orderDetailDrawer.purchaseDate', 'Purchase Date')}
            value={
              orderData.purchase_date
                ? new Date(orderData.purchase_date).toLocaleDateString()
                : "16/06/2025"
            }
          />
          <DetailItem
            icon={<SyncOutlined />}
            label={t('orderDetailDrawer.lastUpdated', 'Last Updated')}
            value={
              orderData.last_updated_date
                ? new Date(orderData.last_updated_date).toLocaleDateString()
                : orderData.purchase_date
                  ? new Date(orderData.purchase_date).toLocaleDateString()
                  : "-"
            }
          />
        </Card>

        <Card
          className="info-card"
          title={
            <Space>
              <GlobalOutlined className="fs-6 mt-1" />
              <span className="fs-6">{t('orderDetailDrawer.channelInformation', 'Channel Information')}</span>
            </Space>
          }
        >
          <Row gutter={16}>
            <Col span={12}>
              <DetailItem
                icon={<ShopOutlined />}
                label={t('orderDetailDrawer.salesChannel', 'Sales Channel')}
                value={orderData.sales_channel || t('orderDetailDrawer.notAvailable', 'N/A')}
              />
              <DetailItem
                icon={<BoxPlotOutlined />}
                label={t('orderDetailDrawer.fulfillment', 'Fulfillment')}
                value={orderData.fulfillment_channel || t('orderDetailDrawer.notAvailable', 'N/A')}
              />
            </Col>
            <Col span={12}>
              <DetailItem
                icon={<GlobalOutlined />}
                label={t('orderDetailDrawer.marketplace', 'Marketplace')}
                value={orderData.marketplace || "Saudi Arabia"}
              />
              <DetailItem
                icon={<UserOutlined />}
                label={t('orderDetailDrawer.businessOrder', 'Business Order')}
                value={orderData.is_business_order ? t('orderDetailDrawer.yes', 'Yes') : t('orderDetailDrawer.no', 'No')}
              />
            </Col>
          </Row>
        </Card>

        {/* <Card
          className="info-card"
          title={
            <Space>
              <WalletOutlined className="fs-6" />
              <span className="fs-6">Pricing & Charges</span>
            </Space>
          }
        >
          <Row gutter={16}>
            <Col span={12}>
              <DetailItem
                icon={<WalletOutlined />}
                label="Item Price"
                value={formatNumber(orderData.item_price, true)}
              />
              <DetailItem
                icon={<WalletOutlined />}
                label="Item Tax"
                value={formatNumber(orderData.item_vat || orderData.item_tax || 0, true)}
              />
            </Col>
            <Col span={12}>
              <DetailItem
                icon={<WalletOutlined />}
                label="Shipping Price"
                value={formatNumber(orderData.shipping_price || 0, true)}
              />
              <DetailItem
                icon={<WalletOutlined />}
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
                icon={<WalletOutlined />}
                label="Gift Wrap Price"
                value={formatNumber(orderData.gift_wrap_price || 0, true)}
              />
              <DetailItem
                icon={<WalletOutlined />}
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
              <span className="fs-6">{t('orderDetailDrawer.shippingDetails', 'Shipping Details')}</span>
            </Space>
          }
        >
          <Row gutter={16}>
            <Col span={12}>
              <DetailItem
                icon={<UserOutlined />}
                label={t('orderDetailDrawer.shipperName', 'Shipper Name')}
                value={orderData.shipper_name || "الفرع الرئيسي"}
              />
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <DetailItem
                icon={<BoxPlotOutlined />}
                label={t('orderDetailDrawer.serviceLevel', 'Service Level')}
                value={orderData.ship_service_level || t('orderDetailDrawer.notAvailable', 'N/A')}
              />
              <DetailItem
                icon={<UserOutlined />}
                label={t('orderDetailDrawer.receiverName', 'Receiver Name')}
                value={orderData.receiver_name || "Mohammed a"}
              />
            </Col>
            <Col span={12}>
              <DetailItem
                icon={<ShopOutlined />}
                label={t('orderDetailDrawer.shippingCompany', 'Shipping Company')}
                value={orderData.shipping_company || orderData.shipper_name || "سلة - جي اند تي اكسبريس"}
              />
              <DetailItem
                icon={<BarcodeOutlined />}
                label={t('orderDetailDrawer.shippingId', 'Shipping ID')}
                value={orderData.shipping_id || t('orderDetailDrawer.notAvailable', 'N/A')}
              />
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <DetailItem
                icon={<SyncOutlined />}
                label={t('orderDetailDrawer.shipmentStatus', 'Shipment Status')}
                value={orderData.shipment_status ? t(`orderDetailDrawer.${orderData.shipment_status.toLowerCase()}`, orderData.shipment_status) : t('orderDetailDrawer.pending', 'pending')}
              />
            </Col>
            <Col span={12}>
              <DetailItem
                icon={<TagOutlined />}
                label={t('orderDetailDrawer.shipmentType', 'Shipment Type')}
                value={orderData.shipment_type ? t(`orderDetailDrawer.${orderData.shipment_type.toLowerCase()}`, orderData.shipment_type) : t('orderDetailDrawer.shipment', 'shipment')}
              />
            </Col>
          </Row>
          <Divider style={{ margin: "12px 0" }} />
          <Text type="secondary">{t('orderDetailDrawer.shippingAddress', 'Shipping Address')}</Text>
          <div className="shipping-address">{formattedAddress || "-"}</div>
        </Card>
      </DrawerWrapper>
    </Drawer>
  );
};

export default OrderDetailDrawer;
