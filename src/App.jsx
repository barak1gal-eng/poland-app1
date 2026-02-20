import React, { useState, useEffect, useRef, useMemo } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, onSnapshot, doc, writeBatch, updateDoc } from 'firebase/firestore';
import { Clock, MapPin, CalendarDays, List, Edit2, X, Check, ArrowRight, Settings2, ClipboardList, ChevronDown, ChevronUp } from 'lucide-react';

// --- Firebase Initialization ---
const firebaseConfig = {
  apiKey: "AIzaSyAVRkPxJky39EHw5Mp0YjzICeFGpflbF1s",
  authDomain: "poland-trip-2026.firebaseapp.com",
  projectId: "poland-trip-2026",
  storageBucket: "poland-trip-2026.firebasestorage.app",
  messagingSenderId: "395258399931",
  appId: "1:395258399931:web:13a27ca0c013d44c082d9e"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const auth = getAuth(app);
const db = getFirestore(app);
const appId = 'poland-trip-2026';

// --- Default Data ---
const rawScheduleData = [
  { date: '02/03/2026', dayName: 'יום שני', location: 'בנדין ואושוויינצים', events: [
    { start: '08:00', end: '11:30', title: 'התארגנות בשדה התעופה קטוביץ.' },
    { start: '11:30', end: '12:00', title: 'נסיעה לבנדין.' },
    { start: '12:00', end: '13:00', title: 'ביקור בכיכר גיבורי הגטו בבנדין.' },
    { start: '13:00', end: '14:00', title: 'ביקור בבונקר בנדין (בתיאום הזכיין).' },
    { start: '14:00', end: '15:30', title: 'נסיעה לאושוויינצים (כולל הפסקת שירותים וארוחת צהריים).' },
    { start: '15:30', end: '16:00', title: 'ביקור באבן הנגף באושוויינצים (כולל זמן הליכה).' },
    { start: '16:00', end: '16:30', title: 'הליכה רגלית באושוויינצים.' },
    { start: '16:30', end: '17:30', title: 'ביקור בכיכר העיר (הרינק) ואנדרטת בית הכנסת הגדול.' },
    { start: '17:30', end: '19:00', title: 'ביקור בבית הכנסת של אושוויינצים (שיחה עם מנהלי המקום).' },
    { start: '19:00', end: '19:30', title: 'נסיעה למלון.' },
    { start: '19:30', end: '22:00', title: "ארוחת ערב ושיחות סיכום במלון (המפטון אושווינצ'ים)." },
    { start: '22:00', end: '23:59', title: 'כיבוי אורות.' },
  ]},
  { date: '03/03/2026', dayName: 'יום שלישי', location: 'אושוויץ - בירקנאו', events: [
    { start: '06:00', end: '07:30', title: 'השכמה וארוחת בוקר.' },
    { start: '07:30', end: '08:00', title: 'נסיעה למחנה אושוויץ.' },
    { start: '08:00', end: '11:30', title: 'סיור במחנה אושוויץ I (כניסה ב-08:20).' },
    { start: '11:30', end: '12:00', title: 'נסיעה לבירקנאו.' },
    { start: '12:00', end: '12:30', title: 'ארוחת צהריים (בכניסה לבירקנאו).' },
    { start: '12:30', end: '16:00', title: 'סיור מפורט במחנה בירקנאו.' },
    { start: '16:00', end: '16:30', title: "נסיעה לבז'שצה." },
    { start: '16:30', end: '17:30', title: "ביקור בקבר האחים בבז'שצה." },
    { start: '17:30', end: '18:00', title: 'נסיעה חזרה למלון.' },
    { start: '18:00', end: '21:30', title: 'ארוחת ערב ושיחות קבוצתיות.' },
    { start: '21:30', end: '23:59', title: 'כיבוי אורות.' },
  ]},
  { date: '04/03/2026', dayName: 'יום רביעי', location: "לודז' והגעה לורשה", events: [
    { start: '05:30', end: '07:00', title: 'השכמה והתארגנות.' },
    { start: '07:00', end: '10:30', title: "נסיעה ללודז' (כולל הפסקת שירותים)." },
    { start: '10:30', end: '12:00', title: "ביקור בבית הקברות היהודי בלודז'." },
    { start: '12:00', end: '12:30', title: "נסיעה בתוך העיר לודז'." },
    { start: '12:30', end: '13:30', title: 'ביקור בתחנת הרכבת רדגסט.' },
    { start: '13:30', end: '14:00', title: 'נסיעה לפארק הניצולים.' },
    { start: '14:00', end: '15:30', title: 'ביקור בפארק ניצולי השואה (כולל ארוחת צהריים).' },
    { start: '15:30', end: '18:00', title: 'נסיעה לורשה (כולל הפסקת שירותים).' },
    { start: '18:00', end: '21:30', title: 'הגעה למלון בורשה (רגנט / האייט), ארוחת ערב ושיחות.' },
    { start: '21:30', end: '23:59', title: 'כיבוי אורות.' },
  ]},
  { date: '05/03/2026', dayName: 'יום חמישי', location: "טיקוצ'ין, לופוחובה וידוובנה", events: [
    { start: '05:30', end: '07:00', title: 'השכמה וארוחת בוקר.' },
    { start: '07:00', end: '10:00', title: "נסיעה לטיקוצ'ין." },
    { start: '10:00', end: '10:30', title: "סיור בכיכר העיר טיקוצ'ין." },
    { start: '10:30', end: '11:30', title: "ביקור בבית הכנסת בטיקוצ'ין (כניסה ב-11:00)." },
    { start: '11:30', end: '12:00', title: 'נסיעה ליער לופוחובה.' },
    { start: '12:00', end: '13:00', title: 'ביקור ביער לופוחובה (בורות הירי).' },
    { start: '13:00', end: '14:00', title: 'נסיעה לידוובנה.' },
    { start: '14:00', end: '15:00', title: 'ביקור באסם בידוובנה.' },
    { start: '15:00', end: '18:00', title: 'נסיעה חזרה לכיוון ורשה.' },
    { start: '18:00', end: '19:00', title: 'ביקור בחוות ההכשרה בגרוכוב.' },
    { start: '19:00', end: '19:30', title: 'נסיעה למלון.' },
    { start: '19:30', end: '21:30', title: 'ארוחת ערב ושיחות סיכום יום.' },
    { start: '21:30', end: '23:59', title: 'כיבוי אורות.' },
  ]},
  { date: '06/03/2026', dayName: 'יום שישי', location: 'מיידאנק ולובלין', events: [
    { start: '06:00', end: '07:30', title: 'השכמה וארוחת בוקר.' },
    { start: '07:30', end: '10:30', title: 'נסיעה למיידאנק.' },
    { start: '10:30', end: '14:00', title: 'סיור במחנה מיידאנק (כולל טקס משלחתי).' },
    { start: '14:00', end: '14:30', title: 'נסיעה ללובלין.' },
    { start: '14:30', end: '15:30', title: 'ביקור בישיבת חכמי לובלין (כולל ארוחת צהריים).' },
    { start: '15:30', end: '18:30', title: 'נסיעה חזרה לורשה (כניסת שבת: 17:06).' },
    { start: '18:30', end: '22:00', title: 'קבלת שבת, ארוחת ערב ושיחות ערב במלון.' },
    { start: '22:00', end: '23:59', title: 'כיבוי אורות.' },
  ]},
  { date: '07/03/2026', dayName: 'יום שבת', location: 'ורשה', events: [
    { start: '06:30', end: '08:00', title: 'השכמה וארוחת בוקר.' },
    { start: '08:00', end: '08:30', title: 'נסיעה בתוך ורשה.' },
    { start: '08:30', end: '09:00', title: 'ביקור בשרידי חומת הגטו (רחוב זלוטה).' },
    { start: '09:00', end: '09:30', title: 'נסיעה לאנדרטת קורצאק.' },
    { start: '09:30', end: '10:30', title: 'ביקור באנדרטה לזכר יאנוש קורצאק.' },
    { start: '10:30', end: '11:00', title: 'נסיעה לכיכר גז\'יבובסקה.' },
    { start: '11:00', end: '11:30', title: 'ביקור בכיכר גז\'יבובסקה.' },
    { start: '11:30', end: '12:00', title: 'נסיעה לגן קרשינסקי.' },
    { start: '12:00', end: '13:30', title: 'ביקור בגן קרשינסקי.' },
    { start: '13:30', end: '14:00', title: 'נסיעה לגן החיות.' },
    { start: '14:00', end: '16:00', title: 'ביקור בוילה של ז\'בינסקי בגן החיות (כולל ארוחת צהריים).' },
    { start: '16:00', end: '16:30', title: 'נסיעה למילה 18.' },
    { start: '16:30', end: '17:00', title: 'ביקור בבונקר של אנילביץ\' (מילה 18).' },
    { start: '17:00', end: '18:30', title: 'ביקור באנדרטת רפפורט ורחבת המוזיאון.' },
    { start: '18:30', end: '19:00', title: 'נסיעה למלון.' },
    { start: '19:00', end: '22:00', title: 'ארוחת ערב ושיחות סיכום.' },
    { start: '22:00', end: '23:59', title: 'כיבוי אורות.' },
  ]},
  { date: '08/03/2026', dayName: 'יום ראשון', location: 'טרבלינקה וסיום', events: [
    { start: '05:30', end: '07:00', title: 'השכמה ופינוי חדרים.' },
    { start: '07:00', end: '09:00', title: 'נסיעה לטרבלינקה.' },
    { start: '09:00', end: '11:30', title: 'ביקור באתר ההשמדה טרבלינקה (כולל טקס סיום).' },
    { start: '11:30', end: '13:30', title: 'נסיעה לורשה (כולל ארוחת צהריים).' },
    { start: '13:30', end: '15:00', title: 'ביקור בבית הקברות היהודי אוקופובה.' },
    { start: '15:00', end: '18:00', title: 'ביקור במוזיאון פולין (POLIN).' },
    { start: '18:00', end: '18:30', title: 'נסיעה לשדה התעופה בוורשה.' },
    { start: '18:30', end: '21:30', title: 'תהליך צ\'ק-אין וביטחון לקראת טיסת חזור (21:40).' },
    { start: '21:30', end: '23:59', title: 'טיסה חזרה.' },
  ]}
];

// Briefings data
const briefingsData = [
  {
    title: "תדריך במטוס:",
    items: ["יושבים במקום שלהם בכרטיס", "מתיישבים כמה שיותר מהר", "מקשיבים להוראות", "מתנהגים בצורה מכובדת"]
  },
  {
    title: "לפני נחיתה לחניכים:",
    items: ["להוריד חולצת תנועה", "יורדים בטמפרטורה קרה, בשדה יהיה חם - אבל להחליף כבר בגדים", "לוודא את הדרכון, התיק והמעיל שלכם", "לחפש בכיס של המטוס", "לרדת בצורה מסודרת", "להתאסף ביציאה מהמטוס ליד המדריך", "כללי נימוס באירופה – הכל מצולם", "לא לוקחים עגלות למזוודות", "הולכים לשירותים פעמיים לפחות", "לא עוצרים לקנות כלום"]
  },
  {
    title: "תדריך כניסה למלון:",
    items: ["יורדים רק לאחר אישור", "כל חניך לוקח מים מהאוטובוס", "מניחים מזוודות במקום ייעודי", "נכנסים ישירות לחדר אוכל", "לא עולים לחדרים לפני האוכל", "חלוקת מפתחות בחדר אוכל", "עישון רק אחרי האוכל עם מדריך"]
  },
  {
    title: "תדריך ערב לחניכים",
    items: ["חזרה על הלו\"ז", "רופא בחדרו בזוגות", "עדכון מספרי חדרים", "נוהל חירום", "כיבוי אורות - כולם בחדרים", "נעילת דלתות וחלונות", "אין יציאה מהמלון"]
  },
  {
    title: "בדרך לשדה",
    items: ["היצמדות למדריך", "איסוף זלוטי לקרן דורות", "סריקת אוטובוס", "הצגת דרכונים בירידה", "בדיקות ביטחוניות", "הליכה ישירה לגייט"]
  }
];

const toSortableDate = (ddmmyyyy) => {
  const [d, m, y] = ddmmyyyy.split('/');
  return `${y}-${m}-${d}`;
};

export default function App() {
  // Styles Injection for Tailwind
  useEffect(() => {
    if (!document.getElementById('tailwind-script')) {
      const script = document.createElement('script');
      script.id = 'tailwind-script';
      script.src = 'https://cdn.tailwindcss.com';
      document.head.appendChild(script);
    }
  }, []);

  const [user, setUser] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('dashboard');
  const [editingEvent, setEditingEvent] = useState(null);
  const [openBriefingIndex, setOpenBriefingIndex] = useState(null);
  const [simulatedTimeStr, setSimulatedTimeStr] = useState('2026-03-02 12:15');
  const [useRealTime, setUseRealTime] = useState(false);
  const [currentTimeStr, setCurrentTimeStr] = useState('');
  
  const hasInitializedDb = useRef(false);

  // Authentication
  useEffect(() => {
    signInAnonymously(auth).catch(err => console.error("Auth Failure:", err));
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  // Database Sync
  useEffect(() => {
    if (!user) return;
    const colRef = collection(db, 'artifacts', appId, 'public', 'data', 'poland_schedule');
    const unsubscribe = onSnapshot(colRef, (snapshot) => {
      if (snapshot.empty && !hasInitializedDb.current) {
        hasInitializedDb.current = true;
        const batch = writeBatch(db);
        rawScheduleData.forEach((dayInfo) => {
          const dateStr = toSortableDate(dayInfo.date);
          dayInfo.events.forEach((ev) => {
            const newDocRef = doc(colRef);
            batch.set(newDocRef, {
              dateOriginal: dayInfo.date, dateStr, dayName: dayInfo.dayName,
              location: dayInfo.location, startTime: ev.start, endTime: ev.end,
              title: ev.title, sortKey: `${dateStr} ${ev.start}`
            });
          });
        });
        batch.commit().catch(err => console.error("Database Init Error:", err));
      } else {
        const eventsData = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        eventsData.sort((a, b) => a.sortKey.localeCompare(b.sortKey));
        setEvents(eventsData);
        setLoading(false);
      }
    }, (err) => {
      console.error("Firestore Snapshot Error:", err);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  // Clock
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const timeStr = useRealTime 
        ? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
        : simulatedTimeStr;
      setCurrentTimeStr(timeStr);
    }, 1000);
    return () => clearInterval(timer);
  }, [useRealTime, simulatedTimeStr]);

  // FIXED useMemo logic for currentEvent and nextEvent
  const { currentEvent, nextEvent } = useMemo(() => {
    if (!events.length || !currentTimeStr) return { currentEvent: null, nextEvent: null };
    let current = null; 
    let next = null;
    for (let i = 0; i < events.length; i++) {
      const ev = events[i];
      const startKey = `${ev.dateStr} ${ev.startTime}`;
      const endKey = `${ev.dateStr} ${ev.endTime}`;
      if (currentTimeStr >= startKey && currentTimeStr < endKey) {
        current = ev; 
        next = events[i+1] || null; 
        break;
      } else if (currentTimeStr < startKey) {
        next = ev; 
        break;
      }
    }
    return { currentEvent: current, nextEvent: next };
  }, [events, currentTimeStr]);

  const groupedEvents = useMemo(() => {
    const groups = {};
    events.forEach(ev => {
      if (!groups[ev.dateStr]) groups[ev.dateStr] = { dateOriginal: ev.dateOriginal, dayName: ev.dayName, location: ev.location, events: [] };
      groups[ev.dateStr].events.push(ev);
    });
    return Object.values(groups);
  }, [events]);

  const handleSaveEdit = async (updatedEvent) => {
    const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'poland_schedule', updatedEvent.id);
    await updateDoc(docRef, { ...updatedEvent, sortKey: `${updatedEvent.dateStr} ${updatedEvent.startTime}` });
    setEditingEvent(null);
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
      <p className="text-slate-600 font-medium">מתחבר למסד הנתונים...</p>
    </div>
  );

  return (
    <div dir="rtl" className="min-h-screen bg-slate-100 font-sans pb-24 text-slate-800">
      <header className="bg-blue-700 text-white shadow-md sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex justify-between items-center">
          <div><h1 className="text-xl font-bold flex items-center gap-2"><MapPin className="w-6 h-6" />מסע פולין 2026</h1><p className="text-blue-200 text-xs">אפליקציית סגל ההדרכה</p></div>
          <div className="flex bg-blue-800 rounded-lg p-1">
            <button onClick={() => setView('dashboard')} className={`p-2 rounded-md transition-all ${view === 'dashboard' ? 'bg-white text-blue-800 shadow' : 'text-blue-100 hover:bg-blue-600'}`}><Clock className="w-5 h-5" /></button>
            <button onClick={() => setView('schedule')} className={`p-2 rounded-md transition-all ${view === 'schedule' ? 'bg-white text-blue-800 shadow' : 'text-blue-100 hover:bg-blue-600'}`}><List className="w-5 h-5" /></button>
            <button onClick={() => setView('briefings')} className={`p-2 rounded-md transition-all ${view === 'briefings' ? 'bg-white text-blue-800 shadow' : 'text-blue-100 hover:bg-blue-600'}`}><ClipboardList className="w-5 h-5" /></button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6">
        {view === 'dashboard' && (
          <div className="space-y-6">
            <section><h2 className="text-sm font-semibold text-slate-500 mb-3 flex items-center gap-2">מתקיים כעת</h2>
              <div className="bg-white rounded-2xl shadow-sm border border-blue-100 p-6 overflow-hidden relative">
                <div className="absolute top-0 right-0 w-1.5 h-full bg-green-500"></div>
                {currentEvent ? (
                  <div>
                    <div className="flex justify-between mb-4"><span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-bold rounded-full">{currentEvent.startTime} - {currentEvent.endTime}</span><button onClick={() => setEditingEvent(currentEvent)} className="p-2 text-slate-300 hover:text-blue-600"><Edit2 className="w-5 h-5" /></button></div>
                    <h3 className="text-2xl font-bold text-slate-800 mb-2">{currentEvent.title}</h3>
                    <p className="text-slate-500 flex items-center gap-1.5 text-sm"><MapPin className="w-4 h-4" />{currentEvent.location} • {currentEvent.dayName}</p>
                  </div>
                ) : <div className="text-center py-8 text-slate-400">אין פעילות מוגדרת כרגע</div>}
              </div>
            </section>
            <section><h2 className="text-sm font-semibold text-slate-500 mb-3">הדבר הבא</h2>
              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 shadow-sm">
                {nextEvent ? (
                  <div className="flex gap-4 items-center">
                    <div className="bg-blue-100 text-blue-800 font-bold px-3 py-2 rounded-xl text-center min-w-[70px]">
                      <div className="text-[10px] opacity-60 font-normal">{nextEvent.dateOriginal.split('/')[0]}/{nextEvent.dateOriginal.split('/')[1]}</div>
                      {nextEvent.startTime}
                    </div>
                    <div className="flex-1 min-w-0"><h4 className="font-bold text-slate-800 truncate">{nextEvent.title}</h4><p className="text-xs text-slate-500 truncate">{nextEvent.location}</p></div>
                    <button onClick={() => setEditingEvent(nextEvent)} className="p-2 text-slate-300 hover:text-blue-600"><Edit2 className="w-5 h-5" /></button>
                  </div>
                ) : <p className="text-slate-400 text-center py-4">אין פעילויות נוספות בלו"ז</p>}
              </div>
            </section>
          </div>
        )}

        {view === 'schedule' && groupedEvents.map((group, gIdx) => (
          <div key={gIdx} className="mb-8 last:mb-0">
            <div className="sticky top-20 bg-slate-100/95 backdrop-blur py-3 border-b border-slate-200 mb-4 z-[5]">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 leading-none">
                <CalendarDays className="w-5 h-5 text-blue-600" />
                {group.dayName}
                <span className="text-slate-400 font-normal text-sm mr-auto">{group.dateOriginal}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">{group.location}</p>
            </div>
            <div className="space-y-2.5">
              {group.events.map((ev) => (
                <div key={ev.id} className="flex gap-4 p-4 bg-white rounded-2xl border border-slate-100 hover:border-blue-200 transition-all shadow-sm">
                  <div className="w-14 shrink-0 text-center flex flex-col justify-center border-l border-slate-100 ml-1"><div className="text-sm font-bold text-blue-700">{ev.startTime}</div><div className="text-[10px] text-slate-400">{ev.endTime}</div></div>
                  <div className="flex-1 font-medium text-slate-800 leading-snug self-center">{ev.title}</div>
                  <button onClick={() => setEditingEvent(ev)} className="p-1 text-slate-200 hover:text-blue-500 self-center"><Edit2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>
        ))}

        {view === 'briefings' && briefingsData.map((b, idx) => (
          <div key={idx} className="bg-white border border-slate-200 rounded-2xl mb-3 overflow-hidden shadow-sm transition-all">
            <button onClick={() => setOpenBriefingIndex(openBriefingIndex === idx ? null : idx)} className="w-full flex items-center justify-between p-4 bg-slate-50/50 hover:bg-slate-100 transition-colors">
              <h3 className="font-bold text-slate-800 text-right">{b.title}</h3>
              {openBriefingIndex === idx ? <ChevronUp className="w-5 h-5 text-blue-600" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
            </button>
            {openBriefingIndex === idx && (
              <div className="p-5 bg-white border-t border-slate-100 animate-in fade-in slide-in-from-top-2 duration-200">
                <ul className="list-disc pr-5 space-y-3 text-slate-700">{b.items.map((item, i) => <li key={i} className="leading-relaxed">{item}</li>)}</ul>
              </div>
            )}
          </div>
        ))}
      </main>

      {editingEvent && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.target); handleSaveEdit({ ...editingEvent, title: fd.get('title').toString(), startTime: fd.get('start').toString(), endTime: fd.get('end').toString() }); }} className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-5">
            <div className="flex justify-between items-center"><h3 className="font-bold text-xl">עריכת משבצת לו"ז</h3><button type="button" onClick={() => setEditingEvent(null)} className="p-2 -m-2 text-slate-400"><X className="w-6 h-6" /></button></div>
            <div className="space-y-4">
              <div><label className="block text-xs font-bold text-slate-400 mb-1 mr-1">תיאור הפעילות</label><textarea name="title" defaultValue={editingEvent.title} required rows={3} className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:border-blue-500 transition-colors resize-none" /></div>
              <div className="flex gap-4"><div className="flex-1"><label className="block text-xs font-bold text-slate-400 mb-1 mr-1">התחלה</label><input type="time" name="start" defaultValue={editingEvent.startTime} required className="w-full p-3 border border-slate-200 rounded-xl focus:border-blue-500 outline-none" /></div><div className="flex-1"><label className="block text-xs font-bold text-slate-400 mb-1 mr-1">סיום</label><input type="time" name="end" defaultValue={editingEvent.endTime} required className="w-full p-3 border border-slate-200 rounded-xl focus:border-blue-500 outline-none" /></div></div>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="flex-1 bg-blue-600 text-white py-3.5 rounded-xl font-bold hover:bg-blue-700 active:scale-95 transition-all flex items-center justify-center gap-2"><Check className="w-5 h-5" /> שמירה</button>
              <button type="button" onClick={() => setEditingEvent(null)} className="flex-1 bg-slate-100 text-slate-600 py-3.5 rounded-xl font-bold hover:bg-slate-200 transition-all">ביטול</button>
            </div>
          </form>
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 bg-slate-800 text-slate-300 text-[10px] p-2 flex justify-between items-center z-40 border-t border-white/10 backdrop-blur">
        <div className="flex gap-3 pr-2"><span>זמן מערכת: <b className="text-blue-400">{currentTimeStr}</b></span><label className="flex items-center gap-1 cursor-pointer"><input type="checkbox" checked={useRealTime} onChange={(e) => setUseRealTime(e.target.checked)} />זמן אמת</label></div>
        {!useRealTime && (
          <div className="flex gap-1 pl-2">
            <button onClick={() => setSimulatedTimeStr('2026-03-02 12:15')} className="bg-slate-700 px-2 py-0.5 rounded">יום 1</button>
            <button onClick={() => setSimulatedTimeStr('2026-03-05 10:15')} className="bg-slate-700 px-2 py-0.5 rounded">יום 4</button>
          </div>
        )}
      </div>
    </div>
  );
}