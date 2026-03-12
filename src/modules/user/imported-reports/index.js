import React, { useState, useEffect } from "react";
import { Row, Col, message, Modal } from "antd";
import { useTranslation } from "react-i18next";
import { Wrapper } from "./style";
import FilterSection from "./components/FilterSection";
import StatsSection from "./components/StatsSection";
import ExportFilesTable from "./components/ExportFilesTable";
import { MakeApiCall } from "../../../apis";

function ImportedReports({ userData }) {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';

  // State for filters
  const [filters, setFilters] = useState({
    search: "",
    dateRange: null,
    fileType: undefined,
    status: undefined,
  });

  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState([
    { id: "pending", value: "0" },
    { id: "in_progress", value: "0" },
    { id: "completed", value: "0" },
    { id: "failed", value: "0" }
  ]);
  const [exportFiles, setExportFiles] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortField, setSortField] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);

  // Handle filter changes and reset to page 1
  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  // Transform API data to table format
  const transformApiData = (items) => {
    return items.map(item => {
      const totalRecords = item.stats?.total_rows || 0;
      const successful = item.stats?.success_count || 0;
      const failed = item.stats?.failed_count || 0;

      // Format date from timestamp
      const date = new Date(item.created_at * 1000);
      const formattedDate = date.toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      });

      // Map processing_status to our status values
      let status = item.processing_status;
      if (status === 'processing') status = 'in_progress';
      if (status === 'validation_failed' || status === 'error') status = 'failed';

      return {
        id: item.id,
        fileName: item.filename,
        fileType: item.report_type === 'order' ? 'Order Reports' : 
                 item.report_type === 'sales' ? 'Sales Reports' : 'Catalog',
        fileSize: item.file_size || "0.00 MB",
        createdAt: formattedDate,
        totalRecords: totalRecords,
        successful: successful,
        failed: failed,
        status: status,
        downloadUrl: item.download_url,
        marketplace: item.marketplace,
        sellerId: item.seller_id
      };
    });
  };

  // Fetch data from API
  const fetchImportedReports = async () => {
    if (!userData?.token) return;
    
    setLoading(true);
    // Clear data during loading to prevent pagination glitch
    setExportFiles([]);
    
    try {
      const params = new URLSearchParams({
        direction: 'import',
        limit: pageSize,
        offset: (currentPage - 1) * pageSize,
      });

      // Add filters
      if (filters.search) {
        params.append('search', filters.search);
      }
      
      if (filters.status) {
        // Map our status values to API status values
        let apiStatus = filters.status;
        if (apiStatus === 'in_progress') apiStatus = 'processing';
        params.append('status', apiStatus);
      }

      // Add file type filter
      if (filters.fileType) {
        // Map UI filter values to API values
        let apiFileType = filters.fileType;
        if (apiFileType === 'order_reports') apiFileType = 'order';
        if (apiFileType === 'sales_reports') apiFileType = 'sales';
        if (apiFileType === 'catalog') apiFileType = 'catalog';
        params.append('file_type', apiFileType);
      }

      // Add date range filters (timestamps in seconds)
      if (filters.dateRange && filters.dateRange.length === 2) {
        const startDate = Math.floor(filters.dateRange[0].valueOf() / 1000);
        const endDate = Math.floor(filters.dateRange[1].valueOf() / 1000);
        params.append('start_date', startDate);
        params.append('end_date', endDate);
      }

      // Add sorting parameters
      if (sortField && sortOrder) {
        // Map UI field names to API field names
        let apiSortField = sortField;
        if (sortField === 'createdAt') apiSortField = 'created_at';
        if (sortField === 'status') apiSortField = 'processing_status';
        
        // Construct sort parameter: field for ASC, -field for DESC
        const sortParam = sortOrder === 'ascend' ? apiSortField : `-${apiSortField}`;
        params.append('sort', sortParam);
      }

      const response = await MakeApiCall(
        `import-mappings/list?${params.toString()}`,
        "get",
        null,
        true,
        {},
        userData?.token
      );

      if (response?.status === true && response?.data) {
        // Transform and set data
        const transformedData = transformApiData(response.data.items || []);
        
        setExportFiles(transformedData);
        setTotalCount(response.data.total || 0);

        // Update stats from summary
        if (response.data.summary) {
          setStats([
            { id: "pending", value: response.data.summary.pending?.toString() || "0" },
            { id: "in_progress", value: response.data.summary.in_progress?.toString() || "0" },
            { id: "completed", value: response.data.summary.completed?.toString() || "0" },
            { id: "failed", value: response.data.summary.failed?.toString() || "0" }
          ]);
        }
      } else {
        setExportFiles([]);
        setTotalCount(0);
      }
    } catch (error) {
      console.error('Error fetching imported reports:', error);
      message.error(t('importedReports.messages.fetchError'));
      setExportFiles([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data when component mounts or filters/pagination changes
  useEffect(() => {
    if (userData?.token) {
      fetchImportedReports();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userData?.token, currentPage, pageSize, filters, sortField, sortOrder]);

  const handleDownload = (record) => {
    if (record.downloadUrl) {
      window.open(record.downloadUrl, '_blank');
      message.success(t('importedReports.messages.downloadStarted', { fileName: record.fileName }));
    } else {
      message.error(t('importedReports.messages.downloadError'));
    }
  };

  const handleDelete = async (record) => {
    Modal.confirm({
      title: t('importedReports.messages.deleteTitle', 'Delete File'),
      content: t('importedReports.messages.deleteConfirm', { fileName: record.fileName }),
      okText: t('buttons.delete', 'Delete'),
      cancelText: t('buttons.cancel', 'Cancel'),
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          const response = await MakeApiCall(
            `import-mappings/${record.id}`,
            "delete",
            null,
            true,
            {},
            userData?.token
          );

          if (response?.status === true) {
            message.success(t('importedReports.messages.deleteSuccess'));
            fetchImportedReports(); // Refresh the list
          } else {
            // Show the specific error message from the API
            const errorMessage = response?.message || t('importedReports.messages.deleteError');
            message.error(errorMessage);
          }
        } catch (error) {
          console.error('Error deleting file:', error);
          const errorMessage = error?.response?.data?.message || t('importedReports.messages.deleteError');
          message.error(errorMessage);
        }
      }
    });
  };

  return (
    <Wrapper isRTL={isRTL}>
      {/* Filters Section */}
      <Row>
        <Col span={24}>
          <FilterSection 
            filters={filters}
            setFilters={handleFilterChange}
          />
        </Col>
      </Row>

      {/* Stats Section */}
      <Row style={{ marginTop: '16px' }}>
        <Col span={24}>
          <StatsSection stats={stats} />
        </Col>
      </Row>

      {/* Table Section */}
      <Row>
        <Col span={24}>
          <ExportFilesTable 
            dataSource={exportFiles}
            loading={loading}
            currentPage={currentPage}
            pageSize={pageSize}
            totalCount={totalCount}
            setCurrentPage={setCurrentPage}
            setPageSize={setPageSize}
            sortField={sortField}
            sortOrder={sortOrder}
            setSortField={setSortField}
            setSortOrder={setSortOrder}
            onDownload={handleDownload}
            onDelete={handleDelete}
          />
        </Col>
      </Row>
    </Wrapper>
  );
}

export default ImportedReports;
