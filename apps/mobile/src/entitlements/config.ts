import { Platform } from "react-native";

export const PRO_ENTITLEMENT_ID = "pro";

export function getRevenueCatApiKey(): string | null {
  let key = Platform.select({
    ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY,
    android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY,
  });

  return key && key.length > 0 ? key : null;
}
