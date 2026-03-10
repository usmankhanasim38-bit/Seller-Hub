import React, { useState } from "react";
import {
  Card,
  Descriptions,
  Table,
  Space,
  Typography,
  Tag,
  Collapse,
  Alert,
  Statistic,
  Row,
  Col,
} from "antd";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useTranslation } from "react-i18next";

const { Title, Text } = Typography;
const { Panel } = Collapse;

function ReviewStep({ data }) {
  const { t } = useTranslation();
  const [previewPage, setPreviewPage] = useState(1);
  const pageSize = 5;

  // Get mapped column names
  const getMappedColumns = () => {
    if (!data?.columnMappings) return [];
    return Object.entries(data.columnMappings).map(([csvCol, sysField]) => ({
      csvColumn: csvCol,
      systemField: sysField,
    }));
  };

  // Prepare preview data with only mapped columns
  const getPreviewData = () => {
    if (!data?.uploadedFile?.parsedData || !data?.columnMappings) return [];

    return data.uploadedFile.parsedData.slice(0, 20).map((row, index) => {
      const mappedRow = { key: index };
      Object.entries(data.columnMappings).forEach(([csvCol, sysField]) => {
        mappedRow[sysField] = row[csvCol] || "-";
      });
      return mappedRow;
    });
  };

  // Table columns for preview
  const previewColumns = getMappedColumns().map(({ csvColumn, systemField }) => ({
    title: systemField.replace(/_/g, " ").toUpperCase(),
    dataIndex: systemField,
    key: systemField,
    width: 150,
    ellipsis: true,
    render: (text) => (
      <Text ellipsis style={{ maxWidth: 140 }}>
        {text}
      </Text>
    ),
  }));

  // Mapping table columns
  const mappingColumns = [
    {
      title: t("manualUpload.csvColumn", "CSV Column"),
      dataIndex: "csvColumn",
      key: "csvColumn",
      render: (text) => (
        <Space>
          <Icon icon="solar:folder-linear" width={16} />
          <Text strong>{text}</Text>
        </Space>
      ),
    },
    {
      title: t("manualUpload.systemField", "System Field"),
      dataIndex: "systemField",
      key: "systemField",
      render: (text) => (
        <Tag color="blue">{text.replace(/_/g, " ").toUpperCase()}</Tag>
      ),
    },
  ];

  const mappedColumnsCount = Object.keys(data?.columnMappings || {}).length;
  const totalColumns = data?.uploadedFile?.columns?.length || 0;
  const unmappedCount = totalColumns - mappedColumnsCount;
  const questionsCount =
    data?.sourceData?.questions?.filter((q) => q && q.trim()).length || 0;

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: "100%" }}>
        <div>
          <Title level={4}>
            {t("manualUpload.reviewTitle", "Review & Submit")}
          </Title>
          <Text type="secondary">
            {t(
              "manualUpload.reviewDescription",
              "Review your upload details before submitting"
            )}
          </Text>
        </div>

        {/* Statistics Overview */}
        <Card bordered={false}>
          <Row gutter={16}>
            <Col xs={24} sm={12} lg={6}>
              <Statistic
                title={t("manualUpload.totalRecords", "Total Records")}
                value={data?.uploadedFile?.recordCount || 0}
                prefix={<Icon icon="solar:database-linear" width={20} />}
                valueStyle={{ color: "#3f8600" }}
              />
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Statistic
                title={t("manualUpload.mappedColumns", "Mapped Columns")}
                value={mappedColumnsCount}
                suffix={`/ ${totalColumns}`}
                prefix={
                  <Icon icon="solar:transfer-horizontal-linear" width={20} />
                }
                valueStyle={{ color: "#1890ff" }}
              />
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Statistic
                title={t("manualUpload.questions", "Questions Attached")}
                value={questionsCount}
                prefix={<Icon icon="solar:chat-dots-linear" width={20} />}
                valueStyle={{ color: "#722ed1" }}
              />
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Statistic
                title={t("manualUpload.fileSize", "File Size")}
                value={data?.uploadedFile?.size || "0 MB"}
                prefix={<Icon icon="solar:file-check-linear" width={20} />}
                valueStyle={{ color: "#eb2f96" }}
              />
            </Col>
          </Row>
        </Card>

        {/* File Information */}
        <Card
          title={
            <Space>
              <Icon icon="solar:document-linear" width={20} />
              <span>{t("manualUpload.fileInformation", "File Information")}</span>
            </Space>
          }
          bordered={false}
        >
          <Descriptions column={{ xs: 1, sm: 2, lg: 2 }} bordered>
            <Descriptions.Item
              label={t("manualUpload.fileName", "File Name")}
            >
              {data?.uploadedFile?.name || "-"}
            </Descriptions.Item>
            <Descriptions.Item label={t("manualUpload.fileType", "File Type")}>
              <Tag color={data?.uploadedFile?.type === "csv" ? "blue" : "green"}>
                {data?.uploadedFile?.type?.toUpperCase() || "-"}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item
              label={t("manualUpload.uploadDate", "Upload Date")}
            >
              {data?.uploadedFile?.uploadDate || "-"}
            </Descriptions.Item>
            <Descriptions.Item
              label={t("manualUpload.totalColumns", "Total Columns")}
            >
              {totalColumns}
            </Descriptions.Item>
          </Descriptions>
        </Card>

        {/* Collapsible Sections */}
        <Collapse defaultActiveKey={["1"]} expandIconPosition="end">
          {/* Questions */}
          {questionsCount > 0 && (
            <Panel
              header={
                <Space>
                  <Icon icon="solar:chat-dots-linear" width={20} />
                  <span>
                    {t("manualUpload.clientQuestions", "Client Questions & Notes")}
                  </span>
                  <Tag color="blue">{questionsCount}</Tag>
                </Space>
              }
              key="1"
            >
              <Space direction="vertical" size="middle" style={{ width: "100%" }}>
                {data?.sourceData?.questions
                  ?.filter((q) => q && q.trim())
                  .map((question, index) => (
                    <Card key={index} size="small" bordered={false} style={{ background: "#fafafa" }}>
                      <Space>
                        <Tag color="blue">Q{index + 1}</Tag>
                        <Text>{question}</Text>
                      </Space>
                    </Card>
                  ))}
              </Space>
            </Panel>
          )}

          {/* Column Mappings */}
          <Panel
            header={
              <Space>
                <Icon icon="solar:transfer-horizontal-linear" width={20} />
                <span>{t("manualUpload.columnMappings", "Column Mappings")}</span>
                <Tag color="green">{mappedColumnsCount} mapped</Tag>
                {unmappedCount > 0 && (
                  <Tag color="default">{unmappedCount} unmapped</Tag>
                )}
              </Space>
            }
            key="2"
          >
            <Table
              columns={mappingColumns}
              dataSource={getMappedColumns()}
              pagination={false}
              size="small"
              bordered
              rowKey="csvColumn"
            />
          </Panel>

          {/* Data Preview */}
          <Panel
            header={
              <Space>
                <Icon icon="solar:eye-linear" width={20} />
                <span>{t("manualUpload.dataPreview", "Data Preview")}</span>
                <Tag color="purple">First 20 records</Tag>
              </Space>
            }
            key="3"
          >
            <Table
              columns={previewColumns}
              dataSource={getPreviewData()}
              pagination={{
                pageSize: pageSize,
                total: getPreviewData().length,
                current: previewPage,
                onChange: (page) => setPreviewPage(page),
                showTotal: (total) =>
                  t(
                    "manualUpload.showingRecords",
                    `Showing ${total} records`,
                    { total }
                  ),
              }}
              size="small"
              bordered
              scroll={{ x: "max-content" }}
            />
          </Panel>
        </Collapse>

        {/* Final Alert */}
        <Alert
          message={t("manualUpload.readyToSubmit", "Ready to Submit")}
          description={t(
            "manualUpload.submitNote",
            "Please review all information above. Once submitted, the data will be processed and imported into the system."
          )}
          type="success"
          showIcon
          icon={<Icon icon="solar:check-circle-linear" width={20} />}
        />
      </Space>
    </div>
  );
}

export default ReviewStep;
