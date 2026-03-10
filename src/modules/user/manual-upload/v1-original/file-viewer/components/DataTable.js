import React from "react";
import { Card, Table } from "antd";
import { useTranslation } from "react-i18next";

function DataTable({ data, columns, loading, pagination, onChange }) {
  const { t } = useTranslation();

  // Generate columns from data if not provided
  const tableColumns = columns.length > 0 
    ? columns.map(col => ({
        title: col,
        dataIndex: col,
        key: col,
        sorter: true,
        ellipsis: true,
        width: 300,
      }))
    : [];

  // Add row numbers
  const dataWithKeys = data.map((row, index) => ({
    ...row,
    key: index,
    rowNumber: (pagination.current - 1) * pagination.pageSize + index + 1,
  }));

  const finalColumns = [
    {
      title: '#',
      dataIndex: 'rowNumber',
      key: 'rowNumber',
      width: 60,
      fixed: 'left',
    },
    ...tableColumns,
  ];

  return (
    <Card bordered={false} style={{ fontFamily: 'Inter, sans-serif' }}>
      <Table
        columns={finalColumns}
        dataSource={dataWithKeys}
        loading={loading}
        pagination={pagination}
        onChange={onChange}
        bordered
        sticky={true}
        scroll={{ x: "max-content" }}
        rowKey="key"
      />
    </Card>
  );
}

export default DataTable;
