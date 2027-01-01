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

export const PREMIUM_LIFE_FACTS: LifeFact[] = [
  {
    id: 11,
    titleBn: 'প্রতিদিন প্রায় ৭,০০০ লিটার রক্ত পাম্প',
    titleEn: 'About 7,000 liters of blood pumped daily',
    bodyBn:
      'মানুষের হৃৎপিণ্ড প্রতিটি স্পন্দনে প্রায় ৭০ মিলিলিটার রক্ত পাম্প করে, যা দিনে ৭ হাজার লিটারেরও বেশি!',
    bodyEn:
      'With every beat pushing ~70 mL of blood, the human heart circulates more than 7,000 liters through your vessels each day.',
    unit: 'count',
    perYearValue: 365.25 * 7000,
    personalLabelBn: 'আপনার হৃৎপিণ্ড পাম্প করেছে (লিটার)',
    personalLabelEn: 'Estimated blood pumped (liters)',
  },
  {
    id: 12,
    titleBn: 'মাথার চুলের ক্রমাগত বৃদ্ধি',
    titleEn: 'Continuous hair growth',
    bodyBn:
      'একজন মানুষের মাথার প্রতিটি চুল গড়ে মাসে প্রায় ১.২৫ সেন্টিমিটার (বছরে ~১৫ সেমি) করে বাড়ে।',
    bodyEn:
      'Individual scalp hairs grow around 1.25 cm per month—roughly 15 cm of new length every single year.',
    unit: 'count',
    perYearValue: 15,
    personalLabelBn: 'একটি চুলের আনুমানিক মোট বৃদ্ধি (সেমি)',
    personalLabelEn: 'Single-strand hair growth (cm)',
  },
  {
    id: 13,
    titleBn: 'হাতের নখের বৃদ্ধি',
    titleEn: 'Steady fingernail growth',
    bodyBn:
      'মানুষের হাতের নখ প্রতি মাসে গড়ে ৩ মিলিমিটার বা বছরে প্রায় ৩.৬ সেন্টিমিটার করে বাড়ে।',
    bodyEn:
      'Fingernails grow approximately 3 mm per month—adding up to about 3.6 cm of nail growth per year.',
    unit: 'count',
    perYearValue: 3.6,
    personalLabelBn: 'আনুমানিক নখের বৃদ্ধি (সেমি)',
    personalLabelEn: 'Estimated fingernail growth (cm)',
  },
  {
    id: 14,
    titleBn: 'পৃথিবীজুড়ে হাঁটার মোট দূরত্ব',
    titleEn: 'Total walking distance',
    bodyBn:
      'দৈনিক গড়ে ৬,০০০ কদম হাঁটলে প্রতি বছর প্রায় ১,৬০০ কিলোমিটারের বেশি পথ অতিক্রম করা হয়!',
    bodyEn:
      'Averaging ~6,000 steps per day adds up to more than 1,600 km walked every single year.',
    unit: 'count',
    perYearValue: 1650,
    personalLabelBn: 'আপনার আনুমানিক হাঁটার দূরত্ব (কিমি)',
    personalLabelEn: 'Estimated distance walked (km)',
  },
  {
    id: 15,
    titleBn: 'সারা জীবনে গৃহীত খাবার',
    titleEn: 'Meals enjoyed in a lifetime',
    bodyBn:
      'দিনে প্রধান ৩ বেলা খাবার ধরলে বছরে ১,০৯৫ বার খাবার খাওয়া হয়—যার পেছনে লুকিয়ে থাকে হাজারো স্মৃতি।',
    bodyEn:
      'At three main meals a day, you enjoy about 1,095 meals every single year.',
    unit: 'count',
    perYearValue: 365.25 * 3,
    personalLabelBn: 'আনুমানিক মোট প্রধান খাবার (বেলা)',
    personalLabelEn: 'Estimated main meals eaten',
  },
  {
    id: 16,
    titleBn: 'ফুসফুসে শ্বাসের অক্সিজেন (ঘনমিটার)',
    titleEn: 'Air inhaled every day',
    bodyBn:
      'স্বাভাবিক বিশ্রামেও একজন মানুষ প্রতিদিন প্রায় ১১,০০০ লিটার (১১ ঘনমিটার) বাতাস শ্বাসের মাধ্যমে গ্রহণ করেন।',
    bodyEn:
      'At rest, an adult breathes in roughly 11,000 liters (11 cubic meters) of air every day.',
    unit: 'count',
    perYearValue: 365.25 * 11,
    personalLabelBn: 'আনুমানিক গৃহীত বাতাস (ঘনমিটার)',
    personalLabelEn: 'Estimated air inhaled (m³)',
  },
  {
    id: 17,
    titleBn: 'প্রায় প্রতিদিন ৭,০০০–১০,০০০ শব্দ বলা',
    titleEn: 'Thousands of words spoken daily',
    bodyBn:
      'একজন সাধারণ মানুষ গড়ে প্রতিদিন প্রায় ১০,০০০–১৬,০০০ শব্দ কথা বলেন—অর্থাৎ প্রতি বছর কয়েক ডজন উপন্যাসের সমান!',
    bodyEn:
      'People speak roughly 12,000 words on an average day—equivalent to dozens of full-length novels every year.',
    unit: 'count',
    perYearValue: 365.25 * 12000,
    personalLabelBn: 'আপনার আনুমানিক বলা শব্দসংখ্যা',
    personalLabelEn: 'Estimated words spoken',
  },
  {
    id: 18,
    titleBn: 'প্রতি বছর দেখা সূর্যোদয় ও সূর্যাস্ত',
    titleEn: 'Sunrises & sunsets experienced',
    bodyBn:
      'প্রতিটি নতুন দিন পৃথিবীর ঘূর্ণনের সাথে আপনাকে একটি করে নতুন সূর্যোদয় ও সূর্যাস্তের সুযোগ দেয়।',
    bodyEn:
      'Every rotation of Earth gifts you one sunrise and one sunset—365 fresh starts each year.',
    unit: 'count',
    perYearValue: 365.25,
    personalLabelBn: 'মোট সূর্যোদয় (আনুমানিক)',
    personalLabelEn: 'Total sunrises experienced',
  },
  {
    id: 19,
    titleBn: 'বই পড়া ও শেখার সময়',
    titleEn: 'Hours spent learning & reading',
    bodyBn:
      'দিনে মাত্র ৩০ মিনিট পড়াশোনা বা নতুন কিছু শেখায় ব্যয় করলে বছরে তা ১৮২ ঘণ্টারও বেশি হয়!',
    bodyEn:
      'Just 30 minutes of daily reading or learning builds over 182 hours of personal growth every year.',
    unit: 'hours',
    perYearValue: 182.5,
    personalLabelBn: 'দিনে ৩০ মিনিট হিসেবে মোট সময়',
    personalLabelEn: 'At 30 min/day equivalent',
  },
  {
    id: 20,
    titleBn: 'প্রতি বছর ~১২টি পূর্ণিমা',
    titleEn: 'Roughly 12 full moons a year',
    bodyBn:
      'চাঁদ প্রতি ২৯.৫৩ দিনে একবার পৃথিবীকে প্রদক্ষিণ করে। তাই প্রতি বছর আকাশে গড়ে ১২ থেকে ১৩টি পূর্ণিমা দেখা যায়।',
    bodyEn:
      'Completing a full lunar cycle every 29.53 days gives Earth 12 to 13 bright full moons every year.',
    unit: 'count',
    perYearValue: 365.25 / 29.5306,
    personalLabelBn: 'আপনার জীবনে পার হওয়া পূর্ণিমা',
    personalLabelEn: 'Full moons in your lifetime',
  },
];

