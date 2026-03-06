import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { MakeApiCall } from "../../../apis";
import RootLoading from "../../../components/root-loading";
import {
  Row,
  Col,
  Card,
  Input,
  Select,
  Button,
  Upload,
  message,
  Form,
  Modal,
  Tooltip,
  ColorPicker
} from "antd";
import { DeleteOutlined } from '@ant-design/icons';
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

  .ant-btn-primary[disabled],
  .ant-btn-primary[disabled]:hover,
  .ant-btn-primary[disabled]:focus,
  .ant-btn-primary[disabled]:active {
    background-color: #11263C !important;
    border-color: #11263C !important;
    color: white !important;
    opacity: 0.6;
    cursor: not-allowed;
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

// Validation patterns for strict field validation
const VALIDATION_PATTERNS = {
  englishText: /^[A-Za-z0-9\s.,()&]+$/,
  arabicText: /^[\u0600-\u06FF0-9\s\-_.,()]+$/,
  englishDescription: /^[A-Za-z0-9\s\n\-_'.,()&]+$/,
  arabicDescription: /^[\u0600-\u06FF0-9\s\n'.,()]+$/,
  integer: /^\d+$/,
  decimal: /^\d{1,10}(\.\d{1,2})?$/,
  dimensionDecimal: /^\d{1,8}(\.\d{1,2})?$/
};

function PublishProduct({ userData }) {
   const { t, i18n } = useTranslation();
   const navigate = useNavigate();
   const location = useLocation();
   const [searchParams] = useSearchParams();
   const productId = searchParams.get('id'); // Get product ID from URL
   const isEditMode = Boolean(productId);
   const currentLanguage = i18n.language; // Get current language ('en' or 'ar')
   
   // Detect if coming from catalog edit (has platformData with marketplace_name, but no platform_id)
   const isFromCatalog = Boolean(
     location.state?.platformData?.marketplace_name && 
     !location.state?.platformData?.platform_id
   );
   
   // Set marketplace name and catalog_id when coming from drawer edit
   useEffect(() => {
     if (location.state?.platformData) {
       // Set marketplace name for display
       if (location.state.platformData.marketplace_name) {
         setMarketplaceName(location.state.platformData.marketplace_name);
       }
       // Store catalog_id from platform data for navigation
       if (location.state.platformData.catalog_id) {
         setCatalogId(location.state.platformData.catalog_id);
       }
     }
   }, [location.state]);
   
   const user = useSelector((state) => state.user.data);
   const [form] = Form.useForm();
   const [loading, setLoading] = useState(false);
   const productLoadedRef = useRef(false); // Prevent multiple product fetch calls
   const [originalData, setOriginalData] = useState(null); // Store original product data for comparison
   const [marketplaceName, setMarketplaceName] = useState(''); // Store marketplace name for catalog edit
   const [catalogId, setCatalogId] = useState(null); // Store catalog_id for navigation back

   // Dropdown options state
   const [brands, setBrands] = useState([]);
   const [categories, setCategories] = useState([]);
   const [sellerAccounts, setSellerAccounts] = useState([]);
   const [platformMappings, setPlatformMappings] = useState([]);
   const [availableSellerAccounts, setAvailableSellerAccounts] = useState([]); // Filtered seller accounts
  const [attributeValueImageUploading, setAttributeValueImageUploading] = useState({}); // Track upload state per attribute value
 
   /**
    * Helper function: Get display name based on current language
    */
   const getDisplayName = (item) => {
     if (currentLanguage === 'ar') {
       return item.name_ar || item.name_en || item.name;
     }
     return item.name_en || item.name;
   };

   // Re-validate form fields when language changes to update validation messages
   useEffect(() => {
     // Get all fields with errors
     const fieldsWithErrors = form.getFieldsError()
       .filter(({ errors }) => errors.length > 0)
       .map(({ name }) => name);
     
     // Re-validate only fields that have errors to update their messages
     if (fieldsWithErrors.length > 0) {
       form.validateFields(fieldsWithErrors).catch(() => {
         // Errors will be shown with updated translations
       });
     }
   }, [currentLanguage, form]);
 
   // Fetch dropdowns (brands, categories) on component mount
   useEffect(() => {
     const fetchDropdowns = async () => {
       try {
         const token = user?.token || userData?.token;
         const response = await MakeApiCall(
           'dropdowns/all',
           'get',
           null,
           true,
           {},
           token
         );
 
         if (response?.brands) {
           setBrands(response.brands);
         }
         if (response?.categories) {
           setCategories(response.categories);
         }
       } catch (error) {
         console.error('Failed to fetch dropdowns:', error);
       }
     };
 
     fetchDropdowns();
   }, [user, userData]);

   // Fetch seller accounts/credentials
   useEffect(() => {
     const fetchSellerAccounts = async () => {
       try {
         const token = user?.token || userData?.token;
         const response = await MakeApiCall(
           'user-credentials',
           'get',
           null,
           true,
           {},
           token
         );
 
         if (response?.status && response?.data?.list) {
           setSellerAccounts(response.data.list);
           
           // If coming from drawer with platform data, pre-select the matching seller account
           if (location.state?.platformData?.platform_id) {
             const platformId = location.state.platformData.platform_id;
             const matchingAccount = response.data.list.find(account => account.id === platformId);
             
             if (matchingAccount) {
               form.setFieldsValue({ seller_account: matchingAccount.id });
             }
           }
         }
       } catch (error) {
         console.error('Failed to fetch seller accounts:', error);
       }
     };
 
     fetchSellerAccounts();
   }, [user, userData, location.state, form]);

   // Filter seller accounts based on platform mappings
   useEffect(() => {
     if (productId && platformMappings.length > 0 && sellerAccounts.length > 0) {
       // Extract user_credential_ids from platform mappings
       const usedCredentialIds = platformMappings.map(mapping => mapping.user_credential_id);
       
       // Filter out accounts that are already published
       const filtered = sellerAccounts.filter(
         account => !usedCredentialIds.includes(account.id)
       );
       
       setAvailableSellerAccounts(filtered);
     } else {
       // No platform mappings or no product ID, all accounts are available
       setAvailableSellerAccounts(sellerAccounts);
     }
   }, [productId, platformMappings, sellerAccounts]);
 
   // Fetch product data if in edit mode
   useEffect(() => {
     if (!isEditMode || !productId) return;
     if (productLoadedRef.current) return; // Already loaded
     
     const fetchProduct = async () => {
       setLoading(true);
       try {
         const token = user?.token || userData?.token;
         
         // If coming from catalog with platform data already fetched
         if (isFromCatalog && location.state?.platformData) {
           const matchingMapping = location.state.platformData;
           setOriginalData(matchingMapping); // Store for change detection
           productLoadedRef.current = true;
           
           // Map platform-specific data to form fields
           const formData = {
             name_en: matchingMapping.platform_name || matchingMapping.platform_name_en || '',
             name_ar: matchingMapping.platform_name_ar || matchingMapping.platform_name || '',
             sku: matchingMapping.platform_sku || '',
             upc: matchingMapping.platform_upc_ean || '',
             product_id: matchingMapping.platform_product_id || '',
             product_type: matchingMapping.platform_product_type,
             short_description_en: matchingMapping.platform_short_description || matchingMapping.platform_short_description_en || '',
             short_description_ar: matchingMapping.platform_short_description_ar || matchingMapping.platform_short_description || '',
             description_en: matchingMapping.platform_description || matchingMapping.platform_description_en || '',
             description_ar: matchingMapping.platform_description_ar || matchingMapping.platform_description || '',
             meta_title: matchingMapping.platform_meta_title || '',
             meta_desc: matchingMapping.platform_meta_description || '',
             meta_keywords: matchingMapping.platform_meta_keywords || '',
             status: matchingMapping.platform_status || 'active',
             price: matchingMapping.platform_price || matchingMapping.prices?.[0]?.productPrice?.price || 0,
             cost: matchingMapping.prices?.[0]?.productPrice?.cost_price || 0,
             compare_price: matchingMapping.prices?.[0]?.productPrice?.compare_at_price || 0,
             currency: matchingMapping.platform_currency || matchingMapping.prices?.[0]?.productPrice?.currency || 'USD',
             price_status: matchingMapping.prices?.[0]?.productPrice?.is_active !== undefined ? String(matchingMapping.prices[0].productPrice.is_active) : "true",
             quantity: matchingMapping.inventory?.[0]?.productInventory?.quantity || 0,
             reserved_qty: matchingMapping.inventory?.[0]?.productInventory?.reserved_quantity || 0,
             low_stock: matchingMapping.inventory?.[0]?.productInventory?.low_stock_threshold || 0,
             allow_backorder: (matchingMapping.inventory?.[0]?.productInventory?.allow_backorders) ? "true" : "false",
             location: matchingMapping.inventory?.[0]?.productInventory?.location_id || '',
             brand: matchingMapping.brands?.[0]?.brand_id?.toString() || null,
             category: matchingMapping.categories?.find(c => c.is_primary)?.category_id?.toString() || matchingMapping.categories?.[0]?.category_id?.toString() || null,
             min_order_qty: matchingMapping.platform_min_order_quantity || 1,
             max_order_qty: matchingMapping.platform_max_order_quantity || 0,
             downloadable: matchingMapping.platform_is_downloadable ? "true" : "false",
             virtual: matchingMapping.platform_is_virtual ? "true" : "false",
             taxable: matchingMapping.platform_is_taxable ? "true" : "false",
             req_shipping: matchingMapping.platform_requires_shipping ? "true" : "false",
             weight: matchingMapping.platform_weight || null,
             weight_unit: matchingMapping.platform_weight_unit,
             length: matchingMapping.platform_length || null,
             width: matchingMapping.platform_width || null,
             height: matchingMapping.platform_height || null,
             dim_unit: matchingMapping.platform_dimension_unit,
           };
           
           // Handle variants
           if (matchingMapping.variants && matchingMapping.variants.length > 0) {
             formData.variants = matchingMapping.variants.map(variantMapping => ({
               sku: variantMapping.variant?.sku || '',
               price: variantMapping.variant?.price || 0,
               name: variantMapping.variant?.name || '',
               barcode: variantMapping.variant?.barcode || '',
               inventory: {
                 quantity: variantMapping.variantInventoryPlatformMappings?.[0]?.variantInventory?.quantity || 0
               }
             }));
           }
           
           // Handle product_attributes (from platformData.attributes)
           if (matchingMapping.attributes && matchingMapping.attributes.length > 0) {
             formData.product_attributes = matchingMapping.attributes.map(attr => ({
               id: attr.productAttribute?.id,
               name: attr.productAttribute?.name || '',
               type: attr.productAttribute?.type || 'text',
               values: attr.productAttribute?.values && attr.productAttribute.values.length > 0
                 ? attr.productAttribute.values.map(val => ({
                     id: val.id,
                     value: val.value || '',
                     price: val.price || 0,
                     ...(val.image_url && { image_url: val.image_url }),
                     ...(val.color_code && { color_code: val.color_code })
                   }))
                 : []
             }));
           }
           
           // Handle images
           if (matchingMapping.images && matchingMapping.images.length > 0) {
             const imagesList = matchingMapping.images.map((img, index) => ({
               uid: img.id?.toString() || `-${index}`,
               name: img.title || `image-${index}`,
               status: 'done',
               url: img.url,
               thumbUrl: img.thumbnail_url || img.url
             }));
             formData.raw_images = imagesList;
           }
           
           form.setFieldsValue(formData);
         } else if (location.state?.platformData?.platform_id) {
           // If coming from drawer with platform_id, fetch platform-specific data
           const platformDataResponse = await MakeApiCall(
             `products/${productId}/platform-data`,
             'get',
             null,
             true,
             {},
             token
           );
           
           if (platformDataResponse?.status && platformDataResponse?.data?.platform_mappings) {
             const platformId = location.state.platformData.platform_id;
             const matchingMapping = platformDataResponse.data.platform_mappings.find(
               mapping => mapping.platform_id === platformId
             );
             
             if (matchingMapping) {
               setOriginalData(matchingMapping); // Store for change detection
               productLoadedRef.current = true;
               
               // Map platform-specific data to form fields
               const formData = {
                 name_en: matchingMapping.platform_name || matchingMapping.platform_name_en || '',
                 name_ar: matchingMapping.platform_name_ar || matchingMapping.platform_name || '',
                 sku: matchingMapping.platform_sku || '',
                 product_id: matchingMapping.platform_product_id || '',
                 short_description_en: matchingMapping.platform_short_description || matchingMapping.platform_short_description_en || '',
                 short_description_ar: matchingMapping.platform_short_description_ar || '',
                 description_en: matchingMapping.platform_description || matchingMapping.platform_description_en || '',
                 description_ar: matchingMapping.platform_description_ar || '',
                 meta_title: matchingMapping.platform_meta_title || '',
                 meta_desc: matchingMapping.platform_meta_description || '',
                 meta_keywords: matchingMapping.platform_meta_keywords || '',
                 status: matchingMapping.platform_status || 'active',
                 price: matchingMapping.platform_price || matchingMapping.prices?.[0]?.productPrice?.price || 0,
                 cost: matchingMapping.prices?.[0]?.productPrice?.cost_price || 0,
                 compare_price: matchingMapping.prices?.[0]?.productPrice?.compare_at_price || 0,
                 currency: matchingMapping.platform_currency || matchingMapping.prices?.[0]?.productPrice?.currency || 'USD',
                 price_status: matchingMapping.prices?.[0]?.productPrice?.is_active !== undefined ? String(matchingMapping.prices[0].productPrice.is_active) : "true",
                 quantity: matchingMapping.inventory?.[0]?.productInventory?.quantity || 0,
                 reserved_qty: matchingMapping.inventory?.[0]?.productInventory?.reserved_quantity || 0,
                 low_stock: matchingMapping.inventory?.[0]?.productInventory?.low_stock_threshold || 0,
                 allow_backorder: (matchingMapping.inventory?.[0]?.productInventory?.allow_backorders) ? "true" : "false",
                 location: matchingMapping.inventory?.[0]?.productInventory?.location_id || '',
                 brand: matchingMapping.brands?.[0]?.brand_id?.toString() || null,
                 category: matchingMapping.categories?.find(c => c.is_primary)?.category_id?.toString() || matchingMapping.categories?.[0]?.category_id?.toString() || null,
                 // Convert weight/dimensions to numbers if present
                 weight: matchingMapping.platform_weight !== undefined && matchingMapping.platform_weight !== null ? Number(matchingMapping.platform_weight) : null,
                 weight_unit: matchingMapping.platform_weight_unit,
                 length: matchingMapping.platform_length !== undefined && matchingMapping.platform_length !== null ? Number(matchingMapping.platform_length) : null,
                 width: matchingMapping.platform_width !== undefined && matchingMapping.platform_width !== null ? Number(matchingMapping.platform_width) : null,
                 height: matchingMapping.platform_height !== undefined && matchingMapping.platform_height !== null ? Number(matchingMapping.platform_height) : null,
                 dim_unit: matchingMapping.platform_dimension_unit,
                 upc: matchingMapping.platform_upc_ean || '',
                 min_order_qty: matchingMapping.platform_min_order_quantity || 1,
                 max_order_qty: matchingMapping.platform_max_order_quantity || 0,
                 downloadable: matchingMapping.platform_is_downloadable ? "true" : "false",
                 virtual: matchingMapping.platform_is_virtual ? "true" : "false",
                 taxable: matchingMapping.platform_is_taxable ? "true" : "false",
                req_shipping: matchingMapping.platform_requires_shipping ? "true" : "false",
                product_type: matchingMapping.platform_product_type || 'physical',
               };
               
               // Handle variants
               if (matchingMapping.variants && matchingMapping.variants.length > 0) {
                 formData.variants = matchingMapping.variants.map(variantMapping => ({
                   sku: variantMapping.variant?.sku || '',
                   price: variantMapping.variant?.price || 0,
                   name: variantMapping.variant?.name || '',
                   barcode: variantMapping.variant?.barcode || '',
                   inventory: {
                     quantity: variantMapping.variantInventoryPlatformMappings?.[0]?.variantInventory?.quantity || 0
                   }
                 }));
               }
               
               // Handle product_attributes (from platformData.attributes)
               if (matchingMapping.attributes && matchingMapping.attributes.length > 0) {
                 formData.product_attributes = matchingMapping.attributes.map(attr => ({
                   id: attr.productAttribute?.id,
                   name: attr.productAttribute?.name || '',
                   type: attr.productAttribute?.type || 'text',
                   values: attr.productAttribute?.values && attr.productAttribute.values.length > 0
                     ? attr.productAttribute.values.map(val => ({
                         id: val.id,
                         value: val.value || '',
                         price: val.price || 0,
                         ...(val.image_url && { image_url: val.image_url }),
                         ...(val.color_code && { color_code: val.color_code })
                       }))
                     : []
                 }));
               }
               
               // Handle images
               if (matchingMapping.images && matchingMapping.images.length > 0) {
                 const imagesList = matchingMapping.images.map((img, index) => ({
                   uid: img.id?.toString() || `-${index}`,
                   name: img.title || `image-${index}`,
                   status: 'done',
                   url: img.url,
                   thumbUrl: img.thumbnail_url || img.url
                 }));
                 formData.raw_images = imagesList;
               }
               
               form.setFieldsValue(formData);
             } else {
               message.error(t("products.platformDataNotFound", "Platform data not found"));
               navigate("/products");
             }
           } else {
             message.error(t("products.loadError", "Failed to load product"));
             navigate("/products");
           }
         } else {
           // Coming from list page - fetch base product data
           const response = await MakeApiCall(
             `products/${productId}`,
             'get',
             null,
             true,
             {},
             token
           );
   
           if (response?.status && response?.data) {
             const product = response.data;
             setOriginalData(product); // Store for change detection
             productLoadedRef.current = true; // Mark as loaded
             
             // Store platform mappings for filtering seller accounts
             if (product.platforms) {
               setPlatformMappings(product.platforms);
             }
             
             // Map product data to form fields
             const formData = {
               name_en: product.name || '',
               name_ar: product.name_ar || '',
               sku: product.sku || '',
               upc: product.upc_ean || '',
               product_type: product.product_type || 'physical',
               status: product.status || 'active',
               short_description_en: product.short_description || '',
               short_description_ar: product.short_description_ar || '',
               description_en: product.description || '',
               description_ar: product.description_ar || '',
               brand: product.brands?.[0]?.id?.toString() || null,
               category: product.categories?.find(c => c.is_primary)?.id?.toString() || product.categories?.[0]?.id?.toString() || null,
               price: product.price?.price || product.variants?.[0]?.price || product.product_prices?.[0]?.price || 0,
               cost: product.price?.cost_price || product.variants?.[0]?.cost_price || product.product_prices?.[0]?.cost_price || 0,
               compare_price: product.price?.compare_at_price || product.variants?.[0]?.compare_at_price || product.product_prices?.[0]?.compare_at_price || 0,
               currency: product.price?.currency || product.product_prices?.[0]?.currency || 'USD',
               price_status: product.price?.is_active !== undefined ? String(product.price.is_active) : (product.product_prices?.[0]?.is_active !== undefined ? String(product.product_prices[0].is_active) : "true"),
               quantity: product.product_inventory?.[0]?.quantity || product.inventory?.quantity || 0,
               reserved_qty: product.product_inventory?.[0]?.reserved_quantity || product.inventory?.reserved_quantity || 0,
               low_stock: product.product_inventory?.[0]?.low_stock_threshold || product.inventory?.low_stock_threshold || 0,
               allow_backorder: (product.product_inventory?.[0]?.allow_backorders || product.inventory?.allow_backorders) ? "true" : "false",
               location: product.product_inventory?.[0]?.location_id || '',
               weight: product.weight || null,
               weight_unit: product.weight_unit || 'kg',
               length: product.length || null,
               width: product.width || null,
               height: product.height || null,
               dim_unit: product.dimension_unit,
               meta_title: product.meta_title || '',
               meta_desc: product.meta_description || '',
               meta_keywords: product.meta_keywords || '',
               min_order_qty: product.min_order_quantity || 1,
               max_order_qty: product.max_order_quantity || 0,
               downloadable: product.is_downloadable ? "true" : "false",
               virtual: product.is_virtual ? "true" : "false",
               taxable: product.is_taxable ? "true" : "false",
               req_shipping: product.requires_shipping ? "true" : "false",
             };
   
             // Handle variants
             if (product.variants && product.variants.length > 0) {
               formData.variants = product.variants.map(variant => ({
                 sku: variant.sku || '',
                 price: variant.price || 0,
                 name: variant.name || '',
                 barcode: variant.barcode || '',
                 inventory: {
                   quantity: variant.inventory?.[0]?.quantity || 0
                 }
               }));
             }
   
             // Handle product_attributes
             if (product.product_attributes && product.product_attributes.length > 0) {
               formData.product_attributes = product.product_attributes.map(attr => ({
                 name: attr.name || '',
                 type: attr.type || 'text',
                 values: attr.values && attr.values.length > 0
                   ? attr.values.map(val => ({
                       value: val.value || '',
                       price: val.price || 0,
                       ...(val.image_url && { image_url: val.image_url }),
                       ...(val.color_code && { color_code: val.color_code })
                     }))
                   : []
               }));
             }
   
             // Handle images
             if (product.images && product.images.length > 0) {
               const imagesList = product.images.map((img, index) => ({
                 uid: img.id?.toString() || `-${index}`,
                 name: img.title || `image-${index}`,
                 status: 'done',
                 url: img.url,
                 thumbUrl: img.thumbnail_url || img.url
               }));
               formData.raw_images = imagesList;
             }
   
             form.setFieldsValue(formData);
           } else {
             message.error(t("products.loadError", "Failed to load product"));
             navigate("/products");
           }
         }
       } catch (error) {
         console.error("Failed to fetch product:", error);
         message.error(t("products.loadError", "Failed to load product"));
         navigate("/products");
       } finally {
         setLoading(false);
       }
     };
 
     fetchProduct();
   }, [productId, isEditMode]); // Minimal dependencies
 
   const handleDiscard = () => {
     if (form.isFieldsTouched()) {
       Modal.confirm({
         title: t("products.discardConfirm", "Discard changes?"),
         content: t("products.discardMessage", "All unsaved changes will be lost. This action cannot be undone."),
         okText: t("common.yes", "Yes, discard"),
         cancelText: t("common.no", "No, keep editing"),
         okType: 'danger',
         centered: true,
         onOk: () => {
           // Navigate back to catalog if coming from catalog with catalog_id, otherwise to products
           if (isFromCatalog && catalogId) {
             navigate(`/catalog?catalog_id=${catalogId}`);
           } else {
             navigate("/products");
           }
         }
       });
     } else {
       // Navigate back to catalog if coming from catalog with catalog_id, otherwise to products
       if (isFromCatalog && catalogId) {
         navigate(`/catalog?catalog_id=${catalogId}`);
       } else {
         navigate("/products");
       }
     }
   };

   /**
    * @param {File} file - The image file to upload
    * @param {string} token - Auth token
    * @returns {Promise<Object>} - The media object with id, url, etc.
    */
   const uploadImageToBackend = async (file, token) => {
     const formData = new FormData();
     formData.append('file', file);
     
     // Using project's MakeApiCall pattern
     const response = await MakeApiCall(
       'products/media/upload',
       'post',
       formData,
       true, // withBearer
       {}, // headers
       token
     );
     
     return response.data; // API returns { data: { id, url, type, ... } }
   };

  /**
   * Handler for attribute value image upload
   * @param {File} file - The image file to upload
   * @param {number} attrIndex - The attribute index
   * @param {number} valueIndex - The value index
   */
  const handleAttributeValueImageUpload = async (file, attrIndex, valueIndex) => {
    // Validate file type
    const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
    if (!isJpgOrPng) {
      message.error(t("validation.imageType", "Only JPG/PNG files are allowed!"));
      return;
    }

    // Validate file size (max 1MB)
    const isLt1M = file.size / 1024 / 1024 < 1;
    if (!isLt1M) {
      message.error(t("validation.imageSize", "Image must be smaller than 1MB!"));
      return;
    }

    const key = `${attrIndex}_${valueIndex}`;
    setAttributeValueImageUploading(prev => ({ ...prev, [key]: true }));

    try {
      const token = user?.data?.token;
      const uploadedMedia = await uploadImageToBackend(file, token);
      
      if (uploadedMedia?.url) {
        // Update the form field with the uploaded image URL
        const currentValues = form.getFieldValue('product_attributes') || [];
        const updatedValues = [...currentValues];
        
        if (updatedValues[attrIndex]?.values?.[valueIndex]) {
          updatedValues[attrIndex].values[valueIndex].image_url = uploadedMedia.url;
          form.setFieldsValue({ product_attributes: updatedValues });
          message.success(t("products.imageUploadSuccess", "Image uploaded successfully!"));
        }
      }
    } catch (error) {
      console.error('Failed to upload attribute value image:', error);
      message.error(t("products.imageUploadError", "Failed to upload image"));
    } finally {
      setAttributeValueImageUploading(prev => ({ ...prev, [key]: false }));
    }
  };
 
   /**
    * Helper function: Convert string boolean values to actual booleans
    * @param {string|boolean} value - The value to convert
    * @returns {boolean}
    */
   const toBoolean = (value) => {
     if (typeof value === 'boolean') return value;
     return value === 'true' || value === true;
   };
 
   /**
    * Helper function: Safely convert to integer
    * @param {string|number} value - The value to convert
    * @returns {number}
    */
   const toInteger = (value) => {
     if (!value) return 0;
     return parseInt(value, 10);
   };
 
   /**
    * Helper function: Safely convert to float
    * @param {string|number} value - The value to convert
    * @returns {number}
    */
   const toFloat = (value) => {
     if (!value) return 0;
     return parseFloat(value);
   };
 
   /**
    * Helper function: Generate URL-friendly slug from a string
    * @param {string} text - The text to slugify
    * @returns {string} - URL-friendly slug
    */
   const slugify = (text) => {
     if (!text) return '';
     return text
       .toString()
       .toLowerCase()
       .trim()
       .replace(/\s+/g, '-')           // Replace spaces with -
       .replace(/[^\w-]+/g, '')        // Remove all non-word chars
       .replace(/--+/g, '-')           // Replace multiple - with single -
       .replace(/^-+/, '')              // Trim - from start of text
       .replace(/-+$/, '');             // Trim - from end of text
   };
 
   /**
    * Helper function: Detect changes between original and current data
    * Returns only the fields that have changed
    */
   const getChangedFields = (originalProduct, formValues) => {
     const changes = {};
     
     // Check basic fields
     if (formValues.name_en !== originalProduct.name) {
       changes.name = formValues.name_en;
     }
     if (formValues.name_ar !== (originalProduct.name_ar || '')) {
       changes.name_ar = formValues.name_ar || '';
     }
     if (formValues.sku !== originalProduct.sku) {
       changes.sku = formValues.sku;
     }
     if (formValues.status !== originalProduct.status) {
       changes.status = formValues.status;
     }
     if (formValues.description_en !== (originalProduct.description || '')) {
       changes.description = formValues.description_en || '';
     }
     if (formValues.description_ar !== (originalProduct.description_ar || '')) {
       changes.description_ar = formValues.description_ar || '';
     }
     if (formValues.short_description_en !== (originalProduct.short_description || '')) {
       changes.short_description = formValues.short_description_en || '';
     }
     if (formValues.short_description_ar !== (originalProduct.short_description_ar || '')) {
       changes.short_description_ar = formValues.short_description_ar || '';
     }
     
     // Check product type
     if (formValues.product_type !== originalProduct.product_type) {
       changes.product_type = formValues.product_type;
     }
     
     // Check UPC/Barcode - only if actually changed (handle empty string vs null/undefined)
     const normalizedOriginalUpc = originalProduct.upc_ean || '';
     const normalizedCurrentUpc = formValues.upc || '';
     if (normalizedCurrentUpc !== normalizedOriginalUpc) {
       changes.upc_ean = normalizedCurrentUpc;
     }
     
     // Note: barcode is handled in variants, not at product level
     
     // Check brand changes
     const originalBrandId = originalProduct.brands?.[0]?.id?.toString() || null;
     const currentBrandId = formValues.brand?.toString() || null;
     if (currentBrandId !== originalBrandId) {
       changes.brand_ids = currentBrandId ? [currentBrandId] : [];
     }
     
     // Check category changes
     const originalCategoryId = originalProduct.categories?.find(c => c.is_primary)?.id?.toString() || 
                                originalProduct.categories?.[0]?.id?.toString() || null;
     const currentCategoryId = formValues.category?.toString() || null;
     if (currentCategoryId !== originalCategoryId) {
       changes.category_ids = currentCategoryId ? [{category_id: currentCategoryId, is_primary: true}] : [];
     }
     
     // Check meta fields - only if actually changed
     const normalizedOriginalMetaTitle = originalProduct.meta_title || '';
     const normalizedCurrentMetaTitle = formValues.meta_title || '';
     if (normalizedCurrentMetaTitle !== normalizedOriginalMetaTitle) {
       changes.meta_title = normalizedCurrentMetaTitle;
     }
     
     const normalizedOriginalMetaDesc = originalProduct.meta_description || '';
     const normalizedCurrentMetaDesc = formValues.meta_desc || '';
     if (normalizedCurrentMetaDesc !== normalizedOriginalMetaDesc) {
       changes.meta_description = normalizedCurrentMetaDesc;
     }
     
     const normalizedOriginalMetaKeywords = originalProduct.meta_keywords || '';
     const normalizedCurrentMetaKeywords = formValues.meta_keywords || '';
     if (normalizedCurrentMetaKeywords !== normalizedOriginalMetaKeywords) {
       changes.meta_keywords = normalizedCurrentMetaKeywords;
     }
     
     // Check weight and dimensions
     if (formValues.weight !== (originalProduct.weight || null)) {
       changes.weight = formValues.weight || null;
     }
     if (formValues.weight_unit !== (originalProduct.weight_unit || 'kg')) {
       changes.weight_unit = formValues.weight_unit;
     }
     
     let dimensionsChanged = false;
     
     if (formValues.length !== (originalProduct.length || null)) {
       changes.length = formValues.length || null;
       dimensionsChanged = true;
     }
     if (formValues.width !== (originalProduct.width || null)) {
       changes.width = formValues.width || null;
       dimensionsChanged = true;
     }
     if (formValues.height !== (originalProduct.height || null)) {
       changes.height = formValues.height || null;
       dimensionsChanged = true;
     }
     if (formValues.dim_unit !== (originalProduct.dimension_unit || 'cm')) {
       changes.dimension_unit = formValues.dim_unit;
       dimensionsChanged = true;
     }
     
     // Always include dimension_unit when any dimension changes
     if (dimensionsChanged && !changes.dimension_unit) {
       changes.dimension_unit = formValues.dim_unit || 'cm';
     }
     
     // Check order quantities
     if (formValues.min_order_qty !== (originalProduct.min_order_quantity || 1)) {
       changes.min_order_quantity = parseInt(formValues.min_order_qty) || 1;
     }
     if (formValues.max_order_qty !== (originalProduct.max_order_quantity || 0)) {
       changes.max_order_quantity = parseInt(formValues.max_order_qty) || 0;
     }
     
     // Check boolean flags - properly handle string "true"/"false" from Select dropdowns
     const toBoolean = (val) => val === "true" || val === true;
     
     if (toBoolean(formValues.downloadable) !== Boolean(originalProduct.is_downloadable)) {
       changes.is_downloadable = toBoolean(formValues.downloadable);
     }
     if (toBoolean(formValues.virtual) !== Boolean(originalProduct.is_virtual)) {
       changes.is_virtual = toBoolean(formValues.virtual);
     }
     if (toBoolean(formValues.taxable) !== Boolean(originalProduct.is_taxable)) {
       changes.is_taxable = toBoolean(formValues.taxable);
     }
     if (toBoolean(formValues.req_shipping) !== Boolean(originalProduct.requires_shipping)) {
       changes.requires_shipping = toBoolean(formValues.req_shipping);
     }
 
     // Check inventory changes
     const originalInventory = originalProduct.product_inventory?.[0] || originalProduct.inventory || {};
     const inventoryChanges = {};
     let hasInventoryChange = false;
     
     const currentQuantity = toInteger(formValues.quantity);
     if (currentQuantity !== (originalInventory.quantity || 0)) {
       inventoryChanges.quantity = currentQuantity;
       hasInventoryChange = true;
     }
     
     const currentReservedQty = toInteger(formValues.reserved_qty);
     if (currentReservedQty !== (originalInventory.reserved_quantity || 0)) {
       inventoryChanges.reserved_quantity = currentReservedQty;
       hasInventoryChange = true;
     }
     
     const currentLowStock = toInteger(formValues.low_stock);
     if (currentLowStock !== (originalInventory.low_stock_threshold || 0)) {
       inventoryChanges.low_stock_threshold = currentLowStock;
       hasInventoryChange = true;
     }
     
     const currentAllowBackorder = formValues.allow_backorder === "true" || formValues.allow_backorder === true;
     if (currentAllowBackorder !== Boolean(originalInventory.allow_backorders)) {
       inventoryChanges.allow_backorders = currentAllowBackorder;
       hasInventoryChange = true;
     }
     
     const currentLocation = formValues.location || '';
     const originalLocation = originalInventory.location_id || '';
     if (currentLocation !== originalLocation) {
       inventoryChanges.location_id = currentLocation;
       hasInventoryChange = true;
     }
     
     if (hasInventoryChange) {
       if (originalInventory.id) {
         inventoryChanges.id = originalInventory.id;
       }
       changes.product_inventory = [inventoryChanges];
     }
 
     // Check price changes
     const originalPrice = originalProduct.product_prices?.[0] || originalProduct.price || {};
     const currentPrice = toFloat(formValues.price);
     const currentCostPrice = toFloat(formValues.cost);
     const currentComparePrice = toFloat(formValues.compare_price);
     const currentCurrency = formValues.currency || 'USD';
     const currentPriceStatus = toBoolean(formValues.price_status);
     
     // Normalize original values for comparison (null -> 0)
     const originalPriceValue = toFloat(originalPrice.price);
     const originalCostValue = toFloat(originalPrice.cost_price);
     const originalCompareValue = toFloat(originalPrice.compare_at_price);
     const originalCurrencyValue = originalPrice.currency || 'USD';
     const originalStatusValue = Boolean(originalPrice.is_active);
     
     if (currentPrice !== originalPriceValue || 
         currentCostPrice !== originalCostValue ||
         currentComparePrice !== originalCompareValue ||
         currentCurrency !== originalCurrencyValue ||
         currentPriceStatus !== originalStatusValue) {
       
       // Check if there's an actual price record ID in product_prices array
       const priceRecordId = originalProduct.product_prices?.[0]?.id;
       
       if (priceRecordId) {
         // Has existing price record - send with ID
         changes.product_prices = [{
           id: priceRecordId,
           price: currentPrice,
           cost_price: currentCostPrice,
           compare_at_price: currentComparePrice,
           currency: currentCurrency,
           is_active: currentPriceStatus
         }];
       } else {
         // No price record ID - send without ID (backend will create or update)
         changes.product_prices = [{
           price: currentPrice,
           cost_price: currentCostPrice,
           compare_at_price: currentComparePrice,
           currency: currentCurrency,
           is_active: currentPriceStatus
         }];
       }
     }
 
     // Check variants changes
     const originalVariants = originalProduct.variants || [];
     const currentVariants = formValues.variants || [];
     
     // Detect if variants array changed (additions, modifications, or deletions)
     if (currentVariants.length > 0 || originalVariants.length > 0) {
       const variantsChanged = [];
       
       currentVariants.forEach((currentVariant, index) => {
         const originalVariant = originalVariants[index];
         
         if (!originalVariant) {
           // New variant - add all fields
           variantsChanged.push({
             sku: currentVariant.sku,
             price: toFloat(currentVariant.price),
             name: currentVariant.name || '',
             barcode: currentVariant.barcode || '',
             inventory: {
               quantity: toInteger(currentVariant.inventory?.quantity)
             }
           });
         } else {
           // Check if existing variant changed
           const variantChanges = {};
           let hasChange = false;
           
           if (currentVariant.sku !== originalVariant.sku) {
             variantChanges.sku = currentVariant.sku;
             hasChange = true;
           }
           if (toFloat(currentVariant.price) !== (originalVariant.price || 0)) {
             variantChanges.price = toFloat(currentVariant.price);
             hasChange = true;
           }
           if ((currentVariant.name || '') !== (originalVariant.name || '')) {
             variantChanges.name = currentVariant.name || '';
             hasChange = true;
           }
           if ((currentVariant.barcode || '') !== (originalVariant.barcode || '')) {
             variantChanges.barcode = currentVariant.barcode || '';
             hasChange = true;
           }
           
           const currentQty = toInteger(currentVariant.inventory?.quantity);
           const originalQty = originalVariant.inventory?.[0]?.quantity || 0;
           if (currentQty !== originalQty) {
             variantChanges.inventory = { quantity: currentQty };
             hasChange = true;
           }
           
           if (hasChange) {
             variantChanges.id = originalVariant.id; // Include variant ID for update
             variantsChanged.push(variantChanges);
           }
         }
       });
       
       // Check if number of variants changed (deletion detected)
       if (currentVariants.length !== originalVariants.length || variantsChanged.length > 0) {
         // Send all current variants (backend will handle deletions by comparing)
         changes.variants = currentVariants.map((variant, index) => {
           const original = originalVariants[index];
           return {
             ...(original?.id && { id: original.id }),
             sku: variant.sku,
             price: toFloat(variant.price),
             name: variant.name || '',
             barcode: variant.barcode || '',
             inventory: {
               quantity: toInteger(variant.inventory?.quantity)
             }
           };
         });
       }
     }
 
     return changes;
   };
 
   const handleSubmit = async (values) => {
     setLoading(true);
     try {
 
       // Get auth token from Redux store
       const token = user?.token;
 
       if (!token) {
         message.error(t("auth.tokenMissing", "Authentication token not found. Please login again."));
         navigate("/sign-in");
         setLoading(false);
         return;
       }

       // Validate required fields for publishing
       if (!values.seller_account) {
         message.error(t("validation.sellerAccountRequired", "Please select a seller account"));
         setLoading(false);
         return;
       }

       if (!values.sku) {
         message.error(t("validation.skuRequired", "Product SKU is required"));
         setLoading(false);
         return;
       }

       if (!productId) {
         message.error(t("validation.productIdRequired", "Product ID is missing"));
         setLoading(false);
         return;
       }

       // ============================================================
       // Detect Changed Fields
       // ============================================================
       let changedFields = {};
       
       if (originalData) {
         // Track only changed fields
         changedFields = getChangedFields(originalData, values);
         
         // Check if images have changed
         const originalImageUrls = (originalData.images || []).map(img => img.url).sort();
         const currentImageUrls = (values.raw_images || []).map(img => img.url).filter(Boolean).sort();
         const imagesChanged = JSON.stringify(originalImageUrls) !== JSON.stringify(currentImageUrls);
         
         if (imagesChanged && values.raw_images && values.raw_images.length > 0) {
           // Map images to media format
           changedFields.media = values.raw_images.map((img, index) => ({
             url: img.url,
             type: 'image',
             position: index,
             alt_text: values.name_en || ''
           }));
         }
       } else {
         console.log("No original data available - cannot track changes");
       }

       // ============================================================
       // Build Platform Mapping Payload (following add-product structure)
       // ============================================================
       
       // Helper functions (same as add-product)
       const toFloat = (val) => val ? parseFloat(val) : 0;
       const toInteger = (val) => val ? parseInt(val, 10) : 0;
       const toBoolean = (val) => val === true || val === "true" || val === 1;

       const platformMapping = {
         // Platform-specific name fields
         platform_name: values.name_en || '',
         platform_name_en: values.name_en || '',
         platform_name_ar: values.name_ar || '',
         
         // Platform SKU and product ID
         platform_sku: values.sku || '',
         platform_upc_ean: values.upc || '',
         platform_product_id: values.product_id || values.sku || '',
         
         // Status
         platform_status: values.status || 'active',
         
         // Descriptions
         platform_description: values.description_en || '',
         platform_description_en: values.description_en || '',
         platform_description_ar: values.description_ar || '',
         platform_short_description: values.short_description_en || '',
         platform_short_description_en: values.short_description_en || '',
         platform_short_description_ar: values.short_description_ar || '',
         
         // Meta fields
         platform_meta_title: values.meta_title || '',
         platform_meta_description: values.meta_desc || '',
         platform_meta_keywords: values.meta_keywords || '',
         
         // Pricing
         platform_price: toFloat(values.price),
         platform_currency: values.currency || 'USD',
         
         // Product type and attributes
         product_type: values.product_type || 'physical',
         
         // Boolean fields
         is_downloadable: toBoolean(values.downloadable),
         is_virtual: toBoolean(values.virtual),
         requires_shipping: toBoolean(values.req_shipping),
         is_taxable: toBoolean(values.taxable),
         
         // Quantity constraints
         min_order_quantity: toInteger(values.min_order_qty) || 1,
         max_order_quantity: toInteger(values.max_order_qty) || 0,
       };

       // Weight & Dimensions (if provided)
       if (values.weight) {
         platformMapping.weight = toFloat(values.weight);
         platformMapping.weight_unit = values.weight_unit || 'kg';
       }
       if (values.length || values.width || values.height) {
         if (values.length) platformMapping.length = toFloat(values.length);
         if (values.width) platformMapping.width = toFloat(values.width);
         if (values.height) platformMapping.height = toFloat(values.height);
         platformMapping.dimension_unit = values.dim_unit || 'cm';
       }

       // If editing existing platform mapping, include the ID
       if (originalData?.id) {
         platformMapping.id = originalData.id;
       }

       // Add brands if selected
       if (values.brand) {
         platformMapping.brands = [];
         if (originalData?.brands && originalData.brands.length > 0) {
           // Use existing brand mapping
           platformMapping.brands = originalData.brands.map(b => ({
             id: b.id,
             brand_id: parseInt(values.brand)
           }));
         } else {
           // Create new brand mapping
           platformMapping.brands = [{
             brand_id: parseInt(values.brand)
           }];
         }
       }

       // Add categories if selected
       if (values.category) {
         platformMapping.categories = [];
         if (originalData?.categories && originalData.categories.length > 0) {
           // Use existing category mapping
           platformMapping.categories = originalData.categories.map(c => ({
             id: c.id,
             category_id: parseInt(values.category),
             is_primary: c.is_primary || true
           }));
         } else {
           // Create new category mapping
           platformMapping.categories = [{
             category_id: parseInt(values.category),
             is_primary: true
           }];
         }
       }

       // Add prices - include all price fields
       if (originalData?.prices && originalData.prices.length > 0) {
         platformMapping.prices = originalData.prices.map(p => ({
           id: p.id,
           product_price_id: p.product_price_id,
           price: toFloat(values.price),
           cost_price: toFloat(values.cost),
           compare_at_price: toFloat(values.compare_price),
           currency: values.currency || 'USD',
           is_active: toBoolean(values.price_status)
         }));
       } else {
         // Create new price entry if no existing prices
         platformMapping.prices = [{
           price: toFloat(values.price),
           cost_price: toFloat(values.cost),
           compare_at_price: toFloat(values.compare_price),
           currency: values.currency || 'USD',
           is_active: toBoolean(values.price_status)
         }];
       }

       // Add inventory - include all inventory fields
       if (originalData?.inventory && originalData.inventory.length > 0) {
         platformMapping.inventory = originalData.inventory.map(inv => ({
           id: inv.id,
           product_inventory_id: inv.product_inventory_id,
           quantity: toInteger(values.quantity),
           reserved_quantity: toInteger(values.reserved_qty),
           low_stock_threshold: toInteger(values.low_stock),
           allow_backorders: toBoolean(values.allow_backorder),
           location_id: values.location || null
         }));
       } else {
         // Create new inventory entry if no existing inventory
         platformMapping.inventory = [{
           quantity: toInteger(values.quantity),
           reserved_quantity: toInteger(values.reserved_qty),
           low_stock_threshold: toInteger(values.low_stock),
           allow_backorders: toBoolean(values.allow_backorder),
           location_id: values.location || null
         }];
       }

       // Add media/images
       if (values.raw_images && values.raw_images.length > 0) {
         platformMapping.media = values.raw_images.map((img, index) => {
           const mediaObj = {
             position: index,
             url: img.url || img.thumbUrl,
             type: 'image',
             alt_text: values.name_en || ''
           };
           // If image has an ID (existing image), include product_media_id
           if (img.uid && !img.uid.toString().startsWith('-')) {
             mediaObj.product_media_id = parseInt(img.uid);
           }
           return mediaObj;
         });
       }

       // Add product_attributes - handle updates with IDs from form values
       if (values.product_attributes && values.product_attributes.length > 0) {
         platformMapping.product_attributes = values.product_attributes.map((attr, index) => {
           const attrPayload = {
             name: attr.name,
             slug: slugify(attr.name),
             type: attr.type,
             is_variant_attribute: true,
             position: index,
             values: attr.values?.map((val, valIndex) => ({
               value: val.value,
               slug: slugify(val.value),
               price: parseFloat(val.price) || 0.00,
               position: valIndex,
               ...(val.id && { id: val.id }), // Include value ID if exists
               ...(val.image_url && { image_url: val.image_url }),
               ...(val.color_code && { color_code: val.color_code })
             })) || []
           };
           
           // Include attribute ID if exists (for updates)
           if (attr.id) {
             attrPayload.id = attr.id;
           }
           
           return attrPayload;
         });
       }

       // Add variants - include full variant data like add-product
       if (values.variants && values.variants.length > 0) {
         platformMapping.variants = values.variants.map((variant, index) => {
           const variantObj = {
             sku: variant.sku || '',
             price: toFloat(variant.price),
             name: variant.name || '',
             barcode: variant.barcode || '',
             inventory: {
               quantity: toInteger(variant.inventory?.quantity),
               stock_status: 'in_stock'
             }
           };

           // If editing and originalData has variants, include IDs
           if (originalData?.variants && originalData.variants[index]) {
             const origVariant = originalData.variants[index];
             variantObj.id = origVariant.id;
             variantObj.variant_id = origVariant.variant_id;

             // Add variant prices with IDs
             if (origVariant.variantPricePlatformMappings && origVariant.variantPricePlatformMappings.length > 0) {
               variantObj.prices = origVariant.variantPricePlatformMappings.map(vp => ({
                 product_variant_price_id: vp.product_variant_price_id,
                 price: toFloat(variant.price),
                 currency: values.currency || 'USD'
               }));
             }

             // Add variant inventory with IDs
             if (origVariant.variantInventoryPlatformMappings && origVariant.variantInventoryPlatformMappings.length > 0) {
               variantObj.inventory = origVariant.variantInventoryPlatformMappings.map(vi => ({
                 product_variant_inventory_id: vi.product_variant_inventory_id,
                 quantity: toInteger(variant.inventory?.quantity)
               }))[0]; // Take first one
             }
           }

           return variantObj;
         });
       } else if (originalData?.variants && originalData.variants.length > 0) {
         // Keep existing variants structure if no form variants but originalData has them
         platformMapping.variants = originalData.variants.map(variant => {
           const variantObj = {
             id: variant.id,
             variant_id: variant.variant_id
           };

           // Add variant prices
           if (variant.variantPricePlatformMappings && variant.variantPricePlatformMappings.length > 0) {
             variantObj.prices = variant.variantPricePlatformMappings.map(vp => ({
               product_variant_price_id: vp.product_variant_price_id
             }));
           }

           // Add variant inventory
           if (variant.variantInventoryPlatformMappings && variant.variantInventoryPlatformMappings.length > 0) {
             variantObj.inventory = variant.variantInventoryPlatformMappings.map(vi => ({
               product_variant_inventory_id: vi.product_variant_inventory_id
             }));
           }

           return variantObj;
         });
       }

       // Determine method: POST for new publish, PUT for editing existing
       const isEditingPlatform = Boolean(originalData?.id);
       const apiMethod = isEditingPlatform ? 'put' : 'post';

       let publishPayload;

       if (isEditingPlatform) {
         // PUT - Use platform_mappings structure for updating existing
         publishPayload = {
           platform_mappings: [platformMapping]
         };
         console.log("Updating existing platform mapping with PUT:", publishPayload);
       } else {
         // POST - Use simple structure with changed fields for creating new
         publishPayload = {
           platform_product_id: values.sku,
           ...changedFields // Include any changed product fields
         };
         
         // Add user_credential_id only when not from catalog (catalog uses product_catalog_id)
         if (isFromCatalog && location.state?.platformData?.id) {
           publishPayload.product_catalog_id = location.state.platformData.id;
         } else {
           publishPayload.user_credential_id = values.seller_account;
         }
         
         // Transform product_attributes (Options/Attributes) for POST
         if (values.product_attributes && values.product_attributes.length > 0) {
           publishPayload.product_attributes = values.product_attributes.map(attr => ({
             name: attr.name,
             slug: slugify(attr.name),
             type: attr.type,
             is_variant_attribute: true,
             values: attr.values?.map(val => ({
               value: val.value,
               slug: slugify(val.value),
               price: parseFloat(val.price) || 0.00,
               ...(val.image_url && { image_url: val.image_url }),
               ...(val.color_code && { color_code: val.color_code })
             })) || []
           }));
         }
         
         console.log("Creating new platform mapping with POST:", publishPayload);
       }

       const response = await MakeApiCall(
         `products/${productId}/platform-data`,
         apiMethod,
         publishPayload,
         true,
         {},
         token
       );

       console.log("API response:", response);
       
       if (response.status || response.success) {
         // Show appropriate success message based on context
         const successMessage = isFromCatalog 
           ? t("products.updateSuccess", "Product updated successfully!")
           : t("products.publishSuccess", "Product published successfully!");
         message.success(successMessage);
         // Navigate back to catalog if coming from catalog, otherwise to products
         if (isFromCatalog && catalogId) {
           navigate(`/catalog?catalog_id=${catalogId}`);
         } else {
           navigate("/products");
         }
       } else {
         // API Error
         const errorMessage = t("products.publishError", "Failed to publish product");
         
         // Show API error message if available
         const displayMessage = response.message || response.error || errorMessage;
         
         message.error(displayMessage, 5); // Show for 5 seconds
         console.error("API Error:", response);
       }
       
     } catch (error) {
       // Exception
       console.error("Product publish error:", error);
       console.error("Error response data:", error.response?.data);
       
       const fallbackMessage = t("products.publishError", "Failed to publish product");
       
       // Extract error message from API response - handle wrapped response structure
       let apiMessage = null;
       
       if (error.response?.data) {
         const responseData = error.response.data;
         // Try different response structures
         apiMessage = responseData.message 
           || responseData.error 
           || (responseData.errors && Array.isArray(responseData.errors) 
               ? responseData.errors.join(', ') 
               : null);
       }
       
       const displayMessage = apiMessage || error.message || fallbackMessage;
       
       message.error(displayMessage, 5); // Show for 5 seconds
     } finally {
       setLoading(false);
     }
   };
 
  return (
    <Wrapper style={{ padding: "20px", margin: '0px' }}>
      <GlobalSelectStyle />
      
      {/* Show loading spinner while fetching product data */}
      {loading && !productLoadedRef.current ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
          <RootLoading />
        </div>
      ) : (
      <Form form={form} layout="vertical" onFinish={handleSubmit} style={{margin:'0px'}}>
        
        {/* --- Header Actions --- */}
        <Row gutter={[16, 16]} style={{ marginBottom: "8px" }}>
          <Col span={24}>
                <div>
                <h2 style={{ margin: 0, fontSize: "22px", fontWeight: 700, color: "#1a1a1a" }}>
                  {isFromCatalog 
                    ? t("products.editProduct", "Edit Product")
                    : t("products.publishMarketplaceProduct", "Publish Marketplace Product")
                  }
                </h2>
                <p style={{ margin: "4px 0 0", color: "#999", fontSize: "14px" }}>
                  {isFromCatalog 
                    ? t("products.updateProduct", "Update Product")
                    : t("products.publishProductDescription", "Publish Product")
                  }
                </p>
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <Button 
                  onClick={handleDiscard}
                  style={{ 
                    color: "#ff4d4f", 
                    borderColor: "#ff4d4f",
                     backgroundColor: "#F5F5F5",  
                    height: "40px", 
                    padding: "0 24px" 
                  }}
                >
                  {t("buttons.cancel", "Cancel")}
                </Button>
                <Tooltip 
                  title={
                    availableSellerAccounts.length === 0 
                      ? t("products.allAccountsPublished", "Product is already published on all associated seller accounts")
                      : ""
                  }
                >
                  <Button
                    type="primary"
                    icon={
                      <svg width="18" height="18" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M5 2V5M5 8V5M5 5H8M5 5H2" stroke="white" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    }
                    onClick={() => form.submit()}
                    loading={loading}
                    disabled={availableSellerAccounts.length === 0}
                    style={{ backgroundColor: "#11263C", borderColor: "#11263C", height: "40px", padding: "0 24px" }}
                  >
                    {isFromCatalog 
                      ? t("products.updateProduct", "Update Product")
                      : t("products.publish", "Publish")
                    }
                  </Button>
                </Tooltip>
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
                <Col span={24}>
                  {isFromCatalog ? (
                    // When coming from catalog, show Marketplace as display field
                    <>
                      <Form.Item 
                        label={t("products.marketplace", "Marketplace")} 
                        style={{marginBottom: '8px'}}
                      >
                        <Input 
                          style={{...inputStyle, width: '49.3%'}} 
                          value={marketplaceName || "-"}
                          disabled
                          readOnly
                        />
                      </Form.Item>
                      {/* Hidden field to bypass seller_account validation when from catalog */}
                      <Form.Item name="seller_account" hidden initialValue="catalog">
                        <Input />
                      </Form.Item>
                    </>
                  ) : originalData?.userCredential ? (
                    // When editing existing platform with userCredential object from API (stored in originalData/matchingMapping)
                    <>
                      <Form.Item 
                        label={t("products.sellerAccount", "Seller Account")} 
                        style={{marginBottom: '8px'}}
                      >
                        <Input 
                          style={{...inputStyle, width: '49.3%'}} 
                          value={`${originalData.userCredential.source} - ${originalData.userCredential.seller_name}`}
                          disabled
                          readOnly
                        />
                      </Form.Item>
                      {/* Hidden field with the credential ID */}
                      <Form.Item name="seller_account" hidden initialValue={originalData.userCredential.id}>
                        <Input />
                      </Form.Item>
                    </>
                  ) : originalData?.user_credential_id || location.state?.platformData?.user_credential_id ? (
                    // When editing existing platform with only credential ID, look it up from sellerAccounts
                    (() => {
                      const credentialId = originalData?.user_credential_id || location.state?.platformData?.user_credential_id;
                      const matchingCredential = sellerAccounts.find(acc => acc.id === credentialId);
                      const displayValue = matchingCredential 
                        ? `${matchingCredential.source} - ${matchingCredential.seller_name}`
                        : `Loading...`;
                      
                      return (
                        <>
                          <Form.Item 
                            label={t("products.sellerAccount", "Seller Account")} 
                            style={{marginBottom: '8px'}}
                          >
                            <Input 
                              style={{...inputStyle, width: '49.3%'}} 
                              value={displayValue}
                              disabled
                              readOnly
                            />
                          </Form.Item>
                          {/* Hidden field with the credential ID */}
                          <Form.Item name="seller_account" hidden initialValue={credentialId}>
                            <Input />
                          </Form.Item>
                        </>
                      );
                    })()
                  ) : (
                    // Normal publish flow, show Seller Account dropdown
                    <Form.Item 
                      label={t("products.sellerAccount", "Seller Account")} 
                      name="seller_account" 
                      rules={[
                        { required: true, message: t("validation.required") }
                      ]} 
                      style={{marginBottom: '8px'}}
                    >
                      <Select 
                        style={{...selectStyle, width: '49.3%'}} 
                        placeholder={
                          availableSellerAccounts.length === 0 
                            ? t("products.noAvailableAccounts", "No available seller accounts")
                            : t("products.selectSellerAccount", "Select Seller Account")
                        }
                        disabled={availableSellerAccounts.length === 0}
                        notFoundContent={t("products.noAvailableAccounts", "No available seller accounts")}
                      >
                        {availableSellerAccounts.map((account) => (
                          <Option key={account.id} value={account.id}>
                            {account.source} - {account.seller_name}
                          </Option>
                        ))}
                      </Select>
                    </Form.Item>
                  )}
                </Col>
                <Col span={12}>
                  <Form.Item 
                    label={t("products.englishName", "English Name")} 
                    name="name_en" 
                    rules={[
                      { required: true, message: t("validation.required") },
                      { max: 255, message: t("validation.maxLength", "Maximum 255 characters allowed") },
                      { whitespace: true, message: t("validation.noWhitespace", "Cannot contain only whitespace") },
                      { 
                        pattern: VALIDATION_PATTERNS.englishText, 
                        message: t("validation.englishOnly", "Only English characters (A-Z, a-z, 0-9, spaces, .,()&) allowed") 
                      }
                    ]} 
                    style={{marginBottom: '8px'}}
                  >
                    <Input style={inputStyle} placeholder={t("products.englishName", "English Name")} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item 
                    label={t("products.arabicName", "Arabic Name")} 
                    name="name_ar" 
                    rules={[
                      { max: 255, message: t("validation.maxLength", "Maximum 255 characters allowed") },
                      { whitespace: true, message: t("validation.noWhitespace", "Cannot contain only whitespace") },
                      { 
                        pattern: VALIDATION_PATTERNS.arabicText, 
                        message: t("validation.arabicOnly", "Only Arabic characters, numbers, spaces, and -_.,() allowed") 
                      }
                    ]} 
                    style={{marginBottom: '8px'}}
                  >
                    <Input style={inputStyle} placeholder={t("products.arabicName", "Arabic Name")} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item 
                    label={t("products.shortEnglishDescription", "Short English Description")} 
                    name="short_description_en" 
                    rules={[
                      { whitespace: true, message: t("validation.noWhitespace", "Cannot contain only whitespace") },
                      { 
                        pattern: VALIDATION_PATTERNS.englishDescription, 
                        message: t("validation.englishDescOnly", "Only English characters, newlines, and -_'.,()& allowed") 
                      }
                    ]} 
                    style={{marginBottom: '8px'}}
                  >
                    <Input style={inputStyle} placeholder={t("products.shortEnglishDescription", "Short English Description")} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item 
                    label={t("products.shortArabicDescription", "Short Arabic Description")} 
                    name="short_description_ar" 
                    rules={[
                      { whitespace: true, message: t("validation.noWhitespace", "Cannot contain only whitespace") },
                      { 
                        pattern: VALIDATION_PATTERNS.arabicDescription, 
                        message: t("validation.arabicDescOnly", "Only Arabic characters, numbers, newlines, and '.,() allowed") 
                      }
                    ]} 
                    style={{marginBottom: '8px'}}
                  >
                    <Input style={inputStyle} placeholder={t("products.shortArabicDescription", "Short Arabic Description")} />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item 
                    label={t("products.englishDescription", "English Description")} 
                    name="description_en" 
                    rules={[
                      { whitespace: true, message: t("validation.noWhitespace", "Cannot contain only whitespace") },
                      { 
                        pattern: VALIDATION_PATTERNS.englishDescription, 
                        message: t("validation.englishDescOnly", "Only English characters, newlines, and -_'.,()& allowed") 
                      }
                    ]} 
                    style={{marginBottom: '8px'}}
                  >
                    <TextArea rows={4} style={inputStyle} placeholder={t("products.englishDescription", "English Description")} />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item 
                    label={t("products.arabicDescription", "Arabic Description")} 
                    name="description_ar" 
                    rules={[
                      { whitespace: true, message: t("validation.noWhitespace", "Cannot contain only whitespace") },
                      { 
                        pattern: VALIDATION_PATTERNS.arabicDescription, 
                        message: t("validation.arabicDescOnly", "Only Arabic characters, numbers, newlines, and '.,() allowed") 
                      }
                    ]} 
                    style={{marginBottom: '8px'}}
                  >
                    <TextArea rows={4} style={inputStyle} placeholder={t("products.arabicDescription", "Arabic Description")} />
                  </Form.Item>
                </Col>
                {/* Brand & Category Row */}
                <Col span={12}>
                   <Form.Item 
                     label={t("products.brand", "Brand")} 
                     name="brand" 
                     rules={[
                       { required: true, message: t("validation.required") }
                     ]} 
                     style={{marginBottom: '8px'}}
                   >
                     <Select 
                       style={selectStyle} 
                       placeholder={t("products.brand", "Brand")}
                       showSearch
                       filterOption={(input, option) =>
                         option.children.toLowerCase().includes(input.toLowerCase())
                       }
                     >
                       {brands.map(brand => (
                         <Option key={brand.id} value={brand.id.toString()}>
                           {getDisplayName(brand)}
                         </Option>
                       ))}
                     </Select>
                   </Form.Item>
                </Col>
                <Col span={12}>
                   <Form.Item 
                     label={t("products.category", "Category")} 
                     name="category" 
                     rules={[
                       { required: true, message: t("validation.required") }
                     ]} 
                     style={{marginBottom: '8px'}}
                   >
                     <Select 
                       style={selectStyle} 
                       placeholder={t("products.category", "Category")}
                       showSearch
                       filterOption={(input, option) =>
                         option.children.toLowerCase().includes(input.toLowerCase())
                       }
                     >
                       {categories.map(category => (
                         <Option key={category.id} value={category.id.toString()}>
                           {getDisplayName(category)}
                         </Option>
                       ))}
                     </Select>
                   </Form.Item>
                </Col>
                {/* Brand & Category Row */}
                <Col span={12}>
                   <Form.Item 
                     label={t("products.producttype", "Product Type")} 
                     name="product_type" 
                     rules={[
                       { required: true, message: t("validation.required") },
                       { max: 100, message: t("validation.maxLength100", "Maximum 100 characters allowed") }
                     ]} 
                     style={{marginBottom: '8px'}}
                   >
                     <Select style={selectStyle} placeholder={t("products.producttype", "Product Type")}>
                       <Option value="physical">{t("products.physical", "Physical")}</Option>
                       <Option value="group_product">{t("products.groupProduct", "Group Product")}</Option>
                       <Option value="service">{t("products.service", "Service")}</Option>
                       <Option value="digital">{t("products.digital", "Digital")}</Option>
                       <Option value="food">{t("products.food", "Food")}</Option>
                       <Option value="donation">{t("products.donation", "Donation")}</Option>
                       <Option value="booking">{t("products.booking", "Booking")}</Option>
                       <Option value="codes">{t("products.codes", "Codes")}</Option>
                     </Select>
                   </Form.Item>
                </Col>
                <Col span={12}>
                   <Form.Item 
                     label={t("products.status", "Status")} 
                     name="status" 
                     rules={[
                       { required: true, message: t("validation.required") }
                     ]} 
                     style={{marginBottom: '8px'}}
                   >
                     <Select style={selectStyle} placeholder={t("products.status", "Status")}>
                       <Option value="active">{t("products.active", "Active")}</Option>
                       <Option value="inactive">{t("products.inactive", "Inactive")}</Option>
                     </Select>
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
              <Form.Item
                name="raw_images"
                valuePropName="fileList"
                getValueFromEvent={(e) => {
                  if (Array.isArray(e)) {
                    return e;
                  }
                  return e?.fileList;
                }}
              >
                <Dragger
                  style={{ 
                    padding: '122px 0', 
                    background: '#fff', 
                    border: '2px dashed #d9d9d9',
                    borderRadius: '8px',
                    marginBottom: '24px'
                  }}
                  showUploadList={false}
                  multiple
                  beforeUpload={(file) => {
                    // Validation 1: Check file type (JPG/PNG only)
                    const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
                    if (!isJpgOrPng) {
                      message.error(
                        t("validation.imageTypeError")
                      );
                      return Upload.LIST_IGNORE;
                    }

                    // Validation 2: Check file size (max 1MB)
                    const isLt1M = file.size / 1024 / 1024 < 1;
                    if (!isLt1M) {
                      message.error(
                        t("validation.imageSizeError")
                      );
                      return Upload.LIST_IGNORE;
                    }

                    // Prevent automatic upload (we'll handle it manually on form submit)
                    return false;
                  }}
                >
                  <p style={{ fontSize: '16px', color: '#666', margin: '0 0 8px' }}>
                    {t("products.dragAndDrop", "Drag and Drop here")}
                  </p>
                  <p style={{ margin: "4px 0", color: "#999" }}>{t("products.or", "Or")}</p>
                  <p style={{ fontWeight: 600, marginTop: '8px', cursor: 'pointer', textDecoration: 'underline', fontSize: '16px', color: '#118AB2' }}>
                    {t("products.browse", "Browse")}
                  </p>
                </Dragger>
              </Form.Item>
              
              {/* Uploaded Images Preview */}
              <Form.Item noStyle shouldUpdate={(prevValues, currentValues) => prevValues.raw_images !== currentValues.raw_images}>
                {({ getFieldValue }) => {
                  const fileList = getFieldValue('raw_images') || [];
                  
                  if (fileList.length === 0) {
                    // Show placeholder grid when no images uploaded
                    return (
                      <Row gutter={[12, 12]} style={{ marginTop: 'auto' }}>
                        {[1,2,3,4].map(i => (
                          <Col span={6} key={i}>
                            <div style={{ width: '100%', aspectRatio: '1/1', background: '#E8E8E8', borderRadius: '6px' }} />
                          </Col>
                        ))}
                      </Row>
                    );
                  }

                  // Show uploaded images with horizontal scroll
                  return (
                    <div style={{ 
                      overflowX: 'auto',
                      overflowY: 'hidden',
                      whiteSpace: 'nowrap',
                      paddingBottom: '8px',
                      marginTop: '0'
                    }}>
                      <div style={{ 
                        display: 'inline-flex', 
                        gap: '12px'
                      }}>
                        {fileList.map((file, index) => {
                          const imageUrl = file.originFileObj 
                            ? URL.createObjectURL(file.originFileObj)
                            : file.url || file.thumbUrl;
                          
                          return (
                            <div 
                              key={file.uid || index}
                              style={{ 
                                width: '100px',
                                height: '100px',
                                flexShrink: 0,
                                background: '#E8E8E8', 
                                borderRadius: '6px',
                                overflow: 'hidden',
                                position: 'relative'
                              }}
                            >
                              <img 
                                src={imageUrl} 
                                alt={file.name}
                                style={{ 
                                  width: '100%', 
                                  height: '100%', 
                                  objectFit: 'cover' 
                                }}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                }}
              </Form.Item>
            </Card>
          </Col>
        </Row>

        {/* --- GRID SECTION (3 Columns) --- */}
        <Row gutter={[12, 12]}>
          
          {/* 1. Identifiers */}
          <Col xs={24} className="product-grid-card-col">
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
                  <Form.Item 
                    label={t("products.minOrderQty", "Min Order Quantity")} 
                    name="min_order_qty"
                    rules={[
                      { 
                        pattern: VALIDATION_PATTERNS.integer, 
                        message: t("validation.integerOnly", "Must be a valid integer") 
                      }
                    ]}
                    initialValue="1"
                  >
                    <Select placeholder="0" style={selectStyle}>
                      {[...Array(100)].map((_, i) => (
                        <Option key={i + 1} value={(i + 1).toString()}>{i + 1}</Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item 
                    label={t("products.maxOrderQty", "Max Order Quantity")} 
                    name="max_order_qty"
                    dependencies={['min_order_qty']}
                    rules={[
                      { 
                        pattern: VALIDATION_PATTERNS.integer, 
                        message: t("validation.integerOnly", "Must be a valid integer") 
                      },
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          const minQty = getFieldValue('min_order_qty');
                          if (!value || !minQty || parseInt(value) >= parseInt(minQty)) {
                            return Promise.resolve();
                          }
                          return Promise.reject(
                            new Error(t("validation.maxGreaterThanMin", "Max quantity must be greater than or equal to min quantity"))
                          );
                        },
                      }),
                    ]}
                  >
                    <Input style={inputStyle} placeholder="0" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item 
                    label={t("products.sku", "SKU")} 
                    name="sku"
                    rules={[
                      { required: true, message: t("validation.required") },
                      { max: 100, message: t("validation.maxLength100", "Maximum 100 characters allowed") },
                      { whitespace: true, message: t("validation.noWhitespace", "Cannot contain only whitespace") }
                    ]}
                  >
                    <Input style={inputStyle} placeholder={t("products.sku", "SKU")} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item 
                    label={t("products.upc", "UPC")} 
                    name="upc"
                    rules={[
                      { max: 50, message: t("validation.maxLength50", "Maximum 50 characters allowed") }
                    ]}
                  >
                    <Input style={inputStyle} placeholder={t("products.upcPlaceholder", "Enter UPC")} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item 
                    label={t("products.downloadable", "Downloadable")} 
                    name="downloadable"
                  >
                    <Select placeholder={t("products.downloadable", "Downloadable")} style={selectStyle}>
                      <Option value="true">{t("common.yes", "Yes")}</Option>
                      <Option value="false">{t("common.no", "No")}</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item 
                    label={t("products.virtual", "Virtual")} 
                    name="virtual"
                  >
                    <Select placeholder={t("products.virtual", "Virtual")} style={selectStyle}>
                      <Option value="true">{t("common.yes", "Yes")}</Option>
                      <Option value="false">{t("common.no", "No")}</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>

          {/* 2. Inventory */}
          <Col xs={24} className="product-grid-card-col">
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
              <Row gutter={10}>
                {/* Row 1: Quantity | Reserved Quantity */}
                <Col xs={24} sm={12}>
                  <Form.Item
                    label={t("products.quantity", "Quantity")}
                    name="quantity"
                    labelCol={{ style: { whiteSpace: 'nowrap', width: 140 } }}
                    wrapperCol={{ style: { width: '100%' } }}
                    rules={[
                      {
                        pattern: VALIDATION_PATTERNS.integer,
                        message: t("validation.integerOnly", "Please enter a valid number")
                      }
                    ]}
                    initialValue="0"
                  >
                    <Input style={inputStyle} placeholder="0" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label={t("products.reservedQty", "Reserved Quantity")}
                    name="reserved_qty"
                    labelCol={{ style: { whiteSpace: 'nowrap', width: 140 } }}
                    wrapperCol={{ style: { width: '100%' } }}
                    rules={[
                      {
                        pattern: VALIDATION_PATTERNS.integer,
                        message: t("validation.integerOnly", "Please enter a valid number")
                      }
                    ]}
                    initialValue="0"
                  >
                    <Input style={inputStyle} placeholder="0" />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={10}>
                {/* Row 2: Low Stock Threshold | Allow BackOrder */}
                <Col xs={24} sm={12}>
                  <Form.Item
                    label={t("products.lowStockThreshold", "Low Stock Threshold")}
                    name="low_stock"
                    labelCol={{ style: { whiteSpace: 'nowrap', width: 140 } }}
                    wrapperCol={{ style: { width: '100%' } }}
                    rules={[
                      {
                        pattern: VALIDATION_PATTERNS.integer,
                        message: t("validation.integerOnly", "Please enter a valid number")
                      }
                    ]}
                    initialValue="0"
                  >
                    <Input style={inputStyle} placeholder="0" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label={t("products.allowBackOrder", "Allow BackOrder")}
                    name="allow_backorder"
                    labelCol={{ style: { whiteSpace: 'nowrap', width: 140 } }}
                    wrapperCol={{ style: { width: '100%' } }}
                  >
                    <Select placeholder={t("products.allowBackOrder", "Allow BackOrder")} style={selectStyle}>
                      <Option value="true">{t("common.yes", "Yes")}</Option>
                      <Option value="false">{t("common.no", "No")}</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={10}>
                {/* Row 3: Location (full width) */}
                <Col xs={24}>
                  <Form.Item
                    label={t("products.location", "Location")}
                    name="location"
                    labelCol={{ style: { whiteSpace: 'nowrap', width: 140 } }}
                    wrapperCol={{ style: { width: '100%' } }}
                    rules={[
                      { max: 255, message: t("validation.maxLength", "Maximum 255 characters allowed") }
                    ]}
                  >
                    <Select placeholder={t("products.location", "Location")} style={selectStyle}>
                      <Option value="warehouse-a">Warehouse A</Option>
                      <Option value="warehouse-b">Warehouse B</Option>
                      <Option value="warehouse-c">Warehouse C</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>

          {/* 3. Price */}
          <Col xs={24} className="product-grid-card-col">
            <Card
              title={<span style={titleStyle}>
                <img src="/assets/SAR.png" alt="SAR" style={{ width: "16px", height: "16px" }} />
                {" "}{t("products.price", "Price")}
              </span>}
              bordered={false}
              style={cardStyle}
              headStyle={cardHeadStyle}
            >
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item 
                    label={t("products.price", "Price")} 
                    name="price"
                    rules={[
                      { required: true, message: t("validation.required") },
                      { 
                        pattern: VALIDATION_PATTERNS.decimal, 
                        message: t("validation.invalidPrice", "Enter a valid price (e.g., 10.99)") 
                      },
                      {
                        validator: (_, value) => {
                          if (value && parseFloat(value) <= 0) {
                            return Promise.reject(new Error(t("validation.priceGreaterThanZero", "Price must be greater than 0")));
                          }
                          return Promise.resolve();
                        }
                      }
                    ]}
                  >
                    <Input style={inputStyle} placeholder="0.00" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item 
                    label={t("products.cost", "Cost")} 
                    name="cost"
                    rules={[
                      { 
                        pattern: VALIDATION_PATTERNS.decimal, 
                        message: t("validation.invalidPrice", "Enter a valid price (e.g., 10.99)") 
                      }
                    ]}
                  >
                    <Input style={inputStyle} placeholder="0.00" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item 
                    label={t("products.compareAtPrice", "Compare at Price")} 
                    name="compare_price"
                    rules={[
                      { 
                        pattern: VALIDATION_PATTERNS.decimal, 
                        message: t("validation.invalidPrice", "Enter a valid price (e.g., 10.99)") 
                      }
                    ]}
                  >
                    <Input style={inputStyle} placeholder="0.00" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item 
                    label={t("products.currency", "Currency")} 
                    name="currency"
                    rules={[
                      { max: 10, message: t("validation.maxLength10", "Maximum 10 characters allowed") }
                    ]}
                  >
                    <Select placeholder={t("products.currency", "Currency")} style={selectStyle}>
                      <Option value="SAR">{t("products.sar", "SAR")}</Option>
                      <Option value="USD">{t("products.usd", "USD")}</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item 
                    label={t("products.taxable", "Taxable")} 
                    name="taxable"
                  >
                    <Select placeholder={t("products.taxable", "Taxable")} style={selectStyle}>
                      <Option value="true">{t("common.yes", "Yes")}</Option>
                      <Option value="false">{t("common.no", "No")}</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item 
                    label={t("products.status", "Status")} 
                    name="price_status"
                  >
                    <Select placeholder={t("products.status", "Status")} style={selectStyle}>
                      <Option value="true">{t("products.active", "Active")}</Option>
                      <Option value="false">{t("products.inactive", "Inactive")}</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>

          {/* 4. Weight & Dimensions */}
          <Col xs={24} className="product-grid-card-col">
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
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    label={t("products.weight", "Weight")}
                    name="weight"
                    labelCol={{ style: { whiteSpace: 'nowrap', width: 140 } }}
                    wrapperCol={{ style: { width: '100%' } }}
                    rules={[
                      {
                        pattern: VALIDATION_PATTERNS.dimensionDecimal,
                        message: t(
                          "validation.invalidDecimal",
                          "Enter a valid number (max 8 digits before decimal, 2 after)"
                        ),
                      },
                    ]}
                  >
                    <Input style={inputStyle} placeholder="0.0" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    label={t("products.weightUnit", "Weight Unit")}
                    name="weight_unit"
                    labelCol={{ style: { whiteSpace: 'nowrap', width: 140 } }}
                    wrapperCol={{ style: { width: '100%' } }}
                    rules={[
                      {
                        max: 10,
                        message: t(
                          "validation.maxLength10",
                          "Maximum 10 characters allowed"
                        ),
                      },
                    ]}
                  >
                    <Select placeholder={t("common.select", "Select")} style={selectStyle}>
                      <Option value="kg">{t("products.kg", "kg")}</Option>
                      <Option value="g">{t("products.g", "g")}</Option>
                      <Option value="lb">{t("products.lb", "lb")}</Option>
                      <Option value="oz">{t("products.oz", "oz")}</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    label={t("products.requiresShipping", "Requires Shipping")}
                    name="req_shipping"
                    labelCol={{ style: { whiteSpace: 'nowrap', width: 140 } }}
                    wrapperCol={{ style: { width: '100%' } }}
                  >
                    <Select placeholder={t("common.select", "Select")} style={selectStyle}>
                      <Option value="true">{t("common.yes", "Yes")}</Option>
                      <Option value="false">{t("common.no", "No")}</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              {/* Row 2: Length | Width | Height | Unit */}
              <Row gutter={10}>
                <Col xs={24} sm={12} md={6}>
                  <Form.Item
                    label={t("products.length", "Length")}
                    name="length"
                    labelCol={{ style: { whiteSpace: 'nowrap', width: 120 } }}
                    wrapperCol={{ style: { width: '100%' } }}
                    rules={[
                      {
                        pattern: VALIDATION_PATTERNS.dimensionDecimal,
                        message: t(
                          "validation.invalidDecimal",
                          "Enter a valid number (max 8 digits before decimal, 2 after)"
                        ),
                      },
                    ]}
                  >
                    <Input style={inputStyle} placeholder="0.0" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Form.Item
                    label={t("products.width", "Width")}
                    name="width"
                    labelCol={{ style: { whiteSpace: 'nowrap', width: 120 } }}
                    wrapperCol={{ style: { width: '100%' } }}
                    rules={[
                      {
                        pattern: VALIDATION_PATTERNS.dimensionDecimal,
                        message: t(
                          "validation.invalidDecimal",
                          "Enter a valid number (max 8 digits before decimal, 2 after)"
                        ),
                      },
                    ]}
                  >
                    <Input style={inputStyle} placeholder="0.0" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Form.Item
                    label={t("products.height", "Height")}
                    name="height"
                    labelCol={{ style: { whiteSpace: 'nowrap', width: 120 } }}
                    wrapperCol={{ style: { width: '100%' } }}
                    rules={[
                      {
                        pattern: VALIDATION_PATTERNS.dimensionDecimal,
                        message: t(
                          "validation.invalidDecimal",
                          "Enter a valid number (max 8 digits before decimal, 2 after)"
                        ),
                      },
                    ]}
                  >
                    <Input style={inputStyle} placeholder="0.0" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Form.Item
                    label={t("products.dimensionUnit", "Dimension Unit")}
                    name="dim_unit"
                    labelCol={{ style: { whiteSpace: 'nowrap', width: 120 } }}
                    wrapperCol={{ style: { width: '100%' } }}
                    rules={[
                      {
                        max: 10,
                        message: t(
                          "validation.maxLength10",
                          "Maximum 10 characters allowed"
                        ),
                      },
                    ]}
                  >
                    <Select placeholder={t("common.select", "Select")} style={selectStyle}>
                      <Option value="in">{t("products.in", "in")}</Option>
                      <Option value="cm">{t("products.cm", "cm")}</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>

          {/* 5. Meta Data */}
          <Col xs={24} className="product-grid-card-col">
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
                  <Form.Item
                    label={t("products.metaTitle", "Title")}
                    name="meta_title"
                    rules={[
                      {
                        max: 255,
                        message: t(
                          "validation.max255",
                          "Maximum 255 characters allowed"
                        ),
                      },
                      {
                        whitespace: true,
                        message: t(
                          "validation.noWhitespaceOnly",
                          "Cannot contain only whitespace"
                        ),
                      },
                    ]}
                  >
                    <Input style={inputStyle} placeholder={t("products.metaTitle", "Title")} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label={t("products.metaKeywords", "Key words")}
                    name="meta_keywords"
                    rules={[
                      {
                        whitespace: true,
                        message: t(
                          "validation.noWhitespaceOnly",
                          "Cannot contain only whitespace"
                        ),
                      },
                    ]}
                  >
                    <Input style={inputStyle} placeholder={t("products.metaKeywords", "Key words")} />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item
                    label={t("products.metaDescription", "Description")}
                    name="meta_desc"
                    rules={[
                      {
                        whitespace: true,
                        message: t(
                          "validation.noWhitespaceOnly",
                          "Cannot contain only whitespace"
                        ),
                      },
                    ]}
                  >
                    <Input style={inputStyle} placeholder={t("products.metaDescription", "Description")} />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>

          {/* 6. Variation - Only show when editing existing platform mapping */}
          {/* {location.state?.platformData && (
            <Col xs={24} className="product-grid-card-col">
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
              bordered={false}
              style={{ ...cardStyle, maxHeight: '278px', overflowY: 'auto' }}
              headStyle={cardHeadStyle}
            >
              <Form.List name="variants">
                {(fields, { add, remove }) => (
                  <>
                    {fields.map(({ key, name, ...restField }) => (
                      <div
                        key={key}
                        style={{
                          marginBottom: 16,
                          padding: 16,
                          border: '1px solid #f0f0f0',
                          borderRadius: 4,
                          backgroundColor: '#fafafa',
                        }}
                      >
                        <Row gutter={10}>
                          <Col span={8}>
                            <Form.Item
                              {...restField}
                              label={t("products.sku", "SKU")}
                              name={[name, 'sku']}
                              rules={[
                                {
                                  required: true,
                                  message: t("validation.required"),
                                },
                                {
                                  max: 100,
                                  message: t("validation.max100", "Maximum 100 characters allowed"),
                                },
                                {
                                  whitespace: true,
                                  message: t("validation.noWhitespaceOnly", "Cannot contain only whitespace"),
                                },
                              ]}
                            >
                              <Input style={inputStyle} placeholder={t("products.sku", "SKU")} />
                            </Form.Item>
                          </Col>
                          <Col span={8}>
                            <Form.Item
                              {...restField}
                              label={t("products.price", "Price")}
                              name={[name, 'price']}
                              rules={[
                                {
                                  required: true,
                                  message: t("validation.required"),
                                },
                                {
                                  pattern: VALIDATION_PATTERNS.decimal,
                                  message: t("validation.invalidPrice", "Enter a valid price (max 10 digits before decimal, 2 after)"),
                                },
                                {
                                  validator: (_, value) => {
                                    if (!value || parseFloat(value) > 0) {
                                      return Promise.resolve();
                                    }
                                    return Promise.reject(
                                      new Error(t("validation.priceGreaterThanZero", "Price must be greater than 0"))
                                    );
                                  },
                                },
                              ]}
                            >
                              <Input style={inputStyle} placeholder="0.00" />
                            </Form.Item>
                          </Col>
                          <Col span={8}>
                            <Form.Item
                              {...restField}
                              label={t("products.variationName", "Variation Name")}
                              name={[name, 'name']}
                              rules={[
                                {
                                  max: 255,
                                  message: t("validation.max255", "Maximum 255 characters allowed"),
                                },
                                {
                                  whitespace: true,
                                  message: t("validation.noWhitespaceOnly", "Cannot contain only whitespace"),
                                },
                              ]}
                            >
                              <Input style={inputStyle} placeholder={t("products.variationName", "e.g., Red / M")} />
                            </Form.Item>
                          </Col>
                        </Row>
                        <Row gutter={10}>
                          <Col span={8}>
                            <Form.Item
                              {...restField}
                              label={t("products.barcode", "Barcode")}
                              name={[name, 'barcode']}
                              rules={[
                                {
                                  max: 50,
                                  message: t("validation.max50", "Maximum 50 characters allowed"),
                                },
                              ]}
                            >
                              <Input style={inputStyle} placeholder={t("products.barcode", "Barcode")} />
                            </Form.Item>
                          </Col>
                          <Col span={8}>
                            <Form.Item
                              {...restField}
                              label={t("products.quantity", "Quantity")}
                              name={[name, 'inventory', 'quantity']}
                              rules={[
                                {
                                  pattern: VALIDATION_PATTERNS.integer,
                                  message: t("validation.integerOnly", "Must be a valid integer"),
                                },
                              ]}
                            >
                              <Input style={inputStyle} placeholder="0" />
                            </Form.Item>
                          </Col>
                          <Col span={8}>
                            <Button
                              type="text"
                              danger
                              onClick={() => remove(name)}
                              style={{ marginTop: 30 }}
                            >
                              {t("common.remove", "Remove")}
                            </Button>
                          </Col>
                        </Row>
                      </div>
                    ))}
                    <Form.Item>
                      <Button
                        type="dashed"
                        onClick={() => add()}
                        block
                        icon={
                          <svg width="16" height="16" viewBox="0 0 9 9" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginRight: 8 }}>
                            <path d="M4.5 0.5V4.5M4.5 8.5V4.5M4.5 4.5H8.5M4.5 4.5H0.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        }
                      >
                        {t("products.addVariation", "Add Variation")}
                      </Button>
                    </Form.Item>
                  </>
                )}
              </Form.List>
            </Card>
            </Col>
          )} */}

          {/* 7. Options/Attributes - Only show when creating new publish */}
            <Col xs={24} className="product-grid-card-col">
              <Card
              title={
                <span style={titleStyle}>
                  <svg width="16" height="16" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 3.5V8.5C9 8.81 8.99 9.085 8.955 9.33C8.81 10.645 8.19 11 6.5 11H5.5C3.81 11 3.19 10.645 3.045 9.33C3.01 9.085 3 8.81 3 8.5V3.5C3 3.19 3.01 2.915 3.045 2.67C3.19 1.355 3.81 1 5.5 1H6.5C8.19 1 8.81 1.355 8.955 2.67C8.99 2.915 9 3.19 9 3.5Z" stroke="#292D32" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M3 8.50004C3 8.81004 3.01 9.08504 3.045 9.33004C2.975 9.33504 2.91 9.33504 2.835 9.33504H2.665C1.335 9.33504 1 9.00004 1 7.66504V4.33504C1 3.00004 1.335 2.66504 2.665 2.66504H2.835C2.91 2.66504 2.975 2.66504 3.045 2.67004C3.01 2.91504 3 3.19004 3 3.50004V8.50004Z" stroke="#292D32" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M11.0001 4.33504V7.66504C11.0001 9.00004 10.6651 9.33504 9.33508 9.33504H9.16508C9.09008 9.33504 9.02508 9.33504 8.95508 9.33004C8.99008 9.08504 9.00008 8.81004 9.00008 8.50004V3.50004C9.00008 3.19004 8.99008 2.91504 8.95508 2.67004C9.02508 2.66504 9.09008 2.66504 9.16508 2.66504H9.33508C10.6651 2.66504 11.0001 3.00004 11.0001 4.33504Z" stroke="#292D32" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  {" "}{t("products.options", "Options")}
                </span>
              }
              bordered={false}
              style={{ ...cardStyle, maxHeight: '400px', overflowY: 'auto' }}
              headStyle={cardHeadStyle}
            >
              <Form.List name="product_attributes">
                {(attributeFields, { add: addAttribute, remove: removeAttribute }) => (
                  <>
                    {attributeFields.map((attribute) => (
                      <div
                        key={attribute.key}
                        style={{
                          marginBottom: 24,
                          padding: 16,
                          border: '2px solid #e8e8e8',
                          borderRadius: 8,
                          backgroundColor: '#fafafa',
                        }}
                      >
                        {/* Attribute Header: Name & Type */}
                        <Row gutter={10} style={{ marginBottom: 12 }}>
                          <Col span={10}>
                            <Form.Item
                              name={[attribute.name, 'name']}
                              rules={[
                                {
                                  required: true,
                                  message: t("validation.required", "This field is required"),
                                },
                                {
                                  max: 100,
                                  message: t("validation.max100", "Maximum 100 characters allowed"),
                                },
                              ]}
                              style={{ marginBottom: 0 }}
                            >
                              <Input 
                                style={inputStyle} 
                                placeholder={t("products.optionName", "Option Name (e.g., Storage, Color)")} 
                              />
                            </Form.Item>
                          </Col>
                          <Col span={10}>
                            <Form.Item
                              name={[attribute.name, 'type']}
                              rules={[
                                {
                                  required: true,
                                  message: t("validation.required", "This field is required"),
                                },
                              ]}
                              style={{ marginBottom: 0 }}
                            >
                              <Select 
                                style={selectStyle} 
                                placeholder={t("products.selectType", "Select Type")}
                                allowClear
                                onChange={() => {
                                  // Clear values array when type changes
                                  const currentAttributes = form.getFieldValue('product_attributes') || [];
                                  const updatedAttributes = [...currentAttributes];
                                  if (updatedAttributes[attribute.name]) {
                                    updatedAttributes[attribute.name].values = [];
                                    form.setFieldsValue({ product_attributes: updatedAttributes });
                                  }
                                }}
                              >
                                <Option value="text">{t("products.text", "Text")}</Option>
                                <Option value="number">{t("products.number", "Number")}</Option>
                                <Option value="select">{t("products.select", "Select")}</Option>
                                <Option value="multiselect">{t("products.multiselect", "Multi-Select")}</Option>
                                <Option value="color">{t("products.color", "Color")}</Option>
                                <Option value="image">{t("products.image", "Image")}</Option>
                              </Select>
                            </Form.Item>
                          </Col>
                          <Col span={4}>
                            <Button
                              type="text"
                              danger
                              onClick={() => removeAttribute(attribute.name)}
                              block
                            >
                              {t("common.remove", "Remove")}
                            </Button>
                          </Col>
                        </Row>

                        {/* Nested Values List */}
                        <div style={{ 
                          marginTop: 12, 
                          paddingTop: 12, 
                          borderTop: '1px dashed #d9d9d9'
                        }}>
                          <div style={{ 
                            marginBottom: 8, 
                            fontWeight: 600, 
                            fontSize: '13px',
                            color: '#666'
                          }}>
                            {t("products.optionValues", "Option Values")}
                          </div>
                          
                          <Form.List name={[attribute.name, 'values']}>
                            {(valueFields, { add: addValue, remove: removeValue}) => (
                              <>
                                {valueFields.map((value) => {
                                  // Check if parent attribute type
                                  const attributeType = form.getFieldValue(['product_attributes', attribute.name, 'type']);
                                  const isImageType = attributeType === 'image';
                                  const isColorType = attributeType === 'color';
                                  
                                  return (
                                  <Row key={value.key} gutter={10} style={{ marginBottom: 8 }}>
                                    {/* Value Name */}
                                    <Col span={isImageType || isColorType ? 7 : 11}>
                                      <Form.Item
                                        name={[value.name, 'value']}
                                        rules={[
                                          {
                                            required: true,
                                            message: t("validation.required", "Required"),
                                          },
                                          {
                                            max: 255,
                                            message: t("validation.max255", "Max 255 chars"),
                                          },
                                        ]}
                                        style={{ marginBottom: 0 }}
                                      >
                                        <Input
                                          style={{ ...inputStyle, fontSize: '13px' }}
                                          placeholder={t("products.valueName", "Value (e.g., 128GB, Red)")}
                                        />
                                      </Form.Item>
                                    </Col>
                                    
                                    {/* Color Picker (only if type is 'color') */}
                                    {isColorType && (
                                      <Col span={7}>
                                        <Form.Item
                                          name={[value.name, 'color_code']}
                                          style={{ marginBottom: 0 }}
                                          getValueFromEvent={(color) => {
                                            return typeof color === 'string' ? color : color.toHexString();
                                          }}
                                        >
                                          <ColorPicker
                                            key={`${attribute.name}-${value.name}-${currentLanguage}`}
                                            format="hex"
                                            showText
                                            style={{ width: '100%' }}
                                          />
                                        </Form.Item>
                                      </Col>
                                    )}
                                    
                                    {/* Image Upload (only if type is 'image') */}
                                    {isImageType && (
                                      <Col span={7}>
                                        <Form.Item
                                          name={[value.name, 'image_url']}
                                          style={{ marginBottom: 0 }}
                                        >
                                          <Form.Item noStyle shouldUpdate>
                                            {() => {
                                              const imageUrl = form.getFieldValue(['product_attributes', attribute.name, 'values', value.name, 'image_url']);
                                              const uploadingKey = `${attribute.name}_${value.name}`;
                                              const isUploading = attributeValueImageUploading[uploadingKey];
                                              
                                              return (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                  {imageUrl ? (
                                                    <>
                                                      <img 
                                                        src={imageUrl} 
                                                        alt="preview" 
                                                        style={{ 
                                                          width: '32px', 
                                                          height: '32px', 
                                                          objectFit: 'cover', 
                                                          borderRadius: '4px',
                                                          border: '1px solid #d9d9d9'
                                                        }} 
                                                      />
                                                      <Button
                                                        size="small"
                                                        danger
                                                        type="text"
                                                        onClick={() => {
                                                          const currentValues = form.getFieldValue('product_attributes') || [];
                                                          const updatedValues = [...currentValues];
                                                          if (updatedValues[attribute.name]?.values?.[value.name]) {
                                                            delete updatedValues[attribute.name].values[value.name].image_url;
                                                            form.setFieldsValue({ product_attributes: updatedValues });
                                                          }
                                                        }}
                                                      >
                                                        ✕
                                                      </Button>
                                                    </>
                                                  ) : (
                                                    <Upload
                                                      accept="image/jpeg,image/png"
                                                      showUploadList={false}
                                                      beforeUpload={(file) => {
                                                        handleAttributeValueImageUpload(file, attribute.name, value.name);
                                                        return false;
                                                      }}
                                                    >
                                                      <Button 
                                                        size="small" 
                                                        loading={isUploading}
                                                        style={{ fontSize: '12px' }}
                                                      >
                                                        📷 {t("buttons.upload", "Upload")}
                                                      </Button>
                                                    </Upload>
                                                  )}
                                                </div>
                                              );
                                            }}
                                          </Form.Item>
                                        </Form.Item>
                                      </Col>
                                    )}
                                    
                                    {/* Price */}
                                    <Col span={isImageType || isColorType ? 7 : 11}>
                                      <Form.Item
                                        name={[value.name, 'price']}
                                        rules={[
                                          {
                                            pattern: VALIDATION_PATTERNS.decimal,
                                            message: t("validation.invalidPrice", "Invalid price"),
                                          },
                                        ]}
                                        initialValue="0.00"
                                        style={{ marginBottom: 0 }}
                                      >
                                        <Input
                                          style={{ ...inputStyle, fontSize: '13px' }}
                                          placeholder={t("products.priceModifier", "Price (e.g., 0.00, 150.00)")}
                                        />
                                      </Form.Item>
                                    </Col>
                                    
                                    {/* Delete Button */}
                                    <Col span={isImageType || isColorType ? 3 : 2}>
                                      <Button
                                        type="text"
                                        danger
                                        size="small"
                                        onClick={() => removeValue(value.name)}
                                        icon={<DeleteOutlined />}
                                      />
                                    </Col>
                                  </Row>
                                  );
                                })}
                                <Button
                                  type="dashed"
                                  onClick={() => addValue()}
                                  size="small"
                                  style={{ marginTop: 8 }}
                                  icon={
                                    <svg width="14" height="14" viewBox="0 0 9 9" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginRight: 4 }}>
                                      <path d="M4.5 0.5V4.5M4.5 8.5V4.5M4.5 4.5H8.5M4.5 4.5H0.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                  }
                                >
                                  {t("products.addValue", "Add Value")}
                                </Button>
                              </>
                            )}
                          </Form.List>
                        </div>
                      </div>
                    ))}
                    
                    <Form.Item style={{ marginBottom: 0 }}>
                      <Button
                        type="dashed"
                        onClick={() => addAttribute()}
                        block
                        icon={
                          <svg width="16" height="16" viewBox="0 0 9 9" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginRight: 8 }}>
                            <path d="M4.5 0.5V4.5M4.5 8.5V4.5M4.5 4.5H8.5M4.5 4.5H0.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        }
                      >
                        {t("products.addOption", "Add Option")}
                      </Button>
                    </Form.Item>
                  </>
                )}
              </Form.List>
            </Card>
            </Col>
       

        </Row>
      </Form>
      )}
      <style>{`
        @media (max-width: 1259px) {
          .product-grid-card-col {
            width: 100% !important;
            flex: 0 0 100% !important;
            max-width: 100% !important;
          }
        }
        @media (min-width: 1260px) and (max-width: 1649px) {
          .product-grid-card-col {
            width: 50% !important;
            flex: 0 0 50% !important;
            max-width: 50% !important;
          }
        }
        @media (min-width: 1650px) {
          .product-grid-card-col {
            width: 33.3333% !important;
            flex: 0 0 33.3333% !important;
            max-width: 33.3333% !important;
          }
        }
      `}</style>
    </Wrapper>
  );
}

export default PublishProduct;
