
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <DHT.h>
#include "HX711.h"
#include <SoftwareSerial.h>
#include "DFRobotDFPlayerMini.h"

// ================================================
// OLED
// ================================================

#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64

Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, -1);

// ================================================
// DHT22
// ================================================

#define DHTPIN 2
#define DHTTYPE DHT22

DHT dht(DHTPIN, DHTTYPE);

// ================================================
// BUTTONS
// ================================================

#define START_BUTTON 3
#define STOP_BUTTON 6

// ================================================
// HX711
// ================================================

#define HX711_DT 4
#define HX711_SCK 5

HX711 scale;

float calibration_factor = -7050.0;

// ================================================
// MQ135
// ================================================

#define MQ135_PIN A0

// ================================================
// NTC
// ================================================

#define NTC1_PIN A1
#define NTC2_PIN A2

// ================================================
// OUTPUTS
// ================================================

#define HEATER_LED 7
#define FAN_RELAY 8

// ================================================
// DFPLAYER MINI
// ================================================

SoftwareSerial voiceSerial(10, 11);
DFRobotDFPlayerMini voice;

// ================================================
// SETTINGS
// ================================================

#define TEMP_LIMIT 40.0
#define HEATER_TARGET 37.0
#define DRY_HUMIDITY 40.0

#define WEIGHT_STABLE_LIMIT 0.5
#define DRY_STABLE_TIME 120000UL

bool systemRunning = false;
bool voiceReady = false;
bool sensorErrorVoicePlayed = false;

float initialWeight = 0;
float weight = 0;

float temperature = 0;
float humidity = 0;

int ntc1Value = 0;
int ntc2Value = 0;
int mq135Value = 0;

unsigned long lastDHTRead = 0;
unsigned long lastWeightRead = 0;
unsigned long lastStableCheck = 0;

unsigned long weightStableStart = 0;

bool weightStable = false;

String status = "READY";

// ================================================
// VOICE FUNCTION
// ================================================

void playVoice(uint8_t fileNumber)
{
  if (voiceReady)
  {
    voice.playMp3Folder(fileNumber);
  }
}

// ================================================
// OLED MESSAGE
// ================================================

void showMessage(String line1, String line2)
{
  display.clearDisplay();

  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(2);

  display.setCursor(0, 5);
  display.println("ZENTHRA");

  display.setTextSize(1);

  display.setCursor(0, 35);
  display.println(line1);

  display.setCursor(0, 50);
  display.println(line2);

  display.display();
}

// ================================================
// STOP SYSTEM
// ================================================

void stopSystem()
{
  systemRunning = false;

  digitalWrite(HEATER_LED, LOW);
  digitalWrite(FAN_RELAY, LOW);

  status = "STOPPED";

  playVoice(6);

  showMessage("SYSTEM STOPPED", "PRESS START");

  Serial.println("SYSTEM STOPPED");
}

// ================================================
// SETUP
// ================================================

void setup()
{
  Serial.begin(9600);

  Wire.begin();

  // OLED

  if (!display.begin(SSD1306_SWITCHCAPVCC, 0x3C))
  {
    while (1);
  }

  showMessage("INITIALIZING", "PLEASE WAIT");

  // DHT22

  dht.begin();

  // Buttons

  pinMode(START_BUTTON, INPUT_PULLUP);
  pinMode(STOP_BUTTON, INPUT_PULLUP);

  // Outputs

  pinMode(HEATER_LED, OUTPUT);
  pinMode(FAN_RELAY, OUTPUT);

  digitalWrite(HEATER_LED, LOW);
  digitalWrite(FAN_RELAY, LOW);

  // Analog sensors

  pinMode(MQ135_PIN, INPUT);
  pinMode(NTC1_PIN, INPUT);
  pinMode(NTC2_PIN, INPUT);

  // HX711

  scale.begin(HX711_DT, HX711_SCK);
  scale.set_scale(calibration_factor);

  Serial.println("REMOVE ALL WEIGHT FROM LOAD CELL");

  delay(3000);

  if (scale.is_ready())
  {
    scale.tare();

    Serial.println("HX711 TARE COMPLETE");
  }
  else
  {
    Serial.println("HX711 ERROR");
  }

  // DFPlayer

  voiceSerial.begin(9600);

  if (voice.begin(voiceSerial))
  {
    voiceReady = true;

    voice.volume(25);

    Serial.println("DFPLAYER READY");

    playVoice(1);
  }
  else
  {
    voiceReady = false;

    Serial.println("DFPLAYER NOT FOUND");
  }

  // Initial screen

  showMessage("SYSTEM READY", "PRESS START");

  Serial.println("ZENTHRA READY");
}

// ================================================
// LOOP
// ================================================

