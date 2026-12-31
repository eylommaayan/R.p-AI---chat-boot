import React from 'react'
import './ChatBotStart.css'

// מסך הפתיחה מציג הסבר קצר על מבנה הפרויקט ועל הדרך שבה הודעה מגיעה ל־AI.
const ChatBotStart = ({ onStartChat }) => {
  return (
    <main className="start-page" dir="rtl">
      <section className="lesson-card">
        <p className="eyebrow">מדריך קצר לפרויקט</p>
        <h1>איך בנינו צ׳אט AI ב־React?</h1>
        <p className="lesson-intro">
          הפרויקט מחולק לרכיבים. כל רכיב אחראי לחלק אחר בממשק, ו־React מעדכן את המסך כשהנתונים משתנים.
        </p>

        <div className="lesson-grid">
          <article className="lesson-item">
            <h2>App.jsx — ניהול האפליקציה</h2>
            <p><code>useState</code> שומר את מצב המסך, רשימת השיחות והשיחה הפעילה.</p>
            <p><code>useEffect</code> טוען שיחות מ־<code>localStorage</code> בפתיחת האתר.</p>
            <p><code>createNewChat</code> יוצר שיחה עם מזהה ייחודי, שומר אותה ומסמן אותה כפעילה.</p>
          </article>
          <article className="lesson-item">
            <h2>ChatBotStart.jsx — מסך פתיחה</h2>
            <p>הרכיב מקבל את <code>onStartChat</code> בתור prop ומפעיל אותו בלחיצה על הכפתור.</p>
            <p>כך רכיב קטן מציג מסך, ואילו <code>App</code> מחליט מה קורה אחר כך.</p>
          </article>
          <article className="lesson-item">
            <h2>ChatBotApp.jsx — ניהול הצ׳אט</h2>
            <p><code>useState</code> שומר את הטקסט, ההודעות, מצב ההקלדה ותצוגת רשימת השיחות.</p>
            <p><code>useRef</code> מצביע לסוף ההודעות כדי לגלול אליו כשמגיעה הודעה חדשה.</p>
            <p><code>handleDeleteChat</code> מסיר שיחה, ו־<code>handleSelectChat</code> מחליף את השיחה הפעילה.</p>
          </article>
          <article className="lesson-item">
            <h2>איך הוספנו AI?</h2>
            <p><code>sendMessage</code> בודקת שיש טקסט, מוסיפה את הודעת המשתמש ושומרת אותה.</p>
            <p>חיבור Gemini עדיין לא מומש. כדי לקבל תשובות צריך להוסיף endpoint בשרת ולקרוא לו מתוך React.</p>
            <p>שלבי ההמשך, כולל שימוש בתוכן More-Ways ושמירת מפתח API בסוד, מופיעים ב־README.</p>
          </article>
        </div>

        <button className="start-page-btn" onClick={onStartChat}>מתחילים לשוחח</button>
      </section>
    </main>
  )
}

export default ChatBotStart
