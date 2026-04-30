# Pet Match 🐾

A Tinder-style pet matching app — swipe, match, and chat with other pet owners in your area. Built with Expo, React Native, and Supabase.

## Features

- **Swipe to Match** — Discover nearby pets with a card-swipe interface. Like, pass, or super like to find your perfect pet match.
- **Real-time Chat** — Message other pet owners directly with support for photos, stickers, and voice notes.
- **Who Likes You** — See who's already liked your pet (with premium unlock for blurred profiles).
- **Map Exploration** — Find pet-friendly parks, restaurants, vets, and grooming salons near you.
- **Message Wall** — A social feed where pet owners can share posts and updates.
- **Owner Profiles** — Browse and manage pet owner profiles with detailed pet information.
- **Smart Matching Preferences** — Customize filters for species, size, age, distance, and more.
- **Premium & Credits** — Unlock unlimited swipes, boosts, super likes, and see who liked you.
- **Full Auth Flow** — Sign up, sign in, OTP verification, forgot/reset password.
- **Profile Management** — Edit profile, manage pets, change email/phone.

## Tech Stack

| Category | Technology |
|----------|-----------|
| Framework | Expo + React Native |
| Routing | Expo Router |
| Backend | Supabase |
| State Management | Zustand |
| Data Fetching | TanStack React Query |
| Styling | NativeWind (Tailwind CSS) |
| Animations | React Native Reanimated, Gesture Handler |
| Maps | react-native-maps |

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI (`npx expo install`)
- iOS Simulator or Android Emulator (or physical device with Expo Go)

### Installation

```bash
# Clone the repo
git clone https://github.com/yourusername/pet-match.git
cd pet-match

# Install dependencies
npm install

# Start the development server
npx expo start
```

From the Expo dev server, you can open the app in:
- **iOS Simulator** — press `i`
- **Android Emulator** — press `a`
- **Expo Go** — scan the QR code with your phone

## Project Structure

```
app/
├── (auth)/                  # Authentication screens (signin, signup, OTP, password reset)
├── (tabs)/                  # Main tab navigation
│   ├── explore.tsx          # Swipe-based pet discovery
│   ├── who-likes.tsx        # See who liked your pet
│   ├── chat.tsx             # Chat list & conversations
│   ├── posts.tsx            # Social feed / message wall
│   └── more.tsx             # Settings & account management
├── onboarding/              # Onboarding flow (name, mobile, password)
├── profile/                 # Profile management screens
├── preferences/             # Matching preferences
├── extra/                   # Map exploration & owner profiles
├── (terms&conditions)/      # Terms of service & privacy policy
├── subscription.tsx         # Premium subscription plans
├── credits.tsx              # Credit packs purchase
└── _layout.tsx              # Root layout with providers
components/
├── ui/                      # Reusable UI components (button, input, swipe-card, match-modal)
└── custom-tab-icon.tsx      # Custom tab bar icons
hooks/
└── use-tab-bar.tsx          # Tab bar show/hide animation hook
store/
└── auth.store.ts            # Zustand auth state management
```

## Environment Variables

Create a `.env` file in the root directory:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start Expo dev server |
| `npm run android` | Run on Android |
| `npm run ios` | Run on iOS |
| `npm run web` | Run in web browser |
| `npm run lint` | Run ESLint |
| `npm run reset-project` | Reset to a blank app directory |

## Screenshots

_Add screenshots of your app here._

## License

MIT
