# GitHub → Android (Capacitor) → Google AdMob (5 Formats) Setup Guide

এই অ্যাপটি **GitHub Actions থেকে Android `.apk` / `.aab` বিল্ড** এবং **Google AdMob-এর ৫টি ফরম্যাট** যুক্ত করার জন্য প্রস্তুত।

> **গুরুত্বপূর্ণ:** AdMob শুধু **নেটিভ Android/iOS (Capacitor) অ্যাপে** কাজ করে। সাধারণ ওয়েব ব্রাউজার বা PWA-তে কোনো ভুয়া অ্যাড বা খালি বক্স দেখানো হয় না।

---

## যুক্ত থাকা ৫টি AdMob ফরম্যাট ও ব্যবহারের নিয়ম

| ফরম্যাট | কোথায় ও কীভাবে কাজ করে | Google অফিশিয়াল টেস্ট ID (Android) |
|---|---|---|
| **১. App Open** | অ্যাপ ব্যাকগ্রাউন্ড থেকে ফিরলে (সর্বনিম্ন ৫ মিনিট কুলডাউন ও ৪ ঘণ্টা এক্সপায়ারি চেকসহ) | `ca-app-pub-3940256099942544/9257395921` |
| **২. Adaptive Banner** | প্রতিটি স্ক্রিনে নিচের ৬০px নেভিগেশন বারের ঠিক উপরে (`margin: 62`) সবসময় দেখায় | `ca-app-pub-3940256099942544/9214589741` |
| **৩. Interstitial** | প্রতি ৩টি গুরুত্বপূর্ণ কাজ (ট্যাব/মোড পরিবর্তন, সেভ, কার্ড ডাউনলোড) ও কমপক্ষে ৬০ সেকেন্ড বিরতির পর | `ca-app-pub-3940256099942544/1033173712` |
| **৪. Rewarded Video** | প্রতিটি প্রিমিয়াম ফিচার (চাকরি যোগ্যতা, অবসর/কর্মদিবস, তারিখ কনভার্টার, চাকরির মেয়াদ, EDD, অন্য গ্রহে বয়স, রয়াল/অরোরা থিম ও ক্লিন PNG) **প্রতিবার ওপেন করার সময়** পুরো ভিডিও দেখলে খুলবে (কোনো ২৪ ঘণ্টার আনলক নেই) | `ca-app-pub-3940256099942544/5224354917` |
| **৫. Native Ad (গার্ডেড)** | ক্যালকুলেটর, বয়সের পার্থক্য, তারিখ যোগ-বিয়োগ, আমার তারিখ, বিখ্যাত জন্মদিন, মজার তথ্য, বিশ্ব সময় ও FAQ—সব ফ্রি অংশেই বসানো আছে (`showNativeAd` সাপোর্ট থাকলেই দেখাবে) | `ca-app-pub-3940256099942544/2247696110` |

*অতিরিক্তভাবে ইউরোপ/যুক্তরাজ্যের (EEA/UK) ব্যবহারকারীর জন্য অ্যাড লোডের আগে স্বয়ংক্রিয় **UMP Consent (`requestConsentInfo` / `showConsentForm`)** কল করা হয়।*

---

## দ্রুত উপায় (কম্পিউটার বা Android Studio ছাড়াই — GitHub Actions থেকে `.apk`)

1. AI Studio থেকে আপডেট হওয়া কোড আপনার GitHub রিপোজিটরিতে পুশ করুন।
2. টেস্ট বা আসল AdMob চালু করতে GitHub-এ **Settings → Secrets and variables → Actions**-এ গিয়ে যোগ করুন:

   **Variables:**
   - `VITE_ADMOB_ENABLED` → `true`
   - `VITE_ADMOB_TESTING` → `true` *(টেস্ট করার সময় অবশ্যই `true` রাখুন; কখনোই নিজের আসল অ্যাডে ক্লিক করবেন না)*

   **Secrets:** *(না দিলে টেস্ট ID ব্যবহার হবে)*
   - `ADMOB_APP_ID` *(যেমন `ca-app-pub-xxxxxxxxxxxxxxxx~xxxxxxxxxx`)*
   - `VITE_ADMOB_APP_OPEN_ID`
   - `VITE_ADMOB_BANNER_ID`
   - `VITE_ADMOB_INTERSTITIAL_ID`
   - `VITE_ADMOB_REWARDED_ID`
   - `VITE_ADMOB_NATIVE_ID`

