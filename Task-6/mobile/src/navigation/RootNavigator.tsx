import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { CommonActions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BottomNavigation, Icon } from 'react-native-paper';
import { ProfileHeaderButton } from '../components/ProfileHeaderButton';
import { BookScreen } from '../screens/BookScreen';
import { CookingDoneScreen } from '../screens/CookingDoneScreen';
import { CookingScreen } from '../screens/CookingScreen';
import { ForgotPasswordScreen } from '../screens/ForgotPasswordScreen';
import { HaveAtHomeScreen } from '../screens/HaveAtHomeScreen';
import { HelpScreen } from '../screens/HelpScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { PlanScreen } from '../screens/PlanScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { RecipeFormScreen } from '../screens/RecipeFormScreen';
import { RecipeScreen } from '../screens/RecipeScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { ResetPasswordScreen } from '../screens/ResetPasswordScreen';
import { SearchScreen } from '../screens/SearchScreen';
import { ShoppingScreen } from '../screens/ShoppingScreen';
import { StartScreen } from '../screens/StartScreen';
import { WelcomeScreen } from '../screens/WelcomeScreen';
import { useAuth } from '../store/auth';
import { usePrefs, type TabName } from '../store/prefs';
import { useAppTheme } from '../theme/theme';
import type { AppStackParams, AuthStackParams, TabParams } from './types';

const AuthStack = createNativeStackNavigator<AuthStackParams>();
const AppStack = createNativeStackNavigator<AppStackParams>();
const Tab = createBottomTabNavigator<TabParams>();

/** Zakładki z ikoną i podpisem (metafory M11–M14). */
const TABS: { name: TabName; title: string; label: string; icon: string; iconActive: string }[] = [
  { name: 'Book', title: 'Moje przepisy', label: 'Przepisy', icon: 'book-open-variant', iconActive: 'book-open-page-variant' },
  { name: 'Search', title: 'Szukaj', label: 'Szukaj', icon: 'magnify', iconActive: 'magnify' },
  { name: 'Plan', title: 'Plan tygodnia', label: 'Plan', icon: 'calendar-week', iconActive: 'calendar-week' },
  { name: 'Shopping', title: 'Lista zakupów', label: 'Zakupy', icon: 'basket-outline', iconActive: 'basket' },
];

function useHeaderStyle() {
  const t = useAppTheme();
  return {
    headerStyle: { backgroundColor: t.colors.background },
    headerTitleStyle: { fontSize: 21 * t.scale, fontWeight: '700' as const, color: t.colors.onSurface },
    headerTintColor: t.colors.onSurface,
    headerShadowVisible: true,
  };
}

function Tabs() {
  const header = useHeaderStyle();
  const lastTab = usePrefs((s) => s.lastTab);
  const setLastTab = usePrefs((s) => s.setLastTab);
  return (
    <Tab.Navigator
      // Aplikacja otwiera się na ostatnio używanej zakładce (zadanie 4: różne ekrany startowe w prototypach).
      initialRouteName={lastTab}
      screenListeners={({ route }) => ({ focus: () => setLastTab(route.name as TabName) })}
      screenOptions={{ ...header, headerRight: () => <ProfileHeaderButton /> }}
      tabBar={({ navigation, state, descriptors, insets }) => (
        <BottomNavigation.Bar
          navigationState={state}
          safeAreaInsets={insets}
          onTabPress={({ route, preventDefault }) => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (event.defaultPrevented) {
              preventDefault();
            } else {
              navigation.dispatch({ ...CommonActions.navigate(route.name, route.params), target: state.key });
            }
          }}
          renderIcon={({ route, focused, color }) => {
            const tab = TABS.find((x) => x.name === route.name)!;
            return <Icon source={focused ? tab.iconActive : tab.icon} size={24} color={color} />;
          }}
          getLabelText={({ route }) => {
            const opts = descriptors[route.key].options;
            return typeof opts.tabBarLabel === 'string' ? opts.tabBarLabel : route.name;
          }}
          getAccessibilityLabel={({ route }) => TABS.find((x) => x.name === route.name)?.label}
          getTestID={({ route }) => `tab-${route.name}`}
        />
      )}
    >
      <Tab.Screen name="Book" component={BookScreen} options={{ title: TABS[0].title, tabBarLabel: TABS[0].label }} />
      <Tab.Screen name="Search" component={SearchScreen} options={{ title: TABS[1].title, tabBarLabel: TABS[1].label }} />
      <Tab.Screen name="Plan" component={PlanScreen} options={{ title: TABS[2].title, tabBarLabel: TABS[2].label }} />
      <Tab.Screen name="Shopping" component={ShoppingScreen} options={{ title: TABS[3].title, tabBarLabel: TABS[3].label }} />
    </Tab.Navigator>
  );
}

function AppNavigator() {
  const header = useHeaderStyle();
  const email = useAuth((s) => s.email) ?? '';
  const onboardingDone = usePrefs((s) => s.onboardingDone[email]);
  return (
    <AppStack.Navigator initialRouteName={onboardingDone ? 'Tabs' : 'Welcome'} screenOptions={{ ...header, headerBackTitle: 'Wstecz' }}>
      <AppStack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
      <AppStack.Screen name="Recipe" component={RecipeScreen} options={{ title: 'Przepis' }} />
      <AppStack.Screen name="RecipeForm" component={RecipeFormScreen} options={{ title: 'Dopisz przepis' }} />
      <AppStack.Screen name="HaveAtHome" component={HaveAtHomeScreen} options={{ title: 'Co masz w domu?' }} />
      <AppStack.Screen name="Cooking" component={CookingScreen} options={{ headerShown: false, gestureEnabled: false, presentation: 'fullScreenModal' }} />
      <AppStack.Screen name="CookingDone" component={CookingDoneScreen} options={{ headerShown: false }} />
      <AppStack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profil' }} />
      <AppStack.Screen name="Help" component={HelpScreen} options={{ title: 'Pomoc' }} />
      <AppStack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
    </AppStack.Navigator>
  );
}

function AuthNavigator() {
  const header = useHeaderStyle();
  return (
    <AuthStack.Navigator screenOptions={{ ...header, headerBackTitle: 'Wstecz' }}>
      <AuthStack.Screen name="Start" component={StartScreen} options={{ headerShown: false }} />
      <AuthStack.Screen name="Register" component={RegisterScreen} options={{ title: 'Utwórz konto' }} />
      <AuthStack.Screen name="Login" component={LoginScreen} options={{ title: 'Zaloguj się' }} />
      <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} options={{ title: 'Nie pamiętam hasła' }} />
      <AuthStack.Screen name="ResetPassword" component={ResetPasswordScreen} options={{ title: 'Nowe hasło' }} />
    </AuthStack.Navigator>
  );
}

/** Ekrany logowania i rejestracji przed wejściem do aplikacji; po zalogowaniu – zakładki. */
export function RootNavigator() {
  const token = useAuth((s) => s.token);
  return token ? <AppNavigator /> : <AuthNavigator />;
}
