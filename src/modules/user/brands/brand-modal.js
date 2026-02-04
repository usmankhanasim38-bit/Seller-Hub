import { Button, Form, Input, Modal, Row, Col, Select } from "antd";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

const { Option } = Select;
const { TextArea } = Input;

const BrandModal = ({
  visible,
  onCancel,
  onSubmit,
  data,
  platformOptions = [],
  marketplaceOptions = [],
}) => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const language = useSelector((state) => state.language);
  const isRTL = language === "ar";

  useEffect(() => {
    if (visible) {
      setLoading(false);
      form.resetFields();
      if (data?.id) {
        // Edit mode - populate form with existing data
        form.setFieldsValue({
          name: data?.name,
          name_ar: data?.name_ar,
          slug: data?.slug,
          description: data?.description,
          description_ar: data?.description_ar,
          logo_url: data?.logo_url,
          website_url: data?.website_url,
          platform: data?.platform?.name || data?.platform,
          platform_brand_id: data?.platform_brand_id,
          marketplace: data?.marketplace?.name || data?.marketplace,
          marketplace_id: data?.marketplace_id,
        });
      }
    } else {
      // Reset loading when modal closes
      setLoading(false);
    }
  }, [visible, form, data]);

  const handleOk = () => {
    form
      .validateFields()
      .then((values) => {
        setLoading(true);
        onSubmit(values);
      })
      .catch((info) => {
        console.log("Validation Failed:", info);
      });
  };

  // Auto-generate slug from name
  const handleNameChange = (e) => {
    const name = e.target.value;
    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "") // Remove special characters except spaces and hyphens
      .replace(/\s+/g, "-") // Replace spaces with hyphens
      .replace(/-+/g, "-") // Replace multiple hyphens with single hyphen
      .replace(/(^-|-$)/g, ""); // Remove leading/trailing hyphens
    form.setFieldsValue({ slug });
  };

  return (
    <Modal
      open={visible}
      title={
        data
          ? t("brandModal.editBrand", "Edit Brand")
          : t("brandModal.createNewBrand", "Create New Brand")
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
            ? t("brandModal.update", "Update")
            : t("buttons.submit", "Submit")}
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical" name="brandForm"  style={{ direction: isRTL ? "rtl" : "ltr" }}>
        {/* Required Fields */}
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="name"
              label={t("brandModal.name", "Brand Name (English)")}
              rules={[
                {
                  required: true,
                  message: t(
                    "brandModal.nameRequired",
                    "Please input brand name!"
                  ),
                },
                {
                  max: 255,
                  message: t(
                    "brandModal.nameMaxLength",
                    "Name cannot exceed 255 characters!"
                  ),
                },
                {
                  pattern: /^[A-Za-z0-9\-_.'()&\s]+$/,
                  message: t(
                    "brandModal.namePattern",
                    "Only English letters, numbers, and - _ . ' ( ) & are allowed!"
                  ),
                },
              ]}
            >
              <Input
                placeholder={t(
                  "brandModal.namePlaceholder",
                  "Enter brand name in English"
                )}
                size="large"
                onChange={handleNameChange}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="name_ar"
              label={t("brandModal.nameAr", "Brand Name (Arabic)")}
              rules={[
                {
                  required: true,
                  message: t(
                    "brandModal.nameArRequired",
                    "Please input brand name in Arabic!"
                  ),
                },
                {
                  max: 255,
                  message: t(
                    "brandModal.nameArMaxLength",
                    "Name cannot exceed 255 characters!"
                  ),
                },
                {
                  pattern: /^[\u0600-\u06FF0-9\-_.'()&\s]+$/,
                  message: t(
                    "brandModal.nameArPattern",
                    "Only Arabic letters, numbers, and - _ . ' ( ) & are allowed!"
                  ),
                },
              ]}
            >
              <Input
                placeholder={t(
                  "brandModal.nameArPlaceholder",
                  "Enter brand name in Arabic"
                )}
                size="large"
                dir={isRTL ? "rtl" : "ltr"}
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={24}>
            <Form.Item
              name="slug"
              label={t("brandModal.slug", "Slug (Auto-generated)")}
              rules={[
                {
                  pattern: /^[a-z0-9-]+$/,
                  message: t(
                    "brandModal.slugPattern",
                    "Slug can only contain lowercase letters, numbers, and hyphens!"
                  ),
                },
              ]}
            >
              <Input
                placeholder={t(
                  "brandModal.slugPlaceholder",
                  "Auto-generated from name"
                )}
                size="large"
                disabled
              />
            </Form.Item>
          </Col>
        </Row>

        {/* Required Fields - Description */}
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="description"
              label={t("brandModal.description", "Description (English)")}
              rules={[
                {
                  required: true,
                  message: t(
                    "brandModal.descriptionRequired",
                    "Please input description in English!"
                  ),
                },
              ]}
            >
              <TextArea
                rows={3}
                placeholder={t(
                  "brandModal.descriptionPlaceholder",
                  "Enter description in English"
                )}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="description_ar"
              label={t("brandModal.descriptionAr", "Description (Arabic)")}
              rules={[
                {
                  required: true,
                  message: t(
                    "brandModal.descriptionArRequired",
                    "Please input description in Arabic!"
                  ),
                },
              ]}
            >
              <TextArea
                rows={3}
                placeholder={t(
                  "brandModal.descriptionArPlaceholder",
                  "Enter description in Arabic"
                )}
                dir={isRTL ? "rtl" : "ltr"}
              />
            </Form.Item>
          </Col>
        </Row>

        {/* Optional Fields - URLs */}
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="logo_url"
              label={t("brandModal.logoUrl", "Logo URL")}
              rules={[
                {
                  type: 'url',
                  message: t(
                    "brandModal.logoUrlInvalid",
                    "Please enter a valid URL!"
                  ),
                },
              ]}
            >
              <Input
                placeholder={t(
                  "brandModal.logoUrlPlaceholder",
                  "https://example.com/logo.png"
                )}
                size="large"
                dir="ltr"
                style={{ textAlign: 'left' }}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="website_url"
              label={t("brandModal.websiteUrl", "Website URL")}
              rules={[
                {
                  type: 'url',
                  message: t(
                    "brandModal.websiteUrlInvalid",
                    "Please enter a valid URL!"
                  ),
                },
              ]}
            >
              <Input
                placeholder={t(
                  "brandModal.websiteUrlPlaceholder",
                  "https://example.com"
                )}
                size="large"
                dir="ltr"
                style={{ textAlign: 'left' }}
              />
            </Form.Item>
          </Col>
        </Row>

        {/* Optional Fields - Platform & Marketplace */}
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="platform"
              label={t("brandModal.platform", "Platform")}
            >
              <Select
                placeholder={t(
                  "brandModal.platformPlaceholder",
                  "Select platform (optional)"
                )}
                size="large"
                allowClear
              >
                {platformOptions.map((platform) => (
                  <Option key={platform.id || platform.name} value={platform.name}>
                    {platform.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="platform_brand_id"
              label={t("brandModal.platformBrandId", "Platform Brand ID")}
            >
              <Input
                placeholder={t(
                  "brandModal.platformBrandIdPlaceholder",
                  "e.g., B0XXXXX"
                )}
                size="large"
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="marketplace"
              label={t("brandModal.marketplace", "Marketplace")}
            >
              <Select
                placeholder={t(
                  "brandModal.marketplacePlaceholder",
                  "Select marketplace (optional)"
                )}
                size="large"
                allowClear
              >
                {marketplaceOptions.map((marketplace) => (
                  <Option key={marketplace.id} value={marketplace.name}>
                    {marketplace.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="marketplace_id"
              label={t("brandModal.marketplaceId", "Marketplace ID")}
            >
              <Input
                placeholder={t(
                  "brandModal.marketplaceIdPlaceholder",
                  "e.g., A1XXXXX"
                )}
                size="large"
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};

export default BrandModal;
