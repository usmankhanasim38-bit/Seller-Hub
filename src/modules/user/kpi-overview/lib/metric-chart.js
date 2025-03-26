import { color } from "highcharts";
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
    title: {
      text: title,
      align: "center",
      margin: 10,
      style: {
        fontSize: "18px",
        fontWeight: "bold",
        color: "#073b4c",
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
      //   title: { text: "Value" },
    },
    tooltip: {
      y: {
        formatter: (value) => `${value.toFixed(2)}`,
      },
      marker: {
        show: true,
        fillColors: ["#073b4c"], // Color for the hover point marker
      },
    },
    stroke: {
      width: 2,
      colors: ["#073b4c"], // Color for the line
    },
    markers: {
      colors: ["#073b4c"], // Color for the points on the line
      hover: {
        size: 5,
        sizeOffset: 0,
      },
    },
  };

  const series = [
    {
      name: title, // This will be shown in the legend
      data: data.map((item) => item.value),
    },
  ];

  return (
    <div>
      <Chart options={chartOptions} series={series} type="line" height={350} />
    </div>
  );
};

export default MetricsChart;
