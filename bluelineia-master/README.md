# Blue Line IA

Mobile ambulance and emergency mission management application for London (UK).
Built with React Native + Expo SDK 52, targeting Android.

---

## Overview

Blue Line IA coordinates real-time ambulance interventions through three role-specific dashboards:

| Role | Description |
|------|-------------|
| **Paramedic** | Receives and manages missions, GPS navigation, incident reporting |
| **Admin** | Manages users, ambulances, hospitals and reports |
| **Control** | Live map, mission dispatch, global statistics |

---

## Languages

The app supports **English** (default) and **French**.  
Switch language with the **EN / FR** toggle on the login screen — the change is instant across the entire app.

---

## Tech Stack

- **React Native** 0.76.9 (bridged architecture, `newArchEnabled=false`)
- **Expo SDK** 52.0.x
- **Navigation** : React Navigation 6 (bottom tabs + native stack)
- **State management** : Zustand 5
- **Map** : react-native-maps 1.18.0
- **Location** : expo-location
- **Icons** : @expo/vector-icons (Ionicons)
- **i18n** : custom `useT()` hook (EN/FR, no external library)
- **Android build** : Gradle + Hermes (compiled bytecode)

---

## Project Structure

```
mobile/
├── App.js
├── index.js
├── app.json
├── package.json
├── assets/
├── android/
│   ├── app/
│   │   ├── build.gradle
│   │   └── src/main/
│   │       ├── AndroidManifest.xml
│   │       └── java/com/blueline/ia/
└── src/
    ├── i18n/
    │   ├── translations.js       # EN + FR strings
    │   └── index.js              # useT() hook
    ├── components/
    │   ├── admin/StatCard.js
    │   ├── ambulancier/MissionCard.js
    │   └── common/               # Badge, Button, Card, Header, Input
    ├── data/
    │   └── mockData.js           # London UK demo data
    ├── navigation/
    │   ├── AppNavigator.js
    │   ├── AuthNavigator.js
    │   ├── AmbulancierNavigator.js
    │   ├── AdminNavigator.js
    │   └── ControlNavigator.js
    ├── screens/
    │   ├── auth/LoginScreen.js
    │   ├── ambulancier/          # Home, Map, Mission, History, Incident, Alerts
    │   ├── admin/                # Dashboard, Users, Ambulances, Hospitals, Reports
    │   └── control/              # LiveMap, Dispatch, Stats
    ├── store/
    │   └── index.js              # Zustand stores (auth, missions, ambulances, language…)
    └── theme/
        └── index.js
```

---

## Demo Accounts

| Username | Password | Role |
|----------|----------|------|
| `ambulancier` | `demo123` | Paramedic |
| `admin` | `admin123` | Admin |
| `control` | `control123` | Control |

---

## London Demo Data

The app uses London (UK) mock data:

**Hospitals**
| Hospital | Area | Score |
|----------|------|-------|
| Royal London Hospital | Whitechapel E1 | 94 |
| St Thomas' Hospital | Westminster SE1 | 87 |
| King's College Hospital | Denmark Hill SE5 | 42 (saturated) |
| University College Hospital | Euston NW1 | 78 |
| St Mary's Hospital | Paddington W2 | 81 |

**London Ambulance Service (LAS) Fleet**  
`LAS-E1-001` · `LAS-E1-002` · `LAS-E1-003` · `LAS-NW1-001` · `LAS-W1-001` · `LAS-W2-001`

**Map centred on** London (51.5074, -0.1278)

---

## Prerequisites

- Node.js 18+
- Java JDK 17
- Android Studio + Android SDK (API 35)
- `ANDROID_HOME` set in environment variables

```powershell
$env:ANDROID_HOME = "C:\Users\<user>\AppData\Local\Android\Sdk"
```

---

## Installation

```bash
git clone https://github.com/styveulriche/bluelineia.git
cd bluelineia
npm install
```

### Required node_modules patches (after every `npm install`)

**1. `node_modules/expo/src/winter/runtime.native.ts`**

Add before end of file:

```typescript
if (typeof FormData !== 'undefined') {
  installFormDataPatch(FormData);
}

if (typeof queueMicrotask !== 'function') {
  (global as any).queueMicrotask = function(callback: () => void) {
    Promise.resolve().then(callback).catch(function(e) {
      setTimeout(function() { throw e; }, 0);
    });
  };
}
```

**2. `node_modules/expo-modules-autolinking/scripts/android/autolinking_implementation.gradle`**

Line 6: remove the stray `1` character at the start (`1class` → `class`).

> **Do not** create a `metro.config.js` — `expo export:embed` manages Metro config internally.

---

## Run in Development

```bash
npx expo start
```

Scan the QR code with the **Expo Go** app on your phone.

---

## Build Android APK (Release)

> **Windows requirement:** The project path exceeds 260 characters due to react-native-reanimated. An NTFS junction is required.

### Step 1 — Create the junction (once only)

```powershell
cmd /c mklink /J C:\blia "C:\Users\<user>\AndroidStudioProjects\blueLineIa\mobile"
```

### Step 2 — Configure `android/local.properties`

```properties
sdk.dir=C\:/Users/<user>/AppData/Local/Android/Sdk
```

### Step 3 — Build

```powershell
$env:ANDROID_HOME = "C:\Users\<user>\AppData\Local\Android\Sdk"
cd C:\blia\android
.\gradlew.bat assembleRelease "-PreactNativeArchitectures=armeabi-v7a,arm64-v8a" --no-daemon
```

Build time: ~7 minutes. Output:

```
android/app/build/outputs/apk/release/app-release.apk  (~62 MB)
```

---

## Download APK

Latest release available at:

**[Download Blue Line IA](https://github.com/styveulriche/bluelineia/releases/latest)**

> Enable "Unknown sources" on the device before installing:  
> `Settings → Security → Install unknown apps`

---

## Real-time Backend (planned)

| Component | Technology |
|-----------|-----------|
| API + WebSocket | Node.js + Express + Socket.IO |
| Geospatial DB | PostgreSQL + PostGIS |
| Position cache | Redis (30s TTL) |
| Map tiles | Esri (`arcgisonline.com` — World Street Map) |

**Key WebSocket events:**

| Event | Direction | Description |
|-------|-----------|-------------|
| `ambulance:position` | Client → Server | GPS update every 5s |
| `ambulance:moved` | Server → Client | Broadcast to admin/control |
| `mission:dispatch` | Client → Server | Dispatch a mission |
| `mission:assigned` | Server → Client | Notify paramedic |
| `alert:new` | Server → Client | New alert |

---

## Key Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| expo | ~52.0.28 | Mobile framework |
| react-native | 0.76.9 | Native UI |
| react-native-maps | 1.18.0 | Interactive map |
| expo-location | ~18.0.4 | GPS tracking |
| zustand | ^5.0.2 | Global state |
| @react-navigation/native | ^6.1.18 | Navigation |
| react-native-reanimated | ~3.16.1 | Animations |

---

## License

Private project — all rights reserved.
