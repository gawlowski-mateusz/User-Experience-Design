import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';

export type AuthStackParams = {
  Start: undefined;
  Register: undefined;
  Login: { email?: string } | undefined;
  ForgotPassword: { email?: string } | undefined;
  ResetPassword: { email: string };
};

export type TabParams = {
  Book: undefined;
  Search: undefined;
  Plan: undefined;
  Shopping: undefined;
};

export type AppStackParams = {
  Tabs: NavigatorScreenParams<TabParams> | undefined;
  Recipe: { id: number };
  RecipeForm: { id?: number } | undefined;
  HaveAtHome: { from: string; to: string };
  Cooking: { id: number };
  CookingDone: { id: number };
  Profile: undefined;
  Help: { section?: number } | undefined;
  Welcome: { replay?: boolean } | undefined;
};

export type AuthScreenProps<T extends keyof AuthStackParams> = NativeStackScreenProps<AuthStackParams, T>;
export type AppScreenProps<T extends keyof AppStackParams> = NativeStackScreenProps<AppStackParams, T>;
export type TabScreenProps<T extends keyof TabParams> = CompositeScreenProps<
  BottomTabScreenProps<TabParams, T>,
  NativeStackScreenProps<AppStackParams>
>;
