import './App.css';
import 'swiper/css';
import 'swiper/css/pagination';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import { Toaster, toast } from 'react-hot-toast';
import { useState } from 'react';

function App() {
  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    password: '',
  });

  const [isLogin, setIsLogin] = useState(false); // false => signup, true => login
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // --- SIGNUP ---
  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);

    const { fullname, email, password } = formData;

    if (!fullname || !email || !password) {
      toast.error('Please fill in all fields');
      setLoading(false);
      return;
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(password)) {
      toast.error(
        'Password must be at least 8 characters long and include uppercase, lowercase, and a number.'
      );
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('http://localhost:5000/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullname, email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || 'Registration successful!');
        setFormData({ fullname: '', email: '', password: '' });
      } else {
        toast.error(data.error || data.message || 'Registration failed');
      }
    } catch (err) {
      toast.error('Failed to connect to server');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // --- LOGIN (AJAX) ---
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    const { email, password } = formData;

    if (!email || !password) {
      toast.error('Please enter email and password');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('http://localhost:5000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        // فرض: سرور توکن JWT برمی‌گردونه در data.token
        const token = data.token;
        if (token) {
          // ذخیره‌سازی توکن (روش ساده — توضیحات امنیتی پایین‌تر)
          localStorage.setItem('token', token);
          toast.success(data.message || 'Login successful!');
          // در صورت نیاز می‌تونی کاربر رو ریدایرکت کنی یا state احراز هویت ست کنی
          setFormData({ fullname: '', email: '', password: '' });
        } else {
          toast.error('No token received from server');
        }
      } else {
        toast.error(data.error || data.message || 'Login failed');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Toaster position="top-center" />
      <div className="w-full min-h-[650px] max-w-4xl my-4 shadow-2xl rounded-xl flex flex-col md:flex-row mx-4 bg-white overflow-hidden">

        {/* 🔹 بخش اسلایدر */}
        <div className="w-full md:w-[40%] h-[250px] md:h-auto flex-1">
          <Swiper
            modules={[Autoplay]}
            className="w-full h-full"
            autoplay={{ delay: 3000, disableOnInteraction: false }}
          >
            <SwiperSlide>
              <img src="/images/slider1.jpeg" alt="slide1" className="w-full h-full object-cover" />
            </SwiperSlide>
            <SwiperSlide>
              <img src="/images/slider2.jpeg" alt="slide2" className="w-full h-full object-cover" />
            </SwiperSlide>
            <SwiperSlide>
              <img src="/images/slider3.png" alt="slide3" className="w-full h-full object-cover" />
            </SwiperSlide>
          </Swiper>
        </div>

        {/* 🔹 فرم ثبت‌نام / لاگین (یک فرم مشترک با سوییچ) */}
        <form
          onSubmit={isLogin ? handleLogin : handleSignup}
          className="py-12 px-6 md:px-10 flex flex-col w-full md:w-[60%]"
        >
          <div className="flex items-center justify-between">
            <h1 className="text-black text-center font-bold text-3xl">
              {isLogin ? 'Login' : 'Sign Up'}
            </h1>

            {/* سوییچ بین login و signup */}
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm underline text-gray-600"
            >
              {isLogin ? 'Need an account? Sign Up' : 'Have an account? Login'}
            </button>
          </div>

          <div className="bg-white mt-6 flex flex-col gap-4">
            {!isLogin && (
              <>
                <label className="flex gap-2 items-center" htmlFor="fullname">
                  <img className="h-6 w-6" src="/icons/name.png" alt="name" />
                  Full Name
                </label>
                <input
                  className="border border-gray-300 w-full px-3 py-2 rounded"
                  id="fullname"
                  name="fullname"
                  type="text"
                  value={formData.fullname}
                  onChange={handleChange}
                />
              </>
            )}

            <label className="flex gap-2 items-center" htmlFor="email">
              <img className="h-6 w-6" src="/icons/email.svg" alt="email" />
              Email
            </label>
            <input
              className="border border-gray-300 w-full px-3 py-2 rounded"
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
            />

            <label className="flex gap-2 items-center" htmlFor="password">
              <img className="w-6 h-6" src="/icons/password.png" alt="password" />
              Password
            </label>
            <input
              className="border border-gray-300 w-full px-3 py-2 rounded"
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
            />

            <button
              type="submit"
              disabled={loading}
              className={`cursor-pointer hover:opacity-80 w-full rounded p-2 bg-[#D9103D] text-white font-bold mt-2 ${
                loading ? 'opacity-60 cursor-not-allowed' : ''
              }`}
            >
              {loading ? (isLogin ? 'Logging in...' : 'Creating account...') : (isLogin ? 'Login' : 'Create an account')}
            </button>

            <div className="flex items-center my-4">
              <div className="h-px flex-grow bg-gray-300"></div>
              <span className="px-3 text-gray-500 text-sm">or</span>
              <div className="flex-grow h-px bg-gray-300"></div>
            </div>

            <div className="w-full mb-6 flex flex-col md:flex-row gap-2">
              <button className="w-full md:w-1/2 cursor-pointer hover:bg-blue-600 hover:text-white transition-colors duration-300 border border-gray-500 rounded py-2 flex items-center justify-center gap-2">
                <span>Google</span>
                <img className="w-5 h-5" src="/icons/google.svg" alt="google" />
              </button>

              <button className="cursor-pointer group hover:bg-black transition-colors duration-300 hover:text-white w-full md:w-1/2 border border-gray-500 rounded py-2 flex items-center justify-center gap-2">
                <span>GitHub</span>
                <img className="w-5 h-5 group-hover:invert" src="/icons/github.svg" alt="github" />
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default App;
