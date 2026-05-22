import { Dimensions, StyleSheet, Text, View } from "react-native";
import { LineChart, PieChart } from "react-native-chart-kit";
import { useSettings } from "../../store/settings";
import { fonts } from "../../lib/constants/fonts";

type Props = {
  type: "pie" | "line";
  data: Array<{ name: string; amount: number; color: string }>;
};

export const ReportChart = ({ type, data }: Props) => {
  const { theme } = useSettings();
  const width = Dimensions.get("window").width - 72;
  if (data.length === 0) {
    return (
      <View style={[styles.empty, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.emptyText, { color: theme.muted }]}>Grafik muncul setelah ada data.</Text>
      </View>
    );
  }
  const chartConfig = {
    backgroundGradientFrom: theme.surface,
    backgroundGradientTo: theme.surface,
    color: () => theme.primary,
    labelColor: () => theme.muted,
    decimalPlaces: 0,
    propsForDots: { r: "4", strokeWidth: "2", stroke: theme.primary },
  };
  if (type === "pie") {
    return (
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border, shadowColor: theme.shadow }]}>
        <PieChart
          data={data.map((item) => ({ name: item.name, population: item.amount, color: item.color, legendFontColor: theme.muted, legendFontSize: 12 }))}
          width={width}
          height={190}
          chartConfig={chartConfig}
          accessor="population"
          backgroundColor="transparent"
          paddingLeft="2"
        />
      </View>
    );
  }
  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border, shadowColor: theme.shadow }]}>
      <LineChart
        data={{
          labels: data.map((item) => item.name.slice(0, 3)),
          datasets: [{ data: data.map((item) => item.amount) }],
        }}
        width={width}
        height={190}
        chartConfig={chartConfig}
        bezier
        style={styles.chart}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  card: { alignItems: "center", borderRadius: 24, borderWidth: 1, elevation: 3, overflow: "hidden", paddingVertical: 6, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.05, shadowRadius: 18 },
  chart: { borderRadius: 20 },
  empty: { alignItems: "center", borderRadius: 22, borderWidth: 1, height: 170, justifyContent: "center" },
  emptyText: { fontFamily: fonts.bold, fontSize: 13 },
});
