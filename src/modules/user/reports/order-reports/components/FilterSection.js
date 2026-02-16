import React from "react";
import { Card, Row, Col, Select, Input } from "antd";
import { useTranslation } from "react-i18next";

const { Option } = Select;

function FilterSection({ filters, setFilters }) {
  const { t } = useTranslation();

  const handleFilterChange = (key, value) => {
    setFilters({
      ...filters,
      [key]: value,
    });
  };

  return (
    <Card bordered={false} style={{ padding: "14px 16px 14px 16px", marginBottom: 12, fontFamily: 'Inter, sans-serif' }}>
      <Row gutter={[10, 10]}>
        <Col xs={24} sm={4}>
          <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13 }}>{t('orderReports.filters.search', 'Search')}</div>
          <Input
            placeholder={t('orderReports.filters.searchPlaceholder', 'Search...')}
            style={{ width: "100%" }}
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
        </Col>
        <Col xs={24} sm={4}>
          <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13 }}>{t('orderReports.filters.store', 'Store')}</div>
          <Select
            placeholder={t('orderReports.filters.allStores', 'All Stores')}
            style={{ width: "100%" }}
            value={filters.store || undefined}
            onChange={(value) => handleFilterChange('store', value)}
            allowClear
          >
            <Option value="store1">Store 1</Option>
            <Option value="store2">Store 2</Option>
          </Select>
        </Col>
        <Col xs={24} sm={4}>
          <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13 }}>{t('orderReports.filters.status', 'Status')}</div>
          <Select
            placeholder={t('orderReports.filters.allStatus', 'All Status')}
            style={{ width: "100%" }}
            value={filters.status || undefined}
            onChange={(value) => handleFilterChange('status', value)}
            allowClear
          >
            <Option value="delivering">Delivering</Option>
            <Option value="canceled">Canceled</Option>
            <Option value="under_review">Under Review</Option>
            <Option value="payment_pending">Payment Pending</Option>
            <Option value="in_progress">In Progress</Option>
          </Select>
        </Col>
        <Col xs={24} sm={4}>
          <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13 }}>{t('orderReports.filters.category', 'Category')}</div>
          <Select
            placeholder={t('orderReports.filters.allCategories', 'All Categories')}
            style={{ width: "100%" }}
            value={filters.category || undefined}
            onChange={(value) => handleFilterChange('category', value)}
            allowClear
          >
            <Option value="electronics">Electronics</Option>
            <Option value="fashion">Fashion</Option>
          </Select>
        </Col>
        <Col xs={24} sm={4}>
          <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13 }}>{t('orderReports.filters.marketplace', 'Marketplace')}</div>
          <Select
            placeholder={t('orderReports.filters.allMarketplaces', 'All Marketplaces')}
            style={{ width: "100%" }}
            value={filters.marketplace || undefined}
            onChange={(value) => handleFilterChange('marketplace', value)}
            allowClear
          >
            <Option value="amazon">Amazon</Option>
            <Option value="salla">Salla</Option>
            <Option value="zid">Zid</Option>
            <Option value="trendyol">Trendyol</Option>
          </Select>
        </Col>
        <Col xs={24} sm={4}>
          <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13 }}>{t('orderReports.filters.sellerAccount', 'Seller Account')}</div>
          <Select
            placeholder={t('orderReports.filters.sellerAccount', 'Seller Account')}
            style={{ width: "100%" }}
            value={filters.sellerAccount || undefined}
            onChange={(value) => handleFilterChange('sellerAccount', value)}
            allowClear
          >
            <Option value="seller1">Seller 1</Option>
            <Option value="seller2">Seller 2</Option>
          </Select>
        </Col>
      </Row>
    </Card>
  );
}

export default FilterSection;
