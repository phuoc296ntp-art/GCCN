import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  Mail,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { signInWithGoogle } from '../lib/firebaseAuth';
import {
  authenticateLocalUser,
  loadRememberedCredentials,
  registerLocalUser,
  removeRememberedCredential,
  saveRememberedCredential,
} from '../lib/storage';
import { StoredCredential, UserAccount } from '../types/note';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: UserAccount) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onAuthSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberPassword, setRememberPassword] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoadingGoogle, setIsLoadingGoogle] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [rememberedList, setRememberedList] = useState<StoredCredential[]>(() =>
    loadRememberedCredentials()
  );

  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    if (isLoadingGoogle) return;
    setErrorMsg(null);
    setIsLoadingGoogle(true);
    try {
      const fbUser = await signInWithGoogle();
      const account: UserAccount = {
        id: fbUser.uid,
        name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Người dùng Google',
        email: fbUser.email || '',
        photoURL: fbUser.photoURL,
        provider: 'google',
      };
      onAuthSuccess(account);
      onClose();
    } catch (err: any) {
      const code = err?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setErrorMsg(
          'Cửa sổ đăng nhập Google đã đóng trước khi hoàn tất. Hãy thử lại, cho phép cửa sổ bật lên (popup), hoặc đăng nhập nhanh bằng tài khoản LocalStorage bên dưới.'
        );
      } else if (code === 'auth/popup-blocked') {
        setErrorMsg('Trình duyệt đang chặn cửa sổ bật lên. Vui lòng cho phép popup để đăng nhập Google.');
      } else {
        console.warn('Google Sign-In warning:', code || err?.message);
        setErrorMsg(err?.message || 'Không thể đăng nhập Google lúc này. Vui lòng thử lại.');
      }
    } finally {
      setIsLoadingGoogle(false);
    }
  };

  const handleLocalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg('Vui lòng nhập đầy đủ email và mật khẩu.');
      return;
    }

    try {
      if (mode === 'register') {
        if (!name.trim()) {
          setErrorMsg('Vui lòng nhập tên hiển thị của bạn.');
          return;
        }
        if (password.length < 4) {
          setErrorMsg('Mật khẩu cần ít nhất 4 ký tự.');
          return;
        }
        const created = registerLocalUser(name, email, password);
        if (rememberPassword) {
          saveRememberedCredential({
            email: created.email,
            password,
            name: created.name,
            savedAt: new Date().toISOString(),
          });
          setRememberedList(loadRememberedCredentials());
        }
        onAuthSuccess({
          id: created.id,
          name: created.name,
          email: created.email,
          provider: 'local',
        });
        onClose();
      } else {
        const logged = authenticateLocalUser(email, password);
        if (rememberPassword) {
          saveRememberedCredential({
            email: logged.email,
            password,
            name: logged.name,
            savedAt: new Date().toISOString(),
          });
          setRememberedList(loadRememberedCredentials());
        } else {
          removeRememberedCredential(logged.email);
          setRememberedList(loadRememberedCredentials());
        }
        onAuthSuccess({
          id: logged.id,
          name: logged.name,
          email: logged.email,
          provider: 'local',
        });
        onClose();
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Có lỗi xảy ra khi xác thực.');
    }
  };

  const handleFillSaved = (cred: StoredCredential) => {
    setMode('login');
    setEmail(cred.email);
    setPassword(cred.password);
    setRememberPassword(true);
    setErrorMsg(null);
  };

  const handleDeleteSaved = (e: React.MouseEvent, targetEmail: string) => {
    e.stopPropagation();
    removeRememberedCredential(targetEmail);
    setRememberedList(loadRememberedCredentials());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131c31] text-slate-900 dark:text-slate-100 shadow-2xl animate-pop-in overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold">Đồng bộ & Tài khoản</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Đăng nhập Google trực tiếp hoặc lưu tài khoản cục bộ vào LocalStorage
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Official-style Google Sign-In Button */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={isLoadingGoogle}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-800 dark:text-slate-100 font-semibold text-sm shadow-xs transition-all cursor-pointer disabled:opacity-60"
          >
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
              />
              <path
                fill="#4285F4"
                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
              />
              <path
                fill="#FBBC05"
                d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
              />
              <path
                fill="#34A853"
                d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
              />
            </svg>
            <span>
              {isLoadingGoogle ? 'Đang kết nối Google...' : 'Đăng nhập trực tiếp bằng Google'}
            </span>
          </button>

          <div className="relative flex items-center">
            <div className="grow border-t border-slate-200 dark:border-slate-700" />
            <span className="px-3 text-xs text-slate-500 dark:text-slate-400">
              hoặc tài khoản LocalStorage
            </span>
            <div className="grow border-t border-slate-200 dark:border-slate-700" />
          </div>

          {rememberedList.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-amber-500" />
                <span>Mật khẩu đã ghi nhớ trong LocalStorage (chạm để điền nhanh)</span>
              </div>
              <div className="grid grid-cols-1 gap-1.5 max-h-28 overflow-y-auto">
                {rememberedList.map((cred) => (
                  <div
                    key={cred.email}
                    onClick={() => handleFillSaved(cred)}
                    className="flex items-center justify-between px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-blue-400 cursor-pointer transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{cred.name}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {cred.email}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteSaved(e, cred.email)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md"
                      title="Quên mật khẩu đã lưu"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tabs Login / Register */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                mode === 'login'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg(null);
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                mode === 'register'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Đăng ký mới
            </button>
          </div>

          <form onSubmit={handleLocalSubmit} className="space-y-3">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Tên hiển thị
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ví dụ: Phước Dev"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tenban@gmail.com"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Mật khẩu
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu..."
                  className="w-full pl-3.5 pr-10 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  aria-label="Hiện hoặc ẩn mật khẩu"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none pt-1">
              <input
                type="checkbox"
                checked={rememberPassword}
                onChange={(e) => setRememberPassword(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
              />
              <span>Ghi nhớ mật khẩu vào LocalStorage cho lần sau</span>
            </label>

            {errorMsg && (
              <div className="text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 rounded-lg px-3 py-2">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              {mode === 'register' ? (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Đăng ký & Lưu ghi chú</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Đăng nhập ngay</span>
                </>
              )}
            </button>
          </form>

          <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Mọi ghi chú & cài đặt đều được lưu an toàn trong LocalStorage trình duyệt.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
