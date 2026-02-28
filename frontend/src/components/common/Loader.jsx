const Loader = ({ size = 40 }) => {
  return (
    <div className="flex-center" style={{ padding: "2rem" }}>
      <div style={{ width: size, height: size, border: "3px solid var(--border-color)", borderTopColor: "var(--primary)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};
export default Loader;
