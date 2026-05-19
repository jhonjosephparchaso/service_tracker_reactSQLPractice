import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";

import { logout } from "../redux/authSlice";
import { setRequests } from "../redux/requestSlice";

function Dashboard() {

    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { user, token } = useSelector((state) => state.auth);
    const requests = useSelector((state) => state.requests.requests);

    const [message, setMessage] = useState("");
    const [editId, setEditId] = useState(null);

    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({
        title: "",
        description: "",
        category: "",
        priority: "Low",
        status: "Pending",
    });

    const fetchRequests = async () => {
        try {
            setLoading(true);

            const res = await axios.get("http://localhost:5001/api/requests", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            dispatch(setRequests(res.data));
        } catch (err) {
            setMessage(err.response?.data?.message || "Failed to fetch requests");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!token) {
            navigate("/login");
            return;
        }

        fetchRequests();
    }, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            let res;

            if (editId) {
                res = await axios.put(`http://localhost:5001/api/requests/${editId}`, form, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                setEditId(null);
            } else {
                res = await axios.post("http://localhost:5001/api/requests", form, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
            }

            setMessage(res.data.message);

            setForm({
                title: "",
                description: "",
                category: "",
                priority: "Low",
                status: "Pending",
            });

            fetchRequests();
        } catch (err) {
            setMessage(err.response?.data?.message || "Failed to create request");
        }
    };

    const handleLogout = () => {
        dispatch(logout());
        navigate("/login");
    };
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this request?")) {
            return;
        }

        try {
            const res = await axios.delete(`http://localhost:5001/api/requests/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            setMessage(res.data.message);
            fetchRequests();
        } catch (err) {
            setMessage(err.response?.data?.message || "Failed to delete request");
        }
    };

    const handleEdit = (request) => {
        setEditId(request.id);

        setForm({
            title: request.title,
            description: request.description,
            category: request.category,
            priority: request.priority,
            status: request.status,
        });
    };

    const handleCancelEdit = () => {
        setEditId(null);

        setForm({
            title: "",
            description: "",
            category: "",
            priority: "Low",
            status: "Pending",
        });

        setMessage("");
    };

    return (
        <div className="dashboard">
            <nav className="dashboard-navbar">
                <h1>Service Request Dashboard</h1>

                <div className="nav-user">
                    {user && <span>Logged in as: {user.name}</span>}
                    <button onClick={handleLogout}>Logout</button>
                </div>
            </nav>

            {message && <p>{message}</p>}

            <div className="dashboard-content">
                <div className="left-panel">

                    <div className="form-card">
                        <h2>{editId ? "Edit Service Request" : "Add Service Request"}</h2>

                        <form onSubmit={handleSubmit}>
                            <input
                                type="text"
                                name="title"
                                placeholder="Request Title"
                                value={form.title}
                                onChange={handleChange}
                            />

                            <textarea
                                name="description"
                                placeholder="Description"
                                value={form.description}
                                onChange={handleChange}
                            ></textarea>

                            <input
                                type="text"
                                name="category"
                                placeholder="Category"
                                value={form.category}
                                onChange={handleChange}
                            />

                            <select name="priority" value={form.priority} onChange={handleChange}>
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                            </select>

                            <select name="status" value={form.status} onChange={handleChange}>
                                <option value="Pending">Pending</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                            </select>

                            <button type="submit">{editId ? "Update Request" : "Add Request"}</button>

                            {editId && (
                                <button type="button" onClick={handleCancelEdit}>
                                    Cancel Edit
                                </button>
                            )}
                        </form>
                    </div>
                </div>
                <div className="right-panel">
                    {loading && <p>Loading requests</p>}

                    <table>
                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>Category</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {requests.length === 0 ? (
                                <tr>
                                    <td colSpan="5">No service requests found.</td>
                                </tr>
                            ) : (
                                requests.map((request) => (
                                    <tr key={request.id}>
                                        <td>{request.title}</td>
                                        <td>{request.category}</td>
                                        <td>{request.priority}</td>
                                        <td>{request.status}</td>
                                        <td>
                                            <button onClick={() => handleEdit(request)}>Edit</button>
                                            <button onClick={() => handleDelete(request.id)}>Delete</button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;