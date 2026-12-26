import { ChatHeader } from "@/components/chat/chat-header";
import { Composer } from "@/components/chat/composer";
import { MessageList } from "@/components/chat/message-list";
import { PhotoUpload } from "@/components/ui/photo-upload";
import { SubmitButton } from "@/components/ui/submit-button";
import { useComposer } from "@/contexts/composer-context";
import { useMessageList } from "@/contexts/message-list-context";
import { useLingui } from "@lingui/react/macro";
import { View } from "react-native";

export function ChatLayout() {
  let { t } = useLingui();
  let { isGenerating } = useMessageList();
  let { inputText, pendingImageUri, handleAttachPhoto, handleSend } = useComposer();

  return (
    <View className="flex-1 bg-background" testID="chatScreen">
      <ChatHeader />
      <MessageList />
      <Composer>
        <Composer.Attachment />
        <Composer.Field placeholder={t`Type a message...`} testID="composerInput" />
        <Composer.Toolbar>
          <PhotoUpload
            selectedImage={null}
            onImageSelect={handleAttachPhoto}
            testID="attachPhotoBtn"
          />
          <SubmitButton
            onPress={handleSend}
            disabled={(!inputText.trim() && !pendingImageUri) || isGenerating}
            isLoading={isGenerating}
            testID="sendBtn"
          />
        </Composer.Toolbar>
      </Composer>
    </View>
  );
}
