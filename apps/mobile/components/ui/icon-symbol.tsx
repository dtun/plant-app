import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SymbolViewProps, SymbolWeight } from "expo-symbols";
import { ComponentProps } from "react";
import { OpaqueColorValue, type StyleProp, type TextStyle } from "react-native";
import { useResolveClassNames } from "uniwind";

type IconMapping = Record<
  Extract<SymbolViewProps["name"], string>,
  ComponentProps<typeof MaterialIcons>["name"]
>;

type IconSymbolName = keyof typeof mapping;
type ThemeColorClassName = "text-color" | "text-tint" | "text-icon" | null;

let mapping: Partial<IconMapping> = {
  "house.fill": "home",
  "paperplane.fill": "send",
  "chevron.left.forwardslash.chevron.right": "code",
  "chevron.right": "chevron-right",
  "camera.fill": "photo-camera",
  "message.fill": "chat",
  trash: "delete",
  "gearshape.fill": "settings",
  "ellipsis.circle": "pending",
  "arrow.up.right": "north-east",
};

export function IconSymbol({
  name,
  size = 24,
  color,
  colorClassName = "text-color",
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color?: string | OpaqueColorValue;
  colorClassName?: ThemeColorClassName;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  let { color: resolvedColor } = useResolveClassNames(colorClassName || "");
  let iconColor = colorClassName ? resolvedColor?.toString() : color;

  return <MaterialIcons color={iconColor} size={size} name={mapping[name]} style={style} />;
}
