import React, { createContext, useContext, useState, useEffect } from "react";

const ConfigContext = createContext();

export const ConfigProvider = ({ children }) => {
  const [adminTitle, setAdminTitle] = useState("Atelier Intelligence");
  const [brandName, setBrandName] = useState("The Organic Atelier");

  // Load from localStorage on mount
  useEffect(() => {
    const savedAdminTitle = localStorage.getItem("atelier_admin_title");
    const savedBrandName = localStorage.getItem("atelier_brand_name");

    if (savedAdminTitle) setAdminTitle(savedAdminTitle);
    if (savedBrandName) setBrandName(savedBrandName);
  }, []);

  const updateConfig = (updates) => {
    if (updates.adminTitle !== undefined) {
      setAdminTitle(updates.adminTitle);
      localStorage.setItem("atelier_admin_title", updates.adminTitle);
    }
    if (updates.brandName !== undefined) {
      setBrandName(updates.brandName);
      localStorage.setItem("atelier_brand_name", updates.brandName);
    }
  };

  return (
    <ConfigContext.Provider value={{ adminTitle, brandName, updateConfig }}>
      {children}
    </ConfigContext.Provider>
  );
};

export const useConfig = () => {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error("useConfig must be used within a ConfigProvider");
  }
  return context;
};
