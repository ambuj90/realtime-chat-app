import { Link } from "react-router-dom";
const NotFoundPage = () => (
  <div className="auth-container">
    <div className="auth-card" style={{ textAlign: "center" }}>
      <h1 style={{ fontSize: "3rem", marginBottom: "0.5rem" }}>404</h1>
      <p style={{ marginBottom: "1.5rem" }}>Page not found</p>
      <Link to="/chat" className="btn btn-primary" style={{ display: "inline-block" }}>Go to Chat</Link>
    </div>
  </div>
);
export default NotFoundPage;
