"use client";

import { usePathname } from "./nav";
import { OnboardingScreen } from "./screens/onboarding";
import { AuthScreen } from "./screens/auth";
import { HomeScreen } from "./screens/home";
import { RewardsScreen, DepositScreen, QuitScreen, SummaryScreen } from "./screens/plan";
import { CareScreen, SavingsScreen, HistoryScreen, SupportScreen, SettingsScreen, AboutScreen, GiveScreen, FundedScreen, PoolScreen, EconomicsScreen, ImpactScreen } from "./screens/info";
import { CommunityScreen, MessagesScreen, ThreadScreen, MembersScreen, MemberScreen, ProfileScreen, CounselorScreen } from "./screens/people";
import { CheckInScreen, PauseScreen, WinsScreen } from "./screens/daily";
import { BlockerScreen } from "./screens/blocker";
import { Link } from "./nav";

export function RouteScreen() {
  const path = usePathname();
  if (path === "/") return <OnboardingScreen />;
  if (path === "/login") return <AuthScreen />;
  if (path === "/home") return <HomeScreen />;
  if (path === "/rewards") return <RewardsScreen />;
  if (path === "/deposit") return <DepositScreen />;
  if (path === "/quit") return <QuitScreen />;
  if (path === "/summary") return <SummaryScreen />;
  if (path === "/care") return <CareScreen />;
  if (path === "/savings") return <SavingsScreen />;
  if (path === "/history") return <HistoryScreen />;
  if (path === "/support") return <SupportScreen />;
  if (path === "/settings") return <SettingsScreen />;
  if (path === "/about") return <AboutScreen />;
  if (path === "/give") return <GiveScreen />;
  if (path === "/funded") return <FundedScreen />;
  if (path === "/pool") return <PoolScreen />;
  if (path === "/economics") return <EconomicsScreen />;
  if (path === "/impact") return <ImpactScreen />;
  if (path === "/community") return <CommunityScreen />;
  if (path === "/messages") return <MessagesScreen />;
  if (path.startsWith("/messages/")) return <ThreadScreen />;
  if (path === "/members") return <MembersScreen />;
  if (path.startsWith("/members/")) return <MemberScreen />;
  if (path === "/profile") return <ProfileScreen />;
  if (path === "/counselor") return <CounselorScreen />;
  if (path === "/check-in") return <CheckInScreen />;
  if (path === "/pause") return <PauseScreen />;
  if (path === "/wins") return <WinsScreen />;
  if (path === "/blocker") return <BlockerScreen />;
  return (
    <div>
      <h1 className="font-serif text-3xl">That page is not in this demo.</h1>
      <p className="mt-3"><Link className="font-semibold text-teal underline" href="/">Back to the start</Link></p>
    </div>
  );
}
