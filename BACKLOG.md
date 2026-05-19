# NEMO — Project Backlog

> ROV Deep-Sea Exploration Dashboard  
> Stack: React · TypeScript · Vite · Firebase · Tailwind CSS · Gemini AI  
> Project period: Jan 9 – May 18

---

## PRODUCT BACKLOG

| ID | User Story | Sprint | Priority | Status |
|----|-----------|--------|----------|--------|
| PB-01 | As a team, we define system architecture, component list, and technology stack so that the project has a clear foundation | Sprint 1 | High | Done |
| PB-02 | As a team, we design the ROV circuit schematic and PCB layout so that the electronics are ready for fabrication | Sprint 2 | High | Done |
| PB-03 | As a team, we assemble the ROV frame, mount motors, and wire all electronic components so that hardware is operational | Sprint 3 | High | Done |
| PB-04 | As a pilot, I can control the ROV via thruster commands from the ESP32 so that it moves in the water | Sprint 4 | High | Done |
| PB-05 | As a pilot, I can view live sensor data (temperature, battery, depth) so that I monitor ROV health in real time | Sprint 4 | High | Done |
| PB-06 | As a pilot, I can start and stop a mission so that the ROV enters/exits active operation mode | Sprint 4 | High | Done |
| PB-07 | As a pilot, I can see the ROV connection status (online/offline) so that I know if communication is active | Sprint 4 | High | Done |
| PB-08 | As a pilot, I can receive voice alerts for critical sensor thresholds so that I react quickly to emergencies | Sprint 4 | High | Done |
| PB-09 | As a pilot, I can see a live camera feed from the ROV so that I have visual awareness of the environment | Sprint 5 | High | Done |
| PB-10 | As a pilot, I can capture photos during a mission so that I keep a visual record of discoveries | Sprint 5 | High | Done |
| PB-11 | As a pilot, I can log in with my credentials (name + access code) so that my session is secure | Sprint 6 | High | Done |
| PB-12 | As a pilot, I can log in via Google OAuth so that I have a faster authentication option | Sprint 6 | High | Done |
| PB-13 | As a pilot, I can browse captured photos in a gallery so that I review past dives | Sprint 6 | High | Done |
| PB-14 | As a pilot, I can delete photos from the gallery so that I manage storage | Sprint 6 | Medium | Done |
| PB-15 | As a pilot, I can analyze a photo with Gemini AI so that I identify marine species automatically | Sprint 6 | High | Done |
| PB-16 | As a pilot, I can browse a Marine Life Guide so that I learn about sea creatures encountered during dives | Sprint 6 | Medium | Done |
| PB-17 | As a pilot, I can switch between light and dark mode so that the interface suits my environment | Sprint 6 | Low | Done |
| PB-18 | As a pilot, I can switch the interface language between English and French so that I use the app in my preferred language | Sprint 6 | Low | Done |
| PB-19 | As a pilot, I can control the ROV joystick from the app so that I navigate it manually | Sprint 7 | High | Done |
| PB-20 | As a pilot, I can view object detection overlays on the camera feed so that I identify obstacles automatically | Sprint 7 | High | In Progress |
| PB-21 | As a team, we test all subsystems (sensors, thrusters, camera, app) and fix defects so that the ROV is stable | Sprint 8 | High | Done |
| PB-22 | As a team, we calibrate sensors and tune thruster PID so that the ROV behaves predictably | Sprint 8 | High | Done |
| PB-23 | As a team, we finalize the ROV assembly and write full project documentation so that the product is deliverable | Sprint 9 | High | Done |
| PB-24 | As a pilot, I can use the app on a tablet/mobile so that I operate the ROV from any device | Sprint 9 | Medium | To Do |
| PB-25 | As a pilot, I can view a mission history log so that I review past sessions | Sprint 9 | Low | To Do |

---

## SPRINT BACKLOGS

---

### Sprint 1 — Research & Architecture
**Jan 9 – Jan 22**

| ID | User Story | Tasks |
|----|-----------|-------|
| S1-01 | Define system architecture | Research ROV architectures · Select microcontrollers (ESP32, ESP32-CAM) · Draw system block diagram |
| S1-02 | Select technology stack | Evaluate frontend frameworks · Choose React + Vite + Firebase · Evaluate AI options → Gemini API |
| S1-03 | Define component list | List motors, ESCs, sensors, battery, frame materials · Estimate budget |
| S1-04 | Set up project repository | Init Git repo · Configure Vite + TypeScript · Set up Firebase project |
| S1-05 | Draft requirements | Write functional requirements · Write non-functional requirements · Create initial product backlog |

---

### Sprint 2 — Circuit Design & PCB Schematic
**Jan 23 – Feb 5**

| ID | User Story | Tasks |
|----|-----------|-------|
| S2-01 | Design power distribution circuit | Choose voltage regulators · Design battery management · Draw power schematic |
| S2-02 | Design motor driver circuit | Select ESC/motor driver ICs · Design thruster control wiring · Validate with datasheets |
| S2-03 | Design sensor integration circuit | Wire temperature sensor (DS18B20) · Wire depth/pressure sensor · Design I2C/UART buses |
| S2-04 | Design communication circuit | Plan WebSocket over Wi-Fi · Design ESP32 ↔ ESP32-CAM link · Antenna placement |
| S2-05 | Produce PCB schematic | Draw full PCB schematic in KiCad/EasyEDA · Peer review schematic · Export Gerber files |

---

### Sprint 3 — Hardware Assembly
**Feb 6 – Feb 19**

