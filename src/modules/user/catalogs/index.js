import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Wrapper } from "./style";
import {
  Card,
  Table,
  Space,
  message,
  Button,
  Modal,
  Row,
  Col,
  Select,
} from "antd";
import { Icon } from "@iconify/react/dist/iconify.js";
import { MakeApiCall } from "../../../apis";
import { ConvertParams, PaginationConfig } from "../../../config";
import DebouncedSearch from "../../../components/debounced-search";
import CatalogModal from "./catalog-modal";
import dayjs from "dayjs";
import amazonIcon from "../../../components/icons/amazon.svg";
import noonIcon from "../../../components/icons/noon.svg";
import sallaIcon from "../../../components/icons/salla.svg";
import zidIcon from "../../../components/icons/zid.svg";
import trendyolIcon from "../../../components/icons/trendyol.svg";

const { Option } = Select;

function Catalogs({ userData }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState([]);
  const [sort, setSort] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCatalog, setEditingCatalog] = useState(null);
  const [platforms, setPlatforms] = useState([]);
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
    if (i18n.language === 'ar') {
      return item.name_ar || item.display_name || item.name;
    }
    return item.display_name || item.name;
  };

  // Fetch catalogs when pagination changes
  useEffect(() => {
    if (userData?.token) {
      fetchCatalogs({
        page: currentPage,
        "per-page": pageSize,
        search: search,
        platform: platformFilter.length > 0 ? platformFilter : undefined,
        sort: sort,
      });
    }
  }, [currentPage, pageSize, search, platformFilter, sort, userData?.token]);

  // Fetch dropdown data and platform logos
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
        setPlatforms(response.platforms || []);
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
    setPlatformFilter(value || []);
    setCurrentPage(1);
  };

  const fetchCatalogs = async (params) => {
    setLoading(true);

    const response = await MakeApiCall(
      `catalogs${ConvertParams(params)}`,
      "get",
      null,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      setData(response.data.records || []);
      setTotalCount(response.data.pagination?.totalCount || response.data.totalCount || 0);
    } else {
      setData([]);
      setTotalCount(0);
      message.warning(response?.message);
    }
    setLoading(false);
  };

  const handleView = (record) => {
    // Navigate to catalog details page (the old catalog page showing products)
    navigate(`/catalog?catalog_id=${record.id}`);
  };

  const handleEdit = (record) => {
    setEditingCatalog(record);
    setModalVisible(true);
  };

  const handleModalCancel = () => {
    setModalVisible(false);
    setEditingCatalog(null);
  };

  const handleCreateCatalog = async (values) => {
    
    const response = await MakeApiCall(
      "catalogs",
      "post",
      values,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      message.success(t("catalogs.createSuccess", "Catalog created successfully!"));
      handleModalCancel();
      // Refresh catalogs list
      await fetchCatalogs({
        page: currentPage,
        "per-page": pageSize,
        search: search,
        sort: sort,
      });
    } else {
      const errorMsg = response?.error_data?.error || response?.message || t("catalogs.createError", "Failed to create catalog");
      message.error(errorMsg);
    }
  };

  const handleUpdateCatalog = async (values) => { 
    const response = await MakeApiCall(
      `catalogs/${editingCatalog.id}`,
      "put",
      values,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      message.success(t("catalogs.updateSuccess", "Catalog updated successfully!"));
      handleModalCancel();
      // Refresh catalogs list
      await fetchCatalogs({
        page: currentPage,
        "per-page": pageSize,
        search: search,
        sort: sort,
      });
    } else {
      const errorMsg = response?.error_data?.error || response?.message || t("catalogs.updateError", "Failed to update catalog");
      message.error(errorMsg);
    }
  };

  const handleModalSubmit = async (values) => {
    if (editingCatalog) {
      await handleUpdateCatalog(values);
    } else {
      await handleCreateCatalog(values);
    }
  };

  const handleDelete = (record) => {
    Modal.confirm({
      title: t("catalogs.deleteCatalogConfirm", "Delete Catalog"),
      content: t("catalogs.deleteCatalogMessage", "Are you sure you want to delete this catalog? This action cannot be undone."),
      okText: t("buttons.delete", "Delete"),
      okType: "danger",
      cancelText: t("buttons.cancel", "Cancel"),
      centered: true,
      onOk: async () => {
        try {
          const response = await MakeApiCall(
            `catalogs/${record.id}`,
            "delete",
            null,
            true,
            {},
            userData?.token
          );

          if (response?.status === true) {
            message.success(
              t("catalogs.catalogDeleteSuccess", "Catalog deleted successfully!")
            );
            // Refresh catalogs list
            fetchCatalogs({
              page: currentPage,
              "per-page": pageSize,
            });
          } else {
            message.error(
              response?.message ||
                t("catalogs.catalogDeleteError", "Failed to delete catalog")
            );
          }
        } catch (error) {
          console.error("Error deleting catalog:", error);
          message.error(
            t("catalogs.catalogDeleteError", "Failed to delete catalog")
          );
        }
      },
    });
  };

  const handleTableChange = (pagination, filters, sorter) => {
    if (sorter.order) {
      const orderKey =
        sorter.order === "ascend" ? sorter.field : `-${sorter.field}`;
      setSort(orderKey);
    } else {
      setSort(null);
    }
  };

  const columns = [
    {
      title: t("catalogs.name", "Name"),
      dataIndex: "name",
      key: "name",
      render: (text, record) => {
        const displayName = i18n.language === 'ar' ? (record.name_ar || record.name) : (record.name_en || record.name);
        return <span style={{ fontWeight: 500 }}>{displayName}</span>;
      },
      width: 200,
    },
    {
      title: t("catalogs.description", "Description"),
      dataIndex: "description",
      key: "description",
      render: (text, record) => {
        const displayDescription = i18n.language === 'ar' ? (record.description_ar || record.description) : (record.description_en || record.description);
        return <span>{displayDescription || "-"}</span>;
      },
      width: 300,
    },
    {
      title: t("catalogs.marketplace", "Marketplace"),
      key: "marketplace",
      width: 150,
      render: (_, record) => {
        const platformRef = record.platformRef;
        if (!platformRef) return <span>-</span>;

        const displayName = i18n.language === 'ar' ? (platformRef.name_ar || platformRef.display_name || platformRef.name) : (platformRef.display_name || platformRef.name);
        const logoUrl = platformRef.logo_url || platformRef.icon_url;

        return (
          <Space align="center">
            {logoUrl && (
              <img
                src={logoUrl}
                alt={displayName}
                style={{ width: 30, height: 24, objectFit: "contain" }}
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            )}
            <span>{displayName}</span>
          </Space>
        );
      },
    },
    {
      title: t("catalogs.numberOfItems", "Number of Items"),
      dataIndex: "products_count",
      key: "products_count",
      sorter: true,
      render: (count) => <span>{count || 0}</span>,
      width: 150,
      align: "center",
    },
    {
      title: t("catalogs.createdAt", "Created At"),
      dataIndex: "created_at",
      key: "created_at",
      sorter: true,
      render: (date) => dayjs(date).format("YYYY-MM-DD HH:mm"),
      width: 180,
    },
    {
      title: t("catalogs.updatedAt", "Updated At"),
      dataIndex: "updated_at",
      key: "updated_at",
      sorter: true,
      render: (date) => dayjs(date).format("YYYY-MM-DD HH:mm"),
      width: 180,
    },
    {
      title: t("catalogs.action", "Action"),
      key: "actions",
      width: 200,
      align: "center",
      render: (_, record) => (
        <Space size="small">
          <Button
            size="small"
            onClick={() => handleView(record)}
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
              <Col xs={24} sm={12} md={5}>
                <div style={{ marginBottom: "12px", fontWeight: 700, fontSize: "15px" }}>
                  {t("catalogs.search", "Search")}
                </div>
                <DebouncedSearch
                  onDebouncedChange={(value) => {
                    setSearch(value);
                    setCurrentPage(1);
                  }}
                  placeholder={t("catalogs.searchPlaceholder", "Search catalogs...")}
                  style={{ width: "100%" }}
                />
              </Col>
              <Col xs={24} sm={12} md={5}>
                <div style={{ marginBottom: "12px", fontWeight: 700, fontSize: "15px" }}>
                  {t("catalogs.marketplace", "Marketplace")}
                </div>
                <Select
                  mode="multiple"
                  allowClear
                  placeholder={t("catalogs.allMarketplaces", "All Marketplaces")}
                  style={{ width: "100%" }}
                  onChange={handlePlatformChange}
                  value={platformFilter || []}
                  dropdownStyle={{ zIndex: 8 }}
                >
                  {platforms.map((platform) => {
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
            </Row>
          </Card>
        </Col>
      </Row>

      {/* Table Section */}
      <Row>
        <Col span={24}>
          <Card
            title={t("catalogs.title", "Catalogs")}
            bordered={false}
            extra={
              <Button
                className="p-5"
                type="primary"
                icon={<Icon icon="solar:add-circle-outline" width={18} />}
                onClick={() => setModalVisible(true)}
              >
                {t("catalogs.addCatalog", "Add Catalog")}
              </Button>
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
              rowKey="id"
            />
          </Card>
        </Col>
      </Row>

      <CatalogModal
        visible={modalVisible}
        onCancel={handleModalCancel}
        onSubmit={handleModalSubmit}
        data={editingCatalog}
        marketplaceOptions={platforms}
        platformLogos={platformLogos}
      />
    </Wrapper>
  );
}

export default Catalogs;
