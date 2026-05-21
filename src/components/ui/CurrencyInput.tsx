import { TextInputProps } from "react-native";
import { formatCurrency, parseCurrency } from "../../lib/utils/format";
import { TextField } from "./TextField";

type Props = Omit<TextInputProps, "value" | "onChangeText"> & {
  label: string;
  value: number;
  onChangeValue: (value: number) => void;
  error?: string;
};

export const CurrencyInput = ({ value, onChangeValue, ...props }: Props) => (
  <TextField
    keyboardType="numeric"
    value={value ? formatCurrency(value) : ""}
    onChangeText={(text) => onChangeValue(parseCurrency(text))}
    {...props}
  />
);
