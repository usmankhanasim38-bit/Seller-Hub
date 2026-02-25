import React, { useState, useEffect, useMemo } from "react";
import { Wrapper } from "./style";
import { Row, Col, Card, Button, Space, Typography } from "antd";
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify/react/dist/iconify.js";

// Import modular components
import FilterSection from "./components/FilterSection";
import DataTable from "./components/DataTable";

const { Text } = Typography;

function FileViewer({ fileData, onClose }) {
  const { t } = useTranslation();
  
  // Detect column types from data
  const columnMetadata = useMemo(() => {
    if (!fileData?.parsedData || fileData.parsedData.length === 0) return {};
    
    const metadata = {};
    const columns = fileData.columns || Object.keys(fileData.parsedData[0]);
    
    columns.forEach(col => {
      const values = fileData.parsedData.map(row => row[col]).filter(v => v !== null && v !== undefined && v !== '');
      
      if (values.length === 0) {
        metadata[col] = { type: 'text', uniqueValues: [] };
        return;
      }
      
      // Detect boolean
      const uniqueValues = [...new Set(values.map(v => String(v).trim()))];
      const uniqueValuesLower = uniqueValues.map(v => v.toLowerCase());
      if (uniqueValues.length <= 2 && uniqueValuesLower.every(v => ['true', 'false', 'yes', 'no', '0', '1'].includes(v))) {
        metadata[col] = { type: 'boolean', uniqueValues };
        return;
      }
      
      // Detect date
      const datePattern = /^\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4}|\d{2}-\d{2}-\d{4}/;
      if (values.slice(0, 10).every(v => datePattern.test(String(v)))) {
        metadata[col] = { type: 'date', uniqueValues: [] };
        return;
      }
      
      // Detect numeric
      const numericValues = values.map(v => parseFloat(String(v).replace(/,/g, '')));
      if (numericValues.every(v => !isNaN(v))) {
        const min = Math.min(...numericValues);
        const max = Math.max(...numericValues);
        metadata[col] = { type: 'numeric', min, max, uniqueValues: [] };
        return;
      }
      
      // Detect categorical (fixed values - less than 20 unique values or less than 30% of total rows)
      const uniqueCount = uniqueValues.length;
      if (uniqueCount < 20 || uniqueCount < values.length * 0.3) {
        metadata[col] = { type: 'categorical', uniqueValues: uniqueValues.slice(0, 100) }; // Limit to 100 options
        return;
      }
      
      // Default to text
      metadata[col] = { type: 'text', uniqueValues: [] };
    });
    
    return metadata;
  }, [fileData]);
  
  // State for filters
  const [filters, setFilters] = useState({
    search: "",
    columnFilters: {},
  });
  
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortField, setSortField] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);

  // Filter and sort data
  const filteredData = useMemo(() => {
    if (!fileData?.parsedData) return [];
    
    let filtered = [...fileData.parsedData];
    
    // Apply global search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(row => 
        Object.values(row).some(value => 
          String(value).toLowerCase().includes(searchLower)
        )
      );
    }
    
    // Apply column-specific filters
    Object.entries(filters.columnFilters).forEach(([column, filterValue]) => {
      if (!filterValue || (Array.isArray(filterValue) && filterValue.length === 0)) return;
      
      const colMeta = columnMetadata[column];
      
      if (colMeta?.type === 'categorical') {
        // Dropdown filter - array of selected values
        if (Array.isArray(filterValue) && filterValue.length > 0) {
          filtered = filtered.filter(row => {
            const rowValue = String(row[column]).trim();
            return filterValue.some(filterVal => String(filterVal).trim() === rowValue);
          });
        }
      } else if (colMeta?.type === 'boolean') {
        // Boolean filter
        if (filterValue !== 'all' && filterValue) {
          filtered = filtered.filter(row => {
            const val = String(row[column]).toLowerCase();
            if (filterValue === 'true') {
              return ['true', 'yes', '1'].includes(val);
            } else {
              return ['false', 'no', '0'].includes(val);
            }
          });
        }
      } else if (colMeta?.type === 'numeric') {
        // Numeric range filter
        if ((filterValue.min !== undefined && filterValue.min !== null) || 
            (filterValue.max !== undefined && filterValue.max !== null)) {
          filtered = filtered.filter(row => {
            const val = parseFloat(String(row[column]).replace(/,/g, ''));
            if (isNaN(val)) return false;
            if (filterValue.min !== undefined && filterValue.min !== null && val < filterValue.min) return false;
            if (filterValue.max !== undefined && filterValue.max !== null && val > filterValue.max) return false;
            return true;
          });
        }
      } else if (colMeta?.type === 'date') {
        // Date range filter
        if (filterValue.startDate || filterValue.endDate) {
          filtered = filtered.filter(row => {
            const dateStr = String(row[column]);
            const rowDate = new Date(dateStr);
            if (isNaN(rowDate.getTime())) return false;
            
            if (filterValue.startDate) {
              const start = new Date(filterValue.startDate);
              if (rowDate < start) return false;
            }
            if (filterValue.endDate) {
              const end = new Date(filterValue.endDate);
              end.setHours(23, 59, 59, 999); // Include the entire end date
              if (rowDate > end) return false;
            }
            return true;
          });
        }
      }
    });
    
    // Apply sorting
    if (sortField && sortOrder) {
      filtered.sort((a, b) => {
        const aVal = a[sortField];
        const bVal = b[sortField];
        
        if (aVal === bVal) return 0;
        
        const comparison = aVal > bVal ? 1 : -1;
        return sortOrder === 'ascend' ? comparison : -comparison;
      });
    }
    
    return filtered;
  }, [fileData?.parsedData, filters, columnMetadata, sortField, sortOrder]);

  // Calculate dynamic stats based on filtered data
  const stats = useMemo(() => {
    if (!fileData?.parsedData || fileData.parsedData.length === 0) return [];
    
    const calculatedStats = [];
    const columns = fileData.columns || Object.keys(fileData.parsedData[0]);
    
    // Always show total rows (based on filtered data)
    calculatedStats.push({
      title: t("fileViewer.stats.totalRows", "Total Rows"),
      value: filteredData.length,
      icon: "solar:document-text-linear",
      color: "#3f8600",
    });
    
    // Detect and calculate order-related stats
    const orderColumns = columns.filter(col => 
      /order.*id|order.*number|order.*no/i.test(col)
    );
    if (orderColumns.length > 0) {
      const uniqueOrders = new Set(filteredData.map(row => row[orderColumns[0]])).size;
      calculatedStats.push({
        title: t("fileViewer.stats.totalOrders", "Total Orders"),
        value: uniqueOrders,
        icon: "solar:cart-large-2-linear",
        color: "#1890ff",
      });
    }
    
    // Detect and calculate product/SKU stats
    const productColumns = columns.filter(col => 
      /sku|product.*id|product.*code|item.*id/i.test(col)
    );
    if (productColumns.length > 0) {
      const uniqueProducts = new Set(filteredData.map(row => row[productColumns[0]])).size;
      calculatedStats.push({
        title: t("fileViewer.stats.totalProducts", "Total Products"),
        value: uniqueProducts,
        icon: "solar:box-linear",
        color: "#722ed1",
      });
    }
    
    // Detect and calculate sales/revenue stats
    const salesColumns = columns.filter(col => 
      /sales|revenue|amount|price|total/i.test(col)
    );
    if (salesColumns.length > 0) {
      const salesCol = salesColumns[0];
      if (columnMetadata[salesCol]?.type === 'numeric') {
        const totalSales = filteredData.reduce((sum, row) => {
          const val = parseFloat(String(row[salesCol]).replace(/,/g, ''));
          return sum + (isNaN(val) ? 0 : val);
        }, 0);
        calculatedStats.push({
          title: t("fileViewer.stats.totalSales", { column: salesCol }),
          value: totalSales.toLocaleString(undefined, { maximumFractionDigits: 2 }),
          icon: "solar:dollar-linear",
          color: "#cf1322",
        });
      }
    }
    
    // Calculate sum of other important numeric columns (limit to first 2)
    const otherNumericColumns = columns.filter(col => {
      if (salesColumns.includes(col)) return false; // Skip if already counted as sales
      return columnMetadata[col]?.type === 'numeric';
    }).slice(0, 2);
    
    otherNumericColumns.forEach(col => {
      const sum = filteredData.reduce((sum, row) => {
        const val = parseFloat(String(row[col]).replace(/,/g, ''));
        return sum + (isNaN(val) ? 0 : val);
      }, 0);
      calculatedStats.push({
        title: t("fileViewer.stats.total", { column: col }),
        value: sum.toLocaleString(undefined, { maximumFractionDigits: 2 }),
        icon: "solar:calculator-linear",
        color: "#faad14",
      });
    });
    
    return calculatedStats;
  }, [fileData, filteredData, columnMetadata, t]);

  const handleTableChange = (pagination, filters, sorter) => {
    setCurrentPage(pagination.current);
    setPageSize(pagination.pageSize);
    setSortField(sorter.field || null);
    setSortOrder(sorter.order || null);
  };

  const totalCount = filteredData.length;
  const paginatedData = filteredData.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <Wrapper style={{ fontFamily: "Inter, sans-serif" }}>
      {/* Header */}
      <Row style={{ marginBottom: 20 }} align="middle" justify="space-between">
        <Col>
          <Space>
            <Button
              icon={<Icon icon="solar:arrow-left-linear" width={20} />}
              onClick={onClose}
            >
              {t("fileViewer.back", "Back")}
            </Button>
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>
                {fileData?.fileName || t("fileViewer.title", "File Viewer")}
              </h3>
              <span style={{ color: "#999", fontSize: 14 }}>
                {t("fileViewer.totalRecords", "Total Records")}: {fileData?.totalRecords || 0}
              </span>
            </div>
          </Space>
        </Col>
      </Row>

      {/* Filters Section */}
      <FilterSection
        filters={filters}
        setFilters={setFilters}
        columns={fileData?.columns || []}
        columnMetadata={columnMetadata}
      />

      {/* Stats Section */}
      {stats.length > 0 && (
        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          {stats.map((stat, index) => (
            <Col xs={24} sm={12} md={8} lg={6} key={index}>
              <Card bordered={false}>
                <div style={{ 
                  display: "flex", 
                  justifyContent: "space-between", 
                  alignItems: "flex-start", 
                  fontFamily: 'Inter, sans-serif' 
                }}>
                  <div>
                    <Text type="secondary" style={{ fontSize: 14 }}>
                      {stat.title}
                    </Text>
                    <div style={{ marginTop: 14, fontSize: 18, fontWeight: 700 }}>
                      {stat.value}
                    </div>
                  </div>
                  <div
                    style={{
                      width: 32,
                      height: 36,
                      borderRadius: 8,
                      background: `${stat.color}15`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon icon={stat.icon} width={20} style={{ color: stat.color }} />
                  </div>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      )}
      <Row style={{ marginTop: 16 }}>
        <Col span={24}>
          <DataTable
            data={paginatedData}
            columns={fileData?.columns || []}
            loading={loading}
            pagination={{
              current: currentPage,
              pageSize: pageSize,
              total: totalCount,
              showSizeChanger: true,
              showTotal: (total) => t("fileViewer.totalItems", { total }),
            }}
            onChange={handleTableChange}
          />
        </Col>
      </Row>
    </Wrapper>
  );
}

export default FileViewer;
