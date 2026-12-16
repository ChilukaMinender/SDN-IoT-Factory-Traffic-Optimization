<div align="center">

# SDN-Based IoT Factory Traffic Optimization

### Centrally Controlled Network Routing for Smart Factory Environments

**Exploring intelligent routing algorithms and network performance optimization using Software-Defined Networking.**

<br/>

<a href="https://sdn-iot-factory-optimization.onrender.com/auth">
<img src="https://img.shields.io/badge/Live_Demo-Visit_Project-2563EB?style=for-the-badge" />
</a>

<a href="https://github.com/ChilukaMinender/SDN-IoT-Factory-Traffic-Optimization">
<img src="https://img.shields.io/badge/Source_Code-GitHub-181717?style=for-the-badge&logo=github" />
</a>

</div>

---

## 📌 Overview

This project explores a **Software-Defined Networking (SDN) based framework** for optimizing IoT traffic in smart factory environments.

It focuses on centralized network control and intelligent routing algorithms to improve traffic flow, reduce congestion, and analyze network performance.

The application provides an interactive dashboard to simulate factory network traffic, compare routing approaches, and visualize network performance metrics.

## 🎯 Problem Statement

Smart factory environments contain multiple IoT devices that continuously exchange data.

Traditional routing approaches may not always provide efficient paths when network conditions change.

This project explores how centralized network management and intelligent routing algorithms can help improve traffic optimization and network efficiency.

## ✨ Key Features

- 🔐 **User Authentication** – User registration and login functionality.
- 🏭 **Smart Factory Simulation** – Simulated IoT factory network environment.
- 🌐 **SDN-Based Routing** – Centralized network traffic management concept.
- 📍 **Bellman-Ford Algorithm** – Routing implementation for path calculation.
- 🚀 **A* Routing Algorithm** – Proposed routing approach for path optimization.
- 📊 **Performance Analysis** – Evaluate network performance using multiple metrics.
- 📈 **Comparison Dashboard** – Compare routing approaches through visualizations.
- 🖥️ **Interactive Web Interface** – Web-based interface for exploring the simulation.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Python | Application logic and routing implementation |
| Flask | Web application framework |
| SQLite | User authentication data |
| TinyDB | Lightweight data storage |
| HTML5 | Web page structure |
| CSS3 | Styling and layout |
| JavaScript | Frontend interactions |
| Matplotlib | Performance visualization |

## 🧠 Routing Algorithms

### 1. Bellman-Ford Algorithm

Bellman-Ford is a shortest-path algorithm that calculates the minimum-cost path from a source node to other nodes in a weighted graph.

### 2. A* Search Algorithm

A* is a pathfinding algorithm that uses the actual path cost and a heuristic estimate to identify a promising route toward the destination.

This project explores these approaches for comparing routing performance in a simulated factory network.

## 📊 Performance Parameters

The project evaluates network performance using the following parameters:

| Metric | Description |
|---|---|
| Throughput | Amount of data successfully transferred over the network |
| Delay | Time taken for data to travel through the network |
| Packet Delivery Ratio | Ratio of successfully delivered packets to generated packets |
| Routing Cost | Cost associated with selecting a network path |
| Network Efficiency | Overall effectiveness of network traffic handling |

## 🏗️ Project Structure

```text
SDN-IoT-Factory-Traffic-Optimization/
│
├── metrics/              # Network performance metrics
├── protocols/            # Routing algorithm implementations
├── screenshots/          # Project screenshots
├── static/               # CSS, JavaScript and static assets
├── templates/             # Flask HTML templates
│
├── app.py                 # Main Flask application
├── network_data.json      # Network data
├── auth.db                # Authentication database
├── requirements.txt       # Python dependencies
├── render.yaml            # Render deployment configuration
│
└── README.md
```

## ⚙️ Run Locally

### 1. Clone the Repository

```bash
git clone https://github.com/ChilukaMinender/SDN-IoT-Factory-Traffic-Optimization.git
```

### 2. Navigate to the Project

```bash
cd SDN-IoT-Factory-Traffic-Optimization
```

### 3. Create a Virtual Environment

```bash
python -m venv venv
```

Activate it:

**Windows:**
```bash
venv\Scripts\activate
```

**Linux / macOS:**
```bash
source venv/bin/activate
```

### 4. Install Dependencies

```bash
pip install -r requirements.txt
```

### 5. Start the Application

```bash
python app.py
```

Open the local address displayed in your terminal in a browser.

## 🔮 Future Enhancements

- AI-based network traffic prediction.
- Integration with a real-time SDN controller.
- Advanced network monitoring and analytics.
- Improved traffic optimization strategies.
- Cloud-based deployment enhancements.

## 👨‍💻 Author

**Chiluka Minender**

B.Tech Computer Science and Engineering | 2027

- 🌐 Portfolio: https://minender-portfolio.netlify.app/
- 💼 LinkedIn: https://www.linkedin.com/in/chiluka-minender
- 🐙 GitHub: https://github.com/ChilukaMinender
- 📧 Email: mininani73374@gmail.com

---

<div align="center">

**Built with Python, Flask and networking concepts.**

*Exploring smarter networks, one route at a time.*

</div>
