import { DrawerToggleButton } from "@react-navigation/drawer";
import { useLingui } from "@lingui/react/macro";
import { Stack } from "expo-router";
import { useResolveClassNames } from "uniwind";

export function DrawerStack({ title }: { title: string }) {
  let { t } = useLingui();
  let tintColor = useResolveClassNames("text-color").color?.toString();

  let drawerToggle = (
    <DrawerToggleButton tintColor={tintColor} accessibilityLabel={t`Show navigation menu`} />
  );

  return (
    <Stack
      screenOptions={{
        title,
        headerTransparent: true,
        headerLeft: () => drawerToggle,
        unstable_headerLeftItems: () => [
          { type: "custom", element: drawerToggle, hidesSharedBackground: true },
        ],
      }}
    />
  );
}
