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
        return <div style={{ textTransform: 'capitalize' }}>{t('salesReports.table.category', 'Category')}</div>;
      case 'brand':
        return <div style={{ textTransform: 'capitalize' }}>{t('salesReports.table.brand', 'Brand')}</div>;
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
      render: (text, record, index) => {
        if (record.isTotalRow) {
          return (
            <span style={{ fontSize: '14px', fontWeight: 600 }}>
              {t('salesReports.table.total', 'Total')}
            </span>
          );
        }
        return (
          <span style={{ fontSize: '14px' }}>
            {(currentPage - 1) * pageSize + index + 1}
          </span>
        );
      },
    },
    ...(activeTab === 'product' ? [
      {
        title: t('salesReports.table.productImage', 'Product Image'),
        dataIndex: 'product_image',
        key: 'product_image',
        width: 120,
        align: 'center',
        render: (text, record) => {
          if (record.isTotalRow) return null;
          return <img src={text || 'https://via.placeholder.com/50'} alt="Product" style={{ width: 50, height: 50, objectFit: 'cover', borderRadius: '4px' }} />;
        },
      },
    ] : []),
    {
      title: (
        <div>
          <div>{getFirstColumnTitle()}</div>
          {activeTab === 'product' && (
            <div style={{ fontSize: '12px', fontWeight: 400, color: '#8c8c8c' }}>
              {t('salesReports.table.skuCode', 'SKU Code')}
            </div>
          )}
        </div>
      ),
      dataIndex: activeTab === 'product' ? 'product_name' : activeTab === 'category' ? 'category_name' : 'brand_name',
      key: 'name',
      width: 200,
      render: (text, record) => {
        if (record.isTotalRow) return null;
        
        // Category tab: render with badge style
        if (activeTab === 'category') {
          return (
            <span style={{ 
              fontSize: '14px', 
              padding: '4px 12px',
              border: '1px solid #d9d9d9',
              borderRadius: '4px',
              backgroundColor: '#fafafa',
              display: 'inline-block'
            }}>
              {text || '-'}
            </span>
          );
        }
        
        // Product and Brand tabs: regular display
        return (
          <div>
            <span style={{ fontSize: '14px', fontWeight: 500 }}>{text || '-'}</span>
            {activeTab === 'product' && record.sku_code && (
              <div style={{ fontSize: '12px', color: '#8c8c8c' }}>{record.sku_code}</div>
            )}
          </div>
        );
      },
    },
    ...(activeTab === 'product' ? [
      {
        title: t('salesReports.table.price', 'Price'),
        dataIndex: 'price',
        key: 'price',
        width: 120,
        sorter: true,
        render: (val, record) => {
          if (record.isTotalRow) return null;
          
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
                style={{ 
                  width: 12, 
                  marginRight: 6,
                  filter: isNegative ? 'invert(36%) sepia(89%) saturate(2566%) hue-rotate(337deg) brightness(99%) contrast(101%)' : 'none'
                }} 
                alt="SAR" 
              />
            ) : record.currency ? (
              <span style={{ marginRight: 4, color: isNegative ? '#ff4d4f' : '#262626' }}>{record.currency}</span>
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
      dataIndex: 'gross_sales',
      key: activeTab === 'product' ? 'gross_sale' : 'gross_sales',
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
            <span style={{ fontSize: '14px', fontWeight: 500 }}>{record.gross_sales || '0.00'}</span>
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

  // Calculate totals for summary row
  const calculateTotals = () => {
    if (!dataSource || dataSource.length === 0) return null;

    const totals = {
      sold_units: 0,
      total_sales: 0,
      discounts: 0,
      net_sales: 0,
      tax: 0,
      profit: 0,
      gross_sales: 0,
      price: 0,
    };

    dataSource.forEach(record => {
      // Skip if this is already a totals row
      if (record.isTotalRow) return;
      
      totals.sold_units += parseFloat(record.sold_units) || 0;
      totals.total_sales += parseFloat(record.total_sales) || 0;
      totals.discounts += parseFloat(record.discounts) || 0;
      totals.net_sales += parseFloat(record.net_sales) || 0;
      totals.tax += parseFloat(record.tax) || 0;
      totals.profit += parseFloat(record.profit) || 0;
      totals.gross_sales += parseFloat(record.gross_sales) || 0;
      if (activeTab === 'product') {
        totals.price += parseFloat(record.price) || 0;
      }
    });

    return totals;
  };

  // Add totals row to dataSource
  const dataWithTotals = () => {
    if (!dataSource || dataSource.length === 0) return dataSource;
    
    const totals = calculateTotals();
    if (!totals) return dataSource;

    const totalsRow = {
      id: 'totals-row',
      isTotalRow: true,
      product_name: t('salesReports.table.total', 'Total'),
      category_name: t('salesReports.table.total', 'Total'),
      brand_name: t('salesReports.table.total', 'Total'),
      sold_units: Math.round(totals.sold_units),
      total_sales: parseFloat(totals.total_sales.toFixed(2)),
      discounts: parseFloat(totals.discounts.toFixed(2)),
      net_sales: parseFloat(totals.net_sales.toFixed(2)),
      tax: parseFloat(totals.tax.toFixed(2)),
      profit: parseFloat(totals.profit.toFixed(2)),
      gross_sales: parseFloat(totals.gross_sales.toFixed(2)),
      price: parseFloat(totals.price.toFixed(2)),
      currency: 'SAR',
    };

    return [...dataSource, totalsRow];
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
        dataSource={dataWithTotals()} 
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
        rowClassName={(record) => record.isTotalRow ? `totals-row totals-row-${activeTab}` : ''}
      />
      <style>{`
        .totals-row {
          background-color: #FAFAFA !important;
        }
        .totals-row td {
          background-color: #FAFAFA !important;
        }
        .totals-row td:first-child {
          font-weight: 600 !important;
        }
        
        /* Product tab: remove borders between columns 1-4 (Index, Image, Name, Price) */
        .totals-row-product td:first-child,
        .totals-row-product td:nth-child(2),
        .totals-row-product td:nth-child(3) {
          border-inline-end: 0 !important;
        }
        .totals-row-product td:nth-child(2),
        .totals-row-product td:nth-child(3),
        .totals-row-product td:nth-child(4) {
          border-inline-start: 0 !important;
        }
        
        /* Category/Brand tabs: remove borders between columns 1-2 (Index, Name) */
        .totals-row-category td:first-child,
        .totals-row-brand td:first-child {
          border-inline-end: 0 !important;
        }
        .totals-row-category td:nth-child(2),
        .totals-row-brand td:nth-child(2) {
          border-inline-start: 0 !important;
        }
      `}</style>
    </Card>
  );
}

export default SalesTable;
