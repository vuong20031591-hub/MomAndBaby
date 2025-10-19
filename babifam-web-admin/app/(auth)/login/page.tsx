'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/lib/auth/context';
import { Eye, EyeOff } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

export default function LoginPage() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!phone || !password) {
      toast.error('Vui lòng nhập đầy đủ thông tin');
      return;
    }

    setLoading(true);
    try {
      await login({ phone, password });
      toast.success('Đăng nhập thành công');
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.message || 'Đăng nhập thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left Side - Image & Brand */}
      <div className="hidden md:flex md:w-2/5 lg:w-1/2 bg-gradient-to-br from-gray-50 via-gray-100 to-white relative overflow-hidden">
        <div className="absolute inset-0 bg-white/5 z-10" />
        <img 
          src="https://images.unsplash.com/photo-1555252333-9f8e92e65df9?q=80&w=2000&auto=format&fit=crop"
          alt="Pregnancy care" 
          className="object-cover w-full h-full opacity-40 animate-in fade-in duration-1000"
        />
        <div className="absolute inset-0 z-20 flex flex-col justify-center items-center text-black p-6 md:p-8 lg:p-12 animate-in slide-in-from-left duration-700">
          <img 
            src="/logo.png" 
            alt="BabiFam Logo" 
            className="h-20 w-20 md:h-24 md:w-24 lg:h-28 lg:w-28 mb-6 md:mb-8 drop-shadow-lg animate-in zoom-in duration-500"
          />
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-3 md:mb-4 text-center text-black animate-in fade-in duration-700 delay-200">BabiFam</h1>
          <p className="text-base md:text-lg lg:text-xl text-gray-700 text-center max-w-sm md:max-w-md px-4 animate-in fade-in duration-700 delay-300">
            Hệ thống quản trị cẩm nang thai kỳ
          </p>
          <div className="mt-8 md:mt-10 lg:mt-12 text-xs md:text-sm text-gray-600 text-center space-y-1 animate-in fade-in duration-700 delay-500">
            <p className="flex items-center justify-center gap-2">
              Chăm sóc sức khỏe mẹ và bé
            </p>
            <p className="flex items-center justify-center gap-2">
              Theo dõi thai kỳ chuyên nghiệp
            </p>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex-1 flex items-center justify-center bg-white p-4 sm:p-6 md:p-8 min-h-screen md:min-h-0">
        <div className="w-full max-w-sm sm:max-w-md animate-in fade-in slide-in-from-right duration-700">
          {/* Mobile Logo */}
          <div className="md:hidden flex flex-col items-center mb-6 sm:mb-8 animate-in zoom-in duration-500">
            <img 
              src="/logo.png" 
              alt="BabiFam Logo" 
              className="h-16 w-16 sm:h-20 sm:w-20 mb-3 sm:mb-4"
            />
            <h1 className="text-2xl sm:text-3xl font-bold text-black">BabiFam Admin</h1>
          </div>

          {/* Login Form */}
          <div className="mb-6 sm:mb-8 animate-in fade-in duration-700 delay-100">
            <h2 className="text-2xl sm:text-3xl font-bold text-black mb-1 sm:mb-2">Đăng nhập</h2>
            <p className="text-sm sm:text-base text-gray-500">Nhập thông tin tài khoản quản trị của bạn</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6 animate-in fade-in duration-700 delay-200">
            <div className="space-y-2 transform transition-all hover:scale-[1.01]">
              <Label htmlFor="phone" className="text-xs sm:text-sm font-medium text-gray-700">
                Số điện thoại
              </Label>
              <Input
                id="phone"
                type="text"
                placeholder="0397707745"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={loading}
                className="h-11 sm:h-12 text-sm sm:text-base border-gray-300 focus:border-black focus:ring-black transition-all"
              />
            </div>

            <div className="space-y-2 transform transition-all hover:scale-[1.01]">
              <Label htmlFor="password" className="text-xs sm:text-sm font-medium text-gray-700">
                Mật khẩu
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className="h-11 sm:h-12 pr-10 text-sm sm:text-base border-gray-300 focus:border-black focus:ring-black transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 sm:h-5 sm:w-5" />
                  ) : (
                    <Eye className="h-4 w-4 sm:h-5 sm:w-5" />
                  )}
                </button>
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full h-11 sm:h-12 text-sm sm:text-base bg-black hover:bg-gray-800 text-white font-medium transition-all hover:scale-[1.02] active:scale-[0.98]" 
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="animate-spin">⏳</span>
                  Đang xử lý...
                </span>
              ) : (
                'Đăng nhập'
              )}
            </Button>
          </form>

          {/* Footer */}
          <div className="mt-6 sm:mt-8 text-center text-xs sm:text-sm text-gray-500">
            <p>© 2025 BabiFam. All rights reserved.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
