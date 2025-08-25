export type Role = 'user' | 'model';

export interface ChatMessage {
  role: Role;
  text: string;
}

export interface GeminiPart {
  text: string;
}

export interface GeminiContent {
  role: Role;
  parts: GeminiPart[];
}
