import { useState } from "react";
import { NavLink } from "react-router-dom";
import ConfirmModal from "./ConfirmModal";

const tabs = [
  { to: "/", label: "홈" },
  { to: "/footprint", label: "발도장 기록" },
  { to: "/weather", label: "날씨·안전" },
  { to: "/community", label: "커뮤니티" },
  { to: "/mypage", label: "마이페이지" },
];

export default function Header({ user, onLogout }) {
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  return (
    <header className="sticky top-0 z-10 border-b border-[#e4dcc8] bg-[#f7f2e7]/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <span className="text-xl font-bold text-[#5c6a4f]">THIS WAY</span>

        <nav className="flex items-center gap-6">
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.to === "/"}
              className={({ isActive }) =>
                `pb-1 text-sm ${
                  isActive
                    ? "border-b-2 border-[#4f5a3f] font-semibold text-[#3f4636]"
                    : "text-[#7a7362]"
                }`
              }
            >
              {tab.label}
            </NavLink>
          ))}

          {user ? (
            <div className="flex items-center gap-3 border-l border-[#e4dcc8] pl-6">
              <span className="text-sm text-[#5c6a4f]">{user.nickname}님</span>
              <button onClick={() => setShowLogoutConfirm(true)} className="text-sm text-[#a39c86]">
                로그아웃
              </button>
            </div>
          ) : (
            <NavLink
              to="/login"
              className="rounded-full border-[1.5px] border-[#4f5a3f] bg-[#6b7256] px-4 py-1.5 text-sm text-white"
            >
              로그인
            </NavLink>
          )}
        </nav>
      </div>

      {showLogoutConfirm && (
        <ConfirmModal
          message="로그아웃 하시겠어요?"
          onCancel={() => setShowLogoutConfirm(false)}
          onConfirm={() => {
            setShowLogoutConfirm(false);
            onLogout();
          }}
        />
      )}
    </header>
  );
}