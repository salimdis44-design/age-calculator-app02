import { LifeFact } from '../types';

export const LIFE_FACTS: LifeFact[] = [
  {
    id: 1,
    titleBn: 'প্রায় ২৫–২৬ বছর ঘুমিয়ে কাটে',
    titleEn: 'About 26 years sleeping',
    bodyBn:
      'একজন সুস্থ মানুষ গড়ে প্রতিদিন প্রায় ৮ ঘণ্টা ঘুমান। সেই হিসাবে প্রায় ৮০ বছরের জীবনে মানুষ তার জীবনের এক-তৃতীয়াংশ সময়ই ঘুমিয়ে কাটায়।',
    bodyEn:
      'Averaging around 8 hours of sleep per night means humans spend roughly one-third of an 80-year lifetime asleep.',
    unit: 'years',
    perYearValue: 1 / 3,
    personalLabelBn: 'আপনি এখন পর্যন্ত আনুমানিক ঘুমিয়েছেন',
    personalLabelEn: 'Your estimated time spent sleeping',
  },
  {
    id: 2,
    titleBn: 'প্রতিদিন গড়ে ১ লক্ষ বার হৃদস্পন্দন',
    titleEn: '100,000 heartbeats a day',
    bodyBn:
      'আমাদের হৃৎপিণ্ড প্রতি মিনিটে গড়ে প্রায় ৭০ বার স্পন্দিত হয়। অর্থাৎ প্রতিদিন এক লক্ষেরও বেশি বার স্পন্দিত হয়ে সারা শরীরে রক্ত সঞ্চালন করে।',
    bodyEn:
      'At an average resting pace of about 70 beats per minute, the human heart beats roughly 100,000 times every single day.',
    unit: 'count',
    perYearValue: 365.25 * 100800,
    personalLabelBn: 'আপনার হৃদস্পন্দনের আনুমানিক সংখ্যা',
    personalLabelEn: 'Estimated heartbeats in your lifetime',
  },
  {
    id: 3,
    titleBn: 'প্রায় ৪.৫ বছর খাওয়া-দাওয়ায়',
    titleEn: 'Over 4 years eating',
    bodyBn:
      'প্রতিদিন সকাল, দুপুর ও রাতের খাবার মিলিয়ে মানুষ গড়ে প্রায় ১ ঘণ্টা ১৫ মিনিট খাওয়ার পেছনে ব্যয় করে।',
    bodyEn:
      'Combining daily meals and snacks, people spend roughly 1 hour and 15 minutes each day eating and drinking.',
    unit: 'years',
    perYearValue: 1.25 / 24,
    personalLabelBn: 'আপনার খাওয়ার আনুমানিক সময়',
    personalLabelEn: 'Your estimated time eating',
  },
  {
    id: 4,
    titleBn: '১১৫ দিন হাসিখুশি মুহূর্তে',
    titleEn: '115 days laughing',
    bodyBn:
      'গবেষণার সাধারণ হিসাব অনুযায়ী একজন মানুষ প্রতিদিন গড়ে কয়েক মিনিট করে হাসেন, যা সারা জীবনে জমলে ১০০ দিনেরও বেশি হয়।',
    bodyEn:
      'Adding up daily bursts of laughter across an average lifetime equals well over 100 full days spent laughing.',
    unit: 'days',
    perYearValue: 115 / 78,
    personalLabelBn: 'আপনার আনুমানিক হাসির সময়',
    personalLabelEn: 'Your estimated days laughing',
  },
  {
    id: 5,
    titleBn: 'প্রতিদিন প্রায় ২০,০০০ বার শ্বাস নেওয়া',
    titleEn: '20,000 breaths every day',
    bodyBn:
      'আমরা স্বাভাবিক অবস্থায় প্রতি মিনিটে গড়ে ১২–১৬ বার শ্বাস নিই। অজান্তেই প্রতিদিন প্রায় ২০ হাজার বার ফুসফুসে অক্সিজেন গ্রহণ করি।',
    bodyEn:
      'Taking roughly 14 breaths per minute at rest adds up to approximately 20,000 breaths each day.',
    unit: 'count',
    perYearValue: 365.25 * 20000,
    personalLabelBn: 'আপনার আনুমানিক শ্বাস-প্রশ্বাস',
    personalLabelEn: 'Estimated breaths taken so far',
  },
  {
    id: 6,
    titleBn: 'প্রায় ১.৫ বছর হাঁটাচলায়',
    titleEn: 'Around 7,000 steps a day',
    bodyBn:
      'সাধারণ জীবনযাপনে একজন প্রাপ্তবয়স্ক মানুষ প্রতিদিন কয়েক হাজার কদম হাঁটেন—যা সারা জীবনে কয়েকবার পৃথিবী প্রদক্ষিণের সমান দূরত্ব!',
    bodyEn:
      'Walking a few thousand steps a day adds up over a lifetime to a distance comparable to walking around the Earth multiple times.',
    unit: 'count',
    perYearValue: 365.25 * 6000,
    personalLabelBn: 'আপনার আনুমানিক কদম সংখ্যা',
    personalLabelEn: 'Estimated steps walked so far',
  },
  {
    id: 7,
    titleBn: 'চোখের পলক ফেলা মিনিটে ১৫–২০ বার',
    titleEn: 'Millions of eye blinks',
    bodyBn:
      'চোখ আর্দ্র ও পরিষ্কার রাখতে মানুষ প্রতি মিনিটে গড়ে ১৫ বারের মতো পলক ফেলে। ঘুম বাদে সারাদিনে এটি প্রায় ১৪,০০০ বারের কাছাকাছি।',
    bodyEn:
      'While awake, humans blink roughly 15 times per minute to keep eyes hydrated—nearly 14,000 blinks every single day.',
    unit: 'count',
    perYearValue: 365.25 * 14400,
    personalLabelBn: 'আনুমানিক চোখের পলক',
    personalLabelEn: 'Estimated blinks in your lifetime',
  },
  {
    id: 8,
    titleBn: 'প্রায় ৯০,০০০ ঘণ্টা কাজে বা পড়াশোনায়',
    titleEn: '90,000 hours working',
    bodyBn:
      'একজন পূর্ণকালীন কর্মজীবী মানুষ তার ক্যারিয়ার জুড়ে গড়ে প্রায় ৯০ হাজার ঘণ্টা কাজ ও পেশাগত দায়িত্ব পালনে ব্যয় করেন।',
    bodyEn:
      'Across a typical career spanning several decades, a full-time worker spends around 90,000 hours on the job.',
    unit: 'hours',
    perYearValue: 1800 * 0.55,
    personalLabelBn: 'আনুমানিক ব্যস্ত/কাজের সময়',
    personalLabelEn: 'Rough estimate relative to lifetime',
  },
  {
    id: 9,
    titleBn: 'প্রায় ৬ বছর স্বপ্ন দেখায়',
    titleEn: 'About 6 years dreaming',
    bodyBn:
      'ঘুমের REM ধাপে মানুষ প্রতিদিন গড়ে প্রায় ২ ঘণ্টা স্বপ্ন দেখে—যদিও ঘুম ভাঙার পর তার বড় অংশই আমরা ভুলে যাই।',
    bodyEn:
      'Humans spend roughly two hours dreaming every night during sleep, even though most dreams fade shortly after waking.',
    unit: 'years',
    perYearValue: 2 / 24,
    personalLabelBn: 'আপনার আনুমানিক স্বপ্ন দেখার সময়',
    personalLabelEn: 'Your estimated time dreaming',
  },
  {
    id: 10,
    titleBn: 'প্রতিদিন গড়ে ১ লিটারের বেশি পানি',
    titleEn: 'Thousands of liters of water',
    bodyBn:
      'সুস্থ থাকতে একজন মানুষ গড়ে প্রতিদিন প্রায় ২ লিটার পানি পান করেন, যা প্রতি বছরে ৭৩০ লিটারেরও বেশি।',
    bodyEn:
      'Drinking roughly 2 liters of water daily totals more than 730 liters every year—essential for nearly every bodily function.',
    unit: 'count',
    perYearValue: 365.25 * 2,
    personalLabelBn: 'আনুমানিক পানি পান (লিটার)',
    personalLabelEn: 'Estimated water consumed (liters)',
  },
];
