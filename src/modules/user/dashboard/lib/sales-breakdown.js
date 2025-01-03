import React from "react";
import { Card } from "antd";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";

const SalesBreakdownChart = () => {
  const chartOptions = {
    chart: {
      type: "column",
      height: 400,
    },
    title: {
      text: "Sales Breakdown Analysis",
    },
    xAxis: {
      categories: [
        "Orders",
        "Total Unit Sold",
        "Gross Revenue",
        "Total Fees",
        "Total Tax",
        "PPC Costs",
      ],
      labels: {
        rotation: -45,
        style: {
          fontSize: "12px",
        },
      },
    },
    yAxis: {
      title: {
        text: "Values",
      },
      labels: {
        formatter: function () {
          if (this.value >= 1000000)
            return `${(this.value / 1000000).toFixed(1)}M`;
          if (this.value >= 1000) return `${(this.value / 1000).toFixed(1)}k`;
          return this.value;
        },
      },
    },
    tooltip: {
      pointFormatter: function () {
        return `<b>${new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
        }).format(this.y)}</b>`;
      },
    },
    legend: {
      layout: "horizontal",
      align: "center",
      verticalAlign: "bottom",
    },
    series: [
      {
        name: "Orders",
        data: [1799, 2037, 424307.33, 44267.33, 0, 42084.73],
        color: "#1890ff", // Ant Design primary blue
      },
      {
        name: "Refunds",
        type: "spline", // Line type in Highcharts
        data: [0, 34, 533009.73, 41648.72, 0, 0],
        color: "#f5222d", // Ant Design red
        marker: {
          fillColor: "#f5222d",
        },
      },
    ],
  };

  return <HighchartsReact highcharts={Highcharts} options={chartOptions} />;
};

export default SalesBreakdownChart;
