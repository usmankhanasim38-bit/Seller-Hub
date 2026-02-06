import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import {
  Row,
  Col,
  Card,
  Input,
  Select,
  InputNumber,
  Button,
  Upload,
  message,
  Form,
  Divider
} from "antd";
import { Wrapper } from "./style";
import { createGlobalStyle } from 'styled-components';

const GlobalSelectStyle = createGlobalStyle`
  .ant-select-dropdown {
    background-color: white !important;
  }
  
  .ant-select-item {
    background-color: white !important;
  }
  
  .ant-select-item-option {
    background-color: white !important;
  }
  
  .ant-select-item-option-selected:not(.ant-select-item-option-disabled) {
    background-color: white !important;
  }
  
  .ant-select-item-option-active:not(.ant-select-item-option-disabled) {
    background-color: white !important;
  }

  .ant-select-item:hover {
    background-color: white !important;
  }

  .ant-btn-primary span {
    font-size: 16px !important;
  }
`;

const { TextArea } = Input;
const { Option } = Select;
const { Dragger } = Upload;

// --- Styles to match Figma ---
const inputStyle = { 
  backgroundColor: "#F5F5F5", 
  border: "1px solid #E6E8EC",
  borderRadius: "6px"
};

// Select dropdowns need a specific style targeting the selector
const selectStyle = {
  width: '100%',
  backgroundColor: "#F5F5F5",
  borderRadius: "6px"
};

const cardStyle = { 
  height: "100%", // Ensures cards in the same row stretch to equal height
  borderRadius: "10px", 
  boxShadow: "0 2px 5px rgba(0,0,0,0.03)",
  border: "1px solid #f0f0f0"
};

const cardHeadStyle = {
  borderBottom: "1px solid #f0f0f0",
  padding: "0 24px",
  minHeight: "56px"
};

const titleStyle = {
  fontWeight: 700,
  fontSize: '16px',
  color: '#1a1a1a',
  display: 'flex',
  alignItems: 'center',
  gap: '8px'
};

