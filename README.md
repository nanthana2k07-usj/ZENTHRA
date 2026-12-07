# ZENTHRA – Smart Agarbatti Drying System

**An intelligent, low-cost, and artisan-friendly drying solution for small-scale agarbatti manufacturers.**

ZENTHRA is an IoT-enabled smart agarbatti drying system designed to improve drying consistency, reduce manual monitoring, and help rural, home-based, and small-scale incense stick artisans achieve better product quality.

The system combines sensor-based drying control, batch weight monitoring, multi-tray temperature analysis, and an optional digital dashboard to support efficient and controlled drying.

## Project Overview

Traditional agarbatti drying often depends on manual inspection and environmental conditions. Uneven drying, unpredictable weather, excess moisture, and inconsistent batch quality can affect productivity and product quality.

ZENTHRA introduces a smart drying approach that continuously monitors drying conditions and supports controlled operation through embedded hardware and a digital monitoring interface.

### Key Features

- **Closed-Loop Drying Control:** Uses temperature and humidity readings to support controlled drying operation.
- **Weight-Based Drying Endpoint:** Monitors batch weight changes to help identify drying completion.
- **Multi-Tray Temperature Monitoring:** Tracks temperature variations across trays to identify uneven drying conditions.
- **Adaptive Heating and Airflow:** Controls heating and fan operation based on drying conditions and temperature thresholds.
- **Fragrance Process Monitoring:** Uses an MQ135 sensor as a relative VOC/process indicator during drying.
- **Overtemperature Protection Logic:** Stops heating and activates cooling airflow when the configured temperature limit is reached.
- **Artisan-Friendly Interface:** Provides a local display and optional voice guidance for simple machine operation.
- **IoT Monitoring Dashboard:** Offers machine registration, live drying monitoring, batch management, history, diagnostics, and settings interfaces.

## System Architecture

```text
       Agarbatti Drying Chamber
                  |
      +-----------+-----------+
      |           |           |
    DHT22       NTCs       Load Cell
  Temp/RH    Tray Temps     HX711
      |           |           |
      +-----------+-----------+
                  |
          Arduino / ESP32
                  |
       Drying Control Logic
          /           \
       Heater        Fan
                  |
       Machine Display
       & Voice System
                  |
          ESP32 Wi-Fi
                  |
       WebSocket Bridge
                  |
       ZENTHRA Dashboard
```

## Hardware Components

| Component | Purpose |
|---|---|
| ESP32 / Arduino | Embedded control and sensor processing |
| DHT22 | Chamber temperature and humidity monitoring |
| NTC Thermistors | Tray-wise temperature monitoring |
| HX711 + Load Cell | Batch weight measurement |
| MQ135 | Relative VOC/process trend monitoring |
| Heater / PTC Element | Controlled heat generation |
| DC Fan | Air circulation and cooling |
| Relay Module | Heater and fan switching |
| OLED Display | Local machine status and readings |
| DFPlayer Mini | Offline voice guidance |
| Start / Stop Buttons | Local machine operation |

## Dashboard Features

The ZENTHRA web dashboard provides a digital interface for monitoring and managing the drying system.

- Secure sign-in and account creation interface
- Machine registration using machine identification
- Live drying status and sensor monitoring
- New batch management
- Batch history interface
- Machine information and status
- System diagnostics
- Settings and language preferences
- Responsive interface for desktop and mobile screens

## Technology Stack

### Frontend

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Lucide React

### Embedded System

- Arduino C/C++
- ESP32
- DHT22 Sensor
- NTC Thermistors
- HX711 Load Cell Amplifier
- MQ135 Sensor
- Relay-Based Heater and Fan Control
- OLED Display
- DFPlayer Mini

### Communication

- Wi-Fi
- WebSocket
- JSON Telemetry
- ESP32-to-Server Communication Bridge

## Repository Structure

```text
ZENTHRA/
│
├── firmware/
│   ├── Zenthra_working.ino
│   └── zenthra_esp32_firmware.ino
│
├── public/
│
├── src/
│   ├── components/
│   ├── context/
│   ├── services/
│   ├── types/
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
│
├── generate_icons.py
├── index.html
├── package.json
├── package-lock.json
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- Arduino IDE
- ESP32 board support package
- Required sensor and hardware libraries

### Run the Dashboard Locally

Clone the repository:

```bash
git clone https://github.com/nanthana2k07-usj/ZENTHRA.git
```

Navigate into the project:

```bash
cd ZENTHRA
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build the production application:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Firmware Setup

1. Open the required `.ino` file in Arduino IDE.
2. Select the appropriate Arduino or ESP32 board.
3. Install the libraries required by the selected firmware.
4. Configure sensor and actuator pins according to the hardware wiring.
5. For ESP32 firmware, configure Wi-Fi credentials and the WebSocket server address.
6. Upload the firmware to the board.
7. Monitor serial output to verify sensor readings and system status.

**Note:** The ESP32 firmware currently contains placeholder Wi-Fi credentials and a sample WebSocket server address. A compatible server bridge and matching dashboard data integration are required for actual remote hardware communication.

## Project Innovation

ZENTHRA focuses on transforming conventional agarbatti drying into a more consistent, measurable, and controlled process.

Its primary innovation is the integration of:

- Environmental sensing
- Weight-based drying verification
- Multi-tray uniformity monitoring
- Adaptive drying control
- Offline-first artisan operation
- Digital batch monitoring

The system aims to make smart drying technology accessible to small-scale manufacturers without requiring continuous smartphone or internet access for basic machine operation.

## Future Enhancements

- AI-assisted drying time prediction
- Solar-powered operation and energy optimization
- Advanced batch quality analytics
- Improved multi-tray uniformity control
- Real-time hardware-to-dashboard integration
- Multilingual voice guidance
- Eco-friendly semi-automated packaging integration

## Project Team

**Team HexaNova**

Developed as an innovation project focused on smart manufacturing, IoT, and accessible technology for small-scale agarbatti artisans.

## License

This project is currently maintained as an innovation and development project. Licensing details can be added as the project evolves.
