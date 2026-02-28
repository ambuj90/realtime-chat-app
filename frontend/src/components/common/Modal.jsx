const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div style={{
      position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.5)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
    }} onClick={onClose}>
      <div style={{
        background: "white", borderRadius: "12px", padding: "1.5rem",
        width: "100%", maxWidth: "420px", maxHeight: "80vh", overflow: "auto",
      }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem" }}>
          <h3>{title}</h3>
          <button onClick={onClose} style={{ fontSize: "1.25rem", cursor: "pointer" }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;