function AddProduct({ userData }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleUploadChange = ({ fileList: newFileList }) => {
    setFileList(newFileList);
  };

  const handleDiscard = () => {
    navigate("/products");
  };

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      console.log("Form values:", values);
      message.success(t("products.addSuccess", "Product added successfully!"));
      navigate("/products");
    } catch (error) {
      message.error(t("products.addError", "Failed to add product"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Wrapper style={{ padding: "20px", margin: '0px' }}>
      <GlobalSelectStyle />
      <Form form={form} layout="vertical" onFinish={handleSubmit} style={{margin:'0px'}}>
        
        {/* --- Header Actions --- */}
        <Row gutter={[16, 16]} style={{ marginBottom: "8px" }}>
          <Col span={24}>
                <div>
                <h2 style={{ margin: 0, fontSize: "22px", fontWeight: 700, color: "#1a1a1a" }}>
                  {t("products.createNewProduct", "Create New Product")}
                </h2>
                <p style={{ margin: "4px 0 0", color: "#999", fontSize: "14px" }}>
                  {t("products.addProduct", "Add Product")}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <Button 
                  onClick={handleDiscard}
                  style={{ color: "#ff4d4f", borderColor: "#ff4d4f", height: "40px", padding: "0 24px" }}
                >
                  {t("buttons.discardChanges", "Discard Changes")}
                </Button>
                <Button
                  type="primary"
                  icon={
                    <svg width="18" height="18" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M5 2V5M5 8V5M5 5H8M5 5H2" stroke="white" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  }
                  onClick={() => form.submit()}
                  loading={loading}
                  style={{ backgroundColor: "#11263C", borderColor: "#11263C", height: "40px", padding: "0 24px" }}
                >
                  {t("products.addProduct", "Add Product")}
                </Button>
              </div>
          </Col>
        </Row>

        {/* --- TOP ROW: General Info & Product Image (Equal Width) --- */}
        <Row gutter={[12, 12]} style={{ marginBottom: "12px" }}>
          {/* General Information */}
          <Col xs={24} xl={16}>
            <Card
              title={<span style={titleStyle}>
                <svg width="16" height="16" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" clipRule="evenodd" d="M6.68618 9.53472H2.73081C1.2779 9.53472 0.163287 9.00994 0.47989 6.89781L0.848537 4.03537C1.0437 2.98147 1.71594 2.57812 2.30578 2.57812H7.12855C7.72706 2.57812 8.36027 3.01183 8.5858 4.03537L8.95444 6.89781C9.22334 8.7714 8.13908 9.53472 6.68618 9.53472Z" stroke="#130F26" strokeWidth="0.852877" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M6.75127 2.47385C6.75127 1.34328 5.83476 0.426776 4.70419 0.426776V0.426776C4.15977 0.424469 3.63686 0.639124 3.25108 1.02328C2.8653 1.40743 2.64843 1.92943 2.64844 2.47385H2.64844" stroke="#130F26" strokeWidth="0.852877" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M6.10855 4.60748H6.08687" stroke="#130F26" strokeWidth="0.852877" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M3.34586 4.60748H3.32417" stroke="#130F26" strokeWidth="0.852877" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {" "}{t("products.generalInformation", "General Information")}
              </span>}
              bordered={false}
              style={cardStyle}
              headStyle={cardHeadStyle}
            >
              <Row gutter={10}>
                <Col span={12}>
                  <Form.Item label={t("products.englishName", "English Name")} name="name_en" rules={[{ required: true }]} style={{marginBottom: '8px'}}>
                    <Input style={inputStyle} placeholder={t("products.englishName", "English Name")} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label={t("products.arabicName", "Arabic Name")} name="name_ar" style={{marginBottom: '8px'}}>
                    <Input style={inputStyle} placeholder={t("products.arabicName", "Arabic Name")} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label={t("products.shortEnglishDescription", "Short English Description")} name="short_description_en" style={{marginBottom: '8px'}}>
                    <Input style={inputStyle} placeholder={t("products.shortEnglishDescription", "Short English Description")} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label={t("products.shortArabicDescription", "Short Arabic Description")} name="short_description_ar" style={{marginBottom: '8px'}}>
                    <Input style={inputStyle} placeholder={t("products.shortArabicDescription", "Short Arabic Description")} />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item label={t("products.englishDescription", "English Description")} name="description_en" style={{marginBottom: '8px'}}>
                    <TextArea rows={4} style={inputStyle} placeholder={t("products.englishDescription", "English Description")} />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item label={t("products.arabicDescription", "Arabic Description")} name="description_ar" style={{marginBottom: '8px'}}>
                    <TextArea rows={4} style={inputStyle} placeholder={t("products.arabicDescription", "Arabic Description")} />
                  </Form.Item>
                </Col>
                {/* Brand & Category Row */}
                <Col span={12}>
                   <Form.Item label={t("products.brand", "Brand")} name="brand" style={{marginBottom: '8px'}}>
                     <Select style={selectStyle} placeholder={t("products.brand", "Brand")}><Option value="1">Brand A</Option></Select>
                   </Form.Item>
                </Col>
                <Col span={12}>
                   <Form.Item label={t("products.category", "Category")} name="category" style={{marginBottom: '8px'}}>
                     <Select style={selectStyle} placeholder={t("products.category", "Category")}><Option value="1">Category A</Option></Select>
                   </Form.Item>
                </Col>
                {/* Brand & Category Row */}
                <Col span={12}>
                   <Form.Item label={t("products.producttype", "Product Type")} name="product_type" style={{marginBottom: '8px'}}>
                     <Select style={selectStyle} placeholder={t("products.producttype", "Product Type")}><Option value="1">Type A</Option></Select>
                   </Form.Item>
                </Col>
                <Col span={12}>
                   <Form.Item label={t("products.status", "Status")} name="status " style={{marginBottom: '8px'}}>
                     <Select style={selectStyle} placeholder={t("products.status", "Status")}><Option value="1">Status A</Option></Select>
                   </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>

          {/* Product Image */}
          <Col xs={24} xl={8}>
            <Card
              title={<span style={titleStyle}>
                <svg width="16" height="16" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M4.5 5.5V8.5L5.5 7.5" stroke="#292D32" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M4.5 8.5L3.5 7.5" stroke="#292D32" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M11 5V7.5C11 10 10 11 7.5 11H4.5C2 11 1 10 1 7.5V4.5C1 2 2 1 4.5 1H7" stroke="#292D32" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M11 5H9C7.5 5 7 4.5 7 3V1L11 5Z" stroke="#292D32" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {" "}{t("products.productImage", "Product Image")}
              </span>}
              bordered={false}
              style={cardStyle}
              headStyle={cardHeadStyle}
            >
              <Dragger
                style={{ 
                  padding: '122px 0', 
                  background: '#fff', 
                  border: '2px dashed #d9d9d9',
                  borderRadius: '8px',
                  marginBottom: '24px'
                }}
                fileList={fileList}
                onChange={handleUploadChange}
                showUploadList={false}
                beforeUpload={() => false}
              >
                <p style={{ fontSize: '16px', color: '#666', margin: '0 0 8px' }}>
                  {t("products.dragAndDrop", "Drag and Drop here")}
                </p>
                <p style={{ margin: "4px 0", color: "#999" }}>Or</p>
                <p style={{ color: '#11263C', fontWeight: 600, marginTop: '8px', cursor: 'pointer', textDecoration: 'underline', fontSize: '16px', color: '#118AB2' }}>
                  {t("products.browse", "Browse")}
                </p>
              </Dragger>
              
              <Row gutter={[12, 12]} style={{ marginTop: 'auto' }}>
                 {[1,2,3,4].map(i => (
                    <Col span={6} key={i}>
                       <div style={{ width: '100%', aspectRatio: '1/1', background: '#E8E8E8', borderRadius: '6px' }} />
                    </Col>
                 ))}
              </Row>
              <Button type="primary" block style={{fontSize: '16px !important', marginTop: '24px', backgroundColor: "#083B4C", height: '42px', fontWeight: 600 }}>
                {t("products.uploadNow", "Upload Now")}
              </Button>
            </Card>
          </Col>
        </Row>

        {/* --- GRID SECTION (3 Columns) --- */}
        <Row gutter={[12, 12]}>
          
          {/* 1. Identifiers */}
          <Col xs={24} lg={8}>
            <Card
              title={<span style={titleStyle}>
                <svg width="16" height="16" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9.89532 7.46516C8.86532 8.49016 7.39032 8.80516 6.09532 8.40016L3.74032 10.7502C3.57032 10.9252 3.23532 11.0302 2.99532 10.9952L1.90532 10.8452C1.54532 10.7952 1.21032 10.4552 1.15532 10.0952L1.00532 9.00516C0.970317 8.76516 1.08532 8.43016 1.25032 8.26016L3.60032 5.91016C3.20032 4.61016 3.51032 3.13516 4.54032 2.11016C6.01532 0.635156 8.41032 0.635156 9.89032 2.11016C11.3703 3.58516 11.3703 5.99016 9.89532 7.46516Z" stroke="#292D32" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M3.44531 8.74512L4.59531 9.89512" stroke="#292D32" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M7.25 5.5C7.66421 5.5 8 5.16421 8 4.75C8 4.33579 7.66421 4 7.25 4C6.83579 4 6.5 4.33579 6.5 4.75C6.5 5.16421 6.83579 5.5 7.25 5.5Z" stroke="#292D32" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {" "}{t("products.identifiers", "Identifiers")}
              </span>}
              bordered={false}
              style={cardStyle}
              headStyle={cardHeadStyle}
            >
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item label={t("products.minOrderQty", "Mix Order Quantity")} name="mix_order_qty">
                    <Select placeholder="0" style={selectStyle} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label={t("products.maxOrderQty", "Max Order Quantity")} name="max_order_qty">
                    <Input style={inputStyle} placeholder="0" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label={t("products.sku", "SKU")} name="sku">
                    <Input style={inputStyle} placeholder={t("products.sku", "SKU")} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label={t("products.upc", "UPC")} name="upc">
                    <Input style={inputStyle} placeholder={t("products.upc", "UPC")} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label={t("products.downloadable", "Downloadable")} name="downloadable">
                    <Select placeholder={t("common.select", "Select")} style={selectStyle} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label={t("products.virtual", "Virtual")} name="virtual">
                    <Select placeholder={t("common.select", "Select")} style={selectStyle} />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>

          {/* 2. Inventory */}
          <Col xs={24} lg={8}>
            <Card
              title={<span style={titleStyle}>
                <svg width="16" height="16" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9.75 5.11035V9.50035C9.75 10.5004 9.5 11.0004 8.25 11.0004H3.75C2.5 11.0004 2.25 10.5004 2.25 9.50035V5.11035" stroke="#030F1B" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M2.5 1H9.5C10.5 1 11 1.5 11 2.5V3.5C11 4.5 10.5 5 9.5 5H2.5C1.5 5 1 4.5 1 3.5V2.5C1 1.5 1.5 1 2.5 1Z" stroke="#030F1B" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M5.08984 7H6.90984" stroke="#030F1B" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {" "}{t("products.inventory", "Inventory")}
              </span>}
              bordered={false}
              style={cardStyle}
              headStyle={cardHeadStyle}
            >
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item label={t("products.quantity", "Quantity")} name="quantity">
                    <Input style={inputStyle} placeholder="0" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label={t("products.reservedQty", "Reserved Quantity")} name="reserved_qty">
                    <Input style={inputStyle} placeholder="0" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label={t("products.lowStockThreshold", "Low Stock Threshold")} name="low_stock">
                    <Input style={inputStyle} placeholder="0" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label={t("products.allowBackOrder", "Allow BackOrder")} name="allow_backorder">
                    <Select placeholder={t("common.select", "Select")} style={selectStyle} />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item label={t("products.location", "Location")} name="location">
                    <Select placeholder={t("products.location", "Location")} style={selectStyle} />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>

          {/* 3. Price */}
          <Col xs={24} lg={8}>
            <Card
              title={<span style={titleStyle}>
                <svg width="16" height="16" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M4.33594 7.16492C4.33594 7.80992 4.83094 8.32992 5.44594 8.32992H6.70094C7.23594 8.32992 7.67094 7.87492 7.67094 7.31492C7.67094 6.70492 7.40594 6.48992 7.01094 6.34992L4.99594 5.64992C4.60094 5.50992 4.33594 5.29492 4.33594 4.68492C4.33594 4.12492 4.77094 3.66992 5.30594 3.66992H6.56094C7.17594 3.66992 7.67094 4.18992 7.67094 4.83492" stroke="#030F1B" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M6 3V9" stroke="#030F1B" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M7.5 11H4.5C2 11 1 10 1 7.5V4.5C1 2 2 1 4.5 1H7.5C10 1 11 2 11 4.5V7.5C11 10 10 11 7.5 11Z" stroke="#030F1B" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {" "}{t("products.price", "Price")}
              </span>}
              bordered={false}
              style={cardStyle}
              headStyle={cardHeadStyle}
            >
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item label={t("products.price", "Price")} name="price">
                    <Input style={inputStyle} placeholder="0.00" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label={t("products.cost", "Cost")} name="cost">
                    <Input style={inputStyle} placeholder="0.00" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label={t("products.compareAtPrice", "Compare at Price")} name="compare_price">
                    <Input style={inputStyle} placeholder="0.00" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label={t("products.currency", "Currency")} name="currency">
                    <Select placeholder={t("common.select", "Select")} style={selectStyle} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label={t("products.taxable", "Taxable")} name="taxable">
                    <Select placeholder={t("common.select", "Select")} style={selectStyle} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label={t("products.status", "Status")} name="price_status">
                    <Select placeholder={t("products.status", "Status")} style={selectStyle} />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>

          {/* 4. Weight & Dimensions */}
          <Col xs={24} lg={8}>
            <Card
              title={<span style={titleStyle}>
                <svg width="16" height="16" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1.58496 3.71973L5.99995 6.27472L10.3849 3.73471" stroke="#292D32" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M6 10.8045V6.26953" stroke="#292D32" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M4.9653 1.24L2.2953 2.72502C1.6903 3.06002 1.19531 3.90001 1.19531 4.59001V7.41502C1.19531 8.10502 1.6903 8.94501 2.2953 9.28001L4.9653 10.765C5.5353 11.08 6.4703 11.08 7.0403 10.765L9.71031 9.28001C10.3153 8.94501 10.8103 8.10502 10.8103 7.41502V4.59001C10.8103 3.90001 10.3153 3.06002 9.71031 2.72502L7.0403 1.24C6.4653 0.92 5.5353 0.92 4.9653 1.24Z" stroke="#292D32" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M8.49988 6.61981V4.78983L3.75488 2.0498" stroke="#292D32" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {" "}{t("products.weightAndDimensions", "Weight & Dimensions")}
              </span>}
              bordered={false}
              style={cardStyle}
              headStyle={cardHeadStyle}
            >
              {/* Row 1: Weight | Unit | Requires Shipping */}
              <Row gutter={10}>
                <Col span={10}>
                  <Form.Item label={t("products.weight", "Weight")} name="weight">
                    <Input style={inputStyle} placeholder="0.0" />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item label={t("products.unit", "Unit")} name="weight_unit">
                    <Select placeholder={t("products.unit", "Unit")} style={selectStyle} />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label={t("products.requiresShipping", "Requires Shipping")} name="req_shipping">
                    <Select placeholder={t("common.select", "Select")} style={selectStyle} />
                  </Form.Item>
                </Col>
              </Row>
              
              {/* Row 2: Length | Width | Height | Unit */}
              <Row gutter={10}>
                <Col span={6}>
                  <Form.Item label={t("products.length", "Length")} name="length">
                    <Input style={inputStyle} placeholder="0.0" />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item label={t("products.width", "Width")} name="width">
                    <Input style={inputStyle} placeholder="0.0" />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item label={t("products.height", "Height")} name="height">
                    <Input style={inputStyle} placeholder="0.0" />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item label={t("products.unit", "Unit")} name="dim_unit">
                    <Select placeholder={t("products.unit", "Unit")} style={selectStyle} />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>

          {/* 5. Meta Data */}
          <Col xs={24} lg={8}>
            <Card
              title={<span style={titleStyle}>
                <svg width="16" height="16" viewBox="0 0 11 11" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M5.5 7.5V5.5M5.5 3.5H5.505M10.5 5.5C10.5 8.26142 8.26142 10.5 5.5 10.5C2.73858 10.5 0.5 8.26142 0.5 5.5C0.5 2.73858 2.73858 0.5 5.5 0.5C8.26142 0.5 10.5 2.73858 10.5 5.5Z" stroke="#1E1E1E" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {" "}{t("products.metaData", "Meta Data")}
              </span>}
              bordered={false}
              style={cardStyle}
              headStyle={cardHeadStyle}
            >
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item label={t("products.metaTitle", "Title")} name="meta_title">
                    <Input style={inputStyle} placeholder={t("products.metaTitle", "Title")} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label={t("products.metaKeywords", "Key words")} name="meta_keywords">
                    <Input style={inputStyle} placeholder={t("products.metaKeywords", "Key words")} />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item label={t("products.metaDescription", "Description")} name="meta_desc">
                    <Input style={inputStyle} placeholder={t("products.metaDescription", "Description")} />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>

          {/* 6. Variation */}
        <Col xs={24} lg={8}>
  <Card
    title={
      <span style={titleStyle}>
        <svg width="16" height="16" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M9 3.5V8.5C9 8.81 8.99 9.085 8.955 9.33C8.81 10.645 8.19 11 6.5 11H5.5C3.81 11 3.19 10.645 3.045 9.33C3.01 9.085 3 8.81 3 8.5V3.5C3 3.19 3.01 2.915 3.045 2.67C3.19 1.355 3.81 1 5.5 1H6.5C8.19 1 8.81 1.355 8.955 2.67C8.99 2.915 9 3.19 9 3.5Z" stroke="#292D32" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M3 8.50004C3 8.81004 3.01 9.08504 3.045 9.33004C2.975 9.33504 2.91 9.33504 2.835 9.33504H2.665C1.335 9.33504 1 9.00004 1 7.66504V4.33504C1 3.00004 1.335 2.66504 2.665 2.66504H2.835C2.91 2.66504 2.975 2.66504 3.045 2.67004C3.01 2.91504 3 3.19004 3 3.50004V8.50004Z" stroke="#292D32" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M11.0001 4.33504V7.66504C11.0001 9.00004 10.6651 9.33504 9.33508 9.33504H9.16508C9.09008 9.33504 9.02508 9.33504 8.95508 9.33004C8.99008 9.08504 9.00008 8.81004 9.00008 8.50004V3.50004C9.00008 3.19004 8.99008 2.91504 8.95508 2.67004C9.02508 2.66504 9.09008 2.66504 9.16508 2.66504H9.33508C10.6651 2.66504 11.0001 3.00004 11.0001 4.33504Z" stroke="#292D32" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        {" "}{t("products.variation", "Variation")}
      </span>
    }
    extra={
      <svg width="16" height="16" viewBox="0 0 9 9" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ cursor: 'pointer' }}>
        <path d="M4.5 0.5V4.5M4.5 8.5V4.5M4.5 4.5H8.5M4.5 4.5H0.5" stroke="#030F1B" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    }
    bordered={false}
    style={cardStyle}
    headStyle={cardHeadStyle}
    bodyStyle={{ padding: 0 }}
  >
    {/* Variation Rows */}
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {[1, 2, 3].map((_, index, arr) => (
        <div 
          key={index} 
          style={{ 
            display: 'flex', 
            borderBottom: index === arr.length - 1 ? 'none' : '1px solid #f0f0f0',
            alignItems: 'center' 
          }}
        >
          <div style={{ 
            flex: 1, 
            padding: '20px 24px', 
            borderRight: '1px solid #f0f0f0',
            backgroundColor: '#FAFAFA',   
          }}>
            {t("products.variationName", "Name")}
          </div>
          <div style={{ 
            flex: 1, 
            padding: '20px 24px', 
            color: '#999' 
          }}>
            {t("products.variationValue", "Value")}
          </div>
        </div>
      ))}
    </div>
  </Card>
</Col>

        </Row>
      </Form>
    </Wrapper>
  );
}

export default AddProduct;