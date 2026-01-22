import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, DatePicker, message, Table, Tooltip, Typography } from "antd";
import dayjs from "dayjs";
import { MakeApiCall } from "../../../../apis";
import {
  ConvertParams,
  generateDynamicColumnsWithWidth,
  PaginationConfig,
  rangePresets,
} from "../../../../config";

const { Paragraph } = Typography;
const SystemErrorLogs = ({ userData }) => {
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
  const [expandedRows, setExpandedRows] = useState({});

  useEffect(() => {
    getSystemErrorLogsList({
      page: page,
      "per-page": perPage,
      start_date: filterData?.start_date,
      end_date: filterData?.end_date,
      marketplace_id: userData?.marketplace_id,
      seller_type: userData?.seller_type,
      sort: filterData?.sort,
    });
  }, [filterData, userData?.marketplace_id, userData?.seller_type]);

  const getSystemErrorLogsList = async (data) => {
    setLoading(true);
    const response = await MakeApiCall(
      `user/system-error-log${ConvertParams(data)}`,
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

  const handleExpand = (record, field, expanded) => {
    setExpandedRows((prev) => ({
      ...prev,
      [`${record.id}-${field}`]: expanded,
    }));
  };

  const renderExpandableText = (text, record, field) =>
    text ? (
      <Paragraph
        ellipsis={{
          rows: 1,
          expandable: "collapsible",
          expanded: expandedRows[`${record.id}-${field}`] || false,
          onExpand: (_, info) => handleExpand(record, field, info.expanded),
        }}
      >
        {text}
      </Paragraph>
    ) : (
      "-"
    );

  const columns = [
    {
      title: "#",
      dataIndex: "index",
      key: "index",
      render: (_, __, i) => {
        return <span>{(page - 1) * perPage + 1 + i}</span>;
      },
    },
    {
      title: t('systemErrorLogs.logCreatedAt', 'Log Created At'),
      dataIndex: "created_at",
      key: "created_at",
      sorter: true,
      render: formatDate,
    },
    {
      title: t('systemErrorLogs.eventName', 'Event Name'),
      dataIndex: "event_name",
      key: "event_name",
      sorter: true,
      render: (e) => e || "-",
    },
    {
      title: t('systemErrorLogs.eventType', 'Event Type'),
      dataIndex: "event_type",
      key: "event_type",
      sorter: true,
      render: (e) => e || "-",
    },
    {
      title: t('systemErrorLogs.errorMessage', 'Error Message'),
      dataIndex: "error_message",
      key: "error_message",
      sorter: true,
      width: 400,
      render: (text, record) =>
        renderExpandableText(text, record, "error_message"),
    },
    {
      title: t('systemErrorLogs.errorData', 'Error Data'),
      dataIndex: "error_data",
      key: "error_data",
      sorter: true,
      width: 500,
      render: (text, record) =>
        renderExpandableText(text, record, "error_data"),
    },
  ];

  return (
    <>
      <Card
        title={t('systemErrorLogs.title', 'System Error Logs')}
        bordered={false}
        style={{ marginBlockEnd: 24 }}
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
              setPage(1);
            }}
          />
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
              getSystemErrorLogsList({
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
          sticky={true}
          scroll={{ x: "max-content" }}
          loading={loading}
        />
      </Card>
    </>
  );
};

export default SystemErrorLogs;
