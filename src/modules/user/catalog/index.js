import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useLocation } from "react-router-dom";
import { Wrapper } from "./style";
import {
  Col,
  Row,
  Card,
  Table,
  Select,
  Tag,
  Avatar,
  Space,
  message,
  Button,
  Typography,
  Checkbox,
  Tooltip,
  Modal,
} from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { Icon } from "@iconify/react/dist/iconify.js";
import { MakeApiCall } from "../../../apis";
import { ConvertParams, PaginationConfig } from "../../../config";
import ProductDrawer from "../products/product-drawer";
import DebouncedSearch from "../../../components/debounced-search";
import exportIcon from "../../../components/icons/export.svg";
import amazonIcon from "../../../components/icons/amazon.svg";
import noonIcon from "../../../components/icons/noon.svg";
import sallaIcon from "../../../components/icons/salla.svg";
import zidIcon from "../../../components/icons/zid.svg";
import trendyolIcon from "../../../components/icons/trendyol.svg";

const { Option } = Select;

function Catalog({ userData }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [catalogInfo, setCatalogInfo] = useState(null);
  
  const [filterData, setFilterData] = useState({
    search: "",
    platform: null,
    status: null,
    category_id: null,
    sort: null,
  });
  
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [platformLogos, setPlatformLogos] = useState({});
  const [dropdownData, setDropdownData] = useState({
    platforms: [],
    categories: [],
  });
  const [selectedProductCatalogId, setSelectedProductCatalogId] = useState(null);
  const [selectedCatalogInfo, setSelectedCatalogInfo] = useState(null);

  // Fallback local icon mapping
  const localIconMap = {
    'amazon': amazonIcon,
    'noon': noonIcon,
    'salla': sallaIcon,
    'zid': zidIcon,
    'trendyol': trendyolIcon,
  };

  // Marketplace icon mapping function with API + fallback
  const getMarketplaceIcon = (platformName) => {
    // Ensure platformName is a string
    if (!platformName || typeof platformName !== 'string') {
      return null;
    }
    
    const normalizedName = platformName.toLowerCase();
    
    // First try API logo
    if (platformLogos[normalizedName]) {
      return platformLogos[normalizedName];
    }
    
    // Fallback to local SVG
    return localIconMap[normalizedName] || null;
  };

  // Helper function to get localized name
  const getLocalizedName = (item) => {
    if (t && t('common.language') === 'ar') {
      return item.name_ar || item.display_name || item.name;
    }
    return item.display_name || item.name;
  };

  // Fetch products when filters or pagination changes
  useEffect(() => {
    if (userData?.token) {
      fetchProducts({
        platform: filterData.platform,
        page: currentPage,
        "per-page": pageSize,
        search: filterData.search,
        status: filterData.status,
        category_id: filterData.category_id,
        sort: filterData.sort,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, pageSize, filterData, userData?.source]);

  // Fetch platform logos and dropdown data
  useEffect(() => {
    const fetchDropdowns = async () => {
      if (!userData?.token) return;
      
      const response = await MakeApiCall(
        "dropdowns/all",
        "get",
        null,
        true,
        {},
        userData?.token
      );

      if (response) {
        const data = {
          platforms: response.platforms || [],
          categories: response.categories || [],
        };
        setDropdownData(data);
      }
    };

    const fetchPlatformLogos = async () => {
      if (!userData?.token) return;
      
      try {
        const response = await MakeApiCall(
          "marketplaces/get-source-list",
          "get",
          null,
          true,
          {},
          userData?.token
        );

        if (response?.status === true && response?.data?.source_list) {
          const logos = {};
          response.data.source_list.forEach((item) => {
            if (item.logo) {
              const normalizedName = item.source?.toLowerCase();
              logos[normalizedName] = "https://api.sellerhub.loops.sa/" + item.logo;
            }
          });
          setPlatformLogos(logos);
        }
      } catch (error) {
        console.log("Failed to fetch platform logos, using fallbacks");
      }
    };

    if (userData?.token) {
      fetchDropdowns();
      fetchPlatformLogos();
    }
  }, [userData?.token]);

  const fetchProducts = async (params) => {
    setLoading(true);
    
    // Get catalog_id from URL params
    const searchParams = new URLSearchParams(location.search);
    const catalogId = searchParams.get('catalog_id');
    
    if (!catalogId) {
      message.error("Catalog ID is required");
      setLoading(false);
      return;
    }
    
    // Build clean params object
    const cleanParams = {};
    Object.keys(params).forEach(key => {
      if (params[key] !== null && params[key] !== undefined && params[key] !== "") {
        cleanParams[key] = params[key];
      }
    });

    const response = await MakeApiCall(
      `catalogs/${catalogId}${ConvertParams(cleanParams)}`,
      "get",
      null,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      // Extract catalog info from response
      if (response.data?.catalog) {
        setCatalogInfo(response.data.catalog);
      }
      
      let filteredData = response.data.records || [];
      
      // Filter by platform on frontend only if user explicitly selected platforms
      if (filterData.platform && filterData.platform.length > 0) {
        const selectedPlatforms = filterData.platform.map(p => p.toLowerCase());
        filteredData = filteredData.filter(product => {
          if (!product.platforms || product.platforms.length === 0) return false;
          return product.platforms.some(p => 
            p.name && selectedPlatforms.includes(p.name.toLowerCase())
          );
        });
      }
      
      setData(filteredData);
      setTotalCount(filterData.platform && filterData.platform.length > 0 ? filteredData.length : (response.data.pagination?.totalCount || response.data.totalCount || 0));
    } else {
      setData([]);
      setTotalCount(0);
      message.warning(response?.message);
    }
    setLoading(false);
  };

  const handlePlatformChange = (value) => {
    setTotalCount(0);
    setData([]);
    setFilterData({ ...filterData, platform: value });
    setCurrentPage(1);
  };

  const handleStatusChange = (value) => {
    setTotalCount(0);
    setData([]);
    setFilterData({ ...filterData, status: value });
    setCurrentPage(1);
  };

  const handleCategoryChange = (value) => {
    setTotalCount(0);
    setData([]);
    setFilterData({ ...filterData, category_id: value });
    setCurrentPage(1);
  };
  
  const handleEdit = async (record) => {
    setLoading(true);
    try {
      // Get catalog_id from URL params
      const searchParams = new URLSearchParams(location.search);
      const catalogId = searchParams.get('catalog_id');
      
      // Fetch platform data from catalog API
      const response = await MakeApiCall(
        `products/${record.product_id}/platform-data?product_catalog_id=${record.product_catalog_id}&mapping_type=catalog`,
        "get",
        null,
        true,
        {},
        userData?.token
      );

      if (response?.status === true && response.data) {
        const platformMapping = response.data.platform_mappings?.[0];
        
        if (platformMapping) {
          // Construct platformData from the API response
          const platformData = {
            id: record.product_catalog_id,
            marketplace_name: record.catalogs?.[0]?.display_name || record.catalogs?.[0]?.name,
            catalog_id: catalogId, // Include catalog_id for navigation back
            ...platformMapping
          };
          
          navigate(`/products/publish?id=${record.product_id}`, {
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
  };

  const handleDelete = async (record) => {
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
            `products/${record.product_id}/platform-data/${record.product_catalog_id}`,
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
            // Refresh products list
            fetchProducts({
              platform: filterData.platform || userData?.source,
              page: currentPage,
              "per-page": pageSize,
              search: filterData.search,
              status: filterData.status,
              category_id: filterData.category_id,
              sort: filterData.sort,
            });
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
  };

  const handleTableChange = (pagination, filters, sorter) => {
    if (sorter.order) {
      const orderKey =
        sorter.order === "ascend" ? sorter.field : `-${sorter.field}`;
      setFilterData({ ...filterData, sort: orderKey });
    } else {
      setFilterData({ ...filterData, sort: null });
    }
  };

  const handleSKUClick = (productId, productCatalogId, catalogInfo) => {
    setSelectedProduct({ product_id: productId });
    setSelectedProductCatalogId(productCatalogId);
    setSelectedCatalogInfo(catalogInfo);
    setDrawerVisible(true);
  };

  const handleDrawerClose = () => {
    setDrawerVisible(false);
    setSelectedProduct(null);
    setSelectedProductCatalogId(null);
    setSelectedCatalogInfo(null);
  };

  // Handle row selection
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const allKeys = data.map((item) => item.product_id);
      setSelectedRowKeys(allKeys);
    } else {
      setSelectedRowKeys([]);
    }
  };

  const handleSelectRow = (productId) => {
    const newSelectedKeys = selectedRowKeys.includes(productId)
      ? selectedRowKeys.filter((key) => key !== productId)
      : [...selectedRowKeys, productId];
    setSelectedRowKeys(newSelectedKeys);
  };

  const isAllSelected = data.length > 0 && selectedRowKeys.length === data.length;
  const isIndeterminate = selectedRowKeys.length > 0 && selectedRowKeys.length < data.length;

  // Handle export functionality
  const handleExport = () => {
    const searchParams = new URLSearchParams(location.search);
    const catalogId = searchParams.get('catalog_id');
    
    if (!catalogId) {
      message.error("Catalog ID is required");
      return;
    }

    const catalogName = i18n.language === 'ar' 
      ? (catalogInfo?.name_ar || catalogInfo?.name_en || catalogInfo?.name || 'Catalog')
      : (catalogInfo?.name_en || catalogInfo?.name || 'Catalog');

    const isExportingAll = selectedRowKeys.length === 0;
    const modalTitle = t('catalog.exportCatalogTitle', { catalogName });
    const modalContent = isExportingAll
      ? t('catalog.exportWholeConfirm', 'Are you sure you want to export the whole Catalog?')
      : t('catalog.exportSelectedConfirm', { count: selectedRowKeys.length });

    Modal.confirm({
      title: modalTitle,
      content: modalContent,
      okText: t('buttons.export', 'Export'),
      okButtonProps: {
        style: {
          backgroundColor: '#073b4c',
          borderColor: '#073b4c'
        }
      },
      cancelText: t('buttons.cancel', 'Cancel'),
      centered: true,
      onOk: async () => {
        try {
          setLoading(true);
          
          // Build query params
          const params = new URLSearchParams();
          params.append('catalog_id', catalogId);
          
          if (!isExportingAll && selectedRowKeys.length > 0) {
            params.append('product_ids', selectedRowKeys.join(','));
          }

          // Use axios directly for file download with blob response type
          const response = await fetch(`${process.env.REACT_APP_API_URL || 'https://api.sellerhub.staging.loops.sa'}/api/v1/catalogs/export?${params.toString()}`, {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${userData?.token}`,
            },
          });

          if (response.ok) {
            // Get the blob data
            const blob = await response.blob();
            
            // Create download link
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            
            // Try to get filename from Content-Disposition header
            const contentDisposition = response.headers.get('Content-Disposition');
            let filename = `${catalogName}_export.xlsx`;
            
            if (contentDisposition) {
              const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
              if (filenameMatch && filenameMatch[1]) {
                filename = filenameMatch[1].replace(/['"]/g, '');
              }
            }
            
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
            
            message.success(
              t('catalog.exportSuccess', 'Catalog exported successfully!')
            );
            
            // Clear selection after successful export
            setSelectedRowKeys([]);
          } else {
            // Try to parse error message
            let errorMessage = t('catalog.exportError', 'Failed to export catalog');
            try {
              const errorData = await response.json();
              if (errorData?.message) {
                errorMessage = errorData.message;
              }
            } catch (e) {
              // If response is not JSON, use default error message
            }
            
            message.error(errorMessage);
          }
        } catch (error) {
          console.error('Error exporting catalog:', error);
          message.error(
            t('catalog.exportError', 'Failed to export catalog')
          );
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const columns = [
    {
      title: (
        <Checkbox
          checked={isAllSelected}
          indeterminate={isIndeterminate}
          onChange={handleSelectAll}
        />
      ),
      key: "checkbox",
      width: 50,
      align: "center",
      render: (_, record) => (
        <Checkbox
          checked={selectedRowKeys.includes(record.product_id)}
          onChange={() => handleSelectRow(record.product_id)}
        />
      ),
    },
    {
      title: t("products.productImage", "Product Image"),
      dataIndex: "image",
      key: "image",
      width: 100,
      align: "center",
      render: (image, record) => (
        <Avatar
          src={image || record.images?.[0]?.url || "/assets/placeholder.png"}
          shape="square"
          size={60}
          icon={<Icon icon="solar:gallery-broken" />}
          style={{ objectFit: "cover" }}
        />
      ),
    },
    {
      title: (
        <div>
          <div>{t("products.name", "Name")}</div>
          <div style={{ fontSize: "14px", fontWeight: "normal", color: "#999" }}>
            {t("products.skuCode", "SKU Code")}
          </div>
        </div>
      ),
      dataIndex: "name",
      key: "name",
      width: 250,
      render: (name, record) => (
        <div>
          <div style={{ fontWeight: 500, marginBottom: "4px" }}>{name || "-"}</div>
          <Typography.Link
            onClick={() => handleSKUClick(record.product_id, record.product_catalog_id, record.catalogs?.[0])}
            style={{ fontSize: "12px", fontWeight: "700", cursor: "pointer", textDecoration: "underline" }}
          >
            {record.sku || "N/A"}
          </Typography.Link>
        </div>
      ),
    },
    {
      title: t("products.categoryAndBrand", "Category & Brand"),
      key: "category_brand",
      width: 200,
      render: (_, record) => (
        <div style={{ fontSize: "14px", lineHeight: "1.6" }}>
          <div>
            <span style={{ fontWeight: 600 }}>{t("products.categoryLabel", "Category:")}</span> {record.categories?.[0]?.name || "-"}
          </div>
          <div>
            <span style={{ fontWeight: 600 }}>{t("products.brandLabel", "Brand:")}</span> {record.brands?.[0]?.name || "-"}
          </div>
        </div>
      ),
    },
    {
      title: t("products.quantity", "Quantity"),
      dataIndex: "quantity",
      key: "quantity",
      sorter: true,
      width: 120,
      render: (quantity) => <span style={{ fontSize: "14px" }}>{quantity || 0}</span>,
    },
    {
      title: t("products.price", "Price"),
      dataIndex: "price",
      key: "price",
      sorter: (a, b) => {
        const priceA = a.price?.amount || 0;
        const priceB = b.price?.amount || 0;
        return priceA - priceB;
      },
      width: 120,
      render: (price) => {
        if (price?.price) {
          const currency = price.currency?.toUpperCase();
          const priceValue = price.price?.toFixed(2);
          
          return (
            <span style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "14px", direction: "ltr" }}>
              {currency === "USD" ? (
                <span style={{ fontWeight: "bold" }}>$</span>
              ) : (
                <img src="/assets/SAR.png" alt="SAR" style={{ width: "12px", height: "12px" }} />
              )}
              {priceValue}
            </span>
          );
        }
        return "-";
      },
    },
    {
      title: t("products.shortDescription", "Short Description"),
      dataIndex: "short_description",
      key: "short_description",
      width: 300,
      render: (short_description) => (
        <div style={{ fontSize: "14px", whiteSpace: "normal", wordBreak: "break-word" }}>
          {short_description || "-"}
        </div>
      ),
    },
    {
      title: t("products.action", "Action"),
      key: "actions",
      width: 180,
      align: "center",
      render: (_, record) => {
        return (
          <Space size="small">
            <Button
              size="small"
              onClick={() => handleSKUClick(record.product_id, record.product_catalog_id, record.catalogs?.[0])}
              style={{
                borderColor: "#073b4c",
                color: "#073b4c",
                padding: "12px",
              }}
            >
              {t("buttons.view", "View")}
            </Button>
            <Button
              type="primary"
              size="small"
              onClick={() => handleEdit(record)}
              style={{ padding: "12px" }}
            >
              {t("buttons.edit", "Edit")}
            </Button>
            <Button
              danger
              size="small"
              onClick={() => handleDelete(record)}
              style={{ padding: "12px" }}
            >
              {t("buttons.delete", "Delete")}
            </Button>
          </Space>
        );
      },
    },
  ];

  return (
    <Wrapper>
      {/* Custom Breadcrumb for Catalog Page */}
      {catalogInfo && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: "4px",
          }}
        >
        <h1
          style={{
            color: "#181C32",
            fontWeight: "700",
            fontSize: "1.2rem",
            margin: 0,
          }}
        >
          {i18n.language === 'ar' 
            ? (catalogInfo.name_ar || catalogInfo.name_en || catalogInfo.name) 
            : (catalogInfo.name_en || catalogInfo.name)
          }
          {catalogInfo.platformRef && (
            <span>
              {' '}({i18n.language === 'ar' 
                ? (catalogInfo.platformRef.name_ar || catalogInfo.platformRef.display_name || catalogInfo.platformRef.name)
                : (catalogInfo.platformRef.display_name || catalogInfo.platformRef.name)
              })
            </span>
          )}
        </h1>

        <ul
          style={{
            listStyle: "none",
            padding: 0,
            margin: "0",
            display: "flex",
            alignItems: "center",
            fontSize: "0.875rem",
            fontWeight: "600",
          }}
        >
          <li style={{ color: "#A1A5B7" }}>
            <a
              href="/"
              style={{
                color: "#A1A5B7",
                textDecoration: "none",
              }}
            >
              {t('page.home', 'Home')}
            </a>
          </li>

          <li
            style={{
              margin: "0 0.5rem",
              display: "flex",
              alignItems: "center",
            }}
          >
            <span
              style={{
                backgroundColor: "#B5B5C3",
                width: "5px",
                height: "2px",
                display: "inline-block",
              }}
            ></span>
          </li>

          <li style={{ color: "#A1A5B7" }}>
            <a
              onClick={(e) => {
                e.preventDefault();
                navigate('/catalogs');
              }}
              style={{
                color: "#A1A5B7",
                textDecoration: "none",
                cursor: "pointer",
              }}
            >
              {t('sidebar.catalog', 'Catalog')}
            </a>
          </li>
        </ul>
      </div>
      )}

      {/* Filters Section */}
      <Row style={{marginTop: '55px'}}>
        <Col span={24}>
          <Card bordered={false} style={{ marginBottom: "16px" }}>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} md={5}>
                <div style={{ marginBottom: "12px", fontWeight: 700  ,fontSize: "15px"}}>
                  {t("products.product", "Product")}
                </div>
                <DebouncedSearch
                  onDebouncedChange={(value) => {
                    setFilterData({ ...filterData, search: value });
                    setCurrentPage(1);
                  }}
                  placeholder={t("products.searchPlaceholder", "Search...")}
                  style={{ width: "100%" }}
                />
              </Col>
              <Col xs={24} sm={12} md={5}>
                <div style={{ marginBottom: "12px", fontWeight: 700  ,fontSize: "15px"}}>
                  {t("products.category", "Category")}
                </div>
                <Select
                  allowClear
                  placeholder={t("products.allCategories", "All Categories")}
                  style={{ width: "100%" }}
                  onChange={handleCategoryChange}
                  value={filterData.category_id || undefined}
                  dropdownStyle={{ zIndex: 8 }}
                >
                  {dropdownData.categories.map((category) => (
                    <Option key={category.id} value={category.id}>
                      {i18n.language === 'ar' ? (category.name_ar || category.name) : (category.name_en || category.name)}
                    </Option>
                  ))}
                </Select>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {/* Table Section */}
      <Row>
        <Col span={24}>
          <Card
            title={t("products.products", "Products")}
            bordered={false}
            extra={(
              <Button 
                type="primary" 
                icon={<img src={exportIcon} alt="export" style={{ width: 8, height: 8 }} />}
                onClick={handleExport}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                {t('products.export', 'Export')} {selectedRowKeys.length > 0 && `(${selectedRowKeys.length})`}
              </Button>
            )}
          >
            <Table
              dataSource={data}
              columns={columns}
              loading={loading}
              onChange={handleTableChange}
              pagination={PaginationConfig({
                perPage: pageSize,
                page: currentPage,
                totalPage: totalCount,
                onChange: (page, pageSize) => {
                  setCurrentPage(page);
                  setPageSize(pageSize);
                },
              })}
              bordered
              sticky={true}
              scroll={{ x: "max-content" }}
              rowKey="product_id"
            />
          </Card>
        </Col>
      </Row>

      <ProductDrawer
        visible={drawerVisible}
        onClose={handleDrawerClose}
        product={selectedProduct}
        userData={userData}
        useCatalogApi={true}
        productCatalogId={selectedProductCatalogId}
        catalogInfo={selectedCatalogInfo}
        catalogId={new URLSearchParams(location.search).get('catalog_id')}
        onDelete={() => {
          // Refresh products list after delete
          fetchProducts({
            platform: filterData.platform || userData?.source,
            page: currentPage,
            "per-page": pageSize,
            search: filterData.search,
            status: filterData.status,
            category_id: filterData.category_id,
            sort: filterData.sort,
          });
        }}
      />
    </Wrapper>
  );
}

export default Catalog;
