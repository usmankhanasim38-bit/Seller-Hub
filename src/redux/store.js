// store.js

import { createStore, combineReducers } from "redux";
import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage"; // defaults to localStorage for web
// import rootReducer from "./reducers"; // Your root reducer
import { encryptTransform } from "redux-persist-transform-encrypt";
import { ProjectName } from "../config";
import sessionStorage from "redux-persist/es/storage/session";

const encryptor = encryptTransform({
  secretKey: ProjectName, // Use a strong secret key
  onError: function (error) {
    console.error("Encryption error:", error);
  },
});
// const persistConfig = {
//   key: "root",
//   storage,
//   transforms: [encryptor],
// };


const localPersistConfig = {
  key: "local",
  storage,
  transforms: [encryptor],
};

const sessionPersistConfig = {
  key: "session",
  storage: sessionStorage,
  transforms: [encryptor],
};

const languagePersistConfig = {
  key: "language",
  storage,
  transforms: [encryptor],
};


const userReducer = (state = { data: {} }, action) => {
  switch (action.type) {
    case "SET_DATA":
      return {
        ...state,
        data: action.payload,
      };
    default:
      return state;
  }
};

const sessionReducer = (state = { data: {} }, action) => {
  switch (action.type) {
    case "SESSION_DATA":
      return {
        ...state,
        data: action.payload,
      };
    default:
      return state;
  }
};

// Get initial language from localStorage or default to 'en'
const getInitialLanguage = () => {
  if (typeof window !== 'undefined') {
    const storedLang = localStorage.getItem('i18nextLang');
    if (storedLang) {
      return {
        language: storedLang,
        direction: storedLang === 'ar' ? 'rtl' : 'ltr'
      };
    }
  }
  return { language: 'en', direction: 'ltr' };
};

const languageReducer = (state = getInitialLanguage(), action) => {
  switch (action.type) {
    case "SET_LANGUAGE":
      return {
        ...state,
        language: action.payload.language,
        direction: action.payload.direction,
      };
    default:
      return state;
  }
};



const localPersistedReducer = persistReducer(localPersistConfig, userReducer);
const sessionPersistedReducer = persistReducer(sessionPersistConfig, sessionReducer);
const languagePersistedReducer = persistReducer(languagePersistConfig, languageReducer);

const rootReducer = combineReducers({
  user: localPersistedReducer,
  session: sessionPersistedReducer,
  language: languagePersistedReducer,
});

// Store and persistor
const store = createStore(rootReducer);
const persistor = persistStore(store);

export { store, persistor };