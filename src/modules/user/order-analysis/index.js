import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, Typography, Table, message, DatePicker } from "antd";
import styled from "styled-components";
import { render } from "@testing-library/react";
import {
  ConvertParams,
  formatNumber,
  PaginationConfig,
  rangePresets,
} from "../../../config";
import dayjs from "dayjs";
import { MakeApiCall } from "../../../apis";

const StyledCard = styled.div`
  .ant-card {
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
`;

const ChangeValue = styled.span`
  color: ${(props) => (props.$isPositive ? "#52c41a" : "#ff4d4f")};
  display: flex;
  align-items: center;
  gap: 4px;
`;

const OrderAnalysis = ({ userData }) => {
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

  useEffect(() => {
    getOrderAnalysisData({
      // page: page,
      // "per-page": perPage,
      start_date: filterData?.start_date,
      end_date: filterData?.end_date,
      source: userData?.source,
      // seller_type: userData?.seller_type,
      sort: filterData?.sort,
    });
  }, [filterData, userData?.seller_type, userData?.source]);

  const getOrderAnalysisData = async (data) => {
    setLoading(true);
    const response = await MakeApiCall(
      `order-analysis-list${ConvertParams(data)}`,
      "get",
      null,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      setTotalPage(response?.data?.pagination?.totalCount);
      setData(response?.data || []);
    } else {
      setData([]);
      message.warning(response?.message);
    }
    setLoading(false);
  };

  const columns = [
    {
      title: t('orderAnalysis.category', 'Category'),
      dataIndex: "category",
      key: "category",
      rowScope: "row",
      width: "20%",
      render: (text) => <span className="text-dark fw-bold">{text}</span>,
    },
    {
      title: t('orderAnalysis.sales', 'Sales'),
      dataIndex: "sales",
      key: "sales",
      render: (text) => <span>{formatNumber(text, true) || "-"}</span>,
    },
    {
      title: t('orderAnalysis.comp', 'Comp.'),
      dataIndex: "comp",
      key: "comp",
      render: (text) => <span>{formatNumber(text, true) || "-"}</span>,
    },
    {
      title: t('orderAnalysis.chg', 'Chg'),
      dataIndex: "chg",
      key: "chg",
      render: (value) => (
        <ChangeValue $isPositive={value > 0}>
          {formatNumber(value, true) || "-"}
        </ChangeValue>
      ),
    },
    {
      title: t('orderAnalysis.chgPercent', 'Chg %'),
      dataIndex: "chg_percent",
      key: "chg_percent",
      render: (value) => (
        <ChangeValue $isPositive={value > 0}>
          {value > 0 ? "↑" : "↓"} {Math.abs(value).toFixed(2)}%
        </ChangeValue>
      ),
    },
    {
      title: t('orderAnalysis.units', 'Units'),
      dataIndex: "units",
      key: "units",
      render: (value) => value.toLocaleString(),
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
      title={t('orderAnalysis.title', 'Order Analysis')}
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
        columns={columns}
        onChange={handleTableChange}
        pagination={PaginationConfig({
          perPage,
          page,
          totalPage,
          onChange: (e, f) => {
            setPerPage(f);
            setPage(e);
            getOrderAnalysisData({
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
        scroll={{ x: "max-content" }}
        loading={loading}
      />
    </Card>
  );
};

export default OrderAnalysis;
