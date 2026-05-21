import * as Icons from "lucide-react-native";
import { ComponentProps } from "react";

type IconProps = ComponentProps<typeof Icons.Circle>;

export const getIcon = (name?: string) => {
  const icons = Icons as unknown as Record<string, React.ComponentType<IconProps>>;
  return icons[name ?? "Circle"] ?? Icons.Circle;
};
