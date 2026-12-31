import { useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Pencil,
  Plus,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import { Lang, RelationType, SavedBirthday } from '../types';
import { calculateAge, getTodayDate, toDateInputValue } from '../utils/ageCalc';
import {
  formatDMYHyphen,
  getOrdinalSuffix,
  RELATION_LABELS,
  t,
  toLocalDigits,
} from '../utils/i18n';
import { copyToClipboard } from '../utils/shareCard';
import { DateSelectorBar } from './DateSelectorBar';

interface SavedBirthdaysViewProps {
  lang: Lang;
  birthdays: SavedBirthday[];
  onAdd: (entry: Omit<SavedBirthday, 'id' | 'createdAt'>) => void;
  onUpdate: (id: string, entry: Omit<SavedBirthday, 'id' | 'createdAt'>) => void;
  onDelete: (id: string) => void;
  onImport: (entries: SavedBirthday[]) => void;
  onOpenInCalculator: (entry: SavedBirthday) => void;
  onNotify: (msg: string) => void;
}

type SortKey = 'name' | 'upcoming' | 'age';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function SavedBirthdaysView({
  lang,
  birthdays,
  onAdd,
  onUpdate,
  onDelete,
  onImport,
  onOpenInCalculator,
  onNotify,
}: SavedBirthdaysViewProps) {
  const [sortBy, setSortBy] = useState<SortKey>('upcoming');
  const [sortAsc, setSortAsc] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [relation, setRelation] = useState<RelationType>('family');
  const [description, setDescription] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const todayStr = toDateInputValue(getTodayDate());

  const handleExportBackup = () => {
    if (birthdays.length === 0) return;
    const blob = new Blob([JSON.stringify(birthdays, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `my-dates-backup-${todayStr}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    onNotify(t(lang, 'ব্যাকআপ ফাইল ডাউনলোড হয়েছে', 'Backup downloaded'));
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) throw new Error('Invalid');
      onImport(parsed as SavedBirthday[]);
    } catch {
      onNotify(t(lang, 'সঠিক ব্যাকআপ ফাইল নির্বাচন করুন', 'Invalid backup file'));
    }
  };

  const handleSortClick = (key: SortKey) => {
    if (sortBy === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortBy(key);
      setSortAsc(true);
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setName('');
    setDob('1995-01-01');
    setRelation('family');
    setDescription('');
    setModalOpen(true);
  };

  const openEditModal = (entry: SavedBirthday) => {
    setEditingId(entry.id);
    setName(entry.name);
    setDob(entry.dob);
    setRelation(entry.relation);
    setDescription(entry.description || '');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName || !dob) {
      onNotify(t(lang, 'নাম ও জন্ম তারিখ উভয়ই দিন', 'Enter both name and date of birth'));
      return;
    }
    if (dob > todayStr) {
      onNotify(
        t(lang, 'জন্ম তারিখ ভবিষ্যতের হতে পারে না', 'Date of birth cannot be in the future')
      );
      return;
    }
    const payload = {
      name: cleanName,
      dob,
      relation,
      description: description.trim() || undefined,
    };
    if (editingId) {
      onUpdate(editingId, payload);
    } else {
      onAdd(payload);
    }
    setModalOpen(false);
  };

  const handleCopyWish = async (entry: SavedBirthday, turningAge: number) => {
    const msg =
      lang === 'bn'
        ? `শুভ জন্মদিন ${entry.name}! তোমার ${toLocalDigits(
            turningAge,
            'bn'
          )}তম জন্মদিনে অনেক অনেক শুভেচ্ছা ও ভালোবাসা। সুস্থ ও সুন্দর জীবন কামনা করি!`
        : `Happy ${getOrdinalSuffix(turningAge)} Birthday, ${entry.name}! Wishing you health, joy, and a wonderful year ahead.`;
    const ok = await copyToClipboard(msg);
    if (ok) {
      onNotify(t(lang, 'জন্মদিনের শুভেচ্ছা কপি হয়েছে', 'Birthday wish copied'));
    }
  };

  const enriched = useMemo(() => {
    const dir = sortAsc ? 1 : -1;
    return birthdays
      .map((entry) => ({
        entry,
        calc: calculateAge(entry.dob, todayStr),
      }))
      .sort((a, b) => {
        if (sortBy === 'name') {
          return a.entry.name.localeCompare(b.entry.name) * dir;
        }
        if (sortBy === 'age') {
          return ((a.calc?.totalDays ?? 0) - (b.calc?.totalDays ?? 0)) * dir;
        }
        return (
          ((a.calc?.nextBirthday.daysRemaining ?? 999) -
            (b.calc?.nextBirthday.daysRemaining ?? 999)) *
          dir
        );
      });
  }, [birthdays, sortBy, sortAsc, todayStr]);

  const sortOptions: Array<{ key: SortKey; bn: string; en: string }> = [
    { key: 'name', bn: 'নাম', en: 'Name' },
    { key: 'upcoming', bn: 'আসন্ন', en: 'Upcoming' },
    { key: 'age', bn: 'বয়স', en: 'Age' },
  ];

  return (
    <div className="animate-panel pb-20">
      {/* Navy Sort Bar matching Screenshot 1 (right phone) */}
      <div className="bg-navy-800 -mx-4 px-4 sm:mx-0 sm:px-6 sm:rounded-b-2xl shadow-sm">
        <div className="max-w-3xl mx-auto grid grid-cols-3 h-12 items-center">
          {sortOptions.map((opt) => {
            const isActive = sortBy === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => handleSortClick(opt.key)}
                className={`h-full inline-flex items-center justify-center gap-1 text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'text-white'
                    : 'text-sky-200/80 hover:text-white'
                }`}
              >
                <span>{lang === 'bn' ? opt.bn : opt.en}</span>
                {isActive &&
                  (sortAsc ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  ))}
              </button>
            );
          })}
        </div>
      </div>

      {/* Saved Date Cards */}
      <div className="max-w-4xl mx-auto mt-4">
        {/* Quiet Backup / Restore toolbar */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <span className="text-xs text-slate-500 tabular-nums">
            {t(
              lang,
              `সংরক্ষিত: ${toLocalDigits(birthdays.length, 'bn')} জন`,
              `${birthdays.length} saved`
            )}
          </span>
          <div className="flex items-center gap-2">
            {birthdays.length > 0 && (
              <button
                type="button"
                onClick={handleExportBackup}
                className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-navy-800" />
                {t(lang, 'ব্যাকআপ', 'Export')}
              </button>
            )}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-navy-800" />
              {t(lang, 'রিস্টোর', 'Import')}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>

        {birthdays.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center shadow-sm border border-slate-200/70">
            <div className="w-16 h-16 rounded-full bg-navy-800/10 text-navy-800 flex items-center justify-center mx-auto mb-4">
              <User className="w-8 h-8" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900">
              {t(lang, 'এখনো কোনো তারিখ সংরক্ষিত নেই', 'No saved dates yet')}
            </h2>
            <p className="text-sm text-slate-500 mt-1.5 max-w-sm mx-auto">
              {t(
                lang,
                'নিচের (+) বাটনে ট্যাপ করে পরিবার, বন্ধু বা বিখ্যাত ব্যক্তিদের জন্মদিন যোগ করুন।',
                'Tap the + button below to add family, friends, or save celebrities from the Famous tab.'
              )}
            </p>
            <button
              type="button"
              onClick={openAddModal}
              className="mt-5 min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-navy-800 text-white text-sm font-semibold hover:bg-navy-900 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {t(lang, 'নতুন তারিখ যোগ করুন', 'Add Birthday')}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {enriched.map(({ entry, calc }) => {
              const yearsOld = calc?.ymd.years ?? 0;
              const nextM = calc?.nextBirthday.monthsRemaining ?? 0;
              const nextD = calc?.nextBirthday.daysAfterMonths ?? 0;
              const isToday = calc?.nextBirthday.isToday ?? false;
              const turningAge = calc?.nextBirthday.turningAge ?? 0;

              return (
                <article
                  key={entry.id}
                  onClick={() => onOpenInCalculator(entry)}
                  className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-200/70 hover:border-navy-600/40 transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-4">
                    {/* Circular Avatar matching screenshot */}
                    <div
                      className={`w-13 h-13 sm:w-14 sm:h-14 rounded-full shrink-0 flex items-center justify-center font-bold text-lg ${
                        entry.relation === 'famous'
                          ? 'bg-sky-100 text-navy-900'
                          : 'bg-navy-800 text-white'
                      }`}
                    >
                      {entry.relation === 'famous' ? (
                        getInitials(entry.name)
                      ) : (
                        <User className="w-7 h-7" strokeWidth={2} />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="text-xs text-slate-500 tabular-nums">
                        {t(
                          lang,
                          `${toLocalDigits(yearsOld, 'bn')} বছর বয়স`,
                          `${yearsOld} years old`
                        )}
                        {' · '}
                        {RELATION_LABELS[entry.relation][lang]}
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-0.5 leading-snug">
                        {entry.name}
                        {entry.description && (
                          <span className="font-normal text-slate-700">
                            , {entry.description}
                          </span>
                        )}
                      </h3>

                      <div className="mt-1.5 text-xs sm:text-sm text-slate-600 space-y-0.5 tabular-nums">
                        <div>
                          {t(lang, 'জন্মদিন:', 'Birthday:')}{' '}
                          <span className="font-medium text-slate-800">
                            {formatDMYHyphen(entry.dob, lang)}
                          </span>
                        </div>
                        <div className={isToday ? 'text-navy-800 font-semibold' : ''}>
                          {t(lang, 'পরবর্তী জন্মদিন:', 'Next Birthday:')}{' '}
                          {isToday
                            ? t(lang, 'আজই!', 'Today!')
                            : lang === 'bn'
                            ? `${toLocalDigits(nextM, 'bn')} মাস ${toLocalDigits(
                                nextD,
                                'bn'
                              )} দিন`
                            : `${nextM} months ${nextD} days`}
                        </div>
                      </div>
                    </div>

                    {/* Quick actions (stop card click) */}
                    <div
                      className="flex flex-col sm:flex-row items-center gap-1 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => handleCopyWish(entry, turningAge)}
                        title={t(lang, 'শুভেচ্ছা কপি', 'Copy birthday wish')}
                        aria-label={t(lang, 'শুভেচ্ছা কপি', 'Copy birthday wish')}
                        className="w-9 h-9 inline-flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-navy-900 transition-colors cursor-pointer"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(entry)}
                        title={t(lang, 'সম্পাদনা', 'Edit')}
                        aria-label={t(lang, 'সম্পাদনা', 'Edit')}
                        className="w-9 h-9 inline-flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-navy-900 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(entry.id)}
                        title={t(lang, 'মুছুন', 'Delete')}
                        aria-label={t(lang, 'মুছুন', 'Delete')}
                        className="w-9 h-9 inline-flex items-center justify-center rounded-full text-slate-400 hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Deep Navy (+) Button matching Screenshot 1 */}
      <button
        type="button"
        onClick={openAddModal}
        aria-label={t(lang, 'নতুন জন্মদিন যোগ করুন', 'Add new birthday')}
        className="fixed bottom-20 md:bottom-8 right-5 md:right-8 z-30 w-14 h-14 rounded-full bg-navy-800 hover:bg-navy-900 text-white shadow-lg flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
      >
        <Plus className="w-7 h-7" strokeWidth={2.5} />
      </button>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl w-full max-w-md p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-navy-900">
                {editingId
                  ? t(lang, 'জন্মদিন সম্পাদনা করুন', 'Edit birthday')
                  : t(lang, 'নতুন জন্মদিন যোগ করুন', 'Add a birthday')}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label={t(lang, 'বন্ধ করুন', 'Close')}
                className="w-9 h-9 inline-flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="modal-bday-name" className="block text-sm font-medium text-slate-700 mb-1.5">
                  {t(lang, 'নাম', 'Name')}
                </label>
                <input
                  id="modal-bday-name"
                  type="text"
                  required
                  maxLength={50}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t(lang, 'যেমন: আব্বু, তানভীর', 'e.g. Tanvir, Mom')}
                  className="w-full min-h-[46px] px-4 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy-600/30 focus:border-navy-800"
                />
              </div>

              <DateSelectorBar
                idPrefix="modal-bday-dob"
                lang={lang}
                label={t(lang, 'জন্ম তারিখ', 'Date of birth')}
                value={dob}
                onChange={setDob}
                minYear={1800}
                maxYear={Number(todayStr.slice(0, 4))}
                variant="field"
                showWeekday
              />

              <div>
                <label htmlFor="modal-bday-desc" className="block text-sm font-medium text-slate-700 mb-1.5">
                  {t(lang, 'নোট / পরিচয় (ঐচ্ছিক)', 'Short note (optional)')}
                </label>
                <input
                  id="modal-bday-desc"
                  type="text"
                  maxLength={80}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t(lang, 'যেমন: স্কুল বন্ধু বা ছোট ভাই', 'e.g. College friend')}
                  className="w-full min-h-[46px] px-4 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy-600/30 focus:border-navy-800"
                />
              </div>

              <div>
                <span className="block text-sm font-medium text-slate-700 mb-1.5">
                  {t(lang, 'ধরন', 'Category')}
                </span>
                <div className="flex flex-wrap gap-2">
                  {(['family', 'friend', 'colleague', 'other'] as RelationType[]).map((rel) => (
                    <button
                      key={rel}
                      type="button"
                      onClick={() => setRelation(rel)}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                        relation === rel
                          ? 'bg-navy-800 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {RELATION_LABELS[rel][lang]}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] mt-2 rounded-xl bg-navy-800 text-white text-sm font-semibold hover:bg-navy-900 transition-colors cursor-pointer"
              >
                {editingId
                  ? t(lang, 'পরিবর্তন সেভ করুন', 'Update Birthday')
                  : t(lang, 'সংরক্ষণ করুন', 'Save Birthday')}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
