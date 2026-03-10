import React, { useState, useEffect } from "react";
import {
  Card,
  Select,
  Table,
  Space,
  Typography,
  Alert,
  Tag,
  Divider,
  Input,
} from "antd";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useTranslation } from "react-i18next";

const { Option } = Select;
const { Title, Text } = Typography;
const { Search } = Input;

// Predefined system fields that users can map to
const SYSTEM_FIELDS = [
  { value: "product_id", label: "Product ID", required: true },
  { value: "product_name", label: "Product Name", required: true },
  { value: "sku", label: "SKU", required: true },
  { value: "category", label: "Category", required: false },
  { value: "brand", label: "Brand", required: false },
  { value: "price", label: "Price", required: true },
  { value: "stock", label: "Stock Quantity", required: false },
  { value: "description", label: "Description", required: false },
  { value: "image_url", label: "Image URL", required: false },
  { value: "weight", label: "Weight", required: false },
  { value: "dimensions", label: "Dimensions", required: false },
  { value: "status", label: "Status", required: false },
  { value: "created_date", label: "Created Date", required: false },
  { value: "updated_date", label: "Updated Date", required: false },
];

function MapColumnsStep({ data, onUpdate }) {
  const { t } = useTranslation();
  const [mappings, setMappings] = useState({});
  const [searchText, setSearchText] = useState("");
  const [warnings, setWarnings] = useState([]);

  // Initialize mappings from data
  useEffect(() => {
    if (data?.columnMappings && Object.keys(data.columnMappings).length > 0) {
      setMappings(data.columnMappings);
    } else if (data?.uploadedFile?.columns) {
      // Try to auto-map columns based on name similarity
      autoMapColumns();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.uploadedFile?.columns]);

  // Auto-map columns based on name similarity
  const autoMapColumns = () => {
    if (!data?.uploadedFile?.columns) return;

    const autoMappings = {};
    data.uploadedFile.columns.forEach((column) => {
      const normalizedColumn = column.toLowerCase().replace(/[^a-z0-9]/g, "");

      // Find matching system field
      const match = SYSTEM_FIELDS.find((field) => {
        const normalizedField = field.value
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "");
        return (
          normalizedColumn.includes(normalizedField) ||
          normalizedField.includes(normalizedColumn)
        );
      });

      if (match) {
        autoMappings[column] = match.value;
      }
    });

    setMappings(autoMappings);
    onUpdate({ columnMappings: autoMappings });
  };

  // Handle mapping change
  const handleMappingChange = (csvColumn, systemField) => {
    const newMappings = {
      ...mappings,
      [csvColumn]: systemField,
    };

    // Remove if "Do not import" is selected
    if (!systemField) {
      delete newMappings[csvColumn];
    }

    setMappings(newMappings);
    onUpdate({ columnMappings: newMappings });
    validateMappings(newMappings);
  };

  // Validate mappings
  const validateMappings = (currentMappings) => {
    const newWarnings = [];
    const mappedSystemFields = Object.values(currentMappings);

    // Check for required fields
    const requiredFields = SYSTEM_FIELDS.filter((f) => f.required);
    requiredFields.forEach((field) => {
      if (!mappedSystemFields.includes(field.value)) {
        newWarnings.push({
          type: "error",
          message: `Required field "${field.label}" is not mapped`,
        });
      }
    });

    // Check for duplicate mappings
    const duplicates = mappedSystemFields.filter(
      (item, index) => mappedSystemFields.indexOf(item) !== index
    );
    if (duplicates.length > 0) {
      const uniqueDuplicates = [...new Set(duplicates)];
      uniqueDuplicates.forEach((dup) => {
        const field = SYSTEM_FIELDS.find((f) => f.value === dup);
        newWarnings.push({
          type: "warning",
          message: `System field "${field?.label}" is mapped to multiple columns`,
        });
      });
    }

    // Check for unmapped columns
    const unmappedCount =
      (data?.uploadedFile?.columns?.length || 0) -
      Object.keys(currentMappings).length;
    if (unmappedCount > 0) {
      newWarnings.push({
        type: "info",
        message: `${unmappedCount} column(s) will not be imported`,
      });
    }

    setWarnings(newWarnings);
  };

  // Get available system fields for a column (exclude already mapped ones)
  const getAvailableFields = (currentColumn) => {
    const usedFields = Object.entries(mappings)
      .filter(([col, _]) => col !== currentColumn)
      .map(([_, field]) => field);

    return SYSTEM_FIELDS.filter((field) => !usedFields.includes(field.value));
  };

  // Filter columns based on search
  const filteredColumns = data?.uploadedFile?.columns?.filter((col) =>
    col.toLowerCase().includes(searchText.toLowerCase())
  );

  // Table columns
  const columns = [
    {
      title: t("manualUpload.csvColumn", "CSV Column"),
      dataIndex: "csvColumn",
      key: "csvColumn",
      width: 250,
      render: (text) => (
        <Space>
          <Icon icon="solar:folder-linear" width={16} />
          <Text strong>{text}</Text>
        </Space>
      ),
    },
    {
      title: t("manualUpload.sampleData", "Sample Data"),
      dataIndex: "sampleData",
      key: "sampleData",
      width: 200,
      render: (text) => (
        <Text type="secondary" ellipsis style={{ maxWidth: 180 }}>
          {text || "-"}
        </Text>
      ),
    },
    {
      title: t("manualUpload.mapTo", "Map to System Field"),
      key: "mapping",
      width: 300,
      render: (_, record) => {
        const availableFields = getAvailableFields(record.csvColumn);
        const currentMapping = mappings[record.csvColumn];

        return (
          <Select
            style={{ width: "100%" }}
            placeholder={t(
              "manualUpload.selectField",
              "Select system field"
            )}
            value={currentMapping}
            onChange={(value) =>
              handleMappingChange(record.csvColumn, value)
            }
            allowClear
          >
            {availableFields.map((field) => (
              <Option key={field.value} value={field.value}>
                <Space>
                  {field.label}
                  {field.required && <Tag color="red">Required</Tag>}
                </Space>
              </Option>
            ))}
          </Select>
        );
      },
    },
    {
      title: t("manualUpload.status", "Status"),
      key: "status",
      width: 120,
      render: (_, record) => {
        const mapped = mappings[record.csvColumn];
        if (!mapped) {
          return <Tag color="default">Not Mapped</Tag>;
        }
        const field = SYSTEM_FIELDS.find((f) => f.value === mapped);
        return (
          <Tag color="success">
            {field?.required ? "Required" : "Mapped"}
          </Tag>
        );
      },
    },
  ];

  // Prepare table data
  const tableData = filteredColumns?.map((column) => ({
    key: column,
    csvColumn: column,
    sampleData: data?.uploadedFile?.parsedData?.[0]?.[column] || "",
  }));

  // Calculate statistics
  const totalColumns = data?.uploadedFile?.columns?.length || 0;
  const mappedColumns = Object.keys(mappings).length;
  const requiredMapped = SYSTEM_FIELDS.filter(
    (f) => f.required && Object.values(mappings).includes(f.value)
  ).length;
  const requiredTotal = SYSTEM_FIELDS.filter((f) => f.required).length;

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: "100%" }}>
        <div>
          <Title level={4}>
            {t("manualUpload.mapColumnsTitle", "Map Columns")}
          </Title>
          <Text type="secondary">
            {t(
              "manualUpload.mapColumnsDescription",
              "Map your CSV columns to system fields. Required fields must be mapped to proceed."
            )}
          </Text>
        </div>

        {/* Statistics */}
        <Card bordered={false}>
          <Space size="large" wrap>
            <div>
              <Text type="secondary">Total Columns</Text>
              <div>
                <Text strong style={{ fontSize: 20 }}>
                  {totalColumns}
                </Text>
              </div>
            </div>
            <Divider type="vertical" style={{ height: 40 }} />
            <div>
              <Text type="secondary">Mapped Columns</Text>
              <div>
                <Text strong style={{ fontSize: 20, color: "#52c41a" }}>
                  {mappedColumns}
                </Text>
              </div>
            </div>
            <Divider type="vertical" style={{ height: 40 }} />
            <div>
              <Text type="secondary">Required Fields</Text>
              <div>
                <Text
                  strong
                  style={{
                    fontSize: 20,
                    color:
                      requiredMapped === requiredTotal ? "#52c41a" : "#ff4d4f",
                  }}
                >
                  {requiredMapped} / {requiredTotal}
                </Text>
              </div>
            </div>
          </Space>
        </Card>

        {/* Warnings */}
        {warnings.length > 0 && (
          <Space direction="vertical" size="small" style={{ width: "100%" }}>
            {warnings.map((warning, index) => (
              <Alert
                key={index}
                message={warning.message}
                type={warning.type}
                showIcon
                closable
              />
            ))}
          </Space>
        )}

        {/* Mapping Table */}
        <Card
          title={
            <Space>
              <Icon icon="solar:transfer-horizontal-linear" width={20} />
              <span>{t("manualUpload.columnMapping", "Column Mapping")}</span>
            </Space>
          }
          extra={
            <Search
              placeholder={t("manualUpload.searchColumns", "Search columns")}
              allowClear
              style={{ width: 200 }}
              onChange={(e) => setSearchText(e.target.value)}
            />
          }
          bordered={false}
        >
          <Table
            columns={columns}
            dataSource={tableData}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) =>
                t("manualUpload.totalItems", `Total ${total} items`, {
                  total,
                }),
            }}
            bordered
            scroll={{ x: "max-content" }}
          />
        </Card>

        <Alert
          message={t("manualUpload.note", "Note")}
          description={t(
            "manualUpload.mappingNote",
            "Columns not mapped will be excluded from the import. You can map multiple CSV columns to different system fields, but each system field should only be mapped once."
          )}
          type="info"
          showIcon
        />
      </Space>
    </div>
  );
}

export default MapColumnsStep;
