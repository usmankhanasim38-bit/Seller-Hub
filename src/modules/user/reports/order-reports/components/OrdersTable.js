import React, { useState } from "react";
import { Card, Table, Button, Tag, Tooltip } from "antd";
import { useTranslation } from "react-i18next";
import { saudiCurrencyBase64 } from "../../../../../config/fakeData";
import { PaginationConfig } from "../../../../../config";
import exportIcon from "../../../../../components/icons/export.svg";

function OrdersTable({ dataSource, loading, currentPage, pageSize, totalCount, setCurrentPage, setPageSize, sortField, sortOrder, setSortField, setSortOrder }) {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';

  // Status color mapping
  const getStatusColor = (status) => {
    const statusLower = status?.toLowerCase();
    switch (statusLower) {
      case 'delivering':
      case 'in progress':
      case 'in_progress':
        return 'blue';
      case 'canceled':
      case 'cancelled':
        return 'red';
      case 'under review':
      case 'under_review':
      case 'payment pending':
      case 'payment_pending':
        return 'orange';
      case 'delivered':
      case 'completed':
        return 'green';
      default:
        return 'default';
    }
  };

  const columns = [
    {
      title: '#',
      key: 'index',
      width: 60,
      align: 'center',
      render: (text, record, index) => (
        <span style={{ fontSize: '14px' }}>
          {(currentPage - 1) * pageSize + index + 1}
        </span>
      ),
    },
    {
      title: t('orderReports.table.marketplace', 'Marketplace'),
      dataIndex: 'marketplace',
      key: 'marketplace',
      width: 150,
      render: (text) => <span style={{ fontSize: '14px', textTransform: 'capitalize' }}>{text}</span>,
    },
    {
      title: t('orderReports.table.brand', 'Brand'),
      dataIndex: 'brand',
      key: 'brand',
      width: 150,
      render: (text) => <span style={{ fontSize: '14px' }}>{text || '-'}</span>,
    },
    {
      title: t('orderReports.table.orderId', 'Order ID'),
      dataIndex: 'order_id',
      key: 'order_id',
      width: 150,
      sorter: true,
      render: (text) => (
        <span style={{ fontSize: '14px', textDecoration: 'underline' }}>
          {text}
        </span>
      ),
    },
    {
      title: t('orderReports.table.date', 'Date'),
      dataIndex: 'created_at',
      key: 'created_at',
      width: 200,
      sorter: true,
      render: (text) => {
        if (!text) return '-';
        const date = new Date(text);
        return <span style={{ fontSize: '14px' }}>{date.toLocaleString()}</span>;
      },
    },
    {
      title: t('orderReports.table.status', 'Status'),
      dataIndex: 'status_label',
      key: 'status_label',
      width: 150,
      render: (statusLabel, record) => {
        if (!statusLabel) return '-';
        return (
          <Tag 
            color={getStatusColor(record.status)} 
            style={{ 
              fontSize: '13px', 
              padding: '4px 12px',
              borderRadius: '4px',
              border: 'none'
            }}
          >
            {statusLabel}
          </Tag>
        );
      },
    },
    {
      title: t('orderReports.table.amount', 'Amount'),
      dataIndex: 'amount',
      key: 'amount',
      width: 150,
      sorter: true,
      render: (val, record) => {
        const normalizedCurrency = record.currency?.toLowerCase().trim() || 'sar';
        const isSAR = normalizedCurrency === 'sar' || normalizedCurrency === 'riyal';
        
        return (
          <div style={{ display: 'flex', alignItems: 'center', direction: 'ltr' }}>
            {isSAR ? (
              <img 
                src={saudiCurrencyBase64} 
                style={{ width: 12, marginRight: 6 }} 
                alt="SAR" 
              />
            ) : record.currency ? (
              <span style={{ marginRight: 4 }}>{record.currency}</span>
            ) : null}
            <span style={{ fontSize: '14px', color: '#262626' }}>{val || '0.00'}</span>
          </div>
        );
      },
    },
    {
      title: t('orderReports.table.tax', 'Tax'),
      dataIndex: 'tax',
      key: 'tax',
      width: 150,
      sorter: true,
      render: (val, record) => {
        const normalizedCurrency = record.currency?.toLowerCase().trim() || 'sar';
        const isSAR = normalizedCurrency === 'sar' || normalizedCurrency === 'riyal';
        
        return (
          <div style={{ display: 'flex', alignItems: 'center', direction: 'ltr' }}>
            {isSAR ? (
              <img 
                src={saudiCurrencyBase64} 
                style={{ width: 12, marginRight: 6 }} 
                alt="SAR" 
              />
            ) : record.currency ? (
              <span style={{ marginRight: 4 }}>{record.currency}</span>
            ) : null}
            <span style={{ fontSize: '14px' }}>{val || '0.00'}</span>
          </div>
        );
      },
    },
  ];

  const handleTableChange = (pagination, filters, sorter) => {
    // Handle sorting
    if (sorter.field) {
      setSortField(sorter.field);
      setSortOrder(sorter.order || null);
      setCurrentPage(1); // Reset to first page when sorting changes
    } else {
      // Clear sorting
      setSortField(null);
      setSortOrder(null);
    }
  };

  const handleExport = () => {
    // Export feature coming soon - do nothing for now
  };

  return (
    <Card 
      bordered={false}
      title={t('orderReports.table.title', 'Product Performance')}
      extra={
        <Tooltip title={t('orderReports.comingSoon', 'Coming soon')}>
          <Button 
            type="primary" 
            icon={<img src={exportIcon} alt="export" style={{ width: 8, height: 8 }} />}
            onClick={handleExport}
            style={{ opacity: 0.6, cursor: 'not-allowed' }}
          >
            {t('orderReports.table.export', 'Export')}
          </Button>
        </Tooltip>
      }
    >
      <Table 
        dataSource={dataSource} 
        columns={columns} 
        loading={loading}
        onChange={handleTableChange}
        pagination={PaginationConfig({
          perPage: pageSize,
          page: currentPage,
          totalPage: totalCount,
          onChange: (page, pageSize) => {
            setCurrentPage(page);
            setPageSize(pageSize);
          },
        })}
        bordered
        sticky={true}
        scroll={{ x: "max-content" }}
        rowKey="order_id"
      />
    </Card>
  );
}

export default OrdersTable;
