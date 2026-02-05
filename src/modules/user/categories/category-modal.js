import { Button, Form, Input, Modal, Row, Col, Select, Switch, InputNumber } from "antd";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

const { Option } = Select;
const { TextArea } = Input;

const CategoryModal = ({
  visible,
  onCancel,
  onSubmit,
  data,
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
        // Try to get marketplace data from platform_mappings first, fallback to root level
        const platformMapping = data?.platform_mappings?.[0];
        const marketplace = platformMapping?.marketplace || data?.marketplace?.name || data?.marketplace;
        const marketplaceId = platformMapping?.marketplace_id || data?.marketplace_id;
        
        form.setFieldsValue({
          name: data?.name,
          name_ar: data?.name_ar,
          slug: data?.slug,
          description: data?.description,
          description_ar: data?.description_ar,
          parent_id: data?.parent_id,
          is_active: data?.is_active === 1 || data?.is_active === true,
          position: data?.position || 0,
          marketplace: marketplace,
          marketplace_id: marketplaceId,
        });
      }
    } else {
      // Reset loading when modal closes
      setLoading(false);
    }
  }, [visible, form, data]);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      await onSubmit(values);
    } catch (info) {
      console.log("Validation Failed:", info);
    } finally {
      setLoading(false);
    }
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
          ? t("categoryModal.editCategory", "Edit Category")
          : t("categoryModal.createNewCategory", "Create New Category")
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
            ? t("categoryModal.update", "Update")
            : t("buttons.submit", "Submit")}
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical" name="categoryForm"  style={{ direction: isRTL ? "rtl" : "ltr" }}>
        {/* Required Fields */}
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="name"
              label={t("categoryModal.name", "Category Name (English)")}
              rules={[
                {
                  required: true,
                  message: t(
                    "categoryModal.nameRequired",
                    "Please input category name!"
                  ),
                },
                {
                  max: 255,
                  message: t(
                    "categoryModal.nameMaxLength",
                    "Name cannot exceed 255 characters!"
                  ),
                },
                {
                  pattern: /^[A-Za-z0-9\-_.'()&\s]+$/,
                  message: t(
                    "categoryModal.namePattern",
                    "Only English letters, numbers, and - _ . ' ( ) & are allowed!"
                  ),
                },
              ]}
            >
              <Input
                placeholder={t(
                  "categoryModal.namePlaceholder",
                  "Enter category name in English"
                )}
                size="large"
                onChange={handleNameChange}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="name_ar"
              label={t("categoryModal.nameAr", "Category Name (Arabic)")}
              rules={[
                {
                  required: true,
                  message: t(
                    "categoryModal.nameArRequired",
                    "Please input category name in Arabic!"
                  ),
                },
                {
                  max: 255,
                  message: t(
                    "categoryModal.nameArMaxLength",
                    "Name cannot exceed 255 characters!"
                  ),
                },
                {
                  pattern: /^[\u0600-\u06FF0-9\-_.'()&\s]+$/,
                  message: t(
                    "categoryModal.nameArPattern",
                    "Only Arabic letters, numbers, and - _ . ' ( ) & are allowed!"
                  ),
                },
              ]}
            >
              <Input
                placeholder={t(
                  "categoryModal.nameArPlaceholder",
                  "Enter category name in Arabic"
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
              label={t("categoryModal.slug", "Slug (Auto-generated)")}
              rules={[
                {
                  pattern: /^[a-z0-9-]+$/,
                  message: t(
                    "categoryModal.slugPattern",
                    "Slug can only contain lowercase letters, numbers, and hyphens!"
                  ),
                },
              ]}
            >
              <Input
                placeholder={t(
                  "categoryModal.slugPlaceholder",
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
              label={t("categoryModal.description", "Description (English)")}
              rules={[
                {
                  required: true,
                  message: t(
                    "categoryModal.descriptionRequired",
                    "Please input description in English!"
                  ),
                },
                {
                  pattern: /^[A-Za-z0-9\-_.'()&\s,!?@#$%*+=/\n]+$/,
                  message: t(
                    "categoryModal.descriptionPattern",
                    "Description should contain English characters only!"
                  ),
                },
              ]}
            >
              <TextArea
                rows={3}
                placeholder={t(
                  "categoryModal.descriptionPlaceholder",
                  "Enter description in English"
                )}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="description_ar"
              label={t("categoryModal.descriptionAr", "Description (Arabic)")}
              rules={[
                {
                  required: true,
                  message: t(
                    "categoryModal.descriptionArRequired",
                    "Please input description in Arabic!"
                  ),
                },
                {
                  pattern: /^[\u0600-\u06FF0-9\-_.'()&\s,!?@#$%*+=/\n]+$/,
                  message: t(
                    "categoryModal.descriptionArPattern",
                    "Description should contain Arabic characters only!"
                  ),
                },
              ]}
            >
              <TextArea
                rows={3}
                placeholder={t(
                  "categoryModal.descriptionArPlaceholder",
                  "Enter description in Arabic"
                )}
                dir={isRTL ? "rtl" : "ltr"}
              />
            </Form.Item>
          </Col>
        </Row>

        {/* Additional Fields */}
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item
              name="parent_id"
              label={t("categoryModal.parentId", "Parent Category")}
            >
              <InputNumber
                placeholder={t("categoryModal.parentIdPlaceholder", "Enter parent ID (optional)")}
                style={{ width: '100%' }}
                size="large"
                min={0}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="position"
              label={t("categoryModal.position", "Position")}
              initialValue={0}
            >
              <InputNumber
                placeholder={t("categoryModal.positionPlaceholder", "0")}
                style={{ width: '100%' }}
                size="large"
                min={0}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="is_active"
              label={t("categoryModal.isActive", "Active Status")}
              valuePropName="checked"
              initialValue={true}
            >
              <Switch 
                checkedChildren={t("categoryModal.active", "Active")}
                unCheckedChildren={t("categoryModal.inactive", "Inactive")}
              />
            </Form.Item>
          </Col>
        </Row>

        {/* Marketplace Fields */}
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="marketplace"
              label={t("categoryModal.marketplace", "Marketplace")}
            >
              <Select
                placeholder={t(
                  "categoryModal.marketplacePlaceholder",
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
              label={t("categoryModal.marketplaceId", "Marketplace ID")}
            >
              <Input
                placeholder={t(
                  "categoryModal.marketplaceIdPlaceholder",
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

export default CategoryModal;
