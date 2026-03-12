import { ReactNode } from "react";
import { Header } from "./Header";
import { BottomNav } from "./BottomNav";
import { DesktopNav } from "./DesktopNav";
import { useAuth } from "@/hooks/useAuth";

interface MainLayoutProps {
  children: ReactNode;
  showHeader?: boolean;
  showBottomNav?: boolean;
}

export const MainLayout = ({
  children,
  showHeader = true,
  showBottomNav = true,
}: MainLayoutProps) => {
  const { user } = useAuth();
  const isAuthenticated = !!user;

  return (
    <div className="min-h-screen bg-background">
      {isAuthenticated && <DesktopNav />}
      <div className={isAuthenticated ? "lg:ml-64" : ""}>
        {showHeader && isAuthenticated && <Header />}
        <main className={showBottomNav && isAuthenticated ? "pb-24 lg:pb-6" : ""}>
          {children}
        </main>
        {showBottomNav && isAuthenticated && <BottomNav />}
      </div>
    </div>
  );
};
