import React from "react";
import { Card, Table, Button, Tooltip } from "antd";
import { useTranslation } from "react-i18next";
import { saudiCurrencyBase64 } from "../../../../../config/fakeData";
import { PaginationConfig } from "../../../../../config";
import exportIcon from "../../../../../components/icons/export.svg";

function SalesTable({ dataSource, loading, currentPage, pageSize, totalCount, setCurrentPage, setPageSize, sortField, sortOrder, setSortField, setSortOrder, activeTab }) {
  const { t } = useTranslation();

  // Get table title based on active tab
  const getTableTitle = () => {
    switch(activeTab) {
      case 'product':
        return t('salesReports.table.productPerformance', 'Product Performance');
      case 'category':
        return t('salesReports.table.categoryPerformance', 'Category Performance');
      case 'brand':
        return t('salesReports.table.brandPerformance', 'Brand Performance');
      default:
        return t('salesReports.table.title', 'Sales Performance');
    }
  };

  // Get first column title based on active tab
  const getFirstColumnTitle = () => {
    switch(activeTab) {
      case 'product':
        return t('salesReports.table.productName', 'Product Name');
      case 'category':
        return t('salesReports.table.categoryName', 'Category Name');
      case 'brand':
        return t('salesReports.table.brandName', 'Brand Name');
      default:
        return t('salesReports.table.name', 'Name');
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
    ...(activeTab === 'product' ? [
      {
        title: t('salesReports.table.productImage', 'Product Image'),
        dataIndex: 'product_image',
        key: 'product_image',
        width: 100,
        render: (text) => (
          <img src={text || 'https://via.placeholder.com/50'} alt="Product" style={{ width: 50, height: 50, objectFit: 'cover', borderRadius: '4px' }} />
        ),
      },
    ] : []),
    {
      title: getFirstColumnTitle(),
      dataIndex: activeTab === 'product' ? 'product_name' : activeTab === 'category' ? 'category_name' : 'brand_name',
      key: 'name',
      width: 200,
      render: (text, record) => (
        <div>
          <span style={{ fontSize: '14px', fontWeight: 500 }}>{text || '-'}</span>
          {activeTab === 'product' && record.sku_code && (
            <div style={{ fontSize: '12px', color: '#8c8c8c' }}>{record.sku_code}</div>
          )}
        </div>
      ),
    },
    ...(activeTab === 'product' ? [
      {
        title: t('salesReports.table.price', 'Price'),
        dataIndex: 'price',
        key: 'price',
        width: 120,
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
    ] : []),
    {
      title: t('salesReports.table.soldUnits', 'Sold Units'),
      dataIndex: 'sold_units',
      key: 'sold_units',
      width: 120,
      sorter: true,
      render: (text) => <span style={{ fontSize: '14px' }}>{text || '0'}</span>,
    },
    {
      title: t('salesReports.table.totalSales', 'Total Sales'),
      dataIndex: 'total_sales',
      key: 'total_sales',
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
            <span style={{ fontSize: '14px', fontWeight: 500 }}>{val || '0.00'}</span>
          </div>
        );
      },
    },
    {
      title: t('salesReports.table.discounts', 'Discounts'),
      dataIndex: 'discounts',
      key: 'discounts',
      width: 120,
      sorter: true,
      render: (val, record) => {
        const normalizedCurrency = record.currency?.toLowerCase().trim() || 'sar';
        const isSAR = normalizedCurrency === 'sar' || normalizedCurrency === 'riyal';
        const isNegative = val && parseFloat(val) < 0;
        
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
            <span style={{ fontSize: '14px', color: isNegative ? '#ff4d4f' : '#262626' }}>
              {val || '0.00'}
            </span>
          </div>
        );
      },
    },
    {
      title: t('salesReports.table.netSales', 'Net Sales'),
      dataIndex: 'net_sales',
      key: 'net_sales',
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
            <span style={{ fontSize: '14px', fontWeight: 500 }}>{val || '0.00'}</span>
          </div>
        );
      },
    },
    {
      title: t('salesReports.table.tax', 'Tax'),
      dataIndex: 'tax',
      key: 'tax',
      width: 120,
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
    {
      title: t('salesReports.table.profit', 'Profit'),
      dataIndex: 'profit',
      key: 'profit',
      width: 120,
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
    {
      title: t('salesReports.table.grossSale', 'Gross Sale'),
      dataIndex: 'gross_sale',
      key: 'gross_sale',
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
            <span style={{ fontSize: '14px', fontWeight: 500 }}>{val || '0.00'}</span>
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
      title={getTableTitle()}
      extra={
        <Tooltip title={t('salesReports.comingSoon', 'Coming soon')}>
          <Button 
            type="primary" 
            icon={<img src={exportIcon} alt="export" style={{ width: 8, height: 8 }} />}
            onClick={handleExport}
            style={{ opacity: 0.6, cursor: 'not-allowed' }}
          >
            {t('salesReports.table.export', 'Export')}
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
        rowKey={(record, index) => `${activeTab}-${record.id || index}`}
      />
    </Card>
  );
}

export default SalesTable;
