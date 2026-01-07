import React, { useState } from 'react';
import { UserProfile, GradeLevel } from '../types';

interface LoginProps {
  onLogin: (user: UserProfile) => void;
}

// Internal interface for stored user data (simulating a backend DB record)
interface StoredUser extends UserProfile {
  password: string;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  
  // Form States
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [grade, setGrade] = useState<GradeLevel>('八年级 (Grade 8)');
  const [region, setRegion] = useState('哈尔滨 (Harbin)');
  const [parentConsent, setParentConsent] = useState(false);
  
  // UI States
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username || !password) {
      setError('请输入用户名和密码');
      return;
    }

    // Simulate Backend: Check against localStorage DB
    const usersDbStr = localStorage.getItem('polaris_users_db');
    const usersDb: StoredUser[] = usersDbStr ? JSON.parse(usersDbStr) : [];
    
    const foundUser = usersDb.find(u => u.name === username && u.password === password);

    if (foundUser) {
      // Login Success: Strip password before passing to App
      const { password: _, ...safeUser } = foundUser; 
      onLogin(safeUser);
    } else {
      setError('用户名或密码错误，请重试');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!username || !password || !confirmPassword) {
      setError('请填写所有必填项');
      return;
    }
    if (password !== confirmPassword) {
      setError('两次输入的密码不一致');
      return;
    }
    if (password.length < 6) {
      setError('为了账户安全，密码长度至少需6位');
      return;
    }
    if (!parentConsent) {
      setError('请确认已获得监护人同意并阅读隐私政策');
      return;
    }

    // Simulate Backend: Check if user exists
    const usersDbStr = localStorage.getItem('polaris_users_db');
    const usersDb: StoredUser[] = usersDbStr ? JSON.parse(usersDbStr) : [];

    if (usersDb.some(u => u.name === username)) {
      setError('该用户名已被注册');
      return;
    }

    // Create User
    const newUser: StoredUser = {
      name: username,
      grade,
      region,
      avatar: username[0].toUpperCase(),
      password: password
    };

    // Save to "DB"
    usersDb.push(newUser);
    localStorage.setItem('polaris_users_db', JSON.stringify(usersDb));

    // Auto Login after register
    const { password: _, ...safeUser } = newUser;
    onLogin(safeUser);
  };

  const toggleMode = () => {
    setIsRegistering(!isRegistering);
    setError('');
    setPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="bg-white w-full max-w-md p-8 rounded-2xl shadow-xl border border-slate-100">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-white font-bold text-3xl mx-auto mb-4 shadow-lg shadow-sky-200">
            N
          </div>
          <h1 className="text-2xl font-bold text-slate-800">北极星智能学习</h1>
          <p className="text-slate-500 mt-2 text-sm">
            {isRegistering ? '学生账号注册' : '学生账号登录'}
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-100 text-red-500 text-sm rounded-lg text-center">
            {error}
          </div>
        )}

        {/* Forms */}
        {isRegistering ? (
          // --- Registration Form ---
          <form onSubmit={handleRegister} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">设置用户名</label>
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="请输入用户名"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none transition-all"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">设置密码</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="6位以上字符"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">确认密码</label>
                <input 
                  type="password" 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="再次输入"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none transition-all"
                />
              </div>
            </div>

            {/* Product Configuration Fields (Moved to Register) */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">当前年级</label>
              <select 
                value={grade}
                onChange={(e) => setGrade(e.target.value as GradeLevel)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
              >
                <option value="七年级 (Grade 7)">七年级 (Grade 7)</option>
                <option value="八年级 (Grade 8)">八年级 (Grade 8)</option>
                <option value="九年级 (Grade 9)">九年级 (Grade 9)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">所在地区</label>
              <select 
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
              >
                <option value="哈尔滨 (Harbin)">哈尔滨 (Harbin)</option>
                <option value="沈阳 (Shenyang)">沈阳 (Shenyang)</option>
                <option value="长春 (Changchun)">长春 (Changchun)</option>
                <option value="大连 (Dalian)">大连 (Dalian)</option>
                <option value="其他 (Other)">其他 (Other)</option>
              </select>
            </div>

            {/* Compliance / Parental Consent */}
            <div className="flex items-start gap-2 pt-2">
              <input 
                type="checkbox" 
                id="consent"
                checked={parentConsent}
                onChange={(e) => setParentConsent(e.target.checked)}
                className="mt-1 w-4 h-4 text-primary rounded focus:ring-primary"
              />
              <label htmlFor="consent" className="text-xs text-slate-500 leading-relaxed">
                我已在<span className="font-bold text-slate-700">监护人陪同下</span>阅读并同意《用户服务协议》及《隐私保护指引》。我承诺注册信息真实有效，并将在家长监督下使用本产品进行学习。
              </label>
            </div>

            <button 
              type="submit"
              className="w-full py-4 bg-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-200 hover:bg-emerald-600 hover:scale-[1.02] transition-all"
            >
              立即注册
            </button>
          </form>
        ) : (
          // --- Login Form ---
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">用户名</label>
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="请输入用户名"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">密码</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="请输入密码"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none transition-all"
              />
            </div>

            <button 
              type="submit"
              className="w-full py-4 bg-primary text-white font-bold rounded-xl shadow-lg shadow-sky-200 hover:bg-sky-600 hover:scale-[1.02] transition-all"
            >
              登录
            </button>
          </form>
        )}

        {/* Toggle Mode Link */}
        <div className="mt-8 text-center">
          <p className="text-sm text-slate-600">
            {isRegistering ? '已有账号？' : '还没有账号？'}
            <button 
              onClick={toggleMode}
              className="ml-2 font-bold text-primary hover:underline"
            >
              {isRegistering ? '直接登录' : '立即注册'}
            </button>
          </p>
        </div>
        
        {/* Footer Compliance Text */}
        <div className="mt-8 border-t border-slate-100 pt-6 text-center">
          <p className="text-[10px] text-slate-400 leading-tight">
            根据《未成年人网络保护条例》，本平台致力于保护未成年人身心健康。请合理安排学习时间，注意用眼卫生。
          </p>
        </div>
      </div>
    </div>
  );
};
