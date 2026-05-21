import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Plus, X } from "lucide-react-native";
import { AppContainer } from "../../src/components/layout/AppContainer";
import { ScreenHeader } from "../../src/components/layout/ScreenHeader";
import { CategoryBadge } from "../../src/components/transactions/CategoryBadge";
import { Button } from "../../src/components/ui/Button";
import { TextField } from "../../src/components/ui/TextField";
import { categoryService } from "../../src/lib/services/categoryService";
import { Category, CategoryType } from "../../src/types/finance";
import { useAuth } from "../../src/store/auth";
import { useSettings } from "../../src/store/settings";

export default function CategoriesScreen() {
  const { user } = useAuth();
  const { theme } = useSettings();
  const [categories, setCategories] = useState<Category[]>([]);
  const [modal, setModal] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState<CategoryType>("expense");
  const load = useCallback(async () => { if (user) setCategories(await categoryService.list(user.id)); }, [user]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  const create = async () => {
    if (!user || !name) return;
    await categoryService.create(user.id, { name, type });
    setName("");
    setModal(false);
    await load();
  };
  return (
    <AppContainer>
      <ScreenHeader title="Kategori" subtitle="Income dan expense" back right={<Pressable onPress={() => setModal(true)} style={[styles.iconButton, { backgroundColor: theme.primary }]}><Plus color="#fff" size={22} /></Pressable>} />
      <Text style={[styles.title, { color: theme.text }]}>Expense</Text>
      <View style={styles.wrap}>{categories.filter((item) => item.type === "expense").map((category) => <CategoryBadge key={category.id} category={category} />)}</View>
      <Text style={[styles.title, { color: theme.text }]}>Income</Text>
      <View style={styles.wrap}>{categories.filter((item) => item.type === "income").map((category) => <CategoryBadge key={category.id} category={category} />)}</View>
      <Modal visible={modal} transparent animationType="slide">
        <View style={styles.overlay}><View style={[styles.sheet, { backgroundColor: theme.background }]}>
          <View style={styles.sheetHeader}><Text style={[styles.sheetTitle, { color: theme.text }]}>Kategori baru</Text><Pressable onPress={() => setModal(false)}><X color={theme.text} /></Pressable></View>
          <TextField label="Nama kategori" value={name} onChangeText={setName} />
          <View style={styles.wrap}>{(["expense", "income"] as const).map((item) => <Pressable key={item} onPress={() => setType(item)} style={[styles.type, { backgroundColor: type === item ? theme.primary : theme.surface, borderColor: theme.border }]}><Text style={{ color: type === item ? "#fff" : theme.text, fontWeight: "900" }}>{item}</Text></Pressable>)}</View>
          <Button title="Simpan kategori" onPress={create} />
        </View></View>
      </Modal>
    </AppContainer>
  );
}

const styles = StyleSheet.create({
  iconButton: { alignItems: "center", borderRadius: 17, height: 44, justifyContent: "center", width: 44 },
  title: { fontSize: 17, fontWeight: "900" },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  overlay: { backgroundColor: "rgba(0,0,0,0.35)", flex: 1, justifyContent: "flex-end" },
  sheet: { borderTopLeftRadius: 30, borderTopRightRadius: 30, gap: 15, padding: 20, paddingBottom: 34 },
  sheetHeader: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" },
  sheetTitle: { fontSize: 20, fontWeight: "900" },
  type: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10 },
});
