import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import { Flex, List, Typography, Button, Image, Card, Progress } from "antd";
import { CheckCircleOutlined, CloseCircleOutlined } from "@ant-design/icons";

const { Text, Title } = Typography;

const StyledSider = styled.div`
  background: #fff;
  border-inline-end: 1px solid #e8e8e8;
  padding-inline-end: 20px;
  width: 250px;
`;

const StyledList = styled(List)`
  border-inline-end: none;
`;

const StyledListItem = styled(List.Item)`
  cursor: pointer;
  padding: 12px 20px;
  border-bottom: none !important;
  transition: background-color 0.2s ease;

  &:hover {
    .ant-list-item-meta-title,
    .ant-typography {
      color: #073b4c;
    }
  }

  &.selected {
    .ant-list-item-meta-title,
    .ant-typography {
      color: #073b4c;
      font-weight: 700;
    }
  }

  .ant-list-item-meta {
    margin: 0;
  }
`;

const StyledContent = styled.div`
  padding: 24px;
  background: #fff;
  flex: 1;
  display: flex;
  flex-direction: column;
`;

const ProductTitleWrapper = styled.div`
  background-color: #f5f5f5;
  padding: 20px;
  border-radius: 4px;
  margin-block-end: 20px;
`;

const AnalysisWrapper = styled(Card)`
  margin-block-end: 20px;
`;

const StatusIcon = styled.span`
  margin-inline-start: 5px;
  color: ${(props) => (props.success ? "#52c41a" : "#ff4d4f")};
`;

const AnalysisItem = styled(List.Item)`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
`;

const IllustrationWrapper = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
`;

const GenerateButton = styled(Button)`
  margin-inline-start: 10px;
`;

const StyledImage = styled(Image)`
  max-width: 500px;
  max-height: 500px;
