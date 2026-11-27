import { useEffect, useState } from "react";
import "./App.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function App() {
  const [activePage, setActivePage] = useState("Overview");
    const [stats, setStats] = useState(null);
  const [apiError, setApiError] = useState(false);
  const [transactions, setTransactions] = useState([]);
const [historyLoading, setHistoryLoading] = useState(false);
const [historyError, setHistoryError] = useState("");
const [transactionJson, setTransactionJson] = useState("");
const [predictionResult, setPredictionResult] = useState(null);
const [predictionLoading, setPredictionLoading] = useState(false);
const [predictionError, setPredictionError] = useState("");
const [analyticsStats, setAnalyticsStats] = useState(null);
const [analyticsTransactions, setAnalyticsTransactions] = useState([]);
const [analyticsLoading, setAnalyticsLoading] = useState(false);
const [analyticsError, setAnalyticsError] = useState("");

  useEffect(() => {
    fetch(`${API_BASE_URL}/stats`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch statistics");
        }
        return response.json();
      })
      .then((data) => {
        setStats(data);
      })
      .catch((error) => {
        console.error("API Error:", error);
        setApiError(true);
      });
  }, []);
 useEffect(() => {
 if (activePage !== "Transactions" && activePage !== "Analytics") return;

  setHistoryLoading(true);
  setHistoryError("");

  fetch(`${API_BASE_URL}/history`)
    .then((response) => {
      if (!response.ok) {
        throw new Error("Failed to fetch transactions");
      }
      return response.json();
    })
    .then((data) => {
      console.log("History API Response:", data);

      const records = data.transactions;

      if (!Array.isArray(records)) {
        throw new Error("Transactions data is not an array");
      }

      setTransactions(records);
    })
    .catch((error) => {
      console.error("History API Error:", error);
      setHistoryError(error.message);
      setTransactions([]);
    })
    .finally(() => {
      setHistoryLoading(false);
    });
}, [activePage]);
const sampleTransaction = {
  features: {
    Time: 74159.0,
    V1: -1.54878809850026,
    V2: 1.80869795041448,
    V3: -0.953509033832342,
    V4: 2.21308539346999,
    V5: -2.01572779170327,
    V6: -0.913456844516923,
    V7: -2.35601298316433,
    V8: 1.19716896702387,
    V9: -1.67837405659509,
    V10: -3.53865023182429,
    V11: 3.1020899271543,
    V12: -3.99337305447702,
    V13: -1.93741062327519,
    V14: -3.82289410599595,
    V15: 0.830970110708369,
    V16: -2.47535885382925,
    V17: -5.21187516766885,
    V18: -0.413871678166879,
    V19: 0.933262164554872,
    V20: 0.390785963777347,
    V21: 0.855138263312025,
    V22: 0.77474482148342,
    V23: 0.0590371520063436,
    V24: 0.343199807900813,
    V25: -0.468937928609185,
    V26: -0.278337986906642,
    V27: 0.625922215184372,
    V28: 0.395573378256676,
    Amount: 76.94
  }
};

const legitimateSampleTransaction = {
  features: {
    Time: 0,
    V1: -1.3598071336738,
    V2: -0.0727811733098497,
    V3: 2.53634673796914,
    V4: 1.37815522427443,
    V5: -0.338320769942518,
    V6: 0.462387777762292,
    V7: 0.239598554061257,
    V8: 0.0986979012610507,
    V9: 0.363786969611213,
    V10: 0.0907941719789316,
    V11: -0.551599533260813,
    V12: -0.617800855762348,
    V13: -0.991389847235408,
    V14: -0.311169353699879,
    V15: 1.46817697209427,
    V16: -0.470400525259478,
    V17: 0.207971241929242,
    V18: 0.0257905801985591,
    V19: 0.403992960255733,
    V20: 0.251412098239705,
    V21: -0.018306777944153,
    V22: 0.277837575558899,
    V23: -0.110473910188767,
    V24: 0.0669280749146731,
    V25: 0.128539358273528,
    V26: -0.189114843888824,
    V27: 0.133558376740387,
    V28: -0.0210530534538215,
    Amount: 149.62
  }
};

