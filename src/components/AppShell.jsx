import { Outlet } from "@tanstack/react-router";
import BottomNav from "@/components/nav/BottomNav";
import MobileTopBar from "@/components/nav/MobileTopBar";
import SideNav from "@/components/nav/SideNav";

export default function AppShell() {
  return (
    <div className="min-h-screen">
      <SideNav />
      <MobileTopBar />
      <main className="lg:pl-64">
        <div className="mx-auto w-full max-w-7xl px-4 pb-28 pt-4 sm:px-6 lg:pb-14 lg:pt-8">
          <Outlet />
        </div>
      </main>
      <BottomNav />
    </div>
  );
}