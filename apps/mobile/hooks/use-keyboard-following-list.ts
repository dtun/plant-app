import type { LegendListRef } from "@legendapp/list";
import { type RefObject, useCallback, useEffect, useRef } from "react";
import type { ScrollView } from "react-native";
import { useKeyboardHandler } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

function insetFor(keyboardHeight: number, safeBottom: number) {
  "worklet";
  return Math.max(keyboardHeight - safeBottom, 0);
}

interface KeyboardFollowingListOptions {
  hasMessages: boolean;
  composerHeight: number;
}

interface KeyboardFollowingListProps {
  onScrollBeginDrag: () => void;
}

export function useKeyboardFollowingList(
  listRef: RefObject<LegendListRef | null>,
  { hasMessages, composerHeight }: KeyboardFollowingListOptions
): KeyboardFollowingListProps {
  "use no memo";

  let { bottom: safeBottom } = useSafeAreaInsets();
  let isInteractive = useRef(false);
  let pinToEnd = useRef(false);

  let hasUserScrolled = useRef(false);
  let onScrollBeginDrag = useCallback(() => {
    hasUserScrolled.current = true;
  }, []);

  let isAtEnd = useCallback(() => {
    let state = listRef.current?.getState();
    return hasMessages && (!hasUserScrolled.current || (state?.isAtEnd ?? false));
  }, [listRef, hasMessages]);

  let anchorToKeyboard = useCallback(() => {
    isInteractive.current = false;
    pinToEnd.current = isAtEnd();
  }, [isAtEnd]);

  let followKeyboard = useCallback(
    (inset: number, moveContent: boolean) => {
      let scrollView = listRef.current?.getNativeScrollRef() as ScrollView | undefined;
      if (!scrollView) return;
      scrollView.setNativeProps({ contentInset: { bottom: inset } });
      if (moveContent && pinToEnd.current && !isInteractive.current) {
        scrollView.scrollToEnd({ animated: false });
      }
    },
    [listRef]
  );

  let markInteractive = useCallback(() => {
    isInteractive.current = true;
  }, []);

  useKeyboardHandler(
    {
      onStart() {
        "worklet";
        scheduleOnRN(anchorToKeyboard);
      },
      onMove(e) {
        "worklet";
        scheduleOnRN(followKeyboard, insetFor(e.height, safeBottom), true);
      },
      onInteractive(e) {
        "worklet";
        scheduleOnRN(markInteractive);
        scheduleOnRN(followKeyboard, insetFor(e.height, safeBottom), false);
      },
      onEnd(e) {
        "worklet";
        scheduleOnRN(followKeyboard, insetFor(e.height, safeBottom), true);
      },
    },
    [anchorToKeyboard, followKeyboard, markInteractive, safeBottom]
  );

  useEffect(() => {
    if (!isAtEnd()) return;
    listRef.current?.scrollToEnd({ animated: false });
  }, [composerHeight, listRef, isAtEnd]);

  return { onScrollBeginDrag };
}
