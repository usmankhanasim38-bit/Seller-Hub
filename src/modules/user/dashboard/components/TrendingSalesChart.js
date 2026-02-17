import React from "react";
import { Card } from "antd";
import Chart from "react-apexcharts";
import { useTranslation } from "react-i18next";
import { saudiCurrencyBase64 } from "../../../../config/fakeData";

function TrendingSalesChart({ data }) {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  
  // Map common backend titles to translation keys
  const titleMap = {
    'Trending Sales': t('dashboard.charts.trendingSales'),
    'trending sales': t('dashboard.charts.trendingSales'),
    'TRENDING SALES': t('dashboard.charts.trendingSales'),
  };
  
  const chartTitle = data?.title ? (titleMap[data.title] || data.title) : t('dashboard.charts.trendingSales');
  
  // Extract data from API response
  const chartData = data?.data || [];
  
  // Arabic month names mapping
  const monthsArabic = {
    'january': 'يناير', 'jan': 'يناير',
    'february': 'فبراير', 'feb': 'فبراير',
    'march': 'مارس', 'mar': 'مارس',
    'april': 'أبريل', 'apr': 'أبريل',
    'may': 'مايو',
    'june': 'يونيو', 'jun': 'يونيو',
    'july': 'يوليو', 'jul': 'يوليو',
    'august': 'أغسطس', 'aug': 'أغسطس',
    'september': 'سبتمبر', 'sep': 'سبتمبر', 'sept': 'سبتمبر',
    'october': 'أكتوبر', 'oct': 'أكتوبر',
    'november': 'نوفمبر', 'nov': 'نوفمبر',
    'december': 'ديسمبر', 'dec': 'ديسمبر'
  };
  
  // Arabic day names mapping
  const daysArabic = {
    'sunday': 'الأحد', 'sun': 'الأحد',
    'monday': 'الاثنين', 'mon': 'الاثنين',
    'tuesday': 'الثلاثاء', 'tue': 'الثلاثاء', 'tues': 'الثلاثاء',
    'wednesday': 'الأربعاء', 'wed': 'الأربعاء',
    'thursday': 'الخميس', 'thu': 'الخميس', 'thur': 'الخميس', 'thurs': 'الخميس',
    'friday': 'الجمعة', 'fri': 'الجمعة',
    'saturday': 'السبت', 'sat': 'السبت'
  };
  
  // Transform labels to Arabic if needed
  const categories = chartData.map(item => {
    if (isRTL && item.month) {
      let label = item.month;
      
      // Replace "Week N" with "الأسبوع N"
      label = label.replace(/Week\s+(\d+)/i, 'الأسبوع $1');
      
      // Replace "Day N" with "اليوم N"
      label = label.replace(/Day\s+(\d+)/i, 'اليوم $1');
      
      // Replace "Month N" with "الشهر N"
      label = label.replace(/Month\s+(\d+)/i, 'الشهر $1');
      
      // Replace month names
      Object.keys(monthsArabic).forEach(englishMonth => {
        const regex = new RegExp(`\\b${englishMonth}\\b`, 'gi');
        label = label.replace(regex, monthsArabic[englishMonth]);
      });
      
      // Replace day names
      Object.keys(daysArabic).forEach(englishDay => {
        const regex = new RegExp(`\\b${englishDay}\\b`, 'gi');
        label = label.replace(regex, daysArabic[englishDay]);
      });
      
      return label;
    }
    return item.month;
  });
  
  const salesData = chartData.map(item => item.sales);
  const ordersData = chartData.map(item => item.orders);
  
  // Get currency from first data point or default to SAR
  const currency = chartData[0]?.currency;
  const normalizedCurrency = currency?.toLowerCase().trim();
  const isSAR = normalizedCurrency === 'sar' || normalizedCurrency === 'riyal';
  const currencySymbol = isSAR ? '﷼' : (currency || '﷼');
  
  const trendingOptions = {
    chart: {
      type: "line",
      toolbar: { show: false },
      zoom: { enabled: false }
    },
    // Change 1: Increase width slightly to match screenshot thickness
    stroke: { curve: "smooth", width: 2 },
    colors: ["#083B4C", "#FF9B53"],
    
    // Change 2: Add vertical lines and remove the dash (make lines solid)
    grid: {
      show: true,
      borderColor: '#e0e0e0', // Light grey grid color
      strokeDashArray: 0,     // 0 = solid lines (screenshot is not dashed)
      xaxis: {
        lines: { show: true } // Enables vertical grid lines
      },
      yaxis: {
        lines: { show: true }
      },
    },

    // Change 3: Explicitly enable markers (dots) on the lines
    markers: {
      size: 3,                // Visible dot size
      colors: undefined,      // Inherit from line color
      strokeColors: '#fff',   // White border around the dot
      strokeWidth: 2,
      hover: { size: 5 }
    },

    xaxis: {
      categories: categories,
      tooltip: { enabled: false },
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: {
        style: { 
          colors: "#757575", 
          fontSize: '12px',
          cssClass: isRTL ? 'apexcharts-xaxis-label-rtl' : ''
        }
      }
    },

    // Change 4: Fix the scale to match the screenshot (0 to 2500)
    yaxis: {
      min: 0,
      max: 2500,
      tickAmount: 5, // 2500 / 5 = 500 intervals (0, 500, 1000...)
      labels: {
        style: { colors: "#757575", fontSize: '12px' }
      }
    },

    // Change 5: Make legend markers circular
    legend: {
      position: 'bottom',
      horizontalAlign: isRTL ? 'right' : 'left',
      fontSize: '14px',
      markers: {
        width: "6 !important",
        height: "6 !important",
        radius: "12 !important", // Makes them circles
      },
      itemMargin: { horizontal: 10, vertical: 20 }
    },
    dataLabels: { enabled: false },
    tooltip: {
      theme: "dark",
      x: {
        show: true
      },
      y: {
        formatter: (val, { seriesIndex }) => {
          // Show currency only for Sales series (index 0), not for Orders
          return seriesIndex === 0 ? currencySymbol + " " + val : val;
        }
      }
    }
  };

  const trendingSeries = [
    { name: t('dashboard.charts.sales'), data: salesData },
    { name: t('dashboard.charts.orders'), data: ordersData },
  ];

  return (
    <Card bordered={false} style={{paddingTop: "24px", paddingBottom: "15px", paddingLeft: "24px", paddingRight: "24px", fontFamily: 'Inter, sans-serif'}}>
      <p style={{marginBottom: 10, color: "#757575", fontSize: '14px', textAlign: isRTL ? 'right' : 'left'}}>{chartTitle}</p>
      <Chart options={trendingOptions} series={trendingSeries} type="line" height={336} />
    </Card>
  );
}

export default TrendingSalesChart;