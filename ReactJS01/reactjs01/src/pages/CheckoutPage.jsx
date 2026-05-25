import { Button, message, Radio, Card } from 'antd';
import axios from '../util/axios.customize';
import { useContext } from 'react';
import { CartContext } from '../components/context/cart.context.jsx';
import { useNavigate } from 'react-router-dom';

const CheckoutPage = () => {
    const { cartItems, clearCart } = useContext(CartContext);
    const navigate = useNavigate();

    const handleConfirmOrder = async () => {
        try {
            const res = await axios.post('/v1/api/checkout', {
                paymentMethod: 'COD',
                items: cartItems
            });
            if (res?.EC === 0) {
                message.success("Đặt hàng thành công!");
                clearCart();
                navigate('/');
            } else {
                message.error(res?.EM || 'Đặt hàng thất bại');
            }
        } catch (error) {
            console.error(error);
            message.error('Lỗi khi đặt hàng');
        }
    };

    return (
        <Card title="Xác nhận đơn hàng">
            <Radio checked>Thanh toán khi nhận hàng (COD)</Radio>
            <Button type="primary" onClick={handleConfirmOrder} style={{ marginLeft: 16 }}>Xác nhận đặt hàng</Button>
        </Card>
    );
};

export default CheckoutPage;