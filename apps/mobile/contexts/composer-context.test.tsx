import { ChatProvider } from "@/contexts/chat-context";
import { ComposerProvider, useComposer } from "@/contexts/composer-context";
import { MessageListProvider, useMessageList } from "@/contexts/message-list-context";
import {
  __setPlantIntelligenceForTests,
  createFakeIntelligence,
  createLocalIntelligence,
  type AIFailure,
  type ChatInput,
  type Result,
} from "@/src/intelligence";
import { __setCachedDeviceIdForTesting } from "@/utils/device";
import { useQuery, useStore } from "@livestore/react";
import { act, renderHook } from "@testing-library/react-native";

jest.mock("expo-router", () => ({
  useLocalSearchParams: () => ({ plantId: "plant-1" }),
}));

jest.mock("@/utils/photo-utils", () => ({
  pickImageFromLibrary: jest.fn(),
  showPhotoPickerAlert: jest.fn(),
  takePhotoWithCamera: jest.fn(),
}));

let commit = jest.fn();
let fern = { id: "plant-1", name: "Fern", description: "A shy fern" };

function wrapper({ children }: { children: React.ReactNode }) {
  return (
    <ChatProvider>
      <MessageListProvider>
        <ComposerProvider>{children}</ComposerProvider>
      </MessageListProvider>
    </ChatProvider>
  );
}

function renderComposer() {
  return renderHook(
    () => ({ composer: useComposer(), isGenerating: useMessageList().isGenerating }),
    { wrapper }
  );
}

function committedMessages() {
  return commit.mock.calls.map(([event]) => event.data);
}

beforeEach(() => {
  __setCachedDeviceIdForTesting("test-device");
  (useStore as jest.Mock).mockReturnValue({ store: { commit } });
  (useQuery as jest.Mock).mockImplementation((query: { label: string }) =>
    query.label.startsWith("plant-") ? [fern] : []
  );
});

afterEach(() => {
  // The seam is module-global; put the default back so no test inherits a previous fake.
  __setPlantIntelligenceForTests(createLocalIntelligence());
  jest.useRealTimers();
});

test("sending commits the owner's message, asks the plant through the seam, then commits its reply", async () => {
  let seen: ChatInput | undefined;
  let answer!: (result: Result<string, AIFailure>) => void;
  __setPlantIntelligenceForTests({
    ...createFakeIntelligence(),
    generateChatResponse(input) {
      seen = input;
      return new Promise((resolve) => (answer = resolve));
    },
  });
  let { result } = renderComposer();

  act(() => result.current.composer.setInputText("  Hello Fern  "));
  let send!: Promise<void>;
  act(() => {
    send = result.current.composer.handleSend();
  });

  expect(result.current.composer.inputText).toBe("");
  expect(result.current.isGenerating).toBe(true);
  expect(committedMessages()).toEqual([
    expect.objectContaining({
      plantId: "plant-1",
      userId: "test-device",
      role: "user",
      content: "Hello Fern",
    }),
  ]);
  expect(seen?.plantContext).toEqual(
    expect.objectContaining({ name: "Fern", description: "A shy fern" })
  );
  expect(seen?.messages.at(-1)).toEqual(
    expect.objectContaining({ role: "user", content: "Hello Fern" })
  );

  // A second send while the plant is still composing is ignored.
  act(() => result.current.composer.setInputText("Are you there?"));
  await act(() => result.current.composer.handleSend());
  expect(committedMessages()).toHaveLength(1);

  await act(async () => {
    answer({ ok: true, value: "Hello back!" });
    await send;
  });

  expect(result.current.isGenerating).toBe(false);
  expect(committedMessages().at(-1)).toEqual(
    expect.objectContaining({ plantId: "plant-1", role: "assistant", content: "Hello back!" })
  );
});

test.each([
  // no-config uses fixed copy and ignores the failure message; quota echoes it.
  ["no-config", "ignored", "I need to be set up first. Please configure your AI settings."],
  ["quota", "The plant is resting; try again later.", "The plant is resting; try again later."],
] as const)(
  "a %s failure lands as the plant's reply instead of throwing",
  async (kind, message, reply) => {
    __setPlantIntelligenceForTests(
      createFakeIntelligence({ chatResponse: { ok: false, failure: { kind, message } } })
    );
    let { result } = renderComposer();

    act(() => result.current.composer.setInputText("Hi"));
    await act(() => result.current.composer.handleSend());

    expect(result.current.isGenerating).toBe(false);
    expect(committedMessages().at(-1)).toEqual(
      expect.objectContaining({ role: "assistant", content: reply })
    );
  }
);

test("a blank message is not sent", async () => {
  let ask = jest.fn();
  __setPlantIntelligenceForTests({ ...createFakeIntelligence(), generateChatResponse: ask });
  let { result } = renderComposer();

  act(() => result.current.composer.setInputText("   "));
  await act(() => result.current.composer.handleSend());

  expect(commit).not.toHaveBeenCalled();
  expect(ask).not.toHaveBeenCalled();
});

test("sending scrolls once to land the typing indicator, and the reply leaves the list put", async () => {
  jest.useFakeTimers();
  let answer!: (result: Result<string, AIFailure>) => void;
  __setPlantIntelligenceForTests({
    ...createFakeIntelligence(),
    generateChatResponse: () => new Promise((resolve) => (answer = resolve)),
  });
  let scrollToEnd = jest.fn();
  let { result } = renderHook(() => ({ composer: useComposer(), messageList: useMessageList() }), {
    wrapper,
  });
  result.current.messageList.flatListRef.current = { scrollToEnd } as never;

  act(() => result.current.composer.setInputText("Hello Fern"));
  let send!: Promise<void>;
  act(() => {
    send = result.current.composer.handleSend();
  });
  act(() => result.current.messageList.handleTypingIndicatorLayout());
  act(() => jest.runAllTimers());

  expect(scrollToEnd).toHaveBeenCalledTimes(1);
  expect(scrollToEnd).toHaveBeenCalledWith({ animated: true });

  await act(async () => {
    answer({ ok: true, value: "Hello back!" });
    await send;
  });
  act(() => jest.runAllTimers());

  expect(scrollToEnd).toHaveBeenCalledTimes(1);
});

test("a reply that lands before the typing indicator still lands the send scroll once", async () => {
  jest.useFakeTimers();
  __setPlantIntelligenceForTests(
    createFakeIntelligence({
      chatResponse: { ok: false, failure: { kind: "no-config", message: "" } },
    })
  );
  let scrollToEnd = jest.fn();
  let { result } = renderHook(() => ({ composer: useComposer(), messageList: useMessageList() }), {
    wrapper,
  });
  result.current.messageList.flatListRef.current = { scrollToEnd } as never;

  act(() => result.current.composer.setInputText("Hello Fern"));
  await act(async () => {
    await result.current.composer.handleSend();
  });
  act(() => jest.runAllTimers());

  expect(scrollToEnd).toHaveBeenCalledTimes(1);
  expect(scrollToEnd).toHaveBeenCalledWith({ animated: true });

  act(() => result.current.messageList.handleTypingIndicatorLayout());
  act(() => jest.runAllTimers());

  expect(scrollToEnd).toHaveBeenCalledTimes(1);
});
