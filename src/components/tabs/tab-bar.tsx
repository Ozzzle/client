import { Image } from "expo-image";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { Pressable, Text, View } from "react-native";

import { styles, tabBottom } from "@/styles/tab-bar";

const TABS: Record<
  string,
  { label: string; icon: number; activeIcon: number }
> = {
  home: {
    label: "Home",
    icon: require("@/assets/images/tabs/home.svg"),
    activeIcon: require("@/assets/images/tabs/home-active.svg"),
  },
  quest: {
    label: "Quest",
    icon: require("@/assets/images/tabs/quest.svg"),
    activeIcon: require("@/assets/images/tabs/quest-active.svg"),
  },
  chat: {
    label: "Chat",
    icon: require("@/assets/images/tabs/chat.svg"),
    activeIcon: require("@/assets/images/tabs/chat-active.svg"),
  },
  profile: {
    label: "Profile",
    icon: require("@/assets/images/tabs/profile.svg"),
    activeIcon: require("@/assets/images/tabs/profile-active.svg"),
  },
};

// 탭바
export function TabBar({
  state,
  emitter,
  navigateToTab,
  insets,
}: BottomTabBarProps) {
  return (
    <View
      pointerEvents="box-none"
      style={[styles.area, { bottom: tabBottom(insets.bottom) }]}
    >
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const tab = TABS[route.name];
          if (!tab) return null;
          const focused = state.index === index;

          const handlePress = () => {
            const event = emitter.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          };

          return (
            <Pressable
              key={route.key}
              style={styles.tab}
              onPress={handlePress}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
            >
              <Image
                source={focused ? tab.activeIcon : tab.icon}
                style={styles.icon}
              />
              <Text style={[styles.label, focused && styles.activeLabel]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
