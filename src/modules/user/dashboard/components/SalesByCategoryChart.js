import React from "react";
import { Card } from "antd";
import Chart from "react-apexcharts";

function SalesByCategoryChart() {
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
    colors: ["#083B4C", "#083B4C", "#9cb1b7", "#083B4C", "#083B4C", "#083B4C"],

    // Grid: Show horizontal lines only
    grid: {
      show: true,
      borderColor: '#f5f5f5',
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } }, 
    },

    xaxis: {
      categories: ["Dresses", "Skirt", "Accessories", "Shoes", "Jeans", "Blouse"],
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
      data: [320, 180, 360, 290, 250, 380] // Values approximated from screenshot height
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
        Top Selling Product
      </h3>
      <Chart options={categoryChartOptions} series={categoryChartSeries} type="bar"  />
    </Card>
  );
}

export default SalesByCategoryChart;