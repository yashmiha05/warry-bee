import React, { useState, useEffect } from "react";
import { auth, db } from "../firebase";
import { ref, onValue, update } from "firebase/database";
import { useNavigate, useParams } from "react-router-dom";

function EditWarranty() {
  const [productName, setProductName] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [receiptUrl, setReceiptUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) {
      navigate("/");
      return;
    }
    const warrantyRef = ref(db, "warranties/" + user.uid + "/" + id);
    onValue(warrantyRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setProductName(data.productName);
        setPurchaseDate(data.purchaseDate);
        setExpiryDate(data.expiryDate);
        setReceiptUrl(data.receiptUrl || "");
      }
    });
  }, [id, navigate]);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append("image", file);
    try {
      const response = await fetch(
        "https://api.imgbb.com/1/upload?key=99c402be019c3d17cd86bbf753c10b50",
        { method: "POST", body: formData }
      );
      const data = await response.json();
      setReceiptUrl(data.data.url);
    } catch (err) {
      setError("Image upload failed!");
    }
    setUploading(false);
  };

  const handleUpdate = async () => {
    if (!productName || !purchaseDate || !expiryDate) {
      setError("Please fill all required fields!");
      return;
    }
    const user = auth.currentUser;
    await update(ref(db, "warranties/" + user.uid + "/" + id), {
      productName,
      purchaseDate,
      expiryDate,
      receiptUrl: receiptUrl || "",
    });
    navigate("/dashboard");
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>✏️ Edit Warranty</h2>
        {error && <p style={styles.error}>{error}</p>}
        <input
          style={styles.input}
          type="text"
          placeholder="Product Name *"
          value={productName}
          onChange={(e) => setProductName(e.target.value)}
        />
        <label style={styles.label}>Purchase Date *</label>
        <input
          style={styles.input}
          type="date"
          value={purchaseDate}
          onChange={(e) => setPurchaseDate(e.target.value)}
        />
        <label style={styles.label}>Expiry Date *</label>
        <input
          style={styles.input}
          type="date"
          value={expiryDate}
          onChange={(e) => setExpiryDate(e.target.value)}
        />
        <label style={styles.label}>Update Bill Receipt (Optional)</label>
        <input
          style={styles.input}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
        />
        {uploading && <p style={styles.uploading}>Uploading image...</p>}
        {receiptUrl && <p style={styles.success}>✅ Receipt uploaded!</p>}
        <button style={styles.button} onClick={handleUpdate}>
          Update Warranty
        </button>
        <button style={styles.cancelBtn} onClick={() => navigate("/dashboard")}>
          Cancel
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    backgroundColor: "#FFF8E1",
    padding: "20px",
  },
  card: {
    backgroundColor: "white",
    padding: "40px",
    borderRadius: "16px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
    width: "400px",
    display: "flex",
    flexDirection: "column",
  },
  title: {
    color: "#F9A825",
    marginBottom: "20px",
    textAlign: "center",
  },
  label: {
    fontSize: "13px",
    color: "#666",
    marginBottom: "5px",
    fontWeight: "bold",
  },
  input: {
    width: "100%",
    padding: "12px",
    marginBottom: "15px",
    borderRadius: "8px",
    border: "1px solid #ddd",
    fontSize: "14px",
    boxSizing: "border-box",
  },
  button: {
    width: "100%",
    padding: "12px",
    backgroundColor: "#F9A825",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontSize: "16px",
    cursor: "pointer",
    marginBottom: "10px",
    fontWeight: "bold",
  },
  cancelBtn: {
    width: "100%",
    padding: "12px",
    backgroundColor: "#f5f5f5",
    color: "#666",
    border: "none",
    borderRadius: "8px",
    fontSize: "16px",
    cursor: "pointer",
  },
  error: {
    color: "red",
    fontSize: "13px",
    marginBottom: "10px",
  },
  uploading: {
    color: "#F9A825",
    fontSize: "13px",
    marginBottom: "10px",
  },
  success: {
    color: "green",
    fontSize: "13px",
    marginBottom: "10px",
  },
};

export default EditWarranty;