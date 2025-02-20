import React, { useEffect, useState } from "react";
import {
  Button,
  Card,
  DatePicker,
  Form,
  message,
  Table,
  Tag,
  Typography,
} from "antd";
import styled from "styled-components";

import dayjs from "dayjs";

import { CheckCircleOutlined, CloseCircleOutlined } from "@ant-design/icons";
import { MakeApiCall } from "../../../apis";
import { ConvertParams, PaginationConfig, rangePresets } from "../../../config";
import EventModal from "./lib/data-scheduler-modal";
const users = ["John Doe", "Jane Smith", "Alice Brown", "Robert Johnson"];

const DataScheduler = ({ userData }) => {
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
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userList, setUserList] = useState([]);
  const [form] = Form.useForm();

  const rowSelection = {
    selectedRowKeys,
    onChange: (selectedKeys) => {
      setSelectedRowKeys(selectedKeys);
    },
  };

  useEffect(() => {
    getUserList({});
  }, []);

  useEffect(() => {
    getDataSchedulerList({
      page: page,
      "per-page": perPage,
      //   start_date: filterData?.start_date,
      //   end_date: filterData?.end_date,
      //   marketplace_id: userData?.marketplace_id,
      //   seller_type: userData?.seller_type,
      sort: filterData?.sort,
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
  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
    },
    {
      title: "Event Process Type",
      dataIndex: "event_process_type",
      key: "event_process_type",
    },
    {
      title: "Event Type",
      dataIndex: "event_type",
      key: "event_type",
    },
    {
      title: "Event Name",
      dataIndex: "event_name",
      key: "event_name",
    },
    {
      title: "Event Label",
      dataIndex: "event_label",
      key: "event_label",
    },
    {
      title: "Previous Days",
      dataIndex: "previous_days",
      key: "previous_days",
    },
    {
      title: "Previous Status",
      dataIndex: "previous_status",
      key: "previous_status",
    },
    {
      title: "Update Daily Days",
      dataIndex: "update_daily_days",
      key: "update_daily_days",
    },
    {
      title: "Update Daily Status",
      dataIndex: "update_daily_status",
      key: "update_daily_status",
    },
    {
      title: "Request Delay",
      dataIndex: "request_delay",
      key: "request_delay",
    },
    {
      title: "GroupBy Days",
      dataIndex: "groupby_days",
      key: "groupby_days",
    },
    {
      title: "Current Day Delay Frequency",
      dataIndex: "current_day_delay_hr_frequency",
      key: "current_day_delay_hr_frequency",
    },
    {
      title: "Current Day Frequency",
      dataIndex: "current_day_hr_frequency",
      key: "current_day_hr_frequency",
    },
    {
      title: "Last Execution Time",
      dataIndex: "last_execution_time",
      key: "last_execution_time",
      render: (time) => (time ? new Date(time * 1000).toLocaleString() : "N/A"),
    },
    {
      title: "Daily Frequency",
      dataIndex: "daily_frequency",
      key: "daily_frequency",
    },
    {
      title: "Frequency Status",
      dataIndex: "frequency_status",
      key: "frequency_status",
    },
    {
      title: "Hourly Frequency",
      dataIndex: "hourly_frequency",
      key: "hourly_frequency",
    },
    {
      title: "Daily Frequency Slots",
      dataIndex: "daily_frequency_slots",
      key: "daily_frequency_slots",
      render: (slots) => JSON.parse(slots).join(", "),
    },
    {
      title: "Sync Process",
      dataIndex: "sync_process",
      key: "sync_process",
    },
    {
      title: "Is Dependent",
      dataIndex: "is_dependent",
      key: "is_dependent",
    },
    {
      title: "Seller Type",
      dataIndex: "seller_type",
      key: "seller_type",
    },
    {
      title: "Marketplace",
      dataIndex: "marketplace",
      key: "marketplace",
    },
    {
      title: "Marketplace ID",
      dataIndex: "marketplace_id",
      key: "marketplace_id",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => (status === 1 ? "Active" : "Inactive"),
    },
    {
      title: "Created At",
      dataIndex: "created_at",
      key: "created_at",
      render: (time) => new Date(time * 1000).toLocaleString(),
    },
    {
      title: "Updated At",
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
    console.log("Form Submitted:", values);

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
        title="New Orders"
        bordered={false}
        style={{ marginBottom: 24 }}
        extra={
          <Button
            type="primary"
            disabled={selectedRowKeys.length === 0}
            onClick={handleOpenModal}
            style={{ marginTop: 16 }}
          >
            Update Scheduler
          </Button>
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
                start_date: filterData?.start_date,
                end_date: filterData?.end_date,
                marketplace_id: userData?.marketplace_id,
                seller_type: userData?.seller_type,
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
