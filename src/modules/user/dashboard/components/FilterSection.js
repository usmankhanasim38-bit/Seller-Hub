import React, { useMemo } from "react";
import { Card, Row, Col, Select, DatePicker } from "antd";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";

const { Option } = Select;
const { RangePicker } = DatePicker;

function FilterSection({ filters, setFilters, dropdownData, loading }) {
  const { i18n, t } = useTranslation();
  const currentLang = i18n.language;
  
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
  const sellers = filters?.sellers ? filters.sellers.split(',').filter(Boolean) : [];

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
          />
        </Col>
        <Col xs={24} sm={5}>
          <div style={{ marginBottom: 12, fontWeight: 700, fontSize: 13 }}>{t('dashboard.filters.marketplace')}</div>
          <Select
            mode="multiple"
            placeholder={t('dashboard.filters.selectMarketplaces')}
            style={{ width: "100%" }}
            loading={loading}
            onChange={handleMarketplaceChange}
            value={marketplaces}
            allowClear
          >
            {dropdownData.marketplaces.map((marketplace) => (
              <Option key={marketplace.id} value={marketplace.id}>
                {getLocalizedName(marketplace)}
              </Option>
            ))}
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
          >
            {dropdownData.sellers.map((seller) => (
              <Option key={seller.id} value={seller.id}>
                {seller.name}
              </Option>
            ))}
          </Select>
        </Col>
      </Row>
    </Card>
  );
}

export default FilterSection;
