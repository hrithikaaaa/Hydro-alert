/*
  ESP32 Pipeline Sensor Sketch
  ─────────────────────────────
  Reads: YF-S201 Flow Sensor, Turbidity Sensor, HC-SR04 Ultrasonic
  Outputs one CSV line per second over Serial:
      FLOW:12.5,TURB:3.2,DIST:45.0

  Wiring:
    Flow sensor signal  → GPIO 14
    Turbidity analog    → GPIO 34 (ADC)
    Ultrasonic TRIG     → GPIO 5
    Ultrasonic ECHO     → GPIO 18
*/

// ── Pin Definitions ──────────────────────────────────────────
#define FLOW_PIN      14
#define TURB_PIN      34    // Analog
#define TRIG_PIN       5
#define ECHO_PIN      18

// ── Flow Sensor Variables ────────────────────────────────────
volatile int   flowPulseCount = 0;
float          flowRate       = 0.0;
unsigned long  lastFlowTime   = 0;

void IRAM_ATTR flowPulseISR() { flowPulseCount++; }

// ── Setup ────────────────────────────────────────────────────
void setup() {
  Serial.begin(115200);
  pinMode(FLOW_PIN, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(FLOW_PIN), flowPulseISR, RISING);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
}

// ── Read Ultrasonic Distance (cm) ────────────────────────────
float readDistance() {
  digitalWrite(TRIG_PIN, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  long duration = pulseIn(ECHO_PIN, HIGH, 30000);
  return (duration == 0) ? -1.0 : duration * 0.0343 / 2.0;
}

// ── Read Turbidity (NTU approximate) ─────────────────────────
float readTurbidity() {
  int raw = analogRead(TURB_PIN);           // 0–4095 on ESP32
  // Calibrate: higher voltage = clearer water
  float voltage = raw * (3.3 / 4095.0);
  // Approximate NTU: invert and scale (adjust for your sensor)
  float ntu = (3.3 - voltage) * 3000.0 / 3.3;
  return max(0.0f, ntu);
}

// ── Main Loop ────────────────────────────────────────────────
void loop() {
  unsigned long now = millis();

  // Calculate flow rate once per second
  if (now - lastFlowTime >= 1000) {
    detachInterrupt(digitalPinToInterrupt(FLOW_PIN));
    // YF-S201: 7.5 pulses per litre per minute
    flowRate = (flowPulseCount / 7.5);
    flowPulseCount = 0;
    lastFlowTime = now;
    attachInterrupt(digitalPinToInterrupt(FLOW_PIN), flowPulseISR, RISING);

    float turbidity = readTurbidity();
    float distance  = readDistance();

    // Output CSV line — parsed by serial_reader.py
    Serial.print("FLOW:"); Serial.print(flowRate, 2);
    Serial.print(",TURB:"); Serial.print(turbidity, 2);
    Serial.print(",DIST:"); Serial.println(distance, 2);
  }
}
