import React, { useMemo } from "react";
import { Card, Row, Col, Select, InputNumber, DatePicker } from "antd";
import { useTranslation } from "react-i18next";
import DebouncedSearch from "../../../../../components/debounced-search";
import dayjs from "dayjs";

const { Option } = Select;
const { RangePicker } = DatePicker;

function FilterSection({ filters, setFilters, columns, columnMetadata }) {
  const { t } = useTranslation();

  const handleFilterChange = (key, value) => {
    setFilters({
      ...filters,
      [key]: value,
    });
  };

  const handleColumnFilterChange = (column, value) => {
    setFilters({
      ...filters,
      columnFilters: {
        ...filters.columnFilters,
        [column]: value,
      },
    });
  };

  // Dynamic range presets for date picker
  const rangePresets = useMemo(() => [
    {
      label: t('config.today', 'Today'),
      value: [dayjs().add(0, "d"), dayjs()],
    },
    {
      label: t('config.yesterday', 'Yesterday'),
      value: [dayjs().add(-1, "d"), dayjs()],
    },
    {
      label: t('config.last7Days', 'Last 7 Days'),
      value: [dayjs().add(-7, "d"), dayjs()],
    },
    {
      label: t('config.last30Days', 'Last 30 Days'),
      value: [dayjs().add(-30, "d"), dayjs()],
    },
    {
      label: t('config.thisMonth', 'This Month'),
      value: [dayjs().startOf("month"), dayjs().endOf("month")],
    },
    {
      label: t('config.lastMonth', 'Last Month'),
      value: [
        dayjs().subtract(1, "month").startOf("month"),
        dayjs().subtract(1, "month").endOf("month"),
      ],
    },
  ], [t]);

  const renderColumnFilter = (column) => {
    const meta = columnMetadata[column];
    if (!meta) return null;

    const currentFilter = filters.columnFilters?.[column];

    switch (meta.type) {
      case 'categorical':
        return (
          <Col xs={24} sm={8} md={6} key={column}>
            <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13 }}>
              {column}
            </div>
            <Select
              mode="multiple"
              placeholder={t('fileViewer.filters.all')}
              style={{ width: "100%" }}
              value={currentFilter || []}
              onChange={(value) => handleColumnFilterChange(column, value)}
              allowClear
              maxTagCount="responsive"
              dropdownStyle={{ zIndex: 8 }}
            >
              {meta.uniqueValues.map((val, idx) => (
                <Option key={idx} value={val}>
                  {val}
                </Option>
              ))}
            </Select>
          </Col>
        );

      case 'boolean':
        return (
          <Col xs={24} sm={8} md={6} key={column}>
            <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13 }}>
              {column}
            </div>
            <Select
              placeholder={t('fileViewer.filters.all')}
              style={{ width: "100%" }}
              value={currentFilter || 'all'}
              onChange={(value) => handleColumnFilterChange(column, value)}
              allowClear
              dropdownStyle={{ zIndex: 8 }}
            >
              <Option value="all">{t('fileViewer.filters.all')}</Option>
              <Option value="true">{t('fileViewer.filters.true')}</Option>
              <Option value="false">{t('fileViewer.filters.false')}</Option>
            </Select>
          </Col>
        );

      case 'numeric':
        return (
          <Col xs={24} sm={8} md={6} key={column}>
            <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13 }}>
              {column}
            </div>
            <Row gutter={8}>
              <Col span={12}>
                <InputNumber
                  placeholder={`Min (${meta.min})`}
                  style={{ width: "100%" }}
                  value={currentFilter?.min}
                  onChange={(value) => handleColumnFilterChange(column, { 
                    ...(currentFilter || {}), 
                    min: value 
                  })}
                  min={meta.min}
                  max={meta.max}
                />
              </Col>
              <Col span={12}>
                <InputNumber
                  placeholder={`Max (${meta.max})`}
                  style={{ width: "100%" }}
                  value={currentFilter?.max}
                  onChange={(value) => handleColumnFilterChange(column, { 
                    ...(currentFilter || {}), 
                    max: value 
                  })}
                  min={meta.min}
                  max={meta.max}
                />
              </Col>
            </Row>
          </Col>
        );

      case 'date':
        return (
          <Col xs={24} sm={8} md={6} key={column}>
            <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13 }}>
              {column}
            </div>
            <RangePicker
              style={{ width: "100%" }}
              presets={rangePresets}
              value={currentFilter?.startDate && currentFilter?.endDate 
                ? [dayjs(currentFilter.startDate), dayjs(currentFilter.endDate)] 
                : null}
              onChange={(dates, dateStrings) => {
                if (dates) {
                  handleColumnFilterChange(column, {
                    startDate: dateStrings[0],
                    endDate: dateStrings[1],
                  });
                } else {
                  handleColumnFilterChange(column, null);
                }
              }}
              popupStyle={{ zIndex: 8 }}
            />
          </Col>
        );

      default:
        return null;
    }
  };

  return (
    <Card bordered={false} style={{ padding: "14px 16px", fontFamily: 'Inter, sans-serif' }}>
      <Row gutter={[10, 10]}>
        <Col xs={24} sm={8} md={6}>
          <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13 }}>
            {t('fileViewer.filters.search')}
          </div>
          <DebouncedSearch
            onDebouncedChange={(value) => handleFilterChange('search', value)}
            placeholder={t('fileViewer.filters.searchPlaceholder')}
            style={{ width: "100%" }}
          />
        </Col>
        
        {/* Render column-specific filters */}
        {columns.map(column => renderColumnFilter(column))}
      </Row>
    </Card>
  );
}

export default FilterSection;
