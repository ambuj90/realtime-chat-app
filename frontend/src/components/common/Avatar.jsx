const Avatar = ({ username = "", size = 40, status }) => {
  const initial = username.charAt(0).toUpperCase();
  const colors = ["#4f46e5", "#7c3aed", "#2563eb", "#0891b2", "#059669", "#d97706", "#dc2626"];
  const colorIndex = username.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;

  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      backgroundColor: colors[colorIndex], color: "white",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.4, fontWeight: 600, position: "relative", flexShrink: 0,
    }}>
      {initial}
      {status === "online" && (
        <span style={{
          position: "absolute", bottom: 0, right: 0,
          width: size * 0.3, height: size * 0.3, borderRadius: "50%",
          backgroundColor: "#22c55e", border: "2px solid white",
        }} />
      )}
    </div>
  );
};

export default Avatar;
