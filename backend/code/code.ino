// Flashing LED on Arduino Uno (pin 13) with optional serial control
// This code supports:
// - Basic blink on pin 13 with configurable on/off times
// - Serial commands to adjust timing at runtime

const int ledPin = 13;
int onTimeMs = 500;   // LED on duration in milliseconds
int offTimeMs = 500;  // LED off duration in milliseconds

String inputBuffer = "";

void setup() {
  pinMode(ledPin, OUTPUT);
  digitalWrite(ledPin, LOW);

  Serial.begin(9600);
  // Small delay to ensure serial is ready (especially on some boards)
  delay(100);
  Serial.println("Blink on pin 13 ready.");
  Serial.println("Commands:");
  Serial.println("  SET <on_ms> <off_ms>  -> e.g., SET 400 600");
  Serial.println("  SPEED <ms>            -> e.g., SPEED 350 (sets ON/OFF to 350ms)");
  Serial.println("  ON                     -> enable blinking with default 200ms ON/OFF");
  Serial.println("  OFF                    -> disable blinking (LED stays off)");
  Serial.println();
}

void loop() {
  // Handle serial input (line-oriented)
  while (Serial.available()) {
    char inChar = Serial.read();
    if (inChar == '\n' || inChar == '\r') {
      inputBuffer.trim();
      if (inputBuffer.length() > 0) {
        processCommand(inputBuffer);
      }
      inputBuffer = "";
    } else {
      inputBuffer += inChar;
    }
  }

  // Blinking behavior
  if (onTimeMs > 0 && offTimeMs >= 0) {
    digitalWrite(ledPin, HIGH);
    delay(onTimeMs);
    digitalWrite(ledPin, LOW);
    delay(offTimeMs);
  } else {
    // Blinking disabled; keep LED off
    digitalWrite(ledPin, LOW);
    delay(100);
  }
}

void processCommand(const String& cmd) {
  String lowerCmd = cmd;
  lowerCmd.toUpperCase(); // simple normalization for command matching

  if (lowerCmd.startsWith("SET ")) {
    int pos = cmd.indexOf(' ', 4);
    if (pos != -1) {
      String onStr = cmd.substring(4, pos);
      String offStr = cmd.substring(pos + 1);
      int onVal = onStr.toInt();
      int offVal = offStr.toInt();
      if (onVal > 0 && offVal >= 0) {
        onTimeMs = onVal;
        offTimeMs = offVal;
        Serial.print("Blink times updated: ON=");
        Serial.print(onTimeMs);
        Serial.print(" ms, OFF=");
        Serial.print(offTimeMs);
        Serial.println(" ms");
      } else {
        Serial.println("Invalid SET values. Use: SET <on_ms> <off_ms> with positive integers.");
      }
    } else {
      Serial.println("Invalid SET format. Use: SET <on_ms> <off_ms>");
    }
  } else if (lowerCmd.startsWith("SPEED ")) {
    String val = cmd.substring(6);
    int s = val.toInt();
    if (s > 0) {
      onTimeMs = s;
      offTimeMs = s;
      Serial.print("Blink speed updated to ");
      Serial.print(s);
      Serial.println(" ms per state.");
    } else {
      Serial.println("Invalid SPEED value.");
    }
  } else if (lowerCmd == "ON" || lowerCmd.equalsIgnoreCase("ON")) {
    onTimeMs = 200;
    offTimeMs = 200;
    Serial.println("Blinking enabled with 200 ms ON/OFF.");
  } else if (lowerCmd == "OFF" || lowerCmd.equalsIgnoreCase("OFF")) {
    onTimeMs = 0;
    offTimeMs = 0;
    digitalWrite(ledPin, LOW);
    Serial.println("Blinking disabled; LED off.");
  } else {
    Serial.println("Unknown command. Use: SET, SPEED, ON, OFF.");
  }
}
