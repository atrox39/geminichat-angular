import { Injectable } from '@angular/core';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { environment } from '../../environments/environment.development';
import { GeminiContent } from './types';

@Injectable({
  providedIn: 'root',
})
export class GeminiChatService {
  private genAI = new GoogleGenerativeAI(environment.googleApiKey);
  private model = this.genAI.getGenerativeModel({
    model: 'gemini-2.0-flash',
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 2048,
      topP: 0.9,
      topK: 32,
    },
  });

  async sendMessage(message: string, history: GeminiContent[]) {
    const chat = this.model.startChat({ history });
    const result = await chat.sendMessage(message);
    return result.response.text();
  }
}
