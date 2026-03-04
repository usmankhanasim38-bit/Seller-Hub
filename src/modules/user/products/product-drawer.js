import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Drawer, Descriptions, Image, Tag, Space, Divider, Typography, Button, Tooltip, Modal, message } from "antd";
import { Icon } from "@iconify/react/dist/iconify.js";
import { MakeApiCall } from "../../../apis";

const { Title, Text, Paragraph } = Typography;

function ProductDrawer({ visible, onClose, product, userData, onDelete, useCatalogApi, productCatalogId, catalogInfo, catalogId }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [localProduct, setLocalProduct] = useState(product);
  const [loading, setLoading] = useState(false);
  
  // Fetch product data when drawer opens
  useEffect(() => {
    const fetchProductData = async () => {
      if (!visible || !product?.product_id) return;
      
      // If useCatalogApi is true, fetch from catalog API
      if (useCatalogApi && productCatalogId) {
        setLoading(true);
        try {
          const response = await MakeApiCall(
            `products/${product.product_id}/platform-data?product_catalog_id=${productCatalogId}&mapping_type=catalog`,
            "get",
            null,
            true,
            {},
            userData?.token
          );
          
          if (response?.status === true && response.data) {
            // Transform catalog API response to match product structure
            const catalogData = response.data;
            const platformMapping = catalogData.platform_mappings?.[0];
            
            if (platformMapping) {
              const transformedProduct = {
                product_id: catalogData.product_id,
                name: platformMapping.platform_name,
                name_en: platformMapping.platform_name_en,
                name_ar: platformMapping.platform_name_ar,
                sku: platformMapping.platform_sku,
                status: platformMapping.platform_status,
                upc_ean: platformMapping.platform_upc_ean,
                product_type: platformMapping.platform_product_type,
                
                // Descriptions
                description: platformMapping.platform_description,
                description_en: platformMapping.platform_description_en,
                description_ar: platformMapping.platform_description_ar,
                short_description: platformMapping.platform_short_description,
                short_description_en: platformMapping.platform_short_description_en,
                short_description_ar: platformMapping.platform_short_description_ar,
                
                // Price from platform_price or nested prices array
                price: {
                  price: parseFloat(platformMapping.platform_price || platformMapping.prices?.[0]?.productPrice?.price || 0),
                  compare_at_price: parseFloat(platformMapping.prices?.[0]?.productPrice?.compare_at_price || 0),
                  cost_price: parseFloat(platformMapping.prices?.[0]?.productPrice?.cost_price || 0),
                  currency: platformMapping.platform_currency || platformMapping.prices?.[0]?.productPrice?.currency || 'USD',
                  is_active: platformMapping.prices?.[0]?.productPrice?.is_active
                },
                
                // Inventory
                inventory: platformMapping.inventory?.[0]?.productInventory ? {
                  quantity: platformMapping.inventory[0].productInventory.quantity,
                  reserved_quantity: platformMapping.inventory[0].productInventory.reserved_quantity,
                  low_stock_threshold: platformMapping.inventory[0].productInventory.low_stock_threshold,
                  stock_status: platformMapping.inventory[0].productInventory.stock_status,
                  allow_backorders: platformMapping.inventory[0].productInventory.allow_backorders,
                  location_id: platformMapping.inventory[0].productInventory.location_id
                } : null,
                
                // Weight & Dimensions
                weight: platformMapping.platform_weight ? parseFloat(platformMapping.platform_weight) : null,
                weight_unit: platformMapping.platform_weight_unit,
                dimensions: {
                  length: platformMapping.platform_length ? parseFloat(platformMapping.platform_length) : null,
                  width: platformMapping.platform_width ? parseFloat(platformMapping.platform_width) : null,
                  height: platformMapping.platform_height ? parseFloat(platformMapping.platform_height) : null,
                  unit: platformMapping.platform_dimension_unit
                },
                
                // Product flags
                requires_shipping: platformMapping.platform_requires_shipping,
                is_taxable: platformMapping.platform_is_taxable,
                is_virtual: platformMapping.platform_is_virtual,
                is_downloadable: platformMapping.platform_is_downloadable,
                
                // Quantities
                min_order_quantity: platformMapping.platform_min_order_quantity,
                max_order_quantity: platformMapping.platform_max_order_quantity,
                
                // Rating
                rating: platformMapping.platform_rating,
                review_count: platformMapping.platform_review_count,
                
                // SEO
                meta_title: platformMapping.platform_meta_title,
                meta_description: platformMapping.platform_meta_description,
                meta_keywords: platformMapping.platform_meta_keywords,
                
                // Images
                images: platformMapping.images || [],
                
                // Attributes - transform to match expected structure
                attributes: platformMapping.attributes?.map(attr => ({
                  id: attr.product_attribute_id,
                  name: attr.productAttribute?.name,
                  slug: attr.productAttribute?.slug,
                  type: attr.productAttribute?.type,
                  is_filterable: attr.productAttribute?.is_filterable,
                  is_visible: attr.productAttribute?.is_visible,
                  is_variant_attribute: attr.productAttribute?.is_variant_attribute,
                  position: attr.position,
                  values: attr.productAttribute?.values || []
                })) || [],
                
                // Categories - transform to match expected structure
                categories: platformMapping.categories?.map(cat => ({
                  id: cat.category_id,
                  name: cat.category?.name,
                  name_en: cat.category?.name_en,
                  name_ar: cat.category?.name_ar,
                  is_primary: cat.is_primary
                })) || [],
                
                // Brands - transform to match expected structure
                brands: platformMapping.brands?.map(br => ({
                  id: br.brand_id,
                  name: br.brand?.name,
                  name_en: br.brand?.name_en,
                  name_ar: br.brand?.name_ar,
                  logo_url: br.brand?.logo_url,
                  website_url: br.brand?.website_url,
                  description: br.brand?.description,
                  description_en: br.brand?.description_en,
                  description_ar: br.brand?.description_ar,
                  platform: br.brand?.platform
                })) || [],
                
                // Variants - transform to match expected structure
                variants: platformMapping.variants?.map(varMapping => ({
                  id: varMapping.variant_id,
                  name: varMapping.variant?.name,
                  sku: varMapping.variant?.sku,
                  barcode: varMapping.variant?.barcode,
                  price: parseFloat(varMapping.variant?.price || varMapping.variantPricePlatformMappings?.[0]?.variantPrice?.price || 0),
                  compare_at_price: parseFloat(varMapping.variant?.compare_at_price || varMapping.variantPricePlatformMappings?.[0]?.variantPrice?.compare_at_price || 0),
                  cost_price: parseFloat(varMapping.variant?.cost_price || varMapping.variantPricePlatformMappings?.[0]?.variantPrice?.cost_price || 0),
                  currency: varMapping.variantPricePlatformMappings?.[0]?.variantPrice?.currency || 'USD',
                  weight: varMapping.variant?.weight,
                  image_url: varMapping.variant?.image_url
                })) || [],
                
                // Catalog info
                catalog: platformMapping.catalog,
                product_catalog_id: platformMapping.id,
                
                // Platform identifiers & sync info
                platform_product_id: platformMapping.platform_product_id,
                platform_variant_id: platformMapping.platform_variant_id,
                platform_url: platformMapping.platform_url,
                sync_status: platformMapping.sync_status,
                sync_error: platformMapping.sync_error,
                synced_at: platformMapping.synced_at
              };
              setLocalProduct(transformedProduct);
            } else {
              message.error(t("products.errorFetchingDetails", "Error fetching product details"));
            }
          } else {
            message.error(response?.message || t("products.errorFetchingDetails", "Error fetching product details"));
          }
        } catch (error) {
          console.error("Error fetching product data:", error);
          message.error(t("products.errorFetchingDetails", "Error fetching product details"));
        } finally {
          setLoading(false);
        }
      } else {
        // Use the product data passed as prop
        setLocalProduct(product);
      }
    };
    
    fetchProductData();
  }, [visible, product, useCatalogApi, productCatalogId, userData?.token, t]);
  
  if (!localProduct) return null;

  // Helper function to get localized field value
  const getLocalizedValue = (enField, arField, fallbackField) => {
    const isArabic = i18n.language === 'ar';
    if (isArabic) {
      return arField || enField || fallbackField || "";
    }
    return enField || arField || fallbackField || "";
  };

  const handleEdit = async () => {
    // If opened from catalog, fetch platform data and navigate to publish page
    if (useCatalogApi && productCatalogId) {
      setLoading(true);
      try {
        const response = await MakeApiCall(
          `products/${localProduct.product_id}/platform-data?product_catalog_id=${productCatalogId}&mapping_type=catalog`,
          "get",
          null,
          true,
          {},
          userData?.token
        );

        if (response?.status === true && response.data) {
          const platformMapping = response.data.platform_mappings?.[0];
          
          if (platformMapping) {
            const platformData = {
              id: productCatalogId,
              marketplace_name: catalogInfo?.display_name || catalogInfo?.name,
              catalog_id: catalogId, // Include catalog_id for navigation back
              ...platformMapping
            };
            
            onClose();
            navigate(`/products/publish?id=${localProduct.product_id}`, {
              state: { platformData }
            });
          } else {
            message.error(t("products.platformDataNotFound", "Platform data not found"));
          }
        } else {
          message.error(t("products.failedToFetchPlatformData", "Failed to fetch platform data"));
        }
      } catch (error) {
        console.error("Error fetching platform data:", error);
        message.error(t("products.failedToFetchPlatformData", "Failed to fetch platform data"));
      } finally {
        setLoading(false);
      }
    } else {
      // Default behavior: navigate to add page
      onClose();
      navigate(`/products/add?id=${localProduct.product_id}`);
    }
  };

  const handleDelete = () => {
    // Use different modal messages and API endpoint for catalog context
    const isFromCatalog = useCatalogApi && productCatalogId;
    
    Modal.confirm({
      title: isFromCatalog 
        ? t("products.deletePlatformConfirm", "Delete Platform Listing")
        : t("products.deleteConfirmTitle", "Delete Product"),
      content: isFromCatalog
        ? t("products.deletePlatformMessage", "Are you sure you want to remove this product from the platform?")
        : t("products.deleteConfirmMessage", "Are you sure you want to delete this product? This action cannot be undone."),
      okText: t("buttons.delete", "Delete"),
      okType: "danger",
      cancelText: t("buttons.cancel", "Cancel"),
      onOk: async () => {
        try {
          const endpoint = isFromCatalog
            ? `products/${localProduct.product_id}/platform-data/${productCatalogId}`
            : `products/${localProduct.product_id}`;
            
          const response = await MakeApiCall(
            endpoint,
            "delete",
            null,
            true,
            {},
            userData?.token
          );

          if (response?.status === true) {
            message.success(
              isFromCatalog
                ? t("products.platformDeleteSuccess", "Platform listing removed successfully!")
                : t("products.deleteSuccess", "Product deleted successfully!")
            );
            onClose();
            if (onDelete) onDelete();
          } else {
            message.error(
              response?.message ||
                (isFromCatalog
                  ? t("products.platformDeleteError", "Failed to remove platform listing")
                  : t("products.deleteError", "Failed to delete product"))
            );
          }
        } catch (error) {
          console.error("Error deleting:", error);
          message.error(
            isFromCatalog
              ? t("products.platformDeleteError", "Failed to remove platform listing")
              : t("products.deleteError", "Failed to delete product")
          );
        }
      },
    });
  };


  return (
    <Drawer
      title={
        <Space direction="vertical" size={0}>
          <Title level={4} style={{ margin: 0 }}>
            {t("products.productDetails")}
          </Title>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {t("products.productID")}: {localProduct?.product_id || "-"}
          </Text>
        </Space>
      }
      placement="right"
      width={720}
      onClose={onClose}
      open={visible}
      loading={loading}
    >
      {/* Product Image Gallery */}
      {localProduct?.images && localProduct.images.length > 0 && (
        <>
          <Title level={5}>{t("products.productImages")}</Title>
          <Space size="middle" wrap style={{}}>
            {localProduct.images.map((img) => (
              <Image
                key={img.id}
                width={100}
                height={100}
                src={img.url}
                alt={img.alt_text || localProduct.name}
                style={{ objectFit: "cover", borderRadius: 8 }}
                fallback="data:image/png;base64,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"
              />
            ))}
          </Space>
          <Divider />
        </>
      )}

      {/* Basic Information */}
      <Descriptions title={t("products.basicInformation")} column={1} bordered>
        <Descriptions.Item label={t("products.productName")}>
          {getLocalizedValue(localProduct.name_en, localProduct.name_ar, localProduct.name) || "-"}
        </Descriptions.Item>
        <Descriptions.Item label={t("products.sku")}>
          {localProduct.sku || "-"}
        </Descriptions.Item>
        {useCatalogApi && catalogInfo && (
          <Descriptions.Item label={t("products.marketplace", "Marketplace")}>
            <Tag>
              {catalogInfo.display_name || catalogInfo.name || "-"}
            </Tag>
          </Descriptions.Item>
        )}
        <Descriptions.Item label={t("products.price")}>
          {localProduct.price?.price ? (
            <Text strong style={{ fontSize: 16 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", direction: "ltr" }}>
                {localProduct.price.currency?.toUpperCase() === "USD" ? (
                  <span>$</span>
                ) : (
                  <img src="/assets/SAR.png" alt="SAR" style={{ width: "12px", height: "12px" }} />
                )}
                {localProduct.price.price.toFixed(2)}
              </span>
            </Text>
          ) : (
            "-"
          )}
        </Descriptions.Item>
        <Descriptions.Item label={t("products.status")}>
          <Tag color="default">
            {localProduct.status ? t(`products.${localProduct.status.toLowerCase()}`, localProduct.status.toUpperCase()) : "-"}
          </Tag>
        </Descriptions.Item>
        <Descriptions.Item label={t("products.description")}>
          {(() => {
            const description = getLocalizedValue(localProduct.description_en, localProduct.description_ar, localProduct.description);
            return description ? (
              <Paragraph
                ellipsis={{ rows: 3, expandable: true, symbol: t("products.more") }}
              >
                {description}
              </Paragraph>
            ) : "-";
          })()}
        </Descriptions.Item>
      </Descriptions>

      <Divider />

      {/* Price Information */}
      {localProduct?.price && (
        <>
          <Descriptions title={t("products.pricing")} column={2} bordered>
            <Descriptions.Item label={t("products.price")}>
              <Text strong style={{ fontSize: 16 }}>
                <span style={{ display: "flex", alignItems: "center", gap: "6px", direction: "ltr" }}>
                  {localProduct.price.currency?.toUpperCase() === "USD" ? (
                    <span>$</span>
                  ) : (
                    <img src="/assets/SAR.png" alt="SAR" style={{ width: "12px", height: "12px" }} />
                  )}
                  {localProduct.price.price?.toFixed(2)}
                </span>
              </Text>
            </Descriptions.Item>
           
            <Descriptions.Item label={t("products.comparePrice")}>
              {localProduct.price.compare_at_price && localProduct.price.compare_at_price > 0 ? (
                <Text delete type="secondary">
                  <span style={{ display: "flex", alignItems: "center", gap: "6px", direction: "ltr" }}>
                    {localProduct.price.currency?.toUpperCase() === "USD" ? (
                      <span>$</span>
                    ) : (
                      <img src="/assets/SAR.png" alt="SAR" style={{ width: "12px", height: "12px" }} />
                    )}
                    {localProduct.price.compare_at_price.toFixed(2)}
                  </span>
                </Text>
              ) : "-"}
            </Descriptions.Item>
           
          </Descriptions>
          <Divider />
        </>
      )}

      {/* Marketplaces Information */}
      {localProduct.platforms && localProduct.platforms.length > 0 && (
        <>
          <Title level={5}>{t("products.marketplaces")}</Title>
          <Space direction="vertical" style={{ width: "100%"}}>
            {localProduct.platforms.map((platform) => (
              <div key={platform.id}>
                <div style={{ 
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "8px",
                  marginBottom: "8px"
                }}>
                  <Button
                    size="small"
                    onClick={() => {
                      onClose(); // Close the drawer
                      navigate(`/products/publish?id=${localProduct.product_id}`, { 
                        state: { platformData: platform } 
                      });
                    }}
                    style={{ 
                      borderColor: "#263e47",
                      color: "#263e47",
                      fontSize: "14px",
                      borderRadius: "8px",
                      height: "32px",
                      padding: "0 12px",
                      fontWeight: "500"
                    }}
                  >
                    {t("buttons.edit")}
                  </Button>
                  <Button
                    size="small"
                    onClick={() => {
                      Modal.confirm({
                        title: t("products.deletePlatformConfirm", "Delete Platform Listing"),
                        content: t("products.deletePlatformMessage", "Are you sure you want to remove this product from the platform?"),
                        okText: t("buttons.delete", "Delete"),
                        okType: "danger",
                        cancelText: t("buttons.cancel", "Cancel"),
                        centered: true,
                        onOk: async () => {
                          try {
                            const response = await MakeApiCall(
                              `products/${localProduct.product_id}/platform-data/${platform.id}`,
                              "delete",
                              null,
                              true,
                              {},
                              userData?.token
                            );

                            if (response?.status === true) {
                              message.success(
                                t("products.platformDeleteSuccess", "Platform listing removed successfully!")
                              );
                              // Optimistic update: Remove deleted platform from local state
                              setLocalProduct(prev => ({
                                ...prev,
                                platforms: prev.platforms.filter(p => p.id !== platform.id)
                              }));
                              // Trigger parent list refresh
                              if (onDelete) onDelete();
                            } else {
                              message.error(
                                response?.message ||
                                  t("products.platformDeleteError", "Failed to remove platform listing")
                              );
                            }
                          } catch (error) {
                            console.error("Error deleting platform listing:", error);
                            message.error(
                              t("products.platformDeleteError", "Failed to remove platform listing")
                            );
                          }
                        },
                      });
                    }}
                    style={{ 
                      borderColor: "#d9534f",
                      color: "#d9534f",
                      fontSize: "14px",
                      borderRadius: "8px",
                      height: "32px",
                      padding: "0 12px",
                      fontWeight: "500",
                      backgroundColor: "transparent"
                    }}
                  >
                    {t("buttons.delete")}
                  </Button>
                </div>
                <Descriptions 
                  bordered 
                  size="small" 
                  column={1}
                  labelStyle={{ width: '200px', fontWeight: 500 }}
                >
                  <Descriptions.Item label={t("products.platform")}>
                  <Tag>
                    {platform.platform_name}
                  </Tag>
                </Descriptions.Item>
                {platform.platform_product_id && (
                  <Descriptions.Item label={t("products.platformProductID")}>
                    {platform.platform_product_id}
                  </Descriptions.Item>
                )}
                
                  <Descriptions.Item label={t("products.platformSKU")}>
                    {platform.platform_sku || "-"}
                  </Descriptions.Item>
                
                {platform.platform_status && (
                  <Descriptions.Item label={t("products.status")}>
                    <Tag>
                      {t(`products.${platform.platform_status.toLowerCase()}`, platform.platform_status.toUpperCase())}
                    </Tag>
                  </Descriptions.Item>
                )}
                {platform.sync_status && (
                  <Descriptions.Item label={t("products.syncStatus")}>
                    <Tag>
                      {platform.sync_status}
                    </Tag>
                  </Descriptions.Item>
                )}
                {platform.platform_url && (
                  <Descriptions.Item label={t("products.productURL")}>
                    <a
                      href={platform.platform_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {t("products.viewOnStore")} {platform.platform_name}
                      <Icon
                        icon="solar:arrow-right-up-linear"
                        style={{ marginLeft: 4 }}
                      />
                    </a>
                  </Descriptions.Item>
                )}
                </Descriptions>
              </div>
            ))}
          </Space>
          <Divider />
        </>
      )}

      {/* Categories */}
      {localProduct.categories && localProduct.categories.length > 0 && (
        <>
          <Title level={5}>{t("products.categories")}</Title>
          <Space size={[0, 8]} wrap style={{}}>
            {localProduct.categories.map((category) => (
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
      {localProduct.brands && localProduct.brands.length > 0 && (
        <>
          <Title level={5}>{t("products.brands")}</Title>
          <Space direction="vertical" style={{ width: "100%", marginBottom: 24 }}>
            {localProduct.brands.map((brand) => (
              <Descriptions key={brand.id} bordered size="small" column={1}>
                <Descriptions.Item label={t("products.brandName")}>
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
                  <Descriptions.Item label={t("products.description")}>
                    {brand.description}
                  </Descriptions.Item>
                )}
                {brand.website_url && (
                  <Descriptions.Item label={t("products.website")}>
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
                  <Descriptions.Item label={t("products.platform")}>
                    <Tag>{brand.platform}</Tag>
                  </Descriptions.Item>
                )}
              </Descriptions>
            ))}
          </Space>
          <Divider />
        </>
      )}

      {/* Variants */}
      {localProduct.variants && localProduct.variants.length > 0 && (
        <>
          <Title level={5}>{t("products.variantPrices")}</Title>
          <Space direction="vertical" style={{ width: "100%" }}>
            {localProduct.variants.map((variant) => (
              <Descriptions key={variant.id} bordered size="small" column={2}>
                <Descriptions.Item label={t("products.variant")} span={2}>
                  <Text >{variant.name || "-"}</Text>
                  <Text type="secondary" style={{ marginLeft: 8 }}>
                    ({variant.sku || "-"})
                  </Text>
                </Descriptions.Item>
                <Descriptions.Item label={t("products.price")}>
                  <Text strong>
                    <span style={{ display: "flex", alignItems: "center", gap: "6px", direction: "ltr" }}>
                      {variant.currency?.toUpperCase() === "USD" ? (
                        <span>$</span>
                      ) : (
                        <img src="/assets/SAR.png" alt="SAR" style={{ width: "12px", height: "12px" }} />
                      )}
                      {variant.price?.toFixed(2) || "-"}
                    </span>
                  </Text>
                </Descriptions.Item>
                <Descriptions.Item 
                  label={t("products.comparePrice")}
                  style={
                    !(variant.compare_at_price && variant.compare_at_price > 0)
                      ? { display: 'none' }
                      : undefined
                  }
                >
                  {variant.compare_at_price && variant.compare_at_price > 0 && (
                    <Text delete type="secondary">
                      <span style={{ display: "flex", alignItems: "center", gap: "6px", direction: "ltr" }}>
                        {variant.currency?.toUpperCase() === "USD" ? (
                          <span>$</span>
                        ) : (
                          <img src="/assets/SAR.png" alt="SAR" style={{ width: "12px", height: "12px" }} />
                        )}
                        {variant.compare_at_price.toFixed(2)}
                      </span>
                    </Text>
                  )}
                </Descriptions.Item>
              </Descriptions>
            ))}
          </Space>
          <Divider />
        </>
      )}

      {/* Product Attributes (Options) */}
      {((localProduct.product_attributes && localProduct.product_attributes.length > 0) || 
        (localProduct.attributes && localProduct.attributes.length > 0)) && (
        <>
          <Title level={5}>{t("products.options", "Options")}</Title>
          <Space direction="vertical" style={{ width: "100%" }}>
            {(localProduct.product_attributes || localProduct.attributes)?.map((attr, index) => (
              <Descriptions key={attr.id || index} bordered size="small" column={1}>
                <Descriptions.Item label={t("products.optionName")}>
                  <Text strong>{attr.name || "-"}</Text>
                </Descriptions.Item>
                <Descriptions.Item label={t("products.type")}>
                  <Tag color="blue">
                    {attr.type || "text"}
                  </Tag>
                </Descriptions.Item>
                {attr.values && attr.values.length > 0 && (
                  <Descriptions.Item label={t("products.optionValues", "Values")}>
                    <Space direction="vertical" style={{ width: "100%" }} size="small">
                      {/* Header Row */}
                      <div 
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "6px 12px",
                          backgroundColor: "#fafafa",
                          borderRadius: "4px",
                          border: "1px solid #d9d9d9"
                        }}
                      >
                        <Text strong >{t("products.name", "Name")}</Text>
                        <Text strong >{t("products.price", "Price")}</Text>
                      </div>
                      {/* Value Rows */}
                      {attr.values.map((val, valIndex) => (
                        <div 
                          key={val.id || valIndex}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "6px 12px",
                            backgroundColor: "#f5f5f5",
                            borderRadius: "4px",
                            border: "1px solid #e8e8e8"
                          }}
                        >
                          <Text>{val.value}</Text>
                          {val.price && parseFloat(val.price) !== 0 ? (
                            <Text>
                              {parseFloat(val.price).toFixed(2)}
                            </Text>
                          ) : (
                            <Text type="secondary">0.00</Text>
                          )}
                        </div>
                      ))}
                    </Space>
                  </Descriptions.Item>
                )}
              </Descriptions>
            ))}
          </Space>
          <Divider />
        </>
      )}

      {/* Additional Details */}
      <Descriptions title={t("products.additionalDetails")} column={2} bordered>
        <Descriptions.Item label={t("products.productType")}>
          {localProduct.product_type || "-"}
        </Descriptions.Item>
        <Descriptions.Item label={t("products.weight")}>
          {localProduct.weight ? `${localProduct.weight} ${localProduct.weight_unit || "kg"}` : "-"}
        </Descriptions.Item>
        <Descriptions.Item label={t("products.requiresShipping")}>
          {localProduct.requires_shipping !== undefined && localProduct.requires_shipping !== null ? (
            <Tag>{localProduct.requires_shipping ? t("yes") : t("no")}</Tag>
          ) : "-"}
        </Descriptions.Item>
        <Descriptions.Item label={t("products.taxable")}>
          {localProduct.is_taxable !== undefined && localProduct.is_taxable !== null ? (
            <Tag>{localProduct.is_taxable ? t("yes") : t("no")}</Tag>
          ) : "-"}
        </Descriptions.Item>
        <Descriptions.Item label={t("products.minOrderQty")}>
          {localProduct.min_order_quantity && localProduct.min_order_quantity > 0 ? localProduct.min_order_quantity : "-"}
        </Descriptions.Item>
        <Descriptions.Item label={t("products.maxOrderQty")}>
          {localProduct.max_order_quantity && localProduct.max_order_quantity > 0 ? localProduct.max_order_quantity : "-"}
        </Descriptions.Item>
        <Descriptions.Item label={t("products.rating")}>
          {localProduct.rating && parseFloat(localProduct.rating) >= 0 ? (
            <Space>
              <Icon icon="solar:star-bold" style={{ color: "#faad14" }} />
              <Text>{parseFloat(localProduct.rating).toFixed(2)}</Text>
            </Space>
          ) : "-"}
        </Descriptions.Item>
      </Descriptions>

      {/* SEO Information */}
      <Divider />
      <Descriptions title={t("products.seo")} column={1} bordered>
        <Descriptions.Item label={t("products.metaTitle")}>
          {localProduct.meta_title || "-"}
        </Descriptions.Item>
        <Descriptions.Item label={t("products.metaDescription")}>
          {localProduct.meta_description || "-"}
        </Descriptions.Item>
      </Descriptions>

      {/* Footer Buttons */}
      <div style={{
        backgroundColor: "#fff",
        paddingTop: "16px",
        borderTop: "1px solid #f0f0f0",
        marginTop: "24px",
        display: "flex",
        justifyContent: "flex-end",
        gap: "8px"
      }}>
        <Button
          size="middle"
          onClick={handleEdit}
          loading={loading}
          style={{
            borderColor: "#263e47",
            color: "#263e47",
            fontSize: "14px",
            borderRadius: "8px",
            height: "36px",
            padding: "0 20px",
            fontWeight: "500"
          }}
        >
          {t("buttons.edit")}
        </Button>
        {useCatalogApi ? (
          <Button
            size="middle"
            onClick={handleDelete}
            style={{
              borderColor: "#d9534f",
              color: "#d9534f",
              fontSize: "14px",
              borderRadius: "8px",
              height: "36px",
              padding: "0 20px",
              fontWeight: "500",
              backgroundColor: "transparent"
            }}
          >
            {t("buttons.delete")}
          </Button>
        ) : (
          <>
            <Tooltip 
              title={localProduct.platforms && localProduct.platforms.length > 0 
                ? t("products.deleteDisabledTooltip", "Delete is not allowed because product is listed on the marketplace")
                : ""}
            >
              <Button
                size="middle"
                onClick={handleDelete}
                disabled={localProduct.platforms && localProduct.platforms.length > 0}
                style={{
                  borderColor: "#d9534f",
                  color: "#d9534f",
                  fontSize: "14px",
                  borderRadius: "8px",
                  height: "36px",
                  padding: "0 20px",
                  fontWeight: "500",
                  backgroundColor: "transparent",
                  opacity: localProduct.platforms && localProduct.platforms.length > 0 ? 0.5 : 1,
                  cursor: localProduct.platforms && localProduct.platforms.length > 0 ? "not-allowed" : "pointer"
                }}
              >
                {t("buttons.delete")}
              </Button>
            </Tooltip>
            <Button
              type="primary"
              size="middle"
              onClick={() => {
                onClose();
                navigate(`/products/publish?id=${localProduct.product_id}`);
              }}
              style={{
                fontSize: "14px",
                borderRadius: "8px",
                height: "36px",
                padding: "0 20px",
                fontWeight: "500"
              }}
            >
              {t("buttons.publish", "Publish")}
            </Button>
          </>
        )}
      </div>
    </Drawer>
  );
}

export default ProductDrawer;