const handlePrediction = async () => {
  setPredictionLoading(true);
  setPredictionError("");
  setPredictionResult(null);

  try {
    const parsedData = JSON.parse(transactionJson);

    const response = await fetch(`${API_BASE_URL}/predict`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(parsedData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Prediction failed");
    }

    setPredictionResult(data);
  } catch (error) {
    setPredictionError(error.message);
  } finally {
    setPredictionLoading(false);
  }
};
  const menuItems = [
    { name: "Overview", icon: "▦" },
    { name: "Fraud Detection", icon: "⌕" },
    { name: "Transactions", icon: "⇄" },
    { name: "Analytics", icon: "▥" },
  ];

  return (
    <div className="app-container">

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">F</div>
          <div>
            <h2>FraudShield</h2>
            <span>AI SECURITY PLATFORM</span>
          </div>
        </div>

        <p className="menu-heading">MAIN MENU</p>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="status-dot"></div>
          <span>System Operational</span>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">

        <header className="topbar">
          <div>
            <p className="breadcrumb">Pages / {activePage}</p>
            <h2>{activePage}</h2>
          </div>

          <div className="profile">
            <div className="notification">♧</div>
            <div className="avatar">S</div>
            <div>
              <strong>Administrator</strong>
              <span>Security Analyst</span>
            </div>
          </div>
        </header>

        {activePage === "Overview" ? (
          <>
            <section className="welcome">
              <div>
                <h1>Security Overview</h1>
                <p>
                  Monitor transactions and detect suspicious activity
                  with intelligent fraud detection.
                </p>
              </div>
              <span className="live-badge">
                <span className="status-dot"></span>
                LIVE MONITORING
              </span>
            </section>

            {/* Statistics */}
            <section className="stats-grid">
              <div className="stat-card">
                <span className="stat-icon blue">▦</span>
                <p>Total Transactions</p>
                <h2>{stats ? stats.total_transactions : "--"}</h2>
<span>
  {stats ? "Transactions analysed" : apiError ? "API connection failed" : "Loading..."}
</span>
              </div>

              <div className="stat-card">
                <span className="stat-icon red">⚠</span>
                <p>Fraud Detected</p>
               <h2>{stats ? stats.fraudulent_transactions : "--"}</h2>
<span>
  {stats ? "Fraudulent transactions" : apiError ? "API connection failed" : "Loading..."}
</span>
              </div>

              <div className="stat-card">
                <span className="stat-icon green">✓</span>
                <p>Legitimate Transactions</p>
                <h2>{stats ? stats.legitimate_transactions : "--"}</h2>
<span>
  {stats ? "Legitimate transactions" : apiError ? "API connection failed" : "Loading..."}
</span>
              </div>

              <div className="stat-card">
                <span className="stat-icon purple">%</span>
                <p>Fraud Percentage</p>
                <h2>{stats ? `${stats.fraud_percentage}%` : "--"}</h2>
<span>
  {stats ? "Of analysed transactions" : apiError ? "API connection failed" : "Loading..."}
</span>
              </div>
            </section>

            {/* Lower Section */}
            <section className="content-grid">
              <div className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Transaction Activity</h3>
                    <p>Overview of transaction monitoring</p>
                  </div>
                  <span className="panel-tag">Analytics</span>
                </div>

                <div className="empty-state">
                  <div className="empty-icon">▥</div>
                  <h3>Analytics coming soon</h3>
                  <p>
                    Transaction activity will appear here
                    once the backend is connected.
                  </p>
                </div>
              </div>

              <div className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>System Status</h3>
                    <p>Platform health</p>
                  </div>
                </div>

                <div className="system-status">
                  <div className="status-dot"></div>
                  <div>
                    <strong>Frontend Running</strong>
                    <p>React development server is active.</p>
                  </div>
                </div>

                <div className="system-status">
                  <div className="status-dot yellow"></div>
                  <div>
                    <strong>Backend Integration</strong>
                    <p>API connection not configured yet.</p>
                  </div>
                </div>
              </div>
            </section>

            <footer>
              FraudShield AI · Intelligent Fraud Detection Platform
            </footer>
          </>
        ) : activePage === "Fraud Detection" ? (
  <section className="panel page-placeholder">
    <div className="panel-heading">
      <div>
        <h3>Analyze Transaction</h3>
        <p>Submit transaction features for AI-powered fraud detection.</p>
      </div>
      <span className="panel-tag">Random Forest Model</span>
    </div>

    <div className="detection-form">
      <label>Transaction JSON</label>

      <textarea
        value={transactionJson}
        onChange={(e) => setTransactionJson(e.target.value)}
        placeholder="Paste transaction JSON here..."
        rows={14}
      />

      
<div className="form-actions">
  <button
    onClick={() =>
      setTransactionJson(JSON.stringify(sampleTransaction, null, 2))
    }
  >
    Load Sample
  </button>

  <button
    onClick={() =>
      setTransactionJson(
        JSON.stringify(legitimateSampleTransaction, null, 2)
      )
    }
  >
    Load Legitimate Sample
  </button>

  <button
    onClick={handlePrediction}
    disabled={predictionLoading || !transactionJson.trim()}
  >
    {predictionLoading ? "Analyzing..." : "Analyze Transaction"}
  </button>
</div>

      {predictionError && (
        <p className="error-message">{predictionError}</p>
      )}

      {predictionResult && (
  <div className={`prediction-result ${
    predictionResult.prediction === 1 ? "fraud-result" : "safe-result"
  }`}>
    <div className="result-top">
      <div>
        <span className="result-label">ANALYSIS COMPLETE</span>
        <h3>Transaction Assessment</h3>
      </div>

      <span className={`risk-badge ${
        predictionResult.prediction === 1 ? "high-risk" : "low-risk"
      }`}>
        {predictionResult.prediction === 1 ? "HIGH RISK" : "LOW RISK"}
      </span>
    </div>

    <h2>
      {predictionResult.result}
    </h2>

    <div className="score-section">
      <div className="score-heading">
        <span>Fraud Score</span>
        <strong>
          {(predictionResult.fraud_probability * 100).toFixed(2)}%
        </strong>
      </div>

      <div className="score-bar">
        <div
          className="score-fill"
          style={{
            width: `${predictionResult.fraud_probability * 100}%`
          }}
        ></div>
      </div>
    </div>

    <div className="result-details">
      <div>
        <span>Prediction</span>
        <strong>{predictionResult.prediction}</strong>
      </div>

      <div>
        <span>Transaction ID</span>
        <strong>
          {predictionResult.record_id
            ? predictionResult.record_id.slice(-8)
            : "Unavailable"}
        </strong>
      </div>
    </div>
  </div>
)}
    </div>
  </section>
      ) : activePage === "Transactions" ? (
  <section className="panel page-placeholder">
    <div className="panel-heading">
      <div>
        <h3>Transaction History</h3>
        <p>View all analysed transactions</p>
      </div>
      <span className="panel-tag">
        {transactions.length} Records
      </span>
    </div>

    {historyLoading ? (
      <p>Loading transactions...</p>
    ) : historyError ? (
      <p>{historyError}</p>
    ) : transactions.length === 0 ? (
      <div className="empty-state">
        <h3>No transactions found</h3>
        <p>Analysed transactions will appear here.</p>
      </div>
    ) : (
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Transaction ID</th>
              <th>Result</th>
              <th>Fraud Score</th>
              <th>Timestamp</th>
            </tr>
          </thead>

          <tbody>
            {transactions.map((transaction) => (
              <tr key={transaction._id}>
                <td>{transaction._id.slice(-8)}</td>
                <td>
                  <span className={`result-badge ${
                    transaction.result === "Fraudulent"
                      ? "fraud"
                      : "legitimate"
                  }`}>
                    {transaction.result}
                  </span>
                </td>
                <td>
                  {(transaction.fraud_probability * 100).toFixed(2)}%
                </td>
                <td>
                  {new Date(transaction.timestamp).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </section>
) : activePage === "Analytics" ? (
  <section className="panel page-placeholder">

    <div className="panel-heading">
      <div>
        <h3>Analytics & Insights</h3>
        <p>Understand transaction activity and fraud patterns.</p>
      </div>
      <span className="panel-tag">Live Data</span>
    </div>

    {stats ? (
      <>
        {/* Analytics Statistics */}
        <div className="stats-grid">

          <div className="stat-card">
            <span>Total Transactions</span>
            <h2>{stats.total_transactions}</h2>
          </div>

          <div className="stat-card">
            <span>Fraudulent Transactions</span>
            <h2>{stats.fraudulent_transactions}</h2>
          </div>

          <div className="stat-card">
            <span>Legitimate Transactions</span>
            <h2>{stats.legitimate_transactions}</h2>
          </div>

          <div className="stat-card">
            <span>Fraud Percentage</span>
            <h2>{Number(stats.fraud_percentage).toFixed(2)}%</h2>
          </div>

        </div>

        {/* Transaction Distribution */}
        <div className="panel" style={{ marginTop: "24px" }}>

          <h3>Transaction Distribution</h3>
          <p>Fraudulent vs legitimate transactions</p>

          <div style={{
            display: "flex",
            height: "16px",
            borderRadius: "20px",
            overflow: "hidden",
            marginTop: "20px",
            background: "#26364a"
          }}>

            <div style={{
              width: `${
                stats.total_transactions > 0
                  ? (stats.fraudulent_transactions / stats.total_transactions) * 100
                  : 0
              }%`,
              background: "#ef5350"
            }} />

            <div style={{
              flex: 1,
              background: "#22c55e"
            }} />

          </div>

          <div style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: "16px"
          }}>
            <span>🔴 Fraudulent: {stats.fraudulent_transactions}</span>
            <span>🟢 Legitimate: {stats.legitimate_transactions}</span>
          </div>

        </div>
        {/* Model Performance */}
<div className="panel" style={{ marginTop: "24px" }}>

  <div className="panel-heading">
    <div>
      <h3>Model Performance</h3>
      <p>Random Forest evaluation on the test dataset</p>
    </div>
    <span className="panel-tag">Test Results</span>
  </div>

  <div className="stats-grid performance-grid">

    <div className="stat-card performance-card">
      <span>Precision</span>
      <h2>88.61%</h2>
      <p>Fraud predictions that were correct</p>
    </div>

   <div className="stat-card performance-card">
      <span>Recall</span>
      <h2>73.68%</h2>
      <p>Actual fraud cases detected</p>
    </div>

   <div className="stat-card performance-card">
      <span>F1 Score</span>
      <h2>80.46%</h2>
      <p>Balance between precision and recall</p>
    </div>

    <div className="stat-card performance-card">
      <span>ROC-AUC</span>
      <h2>96.44%</h2>
      <p>Ability to distinguish both classes</p>
    </div>

  </div>

  <p style={{
    marginTop: "18px",
    fontSize: "12px",
    color: "#8fa3b8"
  }}>
    * Metrics are from offline model evaluation, not live transaction data.
  </p>

</div>
{/* Recent Transaction Activity */}
<div className="panel" style={{ marginTop: "24px" }}>

  <div className="panel-heading">
    <div>
      <h3>Recent Transaction Activity</h3>
      <p>Latest transactions analyzed by FraudShield AI</p>
    </div>
    <span className="panel-tag">Live Records</span>
  </div>

  {transactions.length > 0 ? (
    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>Transaction ID</th>
            <th>Result</th>
            <th>Fraud Score</th>
            <th>Date & Time</th>
          </tr>
        </thead>

        <tbody>
          {transactions.slice(0, 5).map((transaction) => (
            <tr key={transaction._id}>
              <td>{transaction._id.slice(-8)}</td>

              <td>
                <span className={
                  transaction.prediction === 1
                    ? "result-badge fraud"
                    : "result-badge legitimate"
                }>
                  {transaction.result}
                </span>
              </td>

              <td>
                {(transaction.fraud_probability * 100).toFixed(2)}%
              </td>

              <td>
                {new Date(transaction.timestamp).toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <p>No transactions available yet.</p>
  )}

</div>

      </>
    ) : (
      <p>Loading analytics...</p>
    )}

  </section>
) : (
  <section className="panel page-placeholder">
    <h2>{activePage}</h2>
    <p>This section will be implemented next.</p>
  </section>
)}
      </main>
    </div>
  );
}

export default App;

