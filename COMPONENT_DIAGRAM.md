# NEMO — Component Diagram

> Architecture overview of the NEMO ROV Dashboard application.

---

## Full Component & Data-Flow Diagram

```mermaid
flowchart TD

    %% ─── ENTRY POINT ───
    subgraph Entry["Entry Point"]
        MAIN["main.tsx\n(React root)"]
    end

    %% ─── ROOT COMPONENT ───
    subgraph Root["App.tsx (Root)"]
        direction TB
        AUTH["Auth Layer\n(Firebase Auth / Google OAuth\n/ Manual login)"]
        STATE["Global State\n• activeTab\n• language / isDarkMode\n• sensors (temp, battery)\n• wsConnected / isMissionActive\n• galleryCount / pilotName"]
        WS["WebSocket Client\nws://192.168.4.1:8080\n(ROV telemetry + commands)"]
        VOICE_HOOK["Voice Alert Hook\n(temp / battery thresholds)"]
    end

    %% ─── PAGES / TABS ───
    subgraph Pages["Pages (Tab Router)"]
        direction LR
        DASH["Dashboard\n• SensorDisplay\n• Sidebar (gallery / guide links)"]
        PILOT["Pilot / Camera\n• CameraFeed\n• Joystick overlay\n• HUD"]
        GAL["Gallery\n• Photo grid\n• Delete\n• AI analysis"]
        GUIDE["Marine Guide\n• Species cards\n• Category filter\n• AI analysis"]
        SETTINGS["Settings\n• Dark mode toggle\n• Language switcher"]
    end

    %% ─── UI COMPONENTS ───
    subgraph Components["UI Components"]
        SD["SensorDisplay.tsx\nTemp bar + Battery bar\nMission status badge"]
        CF["CameraFeed.tsx\nMJPEG stream img\nHUD overlays\nCapture button\nEco / Semi-auto mode"]
        JOY["Joystick.tsx\nDrag-to-control\nDeadzone filter\nDirection → MotionDirection"]
        GAL_COMP["Gallery.tsx\nFirestore photo list\nDelete confirm modal\nGemini AI button"]
        MG["MarineGuide.tsx\nSpecies data (25+ entries)\nCategory filter chips\nDetail modal + Gemini"]
    end

    %% ─── SERVICES ───
    subgraph Services["Services"]
        TC["thrusterControl.ts\ndetectMotionDirection()\ncreateThrusterCommands()\nPWM pin 25 (A) / 18 (B)\nEco 50% / Full 100%"]
        GEM["geminiService.ts\ndescribeMarineImage()\ndetectObjects()\nGemini 3 Flash API"]
        VA["voiceAlertService.ts\nspeakVoiceAlert()\nWeb Speech API\n3 s cooldown"]
    end

    %% ─── EXTERNAL BACKENDS ───
    subgraph External["External Systems"]
        FB_AUTH["Firebase Auth\n(Google OAuth + custom)"]
        FB_FS["Firestore DB\n'gallery' collection"]
        ESP32["ESP32 (ROV)\nWebSocket server :8080\nSensor JSON broadcast"]
        ESP32CAM["ESP32-CAM\nMJPEG stream :81/stream\n/capture endpoint"]
        GEMINI_API["Google Gemini API\n(gemini-3-flash-preview)"]
        SPEECH["Browser Speech API\nwindow.speechSynthesis"]
    end

    %% ─── CONNECTIONS ───

    MAIN --> Root

    AUTH -->|"onAuthStateChanged\nsignInWithPopup / manual"| FB_AUTH
    WS -->|"JSON telemetry\n{temperature, battery, depth}"| ESP32
    WS -->|"ThrusterCommand[]\n{pin, state, dutyCycle}"| ESP32
    VOICE_HOOK --> VA

    Root --> DASH
    Root --> PILOT
    Root --> GAL
    Root --> GUIDE
    Root --> SETTINGS

    DASH --> SD
    PILOT --> CF
    CF --> JOY
    GAL --> GAL_COMP
    GUIDE --> MG

    JOY -->|"xAxis, yAxis"| TC
    TC -->|"MotionDirection\nThrusterCommand[]"| WS

    CF -->|"MJPEG img src"| ESP32CAM
    CF -->|"capturePhoto()\nbase64 frame"| GEM
    CF -->|"speakVoiceAlert()"| VA
    CF -->|"addDoc(gallery)"| FB_FS

    GAL_COMP -->|"onSnapshot(gallery)"| FB_FS
    GAL_COMP -->|"describeMarineImage()"| GEM
    MG -->|"describeMarineImage()"| GEM

    GEM -->|"REST / SDK"| GEMINI_API
    VA --> SPEECH

    %% ─── STYLES ───
    classDef page fill:#e0f2fe,stroke:#0284c7,color:#0c4a6e
    classDef component fill:#f0fdf4,stroke:#16a34a,color:#14532d
    classDef service fill:#fff7ed,stroke:#ea580c,color:#7c2d12
    classDef external fill:#f5f3ff,stroke:#7c3aed,color:#3b0764
    classDef root fill:#fef2f2,stroke:#dc2626,color:#7f1d1d

    class DASH,PILOT,GAL,GUIDE,SETTINGS page
    class SD,CF,JOY,GAL_COMP,MG component
    class TC,GEM,VA service
    class FB_AUTH,FB_FS,ESP32,ESP32CAM,GEMINI_API,SPEECH external
    class AUTH,STATE,WS,VOICE_HOOK root
```

---

## Component Responsibilities

| Component | File | Responsibility |
|-----------|------|----------------|
| **App** | `src/App.tsx` | Auth gate, global state, WebSocket client, tab router, header |
| **SensorDisplay** | `src/components/SensorDisplay.tsx` | Temperature & battery bars, mission status badge |
| **CameraFeed** | `src/components/CameraFeed.tsx` | MJPEG stream, HUD overlays, photo capture, eco/semi-auto mode |
| **Joystick** | `src/components/Joystick.tsx` | Drag input → MotionDirection, deadzone filtering |
| **Gallery** | `src/components/Gallery.tsx` | Firestore photo grid, delete, Gemini AI analysis |
| **MarineGuide** | `src/components/MarineGuide.tsx` | 25+ species cards, category filter, detail modal, Gemini AI |

## Service Responsibilities

| Service | File | Responsibility |
|---------|------|----------------|
| **thrusterControl** | `src/services/thrusterControl.ts` | Maps joystick axes → MotionDirection → PWM commands for Thruster A (pin 25) & B (pin 18) |
| **geminiService** | `src/services/geminiService.ts` | `describeMarineImage()` — marine species ID; `detectObjects()` — obstacle detection |
| **voiceAlertService** | `src/services/voiceAlertService.ts` | Web Speech API wrapper with 3-second cooldown per message |
| **firebase** | `src/firebase.ts` | Initialises Firebase app, exports `auth`, `db`, `googleProvider` |

## Data Types

| Type | File | Fields |
|------|------|--------|
| `ThrusterCommand` | `src/types.ts` | `pin`, `state: ON/OFF`, `dutyCycle: 0–100` |
| `MotionDirection` | `src/types.ts` | `FORWARD \| LEFT \| RIGHT \| NEUTRAL` |
| `SensorData` | `src/types.ts` | `temperature`, `battery`, `depth` |
| `GalleryItem` | `src/types.ts` | `id`, `userId`, `imageUrl`, `timestamp`, `temperature` |
| `MarineSpecies` | `src/types.ts` | `id`, `name`, `scientificName`, `category`, `description`, … |
