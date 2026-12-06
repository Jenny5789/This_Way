export default function ConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-xs rounded-xl border-[1.5px] border-[#e4dcc8] bg-white p-5">
        <p className="mb-4 text-center text-sm text-[#3f4636]">{message}</p>
        <div className="flex gap-2">
          <button onClick={onCancel} className="flex-1 rounded-lg border-[1.5px] border-[#c9bfa0] py-2 text-sm text-[#5c614c]">
            아니오
          </button>
          <button onClick={onConfirm} className="flex-1 rounded-lg border-[1.5px] border-[#4f5a3f] bg-[#6b7256] py-2 text-sm text-white">
            네
          </button>
        </div>
      </div>
    </div>
  );
}