export type UserLevel = 'beginner' | 'experienced';
export type UserRole = 'developer' | 'qa' | 'sre_devops';
export type UserGoal = 'contain_crisis' | 'safe_release' | 'protect_data';

export type DecisionOption = 'A' | 'B';

export interface DecisionChoice {
  id: DecisionOption;
  label: string;
  description: string;
  isSafe: boolean;
}

export interface DecisionData {
  id: 1 | 2 | 3;
  phaseTitle: string;
  question: string;
  context: string;
  conceptTitle: string;
  conceptDescription: string;
  choices: {
    A: DecisionChoice;
    B: DecisionChoice;
  };
  feedback: {
    A: {
      whatHappened: {
        beginner: string;
        experienced: string;
      };
      why: {
        beginner: Record<UserRole, string>;
        experienced: Record<UserRole, string>;
      };
    };
    B: {
      whatHappened: {
        beginner: string;
        experienced: string;
      };
      why: {
        beginner: Record<UserRole, string>;
        experienced: Record<UserRole, string>;
      };
    };
  };
  tutorQuestions: string[];
}

export interface TutorRequest {
  decisionId: 1 | 2 | 3;
  level: UserLevel;
  role: UserRole;
  message: string;
}

/** source: "gemini" ise yanıtı model yazdı; "hazir" ise model kullanılamadı ve sabit soru gösterildi. */
export interface TutorReply {
  reply: string;
  source: 'gemini' | 'hazir';
  model?: string;
  reason?: string;
}
