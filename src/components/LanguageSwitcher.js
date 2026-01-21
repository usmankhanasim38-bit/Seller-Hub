import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { Icon } from "@iconify/react/dist/iconify.js";
import { setLanguage } from "../redux/actions";

const LanguageSwitcher = () => {
  const { i18n, t } = useTranslation();
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const currentLanguage = useSelector((state) => state.language.language);

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    
    // Update Redux state
    const direction = lng === "ar" ? "rtl" : "ltr";
    dispatch(setLanguage(lng, direction));
    
    // Set document direction for RTL support
    document.body.dir = direction;
    document.documentElement.dir = direction;
    
    setOpen(false);
  };

  // Initialize language on component mount
  useEffect(() => {
    const storedLang = localStorage.getItem('i18nextLang') || 'en';
    if (storedLang !== currentLanguage) {
      changeLanguage(storedLang);
    }
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  const languages = [
    { code: 'en', label: 'English', shortLabel: 'EN' },
    { code: 'ar', label: 'العربية', shortLabel: 'AR' }
  ];

  const currentLang = languages.find(lang => lang.code === (currentLanguage || 'en'));

  return (
    <div ref={containerRef} style={{ position: "relative" }}>
      {/* Button with Globe, current language (EN/AR), and arrow */}
      <button
        onClick={() => setOpen(!open)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          background: "none",
          border: "none",
          cursor: "pointer",
          fontSize: "14px",
          color: "#333",
          padding: "8px 12px",
          borderRadius: "6px",
          transition: "background-color 0.2s ease",
        }}
        onMouseEnter={(e) => {
          e.target.style.backgroundColor = "#f5f5f5";
        }}
        onMouseLeave={(e) => {
          e.target.style.backgroundColor = "transparent";
        }}
      >
        <Icon icon="solar:global-linear" width={18} />
        <span style={{ fontWeight: "500" }}>{currentLang?.shortLabel}</span>
        <Icon 
          icon="solar:alt-arrow-down-linear" 
          width={14}
          style={{
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.2s ease",
          }}
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div
          style={{
            position: "absolute",
            top: "110%",
            right: 0,
            background: "#fff",
            border: "1px solid #e0e0e0",
            borderRadius: "8px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            zIndex: 9999,
            minWidth: "140px",
            overflow: "hidden",
          }}
        >
          {languages.map((lang) => (
            <button
              key={lang.code}
              style={{
                padding: "10px 16px",
                background: currentLanguage === lang.code ? "#f0f7ff" : "none",
                border: "none",
                width: "100%",
                textAlign: "left",
                cursor: "pointer",
                fontSize: "14px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                color: currentLanguage === lang.code ? "#1890ff" : "#333",
                transition: "background-color 0.2s ease",
              }}
              onClick={() => changeLanguage(lang.code)}
              onMouseEnter={(e) => {
                if (currentLanguage !== lang.code) {
                  e.target.style.backgroundColor = "#f5f5f5";
                }
              }}
              onMouseLeave={(e) => {
                if (currentLanguage !== lang.code) {
                  e.target.style.backgroundColor = "transparent";
                }
              }}
            >
              <span style={{ fontWeight: "500" }}>{lang.shortLabel}</span>
              <span>{lang.label}</span>
              {currentLanguage === lang.code && (
                <Icon 
                  icon="solar:check-circle-bold" 
                  width={16} 
                  style={{ marginLeft: "auto", color: "#1890ff" }}
                />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LanguageSwitcher;