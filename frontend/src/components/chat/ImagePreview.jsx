// ============================================================
// components/chat/ImagePreview.jsx — Image Viewer Modal
// ============================================================

const ImagePreview = ({ imageUrl, onClose }) => {
  if (!imageUrl) return null;

  const fullUrl = imageUrl.startsWith("http") ? imageUrl : `http://localhost:4000${imageUrl}`;

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 1000,
        background: "rgba(0, 0, 0, 0.85)",
        display: "flex", alignItems: "center", justifyContent: "center",
        cursor: "pointer",
      }}
      onClick={onClose}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        style={{
          position: "absolute", top: 20, right: 20,
          color: "white", fontSize: "1.5rem",
          width: 40, height: 40, borderRadius: "50%",
          background: "rgba(255,255,255,0.1)",
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", border: "none",
        }}
      >
        ✕
      </button>

      {/* Image */}
      <img
        src={fullUrl}
        alt="Preview"
        style={{
          maxWidth: "90vw", maxHeight: "90vh",
          objectFit: "contain", borderRadius: "8px",
        }}
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
};

export default ImagePreview;
