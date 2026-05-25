import React, { useContext } from 'react';
import { Card, List, Button, InputNumber, Empty, Divider } from 'antd';
import { CartContext } from '../components/context/cart.context.jsx';
import { useNavigate } from 'react-router-dom';

const CartPage = () => {
    const { cartItems = [], updateQuantity, removeFromCart } = useContext(CartContext) || {};
    const navigate = useNavigate();

    const totalPrice = cartItems.reduce((s, it) => s + (it.price || 0) * (it.quantity || 0), 0);

    if (!cartItems || cartItems.length === 0) {
        return (
            <div style={{ padding: 24 }}>
                <Card title="Giỏ hàng">
                    <Empty description="Giỏ hàng trống" />
                </Card>
            </div>
        );
    }

    return (
        <div style={{ padding: 24 }}>
            <Card title="Giỏ hàng">
                <List
                    itemLayout="horizontal"
                    dataSource={cartItems}
                    renderItem={item => (
                        <List.Item
                            actions={[
                                <InputNumber
                                    min={1}
                                    value={item.quantity}
                                    onChange={(val) => updateQuantity(item._id, val)}
                                />,
                                <Button danger onClick={() => removeFromCart(item._id)}>Xóa</Button>
                            ]}
                        >
                            <List.Item.Meta
                                avatar={item.images?.[0] ? <img src={item.images[0]} alt={item.name} style={{ width: 80 }} /> : null}
                                title={item.name}
                                description={`${(item.price || 0).toLocaleString('vi-VN')} đ`}
                            />
                        </List.Item>
                    )}
                />

                <Divider />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontWeight: 'bold' }}>Tổng: {totalPrice.toLocaleString('vi-VN')} đ</div>
                    <div>
                        <Button type="primary" onClick={() => navigate('/checkout')}>Tiến hành thanh toán</Button>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default CartPage;

