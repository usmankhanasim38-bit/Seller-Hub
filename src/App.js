import { ConfigProvider } from "antd";
import "antd/dist/reset.css";
import React, { useEffect } from "react";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { primaryColor, ProjectName, secondaryColor } from "./config";
import { persistor, store } from "./redux/store";
import Routers from "./routers";
import GlobalStyles from "./styles/GlobalStyles";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";

dayjs.extend(isoWeek);

function App() {
  document.title = ProjectName;
  const handleLoad = () => {
    console.log("Page fully loaded including stylesheets, images, etc.");
  };

  useEffect(() => {
    window.addEventListener("load", handleLoad);
    return () => {};
  }, []);

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <ConfigProvider
          theme={{
            token: {
              fontFamily: `"Assistant", sans-serif`,
              colorPrimary: primaryColor,
              colorPrimaryHover: secondaryColor,
              // colorPrimary: "rgb(58 111 253)",
              // colorPrimaryHover: "#43aeff",
            },
            components: {
              Input: {
                borderRadius: "8px",
              },
              Button: {
                borderRadius: "8px",
              },
              InputNumber: {
                borderRadius: "8px",
              },
              Dropdown: {
                borderRadius: "8px",
              },
              DatePicker: {
                borderRadius: "8px",
              },
              Upload: {
                borderRadius: "8px",
              },
              Select: {
                // colorBorder: "#3a6ffc",
                // colorBgContainer: "#e1e9ff",
                borderRadius: "8px",
                colorTextPlaceholder: "#0000008c",
              },
            },
          }}
        >
          <GlobalStyles />
          <Routers />
        </ConfigProvider>
      </PersistGate>
    </Provider>
  );
}

export default App;
