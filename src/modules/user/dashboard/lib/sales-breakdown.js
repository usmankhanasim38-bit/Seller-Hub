import React from "react";
import Chart from "react-apexcharts";
import { saudiCurrencyBase64 } from "../../../../config/fakeData";

const SalesBreakdown = ({ userData, data }) => {
  if (!data || data.length === 0) {
    return <div>No data available</div>;
  }

  const categories = data.map((item) => item.report_date);
  const totalOrders = data.map((item) => item.total_orders);
  const quantities = data.map((item) => parseInt(item.quantity, 10));
  const itemPrices = data.map((item) => item.item_price);
  const advSales = data.map((item) => item.adv_sales);
  const advSpend = data.map((item) => item.adv_spend);

  const series = [
    {
      name: "Total Orders",
      type: "line",
      data: totalOrders,
    },
    {
      name: "Quantity",
      // type: "line",
      type: "column",
      data: quantities,
    },
    {
      name: "Item Price",
      type: "line",
      data: itemPrices,
    },
    {
      name: "Advertising Sales",
      type: "line",
      data: advSales,
    },
    {
      name: "Advertising Spend",
      type: "line",
      data: advSpend,
    },
  ];

  const options = {
    chart: {
      height: 350,
      type: "line",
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
    stroke: {
      width: [1, 1, 4],
    },
    grid: {
      show: false, // Hide the grid lines on both x and y axes
    },
    xaxis: {
      type: "datetime",
      categories: categories,
    },
    yaxis: [
      {
        seriesName: "Total Orders",
        opposite: document.documentElement.dir === 'ltr',
        axisTicks: {
          show: true,
        },
        axisBorder: {
          show: true,
          color: "#FF4560", // Bright red
        },
        labels: {
          style: {
            colors: "#FF4560", // Bright red
          },
        },
        title: {
          text: "Total Orders",
          style: {
            color: "#FF4560", // Bright red
          },
        },
        tooltip: {
          enabled: true,
        },
      },
      {
        seriesName: "Quantity",
        opposite: document.documentElement.dir === 'ltr',
        axisTicks: {
          show: true,
        },
        axisBorder: {
          show: true,
          color: "#00E396", // Bright green
        },
        labels: {
          style: {
            colors: "#00E396", // Bright green
          },
        },
        title: {
          text: "Quantity",
          style: {
            color: "#00E396", // Bright green
          },
        },
      },
      {
        seriesName: "Price",
        opposite: document.documentElement.dir === 'ltr',
        axisTicks: {
          show: true,
        },
        axisBorder: {
          show: true,
          color: "#775DD0", // Bright purple
        },
        labels: {
          style: {
            colors: "#775DD0", // Bright purple
          },
          // formatter: function (value) {
          //   return userData?.currency_sign + value.toFixed(2); // Format with currency symbol
          // },
        },
        title: {
          text: "Price",
          style: {
            color: "#775DD0", // Bright purple
          },
        },
        tooltip: {
          enabled: true,
          // formatter: function (value) {
          //   return userData?.currency_sign + value.toFixed(2); // Format tooltip with currency symbol
          // },
        },
      },

      {
        seriesName: "Advertising Sales",
        axisTicks: {
          show: true,
        },
        axisBorder: {
          show: true,
          color: "#FEB019", // Bright orange
        },
        labels: {
          style: {
            colors: "#FEB019", // Bright orange
          },
        },
        title: {
          text: "Advertising Sales",
          style: {
            color: "#FEB019", // Bright orange
          },
        },
        tooltip: {
          enabled: true,
        },
      },
      {
        seriesName: "Advertising Spend",
        axisTicks: {
          show: true,
        },
        axisBorder: {
          show: true,
          color: "#008FFB", // Bright blue
        },
        labels: {
          style: {
            colors: "#008FFB", // Bright blue
          },
        },
        title: {
          text: "Advertising Spend",
          style: {
            color: "#008FFB", // Bright blue
          },
        },
        tooltip: {
          enabled: true,
        },
      },
    ],
    tooltip: {
      fixed: {
        enabled: true,
        position: document.documentElement.dir === 'rtl' ? "topRight" : "topLeft",
        offsetY: 30,
        offsetX: 60,
      },
      y: {
        formatter: (value, { seriesIndex, series, dataPointIndex, w }) => {
          const seriesName = w.globals.seriesNames[seriesIndex];
          if (seriesName === "Item Price") {
            return `<img src="${saudiCurrencyBase64}" style="height:1em;vertical-align:middle;margin-inline-end:6px;" /> ${value.toFixed(
              2
            )}`;
          } else {
            return value;
          }
        },
      },
    },
    legend: {
      horizontalAlign: document.documentElement.dir === 'rtl' ? "left" : "right",
      offsetX: 40,
      markers: {
        fillColors: ["#FF4560", "#00E396", "#775DD0", "#FEB019", "#008FFB"], // Colors for legend markers
      },
    },
    colors: ["#FF4560", "#00E396", "#775DD0", "#FEB019", "#008FFB"], // Colors for data series
  };

  return (
    <div id="chart">
      <Chart options={options} series={series} type="line" height={350} />
    </div>
  );
};

export default SalesBreakdown;
