import { useEffect, useState } from 'react';
import api from '../services/api';

const FALLBACK = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='150' viewBox='0 0 150 150'%3E%3Crect width='150' height='150' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-size='14' fill='%239ca3af'%3ENo Image%3C/text%3E%3C/svg%3E`;

const Inventory = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState({ name: '', category_id: '', price: '', quantity: '', image_url: '' });
    const [editingId, setEditingId] = useState(null);

    const fetchProducts = async () => {
        try {
            const { data } = await api.get('/items');
            setProducts(data);
        } catch (err) {
            console.error('Error fetching items:', err);
        }
    };

    const fetchCategories = async () => {
        try {
            const { data } = await api.get('/categories');
            setCategories(data);
        } catch (err) {
            console.error('Error fetching categories:', err);
        }
    };

    useEffect(() => {
        const loadInventory = async () => {
            await fetchProducts();
            await fetchCategories();
        };
        loadInventory();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await api.put(`/items/${editingId}`, form);
            } else {
                await api.post('/items/add', form);
            }
            setForm({ name: '', category_id: '', price: '', quantity: '', image_url: '' });
            setEditingId(null);
            fetchProducts();
        } catch (err) {
            alert(err.response?.data?.message || 'Error saving product');
        }
    };

    const handleEdit = (p) => {
        setForm({
            name: p.name,
            category_id: p.category_id || '',
            price: p.price,
            quantity: p.quantity,
            image_url: p.image_url === FALLBACK ? '' : (p.image_url || '')
        });
        setEditingId(p.id || p._id);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this product?')) return;
        try {
            await api.delete(`/items/${id}`);
            fetchProducts();
        } catch (err) {
            alert(err.response?.data?.message || 'Error deleting product');
        }
    };

    const getStockLabel = (qty) => {
        if (qty <= 0)  return { label: 'Out of Stock', color: '#ef4444' };
        if (qty <= 10) return { label: 'Low Stock',   color: '#ffd700' };
        return             { label: 'In Stock',    color: '#10b981' };
    };

    return (
        <div className="container" style={{ marginTop: '30px' }}>
            <h1>Inventory Management</h1>

            {/* Add / Edit Form */}
            <div className="card" style={{ marginBottom: '30px', padding: '24px' }}>
                <h3>{editingId ? 'Edit Product' : 'Add New Product'}</h3>
                <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div className="form-group">
                        <label>Name *</label>
                        <input className="form-control" value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                    </div>
                    <div className="form-group">
                        <label>Category *</label>
                        <select className="form-control" value={form.category_id}
                            onChange={(e) => setForm({ ...form, category_id: e.target.value })} required>
                            <option value="">Select Category</option>
                            {categories.map(c => (
                                <option key={c._id || c.id} value={c._id || c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Price *</label>
                        <input type="number" className="form-control" value={form.price}
                            onChange={(e) => setForm({ ...form, price: e.target.value })} required />
                    </div>
                    <div className="form-group">
                        <label>Quantity *</label>
                        <input type="number" className="form-control" value={form.quantity}
                            onChange={(e) => setForm({ ...form, quantity: e.target.value })} required />
                    </div>
                    <div className="form-group" style={{ gridColumn: 'span 2' }}>
                        <label>Image URL</label>
                        <input className="form-control" placeholder="https://..." value={form.image_url}
                            onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button type="submit" className="btn btn-primary">
                            {editingId ? 'Update Product' : 'Add Product'}
                        </button>
                        {editingId && (
                            <button type="button" className="btn btn-secondary"
                                onClick={() => { setEditingId(null); setForm({ name: '', category_id: '', price: '', quantity: '', image_url: '' }); }}>
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* Products Table */}
            <table className="table">
                <thead>
                    <tr>
                        <th>Image</th>
                        <th>Name</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {products.length === 0 && (
                        <tr><td colSpan="7" style={{ textAlign: 'center', color: '#6b7280' }}>No products found.</td></tr>
                    )}
                    {products.map((p) => {
                        const stock = getStockLabel(p.quantity);
                        return (
                            <tr key={p.id || p._id}>
                                <td>
                                    <img
                                        src={p.image_url || p.imageUrl || FALLBACK}
                                        alt={p.name}
                                        style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '6px' }}
                                        onError={(e) => { e.target.src = FALLBACK; }}
                                    />
                                </td>
                                <td style={{ fontWeight: 500 }}>{p.name}</td>
                                <td>{p.category || '-'}</td>
                                <td>₹{p.price}</td>
                                <td>{p.quantity}</td>
                                <td><span style={{ color: stock.color, fontWeight: 600 }}>{stock.label}</span></td>
                                <td>
                                    <button className="btn btn-secondary btn-sm" style={{ marginRight: '8px' }}
                                        onClick={() => handleEdit(p)}>Edit</button>
                                    <button className="btn btn-sm" style={{ background: '#ef4444', color: 'white' }}
                                        onClick={() => handleDelete(p.id || p._id)}>Delete</button>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};

export default Inventory;
