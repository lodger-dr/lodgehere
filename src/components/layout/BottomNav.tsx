import React from "react";
import { Compass, Bookmark, MessageSquareText, User } from "lucide-react";

export type StudentNavTab = "explore" | "saved" | "enquiries" | "profile";
export type NavTab = StudentNavTab;

interface BottomNavProps {
  activeTab: StudentNavTab;
  onChangeTab: (tab: StudentNavTab) => void;
  savedCount?: number;
  enquiriesCount?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onChangeTab,
  savedCount = 0,
  enquiriesCount = 0
}) => {
  const tabs = [
    {
      id: "explore" as const,
      label: "Explore",
      icon: Compass,
      badge: null
    },
    {
      id: "saved" as const,
      label: "Saved",
      icon: Bookmark,
      badge: savedCount > 0 ? savedCount : null
    },
    {
      id: "enquiries" as const,
      label: "Enquiries",
      icon: MessageSquareText,
      badge: enquiriesCount > 0 ? enquiriesCount : null
    },
    {
      id: "profile" as const,
      label: "Profile",
      icon: User,
      badge: null
    }
  ];

  return (
    <nav
      className="fixed bottom-3 inset-x-0 mx-auto max-w-md px-4 z-40 pointer-events-none select-none"
      aria-label="Student Navigation"
    >
      <div className="bg-brand-charcoal/95 backdrop-blur-xl text-white rounded-full p-1 shadow-2xl shadow-brand-charcoal/30 border border-white/10 flex items-center justify-between pointer-events-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onChangeTab(tab.id)}
              className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all duration-200 ${
                isActive
                  ? "bg-brand-orange text-white font-semibold shadow-md shadow-brand-orange/30"
                  : "text-gray-300 hover:text-white hover:bg-white/5"
              }`}
            >
              <div className="relative flex items-center justify-center">
                <Icon size={18} strokeWidth={isActive ? 2.4 : 1.8} />
                {tab.badge && !isActive && (
                  <span className="absolute -top-1.5 -right-2 bg-brand-orange text-white text-[9px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center border border-brand-charcoal">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className={`text-xs ${isActive ? "inline-block" : "hidden sm:inline-block"}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};