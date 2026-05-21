import { Alert } from "react-native";

export const confirmDialog = (title: string, message: string, onConfirm: () => void) => {
  Alert.alert(title, message, [
    { text: "Batal", style: "cancel" },
    { text: "Hapus", style: "destructive", onPress: onConfirm },
  ]);
};
