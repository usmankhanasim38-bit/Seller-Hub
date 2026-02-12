import React from "react";
import { Card } from "antd";
import Chart from "react-apexcharts";

function TrendingSalesChart({ data }) {
  // Extract data from API response
  const chartData = data?.data || [];
  const categories = chartData.map(item => item.month);
  const salesData = chartData.map(item => item.sales);
  const ordersData = chartData.map(item => item.orders);
  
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
      axisTicks: { show: false }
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
      horizontalAlign: 'left',
      fontSize: '14px',
      markers: {
        width: "6 !important",
        height: "6 !important",
        radius: "12 !important", // Makes them circles
      },
      itemMargin: { horizontal: 10, vertical: 20 }
    },
    dataLabels: { enabled: false },
  };

  const trendingSeries = [
    { name: "Sales", data: salesData },
    { name: "Orders", data: ordersData },
  ];

  return (
    <Card bordered={false} style={{paddingTop: "24px", paddingBottom: "15px", paddingLeft: "24px", paddingRight: "24px"}}>
      <p style={{marginBottom: 10,color: "#757575", fontSize: '14px'}}>{data?.title || "Trending Sales"}</p>
      <Chart options={trendingOptions} series={trendingSeries} type="line" height={336} />
    </Card>
  );
}

export default TrendingSalesChart;