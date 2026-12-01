<div align="center">
  <img src="public/logo.jpg" alt="Firefly Logo" width="140" />
  <h1>Firefly — Every Signal Lights the Way</h1>
  <p>
    <strong>All-Bangladesh 5-Agent Situational Intelligence Network • All 8 Divisions • Offline Button-Phone USSD (*789#) • Bangla/English Voice AI • Banglalink AppLink</strong>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Banglalink-AppQuest%202.0-orange?style=for-the-badge" alt="AppQuest 2.0" />
    <img src="https://img.shields.io/badge/Coverage-All%208%20BD%20Divisions-0ea5e9?style=for-the-badge" alt="All 8 Divisions" />
    <img src="https://img.shields.io/badge/Track-Inter--University%20(CUET)-6d28d9?style=for-the-badge" alt="Inter-University Track" />
    <img src="https://img.shields.io/badge/Node.js-Express-16a34a?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js Express" />
  </p>

  <p>
    <a href="https://firefly-auw2.onrender.com/">Live Demo</a> •
    <a href="#key-features">Features</a> •
    <a href="#5-agent-autonomous-pipeline">5-Agent AI</a> •
    <a href="#banglalink-applink-integration">AppLink APIs</a> •
    <a href="#quick-start">Quick Start</a> •
    <a href="#team-retro-reboot">Team</a>
  </p>
</div>

---

## Overview

**Firefly** turns disconnected citizen reports, **zero-internet button-phone USSD (`*789#`) signals**, and weather telemetry across **all 8 divisions of Bangladesh** into real-time situational intelligence, **20–60 minute Cascade Failure forecasts**, AI safe bypass routes, and geo-fenced **Banglalink AppLink SMS** alerts.

> **Theme & Category:** Theme 4 (*Frontier Technologies & Resilient Systems*) — Category `11 Agentic AI & Autonomous Systems` (UN SDGs 9, 11, 13)

---

## Key Features

- **All-8-Division Live Situational Map:** Covers **Dhaka, Chattogram, Rajshahi, Khulna, Sylhet, Barishal, Rangpur, and Mymensingh** with real coordinates, hazard buffers, and green-dashed **AI Safe Bypass Corridors**.
- **Accessible for Everyone (Educated & Non-Educated):**
  - **1-Tap Emoji Easy Report:** `🌊 Flood / পানি`, `🔥 Fire / আগুন`, `🚑 Road Block / জ্যাম`, `⚡ Power / বিদ্যুৎ`.
  - **Bangla / English Voice AI (`Firefly`):** Built-in **🎤 Voice Mic** & **🔊 Read-Aloud** in Bangla, Banglish, and English.
  - **Interactive Dark / Light Mode** & **100% Bilingual (`EN` ↔ `বাংলা`) UI**.
- **Zero-Internet USSD (`*789#`) Simulator:** Lets any 1,000 Tk button phone report hazards across all 8 divisions directly into the 5-Agent pipeline.
- **Multi-Hazard Cascade Models:** Tracks Flash Floods, Road Blocks, Fire & Smoke, Power Grid Outages, Cyclone/Tidal Surges, Heatwaves, and River Erosion.

---

## 5-Agent Autonomous Pipeline

1. **Signal Agent:** Ingests Web, Offline USSD (`*789#`), SMS, and Weather/Sensor telemetry.
2. **Verification Agent:** Filters duplicate spam bursts and boosts trust scores (**96%**) for **AppLink OTP**-verified reporters.
3. **Intelligence Agent:** Clusters nearby reports within a **`2.2 km`** Haversine radius into unified Active Incidents.
4. **Prediction Agent:** Forecasts downstream **Cascade Failures** (e.g., *Drainage Blockage → Flash Flood → Substation Power Outage*).
5. **Response Agent:** Computes safe bypass corridors and auto-dispatches geo-fenced **Banglalink AppLink SMS** alerts.

---

## Banglalink AppLink Integration

<details>
<summary><strong>Click to expand AppLink API Endpoints &amp; User Flows</strong></summary>

| Feature | Local Backend Route | AppLink Endpoint | Role &amp; Charging |
| :--- | :--- | :--- | :--- |
| **USSD (`*789#`)** | `POST /api/ussd/simulate` | AppLink USSD | Offline hazard reporting from button phones across 8 divisions |
| **OTP Verify** | `POST /api/otp/request`, `/verify` | `POST /otp/request`, `/verify` | Verifies responders (96% trust) &amp; activates Area Alert Pro |
| **Subscription** | `POST /api/subscription/unsubscribe` | `POST /subscription/send` | Tk 1.00/day Area Alerts with 1-tap cancel (`action: "0"`) |
| **SMS Alerts** | `POST /api/sms/send` | `POST /sms/send` | Dispatches geo-fenced hazard &amp; safe-route alerts (`Tk 2.00/SMS`) |
| **CaaS Billing** | `POST /api/caas/charge` | `POST /caas/direct/debit` | Tk 5.00 Institutional Priority Alert Pack |

</details>

---

## Quick Start

<details>
<summary><strong>Click to expand Local Setup &amp; Environment Configuration</strong></summary>

```bash
git clone [https://github.com/Nafizur-Rahman-25/Firefly-AppQuest-2.0.git](https://github.com/Nafizur-Rahman-25/Firefly-AppQuest-2.0.git)
cd Firefly-AppQuest-2.0
npm install
cp .env.example .env   # Add GROQ_API_KEY, GEMINI_API_KEY, APPLINK_APP_ID, APPLINK_PASSWORD
npm start
```
Open `http://localhost:3000`. Health check endpoint for uptime monitoring: `GET /health`.

</details>

---

## Open-Source, Third-Party &amp; AI Disclosures

- **Backend &amp; Runtime:** Node.js, Express.js, `dotenv`, `cors`
- **Frontend &amp; Mapping:** Tailwind CSS, Leaflet.js, OpenStreetMap, Web Speech API
- **AI Models:** Groq API (`meta-llama/llama-4-scout-17b-16e-instruct`), Google Gemini API (`gemini-2.5-flash`)
- **Telecom APIs:** Banglalink AppLink (`OTP`, `Subscription`, `SMS`, `CaaS`, `USSD`)

---

## Team Retro Reboot

**University:** Chittagong University of Engineering and Technology (**CUET**)

| Role | Name | Email | GitHub |
| :--- | :--- | :--- | :--- |
| **Team Leader** | Md. Nafizur Rahman Nafiz | `nafizurrahman1367@gmail.com` | [@Nafizur-Rahman-25](https://github.com/Nafizur-Rahman-25) |
| **Team Member** | Mostain Billah Tasnim | `tasnimnamedboy@gmail.com` | — |