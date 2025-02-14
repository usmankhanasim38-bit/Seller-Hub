import React from "react";
import Chart from "react-apexcharts";

const TrendingSales = ({ userData, data }) => {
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
      categories: data.map((item) => item.purchase_date),
    },
    yaxis: {
      title: { text: "Item Price ($)" },
    },
    tooltip: {
      y: {
        formatter: (value) => `${userData?.currency_sign}${value.toFixed(2)}`,
      },
    },
    stroke: {
      curve: "smooth",
    },
  };

  const series = [
    {
      name: "Item Price",
      data: data.map((item) => item.item_price),
    },
  ];

  return (
    <Chart options={chartOptions} series={series} type="line" height={350} />
  );
};

export default TrendingSales;
