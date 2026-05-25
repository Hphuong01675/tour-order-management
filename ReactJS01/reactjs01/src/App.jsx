import { Outlet } from "react-router-dom";
import Header from "./components/layout/header";
import axios from "./util/axios.customize";
import { useContext, useEffect } from "react";
import { AuthContext } from "./components/context/auth.context";
import { Spin, message } from "antd";

function App() {
  const { setAuth, appLoading, setAppLoading } = useContext(AuthContext);

  useEffect(() => {
    const fetchAccount = async () => {
      // 1. Kiểm tra xem có token trong localStorage không
      const token = localStorage.getItem("access_token");

      if (!token) {
        setAppLoading(false);
        return;
      }

      try {
        setAppLoading(true);
        const res = await axios.get(`/v1/api/account`);

        // 2. Nếu API trả về thành công
        if (res && res.EC === 0) {
          setAuth({
            isAuthenticated: true,
            user: {
              email: res.data?.email || "",
              name: res.data?.name || ""
            }
          });
        } else {
          // Token không hợp lệ hoặc hết hạn
          localStorage.removeItem("access_token");
          setAuth({ isAuthenticated: false, user: { email: "", name: "" } });
        }
      } catch (error) {
        console.error("Fetch account error:", error);
        // 3. Nếu lỗi 401 hoặc lỗi mạng, xóa token để user phải đăng nhập lại
        localStorage.removeItem("access_token");
        setAuth({ isAuthenticated: false, user: { email: "", name: "" } });
        message.warning("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.");
      } finally {
        setAppLoading(false); // Đảm bảo chắc chắn tắt loading
      }
    };

    fetchAccount();
  }, [setAuth, setAppLoading]);

  return (
      <div style={{ minHeight: "100vh" }}>
        {appLoading ? (
            <div style={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)"
            }}>
              <Spin size="large" tip="Đang tải dữ liệu..." />
            </div>
        ) : (
            <>
              <Header />
              <main style={{ padding: "20px" }}>
                <Outlet />
              </main>
            </>
        )}
      </div>
  );
}

export default App;