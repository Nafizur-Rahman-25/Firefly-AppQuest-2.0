# Firefly — Collective Situational Intelligence Network

> **Banglalink AppQuest 2.0** | **Team Retro Reboot (CUET)** | **Theme 4: Frontier Technologies & Resilient Systems — Category 11: Agentic AI & Autonomous Systems**

**Firefly** transforms disconnected citizen reports, **zero-internet button-phone USSD (`*789#`) signals**, and weather telemetry into real-time situational intelligence, cascade failure forecasts, AI safe bypass corridors, and targeted **Banglalink AppLink SMS** warnings.

## 5-Agent Autonomous Pipeline
1. **Signal Agent:** Ingests Web, USSD (`*789#`), SMS, and IoT/Weather signals.
2. **Verification Agent:** Filters duplicate bursts and scores reporter trust (boosted via **AppLink OTP**).
3. **Intelligence Agent:** Clusters nearby reports via Haversine geospatial radius (`<= 1.6 km`) into unified incidents.
4. **Prediction Agent:** Forecasts **Cascade Risks** (e.g., *Drainage Blockage -> Flash Flood -> Substation Power Outage*).
5. **Response Agent:** Generates AI safe bypass routes and dispatches **AppLink SMS** alerts + institutional responder updates.

## Banglalink AppLink Integration (`APP_019245`)
- **OTP (`/otp/request`, `/otp/verify`):** Verifies responders & citizens (raises signal trust score to 96%).
- **Subscription (`/subscription/send`):** Tk 1.00/day Area Alert Pro with 1-tap unsubscribe (`action: "0"`).
- **SMS (`/sms/send`):** Geo-fenced hazard alerts to subscribed Banglalink numbers.
- **CaaS (`/caas/direct/debit`):** Tk 5.00 Institutional Priority Alert Pack.
- **USSD (`*789#` Simulator):** Offline feature-phone hazard reporting directly into the live 5-Agent pipeline.

## Quick Start
```bash
npm install
cp .env.example .env   # add your GROQ_API_KEY / GEMINI_API_KEY / APPLINK_PASSWORD
npm start
```
Open `http://localhost:3000`.
