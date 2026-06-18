import clsx from "clsx";

interface Tab {
  id: string;
  label: string;
}

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (tabId: string) => void;
}

export const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onChange }) => {
  return (
    <div role="tablist" className="flex border-b border-neutral-200">
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            aria-controls={`tabpanel-${tab.id}`}
            id={`tab-${tab.id}`}
            onClick={() => onChange(tab.id)}
            className={clsx(
              "relative px-4 py-2.5 text-sm font-medium transition-colors duration-150",
              "focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:ring-offset-0",
              isActive
                ? "text-primary-600"
                : "text-neutral-500 hover:text-neutral-700"
            )}
          >
            {tab.label}
            {isActive && (
              <span className="absolute inset-x-0 bottom-0 h-0.5 bg-primary-600" />
            )}
          </button>
        );
      })}
    </div>
  );
};
