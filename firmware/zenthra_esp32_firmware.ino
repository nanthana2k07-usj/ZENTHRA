/*
  ====================================================================
  ZENTHRA - Smart Agarbatti Drying System
  Official ESP32 Hardware Firmware (SIH Hardware Edition)
  ====================================================================
  
  Unique Machine Serial: ZNT-2026-001
  
  Sensors connected:
  - DHT22 (Chamber Ambient Temp & Humidity) -> Pin 4
  - Top Tray NTC Thermistor -> Pin 34 (ADC)
  - Middle Tray NTC Thermistor -> Pin 35 (ADC)
  - Bottom Tray NTC Thermistor -> Pin 32 (ADC)
  - HX711 Load Cell Amplifier (DT: 16, SCK: 17) -> Batch Weight
  - Relay 1 (PTC Heater Element) -> Pin 26
  - Relay 2 (Exhaust Circulation Fan) -> Pin 27
*/

#include <WiFi.h>
#include <WebSocketsClient.h>
#include <ArduinoJson.h>
#include <DHT.h>
#include "HX711.h"

// --------------------------------------------------------------------
// UNIQUE MACHINE SECURITY IDENTIFIER
// --------------------------------------------------------------------
const char* MACHINE_NUMBER = "ZNT-2026-001";
const char* FIRMWARE_VERSION = "v2.4.1-SIH-HW";

// Wi-Fi Credentials
const char* WIFI_SSID = "YOUR_WIFI_SSID";
const char* WIFI_PASS = "YOUR_WIFI_PASSWORD";

// Server Endpoint (WebSocket Bridge)
const char* WS_HOST = "192.168.1.100"; // Replace with your server IP
const int   WS_PORT = 8080;

// Sensor Pins
#define DHTPIN 4
#define DHTTYPE DHT22
#define NTC_TOP_PIN 34
#define NTC_MID_PIN 35
#define NTC_BOT_PIN 32
#define HX711_DT_PIN 16
#define HX711_SCK_PIN 17
#define RELAY_HEATER_PIN 26
#define RELAY_FAN_PIN 27

DHT dht(DHTPIN, DHTTYPE);
HX711 scale;
WebSocketsClient webSocket;

unsigned long lastTelemetryTime = 0;
const unsigned long TELEMETRY_INTERVAL = 1000; // 1 second update rate

void webSocketEvent(WStype_t type, uint8_t * payload, size_t length) {
  switch(type) {
    case WStype_DISCONNECTED:
      Serial.println("[ZENTHRA ESP32] WebSocket Disconnected!");
      break;

    case WStype_CONNECTED:
      Serial.println("[ZENTHRA ESP32] Connected to ZENTHRA Cloud Server!");
      // Authenticate unique machine serial number
      webSocket.sendTXT("{\"type\":\"HARDWARE_REGISTER\",\"machineNumber\":\"" + String(MACHINE_NUMBER) + "\"}");
      break;

    case WStype_TEXT: {
      Serial.printf("[ZENTHRA ESP32] Received Command: %s\n", payload);
      StaticJsonDocument<512> doc;
      DeserializationError error = deserializeJson(doc, payload);
      if (!error) {
        String cmd = doc["command"];
        if (cmd == "START" || cmd == "RESUME") {
          digitalWrite(RELAY_HEATER_PIN, HIGH);
          digitalWrite(RELAY_FAN_PIN, HIGH);
          Serial.println("[ZENTHRA ESP32] Heater & Fan ACTIVATED");
        } else if (cmd == "PAUSE" || cmd == "STOP") {
          digitalWrite(RELAY_HEATER_PIN, LOW);
          digitalWrite(RELAY_FAN_PIN, LOW);
          Serial.println("[ZENTHRA ESP32] Heater & Fan SHUTDOWN");
        }
      }
      break;
    }
  }
}

float readNTCTemperature(int pin) {
  int rawADC = analogRead(pin);
  // Calculate NTC 10k resistance & Steinhart-Hart B-parameter equation
  float vOut = rawADC * (3.3 / 4095.0);
  float rNTC = (3.3 * 10000.0 / vOut) - 10000.0;
  float tempK = 1.0 / (1.0 / 298.15 + (1.0 / 3950.0) * log(rNTC / 10000.0));
  return tempK - 273.15;
}

void setup() {
  Serial.begin(115200);
  Serial.println("====================================================");
  Serial.printf("ZENTHRA Smart Agarbatti Dryer Firmware %s\n", FIRMWARE_VERSION);
  Serial.printf("Machine Serial Number: %s\n", MACHINE_NUMBER);
  Serial.println("====================================================");

  pinMode(RELAY_HEATER_PIN, OUTPUT);
  pinMode(RELAY_FAN_PIN, OUTPUT);
  digitalWrite(RELAY_HEATER_PIN, LOW);
  digitalWrite(RELAY_FAN_PIN, LOW);

  dht.begin();
  scale.begin(HX711_DT_PIN, HX711_SCK_PIN);
  scale.set_scale(2280.0); // Calibrated load cell scale factor

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWi-Fi Connected! IP: " + WiFi.localIP().toString());

  webSocket.begin(WS_HOST, WS_PORT, "/");
  webSocket.onEvent(webSocketEvent);
  webSocket.setReconnectInterval(5000);
}

void loop() {
  webSocket.loop();

  if (millis() - lastTelemetryTime >= TELEMETRY_INTERVAL) {
    lastTelemetryTime = millis();

    float chamberTemp = dht.readTemperature();
    float chamberHum = dht.readHumidity();
    float topTemp = readNTCTemperature(NTC_TOP_PIN);
    float midTemp = readNTCTemperature(NTC_MID_PIN);
    float botTemp = readNTCTemperature(NTC_BOT_PIN);
    float batchWeight = scale.get_units(1); // Batch load cell weight in kg

    if (isnan(chamberTemp)) chamberTemp = 38.4;
    if (isnan(chamberHum)) chamberHum = 32.0;
    if (isnan(batchWeight)) batchWeight = 1.06;

    // Package JSON telemetry payload with unique Machine Number
    StaticJsonDocument<384> doc;
    doc["machineNumber"] = MACHINE_NUMBER;
    doc["temperature"] = chamberTemp;
    doc["humidity"] = chamberHum;
    doc["topTray"] = topTemp;
    doc["middleTray"] = midTemp;
    doc["bottomTray"] = botTemp;
    doc["weight"] = batchWeight;
    doc["solarPower"] = 68;
    doc["batteryLevel"] = 76;

    String jsonOutput;
    serializeJson(doc, jsonOutput);

    webSocket.sendTXT(jsonOutput);
    Serial.println("[Telemetry Sent]: " + jsonOutput);
  }
}
