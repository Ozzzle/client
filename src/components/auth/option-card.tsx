import { Image } from "expo-image";
import { Pressable, Text, View } from "react-native";

import { AuthColors } from "@/constants/auth-theme";
import { styles } from "@/styles/option-card";

type Props = {
  title: string;
  description: string;
  selected: boolean;
  onPress: () => void;
  icon?: number;
};

export function OptionCard({
  title,
  description,
  selected,
  onPress,
  icon,
}: Props) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.card, selected && styles.selected]}
    >
      {icon !== undefined && (
        <Image
          source={icon}
          style={styles.icon}
          tintColor={selected ? AuthColors.primary : AuthColors.text}
        />
      )}
      <View style={{ flex: 1 }}>
        <Text style={[styles.title, selected && styles.orange]}>{title}</Text>
        <Text style={[styles.description, selected && styles.orange]}>
          {description}
        </Text>
      </View>
    </Pressable>
  );
}
