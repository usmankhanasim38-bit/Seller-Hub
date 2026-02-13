import React from "react";
import { Modal, Form, Input, Button, Select } from "antd";
import { useTranslation } from "react-i18next";

const AmazonLoginModal = ({
  visible,
  onClose,
  marketplaceRegionList,
  marketplaceRegionListLoading,
  userEmail,
  type,
}) => {
  const { t } = useTranslation();
  const [form] = Form.useForm();

  //const callback_ads_url = "https://sellerhub.loops.sa/callback-ads";
  const callback_ads_url = "https://sellerhub.staging.loops.sa/callback-ads";
  const callback_sp_url = "https://sellerhub.staging.loops.sa/callback-sp";
  // const callback_ads_url_dummy = "https://app.aalacart.com/callback-ads";

  // const advertising_client_id =
  //   "amzn1.application-oa2-client.8691e74bc9eb43959a9f53a2b3198542";

  const app_id = process.env.REACT_APP_LWA_APPLICATION_ID || "amzn1.sp.solution.abbd64b1-c1d8-4969-a186-74050859d29e";

  const handleAmazonSpFormSubmit = () => {
    form
      .validateFields()
      .then((values) => {
        console.log("Form values:", values);

        const flattenedOptions = marketplaceRegionList.flatMap(
          (region) => region.options
        );

        // Find the selected marketplace based on the marketplace_id
        const selectedMarketplace = flattenedOptions.find(
          (marketplace) => marketplace.value === values.marketplace_id
        );

        // console.log(flattenedOptions, "flattenedOptions");
        // console.log(selectedMarketplace, "selectedMarketplace");

        // Ensure the selectedMarketplace exists
        if (!selectedMarketplace) {
          console.error("Invalid marketplace selected.");
          return;
        }

        // Construct the URL dynamically based on the selected marketplace
        const marketplaceUrl = selectedMarketplace.url || "";
        const dynamicUrl = `${marketplaceUrl}/apps/authorize/consent?application_id=${app_id}&state=${userEmail}!!${values.seller_name.replace(
          /\s/g,
          ""
        )}!!${values.marketplace_id}&version=beta&redirect_uri=${callback_sp_url}`;

        // Open the URL in a new tab
        window.open(dynamicUrl, "_blank");

        form.resetFields();
        onClose();
      })
      .catch((errorInfo) => {
        console.error("Validation failed:", errorInfo);
      });
  };

  const handleAmazonAdsFormSubmit = () => {
    form
      .validateFields()
      .then((values) => {
        console.log("Form values:", values);

        const flattenedOptions = marketplaceRegionList.flatMap(
          (region) => region.options
        );

        // Find the selected marketplace based on the marketplace_id
        const selectedMarketplace = flattenedOptions.find(
          (marketplace) => marketplace.value === values.marketplace_id
        );

        console.log(flattenedOptions, "flattenedOptions");
        console.log(selectedMarketplace, "selectedMarketplace");

        // Ensure the selectedMarketplace exists
        if (!selectedMarketplace) {
          console.error("Invalid marketplace selected.");
          return;
        }

        // console.log(
        //   `${callback_ads_url}?marketplace_id=${values?.marketplace_id}&seller_name=${values?.seller_name}`,
        //   "callback_ads_url"
        // );

        let options = {};

        options.scope = "advertising::campaign_management";
        options.response_type = "code";
        window.amazon.Login.authorize(
          options,
          `${callback_ads_url}?marketplace_id=${values?.marketplace_id}&seller_name=${values?.seller_name}`
        );

        form.resetFields();
        onClose();
      })
      .catch((errorInfo) => {
        console.error("Validation failed:", errorInfo);
      });
  };

  const handleSubmit = () => {
    if (type === "ads") {
      handleAmazonAdsFormSubmit();
    } else {
      handleAmazonSpFormSubmit();
    }
  };

  return (
    <Modal
      title={t('credentials.amazonLogin.title', 'Login with Amazon')}
      open={visible}
      onCancel={onClose}
      footer={
        <>
          <Button onClick={onClose}>{t('credentials.amazonLogin.cancel', 'Cancel')}</Button>
          <Button type="primary" onClick={handleSubmit}>
            {t('credentials.amazonLogin.submit', 'Submit')}
          </Button>
        </>
      }
    >
      <Form form={form} layout="vertical">
        <Form.Item
          label={t('credentials.amazonLogin.sellerName', 'Seller Name')}
          name="seller_name"
          rules={[{ required: true, message: t('credentials.amazonLogin.sellerNameRequired', 'Please enter the seller name!') }]}
        >
          <Input placeholder={t('credentials.amazonLogin.sellerNamePlaceholder', 'Enter Seller Name')} />
        </Form.Item>

        <Form.Item
          label={t('credentials.amazonLogin.marketplace', 'Marketplace')}
          name="marketplace_id"
          rules={[{ required: true, message: t('credentials.amazonLogin.marketplaceRequired', 'Please enter the marketplace!') }]}
        >
          <Select
            placeholder={t('credentials.amazonLogin.marketplacePlaceholder', 'Select Marketplace')}
            loading={marketplaceRegionListLoading}
            options={marketplaceRegionList}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default AmazonLoginModal;