3. GitHub **`Actions`** ট্যাব → **`Build Android APK`** → **`Run workflow`** চাপুন।
4. বিল্ড শেষে **Artifacts → `BoyoshKhata-Android-APK`** থেকে ZIP নামিয়ে আনজিপ করে `.apk` ইনস্টল ও টেস্ট করুন।

> **নোট:** **App Open** বিজ্ঞাপন `@capacitor-community/admob@8`-এ সাপোর্টেড। তবে স্ট্যান্ডার্ড `@capacitor-community/admob@7`/`@8` প্লাগইনে বিল্ট-ইন `showNativeAd()` মেথড নেই, তাই **Native Ad** প্লেসমেন্টগুলো ক্র্যাশ বা ফাঁকা বক্স তৈরি না করে নিরাপদে লুকানো থাকে (নেটিভ ফিড অ্যাড চালু করতে আলাদা কাস্টম Android নেটিভ প্লাগইন বা Next-Gen SDK লাগবে)।

---

## বিকল্প উপায়: কম্পিউটার ও Android Studio (Play Store `.aab`-এর জন্য)

```bash
git clone <YOUR_GITHUB_REPO_URL>
cd <REPO_FOLDER>
npm install
npm install @capacitor/core@8 @capacitor/cli@8 @capacitor/android@8 @capacitor/app@8 @capacitor-community/admob@8
npx cap add android
```

`.env.example` কপি করে `.env` বানিয়ে আপনার আইডি বসান (টেস্টের সময় `VITE_ADMOB_TESTING="true"` রাখুন):
```env
VITE_ADMOB_ENABLED="true"
VITE_ADMOB_TESTING="true"
VITE_ADMOB_APP_OPEN_ID="ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx"
VITE_ADMOB_BANNER_ID="ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx"
VITE_ADMOB_INTERSTITIAL_ID="ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx"
VITE_ADMOB_REWARDED_ID="ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx"
VITE_ADMOB_NATIVE_ID="ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx"
```

> **নিরাপত্তা:** আসল AdMob কী বা সাইনিং কী-স্টোর (`.jks` / `.keystore`) কখনোই পাবলিক GitHub-এ পুশ করবেন না।

`android/app/src/main/AndroidManifest.xml`-এর `<application>` ট্যাগের ভেতরে যোগ করুন:
```xml
<meta-data
    android:name="com.google.android.gms.ads.APPLICATION_ID"
    android:value="ca-app-pub-3940256099942544~3347511713"/>
```
*(রিলিজের আগে Google-এর টেস্ট App ID বদলে আপনার আসল App ID দিন।)*

বিল্ড ও ওপেন করুন:
```bash
npm run build
npx cap sync android
npx cap open android
```

---

## Google Play Console রিলিজ চেকলিস্ট
- **Privacy Policy URL:** আপনার লাইভ সাইটের `/privacy-policy.html` লিংক দিন।
- **App Content → Ads:** **"Yes, my app contains ads"** সিলেক্ট করুন।
- **Data Safety:** Google Mobile Ads SDK (Advertising ID / diagnostics) অনুযায়ী ফর্ম পূরণ করুন।
- **UMP Consent (GDPR/EEA):** AdMob ড্যাশবোর্ডে Privacy & Messaging থেকে ইউরোপীয় ব্যবহারকারীর জন্য Consent message চালু করুন।
- **রিলিজ বিল্ডে:** GitHub Variable `VITE_ADMOB_TESTING="false"` করে আসল Ad Unit ID দিয়ে সাইনড `.aab` তৈরি করুন।
- **আইকন:** `public/pwa-512x512.png` থেকে ৫১২×৫১২ Play Store আইকন ব্যবহার করতে পারবেন।
