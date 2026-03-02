import React, { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Wrapper } from "./style";
import {
  Col,
  Row,
  Card,
  Table,
  Select,
  Tag,
  Space,
  message,
  Button,
  Typography,
} from "antd";
import { Icon } from "@iconify/react/dist/iconify.js";
import { MakeApiCall } from "../../../apis";
import { PaginationConfig } from "../../../config";
import DebouncedSearch from "../../../components/debounced-search";
import CategoryModal from "./category-modal";
import amazonIcon from "../../../components/icons/amazon.svg";
import noonIcon from "../../../components/icons/noon.svg";
import sallaIcon from "../../../components/icons/salla.svg";
import zidIcon from "../../../components/icons/zid.svg";
import trendyolIcon from "../../../components/icons/trendyol.svg";

const { Option } = Select;

function Categories({ userData }) {
  const { t, i18n } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [dropdownData, setDropdownData] = useState({
    platforms: [],
    marketplaces: [],
    sellers: [],
  });
  
  const [filterData, setFilterData] = useState({
    search: "",
    platform: [],
    marketplace: null,
    seller: [],
    sort: "-created_at",
  });

  const [modalVisible, setModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [platformLogos, setPlatformLogos] = useState({});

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

  // Fetch categories from API
  const fetchCategories = async () => {
    if (!userData?.token) return;
    
    setLoading(true);
    
    // Build query parameters
    const params = new URLSearchParams({
      page: currentPage,
      'per-page': pageSize,
    });
    
    if (filterData.search) {
      params.append('search', filterData.search);
    }
    if (filterData.platform && filterData.platform.length > 0) {
      params.append('platform', filterData.platform.join(','));
    }
    if (filterData.marketplace) {
      params.append('marketplace_id', filterData.marketplace);
    }
    if (filterData.seller && filterData.seller.length > 0) {
      params.append('seller_id', filterData.seller.join(','));
    }
    // Always apply sort - use user's selection or default to newest first
    params.append('sort', filterData.sort || '-created_at');
    
    const response = await MakeApiCall(
      `categories?${params.toString()}`,
      "get",
      null,
      true,
      {},
      userData?.token
    );
    console.log("categories response", response);

    if (response?.status === true && response?.data?.records) {
      setCategories(response.data.records);
      setTotalCount(response.data.pagination?.totalCount || response.data.totalCount || 0);
    } else {
      setCategories([]);
      setTotalCount(0);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, pageSize, filterData, userData?.token]);

  // Fetch dropdown data on mount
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
      console.log("dropdown response", response);

      if (response) {
        const data = {
          platforms: response.platforms || [],
          marketplaces: response.marketplaces || [],
          sellers: response.sellers || [],
        };
        console.log("Setting dropdown data:", data);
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

    fetchDropdowns();
    fetchPlatformLogos();
  }, [userData?.token]);

  const handlePlatformChange = (value) => {
    setFilterData({ ...filterData, platform: value || [] });
    setCurrentPage(1);
  };

  const handleMarketplaceChange = (value) => {
    setFilterData({ ...filterData, marketplace: value });
    setCurrentPage(1);
  };

  const handleSellerChange = (value) => {
    setFilterData({ ...filterData, seller: value || [] });
    setCurrentPage(1);
  };

  // Filter sellers based on selected marketplaces
  const filteredSellers = useMemo(() => {
    if (!filterData.platform || filterData.platform.length === 0) {
      return dropdownData.sellers;
    }
    
    // Get IDs of selected marketplaces
    const selectedMarketplaceIds = dropdownData.platforms
      .filter(mp => filterData.platform.includes(mp.name || mp.display_name))
      .map(mp => mp.id);
    
    // Filter sellers whose platform_id matches any selected marketplace id
    return dropdownData.sellers.filter(seller => 
      selectedMarketplaceIds.includes(seller.platform_id)
    );
  }, [filterData.platform, dropdownData.platforms, dropdownData.sellers]);

  // Reset seller when marketplace changes if it doesn't belong to selected marketplaces
  useEffect(() => {
    if (filterData.platform && filterData.platform.length > 0 && filterData.seller && filterData.seller.length > 0) {
      // Get IDs of sellers that belong to currently selected marketplaces
      const validSellerIds = filteredSellers.map(s => s.id);
      
      // Filter out sellers that don't belong to the selected marketplace(s)
      const updatedSellers = filterData.seller.filter(sellerId => 
        validSellerIds.includes(sellerId)
      );
      
      // Only update if there's a change
      if (updatedSellers.length !== filterData.seller.length) {
        setFilterData(prev => ({ ...prev, seller: updatedSellers }));
      }
    }
  }, [filterData.platform, filteredSellers]);
  
  const handleEdit = (record) => {
    console.log("Editing category:", record);
    setEditingCategory(record);
    setModalVisible(true);
  };

  const handleDelete = (record) => {
    console.log("Deleting category:", record);
    message.warning(t("categories.deletePlaceholder", "Delete functionality will be implemented later"));
  };

  const handleModalCancel = () => {
    setModalVisible(false);
    setEditingCategory(null);
  };

  const handleCreateCategory = async (values) => {
    console.log("Creating category with values:", values);
    
    const response = await MakeApiCall(
      "categories",
      "post",
      values,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      message.success(t("categories.createSuccess", "Category created successfully!"));
      handleModalCancel();
      // Refresh categories list
      await fetchCategories();
    } else {
      const errorMsg = response?.error_data?.error || response?.message || t("categories.createError", "Failed to create category");
      message.error(errorMsg);
    }
  };

  const handleUpdateCategory = async (values) => {
    console.log("Updating category:", editingCategory.id, "with values:", values);
    
    const response = await MakeApiCall(
      `categories/${editingCategory.id}`,
      "put",
      values,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      message.success(t("categories.updateSuccess", "Category updated successfully!"));
      handleModalCancel();
      // Refresh categories list
      await fetchCategories();
    } else {
      const errorMsg = response?.error_data?.error || response?.message || t("categories.updateError", "Failed to update category");
      message.error(errorMsg);
    }
  };

  const handleModalSubmit = async (values) => {
    if (editingCategory) {
      await handleUpdateCategory(values);
    } else {
      await handleCreateCategory(values);
    }
  };

  const handleTableChange = (pagination, filters, sorter) => {
    if (sorter.order) {
      const orderKey =
        sorter.order === "ascend" ? sorter.field : `-${sorter.field}`;
      setFilterData({ ...filterData, sort: orderKey });
    } else {
      // When user clears sort on a non-default column, revert to default
      // When clearing the default column (created_at), keep reverting to default
      const clearedColumn = sorter.field || sorter.columnKey;
      if (clearedColumn && clearedColumn !== "created_at") {
        setFilterData({ ...filterData, sort: "-created_at" });
      } else {
        // Still maintain default sort even when created_at is toggled
        setFilterData({ ...filterData, sort: "-created_at" });
      }
    }
  };

  const columns = [
    {
      title: t("categories.name", "Name"),
      dataIndex: "name",
      key: "name",
      width: 200,
      sorter: true,
      render: (name, record) => {
        const isArabic = i18n.language === 'ar';
        const displayName = isArabic 
          ? (record.name_ar || record.name || record.name_en || "-")
          : (record.name || record.name_en || record.name_ar || "-");
        
        return (
          <Typography.Text strong style={{ fontSize: "14px" }}>
            {displayName}
          </Typography.Text>
        );
      },
    },
    {
      title: t("categories.slug", "Slug"),
      dataIndex: "slug",
      key: "slug",
      width: 200,
      render: (slug) => <span style={{ fontSize: "14px" }}>{slug || "-"}</span>,
    },
    {
      title: t("categories.marketplace", "Marketplace"),
      dataIndex: "platform",
      key: "platform",
      width: 150,
      render: (platform, record) => {
        const platformName = platform?.display_name || platform?.name || "-";
        return (
          <Tag color="blue" style={{ fontSize: "13px" }}>
            {platformName}
          </Tag>
        );
      },
    },
    {
      title: t("categories.sellerAccount", "Seller Account"),
      dataIndex: "seller_account",
      key: "seller_account",
      width: 250,
      render: (sellerAccount, record) => {
        // Get localized platform name
        const isArabic = i18n.language === 'ar';
        const platformName = isArabic 
          ? (record.platform?.name_ar || record.platform?.display_name || record.platform?.name || "")
          : (record.platform?.display_name || record.platform?.name || "");
        
        // Get icon directly from platform object
        const iconSrc = record.platform?.icon_url || record.platform?.logo_url;
        
        // Find the matching platform_mapping by platform_id
        const platformId = record.platform?.id;
        const matchedMapping = record.platform_mappings?.find(
          mapping => mapping.platform_id === platformId
        );
        
        const sellerId = matchedMapping?.seller_id || sellerAccount || "-";
        const sellerName = matchedMapping?.seller_name || sellerAccount || "";
        
        return (
          <Space align="center" style={{ fontSize: "14px" }}>
            {iconSrc && <img src={iconSrc} alt={platformName} style={{ width: 30, height: 24, display: 'block' }} />}
            <span>{sellerName} {sellerId && `(${sellerId})`}</span>
          </Space>
        );
      },
    },
    {
      title: t("categories.createdAt", "Created At"),
      dataIndex: "created_at",
      key: "created_at",
      width: 180,
      sorter: true,
      render: (createdAt) => {
        if (!createdAt) return "-";
        // Handle timestamp (can be in seconds or a date format string)
        const date = typeof createdAt === 'number' && createdAt > 10000000000 
          ? new Date(Math.floor(createdAt / 10000)) // Handle YYYYMMDDHHMMSS format
          : new Date(createdAt * 1000); // Handle Unix timestamp in seconds
        
        // Check if date is valid
        if (isNaN(date.getTime())) return "-";
        
        return (
          <span style={{ fontSize: "14px" }}>
            {date.toLocaleDateString()} {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        );
      },
    },
    {
      title: t("categories.status", "Status"),
      dataIndex: "status",
      key: "status",
      width: 120,
      render: (status) => {
        if (!status) return <Tag style={{ fontSize: "14px" }}>N/A</Tag>;
        const statusKey = status.toLowerCase();
        const color = statusKey === "active" ? "success" : "default";
        return (
          <Tag color={color} style={{ fontSize: "14px" }}>
            {t(`categories.${statusKey}`, status.toUpperCase())}
          </Tag>
        );
      },
    },
    {
      title: t("categories.action", "Action"),
      key: "actions",
      width: 150,
      align: "center",
      render: (_, record) => (
        <Space size="small">
          <Button
            onClick={() => handleDelete(record)}
            size="small"
            style={{ borderColor: "#073b4c", color: "#073b4c", padding: "12px" }}
          >
            {t("buttons.delete", "Delete")}
          </Button>
          <Button
            type="primary"
            onClick={() => handleEdit(record)}
            size="small"
            style={{ padding: "12px" }}
          >
            {t("buttons.edit", "Edit")}
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <Wrapper>
      {/* Filters Section */}
      <Row className="mt-7">
        <Col span={24}>
          <Card bordered={false} style={{ marginBottom: "16px" }}>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} md={6}>
                <div style={{ marginBottom: "12px", fontWeight: 700, fontSize: "15px" }}>
                  {t("categories.search", "Search")}
                </div>
                <DebouncedSearch
                  onDebouncedChange={(value) => {
                    setFilterData({ ...filterData, search: value });
                    setCurrentPage(1);
                  }}
                  placeholder={t("categories.searchPlaceholder", "Search by name or slug...")}
                  style={{ width: "100%" }}
                />
              </Col>
              <Col xs={24} sm={12} md={6}>
                <div style={{ marginBottom: "12px", fontWeight: 700, fontSize: "15px" }}>
                  {t("categories.marketplace", "Marketplace")}
                </div>
                <Select
                  mode="multiple"
                  allowClear
                  placeholder={t("categories.allMarketplaces", "All Marketplaces")}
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
              <Col xs={24} sm={12} md={6}>
                <div style={{ marginBottom: "12px", fontWeight: 700, fontSize: "15px" }}>
                  {t("categories.sellerAccount", "Seller Account")}
                </div>
                <Select
                  mode="multiple"
                  allowClear
                  placeholder={t("categories.allSellerAccounts", "All Seller Accounts")}
                  style={{ width: "100%" }}
                  onChange={handleSellerChange}
                  value={filterData.seller || []}
                  dropdownStyle={{ zIndex: 8 }}
                  optionLabelProp="label"
                >
                  {filteredSellers.map((seller) => {
                    const displayLabel = seller.seller_id ? `${seller.name} (${seller.seller_id})` : seller.name;
                    const iconSrc = seller.icon_url || seller.icon;
                    return (
                      <Option key={seller.id} value={seller.id} label={displayLabel}>
                        <Space align="center">
                          {iconSrc && <img src={iconSrc} alt={seller.name} style={{ width: 25, height: 20, display: 'block' }} />}
                          <span style={{ lineHeight: '20px' }}>{displayLabel}</span>
                        </Space>
                      </Option>
                    );
                  })}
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
            title={t("categories.title", "Categories")}
            bordered={false}
            extra={
              <Button 
                className="p-5"
                type="primary"
                icon={<Icon icon="solar:add-circle-outline" width={18} />}
                onClick={() => setModalVisible(true)}
              >
                {t("categories.addCategory", "Add Category")}
              </Button>
            }
          >
            <Table
              dataSource={categories}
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
              rowKey="id"
            />
          </Card>
        </Col>
      </Row>

      <CategoryModal
        visible={modalVisible}
        onCancel={handleModalCancel}
        onSubmit={handleModalSubmit}
        data={editingCategory}
        marketplaceOptions={dropdownData.marketplaces}
      />
    </Wrapper>
  );
}

export default Categories;
