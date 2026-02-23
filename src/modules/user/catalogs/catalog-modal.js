import { Button, Form, Input, Modal, Row, Col, Select, Space } from "antd";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import amazonIcon from "../../../components/icons/amazon.svg";
import noonIcon from "../../../components/icons/noon.svg";
import sallaIcon from "../../../components/icons/salla.svg";
import zidIcon from "../../../components/icons/zid.svg";
import trendyolIcon from "../../../components/icons/trendyol.svg";

const { Option } = Select;
const { TextArea } = Input;

const CatalogModal = ({
  visible,
  onCancel,
  onSubmit,
  data,
  marketplaceOptions = [],
  platformLogos = {},
}) => {
  const { t, i18n } = useTranslation();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const language = useSelector((state) => state.language);
  const isRTL = i18n.language === "ar";

  // Icon map for marketplace logos
  const localIconMap = {
    amazon: amazonIcon,
    noon: noonIcon,
    salla: sallaIcon,
    zid: zidIcon,
    trendyol: trendyolIcon,
  };

  // Helper function to get marketplace icon
  const getMarketplaceIcon = (platformName) => {
    if (!platformName || typeof platformName !== 'string') {
      return null;
    }
    const normalizedName = platformName.toLowerCase();
    
    // First try API logo
    if (platformLogos[normalizedName]) {
      return platformLogos[normalizedName];
    }
    
    // Fallback to local SVG
    return localIconMap[normalizedName] || null;
  };

  // Helper function to get localized name
  const getLocalizedName = (item) => {
    if (isRTL) {
      return item.name_ar || item.display_name || item.name;
    }
    return item.display_name || item.name;
  };

  useEffect(() => {
    if (visible) {
      setLoading(false);
      form.resetFields();
      if (data?.id) {
        // Edit mode - populate form with existing data
        form.setFieldsValue({
          name_en: data?.name_en || data?.name,
          name_ar: data?.name_ar,
          description_en: data?.description_en || data?.description,
          description_ar: data?.description_ar,
          platform_id: data?.platform_id,
        });
      }
    } else {
      setLoading(false);
    }
  }, [visible, form, data, marketplaceOptions]);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      
      // Prepare data for API
      const submitData = {
        name_en: values.name_en,
        name_ar: values.name_ar,
        name: values.name_en, // name same as name_en
        description_en: values.description_en,
        description_ar: values.description_ar,
        description: values.description_en, // description same as description_en
        platform_id: values.platform_id,
      };
      
      await onSubmit(submitData);
    } catch (info) {
      console.log("Validation Failed:", info);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={visible}
      title={
        data
          ? t("catalogModal.editCatalog", "Edit Catalog")
          : t("catalogModal.createNewCatalog", "Create New Catalog")
      }
      onCancel={onCancel}
      width={700}
      direction={isRTL ? "rtl" : "ltr"}
      footer={[
        <Button key="back" onClick={onCancel}>
          {t("buttons.cancel", "Cancel")}
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={loading}
          onClick={handleOk}
          style={{ marginInlineStart: 8 }}
        >
          {data
            ? t("catalogModal.update", "Update")
            : t("buttons.submit", "Submit")}
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical" name="catalogForm" style={{ direction: isRTL ? "rtl" : "ltr" }}>
        {/* Required Fields - Name */}
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="name_en"
              label={t("catalogModal.nameEn", "Catalog Name (English)")}
              rules={[
                {
                  required: true,
                  message: t(
                    "catalogModal.nameEnRequired",
                    "Please input catalog name in English!"
                  ),
                },
                {
                  max: 255,
                  message: t(
                    "catalogModal.nameMaxLength",
                    "Name cannot exceed 255 characters!"
                  ),
                },
                {
                  pattern: /^[A-Za-z0-9\-_.'()&\s]+$/,
                  message: t(
                    "catalogModal.namePattern",
                    "Only English letters, numbers, and - _ . ' ( ) & are allowed!"
                  ),
                },
              ]}
            >
              <Input
                placeholder={t(
                  "catalogModal.nameEnPlaceholder",
                  "Enter catalog name in English"
                )}
                size="large"
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="name_ar"
              label={t("catalogModal.nameAr", "Catalog Name (Arabic)")}
              rules={[
                {
                  required: true,
                  message: t(
                    "catalogModal.nameArRequired",
                    "Please input catalog name in Arabic!"
                  ),
                },
                {
                  max: 255,
                  message: t(
                    "catalogModal.nameArMaxLength",
                    "Name cannot exceed 255 characters!"
                  ),
                },
                {
                  pattern: /^[\u0600-\u06FF0-9\-_.'()&\s]+$/,
                  message: t(
                    "catalogModal.nameArPattern",
                    "Only Arabic letters, numbers, and - _ . ' ( ) & are allowed!"
                  ),
                },
              ]}
            >
              <Input
                placeholder={t(
                  "catalogModal.nameArPlaceholder",
                  "Enter catalog name in Arabic"
                )}
                size="large"
                dir={isRTL ? "rtl" : "ltr"}
              />
            </Form.Item>
          </Col>
        </Row>

        {/* Description Fields */}
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="description_en"
              label={t("catalogModal.descriptionEn", "Description (English)")}
              rules={[
                {
                  pattern: /^[A-Za-z0-9\-_.'()&\s,!?@#$%*+=/\n]+$/,
                  message: t(
                    "catalogModal.descriptionPattern",
                    "Description should contain English characters only!"
                  ),
                },
              ]}
            >
              <TextArea
                rows={3}
                placeholder={t(
                  "catalogModal.descriptionEnPlaceholder",
                  "Enter description in English"
                )}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="description_ar"
              label={t("catalogModal.descriptionAr", "Description (Arabic)")}
              rules={[
                {
                  pattern: /^[\u0600-\u06FF0-9\-_.'()&\s,!?@#$%*+=/\n]+$/,
                  message: t(
                    "catalogModal.descriptionArPattern",
                    "Description should contain Arabic characters only!"
                  ),
                },
              ]}
            >
              <TextArea
                rows={3}
                placeholder={t(
                  "catalogModal.descriptionArPlaceholder",
                  "Enter description in Arabic"
                )}
                dir={isRTL ? "rtl" : "ltr"}
              />
            </Form.Item>
          </Col>
        </Row>

        {/* Marketplace Dropdown - Required */}
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item
              name="platform_id"
              label={t("catalogModal.marketplace", "Marketplace")}
              rules={[
                {
                  required: true,
                  message: t(
                    "catalogModal.marketplaceRequired",
                    "Please select a marketplace!"
                  ),
                },
              ]}
            >
              {data?.id ? (
                // Edit mode - show static display with icon and name using platformRef from data
                <div style={{ 
                  padding: '7px 11px', 
                  border: '1px solid #d9d9d9', 
                  borderRadius: '6px',
                  backgroundColor: '#f5f5f5',
                  minHeight: '40px',
                  display: 'flex',
                  alignItems: 'center'
                }}>
                  {(() => {
                    const platformRef = data.platformRef;
                    if (!platformRef) return <span>-</span>;
                    
                    const platformName = isRTL 
                      ? (platformRef.name_ar || platformRef.display_name || platformRef.name)
                      : (platformRef.display_name || platformRef.name);
                    const iconSrc = platformRef.logo_url || platformRef.icon_url;
                    
                    return (
                      <Space align="center">
                        {iconSrc && (
                          <img 
                            src={iconSrc} 
                            alt={platformName} 
                            style={{ width: 30, height: 24, objectFit: 'contain' }} 
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                        )}
                        <span>{platformName}</span>
                      </Space>
                    );
                  })()}
                </div>
              ) : (
                // Create mode - show dropdown
                <Select
                  placeholder={t("catalogModal.selectMarketplace", "Select a marketplace")}
                  size="large"
                  showSearch
                  optionFilterProp="children"
                >
                  {marketplaceOptions.map((marketplace) => {
                    const platformName = getLocalizedName(marketplace);
                    const iconSrc = marketplace.logo_url || marketplace.icon_url || getMarketplaceIcon(marketplace.name || marketplace.display_name);
                    return (
                      <Option key={marketplace.id} value={marketplace.id}>
                        <Space align="center">
                          {iconSrc && (
                            <img 
                              src={iconSrc} 
                              alt={platformName} 
                              style={{ width: 30, height: 24, objectFit: 'contain' }} 
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                            />
                          )}
                          <span>{platformName}</span>
                        </Space>
                      </Option>
                    );
                  })}
                </Select>
              )}
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};

export default CatalogModal;
