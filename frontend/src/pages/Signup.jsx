import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signup } from "../services/authApi";

export default function Signup() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await signup({ username, password, nickname });
      navigate("/login");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-sm py-16">
      <h2 className="mb-6 text-center text-xl font-semibold text-[#3f4636]">회원가입</h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="아이디"
          className="rounded-lg border-[1.5px] border-[#c9bfa0] bg-white px-3 py-2 text-sm text-[#3f4636] placeholder:text-[#a39c86]"
          required
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="비밀번호"
          className="rounded-lg border-[1.5px] border-[#c9bfa0] bg-white px-3 py-2 text-sm text-[#3f4636] placeholder:text-[#a39c86]"
          required
        />
        <input
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          placeholder="닉네임"
          className="rounded-lg border-[1.5px] border-[#c9bfa0] bg-white px-3 py-2 text-sm text-[#3f4636] placeholder:text-[#a39c86]"
          required
        />

        {error && <p className="text-xs text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 rounded-lg bg-[#6b7256] py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          {loading ? "가입 중..." : "회원가입"}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-[#7a7362]">
        이미 계정이 있으신가요?{" "}
        <Link to="/login" className="font-medium text-[#4b5a3f] underline">
          로그인
        </Link>
      </p>
    </div>
  );
}