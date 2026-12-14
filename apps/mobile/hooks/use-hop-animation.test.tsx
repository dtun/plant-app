import { act, render, screen } from "@testing-library/react-native";
import Animated from "react-native-reanimated";

import { useHopAnimation } from "./use-hop-animation";

function HoppingView() {
  let hopStyle = useHopAnimation();
  return <Animated.View testID="hoppingView" style={hopStyle} />;
}

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

test("hops up and back down on repeat", () => {
  render(<HoppingView />);
  let view = screen.getByTestId("hoppingView");

  expect(view).toHaveAnimatedStyle({ transform: [{ translateY: 0 }] });

  act(() => jest.advanceTimersByTime(240));
  expect(view).toHaveAnimatedStyle({ transform: [{ translateY: -2.4 }] });

  act(() => jest.advanceTimersByTime(240));
  expect(view).toHaveAnimatedStyle({ transform: [{ translateY: 0 }] });

  act(() => jest.advanceTimersByTime(240));
  expect(view).toHaveAnimatedStyle({ transform: [{ translateY: -2.4 }] });
});
