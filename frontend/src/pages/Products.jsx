import { useEffect, useState } from 'react';
import api from '../services/api';
import InsufficientBalanceModal from '../components/InsufficientBalanceModal';

const Products = () => {
    const [products, setProducts] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');
    const [sortBy, setSortBy] = useState('name');
    const [showBalanceModal, setShowBalanceModal] = useState(false);
    const [balanceError, setBalanceError] = useState({ balance: 0, required: 0 });

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const { data } = await api.get('/items');
                setProducts(data);
            } catch (err) {
                console.error('Error fetching items:', err);
            }
        };
        fetchProducts();
    }, []);

    const handleRequest = async (product) => {
        const qty = prompt(`Request Quantity for ${product.name}:`, 1);
        if (!qty || parseInt(qty) < 1) return;

        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const user_id = userInfo?.id || userInfo?._id;
            const item_id = product.id || product._id;
            const quantity = parseInt(qty);

            console.log('Sending request:', { user_id, item_id, quantity });

            await api.post('/requests', { user_id, item_id, quantity });
            alert('Request Submitted Successfully!');
        } catch (error) {
            if (error.response?.data?.message === 'Insufficient balance') {
                const { balance, required } = error.response.data;
                setBalanceError({ balance, required });
                setShowBalanceModal(true);
            } else {
                alert(error.response?.data?.message || 'Error submitting request');
            }
        }
    };

    const categories = ['All', ...new Set(products.map(p => p.category))];
    
    let filteredProducts = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
        return matchesSearch && matchesCategory;
    });

    // Sort products
    filteredProducts = [...filteredProducts].sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        if (sortBy === 'stock') return b.quantity - a.quantity;
        return a.name.localeCompare(b.name);
    });

    const getStockStatus = (qty) => {
        if (qty <= 0)  return { label: 'Out of Stock', class: 'out-of-stock' };
        if (qty <= 10) return { label: 'Low Stock',   class: 'low-stock' };
        return             { label: 'In Stock',    class: 'in-stock' };
    };

    return (
        <div className="container" style={{ marginTop: '30px', marginBottom: '50px' }}>
            <InsufficientBalanceModal 
                show={showBalanceModal}
                onClose={() => setShowBalanceModal(false)}
                balance={balanceError.balance}
                required={balanceError.required}
            />
            
            <div className="products-header">
                <div className="search-bar-wrapper">
                    <span className="search-icon">🔍</span>
                    <input
                        type="text"
                        placeholder="Search stationery items..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                </div>

                <div className="categories-wrapper">
                    {categories.map(cat => (
                        <button
                            key={cat}
                            className={`category-pill ${activeCategory === cat ? 'active' : ''}`}
                            onClick={() => setActiveCategory(cat)}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                <div style={{ marginTop: '15px' }}>
                    <label style={{ marginRight: '10px', fontWeight: 500 }}>Sort by:</label>
                    <select 
                        value={sortBy} 
                        onChange={(e) => setSortBy(e.target.value)}
                        style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ddd' }}
                    >
                        <option value="name">Name</option>
                        <option value="price-low">Price: Low to High</option>
                        <option value="price-high">Price: High to Low</option>
                        <option value="stock">Stock</option>
                    </select>
                </div>
            </div>

            <div className="products-grid">
                {filteredProducts.map(product => {
                    const stockStatus = getStockStatus(product.quantity);
                    return (
                        <div className="card product-card" key={product._id || product.id}>
                            <div className="product-image-container">
                                {(product.imageUrl || product.image_url) ? (
                                    <img
                                        src={product.imageUrl || product.image_url}
                                        alt={product.name}
                                        className="product-image"
                                        onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                                    />
                                ) : null}
                                <div className="image-placeholder" style={{ display: (product.imageUrl || product.image_url) ? 'none' : 'flex' }}>
                                    <span>📦</span>
                                </div>
                                <div className={`stock-badge ${stockStatus.class}`}>
                                    {stockStatus.label}
                                </div>
                            </div>

                            <div className="product-content">
                                <div className="product-header">
                                    <h3 className="product-title">{product.name}</h3>
                                    <span className="product-price">₹{product.price}</span>
                                </div>

                                <div className="product-footer">
                                    <span className="stock-count">{product.quantity} items left</span>
                                    <button
                                        className="btn btn-sm btn-primary request-btn"
                                        onClick={() => handleRequest(product)}
                                        disabled={product.quantity <= 0}
                                    >
                                        Request
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Products;
