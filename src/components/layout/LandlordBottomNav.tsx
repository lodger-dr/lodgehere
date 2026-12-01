import React from "react";
import { LayoutGrid, MessageSquareText, Building2, User } from "lucide-react";

export type LandlordNavTab = "overview" | "enquiries" | "properties" | "profile";

interface LandlordBottomNavProps {
  activeTab: LandlordNavTab;
  onChangeTab: (tab: LandlordNavTab) => void;
  enquiriesCount?: number;
  propertiesCount?: number;
}

export const LandlordBottomNav: React.FC<LandlordBottomNavProps> = ({
  activeTab,
  onChangeTab,
  enquiriesCount = 0,
  propertiesCount = 0
}) => {
  const tabs = [
    {
      id: "overview" as const,
      label: "Overview",
      icon: LayoutGrid,
      badge: null
    },
    {
      id: "enquiries" as const,
      label: "Enquiries",
      icon: MessageSquareText,
      badge: enquiriesCount > 0 ? enquiriesCount : null
    },
    {
      id: "properties" as const,
      label: "My Properties",
      icon: Building2,
      badge: propertiesCount > 0 ? propertiesCount : null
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
      className="fixed bottom-3.5 inset-x-0 mx-auto max-w-sm px-4 z-40 pointer-events-none select-none"
      aria-label="Landlord Navigation"
    >
      <div className="bg-white/95 backdrop-blur-xl rounded-full p-1.5 shadow-[0_10px_30px_rgba(15,23,42,0.12)] border border-gray-200/80 flex items-center justify-between pointer-events-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              aria-label={tab.label}
              aria-current={isActive ? "page" : undefined}
              className={`relative flex items-center justify-center gap-2 rounded-full transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange ${
                isActive
                  ? "bg-brand-charcoal text-white px-4 py-2.5 shadow-sm"
                  : "text-gray-500 hover:text-brand-charcoal hover:bg-gray-100/80 p-2.5"
              }`}
            >
              <div className="relative flex items-center justify-center">
                <Icon
                  size={19}
                  strokeWidth={isActive ? 2.25 : 1.75}
                  className={isActive ? "text-brand-orange" : "text-current"}
                />
                {tab.badge !== null && !isActive && (
                  <span className="absolute -top-1.5 -right-2 bg-brand-orange text-white text-[9px] font-bold min-w-[15px] h-[15px] px-1 rounded-full flex items-center justify-center border-2 border-white">
                    {tab.badge}
                  </span>
                )}
              </div>

              {isActive && (
                <span className="text-xs font-bold tracking-tight whitespace-nowrap">
                  {tab.label}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
