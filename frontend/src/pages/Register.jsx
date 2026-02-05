import { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import api from '../services/api';
import { User, Lock, Sprout, ArrowRight, Mail } from 'lucide-react';

const Register = () => {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [isOtpSent, setIsOtpSent] = useState(false);
    const [loading, setLoading] = useState(false);
    const [timer, setTimer] = useState(0);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (location.state?.email) {
            setEmail(location.state.email);
        }
    }, [location.state]);

    const handleSendOtp = async () => {
        if (!email || !fullName) {
            setError('Please enter name and email');
            return;
        }
        setLoading(true);
        setError('');
        try {
            await api.post('/auth/send-otp', { email, role: 'FARMER' });
            setIsOtpSent(true);
            setTimer(60);
            const interval = setInterval(() => {
                setTimer(prev => {
                    if (prev <= 1) { clearInterval(interval); return 0; }
                    return prev - 1;
                });
            }, 1000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to send OTP');
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await api.post('/auth/register', { fullName, email, otp });
            alert('Registration successful! Please wait for admin approval.');
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light p-4">
            <div className="card shadow-lg border-0 w-100" style={{ maxWidth: '450px', borderRadius: '1rem' }}>
                <div className="card-header bg-success text-white text-center p-5 border-0 position-relative overflow-hidden" style={{ borderRadius: '1rem 1rem 0 0' }}>
                    <div className="d-flex justify-content-center mb-3">
                        <div className="bg-white bg-opacity-25 p-3 rounded-circle">
                            <Sprout size={40} className="text-white" />
                        </div>
                    </div>
                    <h2 className="display-6 fw-bold">Join Us</h2>
                    <p className="text-white-50 mb-0">Create your farmer account</p>
                </div>

                <div className="card-body p-4 p-md-5">
                    {error && (
                        <div className="alert alert-danger border-start border-danger border-4 small py-2" role="alert">
                            {error}
                        </div>
                    )}

                    <div className="mb-3">
                        <label className="form-label text-muted small fw-bold">Full Name</label>
                        <div className="input-group">
                            <span className="input-group-text bg-light border-end-0 text-muted">
                                <User size={18} />
                            </span>
                            <input
                                type="text"
                                required
                                disabled={isOtpSent}
                                className="form-control border-start-0 ps-0"
                                placeholder="John Doe"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                            />
                        </div>
                    </div>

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
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                    </div>

                    {!isOtpSent ? (
                        <button
                            type="button"
                            onClick={handleSendOtp}
                            disabled={loading || !email || !fullName}
                            className="btn btn-success w-100 py-2 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-2"
                        >
                            {loading ? 'Sending...' : 'Get OTP'} <ArrowRight size={18} />
                        </button>
                    ) : (
                        <form onSubmit={handleRegister}>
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
                                        onChange={(e) => setOtp(e.target.value)}
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={loading || !otp}
                                className="btn btn-success w-100 py-2 fw-bold shadow-sm"
                            >
                                {loading ? 'Processing...' : 'Register'}
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsOtpSent(false)}
                                className="btn btn-link w-100 text-muted small mt-2 text-decoration-none"
                            >
                                Change Details
                            </button>
                        </form>
                    )}

                    <div className="mt-4 text-center">
                        <p className="small text-muted mb-0">
                            Already have an account?{' '}
                            <Link to="/login" className="text-success fw-bold text-decoration-none">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
