import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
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
import ProductDrawer from "./product-drawer";
import DebouncedSearch from "../../../components/debounced-search";
import amazonIcon from "../../../components/icons/amazon.svg";
import noonIcon from "../../../components/icons/noon.svg";
import sallaIcon from "../../../components/icons/salla.svg";
import zidIcon from "../../../components/icons/zid.svg";
import trendyolIcon from "../../../components/icons/trendyol.svg";

const { Option } = Select;

function Products({ userData }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  
  const [filterData, setFilterData] = useState({
    search: "",
    platform: null,
    status: null,
    category_id: null,
    sort: null,
  });
  
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [categories, setCategories] = useState([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [platformLogos, setPlatformLogos] = useState({});
  const [dropdownData, setDropdownData] = useState({
    platforms: [],
  });
  
  // Catalog modal states
  const [catalogModalVisible, setCatalogModalVisible] = useState(false);
  const [selectedCatalog, setSelectedCatalog] = useState(null);
  const [catalogs, setCatalogs] = useState([]);
  const [pendingProducts, setPendingProducts] = useState([]);
  const [isBulkAdd, setIsBulkAdd] = useState(false);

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
        };
        setDropdownData(data);
      }
    };

    const fetchCatalogs = async () => {
      if (!userData?.token) return;
      
      const response = await MakeApiCall(
        "dropdowns/catalogs",
        "get",
        null,
        true,
        {},
        userData?.token
      );

      if (response?.status === true && response?.data) {
        setCatalogs(response.data);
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
      fetchCatalogs();
      fetchPlatformLogos();
    }
  }, [userData?.token]);

  const fetchProducts = async (params) => {
    setLoading(true);
    
    // Build clean params object
    const cleanParams = {};
    Object.keys(params).forEach(key => {
      if (params[key] !== null && params[key] !== undefined && params[key] !== "") {
        cleanParams[key] = params[key];
      }
    });

    const response = await MakeApiCall(
      `products${ConvertParams(cleanParams)}`,
      "get",
      null,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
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

      // Extract unique categories for filter - only update when no category filter is active
      // This prevents the category list from being reduced when a category is selected
      if (response.data.records && response.data.records.length > 0 && !filterData.category_id) {
        const allCategories = response.data.records.flatMap(
          (product) => product.categories || []
        );
        const uniqueCategories = Array.from(
          new Map(allCategories.map((cat) => [cat.id, cat])).values()
        );
        setCategories(uniqueCategories);
      }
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
  
  const handleEdit = (record) => {
    console.log("Editing product:", record);
    navigate(`/products/add?id=${record.product_id}`);
  };

  const handleDelete = async (record) => {
    Modal.confirm({
      title: t("products.deleteConfirmTitle", "Delete Product"),
      content: t(
        "products.deleteConfirmMessage",
        "Are you sure you want to delete this product? This action cannot be undone."
      ),
      okText: t("buttons.delete", "Delete"),
      okType: "danger",
      cancelText: t("buttons.cancel", "Cancel"),
      centered: true,
      onOk: async () => {
        try {
          const response = await MakeApiCall(
            `products/${record.product_id}`,
            "delete",
            null,
            true,
            {},
            userData?.token
          );

          if (response?.status === true) {
            message.success(
              t("products.deleteSuccess", "Product deleted successfully!")
            );
            // Refresh products list
            fetchProducts({
              platform: filterData.platform,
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
                t("products.deleteError", "Failed to delete product")
            );
          }
        } catch (error) {
          console.error("Error deleting product:", error);
          message.error(t("products.deleteError", "Failed to delete product"));
        }
      },
    });
  };

  const handleAddToCatalog = async (record) => {
    setPendingProducts([record.product_id]);
    setIsBulkAdd(false);
    setCatalogModalVisible(true);
  };

  const handleBulkAddToCatalog = async () => {
    if (selectedRowKeys.length === 0) {
      message.warning(t("products.noProductsSelected", "Please select products to add to catalog"));
      return;
    }
    setPendingProducts(selectedRowKeys);
    setIsBulkAdd(true);
    setCatalogModalVisible(true);
  };

  const handleCatalogModalOk = async () => {
    if (!selectedCatalog) {
      message.warning(t("products.selectCatalog", "Please select a catalog"));
      return;
    }

    try {
      setLoading(true);
      
      // Prepare payload with single catalog_id
      const payload = isBulkAdd
        ? { catalog_id: selectedCatalog, product_ids: pendingProducts }
        : { catalog_id: selectedCatalog, product_id: pendingProducts[0] };

      const response = await MakeApiCall(
        "catalogs/products",
        "post",
        payload,
        true,
        {},
        userData?.token
      );
      
      if (response?.status === true) {
        const successMessage = isBulkAdd
          ? t("products.bulkAddToCatalogSuccess", `${pendingProducts.length} products added to catalog successfully!`)
          : t("products.addToCatalogSuccess", "Product added to catalog successfully!");
        
        message.success(successMessage);
        
        if (isBulkAdd) {
          setSelectedRowKeys([]);
        }
        
        // Refresh products list
        fetchProducts({
          platform: filterData.platform,
          page: currentPage,
          "per-page": pageSize,
          search: filterData.search,
          status: filterData.status,
          category_id: filterData.category_id,
          sort: filterData.sort,
        });
        
        setCatalogModalVisible(false);
        setSelectedCatalog(null);
        setPendingProducts([]);
      } else {
        message.error(
          response?.message ||
            t("products.addToCatalogError", "Failed to add product to catalog")
        );
      }
    } catch (error) {
      console.error("Error adding product(s) to catalog:", error);
      message.error(t("products.addToCatalogError", "Failed to add product to catalog"));
    } finally {
      setLoading(false);
    }
  };

  const handleCatalogModalCancel = () => {
    setCatalogModalVisible(false);
    setSelectedCatalog(null);
    setPendingProducts([]);
    setIsBulkAdd(false);
  };

  // Helper function to get catalog name based on language
  const getCatalogName = (catalog) => {
    const isArabic = i18n.language === 'ar';
    const catalogName = isArabic 
      ? (catalog.name_ar || catalog.name || catalog.name_en)
      : (catalog.name_en || catalog.name || catalog.name_ar);
    
    // Find matching platform and append to catalog name
    if (catalog.platform_id && catalog.platform_id !== 'all' && dropdownData.platforms) {
      const matchedPlatform = dropdownData.platforms.find(p => p.id === catalog.platform_id);
      if (matchedPlatform) {
        const platformName = isArabic 
          ? (matchedPlatform.name_ar || matchedPlatform.name)
          : (matchedPlatform.display_name || matchedPlatform.name_ar);
        return `${catalogName} (${platformName})`;
      }
    }
    
    return catalogName;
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

  const handleSKUClick = async (productId) => {
    setLoading(true);

    const response = await MakeApiCall(
      `products/${productId}`,
      "get",
      null,
      true,
      {},
      userData?.token
    );

    if (response?.status === true && response.data) {
      setSelectedProduct(response.data);
      setDrawerVisible(true);
    } else {
      message.error(response?.message || t("products.errorFetchingDetails", "Error fetching product details"));
    }
    
    setLoading(false);
  };

  const handleDrawerClose = () => {
    setDrawerVisible(false);
    setSelectedProduct(null);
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
            onClick={() => handleSKUClick(record.product_id)}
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
      title: t("products.status", "Status"),
      dataIndex: "status",
      key: "status",
      sorter: true,
      width: 120,
      render: (status) => {
        if (!status) return <Tag style={{ fontSize: "14px" }}>N/A</Tag>;
        const statusKey = status.toLowerCase();
        return (
          <Tag style={{ fontSize: "14px" }}>
            {t(`products.${statusKey}`, status.toUpperCase())}
          </Tag>
        );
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
      width: 450,
       align: "center",
      render: (_, record) => {
        const hasActivePlatforms = record.platforms && record.platforms.length > 0;
        const deleteDisabledTooltip = t(
          "products.deleteDisabledTooltip",
          "Delete is not allowed because product is listed on the marketplace"
        );

        return (
          <Space size="small">
            <Tooltip title={hasActivePlatforms ? deleteDisabledTooltip : ""}>
              <Button
                onClick={() => handleDelete(record)}
                size="small"
                disabled={hasActivePlatforms}
                style={{
                  borderColor: "#073b4c",
                  color: "#073b4c",
                  padding: "12px",
                  opacity: hasActivePlatforms ? 0.5 : 1,
                  cursor: hasActivePlatforms ? "not-allowed" : "pointer",
                }}
              >
                {t("buttons.delete", "Delete")}
              </Button>
            </Tooltip>
            <Button
              type="primary"
              onClick={() => handleEdit(record)}
              size="small"
              style={{ padding: "12px" }}
            >
              {t("buttons.edit", "Edit")}
            </Button>
            <Button
              type="primary"
              onClick={() => navigate(`/products/publish?id=${record.product_id}`)}
              size="small"
              style={{ padding: "12px" }}
            >
              {t("buttons.publish", "Publish")}
            </Button>
            <Button
              onClick={() => handleAddToCatalog(record)}
              size="small"
              style={{
                borderColor: "#073b4c",
                color: "#073b4c",
                padding: "12px",
              }}
            >
              {t("buttons.add", "Add")}
            </Button>
          </Space>
        );
      },
    },
  ];

  return (
    <Wrapper>
      {/* Filters Section */}
      <Row className="mt-7">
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
                  {t("products.marketplace", "Marketplace")}
                </div>
                <Select
                  mode="multiple"
                  allowClear
                  placeholder={t("products.allMarketplaces", "All Marketplaces")}
                  style={{ width: "100%" }}
                  onChange={handlePlatformChange}
                  value={filterData.platform || []}
                  dropdownStyle={{ zIndex: 8 }}
                >
                  {dropdownData.platforms.map((platform) => {
                    const platformName = getLocalizedName(platform);
                    const iconSrc = getMarketplaceIcon(platform.name || platform.display_name);
                    return (
                      <Option key={platform.id} value={platform.name || platform.display_name}>
                        <Space align="center">
                          {iconSrc && <img src={iconSrc} alt={platformName} style={{ width: 25, height: 20, display: 'block' }} />}
                          <span style={{ lineHeight: '20px' }}>{platformName}</span>
                        </Space>
                      </Option>
                    );
                  })}
                </Select>
              </Col>
              <Col xs={24} sm={12} md={5}>
                <div style={{ marginBottom: "12px", fontWeight: 700  ,fontSize: "15px"}}>
                  {t("products.status", "Status")}
                </div>
                <Select
                  allowClear
                  placeholder={t("products.all", "All")}
                  style={{ width: "100%" }}
                  onChange={handleStatusChange}
                  value={filterData.status || undefined}
                  dropdownStyle={{ zIndex: 8 }}
                >
                  <Option value="active">{t("products.active", "Active")}</Option>
                  <Option value="inactive">{t("products.inactive", "Inactive")}</Option>
                  <Option value="draft">{t("products.draft", "Draft")}</Option>
                  <Option value="archived">{t("products.archived", "Archived")}</Option>
                </Select>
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
                  {categories.map((category) => (
                    <Option key={category.id} value={category.id}>
                      {category.name}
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
            extra={
              <Space>
                {selectedRowKeys.length > 0 && (
                  <Button
                    className="p-5"
                    type="primary"
                    onClick={handleBulkAddToCatalog}
                  >
                    {t("buttons.addToCatalog", "Add to Catalog")} ({selectedRowKeys.length})
                  </Button>
                )}
                <Button
                  className="p-5"
                  type="primary"
                  icon={<Icon icon="solar:add-circle-outline" width={18} />}
                  onClick={() => navigate("/products/add")}
                >
                  {t("products.addProduct", "Add Product")}
                </Button>
              </Space>
            }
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
        onDelete={() => {
          // Refresh products list after delete
          fetchProducts({
            platform: filterData.platform,
            page: currentPage,
            "per-page": pageSize,
            search: filterData.search,
            status: filterData.status,
            category_id: filterData.category_id,
            sort: filterData.sort,
          });
        }}
      />

      {/* Catalog Selection Modal */}
      <Modal
        title={t("products.addToCatalog", "Add to Catalog")}
        open={catalogModalVisible}
        onOk={handleCatalogModalOk}
        onCancel={handleCatalogModalCancel}
        confirmLoading={loading}
        okText={t("buttons.add", "Add")}
        cancelText={t("buttons.cancel", "Cancel")}
        centered
        styles={{
          header: { 
            borderBottom: "1px solid #f0f0f0", 
            paddingBottom: "16px",
            marginLeft: "-24px",
            marginRight: "-24px",
            paddingLeft: "24px",
            paddingRight: "24px"
          }
        }}
        cancelButtonProps={{
          style: {
            borderColor: "#073b4c",
            color: "#073b4c"
          }
        }}
      >
        <div style={{ marginTop: "30px" }}>
          <div style={{ marginBottom: "8px", fontWeight: 700 }}>
            {t("sidebar.catalog", "Catalog")}
          </div>
          <Select
            style={{ width: "100%" }}
            placeholder={t("catalogs.allCatalogs", "All Catalogs")}
            value={selectedCatalog}
            onChange={setSelectedCatalog}
            size="large"
          >
            {catalogs.map((catalog) => {
              const catalogName = getCatalogName(catalog);
              return (
                <Option key={catalog.id} value={catalog.id}>
                  {catalogName}
                </Option>
              );
            })}
          </Select>
        </div>
      </Modal>
    </Wrapper>
  );
}

export default Products;
