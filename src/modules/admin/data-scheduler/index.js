import React, { useEffect, useState } from "react";
import {
  Button,
  Card,
  DatePicker,
  Flex,
  Form,
  message,
  Select,
  Table,
  Tag,
  Typography,
} from "antd";
import styled from "styled-components";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";

import dayjs from "dayjs";

import { CheckCircleOutlined, CloseCircleOutlined } from "@ant-design/icons";
import { MakeApiCall } from "../../../apis";
import { ConvertParams, PaginationConfig, rangePresets } from "../../../config";
import EventModal from "./lib/data-scheduler-modal";
import { render } from "@testing-library/react";
const users = ["John Doe", "Jane Smith", "Alice Brown", "Robert Johnson"];

const DataScheduler = ({ userData }) => {
  const { t } = useTranslation();
  const language = useSelector((state) => state.language);
  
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
    event_name: null,
    event_type: null,
    event_process_type: null,
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userList, setUserList] = useState([]);
  const [form] = Form.useForm();
  const [filterLoading, setFilterLoading] = useState(false);
  const [filterList, setFilterList] = useState(null);

  const rowSelection = {
    selectedRowKeys,
    onChange: (selectedKeys) => {
      setSelectedRowKeys(selectedKeys);
    },
  };

  useEffect(() => {
    getUserList({});
    getFilterList();
  }, []);

  useEffect(() => {
    getDataSchedulerList({
      page: page,
      "per-page": perPage,
      sort: filterData?.sort,
      event_type: filterData?.event_type,
      event_name: filterData?.event_name,
      event_process_type: filterData?.event_process_type,
    });
  }, [filterData, userData?.marketplace_id, userData?.seller_type]);

  const getDataSchedulerList = async (data) => {
    setLoading(true);
    const response = await MakeApiCall(
      `admin-data-scheduler${ConvertParams(data)}`,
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

  const getUserList = async () => {
    setLoading(true);

    const response = await MakeApiCall(
      `user/get-all-user`,
      "get",
      null,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      const users = response?.data?.map((item) => {
        return {
          label: item?.first_name + " " + item?.last_name,
          value: item?.id,
        };
      });
      setUserList(users);
    } else {
      setUserList([]);
      message.warning(response?.message);
    }
    setLoading(false);
  };

  const getFilterList = async (data) => {
    setFilterLoading(true);
    const response = await MakeApiCall(
      `admin-data-scheduler-event-list`,
      "get",
      null,
      true,
      {},
      userData?.token
    );
    if (response?.status === true) {
      const { event_process_type, event_name, event_type } = response.data;

      // Create label and option array for event_process_type
      const processTypeOptions = Object.keys(event_process_type).map((key) => ({
        label: event_process_type[key],
        value: key,
      }));

      // Create label and option array for event_name
      const eventNameOptions = Object.keys(event_name).map((key) => ({
        label: event_name[key],
        value: key,
      }));

      // Create label and option array for event_type
      const eventTypeOptions = Object.keys(event_type).map((key) => ({
        label: event_type[key],
        value: key,
      }));

      setFilterList(
        { processTypeOptions, eventNameOptions, eventTypeOptions } || {}
      );
    } else {
      setFilterLoading(false);
      setFilterList({});
    }
  };

  const columns = [
    {
      title: t('dataScheduler.id', 'ID'),
      dataIndex: "id",
      key: "id",
    },
    {
      title: t('dataScheduler.eventProcessType', 'Event Process Type'),
      dataIndex: "event_process_type",
      key: "event_process_type",
      render: (e) => <span>{e || "-"}</span>,
    },
    {
      title: t('dataScheduler.eventType', 'Event Type'),
      dataIndex: "event_type",
      key: "event_type",
      render: (e) => <span>{e || "-"}</span>,
    },
    {
      title: t('dataScheduler.eventName', 'Event Name'),
      dataIndex: "event_name",
      key: "event_name",
      render: (e) => <span>{e || "-"}</span>,
    },
    {
      title: t('dataScheduler.eventLabel', 'Event Label'),
      dataIndex: "event_label",
      key: "event_label",
      render: (e) => <span>{e || "-"}</span>,
    },
    {
      title: t('dataScheduler.previousDays', 'Previous Days'),
      dataIndex: "previous_days",
      key: "previous_days",
      render: (e) => <span>{e || "-"}</span>,
    },
    {
      title: t('dataScheduler.updateDailyDays', 'Update Daily Days'),
      dataIndex: "update_daily_days",
      key: "update_daily_days",
      render: (e) => <span>{e || "-"}</span>,
    },
    {
      title: t('dataScheduler.dailyFrequencySlots', 'Daily Frequency Slots'),
      dataIndex: "daily_frequency_slots",
      key: "daily_frequency_slots",
      render: (slots) => JSON.parse(slots).join(", "),
    },
    {
      title: t('dataScheduler.syncProcess', 'Sync Process'),
      dataIndex: "sync_process",
      key: "sync_process",
      render: (e) => <span>{e || "-"}</span>,
    },
    {
      title: t('dataScheduler.sellerType', 'Seller Type'),
      dataIndex: "seller_type",
      key: "seller_type",
      render: (e) => <span>{e || "-"}</span>,
    },
    {
      title: t('dataScheduler.marketplace', 'Marketplace'),
      dataIndex: "marketplace",
      key: "marketplace",
      render: (e) => <span>{e || "-"}</span>,
    },
    {
      title: t('dataScheduler.createdAt', 'Created At'),
      dataIndex: "created_at",
      key: "created_at",
      render: (time) => new Date(time * 1000).toLocaleString(),
    },
    {
      title: t('dataScheduler.updatedAt', 'Updated At'),
      dataIndex: "updated_at",
      key: "updated_at",
      render: (time) => new Date(time * 1000).toLocaleString(),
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

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  const handleSubmit = async (values) => {
    const response = await MakeApiCall(
      `admin-data-scheduler`,
      "put",
      values,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      message.success(response?.message);
      getDataSchedulerList({
        page: page,
        "per-page": perPage,
        sort: filterData?.sort,
        event_type: filterData?.event_type,
        event_name: filterData?.event_name,
        event_process_type: filterData?.event_process_type,
      });
      setSelectedRowKeys([]);
      setIsModalOpen(false);
    } else {
      message.error(response?.message);
    }
  };

  return (
    <>
      <Card
        title={t('dataScheduler.title', 'Data Scheduler')}
        bordered={false}
        style={{ marginBlockEnd: 24 }}
        extra={
          <Flex alignItems="center" gap={10}>
            <Select
              showSearch
              allowClear
              style={{ width: 200 }}
              placeholder={t('dataScheduler.eventName', 'Event Name')}
              options={filterList?.eventNameOptions}
              value={filterData?.event_name}
              onChange={(e) => {
                setFilterData((prev) => ({
                  ...prev,
                  event_name: e,
                }));
              }}
              size="large"
            />

            <Select
              showSearch
              allowClear
              style={{ width: 200 }}
              placeholder={t('dataScheduler.eventProcessType', 'Event Process Type')}
              options={filterList?.processTypeOptions}
              value={filterData?.event_process_type}
              onChange={(e) => {
                setFilterData((prev) => ({
                  ...prev,
                  event_process_type: e,
                }));
              }}
              size="large"
            />

            <Select
              showSearch
              allowClear
              style={{ width: 200 }}
              placeholder={t('dataScheduler.eventType', 'Event Type')}
              options={filterList?.eventTypeOptions}
              value={filterData?.event_type}
              onChange={(e) => {
                setFilterData((prev) => ({
                  ...prev,
                  event_type: e,
                }));
              }}
              size="large"
            />

            <Button
              type="primary"
              disabled={selectedRowKeys.length === 0}
              onClick={handleOpenModal}
              size="large"
            >
              {t('dataScheduler.updateScheduler', 'Update Scheduler')}
            </Button>
          </Flex>
        }
      >
        <Table
          dataSource={data}
          rowKey="id" // Ensure this is a unique field in your data
          rowSelection={{
            type: "checkbox",
            ...rowSelection,
          }}
          columns={columns}
          onChange={handleTableChange}
          pagination={PaginationConfig({
            perPage,
            page,
            totalPage,
            onChange: (e, f) => {
              setPerPage(f);
              setPage(e);
              getDataSchedulerList({
                page: e,
                "per-page": f,

                sort: filterData?.sort,
                event_type: filterData?.event_type,
                event_name: filterData?.event_name,
                event_process_type: filterData?.event_process_type,
              });
            },
          })}
          bordered
          scroll={{ x: "max-content" }}
          loading={loading}
        />

        <EventModal
          visible={isModalOpen}
          onCancel={handleCancel}
          onSubmit={handleSubmit}
          users={userList}
          selectedRowKeys={selectedRowKeys}
        />
      </Card>
    </>
  );
};

export default DataScheduler;