| ID | User Story | Tasks |
|----|-----------|-------|
| S3-01 | Assemble ROV frame | Cut and join frame materials · Mount thrusters · Waterproof thruster connections |
| S3-02 | Solder and mount electronics | Solder PCB components · Mount ESP32 and ESP32-CAM boards · Connect power rails |
| S3-03 | Install sensors | Mount temperature probe · Mount depth/pressure sensor · Route sensor cables |
| S3-04 | Waterproofing | Seal electronics enclosure · Apply epoxy/silicone to cable penetrations · Leak test in water tank |
| S3-05 | Initial power-on test | Verify voltage levels · Check no short circuits · Confirm ESP32 boots |

---

### Sprint 4 — ESP32 Main Firmware
**Feb 20 – Mar 5**

| ID | User Story | Tasks |
|----|-----------|-------|
| S4-01 | Implement thruster control | Write PWM control for Thruster A & B · Implement direction logic (FORWARD/LEFT/RIGHT/NEUTRAL) · Apply deadzone filtering |
| S4-02 | Implement sensor reading | Read temperature via DS18B20 · Read battery voltage via ADC · Read depth via pressure sensor |
| S4-03 | Implement WebSocket server | Set up Wi-Fi AP/STA · Implement WebSocket server on port 8080 · Serialize sensor data as JSON |
| S4-04 | Implement mission state machine | Define STANDBY / ACTIVE states · Broadcast state changes over WebSocket · Handle start/stop commands |
| S4-05 | Implement voice alert triggers | Define threshold values (temp, battery) · Send alert events to client over WebSocket |

---

### Sprint 5 — ESP32-CAM Firmware
**Mar 6 – Mar 19**

| ID | User Story | Tasks |
|----|-----------|-------|
| S5-01 | Configure ESP32-CAM | Initialize camera with OV2640 · Configure resolution and frame rate · Enable PSRAM |
| S5-02 | Implement MJPEG stream | Set up HTTP server for MJPEG stream · Serve stream on /stream endpoint · Test latency |
| S5-03 | Implement photo capture | Add /capture endpoint · Return JPEG image · Test image quality |
| S5-04 | Synchronize with main ESP32 | Implement UART/I2C link between ESP32 and ESP32-CAM · Trigger capture on command |
| S5-05 | Test camera in waterproof housing | Mount camera behind acrylic port · Test image clarity through port · Adjust focus |

---

### Sprint 6 — Mobile Application Development
**Mar 20 – Apr 2**

| ID | User Story | Tasks |
|----|-----------|-------|
| S6-01 | Build authentication screens | Implement login form (name + access code) · Integrate Google OAuth via Firebase Auth · Add demo access |
| S6-02 | Build dashboard | Implement sensor display cards · Add mission start/stop controls · Add ROV connection status indicator |
| S6-03 | Build camera feed view | Connect to ESP32-CAM MJPEG stream · Add photo capture button · Add joystick overlay |
| S6-04 | Build gallery | Fetch photos from Firestore · Display photo grid · Implement delete with confirmation · Add AI analysis button |
| S6-05 | Build Marine Life Guide | Implement species data and filter by category · Add species detail cards · Integrate Gemini AI analysis |
| S6-06 | Implement settings & UX | Add dark/light mode toggle · Add EN/FR language switch · Implement voice alert service |

---

### Sprint 7 — System Integration
**Apr 3 – Apr 16**

| ID | User Story | Tasks |
|----|-----------|-------|
| S7-01 | Connect app to ESP32 WebSocket | Configure WebSocket URL in app · Handle connection/disconnection events · Display ROV online/offline status |
| S7-02 | Connect joystick to thruster control | Forward joystick axis values over WebSocket · Decode on ESP32 and drive thrusters · Test control latency |
| S7-03 | Connect camera feed to app | Display MJPEG stream in CameraFeed component · Handle offline camera gracefully |
| S7-04 | Integrate photo upload flow | Capture photo from stream · Upload to Firebase Storage · Save metadata to Firestore |
| S7-05 | Implement object detection overlay | Run TensorFlow.js model on camera frames · Draw bounding boxes on canvas · Display detection labels |

---

### Sprint 8 — Testing, Calibration & Debugging
**Apr 17 – Apr 30**

| ID | User Story | Tasks |
|----|-----------|-------|
| S8-01 | Sensor calibration | Calibrate temperature sensor offset · Calibrate depth sensor at known depths · Validate battery voltage readings |
| S8-02 | Thruster tuning | Test full forward/reverse power · Tune deadzone value · Verify left/right balance in water |
| S8-03 | End-to-end integration test | Run complete mission scenario · Verify all sensor data flows to app · Verify photo capture and gallery |
| S8-04 | Performance & stability testing | Test 30-minute continuous run · Check for memory leaks on ESP32 · Test app under poor Wi-Fi conditions |
| S8-05 | Bug fixing sprint | Resolve all critical and high-priority bugs found during testing · Retest fixed issues |

---

### Sprint 9 — Final Assembly & Documentation
**May 1 – May 18**

| ID | User Story | Tasks |
|----|-----------|-------|
| S9-01 | Final hardware assembly | Secure all cables and connectors · Apply final waterproofing layer · Mount all components firmly |
| S9-02 | Final software polish | Fix remaining UI issues · Ensure all translations are correct · Optimize app loading performance |
| S9-03 | Write technical documentation | Document hardware assembly steps · Document firmware architecture · Document API/WebSocket protocol |
| S9-04 | Write user manual | Write pilot quick-start guide · Document app features with screenshots · Write troubleshooting section |
| S9-05 | Project presentation preparation | Prepare demo scenario · Record demo video · Prepare slide deck |

---

## Definition of Done

- [ ] Feature works in both light and dark mode
- [ ] Feature works in both English and French
- [ ] No TypeScript compile errors (`npm run lint` passes)
- [ ] Tested on Chrome (desktop) and Safari (mobile)
- [ ] Firestore security rules updated if data is touched
- [ ] Code reviewed and merged to `main`
