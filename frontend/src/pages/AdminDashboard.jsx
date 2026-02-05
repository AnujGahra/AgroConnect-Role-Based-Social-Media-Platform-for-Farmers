import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Users, CheckCircle, Clock, XCircle, LogOut } from 'lucide-react';

const AdminDashboard = () => {
    const { logout } = useAuth();
    const [users, setUsers] = useState([]);
    const [stats, setStats] = useState({ total: 0, approved: 0, pending: 0, rejected: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await api.get('/admin/users');
            const allUsers = response.data;
            setUsers(allUsers);

            const newStats = {
                total: allUsers.filter(u => u.role === 'FARMER').length,
                approved: allUsers.filter(u => u.role === 'FARMER' && u.status === 'APPROVED').length,
                pending: allUsers.filter(u => u.role === 'FARMER' && u.status === 'PENDING').length,
                rejected: allUsers.filter(u => u.role === 'FARMER' && u.status === 'REJECTED').length,
            };
            setStats(newStats);
        } catch (err) {
            console.error('Failed to fetch users', err);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (id, action) => {
        try {
            await api.put(`/admin/users/${id}/${action}`);
            fetchUsers(); // Refresh list
        } catch (err) {
            alert(`Failed to ${action} user`);
        }
    };

    const StatCard = ({ title, count, icon: Icon, color }) => (
        <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex align-items-center">
                <div className={`p-3 rounded-circle me-3 bg-opacity-10 ${color.replace('text-', 'bg-')}`}>
                    <Icon size={24} className={color} />
                </div>
                <div>
                    <h6 className="text-secondary small fw-bold mb-1">{title}</h6>
                    <h3 className="mb-0 fw-bold">{count}</h3>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-vh-100 bg-light">
            {/* Navbar */}
            <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm px-4 py-3">
                <div className="container-fluid">
                    <span className="navbar-brand fw-bold text-success d-flex align-items-center gap-2">
                        Admin Dashboard
                    </span>
                    <button
                        onClick={logout}
                        className="btn btn-outline-danger btn-sm d-flex align-items-center gap-2 fw-medium"
                    >
                        <LogOut size={18} /> Logout
                    </button>
                </div>
            </nav>

            <main className="container py-5">
                {/* Stats Grid */}
                <div className="row g-4 mb-5">
                    <div className="col-md-6 col-lg-3">
                        <StatCard title="Total Farmers" count={stats.total} icon={Users} color="text-primary" />
                    </div>
                    <div className="col-md-6 col-lg-3">
                        <StatCard title="Approved" count={stats.approved} icon={CheckCircle} color="text-success" />
                    </div>
                    <div className="col-md-6 col-lg-3">
                        <StatCard title="Pending" count={stats.pending} icon={Clock} color="text-warning" />
                    </div>
                    <div className="col-md-6 col-lg-3">
                        <StatCard title="Rejected" count={stats.rejected} icon={XCircle} color="text-danger" />
                    </div>
                </div>

                {/* User Table */}
                <div className="card border-0 shadow-sm overflow-hidden rounded-3">
                    <div className="card-header bg-white border-0 py-3 px-4">
                        <h5 className="mb-0 fw-bold text-dark">Farmer Approvals</h5>
                    </div>

                    <div className="table-responsive">
                        <table className="table table-hover mb-0 align-middle">
                            <thead className="bg-light text-secondary text-uppercase small">
                                <tr>
                                    <th className="px-4 py-3 border-0">Name</th>
                                    <th className="px-4 py-3 border-0">Email</th>
                                    <th className="px-4 py-3 border-0">Status</th>
                                    <th className="px-4 py-3 border-0 text-end">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="border-top-0">
                                {users.filter(u => u.role === 'FARMER').map((user) => (
                                    <tr key={user.id}>
                                        <td className="px-4 py-3 fw-medium">{user.fullName}</td>
                                        <td className="px-4 py-3 text-secondary">{user.email}</td>
                                        <td className="px-4 py-3">
                                            <span className={`badge rounded-pill px-3 py-2 fw-medium border 
                                                ${user.status === 'APPROVED' ? 'bg-success bg-opacity-10 text-success border-success border-opacity-25' :
                                                    user.status === 'PENDING' ? 'bg-warning bg-opacity-10 text-warning border-warning border-opacity-25' :
                                                        'bg-danger bg-opacity-10 text-danger border-danger border-opacity-25'}`}>
                                                {user.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-end">
                                            {user.status === 'PENDING' ? (
                                                <div className="d-flex justify-content-end gap-2">
                                                    <button
                                                        onClick={() => handleStatusChange(user.id, 'approve')}
                                                        className="btn btn-sm btn-success fw-medium"
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        onClick={() => handleStatusChange(user.id, 'reject')}
                                                        className="btn btn-sm btn-outline-danger fw-medium"
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            ) : (
                                                <span className="text-muted small fst-italic">No actions</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {users.filter(u => u.role === 'FARMER').length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="text-center py-5 text-muted">
                                            No farmers registered yet.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default AdminDashboard;