`;

const menuItems = [
  {
    id: "product_title",
    title: "Product Title",
    score: "2 / 5",
    analysis: [
      { title: "Product Title Has Length >50", status: true, message: null },
      { title: "Product Title Has Separators", status: true, message: null },
      {
        title: "Product Title Has First Letter Capital",
        status: true,
        message: null,
      },
      {
        title: "Product Title Has Relevant Keyword",
        status: false,
        message: "Does Not Have Product Title (Relevant_keyword)",
      },
      {
        title: "Product Title Has Brand Name",
        status: false,
        message: "Does Not Have Product Title (Brand_name)",
      },
    ],
    image: "/assets/product_illustration.svg",
  },
  {
    id: "bullet_point",
    title: "Bullet Point",
    score: "10 / 15",
    analysis: [
      { title: "Analysis 2A", status: true, message: null },
      { title: "Analysis 2B", status: false, message: null },
    ],
    image: "/assets/product_illustration.svg",
  },
  {
    id: "product_description",
    title: "Product Description",
    score: "2 / 2",
    analysis: [
      { title: "Analysis 3A", status: true, message: null },
      { title: "Analysis 3B", status: false, message: "Something went wrong" },
      { title: "Analysis 3C", status: true, message: null },
      { title: "Analysis 3D", status: true, message: null },
    ],
    image: "/assets/product_illustration.svg",
  },
  {
    id: "image",
    title: "Image",
    score: "1 / 1",
    analysis: [
      { title: "Analysis 4A", status: false, message: "Error in 4A" },
      { title: "Analysis 4B", status: false, message: "Error in 4B" },
    ],
    image: "/assets/product_illustration.svg",
  },
  {
    id: "a_content",
    title: "A+ Content",
    score: "1 / 1",
    analysis: [
      { title: "Analysis 5A", status: true, message: null },
      { title: "Analysis 5B", status: true, message: null },
      { title: "Analysis 5C", status: false, message: null },
    ],
    image: "/assets/product_illustration.svg",
  },
  {
    id: "brand_content",
    title: "Brand Content",
    score: "1 / 1",
    analysis: [
      { title: "Analysis 6A", status: true, message: null },
      { title: "Analysis 6B", status: true, message: null },
      { title: "Analysis 6C", status: false, message: "Error on C" },
      { title: "Analysis 6D", status: false, message: "And error on D" },
    ],
    image: "/assets/product_illustration.svg",
  },
  {
    id: "store_link",
    title: "Store Link",
    score: "1 / 1",
    analysis: [
      { title: "Analysis 7A", status: false, message: "Message" },
      { title: "Analysis 7B", status: false, message: null },
    ],
    image: "/assets/product_illustration.svg",
  },
  {
    id: "video",
    title: "Video",
    score: "1 / 1",
    analysis: [
      { title: "Analysis 8A", status: true, message: null },
      { title: "Analysis 8B", status: false, message: "Error message" },
      { title: "Analysis 8C", status: true, message: null },
    ],
    image: "/assets/product_illustration.svg",
  },
  {
    id: "review_number",
    title: "Review Number",
    score: "1 / 1",
    analysis: [],
    image: "/assets/product_illustration.svg",
  },
  {
    id: "review_score",
    title: "Review Score",
    score: "1 / 1",
    analysis: [],
    image: "/assets/product_illustration.svg",
  },
  {
    id: "buybox",
    title: "Buybox",
    score: "1 / 1",
    analysis: [],
    image: "/assets/product_illustration.svg",
  },
];

const ProductAnalysis = ({ setSkuSelectedPage }) => {
  const { t } = useTranslation();
  const [selectedItem, setSelectedItem] = useState(null);

  const menuItems = [
    {
      id: "product_title",
      title: t('productAnalysis.productTitle', 'Product Title'),
      score: "2 / 5",
      analysis: [
        { title: t('productAnalysis.productTitleLength', 'Product Title Has Length >50'), status: true, message: null },
        { title: t('productAnalysis.productTitleSeparators', 'Product Title Has Separators'), status: true, message: null },
        {
          title: t('productAnalysis.productTitleCapital', 'Product Title Has First Letter Capital'),
          status: true,
          message: null,
        },
        {
          title: t('productAnalysis.productTitleKeyword', 'Product Title Has Relevant Keyword'),
          status: false,
          message: t('productAnalysis.noRelevantKeyword', 'Does Not Have Product Title (Relevant_keyword)'),
        },
        {
          title: t('productAnalysis.productTitleBrand', 'Product Title Has Brand Name'),
          status: false,
          message: t('productAnalysis.noBrandName', 'Does Not Have Product Title (Brand_name)'),
        },
      ],
      image: "/assets/product_illustration.svg",
    },
    {
      id: "bullet_point",
      title: t('productAnalysis.bulletPoint', 'Bullet Point'),
      score: "10 / 15",
      analysis: [
        { title: t('productAnalysis.analysis2A', 'Analysis 2A'), status: true, message: null },
        { title: t('productAnalysis.analysis2B', 'Analysis 2B'), status: false, message: null },
      ],
      image: "/assets/product_illustration.svg",
    },
    {
      id: "product_description",
      title: t('productAnalysis.productDescription', 'Product Description'),
      score: "2 / 2",
      analysis: [
        { title: t('productAnalysis.analysis3A', 'Analysis 3A'), status: true, message: null },
        { title: t('productAnalysis.analysis3B', 'Analysis 3B'), status: false, message: t('productAnalysis.errorSomethingWrong', 'Something went wrong') },
        { title: t('productAnalysis.analysis3C', 'Analysis 3C'), status: true, message: null },
        { title: t('productAnalysis.analysis3D', 'Analysis 3D'), status: true, message: null },
      ],
      image: "/assets/product_illustration.svg",
    },
    {
      id: "image",
      title: t('productAnalysis.image', 'Image'),
      score: "1 / 1",
      analysis: [
        { title: t('productAnalysis.analysis4A', 'Analysis 4A'), status: false, message: t('productAnalysis.errorIn4A', 'Error in 4A') },
        { title: t('productAnalysis.analysis4B', 'Analysis 4B'), status: false, message: t('productAnalysis.errorIn4B', 'Error in 4B') },
      ],
      image: "/assets/product_illustration.svg",
    },
    {
      id: "a_content",
      title: t('productAnalysis.aPlusContent', 'A+ Content'),
      score: "1 / 1",
      analysis: [
        { title: t('productAnalysis.analysis5A', 'Analysis 5A'), status: true, message: null },
        { title: t('productAnalysis.analysis5B', 'Analysis 5B'), status: true, message: null },
        { title: t('productAnalysis.analysis5C', 'Analysis 5C'), status: false, message: null },
      ],
      image: "/assets/product_illustration.svg",
    },
    {
      id: "brand_content",
      title: t('productAnalysis.brandContent', 'Brand Content'),
      score: "1 / 1",
      analysis: [
        { title: t('productAnalysis.analysis6A', 'Analysis 6A'), status: true, message: null },
        { title: t('productAnalysis.analysis6B', 'Analysis 6B'), status: true, message: null },
        { title: t('productAnalysis.analysis6C', 'Analysis 6C'), status: false, message: t('productAnalysis.errorOnC', 'Error on C') },
        { title: t('productAnalysis.analysis6D', 'Analysis 6D'), status: false, message: t('productAnalysis.errorOnD', 'And error on D') },
      ],
      image: "/assets/product_illustration.svg",
    },
    {
      id: "store_link",
      title: t('productAnalysis.storeLink', 'Store Link'),
      score: "1 / 1",
      analysis: [
        { title: t('productAnalysis.analysis7A', 'Analysis 7A'), status: false, message: t('productAnalysis.message', 'Message') },
        { title: t('productAnalysis.analysis7B', 'Analysis 7B'), status: false, message: null },
      ],
      image: "/assets/product_illustration.svg",
    },
    {
      id: "video",
      title: t('productAnalysis.video', 'Video'),
      score: "1 / 1",
      analysis: [
        { title: t('productAnalysis.analysis8A', 'Analysis 8A'), status: true, message: null },
        { title: t('productAnalysis.analysis8B', 'Analysis 8B'), status: false, message: t('productAnalysis.errorMessage', 'Error message') },
        { title: t('productAnalysis.analysis8C', 'Analysis 8C'), status: true, message: null },
      ],
      image: "/assets/product_illustration.svg",
    },
    {
      id: "review_number",
      title: t('productAnalysis.reviewNumber', 'Review Number'),
      score: "1 / 1",
      analysis: [],
      image: "/assets/product_illustration.svg",
    },
    {
      id: "review_score",
      title: t('productAnalysis.reviewScore', 'Review Score'),
      score: "1 / 1",
      analysis: [],
      image: "/assets/product_illustration.svg",
    },
    {
      id: "buybox",
      title: t('productAnalysis.buybox', 'Buybox'),
      score: "1 / 1",
      analysis: [],
      image: "/assets/product_illustration.svg",
    },
  ];

  const handleItemClick = (item) => {
    setSelectedItem(item);
  };

  return (
    <Card
      title={t('productAnalysis.title', 'Product Analysis')}
      bordered={false}
      extra={
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            flexWrap: "wrap",
          }}
        >
          <Button
            onClick={() => {
              setSkuSelectedPage(false);
            }}
          >
            {t('productAnalysis.back', 'Back')}
          </Button>
        </div>
      }
    >
      <Flex>
        <StyledSider>
          <StyledList
            itemLayout="horizontal"
            dataSource={menuItems}
            renderItem={(item) => (
              <StyledListItem
                onClick={() => handleItemClick(item)}
                className={selectedItem?.id === item.id ? "selected" : ""}
              >
                <List.Item.Meta
                  title={
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Text>{item.title}</Text>
                      <Text type={"secondary"}>{item.score}</Text>
                    </div>
                  }
                />
              </StyledListItem>
            )}
          />
        </StyledSider>
        <StyledContent>
          {selectedItem ? (
            <Flex gap="middle">
              <div style={{ flex: 1 }}>
                <ProductTitleWrapper>
                  <Text strong style={{ fontSize: "1.2em" }}>
                    {selectedItem.title}
                  </Text>
                </ProductTitleWrapper>
                <AnalysisWrapper title={t('productAnalysis.analysis', 'Analysis')}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "10px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <Button>{t('productAnalysis.selectKeywords', 'Select Keywords')} - 0</Button>
                      <GenerateButton type="primary">{t('productAnalysis.generate', 'Generate')}</GenerateButton>
                    </div>
                  </div>
                  {selectedItem.analysis.length > 0 && (
                    <List>
                      {selectedItem.analysis.map((item, index) => (
                        <AnalysisItem key={index}>
                          <Text>{item.title}</Text>
                          <div>
                            {item.message && (
                              <Text type="secondary">{item.message}</Text>
                            )}
                            {item.status ? (
                              <StatusIcon success>
                                <CheckCircleOutlined />
                              </StatusIcon>
                            ) : (
                              <StatusIcon>
                                <CloseCircleOutlined />
                              </StatusIcon>
                            )}
                          </div>
                        </AnalysisItem>
                      ))}
                    </List>
                  )}
                </AnalysisWrapper>
              </div>
              {/* <IllustrationWrapper>
                <StyledImage
                  src={selectedItem.image}
                  alt="Amzster Illustration"
                  preview={false}
                />
              </IllustrationWrapper> */}
            </Flex>
          ) : (
            <Card>
              <Title level={3}>{t('productAnalysis.selectItemSidebar', 'Select an item on the left sidebar')}</Title>
            </Card>
          )}
        </StyledContent>
      </Flex>
    </Card>
  );
};

export default ProductAnalysis;
