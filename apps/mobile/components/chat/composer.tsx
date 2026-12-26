import { IconSymbol } from "@/components/ui/icon-symbol";
import { useComposer } from "@/contexts/composer-context";
import { useLingui } from "@lingui/react/macro";
import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import {
  type ColorValue,
  Image,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardStickyView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useResolveClassNames } from "uniwind";

export function Composer({ children }: { children: ReactNode }) {
  let insets = useSafeAreaInsets();
  let { handleComposerLayout } = useComposer();
  let fade = useBackdropFade();

  return (
    <KeyboardStickyView
      offset={{ opened: insets.bottom }}
      style={styles.dock}
      onLayout={handleComposerLayout}
    >
      {fade ? (
        <LinearGradient pointerEvents="none" colors={fade} style={StyleSheet.absoluteFill} />
      ) : null}
      <View
        className="pt-4"
        style={{
          paddingBottom: insets.bottom + 8,
          paddingLeft: insets.left + 12,
          paddingRight: insets.right + 12,
        }}
      >
        <View className="rounded-3xl border border-icon bg-background p-2 pt-3 gap-2">
          {children}
        </View>
      </View>
    </KeyboardStickyView>
  );
}

function Attachment() {
  let { t } = useLingui();
  let { pendingImageUri, setPendingImageUri } = useComposer();

  if (!pendingImageUri) return null;

  return (
    <View className="flex-row items-center px-2 pt-1">
      <View className="relative">
        <Image
          source={{ uri: pendingImageUri }}
          className="w-16 h-16 rounded-lg"
          accessibilityLabel={t`Selected photo preview`}
        />
        <TouchableOpacity
          onPress={() => setPendingImageUri(null)}
          className="absolute -top-1.5 -right-1.5 bg-red-500 rounded-full w-5 h-5 items-center justify-center"
          testID="removeAttachmentBtn"
          accessibilityRole="button"
          accessibilityLabel={t`Remove selected photo`}
        >
          <IconSymbol name="xmark" size={10} color="#fff" colorClassName={null} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

function Field({ placeholder, testID }: { placeholder: string; testID?: string }) {
  let { inputText, setInputText } = useComposer();

  return (
    <TextInput
      className="text-base text-color px-2 py-0 min-h-10 max-h-28 placeholder:text-placeholder"
      value={inputText}
      onChangeText={setInputText}
      placeholder={placeholder}
      accessibilityLabel={placeholder}
      multiline
      testID={testID}
    />
  );
}

function Toolbar({ children }: { children: ReactNode }) {
  return <View className="flex-row items-center justify-between">{children}</View>;
}

Composer.Attachment = Attachment;
Composer.Field = Field;
Composer.Toolbar = Toolbar;

function useBackdropFade(): readonly [ColorValue, ColorValue] | null {
  let { backgroundColor: clear } = useResolveClassNames("bg-background-clear");
  let { backgroundColor: solid } = useResolveClassNames("bg-background");
  return clear !== undefined && solid !== undefined ? [clear, solid] : null;
}

const styles = StyleSheet.create({
  dock: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
});
