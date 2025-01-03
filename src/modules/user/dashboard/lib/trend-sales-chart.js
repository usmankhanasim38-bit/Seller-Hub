import React, { useState } from "react";
import styled from "styled-components";
import HighchartsReact from "highcharts-react-official";
import Highcharts from "highcharts";
import { Card, Col, Select } from "antd";

const { Option } = Select;

const Wrapper = styled.div`
  margin-top: 5px;
`;

const TrendingSales = () => {
  const [category, setCategory] = useState("all");
  const [sku, setSku] = useState("all");
  const [marketplace, setMarketplace] = useState("all");

  const handleCategoryChange = (value) => setCategory(value);
  const handleSkuChange = (value) => setSku(value);
  const handleMarketplaceChange = (value) => setMarketplace(value);

  const options = {
    title: {
      text: "Trending Sales",
    },
    xAxis: {
      categories: [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ], // Example categories
    },
    yAxis: {
      title: {
        text: "Sales",
      },
    },
    series: [
      {
        name: "Daily",
        data: [
          29.9, 71.5, 106.4, 129.2, 144.0, 176.0, 135.6, 148.5, 216.4, 194.1,
          95.6, 54.4,
        ],
      },
      {
        name: "Weekly",
        data: [150, 200, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700],
      },
      {
        name: "Monthly",
        data: [
          1200, 1500, 1800, 2000, 2200, 2500, 2700, 3000, 3200, 3500, 3800,
          4000,
        ],
      },
      //   {
      //     name: "Quarterly",
      //     data: [4500, 6000, 7500, 9000],
      //   },
      //   {
      //     name: "Annually",
      //     data: [36000, 40000, 45000, 50000],
      //   },
    ],
  };

  return <HighchartsReact highcharts={Highcharts} options={options} />;
};

export default TrendingSales;
