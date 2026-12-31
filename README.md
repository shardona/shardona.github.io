# לוח דיגיטלי, מלון שרדונה

המערכת המלאה, עם ששת הרקעים והלוגו של המלון. נפרדת לגמרי מהמערכת של בית הכנסת: מאגר, Firebase, כתובת, מפתחות וקודים משלה.

## הפעלה
1. **Firebase**: ב־console.firebase.google.com פותחים פרויקט חדש למלון.
   - Firestore Database: יוצרים מסד נתונים (production, אזור באירופה).
   - Authentication: מפעילים Google וגם Anonymous. ב־Authorized domains מוסיפים `shardona.github.io`.
   - Project settings, אפליקציית Web: מעתיקים את ההגדרות לקובץ `config.json`: `{"apiKey":"…","authDomain":"…","projectId":"…","appId":"…"}`.
   - Rules: מדביקים את `makor/cloud/firestore.rules` ומפרסמים.
2. **`zehut.json`**: ב־`PROJECT` כותבים את מזהה הפרויקט האמיתי. `REPO` ו־`DOMAIN` לפי המאגר והכתובת.
3. **GitHub**: המאגר `shardona/shardona.github.io`. ב־Settings, Pages בוחרים Source: GitHub Actions. כל שינוי נבנה ועולה לבד.
4. **כניסה ראשונה** לאתר עם חשבון Google קובעת מי המנהל וטוענת את לוח הפתיחה.
5. **המסך**: הגדרות, חיבור המסך.
6. **מיילים (לא חובה)**: בסודות של המאגר `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `MAIL_KEY`.

## כתובות
`/` ניהול, `/1/` המסך, `/2/` עוזר, `/3/` דף לאורחים, `/4/` הוספת רקעים ופונטים.

## מה נוסף למלון
שש ערכות עיצוב (`st:4` ב־`srcw.html`), שעת סיום ושורת פירוט לכל זמן, מסך "פעילויות המלון" שמופיע לבד כשכותבים פעילויות, תמיכה בכתובת בתוך תת־תיקייה (`makor/cloud/base.py`), ואחסון נפרד בדפדפן.
הזמנים ששלח המלון לשבת פרשת שמות שמורים כלוח חד־פעמי. בשבתות הבאות הדלקת הנרות וצאת השבת מחושבות.

## בדיקה
`bash bniya.sh test` ואז `cd bniya/cloud && python3 malon.py`. שאר הקבצים ב־`makor/bdikot` הם בדיקות של המערכת הקודמת.

## רקעים מצילומי המלון
עשרה עיצובים מוכנים (`pk_*.jpg`), וכלי "שילוב תמונות לרקע" בהגדרות, עיצוב ורקע. הסידורים ב־`makor/sign/kolaz.js`, המסך ב־`kolaz_ui.js`, והצילומים ב־`ph_*.jpg`.
