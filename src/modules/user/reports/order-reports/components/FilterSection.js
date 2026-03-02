import React, { useMemo, useEffect } from "react";
import { Card, Row, Col, Select, Space } from "antd";
import { useTranslation } from "react-i18next";
import DebouncedSearch from "../../../../../components/debounced-search";

const { Option } = Select;

function FilterSection({ filters, setFilters, dropdownData, platformLogos, getMarketplaceIcon, getLocalizedName, getCategoryName }) {
  const { t } = useTranslation();

  const handleFilterChange = (key, value) => {
    setFilters({
      ...filters,
      [key]: value,
    });
  };

  // Filter sellers based on selected marketplaces
  const filteredSellers = useMemo(() => {
    if (!filters.marketplace || filters.marketplace.length === 0) {
      return dropdownData?.sellers || [];
    }
    
    // Get IDs of selected marketplaces
    const selectedMarketplaceIds = (dropdownData?.platforms || [])
      .filter(mp => filters.marketplace.includes(mp.name || mp.display_name))
      .map(mp => mp.id);
    
    // Filter sellers whose platform_id matches any selected marketplace id
    return (dropdownData?.sellers || []).filter(seller => 
      selectedMarketplaceIds.includes(seller.platform_id)
    );
  }, [filters.marketplace, dropdownData?.platforms, dropdownData?.sellers]);

  // Reset seller when marketplace changes if it doesn't belong to selected marketplaces
  useEffect(() => {
    if (filters.marketplace && filters.marketplace.length > 0 && filters.sellerAccount && filters.sellerAccount.length > 0) {
      // Get IDs of sellers that belong to currently selected marketplaces
      const validSellerIds = filteredSellers.map(s => s.id);
      
      // Filter out sellers that don't belong to the selected marketplace(s)
      const updatedSellers = filters.sellerAccount.filter(sellerId => 
        validSellerIds.includes(sellerId)
      );
      
      // Only update if there's a change
      if (updatedSellers.length !== filters.sellerAccount.length) {
        setFilters({
          ...filters,
          sellerAccount: updatedSellers,
        });
      }
    }
  }, [filters.marketplace, filteredSellers]);

  return (
    <Card bordered={false} style={{ padding: "14px 16px 14px 16px", fontFamily: 'Inter, sans-serif' }}>
      <Row gutter={[10, 10]}>
        <Col xs={24} sm={4}>
          <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13 }}>{t('orderReports.filters.search', 'Search')}</div>
          <DebouncedSearch
            onDebouncedChange={(value) => handleFilterChange('search', value)}
            placeholder={t('orderReports.filters.searchPlaceholder', 'Search...')}
            style={{ width: "100%" }}
          />
        </Col>
        <Col xs={24} sm={4}>
          <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13 }}>{t('orderReports.filters.marketplace', 'Marketplace')}</div>
          <Select
            mode="multiple"
            placeholder={t('orderReports.filters.allMarketplaces', 'All Marketplaces')}
            style={{ width: "100%" }}
            value={filters.marketplace || []}
            onChange={(value) => handleFilterChange('marketplace', value)}
            allowClear
            dropdownStyle={{ zIndex: 8 }}
          >
            {dropdownData?.platforms?.map((platform) => {
              const platformName = getLocalizedName ? getLocalizedName(platform) : (platform.display_name || platform.name);
              const iconSrc = getMarketplaceIcon ? getMarketplaceIcon(platform.name || platform.display_name) : null;
              return (
                <Option key={platform.id} value={platform.name || platform.display_name}>
                  <Space align="center">
                    {iconSrc && <img src={iconSrc} alt={platformName} style={{ width: 25, height: 20, display: 'block' }} />}
                    <span style={{ lineHeight: '20px' }}>{platformName}</span>
                  </Space>
                </Option>
              );
            })}
          </Select>
        </Col>
        <Col xs={24} sm={4}>
          <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13 }}>{t('orderReports.filters.sellerAccount', 'Seller Account')}</div>
          <Select
            mode="multiple"
            placeholder={t('orderReports.filters.sellerAccount', 'Seller Account')}
            style={{ width: "100%" }}
            value={filters.sellerAccount || []}
            onChange={(value) => handleFilterChange('sellerAccount', value)}
            allowClear
            dropdownStyle={{ zIndex: 8 }}
            optionLabelProp="label"
          >
            {filteredSellers.map((seller) => {
              const displayLabel = seller.seller_id ? `${seller.name} (${seller.seller_id})` : seller.name;
              return (
                <Option key={seller.id} value={seller.id} label={displayLabel}>
                  <Space align="center">
                    {seller.icon_url && <img src={seller.icon_url} alt={seller.name} style={{ width: 25, height: 20, display: 'block' }} />}
                    <span style={{ lineHeight: '20px' }}>{displayLabel}</span>
                  </Space>
                </Option>
              );
            })}
          </Select>
        </Col>
        <Col xs={24} sm={4}>
          <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13 }}>{t('orderReports.filters.category', 'Category')}</div>
          <Select
            mode="multiple"
            placeholder={t('orderReports.filters.allCategories', 'All Categories')}
            style={{ width: "100%" }}
            value={filters.category || []}
            onChange={(value) => handleFilterChange('category', value)}
            allowClear
            dropdownStyle={{ zIndex: 8 }}
          >
            {dropdownData?.categories?.map((category) => {
              const categoryName = getCategoryName ? getCategoryName(category) : category.name;
              return (
                <Option key={category.id} value={category.id}>
                  {categoryName}
                </Option>
              );
            })}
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
            <Option value="delivering">{t("orderReports.status.delivering", "Delivering")}</Option>
            <Option value="canceled">{t("orderReports.status.canceled", "Canceled")}</Option>
            <Option value="under_review">{t("orderReports.status.underReview", "Under Review")}</Option>
            <Option value="payment_pending">{t("orderReports.status.paymentPending", "Payment Pending")}</Option>
            <Option value="in_progress">{t("orderReports.status.inProgress", "In Progress")}</Option>
          </Select>
        </Col>
      </Row>
    </Card>
  );
}

export default FilterSection;
