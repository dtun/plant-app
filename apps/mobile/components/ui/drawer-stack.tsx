import { DrawerToggleButton } from "@react-navigation/drawer";
import { useLingui } from "@lingui/react/macro";
import { Stack } from "expo-router";

export function DrawerStack({ title }: { title: string }) {
  let { t } = useLingui();

  return (
    <Stack
      screenOptions={{
        title,
        headerTransparent: true,
        headerLeft: ({ tintColor }) => (
          <DrawerToggleButton tintColor={tintColor} accessibilityLabel={t`Show navigation menu`} />
        ),
      }}
    />
  );
}
