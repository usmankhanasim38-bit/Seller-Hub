import React from "react";
import { Drawer, Descriptions, Image, Tag, Space, Divider, Typography } from "antd";
import { Icon } from "@iconify/react/dist/iconify.js";

const { Title, Text, Paragraph } = Typography;

function ProductDrawer({ visible, onClose, product }) {
  if (!product) return null;

  const getStatusColor = (status) => {
    const statusColors = {
      active: "green",
      inactive: "red",
      draft: "orange",
      archived: "gray",
    };
    return statusColors[status?.toLowerCase()] || "default";
  };

  return (
    <Drawer
      title={
        <Space direction="vertical" size={0}>
          <Title level={4} style={{ margin: 0 }}>
            Product Details
          </Title>
          <Text type="secondary" style={{ fontSize: 12 }}>
            Product ID: {product.product_id}
          </Text>
        </Space>
      }
      placement="right"
      width={720}
      onClose={onClose}
      open={visible}
    >
      {/* Product Image Gallery */}
      {product.images && product.images.length > 0 && (
        <>
          <Title level={5}>Product Images</Title>
          <Space size="middle" wrap style={{ marginBottom: 24 }}>
            {product.images.map((img) => (
              <Image
                key={img.id}
                width={100}
                height={100}
                src={img.url}
                alt={img.alt_text || product.name}
                style={{ objectFit: "cover", borderRadius: 8 }}
                fallback="data:image/png;base64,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"
              />
            ))}
          </Space>
          <Divider />
        </>
      )}

      {/* Basic Information */}
      <Descriptions title="Basic Information" column={1} bordered>
        <Descriptions.Item label="Product Name">
          {product.name}
        </Descriptions.Item>
        <Descriptions.Item label="SKU">{product.sku}</Descriptions.Item>
        {product.upc_ean && (
          <Descriptions.Item label="UPC/EAN">
            {product.upc_ean}
          </Descriptions.Item>
        )}
        <Descriptions.Item label="Status">
          <Tag color={getStatusColor(product.status)}>
            {product.status?.toUpperCase()}
          </Tag>
        </Descriptions.Item>
        {product.description && (
          <Descriptions.Item label="Description">
            <Paragraph
              ellipsis={{ rows: 3, expandable: true, symbol: "more" }}
            >
              {product.description}
            </Paragraph>
          </Descriptions.Item>
        )}
      </Descriptions>

      <Divider />

      {/* Price Information */}
      {product.price && (
        <>
          <Descriptions title="Pricing" column={2} bordered>
            <Descriptions.Item label="Price">
              <Text strong style={{ fontSize: 16 }}>
                {product.price.currency} {product.price.amount?.toFixed(2)}
              </Text>
            </Descriptions.Item>
            {product.price.compare_at_price && (
              <Descriptions.Item label="Compare Price">
                <Text delete type="secondary">
                  {product.price.currency}{" "}
                  {product.price.compare_at_price?.toFixed(2)}
                </Text>
              </Descriptions.Item>
            )}
          </Descriptions>
          <Divider />
        </>
      )}

      {/* Platform Information */}
      {product.platforms && product.platforms.length > 0 && (
        <>
          <Title level={5}>Platforms</Title>
          <Space direction="vertical" style={{ width: "100%", marginBottom: 24 }}>
            {product.platforms.map((platform) => (
              <Descriptions key={platform.id} bordered size="small" column={1}>
                <Descriptions.Item label="Platform">
                  <Tag color="blue">
                    {platform.display_name || platform.name}
                  </Tag>
                </Descriptions.Item>
                {platform.platform_product_id && (
                  <Descriptions.Item label="Platform Product ID">
                    {platform.platform_product_id}
                  </Descriptions.Item>
                )}
                {platform.platform_sku && (
                  <Descriptions.Item label="Platform SKU">
                    {platform.platform_sku}
                  </Descriptions.Item>
                )}
                {platform.platform_status && (
                  <Descriptions.Item label="Status">
                    <Tag color={getStatusColor(platform.platform_status)}>
                      {platform.platform_status?.toUpperCase()}
                    </Tag>
                  </Descriptions.Item>
                )}
                {platform.platform_url && (
                  <Descriptions.Item label="Product URL">
                    <a
                      href={platform.platform_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View on {platform.display_name || platform.name}
                      <Icon
                        icon="solar:arrow-right-up-linear"
                        style={{ marginLeft: 4 }}
                      />
                    </a>
                  </Descriptions.Item>
                )}
              </Descriptions>
            ))}
          </Space>
          <Divider />
        </>
      )}

      {/* Categories */}
      {product.categories && product.categories.length > 0 && (
        <>
          <Title level={5}>Categories</Title>
          <Space size={[0, 8]} wrap style={{ marginBottom: 24 }}>
            {product.categories.map((category) => (
              <Tag
                key={category.id}
                color={category.is_primary ? "blue" : "default"}
                icon={
                  category.is_primary ? (
                    <Icon icon="solar:star-bold" />
                  ) : undefined
                }
              >
                {category.name}
              </Tag>
            ))}
          </Space>
          <Divider />
        </>
      )}

      {/* Brands */}
      {product.brands && product.brands.length > 0 && (
        <>
          <Title level={5}>Brands</Title>
          <Space direction="vertical" style={{ width: "100%", marginBottom: 24 }}>
            {product.brands.map((brand) => (
              <Descriptions key={brand.id} bordered size="small" column={1}>
                <Descriptions.Item label="Brand Name">
                  <Space>
                    {brand.logo_url && (
                      <Image
                        src={brand.logo_url}
                        width={30}
                        height={30}
                        style={{ objectFit: "contain" }}
                      />
                    )}
                    <Text strong>{brand.name}</Text>
                  </Space>
                </Descriptions.Item>
                {brand.description && (
                  <Descriptions.Item label="Description">
                    {brand.description}
                  </Descriptions.Item>
                )}
                {brand.website_url && (
                  <Descriptions.Item label="Website">
                    <a
                      href={brand.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {brand.website_url}
                    </a>
                  </Descriptions.Item>
                )}
                {brand.platform && (
                  <Descriptions.Item label="Platform">
                    <Tag>{brand.platform}</Tag>
                  </Descriptions.Item>
                )}
              </Descriptions>
            ))}
          </Space>
          <Divider />
        </>
      )}

      {/* Variant Prices */}
      {product.prices && product.prices.length > 0 && (
        <>
          <Title level={5}>Variant Prices</Title>
          <Space direction="vertical" style={{ width: "100%", marginBottom: 24 }}>
            {product.prices.map((priceData, index) => (
              <Descriptions key={index} bordered size="small" column={2}>
                <Descriptions.Item label="Variant" span={2}>
                  <Text strong>{priceData.variant_name}</Text>
                  <Text type="secondary" style={{ marginLeft: 8 }}>
                    ({priceData.variant_sku})
                  </Text>
                </Descriptions.Item>
                <Descriptions.Item label="Platform" span={2}>
                  <Tag color="blue">{priceData.platform_display_name}</Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Price">
                  <Text strong>
                    {priceData.currency} {priceData.price?.toFixed(2)}
                  </Text>
                </Descriptions.Item>
                {priceData.compare_at_price && (
                  <Descriptions.Item label="Compare Price">
                    <Text delete type="secondary">
                      {priceData.currency}{" "}
                      {priceData.compare_at_price?.toFixed(2)}
                    </Text>
                  </Descriptions.Item>
                )}
              </Descriptions>
            ))}
          </Space>
        </>
      )}

      {/* Additional Details */}
      {(product.product_type ||
        product.weight ||
        product.requires_shipping !== undefined ||
        product.is_taxable !== undefined ||
        product.rating ||
        product.review_count) && (
        <>
          <Divider />
          <Descriptions title="Additional Details" column={2} bordered>
            {product.product_type && (
              <Descriptions.Item label="Product Type">
                {product.product_type}
              </Descriptions.Item>
            )}
            {product.weight && (
              <Descriptions.Item label="Weight">
                {product.weight} {product.weight_unit || "kg"}
              </Descriptions.Item>
            )}
            {product.requires_shipping !== undefined && (
              <Descriptions.Item label="Requires Shipping">
                <Tag color={product.requires_shipping ? "green" : "red"}>
                  {product.requires_shipping ? "Yes" : "No"}
                </Tag>
              </Descriptions.Item>
            )}
            {product.is_taxable !== undefined && (
              <Descriptions.Item label="Taxable">
                <Tag color={product.is_taxable ? "green" : "red"}>
                  {product.is_taxable ? "Yes" : "No"}
                </Tag>
              </Descriptions.Item>
            )}
            {product.min_order_quantity && (
              <Descriptions.Item label="Min Order Qty">
                {product.min_order_quantity}
              </Descriptions.Item>
            )}
            {product.max_order_quantity && (
              <Descriptions.Item label="Max Order Qty">
                {product.max_order_quantity}
              </Descriptions.Item>
            )}
            {product.rating && (
              <Descriptions.Item label="Rating">
                <Space>
                  <Icon icon="solar:star-bold" style={{ color: "#faad14" }} />
                  <Text>{product.rating}</Text>
                  {product.review_count && (
                    <Text type="secondary">({product.review_count} reviews)</Text>
                  )}
                </Space>
              </Descriptions.Item>
            )}
          </Descriptions>
        </>
      )}

      {/* SEO Information */}
      {(product.meta_title || product.meta_description) && (
        <>
          <Divider />
          <Descriptions title="SEO" column={1} bordered>
            {product.meta_title && (
              <Descriptions.Item label="Meta Title">
                {product.meta_title}
              </Descriptions.Item>
            )}
            {product.meta_description && (
              <Descriptions.Item label="Meta Description">
                {product.meta_description}
              </Descriptions.Item>
            )}
          </Descriptions>
        </>
      )}
    </Drawer>
  );
}

export default ProductDrawer;
