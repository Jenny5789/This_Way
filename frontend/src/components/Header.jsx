import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import ConfirmModal from "./ConfirmModal";

const tabs = [
  { to: "/", label: "홈" },
  { to: "/footprint", label: "발도장 기록" },
  { to: "/mypage", label: "마이페이지" },
];

function LogoMark() {
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-moss-600 shadow-sm">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="white" aria-hidden="true">
        <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" />
      </svg>
    </span>
  );
}

export default function Header({ user, onLogout }) {
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  return (
    <header className="sticky top-0 z-20 border-b border-sand-200/70 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-6 px-6">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2">
            <LogoMark />
            <span className="text-xl font-extrabold tracking-tight text-ink">THIS WAY</span>
          </Link>
          <span className="hidden h-4 w-px bg-sand-300 lg:block" />
          <span className="hidden text-xs text-ink-soft lg:block">안전하게 걷고, 더 즐겁게 달리는 길</span>
        </div>

        <nav className="flex items-center gap-1 md:gap-2">
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.to === "/"}
              className={({ isActive }) =>
                `relative px-3 py-2 text-[15px] transition-colors ${
                  isActive
                    ? "font-bold text-ink after:absolute after:inset-x-3 after:-bottom-[13px] after:h-[3px] after:rounded-full after:bg-moss-700"
                    : "text-ink-soft hover:text-ink"
                }`
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>

        {user ? (
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-moss-700">{user.nickname}님</span>
            <button
              onClick={() => setShowLogoutConfirm(true)}
              className="rounded-full border border-sand-300 px-3 py-1.5 text-sm text-ink-soft hover:bg-sand-100"
            >
              로그아웃
            </button>
          </div>
        ) : (
          <NavLink
            to="/login"
            className="rounded-full bg-moss-700 px-6 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-moss-800"
          >
            로그인
          </NavLink>
        )}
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
