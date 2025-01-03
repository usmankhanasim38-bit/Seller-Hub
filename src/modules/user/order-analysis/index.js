import React from "react";
import { Card, Typography, Table } from "antd";
import styled from "styled-components";
import { render } from "@testing-library/react";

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

const OrderAnalysis = () => {
  const data = [
    {
      key: "1",
      category: "Moisturizers(Amazon)",
      sales: 705658.0,
      comp: 673704.49,
      chg: 31953.51,
      chgPercent: 4.74,
      units: 32736,
    },
    {
      key: "2",
      category: "Creams & Moisturizers(Amazon)",
      sales: 350193.4,
      comp: 954852.06,
      chg: -604658.66,
      chgPercent: -63.32,
      units: 10820,
    },
    {
      key: "3",
      category: "Minerals(Amazon)",
      sales: 282137.09,
      comp: 1659946.91,
      chg: -1377809.82,
      chgPercent: -83,
      units: 11293,
    },
    {
      key: "4",
      category: "Minerals(Amazon)",
      sales: 217594.66,
      comp: 1659946.91,
      chg: -1442352.25,
      chgPercent: -86.89,
      units: 7040,
    },
    {
      key: "5",
      category: "Vitamins(Amazon)",
      sales: 209051.17,
      comp: 898978.15,
      chg: -689926.98,
      chgPercent: -76.75,
      units: 6341,
    },
    {
      key: "6",
      category: "Minerals(Amazon)",
      sales: 196761.18,
      comp: 1659946.91,
      chg: -1463185.73,
      chgPercent: -88.15,
      units: 11587,
    },
    {
      key: "7",
      category: "Vitamins(Amazon)",
      sales: 178127.91,
      comp: 898978.15,
      chg: -720850.24,
      chgPercent: -80.19,
      units: 6153,
    },
    {
      key: "8",
      category: "Fruit Extracts(Amazon)",
      sales: 172415.51,
      comp: 260416.04,
      chg: -88000.53,
      chgPercent: -33.79,
      units: 3450,
    },
    {
      key: "9",
      category: "Vitamins, Minerals & Supplements(Amazon)",
      sales: 112864.64,
      comp: 544129.19,
      chg: -431264.55,
      chgPercent: -79.26,
      units: 3137,
    },
    {
      key: "10",
      category: "Creams & Moisturizers(Amazon)",
      sales: 84179.81,
      comp: 954852.06,
      chg: -870672.25,
      chgPercent: -91.18,
      units: 6171,
    },
  ];

  const columns = [
    {
      title: "Category",
      dataIndex: "category",
      key: "category",
      rowScope: "row",
      width: "20%",
      render: (text) => <span className="text-primary">{text}</span>,
    },
    {
      title: "Sales",
      dataIndex: "sales",
      key: "sales",
      render: (value) =>
        `$${value.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`,
      align: "right",
    },
    {
      title: "Comp.",
      dataIndex: "comp",
      key: "comp",
      render: (value) =>
        `$${value.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`,
      align: "right",
    },
    {
      title: "Chg",
      dataIndex: "chg",
      key: "chg",
      render: (value) => (
        <ChangeValue $isPositive={value > 0}>
          $
          {value.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </ChangeValue>
      ),
      align: "right",
    },
    {
      title: "Chg %",
      dataIndex: "chgPercent",
      key: "chgPercent",
      render: (value) => (
        <ChangeValue $isPositive={value > 0}>
          {value > 0 ? "↑" : "↓"} {Math.abs(value).toFixed(2)}%
        </ChangeValue>
      ),
      align: "right",
    },
    {
      title: "Units",
      dataIndex: "units",
      key: "units",
      render: (value) => value.toLocaleString(),
      align: "right",
    },
  ];

  return (
    <StyledCard>
      <Card>
        <Table
          columns={columns}
          dataSource={data}
          pagination={true}
          rowKey="key"
          bordered
          scroll={{ x: "max-content" }}
        />
      </Card>
    </StyledCard>
  );
};

export default OrderAnalysis;
