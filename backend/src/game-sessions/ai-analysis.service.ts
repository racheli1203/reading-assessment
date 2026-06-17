import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import OpenAI from 'openai';
import { GameSession, AiAnalysisResult } from './entities/game-session.entity';

@Injectable()
export class AiAnalysisService {
  private readonly logger = new Logger(AiAnalysisService.name);
  private readonly openai: OpenAI;

  constructor(
    private readonly config: ConfigService,
    @InjectRepository(GameSession)
    private readonly repo: Repository<GameSession>,
  ) {
    this.openai = new OpenAI({
      apiKey: this.config.get<string>('OPENAI_API_KEY') ?? '',
    });
  }

  triggerAnalysis(session: GameSession): void {
    this.runAnalysis(session).catch((err) =>
      this.logger.error(`AI analysis failed for session ${session.id}`, err),
    );
  }

  private async runAnalysis(session: GameSession): Promise<void> {
    if (!session.lettersData && !session.combinationsData && !session.nonsenseWordsData) {
      this.logger.warn(`Session ${session.id} has no data to analyze`);
      return;
    }

    const prompt = this.buildPrompt(session);

    const completion = await this.openai.chat.completions.create({
      model: 'gpt-4o',
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: 'אתה מאבחנת דידקטית מנוסה בתחום קריאה בעברית לילדים בגיל בית ספר יסודי. אתה כותב סיכומי מבדק מקצועיים בעברית תקנית, ברמת מאבחנת דידקטית מוסמכת. החזר תמיד JSON תקני בלבד, ללא markdown.',
        },
        { role: 'user', content: prompt },
      ],
    });

    const rawText = completion.choices[0].message.content ?? '{}';

    let analysis: AiAnalysisResult;
    try {
      analysis = JSON.parse(rawText);
    } catch {
      this.logger.error(`Failed to parse AI response for session ${session.id}`, rawText);
      return;
    }

    analysis.generatedAt = new Date().toISOString();
    analysis.modelUsed = 'gpt-4o';

    await this.repo.update(session.id, { aiAnalysis: analysis });
    this.logger.log(`AI analysis saved for session ${session.id}`);
  }

  private buildPrompt(session: GameSession): string {
    const obs = session.sessionObservations;
    const cooperationMap: Record<string, string> = { high: 'גבוה', medium: 'בינוני', low: 'נמוך' };
    const attentionMap: Record<string, string> = { good: 'תקין', reduced: 'מוגבל', poor: 'ירוד' };
    const distractMap: Record<string, string> = { minimal: 'מינימלית', moderate: 'בינונית', high: 'גבוהה' };
    const obsText = obs
      ? `שיתוף פעולה: ${cooperationMap[obs.cooperation ?? ''] ?? '—'}, טווח קשב: ${attentionMap[obs.attentionSpan ?? ''] ?? '—'}, מוסחות: ${distractMap[obs.distractibility ?? ''] ?? '—'}${obs.generalNotes ? ', הערות: ' + obs.generalNotes : ''}`
      : 'לא צוין';

    const studentName = session.student
      ? `${session.student.firstName} ${session.student.lastName}`
      : 'התלמיד';
    const studentInitial = session.student
      ? session.student.firstName.charAt(0) + '.'
      : '';

    return `אתה מאבחן קריאה מנוסה. לפניך נתוני מבדק קריאה — שלב א׳: אבני יסוד.
עליך לנתח את הנתונים ולהפיק סיכום פדגוגי מקצועי בעברית, בסגנון של דוח מאבחן דידקטי.

=== פרטי התלמיד ===
שם התלמיד: ${studentName} (ציין בסיכום כ"${studentInitial}" בלבד, לא שם מלא)
תאריך המבדק: ${session.sessionDate}

=== הנחיות סגנון ===
• כתוב בעברית תקנית, גוף שלישי — השתמש ב"${studentInitial}" כדרך הסיכום בדוגמה ("${studentInitial} שיתף פעולה...", "קריאתו של ${studentInitial}...")
• השתמש במינוח מקצועי: שטף, דיוק, אוטומטיות, פענוח, מיזוג הברות, קריאה תבניתית, קריאה מצרפת
• הסיכום יהיה נרטיבי ורציף — לא רשימות, לא כותרות בתוך summaryText
• כלול מספרים קונקרטיים (אחוז דיוק, זמן ממוצע) בתוך הטקסט הנרטיבי
• ההמלצות יהיו פרקטיות וספציפיות, כל אחת משפט שלם

=== נתוני הסשן ===
${JSON.stringify(
  {
    lettersData: session.lettersData,
    combinationsData: session.combinationsData,
    nonsenseWordsData: session.nonsenseWordsData,
  },
  null,
  2,
)}

=== תצפיות הבודק ===
${obsText}

=== הנחיות חישוב ===
1. אחוז דיוק = (מספר isCorrect:true) / (סה"כ פריטים) × 100
2. זמן ממוצע = ממוצע responseTimeMs (הוצא פריטים עם 0ms)
3. תיקון עצמי = פריטים עם isSelfCorrected:true (מעיד על פענוח פעיל)
4. ספי קצב — אותיות: <800ms=מהיר, 800-1500=בינוני, >1500=איטי
5. ספי קצב — צרופים: <600ms=מהיר, 600-1200=בינוני, >1200=איטי
6. ספי קצב — מילות תפל (לכל לוח בנפרד): <3000ms=מהיר, 3000-6000=בינוני, >6000=איטי
7. זיהוי שליטה בתנועות: אם לוח מסוים של צרופים עם תנועה מסוימת הראה דיוק <80% — "אינו שולט"
8. השוואת שלבים: האם שגיאות אות חוזרות גם בצרופים? האם צרופים נכונים אך מילות תפל שגויות?
9. readingStrategy בפריטים (decoding=מצרפת, pattern=תבניתית) — מה הדומיננטי?
10. phaseNotes: קח בחשבון את הערות הבודק בכל שלב

=== formSummary — 6 שורות ===
- שורה 0 "אותיות — שיום שמות": lettersData.board1Results
- שורה 1 "אותיות — זיהוי צלילים": lettersData.board2Results
- שורה 2 "תנועות זהות — הברות פתוחות": nonsenseWordsData.boardResults[0]
- שורה 3 "תנועות זהות — הברות סגורות": nonsenseWordsData.boardResults[1]
- שורה 4 "תנועות שונות": nonsenseWordsData.boardResults[2]
- שורה 5 "שוואים וחטפים": nonsenseWordsData.boardResults[3]
לכל שורה: speed לפי הספים, accuracy (0-100), fluencyNote (משפט קצר תיאורי), decodingReading/patternReading מהנתונים, notes מה-phaseNotes.notes
אם לוח לא קיים: accuracy=0, speed="בינוני", fluencyNote="לא נבדק"

=== summaryText — פורמט נרטיבי (3-4 פסקאות) ===
פסקה 1 — התנהגות והשתתפות: כלול את תצפיות הבודק לגבי שיתוף פעולה, קשב ומוסחות. אם יש הערות כלליות — שלב אותן.
פסקה 2 — אבני יסוד / אותיות וצרופים: תאר את רמת שליטת התלמיד באותיות (שיום וזיהוי), בצרופים (אלו תנועות שולט ובאלו לא), ומה מקור הקשיים (האות עצמה? התנועה?). כלול אחוזי דיוק.
פסקה 3 — מילות תפל ואסטרטגיית קריאה: תאר את ביצועי מילות התפל לפי הלוחות, קצב וסוג קריאה (מצרפת/תבניתית). ציין תיקונים עצמיים אם היו. תאר מה עובד ומה מאתגר.
פסקה 4 (אופציונלית) — דיוק ושטף: אם יש פער בין דיוק לשטף — ציין. תאר את הפרופיל הכולל במשפטים.

=== recommendations — 3-5 המלצות ספציפיות ===
כל המלצה: משפט שלם, פרקטי, מבוסס על הממצאים הספציפיים של הסשן.
דוגמאות: "תרגול ממוקד בתנועת החולם דרך לוחות הברות בצירופים" / "חיזוק מיזוג הברות בהברות סגורות" / "תרגול יומי של קריאה חוזרת לחיזוק האוטומטיות".

החזר JSON בלבד (ללא markdown) עם המבנה:
{
  "lettersAnalysis": {
    "accuracyPercent": <number>,
    "avgResponseTimeMs": <number>,
    "errorTypeBreakdown": {"visual": 0, "auditory": 0, "dagesh_rafe": 0, "final_letter": 0, "self_corrected": 0, "other": 0},
    "fluencyRating": "<גבוהה|בינונית|נמוכה>",
    "pedagogicalConclusion": "<2-3 משפטים>"
  },
  "combinationsAnalysis": {
    "accuracyPercent": <number>,
    "vowelMasteryMap": {"קמץ/פתח": "<mastered|partial|not_mastered>", "חיריק": "...", "חולם": "...", "צירה/סגול": "...", "שורוק/קובוץ": "..."},
    "avgResponseTimeMs": <number>,
    "errorSource": "<בעברית>",
    "comparisonToLetters": "<בעברית>"
  },
  "nonsenseWordsAnalysis": {
    "accuracyPercent": <number>,
    "readingStrategyClassification": "<מפענחת|תבניתית|משולבת>",
    "fluencyRating": "<גבוהה|בינונית|נמוכה>",
    "errorTypes": {},
    "boardByBoardProgression": "<בעברית>"
  },
  "integratedSummary": {
    "studentReadingProfile": "<תיאור קצר>",
    "strengths": ["<חוזק>"],
    "areasForImprovement": ["<תחום>"],
    "recommendations": "<המלצות>"
  },
  "formSummary": {
    "foundationRows": [
      {"topic": "אותיות — שיום שמות", "speed": "<מהיר|בינוני|איטי>", "accuracy": <number>, "fluencyNote": "<משפט>", "decodingReading": <bool>, "patternReading": <bool>, "notes": "<הערות>"},
      {"topic": "אותיות — זיהוי צלילים", "speed": "...", "accuracy": <number>, "fluencyNote": "...", "decodingReading": <bool>, "patternReading": <bool>, "notes": "..."},
      {"topic": "תנועות זהות — הברות פתוחות", "speed": "...", "accuracy": <number>, "fluencyNote": "...", "decodingReading": <bool>, "patternReading": <bool>, "notes": "..."},
      {"topic": "תנועות זהות — הברות סגורות", "speed": "...", "accuracy": <number>, "fluencyNote": "...", "decodingReading": <bool>, "patternReading": <bool>, "notes": "..."},
      {"topic": "תנועות שונות", "speed": "...", "accuracy": <number>, "fluencyNote": "...", "decodingReading": <bool>, "patternReading": <bool>, "notes": "..."},
      {"topic": "שוואים וחטפים", "speed": "...", "accuracy": <number>, "fluencyNote": "...", "decodingReading": <bool>, "patternReading": <bool>, "notes": "..."}
    ],
    "durationMinutes": <number>,
    "summaryText": "<נרטיב 3-4 פסקאות בעברית תקנית מקצועית>",
    "recommendations": ["<המלצה 1>", "<המלצה 2>", "<המלצה 3>"]
  }
}`;
  }
}
