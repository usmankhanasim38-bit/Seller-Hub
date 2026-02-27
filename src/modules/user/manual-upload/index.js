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
  Modal,
  Select,
} from "antd";
import { Icon } from "@iconify/react/dist/iconify.js";
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import FileViewer from "./file-viewer";
import CompareViewer from "./compare-viewer";

const { Title, Text } = Typography;
const { Dragger } = Upload;
const { Option } = Select;

function ManualUpload({ userData }) {
  const { t } = useTranslation();
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [viewingFile, setViewingFile] = useState(null);
  // Compare Files modal state
  const [compareMode, setCompareMode] = useState(false);
  const [compareFile1, setCompareFile1] = useState(null);
  const [compareFile2, setCompareFile2] = useState(null);
  const [viewingComparison, setViewingComparison] = useState(null);

  // If viewing a file, show the file viewer
  if (viewingFile) {
    return <FileViewer fileData={viewingFile} onClose={() => setViewingFile(null)} />;
  }

  // If viewing comparison, show the comparison viewer
  if (viewingComparison) {
    return (
      <CompareViewer
        file1={viewingComparison.file1}
        file2={viewingComparison.file2}
        onClose={() => setViewingComparison(null)}
      />
    );
  }

  // Table columns
  const columns = [
    {
      title: t("manualUpload.fileName"),
      dataIndex: "fileName",
      key: "fileName",
      width: 250,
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
      title: t("manualUpload.fileSize"),
      dataIndex: "fileSize",
      key: "fileSize",
      width: 120,
    },
    {
      title: t("manualUpload.uploadDate"),
      dataIndex: "uploadDate",
      key: "uploadDate",
      width: 200,
    },
    {
      title: t("manualUpload.totalRecords"),
      dataIndex: "totalRecords",
      key: "totalRecords",
      align: "center",
      width: 150,
    },
    {
      title: t("manualUpload.actions"),
      key: "actions",
      width: 200,
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<Icon icon="solar:eye-linear" width={16} />}
            onClick={() => handleView(record)}
          >
            {t("manualUpload.view")}
          </Button>
          <Button
            type="link"
            size="small"
            danger
            icon={<Icon icon="solar:trash-bin-trash-linear" width={16} />}
            onClick={() => handleDelete(record.key)}
          >
            {t("manualUpload.delete")}
          </Button>
        </Space>
      ),
    },
  ];

  // Parse CSV file and return data using PapaParse
  const parseCSVFile = (file) => {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const dataRows = results.data;
          const columns = results.meta.fields || (dataRows.length > 0 ? Object.keys(dataRows[0]) : []);
          resolve({
            recordCount: dataRows.length,
            columns,
            data: dataRows,
          });
        },
        error: (error) => {
          reject(error);
        },
      });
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
    const isValidType = file.name.endsWith('.csv') || file.name.endsWith('.xlsx');
    if (!isValidType) {
      message.error(t("manualUpload.invalidFileType"));
      return false;
    }
    const isLt10M = file.size / 1024 / 1024 < 10;
    if (!isLt10M) {
      message.error(t("manualUpload.fileTooLarge"));
      return false;
    }
    try {
      let parseResult;
      if (file.name.endsWith('.csv')) {
        parseResult = await parseCSVFile(file);
      } else if (file.name.endsWith('.xlsx')) {
        parseResult = await parseXLSXFile(file);
      }
      const newFile = {
        key: Date.now() + Math.random(),
        fileName: file.name,
        fileSize: `${(file.size / 1024 / 1024).toFixed(2)} ${t('manualUpload.mb', 'MB')}`,
        uploadDate: new Date().toLocaleString(),
        totalRecords: parseResult.recordCount,
        columns: parseResult.columns,
        parsedData: parseResult.data,
      };
      setUploadedFiles(prev => [newFile, ...prev]);
      message.success(t("manualUpload.uploadSuccess", { fileName: file.name, recordCount: parseResult.recordCount }));
    } catch (error) {
      console.error('Error parsing file:', error);
      message.error(t("manualUpload.parseError"));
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
    message.success(t("manualUpload.deleteSuccess"));
  };

  // Upload props
  const uploadProps = {
    name: "file",
    multiple: true,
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
            {t("manualUpload.description")}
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
                <span>{t("manualUpload.uploadFile")}</span>
              </Space>
            }
            bordered={false}
          >
            <Dragger {...uploadProps}>
              <p className="ant-upload-drag-icon">
                <Icon icon="solar:cloud-upload-linear" width={48} color="#1890ff" />
              </p>
              <p className="ant-upload-text">
                {t("manualUpload.dragAndDrop")}
              </p>
              <p className="ant-upload-hint">
                {t("manualUpload.supportedFormats")}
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
                <span>{t("manualUpload.uploadedFiles")}</span>
              </Space>
            }
            extra={
              <Button
                type="primary"
                disabled={uploadedFiles.length < 2}
                onClick={() => setCompareMode(true)}
              >
                {t('manualUpload.compareFiles', 'Compare Files')}
              </Button>
            }
            bordered={false}
          >
            <Table
              columns={columns}
              dataSource={uploadedFiles}
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showTotal: (total) => t("manualUpload.totalItems", { total }),
              }}
              bordered
              sticky={true}
              scroll={{ x: "max-content" }}
              rowKey="key"
            />
          </Card>
        </Col>
      </Row>

      {/* Compare Files Modal */}
      <Modal
        title={t('manualUpload.compareFiles', 'Compare Files')}
        open={compareMode}
        onCancel={() => {
          setCompareMode(false);
          setCompareFile1(null);
          setCompareFile2(null);
        }}
        footer={null}
      >
        <div style={{ marginBottom: 16 }}>
          <span style={{ fontWeight: 500 }}>{t('manualUpload.selectFile1', 'Select first file')}</span>
          <Select
            style={{ width: '100%', marginTop: 8 }}
            placeholder={t('manualUpload.selectFile1', 'Select first file')}
            value={compareFile1}
            onChange={setCompareFile1}
            showSearch
            optionFilterProp="children"
          >
            {uploadedFiles.map(f => (
              <Option key={f.key} value={f.key}>{f.fileName}</Option>
            ))}
          </Select>
        </div>
        <div style={{ marginBottom: 16 }}>
          <span style={{ fontWeight: 500 }}>{t('manualUpload.selectFile2', 'Select second file')}</span>
          <Select
            style={{ width: '100%', marginTop: 8 }}
            placeholder={t('manualUpload.selectFile2', 'Select second file')}
            value={compareFile2}
            onChange={setCompareFile2}
            showSearch
            optionFilterProp="children"
          >
            {uploadedFiles
              .filter(f => f.key !== compareFile1)
              .map(f => (
                <Option key={f.key} value={f.key}>{f.fileName}</Option>
              ))}
          </Select>
        </div>
        <Button
          type="primary"
          block
          disabled={!compareFile1 || !compareFile2 || compareFile1 === compareFile2}
          onClick={async () => {
            const fileObj1 = uploadedFiles.find(f => f.key === compareFile1);
            const fileObj2 = uploadedFiles.find(f => f.key === compareFile2);
            if (!fileObj1 || !fileObj2) {
              message.error(t('manualUpload.filesNotFound', 'Selected files not found.'));
              return;
            }
            // Helper to re-parse file from File object if needed
            const getOriginalFile = (fileName) => {
              // Try to find the File object from the input element (if available in your real app, you may need to store it)
              // For now, just return null since we only have parsed data
              return null;
            };
           

            setViewingComparison({
              file1: fileObj1,
              file2: fileObj2
            });
            setCompareMode(false);
            message.success(t('manualUpload.comparisonStarted', 'Comparison started.'));
          }}
        >
          {t('manualUpload.compareNow', 'Compare Now')}
        </Button>
      </Modal>
    </Wrapper>
  );
}

export default ManualUpload;
