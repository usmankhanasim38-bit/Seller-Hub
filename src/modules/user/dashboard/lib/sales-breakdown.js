import React from "react";
import Chart from "react-apexcharts";

const SalesBreakdown = ({ data }) => {
  if (!data || data.length === 0) {
    return <div>No data available</div>;
  }

  const categories = data.map((item) => item.purchase_date);
  const totalOrders = data.map((item) => item.total_orders);
  const quantities = data.map((item) => parseInt(item.quantity, 10));
  const itemPrices = data.map((item) => item.item_price);

  const series = [
    {
      name: "Total Orders",
      type: "column",
      data: totalOrders,
    },
    {
      name: "Quantity",
      type: "column",
      data: quantities,
    },
    {
      name: "Item Price",
      type: "line",
      data: itemPrices,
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

    // title: {
    //   text: "Sales Breakdown Analysis",
    //   align: "left",
    //   offsetX: 110,
    // },

    xaxis: {
      type: "datetime",
      categories: categories,
    },
    yaxis: [
      {
        seriesName: "Total Orders",
        axisTicks: {
          show: true,
        },
        axisBorder: {
          show: true,
          color: "#008FFB",
        },
        labels: {
          style: {
            colors: "#008FFB",
          },
        },
        title: {
          text: "Total Orders",
          style: {
            color: "#008FFB",
          },
        },
        tooltip: {
          enabled: true,
        },
      },
      {
        seriesName: "Quantity",
        opposite: true,
        axisTicks: {
          show: true,
        },
        axisBorder: {
          show: true,
          color: "#00E396",
        },
        labels: {
          style: {
            colors: "#00E396",
          },
        },
        title: {
          text: "Quantity",
          style: {
            color: "#00E396",
          },
        },
      },
      {
        seriesName: "Price",
        opposite: true,
        axisTicks: {
          show: true,
        },
        axisBorder: {
          show: true,
          color: "#FEB019",
        },
        labels: {
          style: {
            colors: "#FEB019",
          },
        },
        title: {
          text: "Price",
          style: {
            color: "#FEB019",
          },
        },
      },
    ],
    tooltip: {
      fixed: {
        enabled: true,
        position: "topLeft", // topRight, topLeft, bottomRight, bottomLeft
        offsetY: 30,
        offsetX: 60,
      },
    },
    legend: {
      horizontalAlign: "right",
      offsetX: 40,
    },
  };

  return (
    <div id="chart">
      <Chart options={options} series={series} type="line" height={350} />
    </div>
  );
};

export default SalesBreakdown;
