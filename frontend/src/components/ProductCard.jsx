import { useContext } from 'react';
import CartContext from '../context/CartContext';

const ProductCard = ({ product }) => {
    const { addToCart } = useContext(CartContext);

    const handleAddToCart = () => {
        addToCart(product, 1);
        alert('Added to cart!');
    };

    return (
        <div className="card">
            <img
                src={product.imageUrl || product.image_url || ''}
                alt={product.name}
                onError={(e) => { e.target.style.display='none'; e.target.nextSibling.style.display='flex'; }}
                style={{ width:'100%', height:'160px', objectFit:'cover' }}
            />
            <div style={{ display:'none', width:'100%', height:'160px', background:'#f3f4f6', alignItems:'center', justifyContent:'center', fontSize:'2rem' }}>📦</div>
            <h3>{product.name}</h3>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>{product.category}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
                <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>₹{product.price}</span>
                {product.quantity > 0 ? (
                    <button className="btn btn-secondary" onClick={handleAddToCart}>Add to Cart</button>
                ) : (
                    <span className="out-stock">Out of Stock</span>
                )}
            </div>
            <p style={{ fontSize: '0.8rem', marginTop: '8px' }}>
                Stock: <span className={product.quantity < 5 ? 'low-stock' : 'in-stock'}>{product.quantity}</span>
            </p>
        </div>
    );
};

export default ProductCard;
