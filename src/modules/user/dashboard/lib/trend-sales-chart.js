import React from "react";
import Chart from "react-apexcharts";
import { saudiCurrencyBase64 } from "../../../../config/fakeData";
import { useTranslation } from "react-i18next";

const TrendingSales = ({ userData, data }) => {
  const { t } = useTranslation();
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
      title: { text: t('dashboard.charts.itemPriceAxis', 'Item Price ($)') },
    },
    tooltip: {
      y: {
        formatter: (value) =>
          `<img src="${saudiCurrencyBase64}" style="height:1em;vertical-align:middle;margin-inline-end:6px;" /> ${value.toFixed(
            2
          )}`,
      },
    },
    stroke: {
      curve: "smooth",
    },
  };

  const series = [
    {
      name: t('dashboard.charts.itemPrice', 'Item Price'),
      data: data.map((item) => item.item_price),
    },
  ];

  return (
    <Chart options={chartOptions} series={series} type="line" height={350} />
  );
};

export default TrendingSales;
