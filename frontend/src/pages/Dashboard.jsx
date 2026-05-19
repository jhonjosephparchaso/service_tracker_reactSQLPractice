import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";``
import axios from "axios";

function Dashboard() {

    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user"));

    const [requests, setRequests] = useState([]);
    const [message, setMessage] = useState("");

    const [form, setForm] = useState({
        title: "",
        description: "",
        category: "",
        priority: "Low",
        status: "Pending",
    });

    const token = localStorage.getItem("token");

    const fetchRequests = async () => {
        try {
            const res = await axios.get("http://localhost:5001/api/requests", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            setRequests(res.data);
        } catch (err) {
            setMessage(err.response?.data?.message || "Failed to fetch requests");
        }
    };

    useEffect(() => {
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
            const res = await axios.post("http://localhost:5001/api/requests", form, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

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

    return (
        <div className="dashboard">
            <h1>Service Request Dashboard</h1>
            {user && <p>Logged in as: {user.name}</p>}

            {message && <p>{message}</p>}

            <div className="form-card">
                <h2>Add Service Request</h2>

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

                    <button type="submit">Add Request</button>
                </form>
            </div>

            <table>
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Priority</th>
                        <th>Status</th>
                    </tr>
                </thead>

                <tbody>
                    {requests.map((request) => (
                        <tr key={request.id}>
                            <td>{request.title}</td>
                            <td>{request.category}</td>
                            <td>{request.priority}</td>
                            <td>{request.status}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default Dashboard;