import React, { useMemo, useEffect } from "react";
import { Card, Row, Col, Select, Space } from "antd";
import { useTranslation } from "react-i18next";
import DebouncedSearch from "../../../../../components/debounced-search";

const { Option } = Select;

function FilterSection({ filters, setFilters, dropdownData, platformLogos, getMarketplaceIcon, getLocalizedName, getCategoryName, getBrandName, activeTab }) {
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

  // Determine search placeholder based on active tab
  const getSearchPlaceholder = () => {
    switch(activeTab) {
      case 'product':
        return t('salesReports.filters.searchProduct', 'Search products...');
      case 'category':
        return t('salesReports.filters.searchCategory', 'Search categories...');
      case 'brand':
        return t('salesReports.filters.searchBrand', 'Search brands...');
      default:
        return t('salesReports.filters.searchPlaceholder', 'Search...');
    }
  };

  // Render filters based on active tab
  const renderFilters = () => {
    // For product tab with 5 filters: distribute as evenly as possible
    // First 4 filters get 5 units, last one gets 4 units (5+5+5+5+4 = 24)
    // For category/brand tabs with 4 filters: all equal (6 each) = 24 total
    const getColSpan = (filterType, index) => {
      if (activeTab === 'product') {
        return index < 4 ? 5 : 4; // First 4 at 5 units, last at 4 units
      }
      return 6; // Equal width for category and brand tabs
    };
    
    const searchFilter = (
      <Col xs={24} sm={getColSpan('search', 0)} key="search">
        <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13 }}>{t('salesReports.filters.search', 'Search')}</div>
        <DebouncedSearch
          onDebouncedChange={(value) => handleFilterChange('search', value)}
          placeholder={getSearchPlaceholder()}
          style={{ width: "100%" }}
        />
      </Col>
    );

    const marketplaceFilter = (
      <Col xs={24} sm={getColSpan('marketplace', 1)} key="marketplace">
        <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13 }}>{t('salesReports.filters.marketplace', 'Marketplace')}</div>
        <Select
          mode="multiple"
          placeholder={t('salesReports.filters.allMarketplaces', 'All Marketplaces')}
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
    );

    const sellerAccountFilter = (
      <Col xs={24} sm={getColSpan('sellerAccount', 2)} key="sellerAccount">
        <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13 }}>{t('salesReports.filters.sellerAccount', 'Seller Account')}</div>
        <Select
          mode="multiple"
          placeholder={t('salesReports.filters.sellerAccount', 'Seller Account')}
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
    );

    const brandFilter = (
      <Col xs={24} sm={getColSpan('brand', 3)} key="brand">
        <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13 }}>{t('salesReports.filters.brand', 'Brand')}</div>
        <Select
          mode="multiple"
          placeholder={t('salesReports.filters.allBrands', 'All Brands')}
          style={{ width: "100%" }}
          value={filters.brand || []}
          onChange={(value) => handleFilterChange('brand', value)}
          allowClear
          dropdownStyle={{ zIndex: 8 }}
        >
          {dropdownData?.brands?.map((brand) => {
            const brandName = getBrandName ? getBrandName(brand) : brand.name;
            return (
              <Option key={brand.id} value={brand.id}>
                {brandName}
              </Option>
            );
          })}
        </Select>
      </Col>
    );

    const categoryFilter = (
      <Col xs={24} sm={getColSpan('category', 4)} key="category">
        <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13 }}>{t('salesReports.filters.category', 'Category')}</div>
        <Select
          mode="multiple"
          placeholder={t('salesReports.filters.allCategories', 'All Categories')}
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
    );

    // Return filters in order based on active tab
    if (activeTab === 'product') {
      return [searchFilter, marketplaceFilter, sellerAccountFilter, brandFilter, categoryFilter];
    } else if (activeTab === 'category') {
      return [searchFilter, marketplaceFilter, sellerAccountFilter, brandFilter];
    } else if (activeTab === 'brand') {
      return [searchFilter, marketplaceFilter, sellerAccountFilter, categoryFilter];
    }
    
    // Default fallback
    return [searchFilter, marketplaceFilter, sellerAccountFilter, brandFilter, categoryFilter];
  };

  return (
    <Card bordered={false} style={{ padding: "14px 16px 14px 16px", fontFamily: 'Inter, sans-serif' }}>
      <Row gutter={[10, 10]}>
        {renderFilters()}
      </Row>
    </Card>
  );
}

export default FilterSection;
