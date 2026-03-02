import React, { useState, useEffect, useMemo } from "react";
import { Card, Row, Col, Select, DatePicker, Space } from "antd";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { rangePresets } from "../../../../config";
import { MakeApiCall } from "../../../../apis";
import amazonIcon from "../../../../components/icons/amazon.svg";
import noonIcon from "../../../../components/icons/noon.svg";
import sallaIcon from "../../../../components/icons/salla.svg";
import zidIcon from "../../../../components/icons/zid.svg";
import trendyolIcon from "../../../../components/icons/trendyol.svg";


const { Option } = Select;
const { RangePicker } = DatePicker;

function FilterSection({ filters, setFilters, dropdownData, loading, userData }) {
  const { i18n, t } = useTranslation();
  const currentLang = i18n.language;
  const [platformLogos, setPlatformLogos] = useState({});
  
  // Fallback local icon mapping
  const localIconMap = {
    'amazon': amazonIcon,
    'noon': noonIcon,
    'salla': sallaIcon,
    'zid': zidIcon,
    'trendyol': trendyolIcon,
  };

  // Marketplace icon mapping function with API + fallback
  const getMarketplaceIcon = (platformName) => {
    // Ensure platformName is a string
    if (!platformName || typeof platformName !== 'string') {
      return null;
    }
    
    const normalizedName = platformName.toLowerCase();
    
    // First try API logo
    if (platformLogos[normalizedName]) {
      return platformLogos[normalizedName];
    }
    
    // Fallback to local SVG
    return localIconMap[normalizedName] || null;
  };
  
  // Fetch platform logos
  useEffect(() => {
    const fetchPlatformLogos = async () => {
      if (!userData?.token) return;
      
      try {
        const response = await MakeApiCall(
          "marketplaces/get-source-list",
          "get",
          null,
          true,
          {},
          userData?.token
        );

        if (response?.status === true && response?.data?.source_list) {
          const logos = {};
          response.data.source_list.forEach((item) => {
            if (item.logo) {
              const normalizedName = item.source?.toLowerCase();
              logos[normalizedName] = "https://api.sellerhub.loops.sa/" + item.logo;
            }
          });
          setPlatformLogos(logos);
        }
      } catch (error) {
        console.log("Failed to fetch platform logos, using fallbacks");
      }
    };

    fetchPlatformLogos();
  }, [userData?.token]);
  
  // Helper function to get localized name
  const getLocalizedName = (item) => {
    if (currentLang === 'ar') {
      return item.name_ar || item.display_name || item.name;
    }
    return item.display_name || item.name;
  };

  // Dynamic range presets that update with language changes
  const rangePresets = useMemo(() => [
    {
      label: t('config.today'),
      value: [dayjs().add(0, "d"), dayjs()],
    },
    {
      label: t('config.yesterday'),
      value: [dayjs().add(-1, "d"), dayjs()],
    },
    {
      label: t('config.last7Days'),
      value: [dayjs().add(-7, "d"), dayjs()],
    },
    {
      label: t('config.last30Days'),
      value: [dayjs().add(-30, "d"), dayjs()],
    },
    {
      label: t('config.last60Days'),
      value: [dayjs().add(-60, "d"), dayjs()],
    },
    {
      label: t('config.thisMonth'),
      value: [dayjs().startOf("month"), dayjs().endOf("month")],
    },
    {
      label: t('config.lastMonth'),
      value: [
        dayjs().subtract(1, "month").startOf("month"),
        dayjs().subtract(1, "month").endOf("month"),
      ],
    },
  ], [t]);
  const handleDateChange = (dates, dateStrings) => {
    if (dates) {
      setFilters({
        ...filters,
        start_date: dateStrings[0],
        end_date: dateStrings[1],
      });
    } else {
      setFilters({
        ...filters,
        start_date: null,
        end_date: null,
      });
    }
  };

  const handleMarketplaceChange = (value) => {
    setFilters({
      ...filters,
      marketplaces: value ? value.join(',') : '',
    });
  };

  const handleSellerChange = (value) => {
    setFilters({
      ...filters,
      sellers: value ? value.join(',') : '',
    });
  };

  // Safe access to filter values with defaults
  const startDate = filters?.start_date;
  const endDate = filters?.end_date;
  const marketplaces = filters?.marketplaces ? filters.marketplaces.split(',').filter(Boolean) : [];
  const sellers = filters?.sellers ? filters.sellers.split(',').filter(Boolean).map(Number) : [];

  // Filter sellers based on selected marketplaces
  const filteredSellers = useMemo(() => {
    if (marketplaces.length === 0) {
      return dropdownData.sellers;
    }
    
    // Get IDs of selected marketplaces
    const selectedMarketplaceIds = dropdownData.marketplaces
      .filter(mp => marketplaces.includes(mp.name || mp.display_name))
      .map(mp => mp.id);
    
    // Filter sellers whose platform_id matches any selected marketplace id
    return dropdownData.sellers.filter(seller => 
      selectedMarketplaceIds.includes(seller.platform_id)
    );
  }, [marketplaces, dropdownData.marketplaces, dropdownData.sellers]);

  // Reset seller accounts when marketplace changes if they don't belong to selected marketplaces
  useEffect(() => {
    if (marketplaces.length > 0 && sellers.length > 0) {
      // Get IDs of sellers that belong to currently selected marketplaces
      const validSellerIds = filteredSellers.map(s => s.id.toString());
      
      // Filter out sellers that don't belong to the selected marketplace(s)
      const updatedSellers = sellers.filter(sellerId => 
        validSellerIds.includes(sellerId.toString())
      );
      
      // Only update if there's a change
      if (updatedSellers.length !== sellers.length) {
        setFilters({
          ...filters,
          sellers: updatedSellers.join(','),
        });
      }
    }
  }, [marketplaces, filteredSellers]);

  return (
    <Card bordered={false} style={{ padding: "14px 16px 14px 16px", marginBottom: 12, fontFamily: 'Inter, sans-serif' }}>
      <Row gutter={[10, 10]}>
        <Col xs={24} sm={5}>
          <div style={{ marginBottom: 12, fontWeight: 700, fontSize: 13 }}>{t('dashboard.filters.dateRange')}</div>
          <RangePicker
            style={{ width: "100%" }}
            presets={rangePresets}
            value={startDate && endDate ? [dayjs(startDate), dayjs(endDate)] : null}
            onChange={handleDateChange}
            popupStyle={{ zIndex: 8 }}
          />
        </Col>
        <Col xs={24} sm={5}>
          <div style={{ marginBottom: 12, fontWeight: 700, fontSize: 13 }}>{t('dashboard.filters.marketplace')}</div>
          <Select
            mode="multiple"
            placeholder={t('dashboard.filters.allMarketplaces')}
            style={{ width: "100%" }}
            loading={loading}
            onChange={handleMarketplaceChange}
            value={marketplaces}
            allowClear
            dropdownStyle={{ zIndex: 8 }}
          >
            {dropdownData.marketplaces.map((marketplace) => {
              const marketplaceName = getLocalizedName(marketplace);
              const iconSrc = getMarketplaceIcon(marketplace.name || marketplace.display_name);
              return (
                <Option key={marketplace.id} value={marketplace.name || marketplace.display_name}>
                  <Space align="center">
                    {iconSrc && <img src={iconSrc} alt={marketplaceName} style={{ width: 25, height: 20, display: 'block' }} />}
                    <span style={{ lineHeight: '20px' }}>{marketplaceName}</span>
                  </Space>
                </Option>
              );
            })}
          </Select>
        </Col>
         <Col xs={24} sm={5}>
          <div style={{ marginBottom: 12, fontWeight: 700, fontSize: 13 }}>{t('dashboard.filters.sellerAccount')}</div>
          <Select
            mode="multiple"
            placeholder={t('dashboard.filters.allSellerAccounts')}
            style={{ width: "100%" }}
            loading={loading}
            onChange={handleSellerChange}
            value={sellers}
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
      </Row>
    </Card>
  );
}

export default FilterSection;
