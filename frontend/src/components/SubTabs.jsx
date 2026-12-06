export default function SubTabs({ tabs, activeTab, onChange }) {
  return (
    <div className="mb-4 flex gap-2 overflow-x-auto">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onChange(tab.key)}
          className={`flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-sm ${
            activeTab === tab.key
              ? "bg-[#6b7256] text-white"
              : "border border-[#e4dcc8] bg-white text-[#5c614c]"
          }`}
        >
          {tab.icon && <span>{tab.icon}</span>}
          {tab.label}
        </button>
      ))}
    </div>
  );
}