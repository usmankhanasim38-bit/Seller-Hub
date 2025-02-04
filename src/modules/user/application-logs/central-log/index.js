import React, { useEffect, useState } from "react";
import { Card, DatePicker, message, Table } from "antd";
import dayjs from "dayjs";
import { MakeApiCall } from "../../../../apis";
import {
  ConvertParams,
  PaginationConfig,
  rangePresets,
} from "../../../../config";

const CentralLogs = ({ userData }) => {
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

  useEffect(() => {
    getCentralLogList({
      page: page,
      "per-page": perPage,
      start_date: filterData?.start_date,
      end_date: filterData?.end_date,
      marketplace_id: userData?.marketplace_id,
      seller_type: userData?.seller_type,
      sort: filterData?.sort,
    });
  }, [filterData, userData?.marketplace_id, userData?.seller_type]);

  const getCentralLogList = async (data) => {
    setLoading(true);
    const response = await MakeApiCall(
      `user/central-log-system${ConvertParams(data)}`,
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

  const handleTableChange = (pagination, filters, sorter) => {
    if (sorter.order) {
      const orderKey =
        sorter.order === "ascend" ? sorter.field : `-${sorter.field}`;
      setFilterData({ ...filterData, sort: orderKey });
    } else {
      setFilterData({ ...filterData, sort: null });
    }
  };
  const formatDate = (timestamp) =>
    timestamp ? dayjs.unix(timestamp).format("D MMM YYYY HH:mm") : "-";

  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
      render: (e) => e || "-",
    },
    {
      title: "Scheduler ID",
      dataIndex: "user_data_scheduler_id",
      key: "user_data_scheduler_id",
      render: (e) => e || "-",
    },
    {
      title: "Event Date",
      dataIndex: "event_date",
      key: "event_date",
      render: (e) => e || "-",
    },
    {
      title: "Event Name",
      dataIndex: "event_name",
      key: "event_name",
      render: (e) => e || "-",
    },
    {
      title: "Event Type",
      dataIndex: "event_type",
      key: "event_type",
      render: (e) => e || "-",
    },
    {
      title: "Event Status",
      dataIndex: "event_status",
      key: "event_status",
      render: (e) => e || "-",
    },
    {
      title: "Priority",
      dataIndex: "priority",
      key: "priority",
      render: (e) => e || "-",
    },
    {
      title: "Retry Count",
      dataIndex: "retry_count",
      key: "retry_count",
      render: (e) => e || "-",
    },
    {
      title: "Execution Time",
      dataIndex: "execution_time",
      key: "execution_time",
      render: (e) => e || "-",
    },
    {
      title: "Request Time",
      dataIndex: "request_time",
      key: "request_time",
      render: formatDate,
    },
    {
      title: "Download Time",
      dataIndex: "download_time",
      key: "download_time",
      render: formatDate,
    },
    {
      title: "Marketplace",
      dataIndex: "marketplace",
      key: "marketplace",
      render: (e) => e || "-",
    },
    {
      title: "Marketplace ID",
      dataIndex: "marketplace_id",
      key: "marketplace_id",
      render: (e) => e || "-",
    },
    {
      title: "Seller Type",
      dataIndex: "seller_type",
      key: "seller_type",
      render: (e) => e || "-",
    },
    {
      title: "Region",
      dataIndex: "region",
      key: "region",
      render: (e) => e || "-",
    },
    {
      title: "Created At",
      dataIndex: "created_at",
      key: "created_at",
      render: formatDate,
    },
    {
      title: "Updated At",
      dataIndex: "updated_at",
      key: "updated_at",
      render: formatDate,
    },
  ];

  return (
    <>
      <Card
        title="Central Logs"
        bordered={false}
        style={{ marginBottom: 24 }}
        extra={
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
            }}
          />
        }
      >
        <Table
          dataSource={data}
          columns={columns}
          onChange={handleTableChange}
          pagination={PaginationConfig({
            perPage,
            page,
            totalPage,
            onChange: (e, f) => {
              setPerPage(f);
              setPage(e);
              getCentralLogList({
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
      </Card>
    </>
  );
};

export default CentralLogs;
