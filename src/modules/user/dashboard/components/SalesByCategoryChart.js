import React from "react";
import { Card } from "antd";
import Chart from "react-apexcharts";

function SalesByCategoryChart({ data }) {
  // Extract data from API response
  const categories = data?.categories || [];
  const categoryNames = categories.map(cat => cat.name);
  const categoryValues = categories.map(cat => cat.value);
  const categoryColors = categories.map(cat => cat.color || "#083B4C");
  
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
        formatter: (val) => "﷼ " + val,
        title: { formatter: () => "Sales : " }
      }
    }
  };

  const categoryChartSeries = [
    { 
      name: "Sales", 
      data: categoryValues
    }
  ];

  return (
    <Card bordered={false} style={{height: '100%'}}>
      {/* Title inside body to avoid Header line */}
      <h3 style={{ 
        padding: "20px 24px 10px 24px", 
        marginBottom: 30, 
        color: "#757575", 
        fontSize: '16px', 
        fontWeight: 400 
      }}>
        {data?.title || "Sales by Category"}
      </h3>
      <Chart options={categoryChartOptions} series={categoryChartSeries} type="bar"  />
    </Card>
  );
}

export default SalesByCategoryChart;