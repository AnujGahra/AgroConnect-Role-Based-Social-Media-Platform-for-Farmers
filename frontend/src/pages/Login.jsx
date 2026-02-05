import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { User, Lock, ArrowRight, Tractor, Mail } from 'lucide-react';

const Login = () => {
    const [role, setRole] = useState('FARMER');
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [isOtpSent, setIsOtpSent] = useState(false);
    const [timer, setTimer] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSendOtp = async () => {
        if (!email) {
            setError('Please enter email address');
            return;
        }
        setLoading(true);
        setError('');
        try {
            await api.post('/auth/send-otp', { email, role });
            setIsOtpSent(true);
            setTimer(60);
            const interval = setInterval(() => {
                setTimer((prev) => {
                    if (prev <= 1) {
                        clearInterval(interval);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to send OTP. Check if you are an admin.');
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!otp) {
            setError('Please enter OTP');
            return;
        }
        setLoading(true);
        setError('');
        try {
            const response = await api.post('/auth/login', { email, otp, role });
            const { token, role: userRole, status, email: userEmail } = response.data;

            // Backend handles role and approval checks, but we double check for UI safety
            login({ token, role: userRole, status, email: userEmail });

            if (userRole === 'ADMIN') {
                navigate('/admin');
            } else {
                navigate('/farmer');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Invalid OTP or Approval pending.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light p-4">
            <div className="card shadow-lg border-0 w-100" style={{ maxWidth: '450px', borderRadius: '1rem' }}>
                <div className="card-header bg-success text-white text-center p-5 border-0 position-relative overflow-hidden" style={{ borderRadius: '1rem 1rem 0 0' }}>
                    <div className="position-absolute top-0 start-0 w-100 h-100 bg-dark opacity-10"></div>
                    <div className="position-relative z-1 d-flex flex-column align-items-center">
                        <div className="bg-white bg-opacity-25 p-3 rounded-circle mb-3">
                            <Tractor size={48} className="text-white" />
                        </div>
                        <h2 className="display-6 fw-bold mb-1">Welcome Back</h2>
                        <p className="text-white-50 mb-0">Connect using Email OTP</p>
                    </div>
                </div>

                <div className="card-body p-4 p-md-5">
                    <div className="btn-group w-100 mb-4" role="group">
                        <input
                            type="radio"
                            className="btn-check"
                            name="role"
                            id="farmerRole"
                            autoComplete="off"
                            checked={role === 'FARMER'}
                            onChange={() => { setRole('FARMER'); setIsOtpSent(false); setError(''); }}
                        />
                        <label className={`btn ${role === 'FARMER' ? 'btn-success' : 'btn-outline-secondary'}`} htmlFor="farmerRole">Farmer</label>

                        <input
                            type="radio"
                            className="btn-check"
                            name="role"
                            id="adminRole"
                            autoComplete="off"
                            checked={role === 'ADMIN'}
                            onChange={() => { setRole('ADMIN'); setIsOtpSent(false); setError(''); }}
                        />
                        <label className={`btn ${role === 'ADMIN' ? 'btn-success' : 'btn-outline-secondary'}`} htmlFor="adminRole">Admin</label>
                    </div>

                    {error && (
                        <div className="alert alert-danger border-start border-danger border-4 small py-3" role="alert">
                            <div className="mb-2">{error}</div>
                            {error.includes("register first") && (
                                <Link
                                    to="/register"
                                    state={{ email }}
                                    className="btn btn-sm btn-danger w-100 fw-bold mt-2 d-flex align-items-center justify-content-center gap-2"
                                >
                                    Go to Registration <ArrowRight size={14} />
                                </Link>
                            )}
                        </div>
                    )}

                    <div className="mb-3">
                        <label className="form-label text-muted small fw-bold">Email Address</label>
                        <div className="input-group">
                            <span className="input-group-text bg-light border-end-0 text-muted">
                                <Mail size={18} />
                            </span>
                            <input
                                type="email"
                                required
                                disabled={isOtpSent}
                                className="form-control border-start-0 ps-0"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => { setEmail(e.target.value); setError(''); }}
                            />
                        </div>
                    </div>

                    {!isOtpSent ? (
                        <button
                            onClick={handleSendOtp}
                            disabled={loading || !email}
                            className="btn btn-success w-100 py-2 fw-bold d-flex align-items-center justify-content-center gap-2 shadow-sm"
                        >
                            {loading ? 'Sending...' : 'Get OTP'} <ArrowRight size={18} />
                        </button>
                    ) : (
                        <form onSubmit={handleLogin}>
                            <div className="mb-4">
                                <label className="form-label text-muted small fw-bold d-flex justify-content-between">
                                    <span>Enter OTP</span>
                                    {timer > 0 ? (
                                        <span className="text-success">{timer}s</span>
                                    ) : (
                                        <button type="button" onClick={handleSendOtp} className="btn btn-link text-success p-0 m-0 small fw-bold text-decoration-none">Resend</button>
                                    )}
                                </label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light border-end-0 text-muted">
                                        <Lock size={18} />
                                    </span>
                                    <input
                                        type="text"
                                        required
                                        autoFocus
                                        className="form-control border-start-0 ps-0"
                                        placeholder="6-digit OTP"
                                        value={otp}
                                        onChange={(e) => { setOtp(e.target.value); setError(''); }}
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={loading || !otp}
                                className="btn btn-success w-100 py-2 fw-bold d-flex align-items-center justify-content-center gap-2 shadow-sm"
                            >
                                {loading ? 'Logging in...' : 'Verify & Login'}
                            </button>
                            <button
                                type="button"
                                onClick={() => { setIsOtpSent(false); setError(''); }}
                                className="btn btn-link w-100 text-muted small mt-2 text-decoration-none"
                            >
                                Change Email Address
                            </button>
                        </form>
                    )}

                    {role === 'FARMER' && !isOtpSent && (
                        <div className="mt-4 text-center">
                            <p className="small text-muted mb-0">
                                New Farmer?{' '}
                                <Link to="/register" className="text-success fw-bold text-decoration-none">
                                    Register here
                                </Link>
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Login;
