import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Card,
  DatePicker,
  Flex,
  message,
  Select,
  Table,
  Tag,
  Tooltip,
  Space,
  Typography,
  Badge,
} from "antd";
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  SyncOutlined,
  WarningOutlined,
  CloseCircleOutlined,
  ThunderboltOutlined,
  RetweetOutlined,
  DownloadOutlined,
  InboxOutlined,
  GlobalOutlined,
  IdcardOutlined,
} from "@ant-design/icons";

import dayjs from "dayjs";
import { MakeApiCall } from "../../../../apis";
import {
  ConvertParams,
  generateDynamicColumnsWithWidth,
  PaginationConfig,
  rangePresets,
} from "../../../../config";

const { Text } = Typography;

const CentralLogs = ({ userData }) => {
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
    event_name: null,
    event_type: null,
    event_status: null,
    priority: null,
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [filterLoading, setFilterLoading] = useState(false);
  const [filterList, setFilterList] = useState(null);

  useEffect(() => {
    getFilterList();
  }, []);

  useEffect(() => {
    getCentralLogList({
      page: page,
      "per-page": perPage,
      start_date: filterData?.start_date,
      end_date: filterData?.end_date,
      marketplace_id: userData?.marketplace_id,
      seller_type: userData?.seller_type,
      sort: filterData?.sort,
      event_name: filterData?.event_name,
      event_type: filterData?.event_type,
      event_status: filterData?.event_status,
      priority: filterData?.priority,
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

  const getFilterList = async (data) => {
    setFilterLoading(true);
    const response = await MakeApiCall(
      `event-name-list`,
      "get",
      null,
      true,
      {},
      userData?.token
    );
    if (response?.status === true) {
      const data = response?.data;
      const transformedData = {
        eventNameOptions:
          data.event_name &&
          Object.entries(data.event_name).map(([key, value]) => ({
            label: value,
            value: key,
          })),

        eventTypeOptions:
          data.event_type &&
          Object.entries(data.event_type).map(([key, value]) => ({
            label: value,
            value: key,
          })),

        eventStatusOptions:
          data.event_status &&
          data.event_status.map((status) => ({
            label: status,
            value: status,
          })),

        priorityListOptions:
          data.priority_list &&
          Object.entries(data.priority_list).map(([key, value]) => ({
            label: key,
            value: value,
          })),

        eventFilterListOptions:
          data.event_filter_list &&
          Object.entries(data.event_filter_list).map(([key, values]) => ({
            label: key,
            value: key,
            children: values.map((item) => ({
              label: item,
              value: item,
            })),
          })),

        marketplaceListOptions:
          data.marketplace_list &&
          Object.entries(data.marketplace_list).map(([key, value]) => ({
            label: value,
            value: key,
          })),
      };

      setFilterList(transformedData || {});
    } else {
      setFilterLoading(false);
      setFilterList({});
    }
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

  const priorityValues = {
    1: t('centralLogs.high', 'High'),
    2: t('centralLogs.medium', 'Medium'),
    3: t('centralLogs.low', 'Low'),
  };

  const formatDate = (timestamp) =>
    timestamp ? dayjs.unix(timestamp).format("D MMM YYYY HH:mm") : "-";

  const columns = [
    {
      title: "#",
      dataIndex: "index",
      key: "index",
      render: (_, __, i) => {
        return <span>{(page - 1) * perPage + 1 + i}</span>;
      },
      width: 80,
    },
    {
      title: t('centralLogs.eventDate', 'Event Date'),
      dataIndex: "event_date",
      key: "event_date",
      sorter: true,
      render: (e) => e || "-",
    },
    {
      title: t('centralLogs.eventName', 'Event Name'),
      dataIndex: "event_name",
      key: "event_name",
      sorter: true,
      render: (e) => (
        <Tooltip title={e}>
          <span style={{ fontWeight: "bold" }}>{e || "-"}</span>
        </Tooltip>
      ),
    },
    {
      title: t('centralLogs.eventType', 'Event Type'),
      dataIndex: "event_type",
      key: "event_type",
      sorter: true,
      render: (e) => (
        // <Tag
        //   color={
        //     e === "SP API Report"
        //       ? "blue"
        //       : e === "Advertising Report"
        //       ? "volcano"
        //       : e === "Salla API"
        //       ? "purple"
        //       : e === "Catalog API"
        //       ? "orange"
        //       : e === "Financial API"
        //       ? "geekblue"
        //       : e === "Shipment API"
        //       ? "gold"
        //       : e === "SP API Report"
        //       ? "magenta"
        //       : "green"
        //   }
        // >
        //   {e || "-"}
        // </Tag>
        <Typography.Text strong>{e || "-"}</Typography.Text>
      ),
    },
    {
      title: t('centralLogs.eventStatus', 'Event Status'),
      dataIndex: "event_status",
      key: "event_status",
      sorter: true,
      render: (e) => {
        let icon, color;
        switch (e) {
          case "DONE":
            icon = <CheckCircleOutlined />;
            color = "green";
            break;
          case "PENDING":
            icon = <SyncOutlined spin />;
            color = "orange";
            break;
          case "FAILED":
            icon = <CloseCircleOutlined />;
            color = "red";
            break;
          default:
            icon = null;
            color = "gray";
        }
        return <Badge color={color} text={e || "-"} />;
      },
    },
    {
      title: t('centralLogs.priority', 'Priority'),
      dataIndex: "priority",
      key: "priority",
      sorter: true,
      render: (e) => (
        <Tag
          bordered={false}
          color={e === 1 ? "red" : e === 2 ? "orange" : "green"}
        >
          {priorityValues[e] || "-"}
        </Tag>
      ),
    },
    {
      title: t('centralLogs.retryCount', 'Retry Count'),
      dataIndex: "retry_count",
      key: "retry_count",
      sorter: true,
      render: (e) => e || "-",
    },
    {
      title: t('centralLogs.executionTime', 'Execution Time'),
      dataIndex: "execution_time",
      key: "execution_time",
      sorter: true,
      // render: (e) => e || "-",
      render: (e) => `${Number(e).toFixed(2)} ` || "-",
    },
    {
      title: t('centralLogs.requestTime', 'Request Time'),
      dataIndex: "request_time",
      key: "request_time",
      sorter: true,
      render: formatDate,
    },
    {
      title: t('centralLogs.downloadTime', 'Download Time'),
      dataIndex: "download_time",
      key: "download_time",
      sorter: true,
      render: formatDate,
    },
    {
      title: t('centralLogs.marketplace', 'Marketplace'),
      dataIndex: "marketplace",
      key: "marketplace",
      sorter: true,
      render: (e) => e || "-",
    },
    {
      title: t('centralLogs.marketplaceId', 'Marketplace ID'),
      dataIndex: "marketplace_id",
      key: "marketplace_id",
      sorter: true,
      render: (e) => e || "-",
    },
    {
      title: t('centralLogs.sellerType', 'Seller Type'),
      dataIndex: "seller_type",
      key: "seller_type",
      sorter: true,
      render: (e) =>
        e ? (
          <Tag bordered={false} color={e === "seller" ? "cyan" : ""}>
            {e.charAt(0).toUpperCase() + e.slice(1) || "-"}
          </Tag>
        ) : (
          "-"
        ),
    },
    {
      title: t('centralLogs.region', 'Region'),
      dataIndex: "region",
      key: "region",
      sorter: true,
      render: (e) => e || "-",
    },
    {
      title: t('centralLogs.createdAt', 'Created At'),
      dataIndex: "created_at",
      key: "created_at",
      sorter: true,
      render: formatDate,
    },
    {
      title: t('centralLogs.updatedAt', 'Updated At'),
      dataIndex: "updated_at",
      key: "updated_at",
      sorter: true,
      render: formatDate,
    },
  ];

  return (
    <>
      <Card
        title={t('centralLogs.title', 'Central Logs')}
        bordered={false}
        style={{ marginBlockEnd: 24 }}
        extra={
          <Flex alignItems="center" gap={10} wrap="wrap" style={{ paddingBlock: 16 }}>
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

            <Select
              showSearch
              allowClear
              style={{ width: 200 }}
              placeholder={t('centralLogs.eventNamePlaceholder', 'Event Name')}
              options={filterList?.eventNameOptions}
              value={filterData?.event_name}
              onChange={(e) => {
                setFilterData((prev) => ({
                  ...prev,
                  event_name: e,
                }));
                setPage(1);
              }}
            />

            <Select
              showSearch
              allowClear
              style={{ width: 200 }}
              placeholder={t('centralLogs.eventStatusPlaceholder', 'Event Status')}
              options={filterList?.eventStatusOptions}
              value={filterData?.event_status}
              onChange={(e) => {
                setFilterData((prev) => ({
                  ...prev,
                  event_status: e,
                }));
                setPage(1);
              }}
            />

            <Select
              showSearch
              allowClear
              style={{ width: 200 }}
              placeholder={t('centralLogs.eventTypePlaceholder', 'Event Type')}
              options={filterList?.eventTypeOptions}
              value={filterData?.event_type}
              onChange={(e) => {
                setFilterData((prev) => ({
                  ...prev,
                  event_type: e,
                }));
                setPage(1);
              }}
            />

            <Select
              showSearch
              allowClear
              style={{ width: 200 }}
              placeholder={t('centralLogs.priorityListPlaceholder', 'Priority List')}
              options={filterList?.priorityListOptions}
              value={filterData?.priority}
              onChange={(e) => {
                setFilterData((prev) => ({
                  ...prev,
                  priority: e,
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
          sticky={true}
          loading={loading}
        />
      </Card>
    </>
  );
};

export default CentralLogs;
