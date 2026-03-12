import React from "react";
import { Card, Row, Col, Select, DatePicker } from "antd";
import { useTranslation } from "react-i18next";
import DebouncedSearch from "../../../../components/debounced-search";

const { RangePicker } = DatePicker;
const { Option } = Select;

function FilterSection({ filters, setFilters }) {
  const { t } = useTranslation();

  const handleFilterChange = (key, value) => {
    setFilters({
      ...filters,
      [key]: value,
    });
  };

  const fileTypes = [
    { value: "sales_reports", label: t("importedReports.fileTypes.salesReports", "Sales Reports") },
    { value: "order_reports", label: t("importedReports.fileTypes.orderReports", "Order Reports") },
    { value: "catalog", label: t("importedReports.fileTypes.catalog", "Catalog") },
  ];

  const statuses = [
    { value: "pending", label: t("importedReports.statuses.pending", "Pending") },
    { value: "in_progress", label: t("importedReports.statuses.inProgress", "In Progress") },
    { value: "completed", label: t("importedReports.statuses.completed", "Completed") },
    { value: "failed", label: t("importedReports.statuses.failed", "Failed") },
  ];

  return (
    <Card bordered={false} style={{ padding: "14px 16px", fontFamily: 'Inter, sans-serif' }}>
      <Row gutter={[10, 10]}>
        <Col xs={24} sm={6}>
          <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13 }}>
            {t('importedReports.filters.search', 'Search')}
          </div>
          <DebouncedSearch
            onDebouncedChange={(value) => handleFilterChange('search', value)}
            placeholder={t('importedReports.filters.searchPlaceholder', 'Search name...')}
            style={{ width: "100%" }}
          />
        </Col>
        <Col xs={24} sm={6}>
          <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13 }}>
            {t('importedReports.filters.dateRange', 'Date Range')}
          </div>
          <RangePicker
            style={{ width: "100%" }}
            value={filters.dateRange}
            onChange={(value) => handleFilterChange('dateRange', value)}
            format="YYYY-MM-DD"
          />
        </Col>
        <Col xs={24} sm={6}>
          <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13 }}>
            {t('importedReports.filters.fileType', 'File Type')}
          </div>
          <Select
            placeholder={t('importedReports.filters.fileTypePlaceholder', 'All File Types')}
            style={{ width: "100%" }}
            value={filters.fileType}
            onChange={(value) => handleFilterChange('fileType', value)}
            allowClear
          >
            {fileTypes.map((type) => (
              <Option key={type.value} value={type.value}>
                {type.label}
              </Option>
            ))}
          </Select>
        </Col>
        <Col xs={24} sm={6}>
          <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13 }}>
            {t('importedReports.filters.status', 'Status')}
          </div>
          <Select
            placeholder={t('importedReports.filters.statusPlaceholder', 'All Status')}
            style={{ width: "100%" }}
            value={filters.status}
            onChange={(value) => handleFilterChange('status', value)}
            allowClear
          >
            {statuses.map((status) => (
              <Option key={status.value} value={status.value}>
                {status.label}
              </Option>
            ))}
          </Select>
        </Col>
      </Row>
    </Card>
  );
}

export default FilterSection;
