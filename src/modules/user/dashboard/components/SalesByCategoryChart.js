import React from "react";
import { Card } from "antd";
import Chart from "react-apexcharts";
import { useTranslation } from "react-i18next";
import { saudiCurrencyBase64 } from "../../../../config/fakeData";

function SalesByCategoryChart({ data }) {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  
  // Map common backend titles to translation keys
  const titleMap = {
    'Sales by Category': t('dashboard.charts.salesByCategory'),
    'sales by category': t('dashboard.charts.salesByCategory'),
    'Sales By Category': t('dashboard.charts.salesByCategory'),
    'Sales By category': t('dashboard.charts.salesByCategory'),
    'SALES BY CATEGORY': t('dashboard.charts.salesByCategory'),
  };
  
  const chartTitle = data?.title ? (titleMap[data.title] || data.title) : t('dashboard.charts.salesByCategory');
  
  // Extract data from API response
  const categories = data?.categories || [];
  const categoryNames = categories.map(cat => cat.name);
  const categoryValues = categories.map(cat => cat.value);
  const categoryColors = categories.map(cat => cat.color || "#083B4C");
  
  // Get currency from API
  const currency = data?.currency;
  const normalizedCurrency = currency?.toLowerCase().trim();
  const isSAR = normalizedCurrency === 'sar' || normalizedCurrency === 'riyal';
  const currencySymbol = isSAR ? '﷼' : (currency || '');
  
  const categoryChartOptions = {
    chart: {
      type: "bar",
      toolbar: { show: false },
      fontFamily: 'inherit'
    },
    plotOptions: {
      bar: {
        borderRadius: 4,
        columnWidth: '40%', // Adjusted width for spacing
        distributed: true   // Important: Tells chart to use different colors for each bar
      }
    },
    // Colors: Dark Blue for all, except Light Grey (#9AAab5) for Accessories (3rd item)
    colors: categoryColors,

    // Grid: Show horizontal lines only
    grid: {
      show: true,
      borderColor: '#f5f5f5',
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } }, 
    },

    xaxis: {
      categories: categoryNames,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: {
        style: { fontSize: '13px', colors: '#000' }
      }
    },

    yaxis: {
      labels: {
        style: { fontSize: '16px', colors: '#000' }, // Larger font for Y-axis numbers
      }
    },

    legend: { show: false }, // Hide legend since colors explain themselves
    dataLabels: { enabled: false },

    // Tooltip: standard styling (optional, but matches previous charts)
    tooltip: {
      theme: "dark",
      y: {
        formatter: (val) => currencySymbol + " " + val,
        title: { formatter: () => t('dashboard.charts.sales') + " : " }
      }
    }
  };

  const categoryChartSeries = [
    { 
      name: t('dashboard.charts.sales'), 
      data: categoryValues
    }
  ];

  return (
    <Card bordered={false} style={{height: '100%', fontFamily: 'Inter, sans-serif'}}>
      {/* Title inside body to avoid Header line */}
      <h3 style={{ 
        padding: "20px 24px 10px 24px", 
        marginBottom: 30, 
        color: "#757575", 
        fontSize: '14px', 
        fontWeight: 400,
        textAlign: isRTL ? 'right' : 'left'
      }}>
        {chartTitle}
      </h3>
      <Chart options={categoryChartOptions} series={categoryChartSeries} type="bar"  />
    </Card>
  );
}

export default SalesByCategoryChart;