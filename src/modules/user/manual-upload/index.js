import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Wrapper } from "./style";
import {
  Card,
  Row,
  Col,
  Button,
  Upload,
  Table,
  Tag,
  Space,
  Typography,
  message,
} from "antd";
import { Icon } from "@iconify/react/dist/iconify.js";
import * as XLSX from 'xlsx';
import FileViewer from "./file-viewer";

const { Title, Text } = Typography;
const { Dragger } = Upload;

function ManualUpload({ userData }) {
  const { t } = useTranslation();
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [viewingFile, setViewingFile] = useState(null);

  // If viewing a file, show the file viewer
  if (viewingFile) {
    return <FileViewer fileData={viewingFile} onClose={() => setViewingFile(null)} />;
  }

  // Table columns
  const columns = [
    {
      title: t("manualUpload.fileName", "File Name"),
      dataIndex: "fileName",
      key: "fileName",
      render: (text) => (
        <Space>
          <Icon 
            icon={text.endsWith('.csv') ? "solar:document-text-linear" : "solar:file-linear"} 
            width={20} 
          />
          <Text strong>{text}</Text>
        </Space>
      ),
    },
    {
      title: t("manualUpload.fileSize", "File Size"),
      dataIndex: "fileSize",
      key: "fileSize",
    },
    {
      title: t("manualUpload.uploadDate", "Upload Date"),
      dataIndex: "uploadDate",
      key: "uploadDate",
    },
    {
      title: t("manualUpload.totalRecords", "Total Records"),
      dataIndex: "totalRecords",
      key: "totalRecords",
      align: "center",
    },
    {
      title: t("manualUpload.actions", "Actions"),
      key: "actions",
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<Icon icon="solar:eye-linear" width={16} />}
            onClick={() => handleView(record)}
          >
            {t("manualUpload.view", "View")}
          </Button>
          <Button
            type="link"
            size="small"
            danger
            icon={<Icon icon="solar:trash-bin-trash-linear" width={16} />}
            onClick={() => handleDelete(record.key)}
          >
            {t("manualUpload.delete", "Delete")}
          </Button>
        </Space>
      ),
    },
  ];

  // Parse CSV file and return data
  const parseCSVFile = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const text = e.target.result;
          const lines = text.split('\n').filter(line => line.trim() !== '');
          
          if (lines.length === 0) {
            resolve({ recordCount: 0, columns: [], data: [] });
            return;
          }
          
          // Parse header
          const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
          
          // Parse data rows
          const dataRows = lines.slice(1).map(line => {
            const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
            const row = {};
            headers.forEach((header, index) => {
              row[header] = values[index] || '';
            });
            return row;
          });
          
          resolve({
            recordCount: dataRows.length,
            columns: headers,
            data: dataRows,
          });
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = (error) => reject(error);
      reader.readAsText(file);
    });
  };

  // Parse XLSX file and return data
  const parseXLSXFile = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
          
          if (jsonData.length === 0) {
            resolve({ recordCount: 0, columns: [], data: [] });
            return;
          }
          
          // Get headers from first row
          const headers = jsonData[0].map(h => String(h).trim());
          
          // Parse data rows
          const dataRows = jsonData.slice(1)
            .filter(row => row.some(cell => cell !== null && cell !== undefined && cell !== ''))
            .map(row => {
              const rowData = {};
              headers.forEach((header, index) => {
                rowData[header] = row[index] !== undefined && row[index] !== null ? String(row[index]) : '';
              });
              return rowData;
            });
          
          resolve({
            recordCount: dataRows.length,
            columns: headers,
            data: dataRows,
          });
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = (error) => reject(error);
      reader.readAsArrayBuffer(file);
    });
  };

  // Handle file upload
  const handleUpload = async (file) => {
    const isValidType = file.name.endsWith('.csv') || 
                        file.name.endsWith('.xlsx');
    
    if (!isValidType) {
      message.error(t("manualUpload.invalidFileType", "Only CSV and XLSX files are supported!"));
      return false;
    }
    
    const isLt10M = file.size / 1024 / 1024 < 10;
    if (!isLt10M) {
      message.error(t("manualUpload.fileTooLarge", "File must be smaller than 10MB!"));
      return false;
    }

    try {
      // Parse file to get data
      let parseResult;
      if (file.name.endsWith('.csv')) {
        parseResult = await parseCSVFile(file);
      } else if (file.name.endsWith('.xlsx')) {
        parseResult = await parseXLSXFile(file);
      }

      // Create new file entry with parsed data
      const newFile = {
        key: Date.now(), // Use timestamp for unique key
        fileName: file.name,
        fileSize: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
        uploadDate: new Date().toLocaleString(),
        totalRecords: parseResult.recordCount,
        columns: parseResult.columns,
        parsedData: parseResult.data,
      };

      setUploadedFiles([newFile, ...uploadedFiles]);
      message.success(t("manualUpload.uploadSuccess", `${file.name} uploaded successfully with ${parseResult.recordCount} records`));
    } catch (error) {
      console.error('Error parsing file:', error);
      message.error(t("manualUpload.parseError", "Failed to parse file. Please check file format."));
    }

    return false; // Prevent automatic upload
  };

  // Handle view
  const handleView = (record) => {
    setViewingFile(record);
  };

  // Handle delete
  const handleDelete = (key) => {
    setUploadedFiles(uploadedFiles.filter(file => file.key !== key));
    message.success(t("manualUpload.deleteSuccess", "File deleted successfully"));
  };

  // Upload props
  const uploadProps = {
    name: "file",
    multiple: false,
    accept: ".csv,.xlsx",
    beforeUpload: handleUpload,
    showUploadList: false,
  };

  return (
    <Wrapper style={{ fontFamily: "Inter, sans-serif" }}>
      {/* Header */}
      <Row style={{ marginBottom: 20 }}>
        <Col span={24}>
          <Text type="secondary">
            {t("manualUpload.description", "Upload CSV or XLSX files for visualization and analysis.")}
          </Text>
        </Col>
      </Row>

      {/* Upload Section */}
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card
            title={
              <Space>
                <Icon icon="solar:upload-linear" width={24} />
                <span>{t("manualUpload.uploadFile", "Upload File")}</span>
              </Space>
            }
            bordered={false}
          >
            <Dragger {...uploadProps}>
              <p className="ant-upload-drag-icon">
                <Icon icon="solar:cloud-upload-linear" width={48} color="#1890ff" />
              </p>
              <p className="ant-upload-text">
                {t("manualUpload.dragAndDrop", "Click or drag file to this area to upload")}
              </p>
              <p className="ant-upload-hint">
                {t("manualUpload.supportedFormats", "Supports CSV and XLSX files (Max 10MB). Only one file at a time.")}
              </p>
            </Dragger>
          </Card>
        </Col>
      </Row>

      {/* Uploaded Files Table */}
      <Row style={{ marginTop: 20 }}>
        <Col span={24}>
          <Card
            title={
              <Space>
                <Icon icon="solar:file-text-linear" width={24} />
                <span>{t("manualUpload.uploadedFiles", "Uploaded Files")}</span>
              </Space>
            }
            bordered={false}
          >
            <Table
              columns={columns}
              dataSource={uploadedFiles}
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showTotal: (total) => t("manualUpload.totalItems", `Total ${total} items`),
              }}
            />
          </Card>
        </Col>
      </Row>
    </Wrapper>
  );
}

export default ManualUpload;
