# 🥗 AI Calorie Tracker

A clean, modern Expo React Native app that tracks your daily calories and macros using AI-powered food recognition, barcode scanning, and a rich food database.

---

## ✨ Features

| Feature | Details |
|---------|---------|
| 📸 **Scan Photo** | Camera capture or gallery pick → AI food analysis |
| 📊 **Scan Barcode** | UPC/EAN scanner → instant nutrition data |
| 🏠 **Dashboard** | Daily totals, macro progress bars, quick actions |
| 📋 **Food Log** | History by day with delete support |
| 📈 **Insights** | Weekly calorie chart + macro split |
| ⚙️ **Settings** | API key management, daily goals, data management |

---

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org) ≥ 18
- **Expo Go** app on your phone ([iOS](https://apps.apple.com/app/expo-go/id982107779) / [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))

### Install & Run

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npx expo start

# 3. Scan the QR code with:
#    iOS     → Camera app
#    Android → Expo Go app
```

The terminal will display a **QR code** — scan it with your phone to open the app in Expo Go.

### Tunnel mode (if on different networks)

```bash
npx expo start --tunnel
```

---

## 🔑 Setting Up API Keys

The app works in **Demo Mode** out of the box (no keys needed). For real nutrition data:

### Nutritionix (Recommended — free tier, 500 calls/day)

1. Sign up at [developer.nutritionix.com](https://developer.nutritionix.com/)
2. Create a new application
3. Copy your **App ID** and **API Key**
4. Open the app → **Settings** tab
5. Paste credentials in the **Nutritionix API Keys** section
6. Tap **Save Credentials**

The app will automatically switch to the Nutritionix provider.

### Open Food Facts (Free, no key needed)

Already enabled as a barcode fallback — no setup required.

---

## 📱 App Screens

```
Bottom Tabs
├── Home      → Today's totals + quick actions
├── Log       → History by day
├── Insights  → Weekly charts
└── Settings  → API keys + goals

Modal Screens
├── Scan Photo   → Camera + gallery
├── Scan Barcode → Barcode scanner
├── Food Result  → Nutrition details
└── Add to Log   → Serving adjustment + save
```

---

## 🏗️ Architecture

```
src/
├── models/       FoodItem.ts, LogEntry.ts
├── theme/        Colors, Typography, Spacing, Radius, Shadow
├── storage/      AsyncStorage wrapper (logs + settings)
├── services/     demoProvider, openFoodFactsProvider, nutritionixProvider
├── context/      AppContext (global state)
├── navigation/   Stack + Bottom Tab setup
├── components/   MacroBar, MacroPill, EmptyState, LoadingSpinner
└── screens/      Home, ScanPhoto, ScanBarcode, FoodResult,
                  AddToLog, History, Insights, Settings
```

---

## ⚠️ Limitations

### Photo AI Analysis

Real image-based AI nutrition analysis (e.g. Google Vision + nutrition lookup) requires:

1. **A backend server** to hold API secrets safely
2. A vision API key (Google Cloud Vision, OpenAI Vision, etc.)
3. A nutrition database integration

**Without a backend**, calling these APIs directly from a mobile app would expose secret keys. The current implementation uses:
- **Demo Mode**: Heuristic matching against a bundled food database (approximate values)
- The architecture is provider-based — you can plug in a real backend URL in `src/services/nutritionixProvider.ts`

### Barcode Scanning

- Works with real products via **Open Food Facts** (free, no key) — covers 3M+ products worldwide
- Add **Nutritionix** credentials in Settings for broader US food brand coverage

---

## 🛠️ Tech Stack

- **Expo SDK 51** (Expo Go compatible)
- **React Native** + TypeScript
- **React Navigation 6** (Native Stack + Bottom Tabs)
- **expo-camera** (photo + barcode scanning)
- **expo-image-picker** (gallery access)
- **AsyncStorage** (local persistence)
- **Open Food Facts API** (free barcode lookup)
- **Nutritionix API** (optional — food search + barcode)
- **expo-haptics** (haptic feedback)
- **@expo/vector-icons** (Ionicons)

---

## 📄 License

MIT — see [LICENSE](./LICENSE)