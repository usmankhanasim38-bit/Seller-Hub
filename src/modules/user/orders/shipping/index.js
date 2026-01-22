import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Button,
  Card,
  DatePicker,
  Flex,
  message,
  Table,
  Tag,
  Typography,
} from "antd";
import styled from "styled-components";
import { MakeApiCall } from "../../../../apis";
import dayjs from "dayjs";
import {
  ConvertParams,
  formatNumber,
  generateDynamicColumnsWithWidth,
  PaginationConfig,
  rangePresets,
} from "../../../../config";

import OrderDetailDrawer from "../lib/order-detail-drawer";
import { CheckCircleOutlined, CloseCircleOutlined } from "@ant-design/icons";
import ShippingDetailsModal from "./shipping-detail-modal";
import DebouncedSearch from "../../../../components/debounced-search";

const Shipping = ({ userData }) => {
  const { t } = useTranslation();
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
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [carrierCodeLoading, setCarrierCodeLoading] = useState(false);
  const [carrierCodeData, setCarrierCodeData] = useState([]);

  const [carrierNameListLoading, setCarrierNameListLoading] = useState(false);
  const [carrierNameList, setCarrierNameList] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    getNewOrderList({
      page: page,
      "per-page": perPage,
      start_date: filterData?.start_date,
      end_date: filterData?.end_date,
      source: userData?.source,
      seller_type: userData?.seller_type,
      sort: filterData?.sort,
      search_data: search,
    });
  }, [filterData, userData?.seller_type, userData?.source, search]);

  useEffect(() => {
    getCarrierCodeList();
    getCarrierNameList();
  }, []);

  const getNewOrderList = async (data) => {
    setLoading(true);
    const response = await MakeApiCall(
      `approved-order-list${ConvertParams(data)}`,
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

  const getCarrierCodeList = async () => {
    setCarrierCodeLoading(true);
    const response = await MakeApiCall(
      `list-carrier-code`,
      "get",
      null,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      const list = Object.entries(response?.data).map(([key, value]) => {
        return {
          label: key,
          value: value,
        };
      });

      //   setTotalPage(response?.data?.pagination?.totalCount);
      setCarrierCodeData(list || []);
    } else {
      setCarrierCodeData([]);
      message.warning(response?.message);
    }
    setCarrierCodeLoading(false);
  };

  const getCarrierNameList = async () => {
    setCarrierNameListLoading(true);
    const response = await MakeApiCall(
      `list-carrier-name`,
      "get",
      null,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      setCarrierNameList(response?.data || []);
    } else {
      setCarrierNameList([]);
      message.warning(response?.message);
    }
    setCarrierNameListLoading(false);
  };

  const handleOrderIdClick = async (orderId) => {
    setSelectedOrderId(orderId);
    setDrawerOpen(true);
  };

  const handleAddShippingDetails = (record) => {
    setSelectedOrder(record);
    setIsModalVisible(true);
  };

  const handleSaveShippingDetails = async (id, data) => {
    console.log(data, "data-----", id, "------id");

    const endpoint = id
      ? `update-order-confirmation/${id}`
      : `update-order-confirmation/${id}`;
    const method = id ? "PUT" : "post";

    const response = await MakeApiCall(
      `update-order-confirmation/${id}`,
      "PUT",
      data,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      message.destroy();
      message.success(response?.messag || "Shipping details updated");
      handleCancel(false);
    } else {
      handleCancel(false);
      message.destroy();
      message.error(response?.message);
    }
  };

  const onSave = (values) => {
    console.log("Saved values:", values);
    handleSaveShippingDetails(selectedOrder?.amazon_order_id, values);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setSelectedOrder(null);
  };

  const columns = [
    {
      title: t('orders.sku', 'SKU'),
      dataIndex: "sku",
      key: "sku",
    },
    {
      title: t('orders.orderId', 'Order ID'),
      dataIndex: "amazon_order_id",
      key: "amazon_order_id",
      sorter: true,
      render: (text) => (
        <span
          style={{ cursor: "pointer" }}
          onClick={() => handleOrderIdClick(text)}
        >
          <Typography.Text
            style={{ color: "#073b4c", fontWeight: "bold" }}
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
              style={{ height: "20px", marginLeft: "15px" }}
            />
          ) : text === "salla" ? (
            <img
              src="/assets/salla-logo.png"
              alt="Salla"
              title="salla"
              style={{ height: "20px", marginLeft: "15px" }}
            />
          ) : text === "zid" ? (
            <img
              src="/assets/zid-logo.png"
              alt="Zid"
              title="Zid"
              style={{ height: "20px", marginLeft: "15px" }}
            />
          ) : (
            "-"
          )}
          {record.seller_id && (
            <span style={{ marginLeft: "8px", fontSize: "12px", color: "#666" }}>
              ({record.seller_id})
            </span>
          )}
        </span>
      ),
      width: 150,
    },
    {
      title: t('shipping.productName', 'Product Name'),
      dataIndex: "product_name",
      key: "product_name",
      sorter: true,
    },
    {
      title: t('orders.quantity', 'Quantity'),
      dataIndex: "quantity",
      key: "quantity",
      sorter: true,
    },
    {
      title: t('shipping.orderType', 'Order Type'),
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
      title: t('shipping.price', 'Price'),
      dataIndex: "item_price",
      key: "item_price",
      sorter: true,
      render: (text) => <span>{formatNumber(text, true) || "-"}</span>,
    },
    {
      title: t('shipping.tax', 'Tax'),
      dataIndex: "item_tax",
      key: "item_tax",
      sorter: true,
    },
    {
      title: t('orders.status', 'Status'),
      dataIndex: "order_status",
      key: "order_status",
      render: (text) => {
        let color = "default";
        if (text === "Completed") color = "green";
        else if (text === "Processing") color = "orange";
        else if (text === "Pending") color = "warning";

        return (
          <Tag color={color} className="status-tag">
            {text}
          </Tag>
        );
      },
    },
    {
      title: t('shipping.action', 'Action'),
      key: "action",
      render: (text, record) => (
        <Button type="primary" onClick={() => handleAddShippingDetails(record)}>
          {record.shipment_details?.is_update_amazon == 1
            ? t('shipping.editShippingDetails', 'Edit Shipping Details')
            : t('shipping.addShippingDetails', 'Add Shipping Details')}
        </Button>
      ),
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
    <>
      <Card
        title={t('shipping.title', 'Shipping')}
        bordered={false}
        style={{ marginBottom: 24 }}
        extra={
          <Flex
            justify="space-between"
            align="center"
            style={{ width: "100%" }}
            gap={10}
          >
            {" "}
            <DebouncedSearch
              onDebouncedChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              placeholder={t('shipping.enterSearchTerm', 'Enter search term')}
              style={{ width: 200 }}
            />
            <DatePicker.RangePicker
              style={{ width: "230px" }}
              presets={rangePresets}
              value={[
                dayjs(filterData?.start_date),
                dayjs(filterData?.end_date),
              ]}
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
          </Flex>
        }
      >
        <Table
          dataSource={data}
          columns={data && generateDynamicColumnsWithWidth(columns, data)}
          onChange={handleTableChange}
          pagination={PaginationConfig({
            perPage,
            page,
            totalPage,
            onChange: (e, f) => {
              setPerPage(f);
              setPage(e);
              getNewOrderList({
                page: e,
                "per-page": f,
                start_date: filterData?.start_date,
                end_date: filterData?.end_date,
                source: userData?.source,
                seller_type: userData?.seller_type,
              });
            },
          })}
          bordered
          sticky={true}
          scroll={{ x: "max-content" }}
          loading={loading}
        />
      </Card>

      <OrderDetailDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        orderId={selectedOrderId}
        userData={userData}
      />

      <ShippingDetailsModal
        visible={isModalVisible}
        onCancel={handleCancel}
        onSave={onSave}
        selectedOrder={selectedOrder}
        carrierCodeData={carrierCodeData}
        carrierNameList={carrierNameList}
      />
    </>
  );
};

export default Shipping;
