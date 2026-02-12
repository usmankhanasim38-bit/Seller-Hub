import React from "react";
import { Card } from "antd";
import Chart from "react-apexcharts";

function TrendingSalesChart() {
  const trendingOptions = {
    chart: { type: "line", toolbar: { show: false }, zoom: { enabled: false } },
    stroke: { curve: "smooth", width: 3 },
    colors: ["#1B3B59", "#F59F5F"],
    xaxis: { categories: ["Jan", "Feb", "Mar", "Apr", "Mai", "Jun", "Jul"] },
    legend: { position: 'bottom', horizontalAlign: 'left' },
    dataLabels: { enabled: false },
    grid: { show: true, strokeDashArray: 5 },
  };

  const trendingSeries = [
    { name: "Sales", data: [900, 850, 900, 1100, 1400, 1300, 1000] },
    { name: "Orders", data: [500, 600, 700, 750, 800, 900, 1000] },
  ];

  return (
    <Card title="Trending Sales" bordered={false} bodyStyle={{ padding: '10px 20px 20px 0' }}>
      <Chart options={trendingOptions} series={trendingSeries} type="line" height={280} />
    </Card>
  );
}

export default TrendingSalesChart;
