import React, { useState, useEffect } from "react";
import { auth, db } from "../firebase";
import { ref, onValue, remove } from "firebase/database";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const [warranties, setWarranties] = useState([]);
  const [userName, setUserName] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) {
      navigate("/");
      return;
    }
    const userRef = ref(db, "users/" + user.uid + "/name");
    onValue(userRef, (snapshot) => {
      setUserName(snapshot.val());
    });
    const warrantiesRef = ref(db, "warranties/" + user.uid);
    onValue(warrantiesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.keys(data).map((key) => ({
          id: key,
          ...data[key],
        }));
        setWarranties(list);
        list.forEach((item) => {
          const expiry = new Date(item.expiryDate);
          const today = new Date();
          const diffDays = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
          if (diffDays <= 2 && diffDays >= 0) {
            if (Notification.permission === "granted") {
              new Notification("Warning: " + item.productName + " warranty expires in " + diffDays + " day(s)!");
            }
          }
        });
      } else {
        setWarranties([]);
      }
    });
    if (Notification.permission !== "granted") {
      Notification.requestPermission();
    }
  }, [navigate]);

  const handleDelete = async (id) => {
    const user = auth.currentUser;
    await remove(ref(db, "warranties/" + user.uid + "/" + id));
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  const getStatusColor = (expiryDate) => {
    const expiry = new Date(expiryDate);
    const today = new Date();
    const diffDays = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return "#FF5252";
    if (diffDays <= 30) return "#FFA726";
    return "#66BB6A";
  };

  const getStatusText = (expiryDate) => {
    const expiry = new Date(expiryDate);
    const today = new Date();
    const diffDays = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return "Expired";
    if (diffDays === 0) return "Expires Today!";
    if (diffDays === 1) return "Expires Tomorrow!";
    return diffDays + " days left";
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Warry Bee</h1>
        <div style={styles.headerRight}>
          <span style={styles.userName}>Hi, {userName}!</span>
          <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
        </div>
      </div>

      <button style={styles.addButton} onClick={() => navigate("/add-warranty")}>
        + Add Warranty
      </button>

      <div style={styles.legend}>
        <span style={styles.legendTitle}>Warranty Status:</span>
        <div style={styles.legendItem}>
          <span style={{width:"12px", height:"12px", borderRadius:"50%", backgroundColor:"#66BB6A", display:"inline-block"}} />
          <span>Safe (30+ days)</span>
        </div>
        <div style={styles.legendItem}>
          <span style={{width:"12px", height:"12px", borderRadius:"50%", backgroundColor:"#FFA726", display:"inline-block"}} />
          <span>Expiring Soon (under 30 days)</span>
        </div>
        <div style={styles.legendItem}>
          <span style={{width:"12px", height:"12px", borderRadius:"50%", backgroundColor:"#FF5252", display:"inline-block"}} />
          <span>Expired</span>
        </div>
      </div>

      {warranties.length === 0 ? (
        <div style={styles.empty}>
          <p>No warranties added yet!</p>
          <p>Click Add Warranty to get started</p>
        </div>
      ) : (
        <div style={styles.list}>
          {warranties.map((item) => (
            <div key={item.id} style={styles.card}>
              <div style={styles.cardHeader}>
                <h3 style={styles.productName}>{item.productName}</h3>
                <div style={styles.statusBadge}>
                  <span style={{width:"10px", height:"10px", borderRadius:"50%", backgroundColor: getStatusColor(item.expiryDate), display:"inline-block"}} />
                  <span style={{fontSize:"12px", fontWeight:"bold", color: getStatusColor(item.expiryDate), marginLeft:"5px"}}>
                    {getStatusText(item.expiryDate)}
                  </span>
                </div>
              </div>
              <p style={styles.cardText}>Purchased: {item.purchaseDate}</p>
              <p style={styles.cardText}>Expires: {item.expiryDate}</p>
              {item.receiptUrl && (
                <a href={item.receiptUrl} target="_blank" rel="noreferrer" style={styles.receiptLink}>
                  View Receipt
                </a>
              )}
              <div style={styles.cardActions}>
                <button style={styles.editBtn} onClick={() => navigate("/edit-warranty/" + item.id)}>
                  Edit
                </button>
                <button style={styles.deleteBtn} onClick={() => handleDelete(item.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#FFF8E1",
    padding: "20px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
    backgroundColor: "#F9A825",
    padding: "15px 20px",
    borderRadius: "12px",
  },
  title: {
    color: "white",
    margin: 0,
    fontSize: "24px",
  },
  headerRight: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
  },
  userName: {
    color: "white",
    fontWeight: "bold",
  },
  logoutBtn: {
    backgroundColor: "white",
    color: "#F9A825",
    border: "none",
    padding: "8px 16px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  addButton: {
    backgroundColor: "#F9A825",
    color: "white",
    border: "none",
    padding: "12px 24px",
    borderRadius: "10px",
    fontSize: "16px",
    cursor: "pointer",
    marginBottom: "15px",
    fontWeight: "bold",
  },
  legend: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    backgroundColor: "white",
    padding: "10px 20px",
    borderRadius: "10px",
    marginBottom: "20px",
    flexWrap: "wrap",
    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
  },
  legendTitle: {
    fontWeight: "bold",
    color: "#333",
    fontSize: "14px",
  },
  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "13px",
    color: "#666",
  },
  empty: {
    textAlign: "center",
    marginTop: "80px",
    color: "#999",
    fontSize: "18px",
  },
  list: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: "20px",
  },
  card: {
    backgroundColor: "white",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px",
  },
  productName: {
    margin: 0,
    color: "#333",
    fontSize: "18px",
  },
  statusBadge: {
    display: "flex",
    alignItems: "center",
  },
  cardText: {
    color: "#666",
    fontSize: "14px",
    margin: "5px 0",
  },
  receiptLink: {
    color: "#F9A825",
    fontSize: "14px",
    textDecoration: "none",
    display: "block",
    margin: "8px 0",
  },
  cardActions: {
    display: "flex",
    gap: "10px",
    marginTop: "15px",
  },
  editBtn: {
    flex: 1,
    padding: "8px",
    backgroundColor: "#E3F2FD",
    color: "#1976D2",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  deleteBtn: {
    flex: 1,
    padding: "8px",
    backgroundColor: "#FFEBEE",
    color: "#D32F2F",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
  },
};

export default Dashboard;