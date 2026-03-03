import React from "react";
import { Card } from "antd";
import Chart from "react-apexcharts";
import { useTranslation } from "react-i18next";
import { saudiCurrencyBase64 } from "../../../../config/fakeData";

function PlatformsStatusChart({ data }) {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  
  // Map common backend titles to translation keys
  const titleMap = {
    'Platforms status': t('dashboard.charts.platformsStatus'),
    'platforms status': t('dashboard.charts.platformsStatus'),
    'Platforms Status': t('dashboard.charts.platformsStatus'),
    'PLATFORMS STATUS': t('dashboard.charts.platformsStatus'),
  };
  
  const chartTitle = data?.title ? (titleMap[data.title] || data.title) : t('dashboard.charts.platformsStatus');
  
  // Extract data from API response
  const platforms = data?.platforms || [];
  
  // Get localized platform names with proper fallback
  const getPlatformName = (platform) => {
    if (isRTL) {
      return platform.name_ar || platform.name;
    }
    return platform.name || platform.name_ar;
  };
  
  const categories = platforms.map(p => getPlatformName(p));
  const salesData = platforms.map(p => p.sales);
  
  // Get currency from first platform or default to SAR
  const currency = platforms[0]?.currency;
  const normalizedCurrency = currency?.toLowerCase().trim();
  const isSAR = normalizedCurrency === 'sar' || normalizedCurrency === 'riyal';
  const currencySymbol = isSAR ? '﷼' : (currency || '﷼');
  
  const platformOptions = {
    chart: {
      type: "bar",
      toolbar: { show: false },
      fontFamily: 'inherit'
    },
    plotOptions: {
      bar: {
        horizontal: true,       // Makes the bars go sideways
        barHeight: "45%",       // Adjusts thickness of the bars
        borderRadius: 4,        // Rounded corners on the end
      }
    },
    colors: ["#083B4C"],        // Dark blue color from screenshot
    
    // Grid Setup: Solid lines creating the table-like effect
    grid: {
      show: true,
      borderColor: '#e0e0e0',
      strokeDashArray: 0,
      xaxis: { lines: { show: true } }, 
      yaxis: { lines: { show: true } },
      padding: { top: 0, right: 20, bottom: 0, left: 10 }
    },

    // Data Labels (The numbers inside the chart? Screenshot shows none, only tooltip)
    dataLabels: { enabled: false },

    // X-Axis (The numbers at the bottom: auto-scales based on data)
    xaxis: {
      categories: categories, // Platform names (displayed on Y-axis for horizontal bars)
      labels: {
        style: { colors: "#000", fontSize: "12px" },
        formatter: function(value) {
          // Return full numbers without K/M abbreviations
          if (typeof value !== 'number') return value;
          return Math.round(value);
        },
        rotate: 0,
        hideOverlappingLabels: true,
        trim: true
      },
      axisBorder: { show: false },
      axisTicks: { show: false },
      tickAmount: 5, // Limit number of x-axis labels to prevent crowding
      decimalsInFloat: 0 // Remove decimals from axis labels
    },

    // Y-Axis (The names: Amazon, Salla, Zid)
    yaxis: {
      labels: {
        style: { colors: "#000", fontSize: "13px" },
        maxWidth: 100 // Ensures text has space
      }
    },

    // Tooltip: Replicates the "Sales: 6258" tag
    tooltip: {
      theme: "dark", // Dark gray background
      y: {
        formatter: function (val) {
          return currencySymbol + " " + val;
        },
        title: {
            formatter: () => t('dashboard.charts.sales') + " : " // Custom text before the value
        }
      }
    }
  };

  const platformSeries = [
    {
      name: t('dashboard.charts.sales'),
      data: salesData
    }
  ];

  return (
    <Card bordered={false} style={{ padding: "24px", height: "100%", fontFamily: 'Inter, sans-serif' }}>
      <p style={{ color: "#757575", fontSize: '14px', fontWeight: 400, textAlign: isRTL ? 'right' : 'left' }}>
        {chartTitle}
      </p>
      <Chart options={platformOptions} series={platformSeries} type="bar" height={280} />
    </Card>
  );
}

export default PlatformsStatusChart;