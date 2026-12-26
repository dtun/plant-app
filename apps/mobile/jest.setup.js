jest.mock("react-native-worklets", () => require("react-native-worklets/lib/module/mock"));

require("react-native-reanimated").setUpTests();

jest.mock("uniwind");
jest.mock("expo-sqlite");
jest.mock("expo-constants");
jest.mock("expo-file-system");
jest.mock("expo-crypto");
jest.mock("@livestore/adapter-expo");
jest.mock("@livestore/livestore");
jest.mock("@livestore/react");
jest.mock("@/src/livestore/schema");

jest.mock("@lingui/react");
jest.mock("@/src/i18n");
jest.mock("react-native-keyboard-controller");
jest.mock(
  "react-native-safe-area-context",
  () => require("react-native-safe-area-context/jest/mock").default
);
jest.mock("zeego/context-menu");
jest.mock("zeego/dropdown-menu");
jest.mock("expo-haptics");
jest.mock("expo-clipboard");
jest.mock("@/utils/haptics");
