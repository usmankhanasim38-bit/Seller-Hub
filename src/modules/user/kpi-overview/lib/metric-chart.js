import React from "react";
import Chart from "react-apexcharts";

const MetricsChart = ({ title, data }) => {
  const chartOptions = {
    chart: {
      type: "line",
      height: 350,
      stacked: false,
      toolbar: {
        show: false,
      },
      zoom: {
        enabled: false,
      },
    },
    dataLabels: {
      enabled: false,
    },
    grid: {
      show: false,
    },
    xaxis: {
      type: "datetime",
      categories: data.map((item) => item.date),
    },
    yaxis: {
      title: { text: "Year" },
    },
    tooltip: {
      y: {
        formatter: (value) => `${value.toFixed(2)}`,
      },
    },
    stroke: {
      curve: "smooth",
    },
  };

  const series = [
    {
      name: title,
      data: data.map((item) => item.value),
    },
  ];

  return (
    <Chart options={chartOptions} series={series} type="line" height={350} />
  );
};

export default MetricsChart;
