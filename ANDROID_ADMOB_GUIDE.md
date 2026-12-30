# GitHub → Android (Capacitor) → Google AdMob Setup Guide

এই অ্যাপটি এখন **GitHub থেকে Android (`.apk` / `.aab`) বানানো এবং Google AdMob যুক্ত করার জন্য সম্পূর্ণ প্রস্তুত**।

## দ্রুত উপায় (কম্পিউটার বা Android Studio ছাড়াই — সরাসরি ফোন থেকে `.apk`)

1. AI Studio থেকে আপডেট হওয়া কোড আপনার GitHub রিপোজিটরিতে পুশ করুন (এতে `.github/workflows/android-apk.yml` যুক্ত আছে)।
2. GitHub-এ আপনার রিপোজিটরিতে গিয়ে **`Actions`** ট্যাবে যান।
3. **`Build Android APK`** সিলেক্ট করুন (অটো চালু না হলে **`Run workflow`** চাপুন)।
4. ৩–৫ মিনিট অপেক্ষা করুন; সবুজ টিক (✓) উঠলে বিল্ডটিতে ট্যাপ করে নিচে **Artifacts → `BoyoshKhata-Android-APK`** থেকে ZIP ডাউনলোড করুন।
5. ZIP আনজিপ করে **`BoyoshKhata-AgeCalculator.apk`** ফাইলটি ফোনে ইনস্টল করুন।

> পরে AdMob চালু করতে চাইলে GitHub Settings → **Secrets and variables → Actions**-এ Variable হিসেবে `VITE_ADMOB_ENABLED=true` এবং Secret হিসেবে `ADMOB_APP_ID`, `VITE_ADMOB_BANNER_ID`, `VITE_ADMOB_INTERSTITIAL_ID` যোগ করে আবার **`Run workflow`** দিন।

---

## বিকল্প উপায়: কম্পিউটার ও Android Studio ব্যবহার করে (Play Store `.aab`-এর জন্য)

## ধাপ ১: GitHub থেকে কম্পিউটারে নামানো
```bash
git clone <YOUR_GITHUB_REPO_URL>
cd <REPO_FOLDER>
npm install
```

## ধাপ ২: Capacitor ও AdMob প্লাগইন ইনস্টল
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor-community/admob
npx cap add android
```

## ধাপ ৩: `.env` সেটআপ (AdMob চালু করতে)
`.env.example` কপি করে `.env` ফাইল বানান এবং আপনার আসল AdMob আইডি বসান (টেস্ট করার সময় `VITE_ADMOB_TESTING="true"` রাখুন):
```env
VITE_ADMOB_ENABLED="true"
VITE_ADMOB_TESTING="true"
VITE_ADMOB_BANNER_ID="ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx"
VITE_ADMOB_INTERSTITIAL_ID="ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx"
VITE_ADMOB_REWARDED_ID="ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx"
```
> **নিরাপত্তা:** কখনোই আসল কী বা সাইনিং কী-স্টোর (`.jks` / `.keystore`) GitHub-এ পাবলিক করবেন না।

## ধাপ ৪: AndroidManifest.xml-এ AdMob App ID বসানো
`android/app/src/main/AndroidManifest.xml` ফাইলের `<application>` ট্যাগের ভেতরে যোগ করুন:
```xml
<meta-data
    android:name="com.google.android.gms.ads.APPLICATION_ID"
    android:value="ca-app-pub-3940256099942544~3347511713"/>
```
*(উপরেরটি Google-এর অফিশিয়াল টেস্ট App ID। Play Store-এ রিলিজের আগে আপনার আসল AdMob App ID দিন।)*

## ধাপ ৫: বিল্ড ও Android Studio-তে খোলা
```bash
npm run build
npx cap sync android
npx cap open android
```
এরপর **Android Studio** থেকে:
- সরাসরি ফোনে টেস্ট করতে: **Run (▶)**
- Play Store আপলোডের জন্য: **Build → Generate Signed Bundle / APK → Android App Bundle (`.aab`)**

## ধাপ ৬: Google Play Console চেকলিস্ট
- **Privacy Policy URL:** আপনার লাইভ সাইটের `/privacy-policy.html` লিংক দিন।
- **App Content → Ads:** **"Yes, my app contains ads"** নির্বাচন করুন (যদি AdMob চালু করেন)।
- **Consent (GDPR):** ইউরোপ বা যুক্তরাজ্যের ব্যবহারকারীর জন্য AdMob ড্যাশবোর্ডে UMP Consent message চালু করুন।
- **আইকন ও গ্রাফিক্স:** `public/pwa-512x512.png` থেকে ৫১২×৫১২ Play Store আইকন ব্যবহার করতে পারবেন।