void loop()
{
  // ==============================================
  // STOP BUTTON
  // ==============================================

  if (digitalRead(STOP_BUTTON) == LOW)
  {
    delay(30);

    if (digitalRead(STOP_BUTTON) == LOW)
    {
      stopSystem();

      while (digitalRead(STOP_BUTTON) == LOW)
      {
      }

      delay(50);
    }
  }

  // ==============================================
  // START BUTTON
  // ==============================================

  if (!systemRunning && digitalRead(START_BUTTON) == LOW)
  {
    delay(30);

    if (digitalRead(START_BUTTON) == LOW)
    {
      systemRunning = true;

      initialWeight = scale.get_units(3);

      weightStableStart = millis();

      weightStable = false;

      status = "DRYING";

      playVoice(2);

      Serial.println("DRYING STARTED");

      while (digitalRead(START_BUTTON) == LOW)
      {
      }

      delay(50);
    }
  }

  // ==============================================
  // SYSTEM STOPPED
  // ==============================================

  if (!systemRunning)
  {
    digitalWrite(HEATER_LED, LOW);
    digitalWrite(FAN_RELAY, LOW);

    delay(100);

    return;
  }

  // ==============================================
  // DHT22
  // ==============================================

  if (millis() - lastDHTRead >= 2000)
  {
    lastDHTRead = millis();

    temperature = dht.readTemperature();
    humidity = dht.readHumidity();

    if (isnan(temperature) || isnan(humidity))
    {
      digitalWrite(HEATER_LED, LOW);
      digitalWrite(FAN_RELAY, LOW);

      status = "SENSOR ERROR";

      if (!sensorErrorVoicePlayed)
      {
        playVoice(7);

        sensorErrorVoicePlayed = true;
      }

      showMessage("DHT22 ERROR", "CHECK SENSOR");

      Serial.println("DHT22 ERROR");

      return;
    }

    sensorErrorVoicePlayed = false;
  }

  // ==============================================
  // NTC
  // ==============================================

  ntc1Value = analogRead(NTC1_PIN);
  ntc2Value = analogRead(NTC2_PIN);

  // ==============================================
  // MQ135
  // ==============================================

  mq135Value = analogRead(MQ135_PIN);

  // ==============================================
  // HX711
  // ==============================================

  if (millis() - lastWeightRead >= 5000)
  {
    lastWeightRead = millis();

    if (scale.is_ready())
    {
      weight = scale.get_units(3);

      if (weight < 0)
      {
        weight = 0;
      }

      // Weight stability monitoring

      if (abs(weight - initialWeight) < WEIGHT_STABLE_LIMIT)
      {
        if (!weightStable)
        {
          weightStableStart = millis();
        }

        weightStable = true;
      }
      else
      {
        weightStable = false;
        weightStableStart = millis();
      }
    }
  }

  // ==============================================
  // TRAY UNIFORMITY WARNING
  // ==============================================

  bool trayDifference = abs(ntc1Value - ntc2Value) > 80;

  // ==============================================
  // DRYING CONTROL
  // ==============================================

  bool fanOn = false;
  bool heaterOn = false;

  // DRYING COMPLETION

  if (humidity <= DRY_HUMIDITY &&
      weightStable &&
      millis() - weightStableStart >= DRY_STABLE_TIME)
  {
    systemRunning = false;

    digitalWrite(HEATER_LED, LOW);
    digitalWrite(FAN_RELAY, LOW);

    status = "DRY COMPLETE";

    playVoice(5);

    showMessage("DRYING COMPLETE", "REMOVE BATCH");

    Serial.println("DRYING COMPLETED");

    return;
  }

  // HIGH TEMPERATURE

  if (temperature >= TEMP_LIMIT)
  {
    fanOn = true;
    heaterOn = false;

    status = "COOLING";

    digitalWrite(FAN_RELAY, HIGH);
    digitalWrite(HEATER_LED, LOW);

    playVoice(4);
  }

  // NORMAL DRYING

  else
  {
    fanOn = true;

    if (temperature < HEATER_TARGET)
    {
      heaterOn = true;
    }
    else
    {
      heaterOn = false;
    }

    status = "DRYING";

    digitalWrite(FAN_RELAY, HIGH);

    digitalWrite(HEATER_LED, heaterOn ? HIGH : LOW);
  }

  // ==============================================
  // SERIAL MONITOR
  // ==============================================

  Serial.print("Temp: ");
  Serial.print(temperature);

  Serial.print(" C | RH: ");
  Serial.print(humidity);

  Serial.print(" % | NTC1: ");
  Serial.print(ntc1Value);

  Serial.print(" | NTC2: ");
  Serial.print(ntc2Value);

  Serial.print(" | Weight: ");
  Serial.print(weight);

  Serial.print(" g | MQ135: ");
  Serial.print(mq135Value);

  Serial.print(" | Tray Difference: ");
  Serial.print(trayDifference ? "WARNING" : "NORMAL");

  Serial.print(" | Fan: ");
  Serial.print(fanOn ? "ON" : "OFF");

  Serial.print(" | Heater: ");
  Serial.print(heaterOn ? "ON" : "OFF");

  Serial.print(" | Status: ");
  Serial.println(status);

  // ==============================================
  // OLED
  // ==============================================

  display.clearDisplay();

  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);

  display.setCursor(0, 0);
  display.print("Temp: ");
  display.print(temperature, 1);
  display.print(" C");

  display.setCursor(0, 10);
  display.print("Humidity: ");
  display.print(humidity, 1);
  display.print(" %");

  display.setCursor(0, 20);
  display.print("T1:");
  display.print(ntc1Value);

  display.setCursor(65, 20);
  display.print("T2:");
  display.print(ntc2Value);

  display.setCursor(0, 30);
  display.print("Weight: ");
  display.print(weight, 1);
  display.print(" g");

  display.setCursor(0, 40);
  display.print("VOC: ");
  display.print(mq135Value);

  display.setCursor(0, 50);
  display.print("Fan:");
  display.print(fanOn ? "ON" : "OFF");

  display.setCursor(65, 50);
  display.print("Heat:");
  display.print(heaterOn ? "ON" : "OFF");

  display.display();

  delay(100);
}
