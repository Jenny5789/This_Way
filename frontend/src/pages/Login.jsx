import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login, fetchMe } from "../services/authApi";

export default function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { access_token } = await login({ username, password });
      const userData = await fetchMe(access_token);
      onLoginSuccess(access_token, userData);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-sm py-16">
      <h2 className="mb-6 text-center text-xl font-semibold text-[#3f4636]">로그인</h2>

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

        {error && <p className="text-xs text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 rounded-lg bg-[#6b7256] py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          {loading ? "로그인 중..." : "로그인"}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-[#7a7362]">
        계정이 없으신가요?{" "}
        <Link to="/signup" className="font-medium text-[#4b5a3f] underline">
          회원가입
        </Link>
      </p>
    </div>
  );
}