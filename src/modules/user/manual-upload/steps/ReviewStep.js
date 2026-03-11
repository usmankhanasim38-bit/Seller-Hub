import React, { useState } from "react";
import { Table, Typography } from "antd";
import styled from "styled-components";
import { useTranslation } from "react-i18next";

const { Text } = Typography;

// --- Styled Components to match Screenshot UI ---

const ReviewContainer = styled.div`
  width: 100%;
`;

const TopDescription = styled(Text)`
  display: block;
  margin-bottom: 4px;
  color: #8c8c8c;
  font-size: 14px;
  font-weight: 400;
`;

const PreviewCard = styled.div`
  background: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
`;

const CardHeader = styled.div`
  padding: 24px;
  border-bottom: 1px solid #f0f0f0;
`;

const StyledTable = styled(Table)`
  .ant-table-container {
    border: none !important;
  }

  /* Hide Ant Design measurement rows */
  .ant-table-measure-row,
  tr[aria-hidden="true"] {
    display: none !important;
    height: 0 !important;
    line-height: 0 !important;
  }

  /* Header Styling */
  .ant-table-thead > tr > th {
    background: #ffffff !important; 
    color: #000000 !important;
    font-weight: 700 !important;
    font-size: 13px;
    border-bottom: 1px solid #f0f0f0 !important;
    padding: 16px 20px !important;
    white-space: nowrap;

    &::before {
      display: none !important; /* Removes vertical dividers between headers */
    }
  }

  /* The "#" Index Column Styling */
  .index-column {
    background: #f9f9f9 !important;
    text-align: center;
    font-weight: 600;
    color: #262626;
    width: 60px;
    border-right: 1px solid #f0f0f0 !important;
  }

  /* Row Cell Styling */
  .ant-table-tbody > tr > td {
    padding: 16px 20px !important;
    border-bottom: 1px solid #f0f0f0 !important;
    font-size: 13px;
    color: #262626;
  }

  .ant-table-placeholder .ant-empty-normal {
    margin: 32px 0;
  }
`;

function ReviewStep({ data }) {
  const { t } = useTranslation();
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // 1. Generate columns dynamically based on user mappings
  const previewColumns = [
    {
      title: "#",
      key: "index",
      className: "index-column",
      render: (text, record, index) => {
        // Calculate row number based on current page
        return (currentPage - 1) * pageSize + index + 1;
      },
    },
    ...Object.entries(data?.columnMappings || {}).map(([csvCol, sysField]) => ({
      // Formatting the header: "product_name" -> "Product Name"
      title: sysField
        .replace(/_/g, " ")
        .replace(/\b\w/g, (l) => l.toUpperCase()),
      dataIndex: sysField,
      key: sysField,
      ellipsis: true,
    })),
  ];

  // 2. Map the uploaded parsed data to the system field keys
  const getPreviewData = () => {
    if (!data?.uploadedFile?.parsedData || !data?.columnMappings) return [];

    const previewData = data.uploadedFile.parsedData
      .map((row, index) => {
        const mappedRow = { key: index };
        // Always include ALL mapped fields to match column structure
        Object.entries(data.columnMappings).forEach(([csvCol, sysField]) => {
          const value = row[csvCol];
          mappedRow[sysField] = value && value.toString().trim() !== "" ? value : "-";
        });
        return mappedRow;
      });
    
    return previewData;
  };

  const handleTableChange = (pagination) => {
    setCurrentPage(pagination.current);
  };

  return (
    <ReviewContainer>
      <TopDescription>
        {t("manualUpload.reviewDescription")}
      </TopDescription>

      <PreviewCard>
        <CardHeader>
          <Text strong style={{ fontSize: "16px", color: "#000" }}>
            {t("manualUpload.dataPreview")}
          </Text>
        </CardHeader>

        <StyledTable
          columns={previewColumns}
          dataSource={getPreviewData()}
          pagination={{
            current: currentPage,
            pageSize: pageSize,
            showSizeChanger: false,
            showTotal: (total, range) => t("manualUpload.showTotal", { 
              rangeStart: range[0], 
              rangeEnd: range[1], 
              total 
            }),
          }}
          onChange={handleTableChange}
          bordered
          scroll={{ x: "max-content" }}
          locale={{ emptyText: t("manualUpload.noMappedData") }}
        />
      </PreviewCard>
    </ReviewContainer>
  );
}

export default ReviewStep;