import React, { useEffect, useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  Card,
  Table,
  Tag,
  Space,
  Button,
  DatePicker,
  Select,
  Typography,
  message,
  Flex,
  Input,
  Tooltip,
  Modal,
} from "antd";
import { EyeOutlined, EditOutlined, DeleteOutlined, CheckCircleOutlined, CloseCircleOutlined } from "@ant-design/icons";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { ActionButton } from "../style";
import { render } from "@testing-library/react";

import dayjs from "dayjs";
import { MakeApiCall } from "../../../../../apis";
import {
  ConvertParams,
  formatNumber,
  generateDynamicColumnsWithWidth,
  PaginationConfig,
  primaryColor,
  rangePresets,
} from "../../../../../config";
import OrderDetailDrawer from "../../lib/order-detail-drawer";
import DebouncedSearch from "../../../../../components/debounced-search";

const { RangePicker } = DatePicker;
const { Option } = Select;

const FilterContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  padding-bottom: 0;

  @media (max-width: 701px) {
    padding-bottom: 16px;
  }
`;

const OrderDetail = ({ setSkuSelectedPage, userData }) => {
  const { t, i18n } = useTranslation();
  const [totalPage, setTotalPage] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [filterData, setFilterData] = useState({
    start_date: dayjs().subtract(30, "day").format("YYYY-MM-DD"),
    end_date: dayjs().format("YYYY-MM-DD"),
    order_status: null,
    sort: null,
  });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const [search, setSearch] = useState("");

  const [confirmModal, setConfirmModal] = useState({
    visible: false,
    orderId: null,
    statusSlug: null,
    statusId: null,
    statusName: null,
  });

  const [orderStatus, setOrderStatus] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState({});
  const tableContainerRef = useRef(null);
  const dropdownJustOpenedRef = useRef(false);

  // Close dropdowns on scroll
  useEffect(() => {
    const handleScroll = () => {
      // Don't close dropdown if it was just opened (prevents closing during auto-scroll to bring element into view)
      if (dropdownJustOpenedRef.current) {
        return;
      }
      setDropdownOpen({});
    };

    // Add scroll listener to table body
    const tableElement = tableContainerRef.current;
    if (tableElement) {
      const scrollContainer = tableElement.querySelector('.ant-table-body');
      if (scrollContainer) {
        scrollContainer.addEventListener('scroll', handleScroll);
      }
    }

    // Add scroll listener to window for page scroll
    window.addEventListener('scroll', handleScroll, true);

    return () => {
      if (tableElement) {
        const scrollContainer = tableElement.querySelector('.ant-table-body');
        if (scrollContainer) {
          scrollContainer.removeEventListener('scroll', handleScroll);
        }
      }
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [data]);

  useEffect(() => {
    getAllOrderList({
      page: page,
      "per-page": perPage,
      start_date: filterData?.start_date,
      end_date: filterData?.end_date,
      source: userData?.source,
      seller_type: userData?.seller_type,
      order_status: filterData?.order_status,
      sort: filterData?.sort,
      search_data: search,
    });
  }, [filterData, userData?.seller_type, userData?.source, search]);

  useEffect(() => {
    getOrderStatus({
      source: userData?.source,
    });
  }, [userData?.source]);

  const getOrderStatus = async (data) => {
    const response = await MakeApiCall(
      `list-order-status`,
      "get",
      null,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      setOrderStatus(
        response?.data?.map((item) => ({
          label: item,
          value: item,
        }))
      );
    } else {
      setOrderStatus([]);
      message.warning(response?.message);
    }
  };

  const getAllOrderList = async (data) => {
    setLoading(true);
    const response = await MakeApiCall(
      `all-order-list${ConvertParams(data)}`,
      "get",
      null,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      setTotalPage(response?.data?.pagination?.totalCount);
      setData(response?.data?.records || []);
    } else {
      setData([]);
      message.warning(response?.message);
    }
    setLoading(false);
  };

  const getOrderDetails = async (data) => {
    const response = await MakeApiCall(
      `get-order-details${ConvertParams(data)}`,
      "get",
      null,
      true,
      {},
      userData?.token
    );
    if (response?.status === true) {
      return response;
    } else {
      message.error(response?.message);
      return null;
    }
  };

  const handleOrderIdClick = async (orderId) => {
    setSelectedOrderId(orderId);
    setDrawerOpen(true);
  };

  const handleOrderAction = async (orderId, isApproved) => {
    setLoading(true);

    const data = {
      is_order_approved: isApproved ? 1 : 2,
    };
    
    const response = await MakeApiCall(
      `update-order/${orderId}`,
      "put",
      data,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      message.success(
        isApproved
          ? t('newOrders.orderApprovedSuccess', 'Order approved successfully!')
          : t('newOrders.orderDeclinedSuccess', 'Order declined successfully!')
      );
      getAllOrderList({
        page: page,
        "per-page": perPage,
        start_date: filterData?.start_date,
        end_date: filterData?.end_date,
        source: userData?.source,
        seller_type: userData?.seller_type,
        order_status: filterData?.order_status,
        sort: filterData?.sort,
        search_data: search,
      });
    } else {
      message.warning(response?.message);
    }
    setLoading(false);
  };

  const showStatusConfirmation = (orderId, statusSlug, statusId, statusName) => {
    setConfirmModal({
      visible: true,
      orderId,
      statusSlug,
      statusId,
      statusName,
    });
  };

  const handleStatusChange = async (orderId, statusSlug, statusId, statusName) => {
    setConfirmModal({ visible: false, orderId: null, statusSlug: null, statusId: null, statusName: null });
    setLoading(true);

    const data = {
      status: statusName,
      slug: statusSlug,
      status_id: statusId,
      note: "",
      restore_items: false,
    };
    
    const response = await MakeApiCall(
      `update-order-status/${orderId}`,
      "put",
      data,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      message.success(response?.message || t('orderList.statusUpdatedSuccess', 'Order status updated successfully!'));
      getAllOrderList({
        page: page,
        "per-page": perPage,
        start_date: filterData?.start_date,
        end_date: filterData?.end_date,
        source: userData?.source,
        seller_type: userData?.seller_type,
        order_status: filterData?.order_status,
        sort: filterData?.sort,
        search_data: search,
      });
    } else {
      // Show marketplace error if available, otherwise show main message
      const errorMessage = response?.data?.marketplace_error?.message || response?.message;
      message.error(errorMessage);
    }
    setLoading(false);
  };

  const columns = [
    {
      title: t('allOrders.sku', 'SKU'),
      dataIndex: "sku",
      key: "sku",
      // sorter: true,
      render: (text) => (
        <Button
          type="link"
          className="ms-n4"
          onClick={() => {
            setSkuSelectedPage(true);
          }}
        >
          <Typography.Text underline>{text}</Typography.Text>
        </Button>
      ),
      width: 150,
    },
    {
      title: t('allOrders.marketplaceSku', 'Marketplace SKU'),
      dataIndex: "marketplaceSku",
      key: "marketplaceSku",
      // sorter: true,
      render: (_, record) => (
        <>
          <Typography.Text strong>{record.marketplace}</Typography.Text> -{" "}
          <Typography.Text>{record.sku}</Typography.Text>
        </>
      ),
    },
    {
      title: t('allOrders.orderId', 'Order ID'),
      dataIndex: "amazon_order_id",
      key: "amazon_order_id",
      sorter: true,
      render: (text) => (
        <span
          style={{ cursor: "pointer" }}
          onClick={() => handleOrderIdClick(text)}
        >
          <Typography.Text
            style={{ color: primaryColor, fontWeight: "bold" }}
            underline
          >
            {text}
          </Typography.Text>
        </span>
      ),
    },
    {
      title: t('shipping.source', 'Source'),
      dataIndex: "source",
      key: "source",
      render: (text, record) => (
        <span>
          {text === "amazon" ? (
            <img
              src="/assets/amz.png"
              alt="Amazon"
              title="Amazon"
              style={{ height: "20px", marginInlineStart: "15px" }}
            />
          ) : text === "salla" ? (
            <img
              src="/assets/salla-logo.png"
              alt="Salla"
              title="salla"
              style={{ height: "20px", marginInlineStart: "15px" }}
            />
          ) : text === "zid" ? (
            <img
              src="/assets/zid-logo.png"
              alt="Zid"
              title="Zid"
              style={{ height: "20px", marginInlineStart: "15px" }}
            />
          ) : (
            "-"
          )}
          {record.seller_id && (
            <span style={{ marginInlineStart: "8px", fontSize: "12px", color: "#666" }}>
              ({record.seller_id})
            </span>
          )}
        </span>
      ),
      // sorter: true,
      width: 150,
    },
    {
      title: t('allOrders.itemName', 'Item Name'),
      dataIndex: "product_name",
      key: "product_name",
      sorter: true,
      width: 300,
    },
    {
      title: t('allOrders.quantity', 'Quantity'),
      dataIndex: "quantity",
      key: "quantity",
      sorter: true,
    },
    {
      title: t('allOrders.orderType', 'Order Type'),
      dataIndex: "order_type",
      key: "order_type",
      render: (text, record) => (
        <span>
          {record?.fulfillment_channel === "Amazon"
            ? "FBA"
            : record?.fulfillment_channel === "Merchant"
            ? "FBM"
            : record?.fulfillment_channel || "-"}
        </span>
      ),
    },
    {
      title: t('allOrders.price', 'Price'),
      dataIndex: "item_price",
      key: "item_price",
      sorter: true,
      render: (text) => <span>{formatNumber(text, true) || "-"}</span>,
    },
    ...(filterData?.order_status === "Cancelled"
      ? [
          {
            title: t('orderList.reason', 'Reason'),
            dataIndex: "return_customer_comments",
            key: "return_customer_comments",
            render: (text) => <span>{text || "-"}</span>,
          },
        ]
      : []),
    {
      title: t('allOrders.status', 'Status'),
      dataIndex: "order_status",
      key: "order_status",
      // sorter: true,
      render: (text, record) => {
        const colorMap = {
          canceled: "red",
          delivering: "blue",
          in_progress: "processing",
          payment_pending: "warning",
          under_review: "orange",
          completed: "success",
          delivered: "green",
          shipped: "cyan",
          request_quote: "purple",
          restoring: "gold",
          restored: "lime",
          deleted: "default",
          // Legacy statuses
          Shipped: "green",
          Cancelled: "red",
          Pending: "warning",
        };
        
        // If order_statuses array is available, show dropdown
        if (record.order_statuses && Array.isArray(record.order_statuses) && record.order_statuses.length > 0) {
          return (
            <Select
              value={text}
              open={dropdownOpen[record.id] || false}
              onDropdownVisibleChange={(open) => {
                setDropdownOpen(prev => ({ ...prev, [record.id]: open }));
                if (open) {
                  dropdownJustOpenedRef.current = true;
                  setTimeout(() => {
                    dropdownJustOpenedRef.current = false;
                  }, 300);
                }
              }}
              style={{ width: '100%', minWidth: 150 }}
              dropdownStyle={{ maxHeight: 200, overflow: 'auto', zIndex: 99999 }}
              onChange={(value) => {
                const selectedStatus = record.order_statuses.find(s => s.slug === value);
                if (selectedStatus) {
                  showStatusConfirmation(record.id, selectedStatus.slug, selectedStatus.status_id, selectedStatus.name);
                }
                setDropdownOpen(prev => ({ ...prev, [record.id]: false }));
              }}
              size="small"
              getPopupContainer={(trigger) => document.body}
              disabled={loading}
            >
              {record.order_statuses.map((status) => (
                <Option key={status.slug} value={status.slug}>
                  {i18n.language === 'ar' ? (status.name || status.slug) : (status.slug || status.name)}
                </Option>
              ))}
            </Select>
          );
        }
        
        // Fallback: show status name with tag if available
        const displayText = record.order_status_name || text;
        return <Tag color={colorMap[text?.toLowerCase()] || "default"}>{displayText}</Tag>;
      },
      width: 180,
    },
  ];

  const handleTableChange = (pagination, filters, sorter) => {
    if (sorter.order) {
      const orderKey =
        sorter.order === "ascend" ? sorter.field : `-${sorter.field}`;
      setFilterData({ ...filterData, sort: orderKey });
    } else {
      setFilterData({ ...filterData, sort: null });
    }
  };

  return (
    <Card
      title={t('orderList.title', 'All Orders')}
      bordered={false}
      extra={
        <FilterContainer>
          <DebouncedSearch
            onDebouncedChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            placeholder={t('orderList.enterSearchTerm', 'Enter search term')}
            style={{ width: 200 }}
          />

          <Select
            value={filterData?.order_status}
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder={t('orderList.orderStatus', 'Order Status')}
            style={{ width: 160 }}
            options={orderStatus}
            onChange={(e) => {
              setFilterData({ ...filterData, order_status: e });
              setPage(1);
            }}
          ></Select>

          <DatePicker.RangePicker
            style={{ width: "230px" }}
            presets={rangePresets}
            value={[dayjs(filterData?.start_date), dayjs(filterData?.end_date)]}
            onChange={(date, dateString) => {
              setFilterData((prev) => ({
                ...prev,
                start_date: date
                  ? dateString[0]
                  : dayjs().subtract(30, "day").format("YYYY-MM-DD"),
                end_date: date ? dateString[1] : dayjs().format("YYYY-MM-DD"),
              }));
              setPage(1);
            }}
          />
        </FilterContainer>
      }
    >
      <div ref={tableContainerRef}>
        <Table
          dataSource={data}
          columns={data && generateDynamicColumnsWithWidth(columns, data)}
          // columns={columns}
          onChange={handleTableChange}
        pagination={PaginationConfig({
          perPage,
          page,
          totalPage,
          onChange: (e, f) => {
            setPerPage(f);
            setPage(e);
            getAllOrderList({
              page: e,
              "per-page": f,
              start_date: filterData?.start_date,
              end_date: filterData?.end_date,
              // marketplace_id: userData?.marketplace_id,
              source: userData?.source,
              seller_type: userData?.seller_type,
              order_status: filterData?.order_status,
              sort: filterData?.sort,
            });
          },
        })}
        bordered
        sticky={true}
        scroll={{ x: "max-content" }}
        loading={loading}
      />
      </div>

      <OrderDetailDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        orderId={selectedOrderId}
        userData={userData}
      />

      <Modal
        title={t('orderList.confirmStatusChange', 'Confirm Status Change')}
        open={confirmModal.visible}
        onOk={() => handleStatusChange(confirmModal.orderId, confirmModal.statusSlug, confirmModal.statusId, confirmModal.statusName)}
        onCancel={() => setConfirmModal({ visible: false, orderId: null, statusSlug: null, statusId: null, statusName: null })}
        okText={t('orderList.confirm', 'Confirm')}
        cancelText={t('orderList.cancel', 'Cancel')}
        centered
        direction="rtl"
        confirmLoading={loading}
      >
        <p>
          {t('orderList.confirmStatusChangeMessage', 'Are you sure you want to change the order status to')}{' '}
          <strong>
            {(() => {
              // Try to find the selected status object from the last used order_statuses
              const selectedOrder = data.find(order => order.id === confirmModal.orderId);
              if (selectedOrder && Array.isArray(selectedOrder.order_statuses)) {
                const statusObj = selectedOrder.order_statuses.find(s => s.slug === confirmModal.statusSlug);
                if (statusObj) {
                  return i18n.language === 'ar'
                    ? (statusObj.name || statusObj.slug)
                    : (statusObj.slug || statusObj.name);
                }
              }
              // fallback
              return confirmModal.statusName;
            })()}
          </strong>?
        </p>
      </Modal>
    </Card>
  );
};

export default OrderDetail;
