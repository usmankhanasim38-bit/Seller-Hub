import React from "react";
import { Card, Row, Col } from "antd";
import Chart from "react-apexcharts";

function SalesByCategoryChart() {
  const categoryChartOptions = {
    chart: { type: "bar", toolbar: { show: false } },
    plotOptions: { bar: { borderRadius: 4, columnWidth: '45%', distributed: true } },
    colors: ["#1B3B59", "#1B3B59", "#9AAab5", "#1B3B59", "#1B3B59", "#1B3B59"],
    xaxis: { categories: ["Dresses", "Skirt", "Accessories", "Shoes", "Jeans", "Blouse"] },
    legend: { show: false },
    dataLabels: { enabled: false },
    grid: { show: false },
  };

  const categoryChartSeries = [{ name: "Sales", data: [320, 180, 360, 290, 250, 390] }];

  return (
    <Card title="Sales By category" bordered={false}>
      <Row>
        <Col span={24}>
          <Chart options={categoryChartOptions} series={categoryChartSeries} type="bar" height={320} />
        </Col>
      </Row>
    </Card>
  );
}

export default SalesByCategoryChart;
